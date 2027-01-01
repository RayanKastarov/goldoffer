/* GoldOffer house tour: reading the baked rooms and the surfaces they are drawn with. */
import * as THREE from 'three';
const G22 = (r) => `pow(x,vec3(2.2))*${r}`;
export const U = { S: { value: new THREE.Color(1, 1, 1) }, L: { value: new THREE.Color(1, 1, 1) }, fogC: { value: new THREE.Color(0xffffff) } };
export function decode(buf) {
  const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), B = new Uint8Array(buf, 4 + n);
  const i16 = (o, c, n) => { const a = new Int16Array(n * c); for (let k = 0; k < c; k++) { const p = o + k * n * 2; let v = 0; for (let i = 0; i < n; i++) { v = (v + (B[p + i] | B[p + n + i] << 8)) << 16 >> 16; a[i * c + k] = v; } } return a; };
  const u8 = (o, c, n, T, w) => { w = w || c; const a = new Uint8Array(n * w); for (let k = 0; k < c; k++) { const p = o + k * n; let v = 0; for (let i = 0; i < n; i++) { v = (v + B[p + i]) & 255; a[i * w + k] = v; } } return T ? new T(a.buffer) : a; };
  for (const g of J.g) {
    const q = g.n, t = g.t * 3, ge = new THREE.BufferGeometry(); let p = i16(g.p, 3, q); const f = new Float32Array(p.length); for (let i = 0; i < f.length; i++) f[i] = p[i] / 1000;
    ge.setAttribute('position', new THREE.BufferAttribute(f, 3)); ge.setAttribute('normal', new THREE.BufferAttribute(u8(g.q, 3, q, Int8Array, 4), 4, true));
    if (g.k === 'C') ge.setAttribute('uv', new THREE.BufferAttribute(i16(g.u, 2, q), 2, true)); else { p = i16(g.u, 2, q); const u = new Float32Array(p.length); for (let i = 0; i < u.length; i++) u[i] = p[i] / 1000; ge.setAttribute('uv', new THREE.BufferAttribute(u, 2)); }
    if (g.k === 'A') ge.setAttribute('lm', new THREE.BufferAttribute(i16(g.x[0], 2, q), 2, true));
    else { const c = g.k === 'C' ? 8 : 6, a = u8(g.x[0], c, q), s = new Uint8Array(q * 4), l = new Uint8Array(q * 4); for (let i = 0; i < q; i++) { s[i * 4] = a[i * c]; s[i * 4 + 1] = a[i * c + 1]; s[i * 4 + 2] = a[i * c + 2]; l[i * 4] = a[i * c + 3]; l[i * 4 + 1] = a[i * c + 4]; l[i * 4 + 2] = a[i * c + 5]; s[i * 4 + 3] = c > 6 ? a[i * c + 6] : 255; l[i * 4 + 3] = c > 6 ? a[i * c + 7] : 0; } ge.setAttribute('cs', new THREE.BufferAttribute(s, 4, true)); ge.setAttribute('cl', new THREE.BufferAttribute(l, 4, true)); }
    const I = q > 65535 ? new Uint32Array(t) : new Uint16Array(t); let v = 0; for (let i = 0; i < t; i++) { const z = B[g.i + i] | B[g.i + t + i] << 8 | B[g.i + 2 * t + i] << 16; v += (z >>> 1) ^ -(z & 1); I[i] = v; }
    ge.setIndex(new THREE.BufferAttribute(I, 1)); ge.computeBoundingSphere(); g.geo = ge;
  }
  return J;
}
/* One shader for everything inside: real surface x light worked out beforehand + a reflection of the room. */
export function surface(o) {
  const A = o.kind === 'A', C = o.kind === 'C', m = new THREE.ShaderMaterial({
    defines: Object.assign({}, A ? { LM: 1 } : {}, C ? { ATL: 1 } : {}, o.map ? { MAP: 1 } : {}, o.env ? { ENV: 1 } : {}, o.tc ? { TC: 1 } : {}),
    uniforms: { map: { value: o.map || null }, lmS: { value: o.lmS || null }, lmL: { value: o.lmL || null }, env: o.env || { value: null }, tint: { value: new THREE.Color(o.tint == null ? 0xffffff : o.tint) }, tile: { value: new THREE.Vector2(1 / (o.tile || 1), 1 / (o.tileV || o.tile || 1)) }, rough: { value: o.rough == null ? .6 : o.rough }, metal: { value: o.metal || 0 }, spec: { value: o.spec == null ? 1 : o.spec }, rs: { value: o.rs || 1 }, rl: { value: o.rl || 1 }, uS: U.S, uL: U.L, bmin: o.bmin || { value: new THREE.Vector3(-5, 0, -5) }, bmax: o.bmax || { value: new THREE.Vector3(5, 3, 5) }, probe: o.probe || { value: new THREE.Vector3(0, 1.5, 0) }, lods: { value: o.lods || 5 }, envOn: o.envOn || { value: 1 } },
    vertexShader: `varying vec3 vW,vN;varying vec2 vU;
#ifdef LM
attribute vec2 lm;varying vec2 vL;
#else
attribute vec4 cs,cl;varying vec4 vS,vC;
#endif
#ifdef TC
attribute vec4 tc;varying vec4 vT;
#endif
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vU=uv;
#ifdef LM
vL=lm;
#else
vS=cs;vC=cl;
#endif
#ifdef TC
vT=tc;
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `precision highp float;varying vec3 vW,vN;varying vec2 vU;uniform sampler2D map,lmS,lmL;uniform samplerCube env;uniform vec3 tint,uS,uL,bmin,bmax,probe;uniform vec2 tile;uniform float rough,metal,spec,rs,rl,lods,envOn;
#ifdef LM
varying vec2 vL;
#else
varying vec4 vS,vC;
#endif
#ifdef TC
varying vec4 vT;
#endif
vec3 d22(vec3 c,float r){return c*c*(c*.305306011+.682171111)*r+c*.012522878*r;}
void main(){
#ifdef LM
vec3 s=texture2D(lmS,vL).rgb,l=texture2D(lmL,vL).rgb;
#else
vec3 s=vS.rgb,l=vC.rgb;
#endif
vec3 li=pow(s,vec3(2.2))*rs*uS+pow(l,vec3(2.2))*rl*uL;vec3 al=tint;
#ifdef ATL
vec3 tx=texture2D(map,vU).rgb;
#ifdef TC
/* the cloth of this piece in the colour of the house; wooden and metal legs stay as they are */
if(vT.a>.004){float y=dot(tx,vec3(.3,.6,.1))/(vT.a*vT.a);tx=mix(tx,vT.rgb*vT.rgb*min(y,2.2),smoothstep(.2,.5,y));}
#endif
al*=tx;float ro=clamp(vS.a,.12,1.),me=vC.a;
#else
float ro=rough,me=metal;
#ifdef MAP
al*=texture2D(map,vU*tile).rgb;
#endif
#endif
vec3 col=al*li*(1.-me);vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),0.);
#ifndef LM
/* small dark things keep a light edge, so their shape can be read */
col+=(li+.05*(uS+uL))*(1.-me)*(1.-smoothstep(0.,.15,dot(al,vec3(.333))))*(.022+.13*(1.-nv)*(1.-nv)*(1.-nv));
#endif
#ifdef ENV
if(envOn>.5){vec3 R=reflect(-V,N);R+=step(abs(R),vec3(1e-4))*1e-4;vec3 a=(bmax-vW)/R,b=(bmin-vW)/R,c=max(a,b);float d=max(0.,min(c.x,min(c.y,c.z)));vec3 P=vW+R*d-probe;
vec3 F0=mix(vec3(.04*spec),al,me);vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.)*min(spec,1.);float occ=clamp(dot(li,vec3(.45)),0.15,1.);col+=textureCubeLodEXT(env,P,ro*lods).rgb*F*mix(occ,1.,me*.5);}
#endif
gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`, side: o.side || THREE.FrontSide
  });
  m.fragmentShader = m.fragmentShader.replace(/textureCubeLodEXT/g, 'textureLod');
  return m;
}
/* things that shine by themselves */
export const shine = () => new THREE.ShaderMaterial({ uniforms: { uG: U.G }, vertexShader: 'attribute vec3 col;varying vec3 vC;void main(){vC=col;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vC;uniform float uG;void main(){gl_FragColor=vec4(vC*uG,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', side: THREE.DoubleSide });
U.G = { value: 1 };
const fireU = { uT: { value: 0 } };
export const fire = () => new THREE.ShaderMaterial({ uniforms: { uT: fireU.uT }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vec2(v.x*7.,v.y*2.2-uT*1.6);float q=n(p)*.6+n(p*2.3+3.)*.3+n(p*5.)*.15;float e=smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x);float a=smoothstep(.25,.9,q*1.5-v.y*1.05+.25)*e;vec3 c=mix(vec3(1.3,.28,.03),vec3(1.9,1.05,.30),smoothstep(.3,1.,a));gl_FragColor=vec4(c*a,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
export const tickFire = (t) => { fireU.uT.value = t; };
/* window glass: almost invisible from straight ahead, a mirror of the sky from the side */
export const glass = (env, o) => new THREE.ShaderMaterial({ uniforms: { env, k: { value: (o && o.k) || 1 }, uR: U.R }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec3 vW,vN;uniform samplerCube env;uniform float k,uR;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float f=.045+.955*pow(1.-max(dot(N,V),0.),5.);f=min(1.,f*k);vec3 c=textureLod(env,reflect(-V,N),0.).rgb*uR;gl_FragColor=vec4(c,clamp(f+.02,0.,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
U.R = { value: 1 };
/* builds light and glass pieces of one room from its list */
export function extras(J, o) {
  const P = [], C = [], push = (a, b, c, d, k) => { for (const q of [a, b, c, a, c, d]) { P.push(q[0], q[2], -q[1]); C.push(k[0], k[1], k[2]); } };
  const warm = (e) => [1 * e, .80 * e, .56 * e], white = (e) => [.95 * e, .98 * e, 1 * e], NEON = [[3.2, .5, 1.5], [.4, 1.9, 3.2], [3, 1.6, .3]], MAR = [[.35, .9, 3], [3, .5, .4], [3, 2, .4]], F = [];
  for (const g of J.glow) {
    const k = g[0], v = g[1];
    if (k === 'disc') { const n = 14, r = g[2], c = warm(g[3]); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; push([v[0], v[1], v[2]], [v[0] + r * Math.cos(a), v[1] + r * Math.sin(a), v[2]], [v[0] + r * Math.cos(b), v[1] + r * Math.sin(b), v[2]], [v[0], v[1], v[2]], c); } }
    else if (k === 'rect') { const w = Math.min(v[1] - v[0], v[3] - v[2]) > .05 ? white(g[3]) : warm(g[3]); push([v[0], v[2], v[4]], [v[1], v[2], v[4]], [v[1], v[3], v[4]], [v[0], v[3], v[4]], w); }
    else if (k === 'line') { const dx = v[2] - v[0], dy = v[3] - v[1], l = Math.hypot(dx, dy), w = g[2], a = -dy / l * w, b = dx / l * w; push([v[0] - a, v[1] - b, v[4]], [v[2] - a, v[3] - b, v[4]], [v[2] + a, v[3] + b, v[4]], [v[0] + a, v[1] + b, v[4]], white(g[3])); }
    else if (k === 'rim') { const [x, a, b, c, d] = v, t = .018, e = warm(2.6); for (const q of [[a - t, b + t, c - t, c], [a - t, b + t, d, d + t], [a - t, a, c, d], [b, b + t, c, d]]) push([x, q[0], q[2]], [x, q[1], q[2]], [x, q[1], q[3]], [x, q[0], q[3]], e); }
    else if (k === 'ring') { const [x, y, z, r0, r1] = v, n = 40, e = warm(2.6); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = (r, t) => [x, y + r * Math.cos(t), z + r * Math.sin(t)]; push(p(r0, a), p(r1, a), p(r1, b), p(r0, b), e); } }
    else if (k === 'rect2') push([v[0], v[1], v[3]], [v[0], v[2], v[3]], [v[0], v[2], v[4]], [v[0], v[1], v[4]], MAR[g[2] % 3]);
    else if (k === 'neon') { const w = g[2]; for (let i = 0; i + 1 < v.length; i++) { const a = v[i], b = v[i + 1], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dy, dz), m = -dz / l * w, n = dy / l * w; push([a[0], a[1] - m, a[2] - n], [b[0], b[1] - m, b[2] - n], [b[0], b[1] + m, b[2] + n], [a[0], a[1] + m, a[2] + n], NEON[g[3] % 3]); } }
    else if (k === 'ball') { const r = g[2], e = warm(g[3]), n = 8, p = (i, j) => { const a = i / n * 6.2832, b = (j / 4 - .5) * 3.1416; return [v[0] + r * Math.cos(a) * Math.cos(b), v[1] + r * Math.sin(a) * Math.cos(b), v[2] + r * Math.sin(b)]; }; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) push(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), e); }
    else if (k === 'fire') F.push(v);
  }
  const G = new THREE.Group();
  if (P.length) { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute('col', new THREE.Float32BufferAttribute(C, 3)); G.add(new THREE.Mesh(ge, o.shine)); }
  for (const v of F) { const w = v[2] - v[1], h = Math.max(.34, (v[4] - v[3]) * 1.0), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.fire); m.rotation.y = Math.PI / 2; m.position.set(v[0], v[3] + h / 2, -(v[1] + v[2]) / 2); G.add(m); }
  return G;
}
export function quadGeo(list) { /* [[a,b,c,d] in room metres] -> mesh data with normals and 0..1 uv */
  const P = [], N = [], T = []; for (const q of list) { const [a, b, c, d] = q.map(p => new THREE.Vector3(p[0], p[2], -p[1])), n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); for (const [p, u, v] of [[a, 0, 0], [b, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [d, 0, 1]]) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); T.push(u, v); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); return g;
}
