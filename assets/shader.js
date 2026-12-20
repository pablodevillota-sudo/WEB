// Fondo con shader (WebGL): fibra de carbono con una luz que barre y aluminio mate cepillado detrás de la figura.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'uniform vec2 r;uniform float t;uniform float k;' +
    'float h(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){vec2 g=gl_FragCoord.xy;vec2 u=g/r;float asp=r.x/r.y;' +
    // luz que barre la pantalla
    'float lt=t*.06;vec2 L=vec2(fract(lt)*1.7-.35,.5+.3*sin(lt*5.));vec2 d0=(u-L)*vec2(asp,1.);' +
    // fibra de carbono: sarga 2x2
    'vec2 p=g/8.;vec2 q=floor(p),f=fract(p);float tow=mod(floor((q.x+q.y)*.5),2.);' +
    'float prof=tow<.5?1.-pow(abs(2.*f.y-1.),2.):1.-pow(abs(2.*f.x-1.),2.);' +
    'float sp=tow<.5?exp(-d0.x*d0.x*5.):.55*exp(-d0.y*d0.y*5.);' +
    'float c=.03+prof*(.035+.17*sp*(.6+.4*h(q)))+.05*exp(-dot(d0,d0)*3.);' +
    'vec3 carbon=vec3(c)*vec3(1.,1.,1.03);' +
    // aluminio mate cepillado
    'float br=n(vec2(g.x*.02,g.y*1.1))*.6+n(vec2(g.x*.08,g.y*2.7))*.4;' +
    'float sh=exp(-pow((u.x*.8+u.y*.5-(fract(t*.045)*2.-.3))*2.4,2.));' +
    'vec3 alu=vec3(.44+.12*(br-.5)+.16*sh)*vec3(.97,.98,1.);' +
    // diagonal: aluminio detrás de la figura (arriba-derecha en escritorio, abajo en móvil)
    'float d=asp>1.?(u.x+u.y*.22-.64):(.30-u.y+u.x*.08);' +
    'float m=smoothstep(-.002,.002,d)*k;vec3 col=mix(carbon,alu,m);' +
    'float e=(1.-smoothstep(0.,.004,abs(d)))*k;col=mix(col,vec3(.8,.09,.11),e);' +
    'gl_FragColor=vec4(col,1.);}';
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
    var ur = gl.getUniformLocation(pr, 'r'), ut = gl.getUniformLocation(pr, 't'), uk = gl.getUniformLocation(pr, 'k');
    var kk = parseFloat(cv.dataset.k || 0);
    function size() {
      var s = 1, w = Math.max(2, Math.round(cv.clientWidth * s)), hh = Math.max(2, Math.round(cv.clientHeight * s));
      if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
      gl.viewport(0, 0, w, hh); gl.uniform2f(ur, w, hh);
    }
    var vis = true, t0 = performance.now(), raf = 0;
    function frame(now) {
      raf = 0; size(); gl.uniform1f(uk, kk);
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
