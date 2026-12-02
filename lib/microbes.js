// Models procedimentals de microorganismes (T5)
import * as THREE from 'three';
import { organic, grain } from './bio3d.js';

const mat = (col, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: col, roughness: .38, clearcoat: .6, clearcoatRoughness: .3, sheen: .4, sheenColor: new THREE.Color(0xffffff), bumpMap: grain, bumpScale: .4 }, o));
const flag = (len, col, seed = 0) => { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector3(u * len, Math.sin(u * 9 + seed) * .06 * u, Math.cos(u * 9 + seed) * .04 * u)); } return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .012, 5), mat(col, { roughness: .5, clearcoat: 0 })); };

// bacil: càpsula amb flagels opcionals
export function bacil({ L = .7, r = .16, col = 0xd99a5a, flags = 3, s = 1 } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(organic(new THREE.CapsuleGeometry(r, L, 10, 24), .015, 5, s), mat(col)); body.rotation.z = Math.PI / 2; body.castShadow = true; g.add(body);
  const fl = []; for (let k = 0; k < flags; k++) { const f = flag(.6 + k * .1, col, k * 2); f.position.x = -(L / 2 + r * .8); f.rotation.set(k * 2.1, Math.PI, (k - 1) * .35); g.add(f); fl.push(f); }
  g.userData.flags = fl; g.userData.dy = .45; return g;
}
// cocs: diplococ, estreptococ (cadena), estafilococ (raïm)
export function cocs(kind = 'estafilo', { col = 0x8a6ad0, r = .13 } = {}) {
  const g = new THREE.Group(), geo = organic(new THREE.IcosahedronGeometry(r, 4), .01, 7), m = mat(col);
  let P = [];
  if (kind === 'diplo') P = [[-r * .95, 0, 0], [r * .95, 0, 0]];
  else if (kind === 'estrepto') for (let i = 0; i < 6; i++) P.push([(i - 2.5) * r * 1.9, Math.sin(i * 1.2) * r * .5, Math.cos(i * .9) * r * .4]);
  else { const n = 9; for (let i = 0; i < n; i++) { const a = i * 2.4, rr = r * 1.6 * Math.sqrt(i / n); P.push([Math.cos(a) * rr, (i % 3 - 1) * r * .7, Math.sin(a) * rr]); } }
  for (const p of P) { const s = new THREE.Mesh(geo, m); s.position.set(...p); s.castShadow = true; g.add(s); }
  g.userData.dy = .4; return g;
}
// espiril: tub helicoidal
export function espiril({ L = 1.1, turns = 3, A = .12, r = .055, col = 0xd4c24a } = {}) {
  const pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80; pts.push(new THREE.Vector3((u - .5) * L, Math.sin(u * turns * Math.PI * 2) * A, Math.cos(u * turns * Math.PI * 2) * A)); }
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, r, 12), mat(col)); m.castShadow = true; g.add(m);
  for (const sx of [-1, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat(col)); cap.position.copy(pts[sx < 0 ? 0 : 80]); g.add(cap); }
  const f = flag(.4, col); f.position.copy(pts[80]); g.add(f);
  g.userData.dy = .4; return g;
}
// virus icosaèdric amb espícules
export function virus({ r = .22, col = 0xe05a8a } = {}) {
  const g = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(col, { flatShading: true, roughness: .3 })); cap.castShadow = true; g.add(cap);
  const sp = new THREE.CylinderGeometry(.008, .008, r * .6, 5).translate(0, r * .3, 0), knob = new THREE.SphereGeometry(.025, 8, 6), sm = mat(0xf0d0e0);
  const ico = new THREE.IcosahedronGeometry(r, 0).attributes.position, seen = new Set();
  for (let i = 0; i < ico.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(ico, i); const key = v.toArray().map(x => x.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key);
    const s = new THREE.Mesh(sp, sm); s.position.copy(v); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()); g.add(s);
    const k = new THREE.Mesh(knob, sm); k.position.copy(v.clone().multiplyScalar(1 + .6)); g.add(k); }
  g.userData.dy = .45; return g;
}
// glòbul blanc (macròfag)
export function leucocit({ r = .55, col = 0xe8eef6 } = {}) {
  const g = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(r, 5); geo.deleteAttribute('uv');
  const b = new THREE.Mesh(organic(geo, .09, 2.2, 3), mat(col, { transparent: true, opacity: .85, roughness: .5 })); b.castShadow = true; g.add(b);
  const nu = new THREE.Mesh(organic(new THREE.IcosahedronGeometry(r * .4, 3), .05, 3), mat(0x7a5aa8)); g.add(nu);
  g.userData.body = b; g.userData.dy = .8; return g;
}
// cèl·lula de llevat (amb gemma opcional)
export function llevat({ r = .22, bud = true } = {}) {
  const g = new THREE.Group(), m = mat(0xe8d6a8, { transparent: true, opacity: .9 });
  const a = new THREE.Mesh(organic(new THREE.SphereGeometry(r, 28, 20).scale(1, 1.2, 1), .01, 5), m); a.castShadow = true; g.add(a);
  const n = new THREE.Mesh(new THREE.SphereGeometry(r * .3, 14, 10), mat(0x9a7a4a)); g.add(n);
  if (bud) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * .5, 20, 14), m); b.position.set(r * .7, r * .95, 0); g.add(b); }
  g.userData.dy = .45; return g;
}
// bolet tallat per la meitat
export function bolet({ s = 1, cut = true } = {}) {
  const g = new THREE.Group(), side = THREE.DoubleSide;
  const capM = mat(0xb06a3a, { roughness: .6 }), fleshM = mat(0xf2e6d0, { roughness: .8, clearcoat: 0 }), gillM = mat(0xd8b89a, { roughness: .8 }), stM = mat(0xeee0c8, { roughness: .75 });
  const phi = cut ? Math.PI : Math.PI * 2, ph0 = cut ? 0 : 0;
  const capProf = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; capProf.push(new THREE.Vector2(Math.sin(a) * .9, .25 + Math.cos(a) * .55)); }
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capProf, 48, ph0, phi), capM); cap.material.side = side; cap.position.y = 1.0; cap.castShadow = true; g.add(cap);
  // làmines
  const gills = new THREE.Group(); gills.position.y = 1.25; g.add(gills);
  const nG = cut ? 24 : 48; for (let k = 0; k < nG; k++) { const a = ph0 + (k + .5) / nG * phi; const p = new THREE.Mesh(new THREE.BoxGeometry(.66, .2, .012), gillM); p.position.set(Math.sin(a) * .52, -.08, Math.cos(a) * .52); p.rotation.y = a + Math.PI / 2; gills.add(p); }
  // peu
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, 1.2, 32, 1, false, ph0, phi), stM); stem.material.side = side; stem.position.y = .6; stem.castShadow = true; g.add(stem);
  if (cut) { // cara de tall
    const sh = new THREE.Shape(); sh.moveTo(-.16, 1.2); sh.lineTo(-.6, 1.25); sh.quadraticCurveTo(-.85, 1.3, -.9, 1.25); sh.quadraticCurveTo(-.7, 1.75, 0, 1.8); sh.quadraticCurveTo(.7, 1.75, .9, 1.25); sh.quadraticCurveTo(.85, 1.3, .6, 1.25); sh.lineTo(.16, 1.2); sh.lineTo(.22, 0); sh.lineTo(-.22, 0); sh.closePath();
    const face = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), fleshM); face.rotation.y = Math.PI / 2; g.add(face);
  }
  g.scale.setScalar(s); g.userData.parts = { cap, gills, stem }; return g;
}
// miceli: xarxa de fils sota terra
export function miceli({ n = 40, R = 1.6, col = 0xf4efe4 } = {}) {
  const g = new THREE.Group(), m = mat(col, { roughness: .8, clearcoat: 0, bumpMap: null });
  for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, pts = [new THREE.Vector3(0, 0, 0)]; let p = new THREE.Vector3(); for (let i = 0; i < 5; i++) { p = p.clone().add(new THREE.Vector3(Math.cos(a + (Math.random() - .5)) * R / 5, -Math.random() * .08, Math.sin(a + (Math.random() - .5)) * R / 5)); pts.push(p); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .008, 4), m)); }
  return g;
}
// floridura (hifes amb esporangis) sobre una superfície
export function floridura({ n = 60, R = .5, col = 0x4a6a3a } = {}) {
  const g = new THREE.Group(), hm = mat(0xe8eee0, { roughness: .9, clearcoat: 0, bumpMap: null }), sm = mat(col, { roughness: .7 });
  for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * R, h = .05 + Math.random() * .12;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, h, 4), hm); st.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r); g.add(st);
    const sp = new THREE.Mesh(new THREE.SphereGeometry(.014, 8, 6), sm); sp.position.set(Math.cos(a) * r, h, Math.sin(a) * r); g.add(sp); }
  return g;
}
export { mat as microMat };
