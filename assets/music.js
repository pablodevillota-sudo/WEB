// Música de fondo propia (assets/musica.m4a). Suena al abrir; si el navegador lo bloquea, empieza en el primer gesto.
(function () {
  var a = new Audio('/assets/musica.m4a');
  a.loop = true; a.preload = 'auto'; a.volume = 0.6;
  var KEY = 'pdv-bgm-time';
  var t = parseFloat(sessionStorage.getItem(KEY) || '0');
  a.addEventListener('loadedmetadata', function () { if (t > 0 && t < a.duration) a.currentTime = t; });
  function save() { if (!a.paused) sessionStorage.setItem(KEY, a.currentTime); }
  setInterval(save, 1000); addEventListener('pagehide', save);
  var evs = ['pointerdown', 'keydown', 'touchend'];
  function arm() { evs.forEach(function (e) { addEventListener(e, go, { once: true, passive: true }); }); }
  function go() { a.play().catch(arm); }
  a.play().catch(arm);
})();
