// Fondo con shader (WebGL): fibra de carbono a pantalla completa, con pliegues que se mueven y una luz que barre.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'uniform vec2 r;uniform float t;uniform float sy;' +
    'float h(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}' +
    // relieve: la tela ondula como si ondease al viento
    'float H(vec2 x){float a=.55*sin(x.x*.0050+t*.55+sin(x.y*.0034-t*.3)*2.1);float b=.35*sin(x.y*.0062-t*.42+x.x*.0026+sin(x.x*.0021+t*.2)*1.6);float c=.2*sin((x.x+x.y)*.0095+t*.7);return a+b+c;}' +
    'void main(){vec2 g=gl_FragCoord.xy;g.y=r.y-g.y+sy;' +
    'float z=H(g);vec2 e=vec2(5.,0.);float hx=H(g+e)-z,hy=H(g+e.yx)-z;' +
    'vec2 w=g+vec2(hy,-hx)*420.+vec2(z*18.,z*34.);' + // la trama sigue los pliegues
    'vec2 p=w/8.;vec2 q=floor(p),f=fract(p);float tow=mod(floor((q.x+q.y)*.5),2.);' +
    'float prof=tow<.5?1.-pow(abs(2.*f.y-1.),2.):1.-pow(abs(2.*f.x-1.),2.);' +
    // normal de la superficie y barniz brillante (clearcoat) con dos luces que se mueven
    'vec3 n=normalize(vec3(-hx*14.,-hy*14.,1.));' +
    'vec3 V=vec3(0.,0.,1.);' +
    'vec3 L1=normalize(vec3(cos(t*.23)*.8,.5+.3*sin(t*.17),.7));vec3 L2=normalize(vec3(-.7+.3*sin(t*.11),-.4,.6));' +
    'float s1=pow(max(dot(n,normalize(L1+V)),0.),70.);float s2=pow(max(dot(n,normalize(L2+V)),0.),40.);' +
    'float broad=pow(max(dot(n,normalize(L1+V)),0.),7.);' +
    // brillo anisótropo de la fibra: cada hilo refleja según su dirección
    'float an=tow<.5?abs(n.x):abs(n.y);' +
    'float c=.022+prof*(.045+.5*an*.25)+prof*.34*s1*(.5+.5*an*4.)+.22*s2*prof+.04*broad;' +
    'c*=.75+.25*prof;' +
    'vec3 col=vec3(c)*vec3(.98,.99,1.04);' +
    // franja de luz que cruza la pantalla, estilo estudio de coches
    'float band=exp(-pow((g.x*.7+g.y*.5-sy*.5-fract(t*.03)*2600.+400.)/160.,2.));col+=vec3(.09,.095,.105)*band*prof;' +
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
