/**
 * Metamorfose em partículas: uma grade rígida (o estado atual) transforma-se
 * numa borboleta desenhada pela curva de Temple H. Fay (o estado possível).
 *
 *   r(t) = e^sin(t) − 2·cos(4t) + sin⁵((2t − π) / 24)
 *
 * Canvas 2D, sem dependências. Pausa fora da tela e respeita movimento reduzido.
 */

type Particle = {
  gx: number; gy: number; // grade (origem)
  bx: number; by: number; // borboleta (destino)
  x: number; y: number;
  vx: number; vy: number;
  delay: number;
  hue: number; // 0 = azul, 1 = turquesa
  size: number;
  phase: number;
};

const BLUE = [31, 91, 216];
const NEON = [0, 255, 211];

function butterflyPoints(n: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  // Amostragem densa e depois seleção uniforme ao longo do comprimento da curva.
  const raw: Array<[number, number]> = [];
  const steps = 12000;
  const tMax = 12 * Math.PI;
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * tMax;
    const r = Math.exp(Math.sin(t)) - 2 * Math.cos(4 * t) + Math.pow(Math.sin((2 * t - Math.PI) / 24), 5);
    raw.push([Math.sin(t) * r, -Math.cos(t) * r]);
  }
  const lengths = [0];
  for (let i = 1; i < raw.length; i++) {
    const dx = raw[i][0] - raw[i - 1][0];
    const dy = raw[i][1] - raw[i - 1][1];
    lengths.push(lengths[i - 1] + Math.hypot(dx, dy));
  }
  const total = lengths[lengths.length - 1];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const target = (k / n) * total;
    while (j < lengths.length - 1 && lengths[j] < target) j++;
    pts.push(raw[j]);
  }
  return pts;
}

export function mountMetamorphosis(canvas: HTMLCanvasElement, ready: Promise<void> = Promise.resolve()) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles: Particle[] = [];
  let w = 0;
  let h = 0;
  let dpr = 1;
  let start = 0;
  let raf = 0;
  let running = false;
  const pointer = { x: -9999, y: -9999, active: false };

  const build = () => {
    const rect = canvas.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const area = w * h;
    const count = Math.round(Math.min(1400, Math.max(520, area / 380)));
    const shape = butterflyPoints(count);

    // enquadra a curva pelos seus limites reais, com margem
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of shape) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const scale = Math.min((w * 0.86) / (maxX - minX), (h * 0.84) / (maxY - minY));
    const cx = w / 2 - ((minX + maxX) / 2) * scale;
    const cy = h / 2 - ((minY + maxY) / 2) * scale;

    const cols = Math.ceil(Math.sqrt((count * w) / h));
    const rows = Math.ceil(count / cols);
    const gapX = w / (cols + 1);
    const gapY = h / (rows + 1);

    particles = shape.map(([sx, sy], i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = cx + sx * scale;
      const by = cy + sy * scale;
      const gx = gapX * (col + 1);
      const gy = gapY * (row + 1);
      const p: Particle = {
        gx, gy, bx, by,
        x: reduced ? bx : gx,
        y: reduced ? by : gy,
        vx: 0, vy: 0,
        // a transformação propaga-se do centro para fora
        delay: (Math.hypot(gx - cx, gy - h / 2) / Math.hypot(cx, h / 2)) * 900 + Math.random() * 350,
        hue: (sx - minX) / (maxX - minX),
        size: 0.7 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
      };
      return p;
    });
  };

  const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const color = (hue: number, a: number) => {
    const r = Math.round(BLUE[0] + (NEON[0] - BLUE[0]) * hue);
    const g = Math.round(BLUE[1] + (NEON[1] - BLUE[1]) * hue);
    const b = Math.round(BLUE[2] + (NEON[2] - BLUE[2]) * hue);
    return `rgba(${r},${g},${b},${a})`;
  };

  const draw = (now: number) => {
    const elapsed = now - start;
    ctx.clearRect(0, 0, w, h);

    for (const p of particles) {
      const local = Math.min(1, Math.max(0, (elapsed - 600 - p.delay) / 1700));
      const k = easeInOut(local);

      // posição-alvo: interpolação grade → borboleta, mais uma respiração suave
      const breathe = Math.sin(now / 1400 + p.phase) * 1.4 * k;
      let tx = p.gx + (p.bx - p.gx) * k + breathe;
      let ty = p.gy + (p.by - p.gy) * k + Math.cos(now / 1700 + p.phase) * 1.4 * k;

      if (pointer.active) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        const R = 90;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 26;
          tx += (dx / d) * f;
          ty += (dy / d) * f;
        }
      }

      // mola amortecida: movimento orgânico, sem saltos
      p.vx = (p.vx + (tx - p.x) * 0.08) * 0.78;
      p.vy = (p.vy + (ty - p.y) * 0.08) * 0.78;
      p.x += p.vx;
      p.y += p.vy;

      const alpha = 0.4 + 0.5 * k;
      const hue = p.hue * k + 0.15 * (1 - k);
      ctx.fillStyle = color(hue, alpha);
      const s = p.size * (1.3 - 0.1 * k);
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }

    if (running) raf = requestAnimationFrame(draw);
  };

  const drawStatic = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      ctx.fillStyle = color(p.hue, 0.85);
      const s = p.size * 1.3;
      ctx.fillRect(p.bx - s / 2, p.by - s / 2, s, s);
    }
  };

  const play = () => {
    if (running || reduced) return;
    running = true;
    raf = requestAnimationFrame(draw);
  };

  const pause = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  build();
  if (reduced) {
    drawStatic();
  } else {
    start = Infinity; // mantém a grade até a página estar pronta
    draw(performance.now());
    play();
    ready.then(() => {
      start = performance.now();
    });
  }

  const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause()));
  io.observe(canvas);

  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));

  let resizeTimer = 0;
  let lastWidth = w;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const rect = canvas.getBoundingClientRect();
      // ignora mudanças só de altura (barra de endereço no celular)
      if (Math.abs(rect.width - lastWidth) < 2 && particles.length) return;
      lastWidth = rect.width;
      build();
      start = performance.now() - 4000; // após redimensionar, já na forma final
      if (reduced) drawStatic();
    }, 150);
  }).observe(canvas);

  if (!reduced) {
    const host = canvas.parentElement ?? canvas;
    host.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });
    host.addEventListener('pointerleave', () => {
      pointer.active = false;
    });
  }
}
