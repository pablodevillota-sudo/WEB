// Animaciones: entrada de la portada y aparición suave al hacer scroll.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (e) { io.observe(e); });
  // la figura se desplaza un poco al hacer scroll
  var fig = document.querySelector('.figure img');
  if (fig) addEventListener('scroll', function () {
    var y = Math.min(scrollY, 600); fig.style.transform = 'translateY(' + (y * .06).toFixed(1) + 'px)';
  }, { passive: true });
  // cabecera con sombra al bajar
  var top = document.querySelector('.top');
  addEventListener('scroll', function () { top.classList.toggle('stuck', scrollY > 8); }, { passive: true });
})();
