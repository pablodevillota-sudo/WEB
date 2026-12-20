/* Música de la web: Vals nº 2 de Shostakovich (vídeo de YouTube incrustado).
   Los navegadores no dejan sonar una web sola: se intenta con sonido al abrir,
   y si no deja, arranca en silencio y se activa el sonido con el primer toque o tecla. */
(function () {
  var VIDEO_ID = 'eObZ0o4vJhc';
  var KEY = 'pdv-bgm-time';
  var box = document.getElementById('bgm');
  if (!box) return;
  var player, saved = 0, timer, unlocked = false, fellBack = false;
  try { saved = parseFloat(sessionStorage.getItem(KEY)) || 0; } catch (e) {}

  var tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  tag.async = true;
  tag.onerror = function () { box.hidden = true; };
  document.head.appendChild(tag);

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { window.removeEventListener(ev, unlock, true); });
    try { player.unMute(); player.setVolume(40); player.playVideo(); } catch (e) {}
  }
  ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { window.addEventListener(ev, unlock, true); });

  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('bgm-player', {
      host: 'https://www.youtube-nocookie.com',
      videoId: VIDEO_ID,
      width: '100%', height: '100%',
      playerVars: { autoplay: 1, controls: 1, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, start: Math.floor(saved), origin: location.origin },
      events: {
        onReady: function () {
          player.setVolume(40);
          box.classList.add('on');
          player.playVideo();
          // Si el navegador bloquea el sonido, seguimos en silencio hasta el primer toque.
          setTimeout(function () {
            if (!unlocked && player.getPlayerState() !== 1) {
              fellBack = true; player.mute(); player.playVideo();
            }
          }, 1500);
        },
        onStateChange: function (e) {
          if (e.data === 0) { player.seekTo(0); player.playVideo(); }          // en bucle
          if (e.data === 1) {
            clearInterval(timer);
            timer = setInterval(function () {
              try { sessionStorage.setItem(KEY, String(player.getCurrentTime())); } catch (err) {}
            }, 1000);
          }
        },
        onError: function () { box.hidden = true; }
      }
    });
  };
})();
