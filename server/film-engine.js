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
  C.scenes.forEach(function (s, i) { tex[i] = { ok: false, im: null, t: null, a: 16 / 9, w: [0, 1], f: '' }; });
  /* a phone held upright gets a tall file of the middle part, a big screen a bigger file: both are sharper than the usual one */
  function pick(s) { var v = innerWidth / innerHeight, px = Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(2, window.devicePixelRatio || 1); return s.tall && v < .62 ? [s.tall, s.win] : s.big && px > 1500 ? [s.big, [0, 1]] : [s.img, [0, 1]]; }
  function done(i, im, f, w) { var x = tex[i]; if (x.f !== f) return; x.im = im; x.iw = im.naturalWidth || im.width; x.ih = im.naturalHeight || im.height; x.w = w; x.a = x.iw / x.ih / (w[1] - w[0]); x.ok = true; if (gl) upload(i); dirty = true; if (i < N - 1) load(i + 1); }
  function plain(i, f, w, usual) { var im = new Image(); im.decoding = 'async'; im.onload = function () { done(i, im, f, w); }; im.onerror = function () { if (!usual && f !== C.scenes[i].img) { tex[i].f = C.scenes[i].img; plain(i, C.scenes[i].img, [0, 1], true); } else if (i < N - 1) load(i + 1); }; im.src = f; }
  function load(i) {
    if (i < 0 || i >= N || tex[i].f) return; var p = pick(C.scenes[i]), f = p[0]; tex[i].f = f;
    /* decoding a big picture takes a moment: away from the main thread, so scrolling does not stop for it */
    if (gl && window.createImageBitmap && window.fetch) fetch(f).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(function (im) { done(i, im, f, p[1]); }).catch(function () { plain(i, f, p[1]); });
    else plain(i, f, p[1]);
  }
  /* the phone was turned: the other file fits now */
  function again() { for (var i = 0, n = -1; i < N; i++) { var p = pick(C.scenes[i]); if (tex[i].f && p[0] !== tex[i].f && (p[1][0] !== tex[i].w[0])) { tex[i].f = ''; if (n < 0) n = i; } } if (n > -1) load(cl(Math.floor(pos), 0, N - 1)), load(n); }

  /* ---------- drawing ---------- */
  var cv = document.createElement('canvas'), gl = null, g2 = null, U = {}, dirty = true, W = 1, H = 1; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; stage.appendChild(cv);
  try { gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); } catch (e) { }
  var FS = 'precision highp float;varying vec2 q;uniform sampler2D A,B;uniform float mx,view,blur,has;uniform vec4 rA,rB;uniform vec3 cA,cB;uniform vec4 pA,pB,wA,wB;uniform vec2 lit;'
    /* r: far wall left, top, right, bottom; p: vanishing point x, y, picture aspect, screen centre x; c: camera */
    /* w: first column and width of the file inside the whole picture, then the size of one file pixel; a picture drawn bigger than it is keeps its edges */
    + 'vec3 tap(sampler2D T,vec2 o,vec4 w,float q){o=clamp(vec2((o.x-w.x)/w.y,o.y),.002,.998);if(q<.5)return texture2D(T,o).rgb;vec2 z=w.zw,g=o/z-.5,f=fract(g),b=(floor(g)+.5)*z;'
    + 'vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),n=w1+w2,m=b+z*w2/n,l=b-z,h=b+2.*z;'
    + 'vec3 k=texture2D(T,m).rgb*n.x*n.y+texture2D(T,vec2(m.x,l.y)).rgb*n.x*w0.y+texture2D(T,vec2(m.x,h.y)).rgb*n.x*w3.y+texture2D(T,vec2(l.x,m.y)).rgb*w0.x*n.y+texture2D(T,vec2(h.x,m.y)).rgb*w3.x*n.y;'
    + 'return clamp(k/(n.x*n.y+n.x*(w0.y+w3.y)+n.y*(w0.x+w3.x)),0.,1.);}'
    + 'vec3 look(sampler2D T,vec2 s,vec4 r,vec3 c,vec4 p,vec4 w,float q){float a=p.z,k=min(1.,a/view);vec2 e=vec2(view/a,1.)*k*.965;vec2 v=p.xy;vec2 m=clamp(vec2(p.w,.5),e*.5,1.-e*.5);'
    + 'vec2 uv=m+(s-.5)*e;vec2 d=(uv-v)*vec2(a,1.);float F=1.15;vec2 lo=(r.xy-v)*vec2(a,1.)/F,hi=(r.zw-v)*vec2(a,1.)/F;'
    + 'float t=(1.-c.z)/F;if(d.x>1e-5)t=min(t,(hi.x-c.x)/d.x);else if(d.x<-1e-5)t=min(t,(lo.x-c.x)/d.x);if(d.y>1e-5)t=min(t,(hi.y-c.y)/d.y);else if(d.y<-1e-5)t=min(t,(lo.y-c.y)/d.y);'
    + 'vec3 P=c+t*vec3(d,F);vec2 o=v+P.xy/max(P.z,.001)*F/vec2(a,1.);return tap(T,o,w,q);}'
    + 'float rnd(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}'
    /* lit: how much evening and how much night; warm bright spots stay on as lamps */
    + 'vec3 tone(vec3 o){float l=dot(o,vec3(.3,.59,.11));vec3 d=mix(vec3(l),o,1.08)*vec3(1.12,.83,.64)+vec3(.05,.012,.03)*(1.-q.y);d=mix(d,d*d*(3.-2.*d),.35);'
    + 'float lamp=smoothstep(.06,.3,o.r-o.b)*smoothstep(.42,.86,l);vec3 n=pow(mix(vec3(l),o,.45),vec3(1.04));n=n/(1.+n*1.5)*vec3(.36,.45,.66)+vec3(.007,.01,.02);n=mix(n,o*vec3(1.06,.86,.6),lamp*.85);return mix(mix(o,d,lit.x),n,lit.y);}'
    + 'void main(){vec3 a=vec3(0.),b=vec3(0.);if(blur<.004){a=look(A,q,rA,cA,pA,wA,1.);if(mx>.001)b=look(B,q,rB,cB,pB,wB,0.);}else{float j=rnd(gl_FragCoord.xy);for(int i=0;i<8;i++){vec2 s=.5+(q-.5)*(1.-blur*(float(i)+j)/8.);a+=look(A,s,rA,cA,pA,wA,0.)/8.;if(mx>.001)b+=look(B,s,rB,cB,pB,wB,0.)/8.;}}'
    + 'vec3 o=tone(mix(a,b,mx))*has;vec2 z=q-.5;o*=1.-dot(z,z)*.42;gl_FragColor=vec4(o,1.);}';
  if (gl) {
    var mk = function (ty, src) { var s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    try {
      var pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
      ['A', 'B', 'mx', 'view', 'blur', 'has', 'rA', 'rB', 'cA', 'cB', 'pA', 'pB', 'wA', 'wB', 'lit'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); }); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
      cv.addEventListener('webglcontextlost', function () { location.reload(); });
    } catch (e) { console.error('[walk]', e.message); gl = null; var c2 = cv.cloneNode(); stage.replaceChild(c2, cv); cv = c2; }
  }
  if (!gl) g2 = cv.getContext('2d');
  function upload(i) {
    var x = tex[i]; if (x.t) gl.deleteTexture(x.t); x.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x.im); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); }); if (x.im.close) x.im.close(); x.im = null;
  }
  function camOf(i, u) { /* u: 0..1 through the scene, below 0 while it fades in */
    if (reduce) return [0, 0, 0];
    var out = i < N - 1 ? cl((u - 1 + MIX) / MIX, 0, 1) : 0, side = i % 2 ? 1 : -1;
    return [side * .022 * Math.sin(cl(u, 0, 1) * Math.PI), Math.sin(u * 21) * .0022, cl(.09 + .36 * u + .3 * out * out, 0, .86)];
  }
  function put(slot, i, u) {
    var s = C.scenes[i], r = s.r || [.3, .24, .7, .68], v = s.v || [.5, .5], x = tex[i], c0 = camOf(i, u), c = [cl(c0[0] + eye[0] * .05, -.075, .075), cl(c0[1] + eye[1] * .03, -.04, .04), c0[2]], n = slot ? 'B' : 'A';
    gl.activeTexture(slot ? gl.TEXTURE1 : gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform4f(U['r' + n], r[0], r[1], r[2], r[3]); gl.uniform3f(U['c' + n], c[0], c[1], c[2]);
    /* a tall phone sees a part of the picture: look slowly from one side to the other */
    var pan = W / H < 1 && !reduce ? (i % 2 ? -1 : 1) * (.16 * (cl(u, -.2, 1.2) - .5)) : 0; gl.uniform4f(U['p' + n], v[0], v[1], x.a, v[0] + pan); gl.uniform4f(U['w' + n], x.w[0], x.w[1] - x.w[0], 1 / x.iw, 1 / x.ih);
  }
  /* looking around: the mouse on a computer, tilting on a phone that allows it */
  var eye = [0, 0], eyeTo = [0, 0], lit = [0, 0], litTo = [0, 0], tilt0 = null;
  if (!reduce) {
    addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') eyeTo = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { eyeTo = [0, 0]; });
    addEventListener('deviceorientation', function (e) { if (e.gamma == null || innerWidth > innerHeight) return; if (!tilt0) tilt0 = [e.gamma, e.beta]; tilt0[0] += (e.gamma - tilt0[0]) * .01; tilt0[1] += (e.beta - tilt0[1]) * .01; var x = cl((e.gamma - tilt0[0]) / 22, -1, 1), y = cl((e.beta - tilt0[1]) / 26, -1, 1); if (Math.abs(x - eyeTo[0]) + Math.abs(y - eyeTo[1]) > .03) eyeTo = [x, y]; });
  }
  function drift(dt) { /* true while the look or the light is still moving */
    var k = 1 - Math.exp(-dt * 4), m = 0; [[eye, eyeTo], [lit, litTo]].forEach(function (p) { for (var j = 0; j < 2; j++) { var g = p[1][j] - p[0][j]; if (Math.abs(g) < .002) p[0][j] = p[1][j]; else { p[0][j] += g * (reduce ? 1 : k); m = 1; } } }); return !!m;
  }
  function flat(i, u, al) { var x = tex[i], z = 1 + (reduce ? 0 : .3 * cl(u + .2, 0, 1.6)), k = Math.max(W / x.iw, H / x.ih) * z, w = x.iw * k, h = x.ih * k; g2.globalAlpha = al; g2.drawImage(x.im, (W - w) / 2, (H - h) / 2, w, h); }
  function draw(s) {
    var i = cl(Math.floor(s), 0, N - 1), u = s - i, mx = i < N - 1 ? cl((u - 1 + MIX) / MIX, 0, 1) : 0, a = tex[i].ok, b = i < N - 1 && tex[i + 1].ok;
    load(i); if (mx > 0 && !b) mx = 0; if (!a && b) { i++; u -= 1; mx = 0; a = b; }
    if (!gl) { g2.globalAlpha = 1; g2.fillStyle = '#050507'; g2.fillRect(0, 0, W, H); if (a) flat(i, u, 1); if (mx) flat(i + 1, u - 1, ease(mx)); return; }
    gl.uniform1f(U.has, a ? 1 : 0); gl.uniform2f(U.lit, lit[0], lit[1]); if (a) { put(0, i, u); put(1, mx ? i + 1 : i, mx ? u - 1 : u); }
    gl.uniform1f(U.mx, ease((mx - .25) / .6)); gl.uniform1f(U.view, W / H); gl.uniform1f(U.blur, reduce ? 0 : Math.sin(mx * Math.PI) * .16); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- texts ---------- */
  function words(s) {
    prog.style.width = cl(s / END, 0, 1) * 100 + '%'; var act = cl(Math.floor(s + MIX * .5), 0, N - 1);
    caps.forEach(function (c, j) { var u = s - j, on = cl((u - (j ? .02 : .2)) / .12, 0, 1) * (j < N - 1 ? cl((.8 - u) / .12, 0, 1) : cl((1.2 - u) / .15, 0, 1)); if (on <= .01) { c.style.visibility = 'hidden'; return; } c.style.visibility = 'visible'; c.style.opacity = on.toFixed(3); c.style.transform = 'translateY(' + ((1 - on) * 16).toFixed(1) + 'px)'; });
    dots.forEach(function (d, i) { d.classList.toggle('on', i === act); }); intro.style.opacity = cl(1 - s / .18, 0, 1).toFixed(3); hint.style.opacity = s > .06 ? 0 : 1; endc.classList.toggle('on', s > END - .22);
  }

  /* ---------- scrolling: the camera glides after the finger or the wheel ---------- */
  var END = N - 1 + 1 + TAIL * .7, pos = 0, last = 0, prMax = Math.min(window.devicePixelRatio || 1, Math.min(innerWidth, innerHeight) < 560 ? 2 : Math.max(1, Math.min(2, Math.sqrt(3.7e6 / (innerWidth * innerHeight))))), prNow = prMax, slow = 0, nF = 0;
  function sy() { return window.scrollY || document.documentElement.scrollTop || 0; }
  function size() { spacer.style.height = (END * UNIT + 1) * innerHeight + 'px'; W = Math.round(innerWidth * prNow); H = Math.round(innerHeight * prNow); cv.width = W; cv.height = H; if (gl) gl.viewport(0, 0, W, H); dirty = true; }
  var resized = false; addEventListener('resize', function () { resized = true; dirty = true; }); size();
  function frame(t) {
    requestAnimationFrame(frame); var raw = t - last, dt = Math.min(.1, raw / 1000); last = t;
    if (auto) { var y = sy() + UNIT * innerHeight / 5.2 * dt; autoY = Math.max(autoY + UNIT * innerHeight / 5.2 * dt, y - 2); scrollTo(0, autoY); if (autoY >= END * UNIT * innerHeight - 2) stopAuto(); }
    var tgt = cl(sy() / (UNIT * innerHeight), 0, END), d = tgt - pos;
    if (drift(dt)) dirty = true; if (sound) sound(tgt - pos); if (Math.abs(d) < 1e-4 && !dirty) return; if (resized) { resized = false; size(); again(); } dirty = false; pos = reduce || Math.abs(d) < 1e-4 ? tgt : pos + d * (1 - Math.exp(-dt * 6.5)); draw(pos); words(pos);
    /* weak phone: draw fewer pixels instead of dropping frames */
    slow += raw; if (++nF >= 20) { var av = slow / nF; slow = nF = 0; if (av > 26 && av < 400 && prNow > .6) { prNow = Math.max(.6, prNow * .82); resized = dirty = true; } }
  }
  var auto = false, autoY = 0, bg = document.documentElement.lang === 'bg', playT = playBtn ? playBtn.textContent : ''; function stopAuto() { auto = false; if (playBtn) playBtn.textContent = playT; }
  function goScene(i) { stopAuto(); scrollTo({ top: (i ? i + .12 : 0) * UNIT * innerHeight, behavior: reduce ? 'auto' : 'smooth' }); }
  addEventListener('keydown', function (e) { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; var c = Math.floor(pos + .02); if (['ArrowDown', 'PageDown', ' ', 'ArrowRight'].indexOf(e.key) > -1) { if (/BUTTON|^A$/.test(e.target.tagName) && e.key === ' ') return; e.preventDefault(); if (c >= N - 1) { stopAuto(); scrollTo({ top: END * UNIT * innerHeight, behavior: reduce ? 'auto' : 'smooth' }); } else goScene(c + 1); } else if (['ArrowUp', 'PageUp', 'ArrowLeft'].indexOf(e.key) > -1) { e.preventDefault(); goScene(Math.max(0, c - 1)); } });
  if (playBtn) playBtn.addEventListener('click', function () { if (auto) { stopAuto(); return; } if (pos >= END - .05) { scrollTo(0, 0); pos = 0; } autoY = pos >= END - .05 ? 0 : sy(); auto = true; playBtn.textContent = bg ? 'Пауза' : 'Pause'; });
  ['wheel', 'touchstart'].forEach(function (ev) { addEventListener(ev, function () { if (auto) stopAuto(); }, { passive: true }); });
  /* the light: as in the picture, evening, night */
  var LIT = { photo: [0, 0], dusk: [1, 0], night: [0, 1] }, KEYS = ['photo', 'dusk', 'night'], NAMES = bg ? { photo: 'Светлина: ден', dusk: 'Светлина: залез', night: 'Светлина: нощ' } : { photo: 'Light: day', dusk: 'Light: sunset', night: 'Light: night' }, now = LIT[C.light] ? C.light : 'photo', lb = $('light');
  function light(k, jump) { now = k; litTo = LIT[k].slice(); if (jump) lit = litTo.slice(); dirty = true; if (lb) { lb.dataset.k = k; lb.title = NAMES[k]; lb.setAttribute('aria-label', NAMES[k]); } }
  if (lb) { if (!gl) lb.hidden = true; else lb.addEventListener('click', function () { light(KEYS[(KEYS.indexOf(now) + 1) % 3]); }); } light(now, true);
  /* the sound is made here, there is no file: air outside, a soft room tone inside, steps of wind while walking */
  var sound = null, sb = $('sound'), ac = null, master = null, on = false;
  function build() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    var len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), da = buf.getChannelData(0), b = 0; for (var i = 0; i < len; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; da[i] = b * 3.2; } for (i = 0; i < 4000; i++) da[i] = da[i] * i / 4000 + da[len - 4000 + i] * (1 - i / 4000);
    var air = ac.createBufferSource(); air.buffer = buf; air.loop = true; air.loopEnd = (len - 4000) / ac.sampleRate; var f = ac.createBiquadFilter(), ag = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 500; ag.gain.value = .3; air.connect(f); f.connect(ag); ag.connect(master); air.start();
    var pad = ac.createGain(); pad.gain.value = .05; pad.connect(master); [110, 164.8, 220, 277.2].forEach(function (hz, j) { var o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.frequency.value = hz; o.detune.value = j * 3 - 4; g.gain.value = .3; l.frequency.value = .05 + j * .023; lg.gain.value = .2; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(pad); o.start(); l.start(); });
    sound = function (sp) { if (!on) return; var s = C.scenes[cl(Math.round(pos), 0, N - 1)], out = !s.r || s.r[1] < -.3, t = ac.currentTime, v = Math.min(1, Math.abs(sp) * 1.6); f.frequency.setTargetAtTime((out ? 900 : 260) + v * 900, t, .5); ag.gain.setTargetAtTime((out ? .32 : .14) + v * .25, t, .4); pad.gain.setTargetAtTime(out ? .03 : .07, t, 1); };
  }
  function setSound(v) { on = v; if (v && !ac) build(); if (ac) { if (v) ac.resume(); master.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .4); } var n = bg ? (v ? 'Спри звука' : 'Пусни звука') : (v ? 'Turn the sound off' : 'Turn the sound on'); sb.classList.toggle('on', v); sb.setAttribute('aria-pressed', v); sb.title = n; sb.setAttribute('aria-label', n); }
  if (sb) { if (!(window.AudioContext || window.webkitAudioContext)) sb.hidden = true; else { sb.addEventListener('click', function () { setSound(!on); }); setSound(false); } document.addEventListener('visibilitychange', function () { if (ac && on) document.hidden ? ac.suspend() : ac.resume(); }); }
  /* a question to the owner, on the last screen */
  var ask = $('ask'); if (ask && C.ask) ask.addEventListener('submit', function (e) {
    e.preventDefault(); var m = $('askm'), bt = ask.querySelector('button'), d = {}; ['name', 'email', 'text'].forEach(function (k) { d[k] = ask.elements[k].value.trim(); }); bt.disabled = true; m.textContent = '';
    fetch(C.ask, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.message || ''); }); }).then(function () { ask.reset(); ask.classList.add('sent'); m.textContent = bg ? 'Изпратено. Ще ти отговорят на имейла.' : 'Sent. The reply will come to your email.'; }).catch(function (x) { m.textContent = (!bg && x.message) || (bg ? 'Не се изпрати. Провери имейла и опитай пак.' : 'It was not sent. Please try again.'); }).then(function () { bt.disabled = false; });
  });
  if ($('again')) $('again').addEventListener('click', function () { stopAuto(); scrollTo(0, 0); });
  var sh = $('share'); if (sh) sh.addEventListener('click', function () { var u = C.url || location.href.split('#')[0]; if (navigator.share) navigator.share({ title: C.name, url: u }).catch(function () { }); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { var was = sh.textContent; sh.textContent = bg ? 'Копирано' : 'Link copied'; setTimeout(function () { sh.textContent = was; }, 1800); }); });
  window.__ptSet = function (s) { scrollTo(0, s * UNIT * innerHeight); pos = s; dirty = true; draw(pos); words(pos); }; window.__ptReady = function () { return tex.every(function (x) { return x.ok; }); };
  /* which rooms were seen, sent once when the visitor leaves: only room numbers, nothing about the person */
  var seen = {}, told = false; if (C.seen && navigator.sendBeacon) {
    setInterval(function () { if (!document.hidden) seen[cl(Math.round(pos - .3), 0, N - 1)] = 1; if (pos > END - .3) seen.end = 1; }, 700);
    var tell = function () { if (told || !seen[0] && !Object.keys(seen).length) return; told = true; var l = Object.keys(seen).filter(function (k) { return k !== 'end'; }).map(function (k) { return +C.scenes[k].img.split('/').pop(); }); navigator.sendBeacon(C.seen, new Blob([JSON.stringify({ rooms: l, end: !!seen.end })], { type: 'application/json' })); };
    addEventListener('pagehide', tell);
  }
  load(0); requestAnimationFrame(frame);
})();
