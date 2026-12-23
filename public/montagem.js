// Decide, antes da primeira pintura, se a animação de montagem deve tocar.
// Fica num arquivo externo (e não inline) por causa da Content-Security-Policy.
// Toca sempre que o site é aberto ou recarregado; não toca ao voltar à página
// inicial navegando dentro do site. Abrir com /?montagem força a repetição.
// Ao mudar este arquivo, aumente o ?v= em src/pages/index.astro (cache).
(function () {
  var root = document.documentElement;
  try {
    var forced = /[?&]montagem\b/.test(location.search);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var entry = performance.getEntriesByType('navigation')[0];
    var type = entry ? entry.type : 'navigate';
    var internal = document.referrer.indexOf(location.origin + '/') === 0;
    var opened = type === 'reload' || (type === 'navigate' && !internal);
    if (!forced && (location.hash || !opened)) return;
  } catch (e) {
    return;
  }
  root.classList.add('montando');
  // Segurança: se o script principal não assumir, o conteúdo aparece mesmo assim.
  setTimeout(function () {
    if (!root.hasAttribute('data-montagem')) root.classList.remove('montando');
  }, 3000);
})();
