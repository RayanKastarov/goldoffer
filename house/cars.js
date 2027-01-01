/* Cars of the house: three own shapes (supercar, off-roader, saloon) in any paint, lit by the room or the sky round them. */
import * as THREE from 'three';
import { U } from './core.js';
import { place, ZOUT } from './plan.js';
/* colour, rough, metal, coat, glow */
const MAT = [[0, 0, 0, .38, .35, 1, 0], [.010, .012, .014, .04, 0, 1, 0], [.014, .014, .015, .28, 0, .6, 0], [.006, .006, .006, .9, 0, 0, 0], [1, .97, .9, .2, 0, .5, 1], [1, .03, .015, .2, 0, .5, .8], [.72, .73, .75, .14, 1, 0, 0], [.014, .014, .014, .85, 0, 0, 0], [.20, .205, .215, .26, 1, 0, 0], [.42, .42, .43, .35, 1, 0, 0], [.62, .03, .02, .35, 0, .6, 0], [.022, .022, .024, .5, 0, .2, 0], [.5, .52, .55, .08, .3, 1, .25]];
export const PAINT = { red: 0xa30a0a, blue: 0x0d2f7a, black: 0x0b0c0e, white: 0xe6e7e6, silver: 0x9a9da1, grey: 0x3b4046, green: 0x0d3b2a, yellow: 0xd9a900, orange: 0xc44708, sand: 0xa08a6a, purple: 0x3c1560, pink: 0xc2557e, brown: 0x3e2617, gold: 0x9c7830 };
const MIX = { super: ['red', 'yellow', 'blue', 'grey', 'orange', 'white', 'green', 'black'], suv: ['black', 'white', 'green', 'grey', 'sand', 'blue'], sedan: ['silver', 'black', 'blue', 'grey', 'white', 'brown'] };
const mat = (paint, env, on, o) => new THREE.ShaderMaterial({
  uniforms: { paint: { value: new THREE.Color(paint) }, env, on, uS: U.S, uL: U.L, uG: U.G, mA: { value: MAT.map(m => new THREE.Vector4(m[0], m[1], m[2], m[3])) }, mB: { value: MAT.map(m => new THREE.Vector3(m[4], m[5], m[6])) }, sunC: o.sunC, sunD: o.sunD, sky: o.sky, gnd: o.gnd, inn: { value: o.inn ? 1 : 0 }, lods: { value: o.lods } },
  vertexShader: `attribute vec4 pk;uniform vec3 paint;uniform vec4 mA[13];uniform vec3 mB[13];varying vec3 vW,vN,vL;varying vec4 vA;varying vec4 vB;
void main(){vec4 w=modelMatrix*vec4(position*pk.w,1.);int i=int(pk.x+.5);vW=w.xyz;vL=position;vN=normalize(mat3(modelMatrix)*normal);vA=mA[i];vB=vec4(mB[i],pk.y/127.);if(i==0)vA.rgb=paint;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 vW,vN,vL;varying vec4 vA;varying vec4 vB;uniform samplerCube env;uniform vec3 uS,uL,sunC,sunD,sky,gnd;uniform float uG,inn,lods;uniform float on;
void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),.001),ao=vB.w,me=vB.x;vec3 R=reflect(-V,N);
vec3 flat0=inn>.5?(uS*.42+uL*.62)*(.62+.38*N.y):mix(gnd,sky,N.y*.5+.5);vec3 ir=flat0;if(on>.5&&inn>.5)ir=mix(flat0,textureLod(env,N,lods-1.5).rgb*1.1,.6);
float nl=max(dot(N,sunD),0.);vec3 dif=vA.rgb*(1.-me)*(ir*ao*ao+sunC*nl*ao*.32);
vec3 F0=mix(vec3(.04),vA.rgb,me);vec3 F=F0+(max(vec3(1.-vA.a),F0)-F0)*pow(1.-nv,5.);vec3 e1=on>.5?textureLod(env,R,vA.a*lods).rgb:flat0,e0=on>.5?textureLod(env,R,.6).rgb:flat0;float so=clamp(ao*ao*1.25,0.,1.);
vec3 H=normalize(V+sunD);float a2=pow(max(vA.a,.06),4.),nh=max(dot(N,H),0.),dn=nh*nh*(a2-1.)+1.;vec3 c=dif+e1*F*so+F*sunC*nl*min(a2/(dn*dn)*.08,3.);
float fc=(.04+.96*pow(1.-nv,5.))*vB.y;c=c*(1.-fc)+e0*fc*so+sunC*vB.y*.04*min(pow(nh,1400.)*60.,40.)*step(.01,nl);
c+=vA.rgb*vB.z*(.25+uG*1.9);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
const blob = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: {}, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){vec2 p=abs(v)*vec2(2.9,1.5),b=vec2(1.95,.62);vec2 q=max(p-b,0.);float d=length(q);gl_FragColor=vec4(0.,0.,0.,.86*pow(1.-smoothstep(0.,.72,d),1.6));}' });
export async function buildCars({ P, out, url, TIME, envOf, skyEnv, cfg, sunD }) {
  const list = [], S = {}, day = { sunC: { value: new THREE.Color(0, 0, 0) }, sunD: { value: sunD }, sky: { value: new THREE.Color(1, 1, 1) }, gnd: { value: new THREE.Color(.5, .5, .5) } }, none = { sunC: { value: new THREE.Color(0, 0, 0) }, sunD: { value: sunD }, sky: day.sky, gnd: day.gnd };
  S.list = list; S.setTime = (t) => { day.sunC.value.set(t.sun).multiplyScalar(t.sunI); day.sky.value.set(t.hs).multiplyScalar(t.hemi * .32); day.gnd.value.set(t.hg).multiplyScalar(t.hemi * .2); };
  S.paint = (c) => list.forEach((q, i) => { if (!i || cfg.house.cars === 1) q.m.material.uniforms.paint.value.set(c); });
  S.show = (f) => list.forEach(q => { q.g.visible = f(q.room); });
  const asked = Math.max(0, (cfg.house && cfg.house.cars) | 0), gar = P.rooms.find(o => o.kind === 'garage'); if (!gar || !asked) return S;
  let J, geos = {}; try { const buf = await (await fetch(url('tx/cars.bin'))).arrayBuffer(), n = new DataView(buf).getUint32(0, true); J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); const B = 4 + n;
    for (const k in J) { const q = J[k], p = new Uint16Array(buf, B + q.p, q.n * 4), g = new THREE.BufferGeometry(), f = new Float32Array(q.n * 3), pk = new Float32Array(q.n * 4), N = new Int8Array(buf, B + q.N, q.n * 4); for (let i = 0; i < q.n; i++) { for (let c = 0; c < 3; c++) f[i * 3 + c] = p[i * 4 + c] * q.s + q.lo[c]; pk[i * 4] = p[i * 4 + 3]; pk[i * 4 + 1] = N[i * 4 + 3]; pk[i * 4 + 3] = 1; } g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('pk', new THREE.BufferAttribute(pk, 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, B + q.i, q.t * 3), 1)); g.computeBoundingSphere(); geos[k] = g; }
  } catch (e) { console.warn('[house tour] cars', e.message); return S; }
  const r = P.r, kinds = (cfg.house.carKinds || []).slice(), slots = P.R[gar.m].slots, cols = {}; const e = envOf('r' + gar.id), pick = (k) => { const L = cols[k] || (cols[k] = (() => { const a = MIX[k].slice(); for (let i = a.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; })()); return PAINT[L.shift() || 'grey']; };
  const auto = cfg.house.sport ? ['super', 'super', 'super', 'super'] : r() < .5 ? ['suv', 'super', 'sedan', 'suv'] : ['super', 'suv', 'sedan', 'super'], bm = blob(), want = (cfg.colors && cfg.colors.car) || null, wl = (cfg.house.carColors || []).slice();
  const put = (i, x, y, z, rot, room) => { const k = kinds[i] && geos[kinds[i]] ? kinds[i] : auto[i % 4], c = wl[i] != null ? wl[i] : want != null && (i === 0 || asked === 1 || kinds.length) ? want : pick(k), m = new THREE.Mesh(geos[k], room != null ? mat(c, e.tex, e.on, Object.assign({ inn: 1, lods: 6 }, none)) : mat(c, skyEnv, { value: 1 }, Object.assign({ lods: 6 }, day))), g = new THREE.Group(), s = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 3), bm); s.rotation.x = -Math.PI / 2; s.position.y = .012; s.renderOrder = 1; m.castShadow = room == null; g.add(m, s); g.position.set(x, y, z); g.rotation.y = rot; out.add(g); list.push({ g, m, k, room }); };
  for (let i = 0; i < Math.min(asked, slots.length); i++) { const [sx, sy] = slots[i], p = place(gar, sx, sy, 0); put(i, p[0], p[1], p[2], -Math.PI / 2 + (r() - .5) * .05, gar.id); }
  /* more cars than places inside: the rest stand on the drive */
  for (let i = slots.length; i < Math.min(asked, slots.length + 3); i++) { const [a, b] = P.drive || [gar.x, gar.x + gar.W], gx = place(gar, P.R[gar.m].p[0][0], 6)[0], free = []; for (let x = gx > (a + b) / 2 ? a + 1.3 : b - 1.3, d = gx > (a + b) / 2 ? 2.7 : -2.7; x > a + 1 && x < b - 1; x += d) if (Math.abs(x - gx) > 2.3) free.push(x); const n = i - slots.length; if (free[n] == null) break; put(i, free[n], .012, ZOUT + 5.2, -Math.PI / 2 + (r() - .5) * .12, null); }
  return S;
}
