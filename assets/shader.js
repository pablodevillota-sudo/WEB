// Fondo con shader (WebGL): fibra de carbono a pantalla completa, con pliegues que se mueven y una luz que barre.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'uniform vec2 r;uniform float t;uniform float sy;' +
    'float h(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}' +
    // relieve: la tela se ondula y se dobla
    'float H(vec2 x){return .6*sin(x.x*.0042+t*.35+sin(x.y*.0031-t*.2)*1.7)+.4*sin(x.y*.0056-t*.28+x.x*.0021);}' +
    'void main(){vec2 g=gl_FragCoord.xy;g.y=r.y-g.y+sy;' + // y hacia abajo + scroll
    'float z=H(g);vec2 e=vec2(6.,0.);float hx=H(g+e)-z,hy=H(g+e.yx)-z;' +
    'vec2 w=g+vec2(hy,-hx)*340.+vec2(0.,z*26.);' + // la trama sigue el pliegue
    'vec2 p=w/8.;vec2 q=floor(p),f=fract(p);float tow=mod(floor((q.x+q.y)*.5),2.);' +
    'float prof=tow<.5?1.-pow(abs(2.*f.y-1.),2.):1.-pow(abs(2.*f.x-1.),2.);' +
    // luz que barre, y brillo en las crestas de los pliegues
    'float lt=t*.05;vec2 L=vec2(fract(lt)*1.8-.4,.45+.25*sin(lt*5.))*r;vec2 d0=(g-vec2(L.x,r.y-L.y+sy))/r.y;' +
    'float sp=tow<.5?exp(-d0.x*d0.x*4.):.6*exp(-d0.y*d0.y*4.);' +
    'float fold=clamp((hx*.8+hy*.5)*55.,-1.,1.);' +
    'float c=.028+prof*(.04+.17*sp*(.6+.4*h(q)))+.05*exp(-dot(d0,d0)*2.5)+.07*max(fold,0.)*prof;' +
    'c*=1.-.35*max(-fold,0.);' +
    'gl_FragColor=vec4(vec3(c)*vec3(1.,1.,1.03),1.);}';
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
    var ur = gl.getUniformLocation(pr, 'r'), ut = gl.getUniformLocation(pr, 't'), uk = gl.getUniformLocation(pr, 'sy');
    function size() {
      var s = cv.clientWidth > 1700 ? .75 : 1, w = Math.max(2, Math.round(cv.clientWidth * s)), hh = Math.max(2, Math.round(cv.clientHeight * s));
      if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
      gl.viewport(0, 0, w, hh); gl.uniform2f(ur, w, hh);
    }
    var vis = true, t0 = performance.now(), raf = 0;
    function frame(now) {
      raf = 0; size(); gl.uniform1f(uk, scrollY * .35);
      gl.uniform1f(ut, reduce ? 8 : (now - t0) / 1000 + 8);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce && vis && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) kick(); }).observe(cv);
    document.addEventListener('visibilitychange', kick);
    addEventListener('resize', kick); addEventListener('scroll', function () { if (reduce) kick(); }, { passive: true });
    cv.classList.add('on'); kick();
  }
  document.querySelectorAll('canvas.shader').forEach(init);
})();
