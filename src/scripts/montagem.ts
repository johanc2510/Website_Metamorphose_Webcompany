/**
 * Montagem: na abertura do site, a página é "desenhada" como numa ferramenta de
 * design. As molduras chegam de todos os lados da tela, encaixam e recebem o conteúdo
 * real. São medidas nos elementos verdadeiros: acompanham qualquer tamanho de tela.
 *
 * public/montagem.js decide se toca; qualquer interação do visitante a encerra.
 */

type Side = 'left' | 'right' | 'top' | 'bottom';

type Block = {
  sel: string; // manter em sincronia com a lista em components/Montagem.astro
  tag: string;
  from: Side; // lado da tela de onde o bloco vem
  at: number; // início, em ms
  dur: number;
  cursor?: boolean; // trazido pelo cursor
};

// Tempos irregulares e sobrepostos de propósito: nada chega em fila.
const BLOCKS: Block[] = [
  { sel: '.site-header .brand', tag: 'marca', from: 'left', at: 0, dur: 850 },
  { sel: '.site-header .nav', tag: 'menu', from: 'top', at: 90, dur: 900 },
  { sel: '.site-header .header-cta', tag: 'botão', from: 'right', at: 260, dur: 800 },
  { sel: '.site-header .menu-toggle', tag: 'menu', from: 'right', at: 260, dur: 800 },
  { sel: '.hero .eyebrow', tag: 'rótulo', from: 'top', at: 200, dur: 880 },
  { sel: '.hero h1', tag: 'título', from: 'left', at: 120, dur: 1000, cursor: true },
  { sel: '.hero__lead', tag: 'texto', from: 'right', at: 1120, dur: 850, cursor: true },
  { sel: '.hero .btn--primary', tag: 'botão', from: 'bottom', at: 1950, dur: 750, cursor: true },
  { sel: '.hero .btn--ghost', tag: 'botão', from: 'right', at: 2050, dur: 700 },
  { sel: '.hero__facts', tag: 'rodapé do hero', from: 'bottom', at: 1500, dur: 950 },
];

const FONTS = ['600 1em Rajdhani', '700 1em Rajdhani', '1em "Inter Variable"'];
const LAND = 0.6; // fração do percurso em que o bloco já está praticamente no lugar
const RELEASE = 0.72; // e em que o cursor o larga
const FILL = 600;
const CLEAR = 420;
const STEPS = 32;
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

/** Mola amortecida, de 0 a 1: acelera, passa ligeiramente do ponto e assenta. */
const rawSpring = (t: number) => 1 - Math.exp(-6 * t) * (Math.cos(4.5 * t) + (6 / 4.5) * Math.sin(4.5 * t));
const spring = (t: number) => rawSpring(t) + (1 - rawSpring(1)) * t;

/** Movimento da mão entre dois pontos: arranca e trava com suavidade. */
const hand = (t: number) => t * t * t * (10 - 15 * t + 6 * t * t);

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Resolve quando a montagem termina (ou de imediato, se não for tocar). */
export async function runMontagem(): Promise<void> {
  const root = document.documentElement;
  if (!root.classList.contains('montando')) return;
  root.setAttribute('data-montagem', '');

  const overlay = document.createElement('div');
  overlay.className = 'montagem';
  overlay.setAttribute('aria-hidden', 'true');
  const animations: Animation[] = [];

  let done = false;
  let resolveEnd = () => {};
  const ended = new Promise<void>((r) => (resolveEnd = r));
  const listeners = new AbortController();
  const finish = () => {
    if (done) return;
    done = true;
    listeners.abort();
    root.classList.remove('montando');
    root.removeAttribute('data-montagem');
    animations.forEach((a) => a.cancel());
    overlay.remove();
    resolveEnd();
  };
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']) {
    window.addEventListener(type, finish, { passive: true, signal: listeners.signal });
  }
  // Só a largura conta: no celular, a barra de endereço muda a altura sozinha.
  const width = window.innerWidth;
  window.addEventListener('resize', () => window.innerWidth !== width && finish(), { signal: listeners.signal });

  // Aberto numa aba em segundo plano: espera até ser visto.
  if (document.hidden) {
    await new Promise<void>((r) =>
      document.addEventListener('visibilitychange', () => r(), { once: true }),
    );
  }
  // As molduras dependem das medidas finais do texto. Pede as fontes explicitamente:
  // fonts.ready pode resolver antes de o navegador começar a baixá-las.
  const fontsReady = await Promise.race([
    Promise.all(FONTS.map((f) => document.fonts.load(f))).then(() => true, () => false),
    wait(2000).then(() => false),
  ]);
  // Conexão lenta ou página já rolada: mostra o conteúdo sem fazer esperar mais.
  if (!fontsReady || window.scrollY > 0) finish();
  if (done) return;

  const animate = (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    const a = el.animate(frames, { fill: 'both', ...options });
    animations.push(a);
    return a;
  };

  const path: Array<{ t: number; x: number; y: number }> = [];

  for (const [i, { sel, tag, from, at, dur, cursor }] of BLOCKS.entries()) {
    const el = document.querySelector(sel);
    const r = el?.getBoundingClientRect();
    if (!el || !r || !r.width || !r.height) continue;

    const pad = 6;
    const box = { x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 };
    const frame = document.createElement('div');
    frame.className = 'montagem__frame';
    frame.dataset.tag = tag;
    if (box.y < 20) frame.classList.add('montagem__frame--topo'); // sem espaço acima
    frame.style.cssText = `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px`;
    overlay.append(frame);

    const flip = i % 2 ? 1 : -1;
    const bow = 45 * flip; // desvio do arco em relação à linha reta
    const tilt = Math.min(4, Math.max(0.6, 900 / box.w)) * flip; // peças grandes inclinam menos

    // Distância até ficar toda fora da tela, contando a etiqueta e a inclinação
    const spare = 30 + Math.sin((Math.abs(tilt) * Math.PI) / 180) * Math.max(box.w, box.h);
    const sideways = from === 'left' || from === 'right';
    const dx = from === 'left' ? -(box.x + box.w + spare) : from === 'right' ? window.innerWidth - box.x + spare : 0;
    const dy = from === 'top' ? -(box.y + box.h + spare) : from === 'bottom' ? window.innerHeight - box.y + spare : 0;

    const position = (t: number) => {
      const e = spring(t);
      const arc = 4 * e * (1 - e) * bow;
      return { x: dx * (1 - e) + (sideways ? 0 : arc), y: dy * (1 - e) + (sideways ? arc : 0), rest: 1 - e };
    };

    // O bloco pende do canto por onde é segurado: o que entra primeiro na tela
    const grabX = from === 'right' ? 0 : box.w;
    const grabY = from === 'bottom' ? 0 : box.h;
    frame.style.transformOrigin = `${grabX}px ${grabY}px`;

    animate(
      frame,
      Array.from({ length: STEPS + 1 }, (_, k) => {
        const { x, y, rest } = position(k / STEPS);
        return { transform: `translate(${x}px, ${y}px) rotate(${tilt * rest}deg)` };
      }),
      { delay: at, duration: dur },
    );

    // O conteúdo surge com o resto do embalo e a moldura some logo depois
    const landed = at + dur * LAND;
    const drift = `translate(${Math.sign(dx) * 16}px, ${Math.sign(dy) * 12}px)`;
    animate(
      el,
      [
        { opacity: 0, transform: drift },
        { opacity: 1, transform: 'none' },
      ],
      { delay: landed, duration: FILL, easing: EASE_OUT },
    );
    animate(frame, [{ opacity: 1 }, { opacity: 0 }], { delay: landed + 350, duration: CLEAR, easing: 'ease-in-out' });

    if (cursor) {
      const previous = path[path.length - 1];
      const point = (t: number) => {
        const p = position(t);
        return { t: at + dur * t, x: box.x + grabX + p.x, y: box.y + grabY + p.y };
      };
      const pickup = point(0);
      if (previous) {
        // vai buscar o próximo bloco, também em arco
        const vx = pickup.x - previous.x;
        const vy = pickup.y - previous.y;
        for (let k = 1; k < 12; k++) {
          const t = k / 12;
          const e = hand(t);
          const arc = Math.sin(Math.PI * e) * 0.12;
          path.push({
            t: previous.t + (at - previous.t) * t,
            x: previous.x + vx * e + vy * arc,
            y: previous.y + vy * e - vx * arc,
          });
        }
      }
      for (let k = 0; k <= STEPS; k++) path.push(point((k / STEPS) * RELEASE));
    }
  }

  if (path.length) {
    const pointer = document.createElement('div');
    pointer.className = 'montagem__cursor';
    pointer.innerHTML =
      '<svg viewBox="0 0 20 20" width="20" height="20"><path d="M1 1l6.2 17 2.6-7.2L17 8.2z" fill="#00ffd3" stroke="#050b23" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    overlay.append(pointer);

    const first = path[0];
    const last = path[path.length - 1];
    const span = last.t - first.t;
    const at = (x: number, y: number) => `translate(${x}px, ${y}px)`;
    animate(
      pointer,
      path.map((p) => ({ transform: at(p.x, p.y), offset: Math.min(1, (p.t - first.t) / span) })),
      { delay: first.t, duration: span },
    );
    // larga o último bloco e afasta-se
    animate(
      pointer.firstElementChild!,
      [
        { transform: 'none', opacity: 1 },
        { transform: at(46, 38), opacity: 0 },
      ],
      { delay: last.t + 60, duration: 500, easing: 'ease-in-out' },
    );
  }

  document.body.append(overlay);
  // cancelar (interação do visitante) rejeita estas promessas; finish já correu nesse caso
  Promise.all(animations.map((a) => a.finished)).then(finish, () => {});

  return ended;
}
