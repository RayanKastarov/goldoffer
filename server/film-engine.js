/* GoldOffer picture walk: the camera moves into each picture. The picture is laid on the floor, walls, ceiling and
   far wall of a room, so the near sides pass by faster than the far wall. Works for any place; no libraries. */
(function () {
  'use strict';
  var C = JSON.parse(document.getElementById('pt-cfg').textContent), $ = function (id) { return document.getElementById(id); };
  var N = C.scenes.length, UNIT = 1.6, MIX = .24, TAIL = .55; /* screens of scrolling per scene; part shared with the next one */
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
  var stage = $('stage'), rail = $('rail'), prog = $('prog'), intro = $('intro'), hint = $('hint'), endc = $('end'), spacer = $('spacer'), playBtn = $('play');
  function cl(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function ease(x) { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }
  var caps = [], dots = [];
  C.scenes.forEach(function (s, i) {
    var c = document.createElement('div'); c.className = 'cap';
    function add(tag, t, to) { var e = document.createElement(tag); e.textContent = t; (to || c).appendChild(e); return e; }
    add('small', String(i + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0')); add('h2', s.title); add('p', s.text || '');
    if (s.facts && s.facts.length) { var ul = add('ul', ''); s.facts.forEach(function (f) { add('li', f, ul); }); }
    $('caps').appendChild(c); caps.push(c);
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', s.title); add('span', s.title, b); b.addEventListener('click', function () { goScene(i); }); rail.appendChild(b); dots.push(b);
  });

  /* ---------- pictures ---------- */
  var tex = [];
  C.scenes.forEach(function (s, i) { tex[i] = { ok: false, im: null, t: null, a: 16 / 9 }; });
  function load(i) { if (i < 0 || i >= N || tex[i].im) return; var im = new Image(); tex[i].im = im; im.decoding = 'async'; im.onload = function () { tex[i].ok = true; tex[i].a = im.naturalWidth / im.naturalHeight; if (gl) upload(i); dirty = true; if (i < N - 1) load(i + 1); }; im.onerror = function () { if (i < N - 1) load(i + 1); }; im.src = C.scenes[i].img; }

  /* ---------- drawing ---------- */
  var cv = document.createElement('canvas'), gl = null, g2 = null, U = {}, dirty = true, W = 1, H = 1; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; stage.appendChild(cv);
  try { gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); } catch (e) { }
  var FS = 'precision highp float;varying vec2 q;uniform sampler2D A,B;uniform float mx,view,blur,has;uniform vec4 rA,rB;uniform vec3 cA,cB;uniform vec4 pA,pB;'
    /* r: far wall left, top, right, bottom; p: vanishing point x, y, picture aspect, screen centre x; c: camera */
    + 'vec3 look(sampler2D T,vec2 s,vec4 r,vec3 c,vec4 p){float a=p.z,k=min(1.,a/view);vec2 e=vec2(view/a,1.)*k*.965;vec2 v=p.xy;vec2 m=clamp(vec2(p.w,.5),e*.5,1.-e*.5);'
    + 'vec2 uv=m+(s-.5)*e;vec2 d=(uv-v)*vec2(a,1.);float F=1.15;vec2 lo=(r.xy-v)*vec2(a,1.)/F,hi=(r.zw-v)*vec2(a,1.)/F;'
    + 'float t=(1.-c.z)/F;if(d.x>1e-5)t=min(t,(hi.x-c.x)/d.x);else if(d.x<-1e-5)t=min(t,(lo.x-c.x)/d.x);if(d.y>1e-5)t=min(t,(hi.y-c.y)/d.y);else if(d.y<-1e-5)t=min(t,(lo.y-c.y)/d.y);'
    + 'vec3 P=c+t*vec3(d,F);vec2 o=v+P.xy/max(P.z,.001)*F/vec2(a,1.);return texture2D(T,clamp(o,.002,.998)).rgb;}'
    + 'float rnd(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}'
    + 'void main(){vec3 a=vec3(0.),b=vec3(0.);if(blur<.004){a=look(A,q,rA,cA,pA);if(mx>.001)b=look(B,q,rB,cB,pB);}else{float j=rnd(gl_FragCoord.xy);for(int i=0;i<8;i++){vec2 s=.5+(q-.5)*(1.-blur*(float(i)+j)/8.);a+=look(A,s,rA,cA,pA)/8.;if(mx>.001)b+=look(B,s,rB,cB,pB)/8.;}}'
    + 'vec3 o=mix(a,b,mx)*has;vec2 z=q-.5;o*=1.-dot(z,z)*.42;gl_FragColor=vec4(o,1.);}';
  if (gl) {
    var mk = function (ty, src) { var s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    try {
      var pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
      ['A', 'B', 'mx', 'view', 'blur', 'has', 'rA', 'rB', 'cA', 'cB', 'pA', 'pB'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); }); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
      cv.addEventListener('webglcontextlost', function () { location.reload(); });
    } catch (e) { console.error('[walk]', e.message); gl = null; var c2 = cv.cloneNode(); stage.replaceChild(c2, cv); cv = c2; }
  }
  if (!gl) g2 = cv.getContext('2d');
  function upload(i) {
    var x = tex[i]; if (x.t) return; x.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x.im); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); });
  }
  function camOf(i, u) { /* u: 0..1 through the scene, below 0 while it fades in */
    if (reduce) return [0, 0, 0];
    var out = i < N - 1 ? cl((u - 1 + MIX) / MIX, 0, 1) : 0, side = i % 2 ? 1 : -1;
    return [side * .022 * Math.sin(cl(u, 0, 1) * Math.PI), Math.sin(u * 21) * .0022, cl(.09 + .36 * u + .3 * out * out, 0, .86)];
  }
  function put(slot, i, u) {
    var s = C.scenes[i], r = s.r || [.3, .24, .7, .68], v = s.v || [.5, .5], x = tex[i], c = camOf(i, u), n = slot ? 'B' : 'A';
    gl.activeTexture(slot ? gl.TEXTURE1 : gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform4f(U['r' + n], r[0], r[1], r[2], r[3]); gl.uniform3f(U['c' + n], c[0], c[1], c[2]);
    /* a tall phone sees a part of the picture: look slowly from one side to the other */
    var pan = W / H < 1 && !reduce ? (i % 2 ? -1 : 1) * (.16 * (cl(u, -.2, 1.2) - .5)) : 0; gl.uniform4f(U['p' + n], v[0], v[1], x.a, v[0] + pan);
  }
  function flat(i, u, al) { var x = tex[i], z = 1 + (reduce ? 0 : .3 * cl(u + .2, 0, 1.6)), k = Math.max(W / x.im.naturalWidth, H / x.im.naturalHeight) * z, w = x.im.naturalWidth * k, h = x.im.naturalHeight * k; g2.globalAlpha = al; g2.drawImage(x.im, (W - w) / 2, (H - h) / 2, w, h); }
  function draw(s) {
    var i = cl(Math.floor(s), 0, N - 1), u = s - i, mx = i < N - 1 ? cl((u - 1 + MIX) / MIX, 0, 1) : 0, a = tex[i].ok, b = i < N - 1 && tex[i + 1].ok;
    load(i); if (mx > 0 && !b) mx = 0; if (!a && b) { i++; u -= 1; mx = 0; a = b; }
    if (!gl) { g2.globalAlpha = 1; g2.fillStyle = '#050507'; g2.fillRect(0, 0, W, H); if (a) flat(i, u, 1); if (mx) flat(i + 1, u - 1, ease(mx)); return; }
    gl.uniform1f(U.has, a ? 1 : 0); if (a) { put(0, i, u); put(1, mx ? i + 1 : i, mx ? u - 1 : u); }
    gl.uniform1f(U.mx, ease((mx - .25) / .6)); gl.uniform1f(U.view, W / H); gl.uniform1f(U.blur, reduce ? 0 : Math.sin(mx * Math.PI) * .16); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- texts ---------- */
  function words(s) {
    prog.style.width = cl(s / END, 0, 1) * 100 + '%'; var act = cl(Math.floor(s + MIX * .5), 0, N - 1);
    caps.forEach(function (c, j) { var u = s - j, on = cl((u - (j ? .02 : .2)) / .12, 0, 1) * (j < N - 1 ? cl((.8 - u) / .12, 0, 1) : cl((1.2 - u) / .15, 0, 1)); if (on <= .01) { c.style.visibility = 'hidden'; return; } c.style.visibility = 'visible'; c.style.opacity = on.toFixed(3); c.style.transform = 'translateY(' + ((1 - on) * 16).toFixed(1) + 'px)'; });
    dots.forEach(function (d, i) { d.classList.toggle('on', i === act); }); intro.style.opacity = cl(1 - s / .18, 0, 1).toFixed(3); hint.style.opacity = s > .06 ? 0 : 1; endc.classList.toggle('on', s > END - .22);
  }

  /* ---------- scrolling: the camera glides after the finger or the wheel ---------- */
  var END = N - 1 + 1 + TAIL * .7, pos = 0, last = 0, prMax = Math.min(window.devicePixelRatio || 1, Math.min(innerWidth, innerHeight) < 560 ? 1.6 : 1.5), prNow = prMax, slow = 0, nF = 0;
  function sy() { return window.scrollY || document.documentElement.scrollTop || 0; }
  function size() { spacer.style.height = (END * UNIT + 1) * innerHeight + 'px'; W = Math.round(innerWidth * prNow); H = Math.round(innerHeight * prNow); cv.width = W; cv.height = H; if (gl) gl.viewport(0, 0, W, H); dirty = true; }
  var resized = false; addEventListener('resize', function () { resized = true; dirty = true; }); size();
  function frame(t) {
    requestAnimationFrame(frame); var raw = t - last, dt = Math.min(.1, raw / 1000); last = t;
    if (auto) { var y = sy() + UNIT * innerHeight / 5.2 * dt; autoY = Math.max(autoY + UNIT * innerHeight / 5.2 * dt, y - 2); scrollTo(0, autoY); if (autoY >= END * UNIT * innerHeight - 2) stopAuto(); }
    var tgt = cl(sy() / (UNIT * innerHeight), 0, END), d = tgt - pos;
    if (Math.abs(d) < 1e-4 && !dirty) return; if (resized) { resized = false; size(); } dirty = false; pos = reduce || Math.abs(d) < 1e-4 ? tgt : pos + d * (1 - Math.exp(-dt * 6.5)); draw(pos); words(pos);
    /* weak phone: draw fewer pixels instead of dropping frames */
    slow += raw; if (++nF >= 20) { var av = slow / nF; slow = nF = 0; if (av > 26 && av < 400 && prNow > .6) { prNow = Math.max(.6, prNow * .82); resized = dirty = true; } }
  }
  var auto = false, autoY = 0, bg = document.documentElement.lang === 'bg', playT = playBtn ? playBtn.textContent : ''; function stopAuto() { auto = false; if (playBtn) playBtn.textContent = playT; }
  function goScene(i) { stopAuto(); scrollTo({ top: (i ? i + .12 : 0) * UNIT * innerHeight, behavior: reduce ? 'auto' : 'smooth' }); }
  addEventListener('keydown', function (e) { var c = Math.floor(pos + .02); if (['ArrowDown', 'PageDown', ' ', 'ArrowRight'].indexOf(e.key) > -1) { if (/BUTTON|^A$/.test(e.target.tagName) && e.key === ' ') return; e.preventDefault(); if (c >= N - 1) { stopAuto(); scrollTo({ top: END * UNIT * innerHeight, behavior: reduce ? 'auto' : 'smooth' }); } else goScene(c + 1); } else if (['ArrowUp', 'PageUp', 'ArrowLeft'].indexOf(e.key) > -1) { e.preventDefault(); goScene(Math.max(0, c - 1)); } });
  if (playBtn) playBtn.addEventListener('click', function () { if (auto) { stopAuto(); return; } if (pos >= END - .05) { scrollTo(0, 0); pos = 0; } autoY = pos >= END - .05 ? 0 : sy(); auto = true; playBtn.textContent = bg ? 'Пауза' : 'Pause'; });
  ['wheel', 'touchstart'].forEach(function (ev) { addEventListener(ev, function () { if (auto) stopAuto(); }, { passive: true }); });
  if ($('again')) $('again').addEventListener('click', function () { stopAuto(); scrollTo(0, 0); });
  var sh = $('share'); if (sh) sh.addEventListener('click', function () { var u = C.url || location.href.split('#')[0]; if (navigator.share) navigator.share({ title: C.name, url: u }).catch(function () { }); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { var was = sh.textContent; sh.textContent = bg ? 'Копирано' : 'Link copied'; setTimeout(function () { sh.textContent = was; }, 1800); }); });
  window.__ptSet = function (s) { scrollTo(0, s * UNIT * innerHeight); pos = s; dirty = true; draw(pos); words(pos); }; window.__ptReady = function () { return tex.every(function (x) { return x.ok; }); };
  load(0); requestAnimationFrame(frame);
})();
