/* Vídeos das páginas internas: começam a baixar um pouco antes de aparecer e tocam só na tela. */
(function () {
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // navegador antigo ignora o tamanho de tela dos vídeos do topo e pega o errado: corrige aqui
  var topo = document.querySelector('.lp-hero__v');
  if (topo) {
    var qual = matchMedia('(max-width: 900px) and (orientation: portrait)').matches ? 'celular' : 'computador';
    if (topo.currentSrc && topo.currentSrc.indexOf('hero-' + qual) < 0) topo.src = '../home/hero-' + qual + '.mp4?v=2';
    if (parado) { topo.autoplay = false; topo.pause(); }
  }
  // no celular, a versão feita para a tela dele (data-celular)
  if (matchMedia('(max-width: 640px)').matches) document.querySelectorAll('video[data-celular]').forEach(function (v) { v.src = v.dataset.celular; });
  if (parado) return;
  var perto = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      perto.unobserve(e.target);
      if (e.target.preload !== 'auto') e.target.preload = 'auto';
    });
  }, { rootMargin: '700px 0px' });
  var ob = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return e.target.pause();
      var p = e.target.play(); if (p) p.catch(function () {});
    });
  }, { threshold: .15 });
  document.querySelectorAll('video[data-toca]').forEach(function (v) { perto.observe(v); ob.observe(v); });
})();
