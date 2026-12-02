// Models procedimentals de plantes (T6)
import * as THREE from 'three';
import { organic, grain, leafTex, leafGeo } from './bio3d.js';

const V = (...a) => new THREE.Vector3(...a);
export const pm = (col, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: col, roughness: .55, sheen: .3, bumpMap: grain, bumpScale: .5 }, o));
const leafM = (col = 0x5ab040) => new THREE.MeshPhysicalMaterial({ map: leafTex, color: col, roughness: .5, side: THREE.DoubleSide, sheen: .4, sheenColor: new THREE.Color(0xd8ffd0), clearcoat: .2 });
export const tube = (pts, r, col, seg = 40) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 10), pm(col)); m.castShadow = true; return m; };
// arrels ramificades
export function roots({ n = 9, depth = .9, col = 0xe8d8b0, spread = .5 } = {}) {
  const g = new THREE.Group(); const m = pm(col, { roughness: .8 });
  const branch = (p0, dir, len, r, lvl) => { const pts = [p0.clone()]; let p = p0.clone(), d = dir.clone(); for (let i = 0; i < 5; i++) { d.add(V((Math.random() - .5) * .5, -.15, (Math.random() - .5) * .5)).normalize(); p = p.clone().addScaledVector(d, len / 5); pts.push(p); } const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, 6), m); g.add(t); if (lvl < 2) for (let k = 0; k < 3; k++) branch(pts[2 + k], V(Math.random() - .5, -.4, Math.random() - .5).normalize(), len * .5, r * .6, lvl + 1); };
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; branch(V(0, 0, 0), V(Math.cos(a) * spread, -1, Math.sin(a) * spread).normalize(), depth * (.6 + Math.random() * .4), .018, 0); }
  return g;
}
// planta amb flor
export function flowerPlant({ h = 1.4, leaves = 8, flower = true, fruit = false, col = 0x4a9a2a, petal = 0xf06090 } = {}) {
  const g = new THREE.Group(); const parts = {};
  const stemPts = []; for (let i = 0; i <= 8; i++) stemPts.push(V(Math.sin(i * .6) * .03, i / 8 * h, Math.cos(i * .5) * .02));
  parts.tija = tube(stemPts, .028, col, 30); g.add(parts.tija);
  parts.fulles = new THREE.Group(); g.add(parts.fulles); const lm = leafM();
  for (let i = 0; i < leaves; i++) { const y = .25 + i / leaves * (h - .45); const l = new THREE.Mesh(leafGeo(.42 - i * .015, .17, .1), lm); l.position.set(0, y, 0); l.rotation.set(-.5, i * 2.4, 0); l.castShadow = true; parts.fulles.add(l); }
  if (flower) { const f = flowerHead({ petal }); f.position.set(stemPts[8].x, h, stemPts[8].z); g.add(f); parts.flor = f; }
  if (fruit) { const fr = new THREE.Mesh(organic(new THREE.SphereGeometry(.12, 24, 16), .005, 8), pm(0xe8702a, { clearcoat: .6, roughness: .3 })); fr.position.set(.08, h * .7, .05); g.add(fr); parts.fruit = fr; }
  g.userData.parts = parts; return g;
}
export function flowerHead({ petal = 0xf06090, n = 6, s = 1 } = {}) {
  const g = new THREE.Group(); const pmat = pm(petal, { side: THREE.DoubleSide, roughness: .4, sheen: .8, sheenColor: new THREE.Color(0xffffff), bumpMap: null });
  const pg = new THREE.SphereGeometry(.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); pg.scale(.7, .2, 1.6); pg.translate(0, 0, .14);
  for (let i = 0; i < n; i++) { const p = new THREE.Mesh(pg, pmat); p.rotation.y = i / n * Math.PI * 2; p.rotation.x = -.35; p.castShadow = true; g.add(p); }
  const c = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 10), pm(0xf0c020)); c.position.y = .02; g.add(c);
  g.scale.setScalar(s); return g;
}
// flor gran tallada (per estudiar-ne les parts)
export function flowerCut({ s = 1 } = {}) {
  const g = new THREE.Group(); const P = {}; const side = THREE.DoubleSide;
  const add = (k, m) => { m.castShadow = true; (P[k] = P[k] || new THREE.Group()).add(m); return m; };
  // peduncle i receptacle
  const ped = add('peduncle', new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, 1, 16), pm(0x4a9a2a))); ped.position.y = -.5;
  const rec = add('peduncle', new THREE.Mesh(new THREE.SphereGeometry(.14, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), pm(0x5aa83a, { side }))); rec.position.y = .02; rec.scale.y = .6;
  // sèpals
  for (let i = 0; i < 5; i++) { const sg = new THREE.SphereGeometry(.12, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); sg.scale(.6, .15, 1.6); sg.translate(0, 0, .16); const sp = add('sepals', new THREE.Mesh(sg, pm(0x5aa83a, { side }))); sp.rotation.y = i / 5 * Math.PI * 2 + .3; sp.rotation.x = .25; sp.position.y = .02; }
  // pètals (meitat del darrere per veure l'interior)
  const pg = new THREE.SphereGeometry(.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); pg.scale(.75, .22, 1.7); pg.translate(0, 0, .3);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + Math.PI * .95; if (Math.cos(a) > .55) continue; const p = add('petals', new THREE.Mesh(pg, pm(0xf07aa8, { side, roughness: .4, sheen: 1, sheenColor: new THREE.Color(0xffffff), bumpMap: null }))); p.rotation.y = a; p.rotation.x = -.9; p.position.y = .06; }
  // estams
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; if (Math.sin(a) > .4) continue; const fil = add('estams', new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .42, 6), pm(0xf4e8c0))); const r = .12; fil.position.set(Math.cos(a) * r, .26, Math.sin(a) * r); fil.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); const an = new THREE.Mesh(new THREE.CapsuleGeometry(.025, .05, 4, 8), pm(0xf0b020)); an.position.set(Math.cos(a) * (r + .07), .47, Math.sin(a) * (r + .07)); an.castShadow = true; P.antera = P.antera || new THREE.Group(); P.antera.add(an); }
  // pistil tallat: ovari amb òvuls, estil, estigma
  const ov = add('ovari', new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16, Math.PI, Math.PI), pm(0x8ad06a, { side }))); ov.position.y = .12; ov.scale.y = 1.2;
  const ovCut = add('ovari', new THREE.Mesh(new THREE.CircleGeometry(.12, 24), pm(0xc8f0a8, { side }))); ovCut.position.y = .12; ovCut.scale.y = 1.2;
  P.ovuls = new THREE.Group(); for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(.016, 10, 8), pm(0xfff0c0)); o.position.set((i % 2 ? .03 : -.03), .06 + i * .03, .01); P.ovuls.add(o); }
  const est = add('estil', new THREE.Mesh(new THREE.CylinderGeometry(.012, .018, .38, 10), pm(0x9ad07a))); est.position.y = .38;
  const stig = add('estigma', new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 10), pm(0xc8e04a, { roughness: .9, bumpScale: 3 }))); stig.position.y = .58; stig.scale.y = .6;
  for (const k in P) g.add(P[k]);
  g.scale.setScalar(s); g.userData.parts = P; return g;
}
// llavor de mongeta tallada
export function seedCut({ s = 1 } = {}) {
  const g = new THREE.Group(); const P = {};
  const half = new THREE.SphereGeometry(.3, 32, 20, 0, Math.PI); half.scale(1.5, .9, .8);
  P.tegument = new THREE.Mesh(half, pm(0xa05a3a, { side: THREE.DoubleSide, roughness: .35, clearcoat: .6 })); P.tegument.rotation.y = Math.PI;
  const cot = new THREE.Mesh(new THREE.CircleGeometry(.28, 32).scale(1.48, .86, 1), pm(0xf0e2b8, { roughness: .8, bumpScale: 2 })); cot.position.z = .002; P.cotiledons = cot;
  const emb = new THREE.Group(); const rad = new THREE.Mesh(new THREE.CapsuleGeometry(.025, .12, 4, 8), pm(0xe8e0a0)); rad.rotation.z = 1.2; rad.position.set(-.3, -.08, .01); emb.add(rad); const plu = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8).scale(1.6, 1, .6), pm(0xc8e080)); plu.position.set(-.22, .0, .01); emb.add(plu); P.embrio = emb;
  for (const k in P) g.add(P[k]); g.scale.setScalar(s); g.userData.parts = P; return g;
}
// molsa
export function moss({ R = .5, n = 400 } = {}) {
  const g = new THREE.Group(); const m = pm(0x5a8a2a, { roughness: .9, bumpMap: null });
  const base = new THREE.Mesh(organic(new THREE.SphereGeometry(R, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .25, 1), R * .05, 4 / R), m); g.add(base);
  const st = new THREE.InstancedMesh(new THREE.ConeGeometry(.012, .07, 4), pm(0x6aa83a, { roughness: .9, bumpMap: null }), n); const d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * R * .95; const y = Math.sqrt(Math.max(0, 1 - (r / R) ** 2)) * R * .25; d.position.set(Math.cos(a) * r, y + .02, Math.sin(a) * r); d.rotation.set((Math.random() - .5) * .4, 0, (Math.random() - .5) * .4); d.updateMatrix(); st.setMatrixAt(i, d.matrix); }
  g.add(st);
  for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28, r = Math.random() * R * .7; const s = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .14, 4), pm(0xa86a2a, { bumpMap: null })); s.position.set(Math.cos(a) * r, R * .22 + .07, Math.sin(a) * r); g.add(s); const c = new THREE.Mesh(new THREE.CapsuleGeometry(.008, .02, 2, 6), pm(0x8a5a2a, { bumpMap: null })); c.position.set(Math.cos(a) * r, R * .22 + .15, Math.sin(a) * r); c.rotation.z = .5; g.add(c); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// falguera
export function fern({ n = 7, L = .9 } = {}) {
  const g = new THREE.Group(); const lm = leafM(0x4a9a3a);
  for (let f = 0; f < n; f++) { const fr = new THREE.Group(); const a = f / n * Math.PI * 2; const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(V(0, Math.sin(u * 1.6) * L * .6, u * L)); } const rach = tube(pts, .008, 0x5a7a2a, 20); fr.add(rach);
    for (let i = 1; i < 10; i++) { const u = i / 10; const p = new THREE.CatmullRomCurve3(pts).getPoint(u); for (const sd of [-1, 1]) { const l = new THREE.Mesh(leafGeo(.16 * (1 - u * .7), .045, .02), lm); l.position.copy(p); l.rotation.set(-.3, sd * 1.4, 0); fr.add(l); } }
    // sorus al revers
    for (let i = 3; i < 9; i += 2) { const p = new THREE.CatmullRomCurve3(pts).getPoint(i / 10); for (const sd of [-1, 1]) { const so = new THREE.Mesh(new THREE.SphereGeometry(.008, 6, 4), pm(0x8a5a2a, { bumpMap: null })); so.position.copy(p).add(V(sd * .05, -.012, 0)); fr.add(so); } }
    fr.rotation.y = a; fr.rotation.x = -.15; g.add(fr); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// pi (gimnosperma)
export function pine({ h = 1.8 } = {}) {
  const g = new THREE.Group(); const bark = pm(0x6a4a2a, { roughness: .9, bumpScale: 3 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.04, .08, h, 12), bark); tr.position.y = h / 2; tr.castShadow = true; g.add(tr);
  const nm = pm(0x2a5a2a, { roughness: .8, flatShading: true, bumpMap: null });
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(organic(new THREE.ConeGeometry(.55 - i * .1, .6, 10, 3), .03, 6), nm); c.position.y = h * .4 + i * .32; c.castShadow = true; g.add(c); }
  const cone = pineCone(.06); cone.position.set(.25, h * .55, .2); g.add(cone); g.userData.cone = cone;
  return g;
}
export function pineCone(s = .1) { const g = new THREE.Group(); const m = pm(0x8a5a2a, { roughness: .8 }); for (let i = 0; i < 30; i++) { const y = (i / 30 - .5) * s * 2.4, r = s * Math.sin((i / 30) * Math.PI) * .9 + s * .1; const sc = new THREE.Mesh(new THREE.ConeGeometry(s * .22, s * .4, 4), m); const a = i * 2.4; sc.position.set(Math.cos(a) * r, y, Math.sin(a) * r); sc.lookAt(V(Math.cos(a) * r * 3, y - s * .5, Math.sin(a) * r * 3)); sc.rotateX(Math.PI / 2); g.add(sc); } return g; }
// arbre amb flors (angiosperma)
export function bloomTree({ h = 1.6, petal = 0xf8c8d8 } = {}) {
  const g = new THREE.Group(); const bark = pm(0x5a3a22, { roughness: .9, bumpScale: 3 });
  const tr = tube([V(0, 0, 0), V(.03, h * .4, 0), V(-.02, h * .7, .02)], .06, 0x5a3a22, 20); g.add(tr);
  const cm = pm(0x4a8a2a, { roughness: .85, bumpMap: null });
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(organic(new THREE.IcosahedronGeometry(.32, 2), .06, 4), cm); c.position.set(Math.cos(i) * .3, h * .75 + Math.sin(i * 2) * .15, Math.sin(i) * .3); c.castShadow = true; g.add(c); }
  for (let i = 0; i < 26; i++) { const f = flowerHead({ petal, s: .35 }); const a = Math.random() * 6.28, b = Math.random() * 1.2; f.position.set(Math.cos(a) * .6 * Math.cos(b), h * .75 + Math.sin(b) * .45, Math.sin(a) * .6 * Math.cos(b)); f.lookAt(f.position.clone().multiplyScalar(2)); f.rotateX(Math.PI / 2); g.add(f); }
  return g;
}
export { leafM };
