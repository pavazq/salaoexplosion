/* Vídeos das páginas internas: baixam e tocam só quando aparecem na tela. */
(function () {
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // navegador antigo ignora o tamanho de tela dos vídeos do topo e pega o errado: corrige aqui
  var topo = document.querySelector('.lp-hero__v');
  if (topo) {
    var qual = matchMedia('(max-width: 900px) and (orientation: portrait)').matches ? 'celular' : 'computador';
    if (topo.currentSrc && topo.currentSrc.indexOf('hero-' + qual) < 0) topo.src = '../home/hero-' + qual + '.mp4?v=2';
    if (parado) { topo.autoplay = false; topo.pause(); }
  }
  if (parado) return;
  var ob = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return e.target.pause();
      var p = e.target.play(); if (p) p.catch(function () {});
    });
  }, { threshold: .15 });
  document.querySelectorAll('video[data-toca]').forEach(function (v) { ob.observe(v); });
})();
