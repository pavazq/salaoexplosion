/* Home do Salão Explosion: vídeo do hero e vídeos das seções. */
(function () {
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.hx');
  if (!hero) return;

  // um vídeo deitado para o computador e um em pé para o celular
  var v = hero.querySelector('.hx__v'), pausa = hero.querySelector('.hx__pausa');
  var qual = matchMedia('(max-width: 900px) and (orientation: portrait)').matches ? 'celular' : 'computador';
  var ICONE = ['<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1h3v12H2zM9 1h3v12H9z"/></svg>', '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1l10 6-10 6z"/></svg>'];
  var naMao = parado;
  function icone() { pausa.innerHTML = ICONE[v.paused ? 1 : 0]; pausa.setAttribute('aria-label', v.paused ? 'Tocar o vídeo' : 'Pausar o vídeo'); }
  function toca(el) { var p = el.play(); if (p) p.catch(function () {}); }
  // o HTML ja traz os videos, para baixarem antes dos scripts. Navegador antigo ignora o tamanho de tela e pega o errado: corrige aqui
  if (v.currentSrc && v.currentSrc.indexOf('hero-' + qual) < 0) v.src = 'home/hero-' + qual + '.mp4?v=' + (qual === 'celular' ? 3 : 2);
  if (parado) { v.autoplay = false; v.preload = 'none'; v.pause(); }
  v.onplay = v.onpause = icone; icone();
  pausa.onclick = function () { naMao = !v.paused; naMao ? v.pause() : toca(v); };

  // o hero já tem os próprios botões: o do WhatsApp entra logo depois dele
  new IntersectionObserver(function (es) {
    var e = es[0];
    document.body.classList.toggle('no-hero', e.intersectionRatio > .4);
    if (!naMao) e.isIntersecting ? toca(v) : v.pause();
  }, { threshold: [0, .4, .8] }).observe(hero);

  // a faixa de fotos logo abaixo espera o vídeo começar (no máximo 5 s) ou a pessoa rolar
  var faixa = function () { document.querySelectorAll('.hero__strip-img[data-depois]').forEach(function (i) { i.src = i.dataset.depois; i.removeAttribute('data-depois'); }); };
  if (parado || !v.paused && v.readyState > 2) faixa();
  else { v.addEventListener('playing', faixa, { once: true }); addEventListener('scroll', faixa, { once: true, passive: true }); setTimeout(faixa, 5000); }

  // as capas dos vídeos de cada seção só baixam quando a pessoa se aproxima dela, para não disputar a internet com o hero
  var capas = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      capas.unobserve(e.target);
      e.target.querySelectorAll('video[data-capa]').forEach(function (x) { x.poster = x.dataset.capa; });
    });
  }, { rootMargin: '1200px 0px' });
  document.querySelectorAll('video[data-capa]').forEach(function (x) { capas.observe(x.closest('section')); });

  // cada vídeo só baixa e toca quando aparece na tela
  if (!parado) {
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? toca(e.target) : e.target.pause(); });
    }, { threshold: .2 });
    document.querySelectorAll('video[data-toca]').forEach(function (x) { ob.observe(x); });
  }

  // equipe: tocar em uma pessoa abre a foto e troca o texto
  var faixas = [].slice.call(document.querySelectorAll('.eq__p'));
  faixas.forEach(function (p) {
    p.addEventListener('click', function () {
      if (p.classList.contains('on')) return;
      faixas.forEach(function (o) {
        var sim = o === p;
        o.classList.toggle('on', sim);
        o.setAttribute('aria-pressed', sim);
        document.getElementById('eq-' + o.dataset.eq).classList.toggle('on', sim);
      });
      if (innerWidth <= 640 && !matchMedia('(prefers-reduced-motion: reduce)').matches && p.animate)
        faixas.forEach(function (o) { o.animate([{ opacity: 0, scale: '.96' }, { opacity: 1, scale: '1' }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' }); });
    });
  });

  // resultados em vídeo: no celular a fileira já abre no meio, com uma pessoa de cada lado
  var desf = document.querySelector('.desf');
  if (desf && desf.scrollWidth > desf.clientWidth) desf.scrollLeft = (desf.scrollWidth - desf.clientWidth) / 2;

  // ---------- rolagem: cascata e topo ----------
  if (parado || !Element.prototype.animate) return;
  var corpo = document.body, CURVA = 'cubic-bezier(.22,1,.36,1)';

  // o topo sai da frente ao descer e volta assim que a pessoa sobe
  var topo = document.querySelector('.header'), menu = document.querySelector('.mobile-menu'), ult = scrollY, soma = 0;
  addEventListener('scroll', function () {
    var y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)), d = y - ult;
    ult = y;
    if (!d) return;
    soma = (d > 0) === (soma > 0) ? soma + d : d;
    if (y < innerHeight * .75 || soma < -24 || menu.classList.contains('active')) corpo.classList.remove('topo-some');
    else if (soma > 60) corpo.classList.add('topo-some');
  }, { passive: true });
  topo.addEventListener('focusin', function () { corpo.classList.remove('topo-some'); });

  // título entra palavra por palavra
  function palavras(h) {
    if (h.matches('.sobre__title,.cta-shiny-text')) return [h];
    var out = [];
    [].slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType === 1) { n.classList.add('pal'); out.push(n); return; }
      if (n.nodeType !== 3) return;
      var f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (t) {
        if (!t.trim()) { f.append(t && ' '); return; }
        var s = document.createElement('bdi'); s.className = 'pal'; s.textContent = t; f.append(s); out.push(s);
      });
      n.replaceWith(f);
    });
    return out;
  }
  function filhos(el) {
    return [].slice.call(el.children).reduce(function (l, f) {
      return l.concat(f.tagName === 'H2' ? palavras(f) : f);
    }, []);
  }
  var SO = '.eq__rotulo';
  var grupos = new Map();
  var entra = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      entra.unobserve(e.target);
      var t = 0;
      grupos.get(e.target).forEach(function (el) {
        var pal = el.classList.contains('pal'), cartao = el.matches('.desf__v,.esp__v');
        el.classList.remove('espera');
        el.animate([{ opacity: 0, translate: pal ? '0 .7em' : cartao ? '0 12px' : '0 38px', scale: cartao ? '.93' : '1', offset: 0 }],
          { duration: pal ? 950 : 1050, delay: t, easing: CURVA, fill: 'backwards' });
        t += pal ? 75 : 110;
      });
    });
  }, { rootMargin: '0px 0px -13% 0px', threshold: 0 });
  document.querySelectorAll('.diferenciais__header,.esp__topo,.esp__fotos,.esp__corpo,.reviews-marquee__header,.eq__fotos,.eq__txt,.massagens__text,.section-header,.produto-cards,.produtos__cta,.google-reviews__header,.mas,.desf,.desf__pe,.nutri__head,.nutri__text,.cta-final__content,.footer__grid,' + SO).forEach(function (g) {
    var l = g.matches(SO) ? [g] : filhos(g);
    if (!l.length || !g.offsetWidth) return;
    grupos.set(g, l);
    l.forEach(function (el) { el.classList.add('espera'); });
    var r = g.closest('.reveal'); if (r) r.classList.add('casc');
    entra.observe(g);
  });
})();
