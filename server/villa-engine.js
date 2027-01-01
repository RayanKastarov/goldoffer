/* GoldOffer house walk: a house built from the customer's words (floors, stairs, garage, cars, pool, rooms) and a camera that walks through it as you scroll. */
(function () {
  var cfgEl = document.getElementById('go-villa-cfg');
  if (!cfgEl) return;
  var cfg = {}; try { cfg = JSON.parse(cfgEl.textContent || '{}'); } catch (e) { }
  try { var tc = document.createElement('canvas'); if (!(tc.getContext('webgl2') || tc.getContext('webgl'))) return; } catch (e) { return; }
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var lite = document.documentElement.classList.contains('go-lite') || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  var small = Math.min(innerWidth, innerHeight) < 560;
  /* the house the customer described; older pages have no description and stay a one-floor villa with a pool */
  var hs = cfg.house || { floors: 1, cars: 0, pool: true, rooms: [] }, N = Math.min(6, Math.max(1, hs.floors | 0)), CARS = Math.min(4, Math.max(0, hs.cars | 0)), POOL = hs.pool !== false;
  var T = Object.assign({ floor: 'Floor %a of %b', play: 'Play tour', sound: 'Sound', mute: 'Sound off', pause: 'Pause', hint: 'Scroll to walk through the villa', again: 'Walk again', call: 'Call to book a viewing' }, cfg.words || {});

  Promise.all([import('three'), import('three/addons/environments/RoomEnvironment.js').catch(function () { return null; }), import('three/addons/utils/BufferGeometryUtils.js').catch(function () { return null; })]).then(function (m) {
    start(m[0], m[1], m[2]);
  }).catch(function (e) { console.error('[house]', e && e.message); document.documentElement.classList.remove('gv-pre'); });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function start(THREE, RE, BGU) {
    var accentHex = cfg.accent || '#e9c46a';
    var TOD = (cfg.time === 'day' || cfg.time === 'night') ? cfg.time : 'dusk';
    var accent = new THREE.Color(accentHex);
    var cv = document.createElement('canvas'); cv.id = 'gv-canvas';
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !lite && !small, powerPreference: 'high-performance' }); } catch (e) { document.documentElement.classList.remove('gv-pre'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, (lite || small) ? 1.25 : 1.75));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = TOD === 'day' ? 1.0 : 1.08;
    var scene = new THREE.Scene();

    /* ---------- sky ---------- */
    (function () {
      var c = document.createElement('canvas'); c.width = 4; c.height = 256; var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
      if (TOD === 'day') { gr.addColorStop(0, '#3f78c4'); gr.addColorStop(.45, '#78a8dc'); gr.addColorStop(.78, '#b9d6ee'); gr.addColorStop(1, '#eef0e6'); }
      else if (TOD === 'night') { gr.addColorStop(0, '#03050d'); gr.addColorStop(.5, '#0a1226'); gr.addColorStop(.85, '#17223f'); gr.addColorStop(1, '#233258'); }
      else { gr.addColorStop(0, '#070b1a'); gr.addColorStop(.38, '#142243'); gr.addColorStop(.66, '#3a4a74'); gr.addColorStop(.86, '#b78a6e'); gr.addColorStop(1, '#e7b27c'); }
      g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
      var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      var dome = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -2; dome.position.y = -30; scene.add(dome); scene.background = new THREE.Color(TOD === 'day' ? 0xc4d8ec : TOD === 'night' ? 0x0b1226 : 0x2a3350);
    })();
    scene.fog = new THREE.Fog(TOD === 'day' ? 0xc4d8ec : TOD === 'night' ? 0x0b1226 : 0x2a3350, TOD === 'day' ? 70 : 38, TOD === 'day' ? 330 : 120);
    if (RE && !lite) { try { var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RE.RoomEnvironment(), 0.04).texture; } catch (e) { } }

    /* ---------- procedural textures (grey, tinted by each material) ---------- */
    var aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1), rs = 4242;
    function rr() { rs = (rs * 16807) % 2147483647; return (rs - 1) / 2147483646; }
    function tex(w, h, draw, rep) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (rep) t.repeat.set(rep, rep); return t; }
    function gry(v, a) { v = Math.max(0, Math.min(255, v | 0)); return 'rgba(' + v + ',' + v + ',' + v + ',' + (a == null ? 1 : a) + ')'; }
    function speck(g, w, h, n, amp, base) { for (var i = 0; i < n; i++) { g.fillStyle = gry(base + (rr() - .5) * amp, .5); g.fillRect(rr() * w, rr() * h, 1 + rr() * 2, 1 + rr() * 2); } }
    var tPlaster = tex(256, 256, function (g, w, h) { g.fillStyle = gry(238); g.fillRect(0, 0, w, h); speck(g, w, h, 2600, 26, 236); });
    var tWoodT = tex(512, 512, function (g, w, h) {
      var n = 6, ph = h / n; for (var i = 0; i < n; i++) { var base = 214 + (rr() - .5) * 26; g.fillStyle = gry(base); g.fillRect(0, i * ph, w, ph);
        for (var k = 0; k < 46; k++) { var y = i * ph + rr() * ph; g.strokeStyle = gry(base - 22 - rr() * 30, .25); g.lineWidth = .6 + rr() * 1.4; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (rr() - .5) * 5, w * .7, y + (rr() - .5) * 5, w, y + (rr() - .5) * 3); g.stroke(); }
        var cut = rr() * w; g.fillStyle = gry(60, .5); g.fillRect(cut, i * ph, 2, ph); g.fillStyle = gry(70, .65); g.fillRect(0, i * ph, w, 2); }
    });
    var tTile = tex(512, 512, function (g, w, h) { for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) { g.fillStyle = gry(236 + (rr() - .5) * 12); g.fillRect(a * 256, b * 256, 256, 256);
        for (var v = 0; v < 5; v++) { g.strokeStyle = gry(170, .2); g.lineWidth = 1 + rr() * 2; g.beginPath(); var x0 = a * 256 + rr() * 256, y0 = b * 256 + rr() * 256; g.moveTo(x0, y0); g.bezierCurveTo(x0 + 60, y0 + 30 * (rr() - .5), x0 + 120, y0 + 60 * (rr() - .5), x0 + 40 + rr() * 140, y0 + 120 * (rr() - .3)); g.stroke(); } }
      g.fillStyle = gry(150); g.fillRect(0, 0, w, 3); g.fillRect(0, 254, w, 4); g.fillRect(0, 0, 3, h); g.fillRect(254, 0, 4, h); speck(g, w, h, 1500, 20, 230); });
    var tMarbleT = tex(512, 512, function (g, w, h) { g.fillStyle = gry(246); g.fillRect(0, 0, w, h); for (var v = 0; v < 9; v++) { g.strokeStyle = gry(130, .18 + rr() * .2); g.lineWidth = .8 + rr() * 2.4; g.beginPath(); var x0 = rr() * w, y0 = rr() * h; g.moveTo(x0, y0); g.bezierCurveTo(x0 + 120 * (rr() - .3), y0 + 90 * rr(), x0 + 200 * (rr() - .3), y0 + 200 * rr(), x0 + 240 * (rr() - .2), y0 + 300 * rr()); g.stroke(); } });
    var tStoneT = tex(256, 256, function (g, w, h) { g.fillStyle = gry(208); g.fillRect(0, 0, w, h); speck(g, w, h, 4200, 60, 200); g.fillStyle = gry(120, .5); g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); });
    var tGrassT = tex(256, 256, function (g, w, h) { g.fillStyle = gry(176); g.fillRect(0, 0, w, h); for (var i = 0; i < 5200; i++) { g.strokeStyle = gry(120 + rr() * 110, .55); g.lineWidth = 1; var x = rr() * w, y = rr() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr() - .5) * 4, y - 3 - rr() * 5); g.stroke(); } }, 46);
    var DAYC = TOD === 'day', NIGHTC = TOD === 'night';

    /* ---------- materials ---------- */
    function M(c, r, mt, o) {
      o = Object.assign({}, o || {}); var tile = o.tile; delete o.tile; var m;
      if (lite) { var lp = { color: c }; ['map', 'emissive', 'emissiveIntensity', 'side'].forEach(function (k) { if (o[k] != null) lp[k] = o[k]; }); m = new THREE.MeshLambertMaterial(lp); }
      else m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? .7 : r, metalness: mt || 0, envMapIntensity: .35 }, o));
      if (tile) m.userData.tile = tile; return m;
    }
    var mWall = M(0xefe9df, .92, 0, { map: tPlaster, tile: 3 }), mWallD = M(0x2b2c31, .75), mCeil = M(0xf4f0e8, .95, 0, { map: tPlaster, tile: 3 }), mRoof = M(0x34353c, .7, .1), mStone = M(0xdcd5c8, .38, 0, { map: tTile, tile: 1.8 }), mStoneD = M(0x4a4b52, .45, 0, { map: tStoneT, tile: 2 }),
      mWoodF = M(0xb98a5a, .5, 0, { map: tWoodT, tile: 2.6 }), mWoodF2 = M(0x9c7550, .55, 0, { map: tWoodT, tile: 2.6 }), mWood = M(0x6a4a32, .6, 0, { map: tWoodT, tile: 1.4 }), mWoodL = M(0xd2a874, .6, 0, { map: tWoodT, tile: 1.6 }), mMarble = M(0xf7f5f0, .2, .02, { envMapIntensity: .8, map: tMarbleT, tile: 2 }),
      mGold = M(accent, .28, 1, { envMapIntensity: 1.1 }), mBlack = M(0x101013, .45, .35), mFab = M(0xa49e94, .96), mFab2 = M(0xcdbb9f, .95), mBed = M(0xf6f2ea, .92),
      mRug = M(0xbfb5a4, 1, 0, { map: tPlaster, tile: .5 }), mRug2 = M(0x4a4e57, 1, 0, { map: tPlaster, tile: .5 }), mGrass = M(DAYC ? 0x6a9a4e : NIGHTC ? 0x1a2c22 : 0x557a4e, 1, 0, { map: tGrassT }), mLeaf = M(DAYC ? 0x4d8a46 : NIGHTC ? 0x1d3a2b : 0x3a7048, .9), mLeaf2 = M(DAYC ? 0x3a7a3e : NIGHTC ? 0x152e22 : 0x2c5c3c, .9), mTrunk = M(0x4a3626, 1), mDeck = M(0x8a6444, .7, 0, { map: tWoodT, tile: 2.4 }),
      mGlass = new THREE.MeshPhysicalMaterial({ color: 0xcfe6ff, roughness: .05, metalness: 0, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2 }),
      mWater = M(0x2fb0d2, .06, .1, { emissive: 0x0a6f90, emissiveIntensity: .75, envMapIntensity: 1 }),
      mEmit = new THREE.MeshBasicMaterial({ color: 0xfff1d2 }), mTV = new THREE.MeshBasicMaterial({ color: 0x16233b }), mFire = new THREE.MeshBasicMaterial({ color: 0xff8a3d }),
      mMirror = M(0xdfeaf2, .05, .9, { emissive: 0x2a3440, emissiveIntensity: .35 }), mArtA = new THREE.MeshBasicMaterial({ color: 0xc9a25a }), mArtB = new THREE.MeshBasicMaterial({ color: 0x2f4a5c });

    var world = new THREE.Group(), Y = 0; scene.add(world);
    var H = 2.95, FH = 3.25, GX = 10.3, GW = CARS ? 1.7 + 3.3 * CARS + (CARS === 1 ? 1.2 : .2) : 0;
    function boxUV(g, w, h, d, cx, cy, cz, tl) {
      var uv = g.attributes.uv, a = uv.array;
      for (var f = 0; f < 6; f++) for (var k = 0; k < 4; k++) { var i = (f * 4 + k) * 2, u = a[i] - .5, v = a[i + 1] - .5;
        if (f < 2) { a[i] = (cz + u * d) / tl; a[i + 1] = (cy + v * h) / tl; } else if (f < 4) { a[i] = (cx + u * w) / tl; a[i + 1] = (cz + v * d) / tl; } else { a[i] = (cx + u * w) / tl; a[i + 1] = (cy + v * h) / tl; } }
      uv.needsUpdate = true;
    }
    function B(w, h, d, x, y, z, mat, ry) { var gg = new THREE.BoxGeometry(w, h, d); if (mat.userData && mat.userData.tile) boxUV(gg, w, h, d, x, y + h / 2, z, mat.userData.tile); var m = new THREE.Mesh(gg, mat); m.position.set(x, Y + y + h / 2, z); if (ry) m.rotation.y = ry; world.add(m); return m; }
    function C(r, h, x, y, z, mat, seg) { var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 16), mat); m.position.set(x, Y + y + h / 2, z); world.add(m); return m; }
    function S(r, x, y, z, mat, sy) { var m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); m.position.set(x, Y + y, z); if (sy) m.scale.y = sy; world.add(m); return m; }
    function seg(x1, x2, y1, y2, z, mat, th) { B(x2 - x1, y2 - y1, th || .2, (x1 + x2) / 2, y1, z, mat); }
    function segV(z1, z2, y1, y2, x, mat, th) { B(th || .2, y2 - y1, z2 - z1, x, y1, (z1 + z2) / 2, mat); }
    function gl(x1, x2, y1, y2, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, .03), mGlass); m.position.set((x1 + x2) / 2, Y + (y1 + y2) / 2, z); world.add(m); }
    function glV(z1, z2, y1, y2, x) { var m = new THREE.Mesh(new THREE.BoxGeometry(.03, y2 - y1, z2 - z1), mGlass); m.position.set(x, Y + (y1 + y2) / 2, (z1 + z2) / 2); world.add(m); }
    var glowTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    function glow(x, y, z, size, col, op) { var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, opacity: (op == null ? .55 : op) * (DAYC ? .3 : 1), depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, Y + y, z); s.scale.set(size, size, 1); world.add(s); return s; }
    function PL(col, i, d, x, y, z) { var l = new THREE.PointLight(col, i, d, 2); l.position.set(x, y, z); world.add(l); return l; }

    /* ---------- lights ---------- */
    scene.add(TOD === 'day' ? new THREE.HemisphereLight(0xdfeaff, 0xe6dccb, 1.35) : new THREE.HemisphereLight(0x8d9fd0, 0x2a2420, TOD === 'night' ? .5 : 1.0));
    var sun = TOD === 'day' ? new THREE.DirectionalLight(0xfff1d6, 2.4) : new THREE.DirectionalLight(TOD === 'night' ? 0x9fb4ff : 0xffc89a, TOD === 'night' ? .35 : 1.4);
    sun.position.set.apply(sun.position, TOD === 'day' ? [16, 22, -18] : TOD === 'night' ? [10, 18, -14] : [-26, 10, 22]); scene.add(sun); scene.add(sun.target); sun.target.position.set(0, 0, -2);
    var lamps = [
      PL(0xffd8aa, 26, 14, 3.2, 2.6, 4), PL(0xffd6a0, 24, 14, -4.5, 2.6, -3.3), PL(0xffcf9a, 20, 13, -6.2, 2.5, 4.5), PL(0x5fd0ff, 16, 12, 2, .4, -12.3), PL(0xffe0b8, 14, 10, 6, 2.6, -3)
    ];
    if (DAYC) lamps.forEach(function (l) { l.intensity *= .3; });
    lamps.forEach(function (l) { l.userData.i = l.intensity; });
    var lampY = lamps.map(function (l) { return l.position.clone(); }), lampUp = [[.4, 2.6, -3], [-5.2, 2.5, -3], [7.5, 2.5, -3], null, [2.8, 2.5, .2]];
    if (!POOL) lamps[3].intensity = 0;
    /* ---------- ground, garden ---------- */
    var ground = new THREE.Mesh(new THREE.CircleGeometry(72, 48), mGrass); ground.rotation.x = -Math.PI / 2; ground.position.y = -.26; world.add(ground);
    B(3.2, .06, 40, 0, -.26, 27, mStone); B(26, .3, 20.5, 0, -.33, 0, mStoneD);             // drive and plinth
    B(22.5, .12, 16.5, 0, -.13, 0, mStone);
    /* ---------- floors ---------- */
    B(20, .02, 8, 0, 0, -3, mWoodF);                // living and dining
    B(8.25, .02, 6, 5.875, 0, 4, mStone);           // kitchen
    B(3.5, .02, 6, 0, 0, 4, mStoneD);               // hall
    B(2.75, .02, 6, -3.125, 0, 4, mStone);          // bath
    B(5.5, .02, 6, -7.25, 0, 4, mWoodF2);           // bedroom
    /* ---------- shell ---------- */
    var WELL = [2.15, 3.55, -5.75, -.75];
    function plate(w, h, d, y, mat, hole) {
      if (!hole) { B(w, h, d, 0, y, 0, mat); return; }
      var a = hole[0], b = hole[1], c = hole[2], e = hole[3];
      B(a + w / 2, h, d, (a - w / 2) / 2, y, 0, mat); B(w / 2 - b, h, d, (w / 2 + b) / 2, y, 0, mat); B(b - a, h, c + d / 2, (a + b) / 2, y, (c - d / 2) / 2, mat); B(b - a, h, d / 2 - e, (a + b) / 2, y, (d / 2 + e) / 2, mat);
    }
    function trim(y) { B(22.7, .06, .12, 0, y, 8.35, mGold); B(22.7, .06, .12, 0, y, -8.35, mGold); B(.12, .06, 16.7, 11.35, y, 0, mGold); B(.12, .06, 16.7, -11.35, y, 0, mGold); }
    for (var fl = 0; fl < N; fl++) {
      Y = fl * FH; var open = fl < N - 1 ? WELL : null; plate(20, .1, 14, H, mCeil, open);
      if (open) { plate(22.6, .18, 16.6, H + .1, mRoof, open); trim(H + .12); } else { plate(22.6, .5, 16.6, H + .1, mRoof); trim(H + .6); }
    }
    Y = 0;
    segV(-7.3, 7.3, 0, H, -10.15, mWall, .3); segV(-7.3, 7.3, 0, H, 10.15, mWall, .3);
    // front wall with windows and the door
    [[-10.3, -9.4], [-5, -1], [1, 2.6], [9.4, 10.3]].forEach(function (s) { seg(s[0], s[1], 0, H, 7.15, mWall, .3); });
    [[-9.4, -5], [2.6, 9.4]].forEach(function (s) { seg(s[0], s[1], 0, .9, 7.15, mWall, .3); seg(s[0], s[1], 2.2, H, 7.15, mWall, .3); gl(s[0], s[1], .9, 2.2, 7.15); });
    seg(-1, 1, 2.4, H, 7.15, mWall, .3); B(.07, 2.36, 1.0, -.96, 0, 6.52, mWoodL); B(.07, 2.36, 1.0, .96, 0, 6.52, mWoodL); B(.05, 1.0, .05, -.9, .7, 6.1, mGold); B(.05, 1.0, .05, .9, .7, 6.1, mGold);
    [[-10.3, -9.4], [-5, -1], [1, 2.6], [9.4, 10.3]].forEach(function (s) { B(s[1] - s[0], .05, .06, (s[0] + s[1]) / 2, 1.6, 7.34, mGold); });
    // back wall is glass
    gl(-10, .1, 0, H, -7.15); gl(1.9, 10, 0, H, -7.15); [-10, -5, .1, 1.9, 5, 10].forEach(function (x) { B(.14, H, .16, x, 0, -7.15, mBlack); }); B(20.2, .12, .16, 0, 0, -7.15, mBlack);
    // partitions and door lintels
    [[-10, -8.8], [-6.7, -3.7], [-2.5, -1.2], [1.2, 5], [7.2, 10]].forEach(function (s) { seg(s[0], s[1], 0, H, 1, mWall, .2); });
    [[-8.8, -6.7], [-3.7, -2.5], [-1.2, 1.2], [5, 7.2]].forEach(function (s) { seg(s[0], s[1], 2.4, H, 1, mWall, .2); });
    [-4.5, -1.75, 1.75].forEach(function (x) { segV(1, 7, 0, H, x, mWall, .2); });
    // warm wood panel behind the door gaps
    B(.06, 2.4, 1.0, -1.7, 0, 5.5, mWoodL);
    /* ---------- hall ---------- */
    B(.35, .8, 1.5, -1.5, 0, 4.4, mWood); B(.04, 1.1, .8, -1.69, 1.25, 4.4, mMirror); B(.06, 1.2, .9, -1.66, 1.2, 4.4, mGold);
    B(2.6, .015, 1.4, 0, .02, 3.6, mRug2); C(.18, .5, 1.4, 0, 6.3, mWhite()); S(.3, 1.4, .95, 6.3, mLeaf, 1.1);
    function mWhite() { return mBed; }
    [[-.5, 2.2], [.5, 2.2]].forEach(function (p) { C(.01, .6, p[0], 2.35, p[1], mBlack, 6); C(.14, .08, p[0], 1.9, p[1], mEmit, 14); });
    glow(-.5, 1.95, 2.2, 1.2, 0xffd9a0, .45); glow(.5, 1.95, 2.2, 1.2, 0xffd9a0, .45);
    /* ---------- kitchen ---------- */
    B(7.6, .9, .62, 6.1, 0, 6.55, mWall); B(7.6, .05, .66, 6.1, .9, 6.55, mMarble); B(.65, .9, 5, 9.6, 0, 4, mWall); B(.7, .05, 5, 9.6, .9, 4, mMarble);
    B(.8, 2.1, .8, 9.45, 0, 6.35, mStoneD);
    B(2.7, .92, 1.15, 4.2, 0, 4.0, mWall); B(2.9, .06, 1.3, 4.2, .92, 4.0, mMarble); B(2.9, .02, .06, 4.2, .9, 3.35, mGold);
    [3.4, 4.2, 5.0].forEach(function (x) { C(.17, .05, x, .62, 2.75, mBlack, 16); C(.025, .6, x, 0, 2.75, mGold, 8); });
    [3.5, 4.2, 4.9].forEach(function (x) { C(.01, .9, x, 1.7, 4.0, mBlack, 6); C(.13, .18, x, 1.55, 4.0, mGold, 18); glow(x, 1.5, 4.0, 1.0, 0xffd9a0, .55); });
    /* ---------- dining ---------- */
    B(3.2, .06, 1.3, 6, .72, -3, mWood); [[-1.4, -.5], [1.4, -.5], [-1.4, .5], [1.4, .5]].forEach(function (p) { B(.07, .72, .07, 6 + p[0], 0, -3 + p[1], mBlack); });
    for (var ci = 0; ci < 3; ci++) { [-1, 1].forEach(function (sd) { var cx = 6 - 1 + ci, cz = -3 + sd * 1.05; B(.46, .05, .46, cx, .46, cz, mFab2); B(.46, .5, .05, cx, .5, cz + sd * .22, mFab2); B(.04, .46, .04, cx - .18, 0, cz - .18, mBlack); B(.04, .46, .04, cx + .18, 0, cz + .18, mBlack); }); }
    var ring = new THREE.Mesh(new THREE.TorusGeometry(.7, .025, 8, 48), mGold); ring.rotation.x = Math.PI / 2; ring.position.set(6, 2.2, -3); world.add(ring);
    C(.01, .8, 6, 2.2, -3, mBlack, 6); glow(6, 2.2, -3, 2.2, 0xffd9a0, .5);
    B(.05, 1.4, 2.4, 9.95, 1.0, -3, mArtB); B(.05, 1.4, .06, 9.9, 1.0, -3, mGold);
    /* ---------- living ---------- */
    B(4.6, .02, 4.4, -5.6, .02, -3.3, mRug);
    function sofa(cx, cz, dirZ) { B(3.4, .42, .95, cx, 0, cz, mFab); B(3.4, .55, .26, cx, .42, cz + dirZ * .5, mFab); B(.26, .3, .95, cx - 1.6, .42, cz, mFab); B(.26, .3, .95, cx + 1.6, .42, cz, mFab); B(.5, .38, .14, cx - .9, .5, cz + dirZ * .28, mFab2, dirZ * .1); B(.5, .38, .14, cx + .9, .5, cz + dirZ * .28, mFab2, -dirZ * .1); }
    sofa(-5.6, -1.9, 1); sofa(-5.6, -4.7, -1);
    B(1.9, .38, .9, -5.6, 0, -3.3, mWood); B(1.9, .03, .9, -5.6, .38, -3.3, mMarble); C(.18, .12, -5.6, .41, -3.3, mGold, 14);
    B(.45, 1.35, 2.4, -9.75, 0, -3.4, mWallD); B(.05, .22, 2.0, -9.5, .42, -3.4, mFire); B(.04, 1.2, 1.6, -9.92, 1.15, -3.4, mArtA); B(.04, 1.0, 1.0, -9.9, 1.2, -3.4, mArtB);
    glow(-9.4, .55, -3.4, 2.4, 0xff8a3d, .6); PL(0xff8a3d, 6, 6, -9.2, .6, -3.4);
    C(.015, 1.6, -3.65, 0, -1.2, mGold, 8); C(.26, .3, -3.65, 1.55, -1.2, mEmit, 18); glow(-3.65, 1.65, -1.2, 1.6, 0xffd9a0, .6);
    C(.2, .45, -9.3, 0, -6.3, mWallD, 16); S(.5, -9.3, 1.1, -6.3, mLeaf2, 1.3); C(.2, .45, -.6, 0, -6.4, mWallD, 16); S(.55, -.6, 1.15, -6.4, mLeaf, 1.3);
    B(1.2, .03, .5, -2.5, 1.4, .88, mWood); B(.9, .9, .04, -5.8, 1.1, .88, mArtA);
    /* ---------- bath ---------- */
    B(2.0, .12, .95, -3.1, 0, 5.9, mMarble); B(2.0, .55, .1, -3.1, 0, 5.47, mMarble); B(2.0, .55, .1, -3.1, 0, 6.33, mMarble); B(.1, .55, .95, -4.05, 0, 5.9, mMarble); B(.1, .55, .95, -2.15, 0, 5.9, mMarble); B(1.78, .03, .7, -3.1, .4, 5.9, mWater);
    B(2.7, 2.6, .06, -3.1, 0, 6.88, mWallD); glow(-3.1, 1.9, 6.7, 1.8, 0xffe0b8, .4); B(.04, .04, .5, -2.1, 1.5, 6.7, mEmit); B(.04, .04, .5, -4.1, 1.5, 6.7, mEmit);
    C(.025, 1.0, -3.1, .3, 6.5, mGold, 8); B(.05, .05, .35, -3.1, 1.28, 6.35, mGold);
    B(.55, .85, 1.6, -4.2, 0, 3.0, mWood); B(.6, .05, 1.7, -4.2, .85, 3.0, mMarble); C(.17, .03, -4.2, .9, 3.0, mWater, 20);
    B(.04, 1.15, 1.3, -4.38, 1.25, 3.0, mMirror); glow(-4.3, 1.8, 3.0, 1.2, 0xfff0dc, .4);
    B(.04, 2.2, 1.3, -2.15, 0, 2.5, mGlass); C(.03, .02, -1.95, 2.2, 2.0, mGold, 12); B(.03, .5, .03, -1.95, 1.7, 2.0, mGold);
    B(.9, .015, .6, -3.1, .02, 4.6, mWallD);
    /* ---------- bedroom ---------- */
    B(3.1, 1.45, .2, -7.2, 0, 6.78, mFab2); B(2.2, .38, 2.3, -7.2, 0, 5.65, mWood); B(2.1, .28, 2.2, -7.2, .38, 5.7, mBed);
    [-.55, .55].forEach(function (dx) { B(.8, .16, .42, -7.2 + dx, .66, 6.45, mBed); }); B(.7, .14, .35, -7.2, .78, 6.25, mFab2); B(2.15, .05, .9, -7.2, .66, 4.95, mFab2);
    [-5.3, -9.1].forEach(function (x) { B(.5, .5, .45, x, 0, 6.5, mWood); C(.03, .35, x, .5, 6.5, mGold, 8); C(.14, .2, x, .85, 6.5, mEmit, 14); glow(x, 1.0, 6.5, 1.1, 0xffd0a0, .6); });
    B(.6, 2.4, 3.2, -9.7, 0, 3.0, mWoodL); [2.2, 3.8].forEach(function (z) { B(.04, .6, .03, -9.38, 1.2, z, mGold); });
    B(3.6, .02, 2.8, -7.2, .02, 4.7, mRug); B(1.8, 1.0, .04, -7.2, 1.55, 6.86, mArtB); B(1.2, .7, .05, -7.2, 1.7, 6.84, mArtA);
    /* ---------- terrace and pool ---------- */
    B(20.6, .1, 3.0, 0, -.095, -8.6, mDeck);
    if (POOL) {
    var ps = [[2, -10.3, 12.4, .3], [2, -15.1, 12.4, .3], [-4.1, -12.7, .3, 4.7], [8.1, -12.7, .3, 4.7]];
    ps.forEach(function (p) { B(p[2], .14, p[3], p[0], -.14, p[1], mStone); });
    var water = B(11.6, .05, 4.5, 2, -.2, -12.7, mWater); water.position.y = -.12;
    } else { [-7, -2.5, 6.5].forEach(function (x, i) { B(1.6, .5, .6, x, -.2, -10.6, mWallD); S(.55, x - .4, .55, -10.6, i % 2 ? mLeaf : mLeaf2, .8); S(.5, x + .35, .5, -10.6, mLeaf2, .8); }); for (var gs = 0; gs < 7; gs++) B(1.1, .05, .7, 1, -.25, -10.6 - gs * 1.1, mStone); }
    for (var lj = 0; lj < 2; lj++) { var lx = -5.5 + lj * 2.6; B(2.0, .12, .7, lx, 0, -8.2, mWhite()); B(2.0, .12, .5, lx, .3, -7.8, mBed, .0).rotation.x = -.5; B(.05, .3, .05, lx - .9, 0, -8.2, mBlack); B(.05, .3, .05, lx + .9, 0, -8.2, mBlack); }
    C(.03, 2.4, 6.5, 0, -8.7, mBlack, 8); var umb = new THREE.Mesh(new THREE.ConeGeometry(1.6, .5, 16, 1, true), M(0xf1e9d8, .9, 0, { side: THREE.DoubleSide })); umb.position.set(6.5, 2.65, -8.7); world.add(umb);
    B(1.6, .35, 1.0, 5.6, 0, -8.2, mBlack); B(1.6, .02, .8, 5.6, .35, -8.2, mFire); glow(5.6, .6, -8.2, 2.2, 0xff8a3d, .45);
    // trees, hedges and lights in the garden
    var cone = new THREE.ConeGeometry(1, 1, 8), trunkG = new THREE.CylinderGeometry(.14, .2, 1, 6);
    var tseed = 7; function rnd() { tseed = (tseed * 16807) % 2147483647; return (tseed - 1) / 2147483646; }
    for (var ti = 0; ti < (lite ? 22 : 38); ti++) {
      var ang = rnd() * Math.PI * 2, rr = 17 + rnd() * 26; var tx = Math.cos(ang) * rr, tz = Math.sin(ang) * rr;
      if (Math.abs(tx) < 18 && tz > 6) continue; if (Math.abs(tx) < 14 && Math.abs(tz) < 11) continue; if (CARS && tx > 8 && tx < GX + GW + 5 && tz > -5) continue;
      var th = 2.5 + rnd() * 4, tk = new THREE.Mesh(trunkG, mTrunk); tk.scale.y = th * .35; tk.position.set(tx, th * .17, tz); world.add(tk);
      for (var tl = 0; tl < 3; tl++) { var cn = new THREE.Mesh(cone, tl % 2 ? mLeaf : mLeaf2); var w = (1.8 - tl * .4) * (th / 4 + .4); cn.scale.set(w, th * .42, w); cn.position.set(tx, th * .3 + tl * th * .24, tz); world.add(cn); }
    }
    for (var hz = 0; hz < 2; hz++) { B(.8, .9, 12, hz ? Math.max(12.5, GX + GW + 1.6) : -12.5, -.2, 14, mLeaf2); }
    for (var pz = 0; pz < 8; pz++) { [-2.1, 2.1].forEach(function (px) { C(.05, .5, px, -.2, 10 + pz * 3, mBlack, 6); S(.12, px, .38, 10 + pz * 3, mEmit); glow(px, .4, 10 + pz * 3, 1.0, 0xffd9a0, .55); }); }
    /* ---------- garage with cars ---------- */
    var carG = [];
    function car(x, z, col, sport) {
      var L = sport ? 4.5 : 4.4, W2 = .95, hi = sport ? 1.16 : 1.44, g = new THREE.Group();
      var paint = lite ? M(col) : new THREE.MeshPhysicalMaterial({ color: col, roughness: .32, metalness: .35, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.1 });
      var dark = M(0x0d0f13, .08, .4, { envMapIntensity: 1.4 }), rim = M(0xb9bdc4, .3, .9, { envMapIntensity: 1 }), red = new THREE.MeshBasicMaterial({ color: 0xff2a1a });
      var a = -L / 2, b = L / 2, wf = b - .86, wr = a + .88, R = .4, y0 = .2, s = new THREE.Shape();
      s.moveTo(a + .08, y0 + .1); s.lineTo(wr - R, y0); s.absarc(wr, .33, R, Math.PI, 0, true); s.lineTo(wf - R, y0); s.absarc(wf, .33, R, Math.PI, 0, true); s.lineTo(b - .04, y0); s.quadraticCurveTo(b + .06, .36, b - .06, .52);
      if (sport) { s.quadraticCurveTo(wf + .1, .8, wf - .75, .8); s.lineTo(a + 1.1, .9); s.quadraticCurveTo(a + .3, .94, a + .02, .86); } else { s.quadraticCurveTo(wf + .4, .86, wf - .6, .9); s.lineTo(a + .5, .96); s.quadraticCurveTo(a + .08, .94, a + .02, .8); }
      s.lineTo(a + .02, .5); s.closePath();
      /* narrower nose and tail, cabin leaning inwards */
      function shape3(e) { var q = e.attributes.position; for (var i = 0; i < q.count; i++) { var x = q.getX(i) / (L / 2), y = q.getY(i), z = q.getZ(i); z *= 1 - .3 * Math.pow(Math.max(0, x), 5) - .13 * Math.pow(Math.max(0, -x), 6); if (y > .82) z *= 1 - (y - .82) * (sport ? .6 : .32); if (y < .6 && Math.abs(z) > .8) z *= .985; q.setZ(i, z); } e.computeVertexNormals(); }
      function ex(sh, w, bv, mat) { var e = new THREE.ExtrudeGeometry(sh, { depth: w - bv * 2, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 3, curveSegments: 14, steps: 1 }); e.translate(0, 0, -(w - bv * 2) / 2); shape3(e); var m = new THREE.Mesh(e, mat); g.add(m); return m; }
      ex(s, W2 * 2, .07, paint);
      var k = new THREE.Shape(), c0 = sport ? a + .75 : a + .45, c1 = wf - .55; k.moveTo(c0, .84); k.quadraticCurveTo(c0 + .5, hi - .02, c0 + 1.05, hi); k.lineTo(c0 + 1.6, hi); k.quadraticCurveTo(c1 - .55, hi - .06, c1, .8); k.closePath(); ex(k, 1.5, .1, dark);
      var t = new THREE.Shape(); t.moveTo(c0 + .72, hi - .03); t.lineTo(c0 + 1.62, hi - .03); t.lineTo(c0 + 1.55, hi + .035); t.lineTo(c0 + .85, hi + .035); t.closePath(); ex(t, 1.34, .02, paint);
      [[wf, 1], [wf, -1], [wr, 1], [wr, -1]].forEach(function (p) {
        var ty = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .25, 28), mBlack); ty.rotation.x = Math.PI / 2; ty.position.set(p[0], .33, p[1] * (W2 - .11)); g.add(ty);
        for (var q = 0; q < 5; q++) { var sp = new THREE.Mesh(new THREE.BoxGeometry(.05, .23, .03), rim); sp.position.set(p[0] + Math.sin(q * 1.2566) * .12, .33 + Math.cos(q * 1.2566) * .12, p[1] * (W2 + .02)); sp.rotation.z = -q * 1.2566; g.add(sp); }
        var ri = new THREE.Mesh(new THREE.TorusGeometry(.235, .022, 8, 28), rim); ri.position.set(p[0], .33, p[1] * (W2 + .015)); g.add(ri);
      });
      function bx(w, h, d, x1, y1, z1, mat) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x1, y1, z1); g.add(m); return m; }
      [-1, 1].forEach(function (q) { bx(sport ? .36 : .2, .05, sport ? .17 : .32, b - (sport ? .42 : .2), sport ? .785 : .76, q * .56, mEmit).rotation.z = sport ? -.42 : -.5; bx(.12, .14, .34, b - .1, .36, q * .5, mBlack); bx(.05, .05, .6, a - .05, .72, q * .46, red); bx(.16, .1, .2, wf - .62, .92, q * .98, paint); bx(.02, .3, .012, .1, .62, q * .955, mBlack); });
      bx(.06, .16, 1.0, b - .01, .33, 0, mBlack); bx(.06, .18, 1.2, a - .03, .36, 0, mBlack);
      if (sport) { bx(.34, .035, 1.7, a + .22, 1.12, 0, paint); [-.6, .6].forEach(function (q) { bx(.12, .2, .04, a + .3, 1.02, q, mBlack); }); }
      g.rotation.y = -Math.PI / 2; g.position.set(x, 0, z); g.updateMatrixWorld(true);
      g.children.slice().forEach(function (m) { m.applyMatrix4(g.matrixWorld); world.add(m); });
    }
    var CX = []; for (var ca = 0; ca < CARS; ca++) CX.push(GX + 1.5 + 1 + ca * 3.3);
    if (CARS) {
      var gm = GX + GW / 2, g1 = GX + GW;
      B(GW + 1.4, .3, 10, gm, -.33, 3, mStoneD); B(GW, .03, 8.2, gm, -.01, 3.05, mStone); B(GW, .06, 21, gm, -.26, 18, mStone);
      segV(-1.1, 7.3, 0, H, g1 + .1, mWall, .3); seg(GX, g1, 0, H, -1.1, mWall, .3); seg(GX, g1, 2.55, H, 7.15, mWall, .3); B(.3, H, .3, GX + .05, 0, 7.15, mWall);
      B(GW, .1, 8.2, gm, H, 3, mCeil); B(GW + 1.1, .4, 9.6, gm + .3, H + .1, 3.1, mRoof); B(GW + 1.1, .06, .12, gm + .3, H + .5, 7.9, mGold); B(GW, .05, .08, gm, 2.53, 7.32, mGold);
      B(GW - .6, 1.0, .5, gm, 0, -.7, mWallD); B(GW - .6, .05, .54, gm, 1.0, -.7, mWood); B(GW - 1, .7, .3, gm, 1.65, -.8, mWoodL);
      CX.forEach(function (x, i) { car(x, 4.4, hs.sport ? [0xc3121c, 0x101a33, 0xf0a500, 0xe9ecef][i] : [0x1c2a44, 0xc9ccd1, 0x7a1f24, 0x20242a][i], hs.sport); B(.1, .04, 5.6, x, H - .05, 3.4, mEmit); glow(x, 2.7, 4, 2.2, 0xfff0d8, .28); B(.05, .012, 4.8, x + 1.55, .022, 4.3, mGold); });
      lamps.push(PL(0xfff0dc, DAYC ? 9 : 26, 15, gm, 2.5, 3.2));
    }
    /* ---------- stairs: 18 real steps for every floor ---------- */
    function quad(p) { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([].concat(p[0], p[1], p[2], p[0], p[2], p[3]), 3)); g.computeVertexNormals(); var m = new THREE.Mesh(g, mGlass); m.position.y = Y; world.add(m); }
    function flight() {
      var n = 18, rise = FH / n, run = 4.9 / n, ang = Math.atan2(FH, 4.9), len = Math.hypot(FH, 4.9);
      for (var i = 0; i < n; i++) { var z = -.8 - (i + .5) * run, y = (i + 1) * rise; B(1.26, .07, run + .05, 2.85, y - .07, z, mWoodL); B(1.1, .012, .02, 2.85, y - .085, z + run / 2, mEmit); }
      [2.2, 3.5].forEach(function (x) {
        B(.07, .24, len, x, FH / 2 - .27, -3.25, mBlack).rotation.x = ang; B(.05, .05, len, x, FH / 2 + .95, -3.25, mGold).rotation.x = ang;
        quad([[x, .05, -.8], [x, FH + .05, -5.7], [x, FH + .95, -5.7], [x, .95, -.8]]);
      });
    }
    function rail(x1, z1, x2, z2) { if (x1 === x2) { glV(Math.min(z1, z2), Math.max(z1, z2), .04, 1.0, x1); B(.05, .05, Math.abs(z1 - z2), x1, 1.0, (z1 + z2) / 2, mGold); } else { gl(Math.min(x1, x2), Math.max(x1, x2), .04, 1.0, z1); B(Math.abs(x1 - x2), .05, .05, (x1 + x2) / 2, 1.0, z1, mGold); } }
    /* ---------- rooms upstairs: u is the distance from the far wall towards the door, v goes along the wall ---------- */
    var mBook = [0x8c3b2e, 0x2f4a5c, 0xc9a25a, 0x3f5a45, 0xe4dccb].map(function (c) { return M(c, .8); }), mFelt = M(0x1f6b4a, .95), mScreen = new THREE.MeshBasicMaterial({ color: 0x7fa6d6 }), mScreen2 = new THREE.MeshBasicMaterial({ color: 0xf2b27a }), mPink = M(0xd9a08b, .95), mBlue = M(0x7d9db5, .95);
    function furnish(kind, left) {
      var far = left ? -9.98 : 9.98, sg = left ? 1 : -1, cz = -3;
      function P(du, h, dv, u, y, v, mat) { return B(du, h, dv, far + sg * u, y, cz + v, mat); }
      function Cy(rad, h, u, y, v, mat, sgm) { return C(rad, h, far + sg * u, y, cz + v, mat, sgm); }
      function Gl(u, y, v, size, col, op) { glow(far + sg * u, y, cz + v, size, col, op); }
      function lamp(u, v, h) { Cy(.015, h, u, 0, v, mGold, 8); Cy(.2, .26, u, h, v, mEmit, 18); Gl(u, h + .1, v, 1.5, 0xffd9a0, .55); }
      function plant(u, v) { Cy(.2, .42, u, 0, v, mWallD, 16); S(.46, far + sg * u, 1.0, cz + v, mLeaf, 1.35); }
      function shelf(u, v, w, rows) { P(.34, .42 * rows + .06, w, u, 0, v, mWood); for (var a = 0; a < rows; a++) { var at0 = -w / 2 + .1; while (at0 < w / 2 - .14) { var bw = .05 + rnd2() * .07, bh = .22 + rnd2() * .12; P(.05, bh, bw, u + .18, .06 + a * .42, v + at0 + bw / 2, mBook[(rnd2() * 5) | 0]); at0 += bw + .012; if (rnd2() < .12) at0 += .16; } } }
      function bed(v, w, cover, l) { l = l || 2.2; P(.16, 1.25, w + .4, .1, 0, v, mFab2); P(l, .34, w, l / 2 + .15, 0, v, mWood); P(l - .08, .28, w - .08, l / 2 + .17, .34, v, mBed); (w > 1.5 ? [-w / 4, w / 4] : [0]).forEach(function (q) { P(.42, .16, w > 1.5 ? .78 : .6, .5, .62, v + q, mBed); }); P(l * .45, .05, w + .03, l * .74, .6, v, cover); }
      P(left ? 5.6 : 3.4, .02, left ? 4.4 : 3.6, left ? 3.6 : 2.5, .012, -.4, kind === 'gym' || kind === 'games' ? mRug2 : mRug);
      if (kind === 'master' || kind === 'guest') { bed(-.6, 2.0, mFab); [-2.1, .9].forEach(function (v) { P(.45, .48, .5, .3, 0, v, mWood); Cy(.03, .3, .3, .48, v, mGold, 8); Cy(.14, .2, .3, .78, v, mEmit, 14); Gl(.35, .95, v, 1.2, 0xffd0a0, .6); }); P(.05, 1.0, 1.9, .03, 1.55, -.6, mArtB); P(3.2, 2.4, .6, 4.2, 0, 3.62, mWoodL); [3.4, 5].forEach(function (u) { P(.03, .7, .04, u, .95, 3.3, mGold); }); P(.5, .42, 1.7, 2.9, 0, -.6, mFab2); plant(7.4, -3.3); }
      else if (kind === 'kids') { bed(-2.2, 1.1, mPink, 2); bed(.4, 1.1, mBlue, 2); P(.5, .5, .6, .3, 0, -.9, mWoodL); Cy(.14, .22, .3, .5, -.9, mEmit, 14); Gl(.4, .7, -.9, 1.4, 0xffd9a0, .6); shelf(.2, 2.8, 1.9, 3); Cy(.75, .03, 4.4, .03, -.6, mPink, 28); [[4.1, -.8, .16], [4.6, -.3, .12], [4.7, -.95, .1]].forEach(function (b, i) { S(b[2], far + sg * b[0], b[2] + .06, cz + b[1], mBook[i]); }); P(1.0, .05, 1.0, 5.6, .5, 2.6, mWoodL); Cy(.05, .5, 5.6, 0, 2.6, mWood, 8); }
      else if (kind === 'cinema') { P(.08, H, 7.6, .04, 0, .1, mWallD); P(.05, 2.0, 4.6, .12, .62, -.3, mScreen); P(.02, .9, 4.6, .155, .62, -.3, mScreen2); P(.3, .12, 5, .3, .4, -.3, mBlack); Gl(.6, 1.6, -.3, 4.4, 0x9cc0ff, .4); [2.9, 4.6].forEach(function (u, row) { if (row) P(1.5, .2, 5.4, u, 0, -.3, mRug2); [-1.9, -.8, .3, 1.4].forEach(function (v) { var y = row ? .2 : 0; P(.8, .4, .9, u, y, v, mWallD); P(.24, .62, .9, u + .42, y + .36, v, mWallD); P(.82, .56, .12, u, y, v - .49, mFab2); P(.82, .56, .12, u, y, v + .49, mFab2); }); }); }
      else if (kind === 'games') { P(1.5, .2, 2.7, 3.6, .72, -.6, mWood); P(1.26, .03, 2.46, 3.6, .915, -.6, mFelt); [[-.6, -1.2], [.6, -1.2], [-.6, 1.2], [.6, 1.2]].forEach(function (q) { P(.14, .72, .14, 3.6 + q[0], 0, -.6 + q[1], mWood); }); [[0, 0], [.2, .5], [-.3, .3], [.35, -.6], [-.2, -.8]].forEach(function (q, i) { S(.045, far + sg * (3.6 + q[0]), .985, cz - .6 + q[1], mBook[i]); }); [-1.4, -.6, .2].forEach(function (v) { Cy(.01, .9, 3.6, 2.05, v, mBlack, 6); Cy(.17, .14, 3.6, 1.92, v, mGold, 18); Gl(3.6, 1.88, v, 1.2, 0xffd9a0, .55); }); P(.8, .42, 2.6, .5, 0, -.4, mFab); P(.24, .5, 2.6, .16, .4, -.4, mFab); P(.05, 1.1, 1.8, .03, 1.4, -.4, mArtA); }
      else if (kind === 'lounge') { P(.95, .42, 3.4, .6, 0, -.6, mFab); P(.26, .5, 3.4, .2, .42, -.6, mFab); [-1.4, .2].forEach(function (v) { P(.16, .4, .5, .42, .5, v, mFab2); }); P(2.2, .42, .95, 2.9, 0, 2.2, mFab2); P(2.2, .5, .26, 2.9, .42, 2.6, mFab2); P(1.0, .34, 1.5, 2.8, 0, -.6, mMarble); lamp(.5, 1.9, 1.5); plant(.6, -3.3); shelf(6.4, 3.6, .1, 1); P(.05, 1.1, 2.2, .03, 1.45, -.6, mArtB); }
      else if (kind === 'office' || kind === 'studio') { P(.85, .06, 2.3, 1.7, .72, -.5, mWoodL); [-1.05, 1.05].forEach(function (q) { P(.75, .72, .05, 1.7, 0, -.5 + q, mBlack); }); P(.04, .42, .78, 1.55, .92, -.5, mBlack); P(.01, .36, .72, 1.58, .95, -.5, mScreen); P(.18, .14, .2, 1.55, .78, -.5, mBlack); P(.52, .08, .52, 2.6, .46, -.5, mWallD); P(.07, .62, .5, 2.86, .52, -.5, mWallD); Cy(.035, .46, 2.6, 0, -.5, mBlack, 8); Cy(.28, .04, 2.6, 0, -.5, mBlack, 18); if (kind === 'office') shelf(.2, .1, 3.6, 5); else { P(.05, 1.3, 1.0, .5, .9, 1.6, mBed); P(.02, .8, .7, .54, 1.1, 1.6, mArtA); P(.05, 1.6, 2.4, .03, 1.0, -.8, mArtB); } lamp(.6, -2.6, 1.45); plant(.6, 2.9); }
      else if (kind === 'gym') { P(.04, 2.3, 6, .03, .2, -.3, M(0xb4c4cf, .12, .55, { envMapIntensity: .9 })); [-2.2, -.9].forEach(function (v) { P(1.9, .18, .8, 1.5, .02, v, mBlack); P(1.7, .02, .56, 1.5, .2, v, mWallD); [-.38, .38].forEach(function (q) { P(.05, 1.15, .05, .75, .18, v + q, mBlack); }); P(.06, .3, .7, .72, 1.25, v, mBlack); P(.01, .2, .5, .76, 1.3, v, mScreen); }); P(.4, .8, 1.8, .4, 0, 1.4, mBlack); [.35, .62].forEach(function (y) { for (var a = 0; a < 5; a++) { var v = .7 + a * .34; Cy(.075, .16, .62, y, v, mGold, 12); } }); P(1.2, .1, .36, 2.6, .42, 1.6, mWallD); P(.1, .42, .3, 2.1, 0, 1.6, mBlack); P(.1, .42, .3, 3.1, 0, 1.6, mBlack); S(.32, far + sg * 3.9, .33, cz - 2.9, mBlue); }
      else if (kind === 'library') { shelf(.2, -.2, 6.6, 6); P(.85, .42, .85, 2.6, 0, -1.2, mFab2); P(.85, .6, .2, 2.6, .4, -1.62, mFab2); [-.42, .42].forEach(function (q) { P(.14, .25, .85, 2.6 + q, .4, -1.2, mFab2); }); lamp(1.75, -1.7, 1.5); Cy(.26, .5, 1.75, 0, -.8, mWood, 20); plant(.7, 3.4); }
      else if (kind === 'music') { P(1.5, .32, 1.45, 1.6, .68, -.8, mBlack); P(.55, .3, 1.45, 2.5, .62, -.8, mBlack); P(.18, .02, 1.25, 2.72, .925, -.8, mBed); [[1.0, -1.3], [1.0, -.3], [2.5, -1.4], [2.5, -.2]].forEach(function (q) { P(.1, .68, .1, q[0], 0, q[1], mBlack); }); P(.35, .45, .9, 3.4, 0, -.8, mWallD); lamp(.6, -2.6, 1.6); shelf(.2, 2.6, 2.2, 4); }
      Cy(.24, .04, left ? 4 : 2.4, H - .05, -.4, mEmit, 24);
    }
    var bs = 99; function rnd2() { bs = (bs * 16807) % 2147483647; return (bs - 1) / 2147483646; }
    for (var f = 0; f < N; f++) {
      Y = f * FH; if (f < N - 1) flight(); if (!f) continue;
      plate(20, .02, 14, 0, mWoodF, WELL);
      // outside walls: windows at the sides and front, glass at the back with an opening to the balcony
      [-10.15, 10.15].forEach(function (x) { segV(-7.3, -6.7, 0, H, x, mWall, .3); segV(-6.7, -5.5, 0, .6, x, mWall, .3); segV(-6.7, -5.5, 2.4, H, x, mWall, .3); glV(-6.7, -5.5, .6, 2.4, x); segV(-5.5, 7.3, 0, H, x, mWall, .3); });
      [[-10.3, -9], [-5.4, -3.2], [3.2, 5.4], [9, 10.3]].forEach(function (q) { seg(q[0], q[1], 0, H, 7.15, mWall, .3); });
      [[-9, -5.4], [-3.2, 3.2], [5.4, 9]].forEach(function (q) { seg(q[0], q[1], 0, .55, 7.15, mWall, .3); seg(q[0], q[1], 2.4, H, 7.15, mWall, .3); gl(q[0], q[1], .55, 2.4, 7.15); B(.5, 2.3, .06, q[0] + .3, .3, 6.85, mFab2); B(.5, 2.3, .06, q[1] - .3, .3, 6.85, mFab2); C(.3, .04, (q[0] + q[1]) / 2, H - .05, 4.6, mEmit, 24); glow((q[0] + q[1]) / 2, 2.0, 6.6, 3, 0xffd9a0, .35); });
      gl(-10, .1, 0, H, -7.15); gl(1.9, 10, 0, H, -7.15); [-10, -5, .1, 1.9, 5, 10].forEach(function (x) { B(.14, H, .16, x, 0, -7.15, mBlack); });
      B(20.6, .17, 2.3, 0, -.17, -8.3, mDeck); rail(-10.3, -9.4, 10.3, -9.4); rail(-10.3, -9.4, -10.3, -7.3); rail(10.3, -9.4, 10.3, -7.3);
      // inside walls and doors
      segV(-7, -1.6, 0, H, -1, mWall, .16); segV(.2, 1, 0, H, -1, mWall, .16); segV(-1.6, .2, 2.35, H, -1, mWall, .16);
      segV(-7, -.8, 0, H, 5, mWall, .16); segV(.7, 1, 0, H, 5, mWall, .16); segV(-.8, .7, 2.35, H, 5, mWall, .16);
      seg(-10, 10, 0, H, 1, mWall, .2); [-6.5, .6, 7.6].forEach(function (x) { B(1.0, 2.2, .05, x, 0, .88, mWoodL); B(.12, .03, .05, x + .36, 1.02, .83, mGold); });
      B(1.3, .9, .04, 3.1, 1.15, .88, mArtA); B(1.1, .7, .05, 3.1, 1.25, .87, mArtB); C(.2, .45, -.6, 0, -6.5, mWallD, 16); S(.5, -.6, 1.1, -6.5, mLeaf, 1.3); B(1.5, .015, 3.4, .6, .02, -3.2, mRug2);
      [-5, -2].forEach(function (z) { C(.16, .03, .6, H - .04, z, mEmit, 18); glow(.6, H - .2, z, 1.1, 0xffd9a0, .4); });
      rail(2.15, -5.7, 2.15, -.8); rail(3.55, -5.7, 3.55, -.8); if (f === N - 1) rail(2.15, -.78, 3.55, -.78);
      var pair = (hs.rooms || [])[f - 1] || []; furnish(pair[0] || 'lounge', true); furnish(pair[1] || 'office', false);
      for (var gu = -8; gu <= 8; gu += 4) glow(gu, 2.6, -6.8, 2.2, 0xffd8a8, .22);
    }
    Y = 0;
    // soft glow along the glass wall and roof edge
    for (var gx = -8; gx <= 8; gx += 4) glow(gx, 2.7, -6.8, 2.4, 0xffd8a8, .25);
    glow(0, 2.6, 6.9, 6, 0xffd9a0, .22);

    /* ---------- horizon: sea below the hill, sun glow, and one merged mesh per material (fast on weak computers) ---------- */
    (function () {
      var seaCol = DAYC ? 0x4a8db4 : NIGHTC ? 0x0b1630 : 0x2c4468;
      var sea = new THREE.Mesh(new THREE.RingGeometry(60, 1400, 72), new THREE.MeshBasicMaterial({ color: seaCol })); sea.rotation.x = -Math.PI / 2; sea.position.y = -5.2; scene.add(sea);
      var skirt = new THREE.Mesh(new THREE.CylinderGeometry(72, 50, 5.2, 48, 1, true), new THREE.MeshBasicMaterial({ color: DAYC ? 0x6b5a3e : 0x241d16, side: THREE.DoubleSide })); skirt.position.y = -2.85; scene.add(skirt);
      if (!NIGHTC) { var sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: DAYC ? 0xfff2c8 : 0xffa860, transparent: true, opacity: DAYC ? .8 : .9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
        var sp = sun.position.clone().normalize().multiplyScalar(520); sg.position.copy(sp); sg.scale.set(DAYC ? 150 : 260, DAYC ? 150 : 260, 1); scene.add(sg); }
      if (BGU && BGU.mergeGeometries) {
        world.updateMatrixWorld(true);
        var by = new Map();
        world.children.forEach(function (o) { if (!o.isMesh || o.material === mGlass) return; var a = by.get(o.material); if (!a) { a = []; by.set(o.material, a); } a.push(o); });
        by.forEach(function (list, mat) {
          try {
            var gs = list.map(function (o) { var g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); return g; });
            if (gs.some(function (g) { return !g.index; })) gs = gs.map(function (g) { return g.index ? g.toNonIndexed() : g; });
            var mg = BGU.mergeGeometries(gs, false); gs.forEach(function (g) { g.dispose(); });
            if (!mg) return;
            list.forEach(function (o) { world.remove(o); });
            var mm = new THREE.Mesh(mg, mat); world.add(mm);
          } catch (e) { }
        });
      }
      world.traverse(function (o) { if (o.isMesh && o.material !== mGlass) { o.castShadow = true; o.receiveShadow = true; } });
      sun.castShadow = true; var sz = lite ? 1024 : 2048; sun.shadow.mapSize.set(sz, sz);
      var sc = sun.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 100; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 3;
      renderer.shadowMap.needsUpdate = true;
    })();

    /* ---------- camera path ---------- */
    /* The walk is a list of places to stand and to look at. Time is shared out by distance and by how far the head turns. */
    var portrait = innerWidth / innerHeight < .9, ext = portrait ? 1.45 : 1, W = [], STOPS = [], fy = 0, E0 = 1.65;
    function wp(x, y, z, a, b, c, out) { var k = out ? ext : 1; W.push({ p: [x * k, fy + y * (out && portrait ? 1.08 : 1), z * k], l: [a, fy + b, c], out: !!out }); }
    function stop(k, name) { STOPS.push({ k: k, name: name, at: W.length }); }
    var NAMES = { master: 'Master bedroom', cinema: 'Home cinema', lounge: 'Upstairs lounge', kids: 'Children\u2019s room', games: 'Games room', office: 'Home office', gym: 'Gym', library: 'Library', studio: 'Studio', music: 'Music room' };
    var up = N - 1, top = up * FH;
    stop('approach', 'Arrival'); wp(8 + up, 2.6 + up * .5, 26 + up * 5, CARS ? 3 : 0, 1.8 + top * .45, 2, 1); wp(5, 2.1, 17.5, CARS ? 4 : 0, 1.8 + up * .6, 4, 1);
    if (CARS) {
      stop('garage', 'Garage'); wp(GX + GW * .45, 1.75, 14, GX + GW * .5, 1.1, 4); wp(GX + .75, E0, 8.6, CX[0], .8, 4.6); wp(GX + .72, E0, 4.4, CX[0] + .3, .7, 4.9); wp(GX + .9, E0, 1.3, CX[0] + .4, .7, 4.4);
      var gx = CX[0] + 1.65; wp(CX[0], E0, .55, CX[0] + .8, .8, 4.6); wp(gx, E0, .9, CARS > 1 ? CX[1] : CX[0], .75, 4.8); wp(gx, E0, 4.6, CARS > 1 ? CX[1] : gx - .4, .9, 8); wp(gx - .3, E0, 9, 4, 1.6, 11); wp(6.5, 1.7, 12, 0, 1.7, 8);
    }
    stop('entrance', 'Entrance'); wp(.7, 1.7, 11.6, 0, 1.6, 5); wp(0, E0, 8.4, 0, 1.5, 1); wp(0, E0, 6, 0, 1.5, 0); wp(0, E0, 3, 0, 1.4, -4); wp(.7, E0, -.1, 5, 1.35, -.6);
    stop('kitchen', 'Kitchen and dining'); wp(4.3, E0, -.9, 6.1, 1.35, 2.6); wp(6.1, E0, .8, 4.6, 1.15, 4.6); wp(7.2, E0, 2.4, 3.6, 1.0, 4.6); wp(6.2, E0, .7, 6, 1.0, -3.2); wp(4.2, E0, .15, 0, 1.35, -1.5);
    stop('living', 'Living room'); wp(1.2, E0, -.4, -5, 1.2, -3.4); wp(-.8, E0, -2.6, -7, 1.0, -3.4); wp(-2.9, E0, -3.2, -9, 1.0, -3.4); wp(-2.7, E0, -1.4, -3.4, 1.35, 3);
    stop('bath', 'Bathroom'); wp(-3.1, E0, .9, -3.1, 1.2, 5.6); wp(-3.2, E0, 2.3, -3.2, .9, 5.8); wp(-3.1, E0, .8, -3.4, 1.1, 5.8); wp(-4.4, E0, -.1, -7.7, 1.4, 1.6);
    stop(N > 1 ? 'guest' : 'bedroom', N > 1 ? 'Guest bedroom' : 'Bedroom'); wp(-7.7, E0, .2, -7.6, 1.3, 5); wp(-7.7, E0, 1.8, -7.2, .9, 6.2); wp(-7.6, E0, 2.9, -7.2, .9, 6.4); wp(-7.7, E0, .8, -6.4, 1.2, 5); wp(-6.2, E0, -.1, 0, 1.4, -.4);
    if (N > 1) {
      stop('stairs', 'The staircase'); wp(-1, E0, 0, 3, 1.8, -1.6); wp(1.6, E0, .25, 3, 2.1, -2.6);
      for (var i = 0; i < up; i++) {
        if (i) stop('stairs', 'The staircase');
        wp(2.75, E0, .1, 2.85, 2.7, -4.6); wp(2.85, E0, -.8, 2.85, 3.0, -5.8); fy += FH; wp(2.85, E0, -5.7, 2.3, 1.45, -9.5); wp(2.3, E0, -6.35, -1.5, 1.4, -5.4);
        var pr = (hs.rooms || [])[i] || []; wp(.7, E0, -5.4, .2, 1.4, -1.5);
        stop(pr[0] || 'lounge', NAMES[pr[0]] || 'Lounge'); wp(.75, E0, -2.4, -.2, 1.4, .4); wp(.55, E0, -.85, -6, 1.25, -1.7); wp(-.9, E0, -.72, -7.5, 1.15, -2.4); wp(-2.9, E0, -.75, -9.2, 1.0, -3.3); wp(-4.3, E0, -1.0, -9.6, .95, -3.4); wp(-3.2, E0, -.75, -4.6, 1.3, -7); wp(-.9, E0, -.7, 4.8, 1.4, -.2);
        stop(pr[1] || 'office', NAMES[pr[1]] || 'Office'); wp(1.6, E0, .1, 6, 1.4, -.4); wp(4.6, E0, -.02, 8.6, 1.15, -2.6); wp(5.9, E0, -.3, 9.4, 1.0, -3.3); wp(6.5, E0, -1.0, 9.7, .95, -3.6); wp(5.6, E0, -.15, 5.6, 1.3, -4);
        if (i < up - 1) wp(4.2, E0, .15, 2.9, 1.9, -1.8); else wp(4.2, E0, .1, .8, 1.45, -1.6);
      }
      stop('balcony', 'Top balcony'); wp(1.2, E0, -.1, .9, 1.4, -5); wp(1, E0, -4, 1, 1.35, -12); wp(1, E0, -7.4, 1.6, .4, -14); wp(1.2, E0, -8.75, 3, -top * .62 - .4, -13.2); wp(.6, E0, -8.7, -9, .6, -17); wp(1.0, E0, -7.6, 1.4, 1.35, -4);
      stop('down', 'Down the stairs');
      for (var j2 = up; j2 > 0; j2--) { wp(1.9, E0, -6.4, 2.85, 1.0, -4.4); wp(2.85, E0, -5.85, 2.85, -.1, -2.2); fy -= FH; wp(2.85, E0, -.75, 2.6, 1.3, 1); wp(1.9, E0, .15, .2, 1.4, -1.6); wp(.8, E0, -1.6, 1, 1.4, -7); if (j2 > 1) wp(.9, E0, -5.2, 1.8, 1.3, -7.2); }
    } else wp(1, E0, -1.2, 1, 1.4, -7);
    stop(POOL ? 'terrace' : 'garden', POOL ? 'Terrace and pool' : 'Terrace and garden'); wp(1, E0, -5.6, 1.4, 1.0, -12); wp(1, E0, -8.3, 3, .4, -12.6); wp(-1, 1.75, -9.4, 5, .1, -12.6);
    stop('finale', 'The house'); wp(-9, 3.6, -16, 0, 1.4 + top * .4, -3); wp(-16 - up * 1.5, 6.5 + up * 2.2, -15 - up * 2, 0, 1.4 + top * .45, -1, 1); wp(-24 - up * 2, 9.5 + up * 2.4, 2, 0, 1.2 + top * .45, 0, 1); wp(-12, 9.5 + up * 2.2, 23 + up * 3, CARS ? 3 : 0, 1.2 + top * .45, 0, 1); wp(11 + up, 8 + up * 2, 30 + up * 4, CARS ? 4 : 0, 1.2 + top * .45, 0, 1);
    var pc = new THREE.CatmullRomCurve3(W.map(function (q) { return new THREE.Vector3(q.p[0], q.p[1], q.p[2]); }), false, 'centripetal'), TOTAL = 0;
    W.forEach(function (q, k) {
      var dx = q.l[0] - q.p[0], dy = q.l[1] - q.p[1], dz = q.l[2] - q.p[2]; q.yaw = Math.atan2(dx, dz); q.pit = Math.atan2(dy, Math.hypot(dx, dz));
      if (k) { var b = W[k - 1]; while (q.yaw - b.yaw > Math.PI) q.yaw -= Math.PI * 2; while (q.yaw - b.yaw < -Math.PI) q.yaw += Math.PI * 2; var ds = Math.hypot(q.p[0] - b.p[0], q.p[1] - b.p[1], q.p[2] - b.p[2]); TOTAL += Math.max(ds * (q.out && b.out ? .32 : 1), Math.abs(q.yaw - b.yaw) * 1.7, .4); }
      q.c = TOTAL;
    });
    W.forEach(function (q) { q.t = q.c / TOTAL; });
    /* smooth head turns that never swing past the next place (monotone cubic) */
    ['yaw', 'pit'].forEach(function (key) {
      var n = W.length, d = []; for (var k = 0; k < n - 1; k++) d.push((W[k + 1][key] - W[k][key]) / (W[k + 1].c - W[k].c));
      W.forEach(function (q, k) { q['m' + key] = k === 0 || k === n - 1 || d[k - 1] * d[k] <= 0 ? 0 : 2 / (1 / d[k - 1] + 1 / d[k]); });
    });
    var OLD = ['approach', 'entrance', 'kitchen', 'living', 'bath', 'bedroom', 'terrace', 'finale'], data = (cfg.stops && cfg.stops.length) ? cfg.stops : [];
    STOPS.forEach(function (s, i) {
      s.a = i ? (W[s.at].t + W[s.at - 1].t) / 2 : 0; var d = data.filter(function (x) { return x.k === s.k; })[0] || (cfg.house ? null : data[OLD.indexOf(s.k)]) || {};
      s.title = d.title || s.name; s.text = d.text || ''; s.facts = d.facts || []; s.mid = i ? W[Math.min(W.length - 1, s.at + 1)].t : .004;
    });
    STOPS.forEach(function (s, i) { s.b = i < STOPS.length - 1 ? STOPS[i + 1].a : 1.01; });
    var cam = new THREE.PerspectiveCamera(small ? 68 : 62, 1, .06, 1500);
    var tmpP = new THREE.Vector3(), tmpL = new THREE.Vector3();
    function herm(a, b, key, s) { var h = b.c - a.c, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * a[key] + (s3 - 2 * s2 + s) * h * a['m' + key] + (3 * s2 - 2 * s3) * b[key] + (s3 - s2) * h * b['m' + key]; }
    var floorEl = null, floorNow = '';
    function pose(t) {
      t = Math.min(1, Math.max(0, t)); var k = 0; while (k < W.length - 2 && t > W[k + 1].t) k++;
      var a = W[k], b = W[k + 1], s = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); pc.getPoint((k + s) / (W.length - 1), tmpP);
      var inside = Math.abs(tmpP.x) < 10 && Math.abs(tmpP.z) < 7.1, yaw = herm(a, b, 'yaw', s), pit = herm(a, b, 'pit', s);
      cam.position.copy(tmpP); if (!a.out && !b.out && !reduce) cam.position.y += Math.sin(t * TOTAL * 4.4) * .014;
      var q = Math.cos(pit); tmpL.set(cam.position.x + Math.sin(yaw) * q, cam.position.y + Math.sin(pit), cam.position.z + Math.cos(yaw) * q); cam.lookAt(tmpL);
      /* the lamps follow the floor you are on */
      if (N > 1) { var lv = a.out || b.out ? 0 : Math.min(N - 1, Math.max(0, (tmpP.y - E0) / FH)), m = Math.min(1, lv); lamps.forEach(function (l, i) { if (!lampUp[i]) return; var o = lampY[i], u = lampUp[i]; l.intensity = l.userData.i * (1 - .42 * m); l.position.set(o.x + (u[0] - o.x) * m, o.y + lv * FH, o.z + (u[2] - o.z) * m); }); }
      var label = N > 1 && inside ? T.floor.replace('%a', Math.round(Math.max(0, (tmpP.y - E0) / FH)) + 1).replace('%b', N) : '';
      if (label !== floorNow) { floorNow = label; floorEl = floorEl || document.getElementById('gv-floor'); if (floorEl) floorEl.textContent = label; }
    }

    /* ---------- UI ---------- */
    var st = document.createElement('style');
    st.textContent = '#gv-canvas{position:fixed;inset:0;width:100vw;height:100vh;z-index:1;display:block;transition:opacity .22s ease}#gv-ui{position:fixed;inset:0;z-index:3;pointer-events:none;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:#f4f2ec}#gv-ui *{box-sizing:border-box}'
      + '#gv-ui::before{content:"";position:absolute;left:0;right:0;top:0;height:150px;background:linear-gradient(rgba(5,6,10,.62),rgba(5,6,10,0))}.gv-top{position:absolute;left:22px;top:20px;right:22px;display:flex;justify-content:space-between;align-items:flex-start;gap:14px}.gv-brand b{display:block;font-weight:600;font-size:17px;letter-spacing:-.01em;text-shadow:0 2px 14px rgba(0,0,0,.6)}.gv-brand span{display:block;margin-top:4px;font-size:12.5px;letter-spacing:.14em;text-transform:uppercase;color:' + accentHex + ';text-shadow:0 2px 12px rgba(0,0,0,.6)}'
      + '#gv-floor{display:inline-block;margin-top:10px;padding:7px 13px;border-radius:99px;background:rgba(9,9,12,.62);border:1px solid rgba(255,255,255,.2);font:600 13px/1 Inter,system-ui,sans-serif;color:#fff;transition:opacity .4s}#gv-floor:empty{opacity:0}.gv-btn{pointer-events:auto;appearance:none;cursor:pointer;border:1px solid ' + accentHex + ';background:rgba(8,8,10,.55);color:' + accentHex + ';border-radius:999px;padding:11px 20px;font:600 13px/1 inherit;font-family:inherit;transition:background-color .3s ease,color .3s ease,box-shadow .3s ease;text-decoration:none;display:inline-flex;align-items:center;white-space:nowrap}.gv-btn:hover{background:' + accentHex + ';color:#0a0a0c;box-shadow:0 0 34px rgba(233,196,106,.25)}'
      + '.gv-card{position:absolute;left:22px;bottom:78px;width:min(350px,calc(100vw - 44px));padding:18px 20px 17px;border-radius:20px;background:rgba(9,9,12,.74);border:1px solid rgba(255,255,255,.14);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 26px 70px rgba(0,0,0,.45);transition:opacity .55s ease,transform .55s cubic-bezier(.2,.7,.2,1)}'
      + 'html.go-lite .gv-card{background:rgba(9,9,12,.94);-webkit-backdrop-filter:none;backdrop-filter:none}'
      + '.gv-card.out{opacity:0;transform:translateY(14px)}.gv-n{font-size:11.5px;letter-spacing:.18em;text-transform:uppercase;color:' + accentHex + '}.gv-card h2{margin:10px 0 10px;font-weight:600;font-size:clamp(22px,2.2vw,26px);line-height:1.12;letter-spacing:-.02em;color:#f7f4ee}.gv-card p{margin:0;font-size:14.5px;line-height:1.5;color:rgba(244,242,236,.78)}'
      + '.gv-ph{display:block;width:100%;height:118px;object-fit:cover;border-radius:14px;margin:0 0 14px;background:#1a1a1e}'
      + '.gv-f{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 0;padding:0;list-style:none}.gv-f li{padding:7px 12px;border:1px solid rgba(255,255,255,.2);border-radius:999px;font-size:12.5px;color:rgba(244,242,236,.88)}'
      + '.gv-cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}'
      + '.gv-rail{position:absolute;right:20px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:clamp(2px,' + (22 / Math.max(8, STOPS.length)).toFixed(2) + 'vh,12px);pointer-events:auto}.gv-rail button{appearance:none;border:0;background:none;display:flex;align-items:center;justify-content:flex-end;gap:10px;cursor:pointer;padding:3px 0;color:rgba(244,242,236,.7);font:500 12px/1 inherit;font-family:inherit}.gv-rail i{display:block;width:9px;height:9px;border-radius:50%;border:1.5px solid rgba(255,255,255,.65);background:transparent;transition:background-color .3s ease,border-color .3s ease,transform .3s ease}.gv-rail button.on i{background:' + accentHex + ';border-color:' + accentHex + ';transform:scale(1.25)}.gv-rail span{opacity:0;transform:translateX(6px);transition:opacity .25s ease,transform .25s ease;text-shadow:0 1px 8px #000}.gv-rail button:hover span,.gv-rail button.on span{opacity:1;transform:none}'
      + '.gv-hint{position:absolute;left:50%;bottom:92px;transform:translateX(-50%);padding:10px 18px;border-radius:999px;background:rgba(9,9,12,.55);border:1px solid rgba(255,255,255,.16);font-size:12.5px;letter-spacing:.06em;color:rgba(244,242,236,.85);transition:opacity .6s ease;white-space:nowrap}.gv-hint.off{opacity:0}'
      + '.gv-bar{position:absolute;left:0;top:0;height:3px;width:100%;background:' + accentHex + ';transform-origin:0 50%;transform:scaleX(0)}'
      + '#gv-spacer{height:' + Math.round(TOTAL * (small ? 6.2 : 7.4) + 100) + 'vh;pointer-events:none}body.go-villa-on{background:#0a0b10!important}body.go-villa-on .ai-original{display:none!important}body.go-villa-on .go-qr-fab{display:none!important}html{scroll-behavior:auto!important}body.go-villa-on .go-showbar{display:none}body.go-site-owner .gv-card{bottom:128px}body.go-site-owner .gv-hint{bottom:142px}'
      + '@media(max-width:700px){.gv-rail{display:none}.gv-card{left:12px;width:calc(100vw - 24px);bottom:76px;padding:18px 18px 16px;border-radius:20px}.gv-card p{font-size:14px;line-height:1.5}.gv-card h2{font-size:22px;margin:8px 0 8px}.gv-f{margin-top:12px;gap:6px}.gv-f li{padding:6px 10px;font-size:12px}.gv-cta{margin-top:14px}.gv-btn{padding:10px 16px}.gv-top{left:14px;right:14px;top:14px}.gv-hint{bottom:auto;top:64px}body.go-site-owner .gv-card{bottom:120px}}';
    document.head.appendChild(st);
    var ui = document.createElement('div'); ui.id = 'gv-ui';
    ui.innerHTML = '<div class="gv-bar" id="gv-bar"></div><div class="gv-top"><div class="gv-brand"><b>' + esc(cfg.name || 'Villa') + '</b><span>' + esc(cfg.tagline || 'Walk through') + '</span><em id="gv-floor"></em></div><button type="button" class="gv-btn" id="gv-play">' + esc(T.play) + '</button><button type="button" class="gv-btn" id="gv-sound" aria-pressed="false">' + esc(T.sound) + '</button></div>'
      + '<div class="gv-rail" id="gv-rail"></div><div class="gv-card" id="gv-card"></div><div class="gv-hint" id="gv-hint">' + esc(T.hint) + '</div>';
    var spacer = document.createElement('div'); spacer.id = 'gv-spacer';
    document.body.appendChild(cv); document.body.appendChild(ui); document.body.appendChild(spacer);
    var card = ui.querySelector('#gv-card'), rail = ui.querySelector('#gv-rail'), bar = ui.querySelector('#gv-bar'), hint = ui.querySelector('#gv-hint'), play = ui.querySelector('#gv-play');
    STOPS.forEach(function (s, i) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', s.name); b.innerHTML = '<span>' + esc(s.name) + '</span><i></i>'; b.addEventListener('click', function () { goTo((s.a + Math.min(s.b, 1) - .002) / 2 + (i === 0 ? .01 : 0)); }); rail.appendChild(b); });
    var MS = 1;
    function calcMS() { MS = Math.max(1, document.documentElement.scrollHeight - innerHeight); }
    function maxScroll() { return MS; }
    function goTo(t) { stopPlay(); window.scrollTo({ top: t * maxScroll(), behavior: reduce ? 'auto' : 'smooth' }); }
    var shown = -1, swap = 0;
    function showStop(i) {
      if (i === shown) return; shown = i; var s = STOPS[i];
      [].forEach.call(rail.children, function (b, k) { b.classList.toggle('on', k === i); });
      card.classList.add('out'); clearTimeout(swap);
      swap = setTimeout(function () {
        var ph = (cfg.photos && cfg.photos.length) ? cfg.photos[i % cfg.photos.length] : '';
        var h = (ph ? '<img class="gv-ph" alt="" loading="lazy" src="' + esc(ph) + '">' : '') + '<div class="gv-n">' + String(i + 1).padStart(2, '0') + ' / ' + String(STOPS.length).padStart(2, '0') + '</div><h2>' + esc(s.title) + '</h2>' + (s.text ? '<p>' + esc(s.text) + '</p>' : '');
        if (s.facts && s.facts.length) h += '<ul class="gv-f">' + s.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
        if (s.k === 'finale') {
          if (cfg.stats && cfg.stats.length) h += '<ul class="gv-f">' + cfg.stats.map(function (f) { return '<li><b style="font-weight:600;color:#fff">' + esc(f.v) + '</b> ' + esc(f.k) + '</li>'; }).join('') + '</ul>';
          h += '<div class="gv-cta">' + (cfg.phone ? '<a class="gv-btn" href="tel:' + esc(String(cfg.phone).replace(/[^+\d]/g, '')) + '">' + esc(T.call) + '</a>' : '') + '<button type="button" class="gv-btn" id="gv-again">' + esc(T.again) + '</button></div>';
        }
        card.innerHTML = h; var ag = card.querySelector('#gv-again'); if (ag) ag.addEventListener('click', function () { goTo(0); });
        card.classList.remove('out');
      }, shown < 0 ? 0 : 260);
    }

    /* ---------- loop ---------- */
    var hop = 0, cur = 0, tgt = 0, run = true, playing = false, userMoved = false, last = performance.now(), lastR = 0, vel = 0, accT = 0, accN = 0, prMax = renderer.getPixelRatio(), prNow = prMax;
    function size() { calcMS(); var w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = (w / h < .9) ? 74 : 62; if (w / h < .9) cam.setViewOffset(w, h, 0, Math.round(h * .13), w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
    function prog() { var h = maxScroll(); return Math.min(1, Math.max(0, scrollY / h)); }
    function stopPlay() { playing = false; play.textContent = T.play; }
    play.addEventListener('click', function () { if (playing) { stopPlay(); return; } if (prog() > .985) window.scrollTo(0, 0); playing = true; play.textContent = T.pause; });
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { if (playing) stopPlay(); }, { passive: true }); });
    addEventListener('scroll', function () { if (!userMoved && scrollY > 8) { userMoved = true; hint.classList.add('off'); } }, { passive: true });
    /* sound, made here: steps in the rhythm of the walk, wind outside and a quiet room inside; off until it is asked for */
    var sbtn = ui.querySelector('#gv-sound'), AC = window.AudioContext || window.webkitAudioContext, ac = null, vol = null, wind = null, windF = null, noise = null, sOn = false, lastStep = 0, foot = 0;
    var OUT = /arriv|garden|pool|terrace|roof|finale|drive|gate|front/;
    if (!AC) sbtn.hidden = true;
    sbtn.addEventListener('click', function () {
      sOn = !sOn; sbtn.setAttribute('aria-pressed', sOn); sbtn.textContent = sOn ? T.mute : T.sound;
      if (sOn && !ac) {
        ac = new AC(); vol = ac.createGain(); vol.gain.value = 0; vol.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); var a = noise.getChannelData(0), b = 0, n = a.length, i; for (i = 0; i < n; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; a[i] = b * 3.2; } for (i = 0; i < 3000; i++) a[i] = a[i] * i / 3000 + a[n - 3000 + i] * (1 - i / 3000);
        var s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.loopEnd = (n - 3000) / ac.sampleRate; windF = ac.createBiquadFilter(); windF.type = 'lowpass'; windF.frequency.value = 500; wind = ac.createGain(); wind.gain.value = .15; s.connect(windF); windF.connect(wind); wind.connect(vol); s.start();
      }
      if (ac) { if (sOn) ac.resume(); vol.gain.setTargetAtTime(sOn ? .8 : 0, ac.currentTime, .3); lastStep = cur * TOTAL; }
    });
    function hear() {
      if (!sOn || !ac) return; var si = 0; for (var q = 0; q < STOPS.length; q++) if (cur >= STOPS[q].a) si = q; var out = OUT.test(STOPS[si].k), t = ac.currentTime;
      windF.frequency.setTargetAtTime(out ? 900 : 240, t, .5); wind.gain.setTargetAtTime(out ? .3 : .1, t, .5);
      var at = cur * TOTAL; if (Math.abs(at - lastStep) < .62 || now0 - foot < 250) return; lastStep = at; foot = now0;
      var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = out ? 'bandpass' : 'lowpass'; f.frequency.value = (out ? 1500 : 420) * (.9 + Math.random() * .25); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(out ? .7 : 1, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + (out ? .16 : .12)); s.connect(f); f.connect(g); g.connect(vol); s.start(t, Math.random() * 2, .2);
    }
    var now0 = 0;
    function frame(now) {
      if (!run) return; now0 = now; hear(); requestAnimationFrame(frame);
      var raw = now - last, dt = Math.min(.1, raw / 1000); last = now;
      if (playing) { var nx = scrollY + maxScroll() * 2.4 / TOTAL * dt * (small ? 1.05 : 1); if (nx >= maxScroll()) { window.scrollTo(0, maxScroll()); stopPlay(); } else window.scrollTo(0, nx); }
      tgt = prog();
      /* the camera glides along the path at a limited speed, so jumping between rooms walks through the house instead of snapping */
      var diff = tgt - cur;
      /* a jump to a far room fades there instead of racing through the whole house */
      if (!reduce && !hop && Math.abs(diff) * TOTAL > 45) { hop = 1; cv.style.opacity = 0; setTimeout(function () { cur = tgt; vel = 0; hop = 2; cv.style.opacity = 1; setTimeout(function () { hop = 0; }, 300); }, 240); }
      if (hop === 1) { vel = 0; }
      else if (reduce || Math.abs(diff) < 1e-5) { cur = tgt; vel = 0; }
      else { var want = diff * 4.2, lim = Math.max(9 / TOTAL, Math.abs(diff) * 1.6); if (want > lim) want = lim; else if (want < -lim) want = -lim; vel += (want - vel) * Math.min(1, dt * 7); cur += vel * dt; if ((diff > 0) !== (tgt - cur > 0)) { cur = tgt; vel = 0; } }
      var moving = Math.abs(tgt - cur) > 1e-4 || playing;
      if (moving || now - lastR > 140) {
        pose(cur);
        if (POOL) lamps[3].intensity = (16 + Math.sin(now / 700) * 2.5) * (DAYC ? .5 : 1);
        var si = 0; for (var q = 0; q < STOPS.length; q++) if (cur >= STOPS[q].a) si = q; showStop(si);
        bar.style.transform = 'scaleX(' + cur + ')';
        renderer.render(scene, cam); lastR = now;
        /* keep it smooth on weak computers: lower the resolution when frames are slow, raise it again when there is room */
        if (moving) { accT += raw; accN++; if (accN >= 20) { var avg = accT / accN; accT = 0; accN = 0;
          if (avg > 27 && prNow > .5) { prNow = Math.max(.5, prNow * .8); renderer.setPixelRatio(prNow); size(); }
          else if (avg < 15 && prNow < prMax) { prNow = Math.min(prMax, prNow * 1.12); renderer.setPixelRatio(prNow); size(); } } }
      }
    }
    size(); addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { var v = document.visibilityState === 'visible'; if (v && !run) { run = true; last = performance.now(); requestAnimationFrame(frame); } else if (!v) run = false; });
    cur = tgt = prog(); pose(cur); renderer.render(scene, cam);
    document.body.classList.add('go-villa-on'); calcMS(); setTimeout(calcMS, 400); setTimeout(calcMS, 1500);
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.remove('gv-pre'); }); });
    window.__gvInfo = { stops: STOPS, total: TOTAL, t: W.map(function (q) { return q.t; }), calls: function () { return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; } };
    window.__gvSet = function (t) { window.scrollTo(0, t * maxScroll()); cur = tgt = t; };
    requestAnimationFrame(frame);
  }
})();
