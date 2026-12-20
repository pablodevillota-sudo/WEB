// Fondo con shader (WebGL): rojo que fluye despacio. Más oscuro y plano donde va el texto, con luz suave detrás de la foto.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision mediump float;uniform vec2 r;uniform float t;uniform vec2 g;' +
    'float h(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'float fbm(vec2 x){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(x);x*=2.02;a*=.5;}return s;}' +
    'void main(){vec2 u=gl_FragCoord.xy/r;vec2 q=u*vec2(r.x/r.y,1.);' +
    'float f=fbm(q*1.6+vec2(t*.04,-t*.03));f=fbm(q*1.4+f*1.4+vec2(-t*.02,t*.03));' +
    'vec3 deep=vec3(.50,.05,.08),base=vec3(.77,.086,.11),lite=vec3(.93,.22,.24);' +
    'vec3 c=mix(deep,base,smoothstep(.2,.8,f));' +
    'float d=length((u-g)*vec2(r.x/r.y,1.));' +
    'c=mix(c,lite,exp(-d*2.6)*.55*smoothstep(.25,.75,f+.2));' +
    'c*=mix(.82,1.,smoothstep(.15,.7,u.x));' + // zona del texto, más calmada
    'gl_FragColor=vec4(c,1.);}';
  function init(cv) {
    var gl = cv.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var ur = gl.getUniformLocation(pr, 'r'), ut = gl.getUniformLocation(pr, 't'), ug = gl.getUniformLocation(pr, 'g');
    var gx = parseFloat(cv.dataset.gx || .75), gy = parseFloat(cv.dataset.gy || .4);
    function size() {
      var s = .5, w = Math.max(2, Math.round(cv.clientWidth * s)), hh = Math.max(2, Math.round(cv.clientHeight * s));
      if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
      gl.viewport(0, 0, w, hh); gl.uniform2f(ur, w, hh);
    }
    var vis = true, t0 = performance.now(), raf = 0;
    function frame(now) {
      raf = 0; size(); gl.uniform2f(ug, gx, gy);
      gl.uniform1f(ut, reduce ? 8 : (now - t0) / 1000 + 8);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce && vis && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) kick(); }).observe(cv);
    document.addEventListener('visibilitychange', kick);
    addEventListener('resize', kick);
    cv.classList.add('on'); kick();
  }
  document.querySelectorAll('canvas.shader').forEach(init);
})();
