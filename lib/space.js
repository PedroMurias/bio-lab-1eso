// Models procedimentals per a l'espai (T1): planetes, Sol, estrelles, òrbites
import * as THREE from 'three';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
import { glowTex } from './bio3d.js';

const SN = new SimplexNoise();
const fbm = (x, y, z, o = 5) => { let a = 1, f = 1, s = 0; for (let i = 0; i < o; i++) { s += a * SN.noise3d(x * f, y * f, z * f); a *= .5; f *= 2; } return s; };
// textura equirectangular a partir d'una funció de color sobre l'esfera
function sphereTex(w, h, fn) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h);
  for (let j = 0; j < h; j++) { const lat = (j / h - .5) * Math.PI; for (let i = 0; i < w; i++) { const lon = i / w * Math.PI * 2; const x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon); const c = fn(x, y, z, lat, lon); const k = (j * w + i) * 4; im.data[k] = c[0]; im.data[k + 1] = c[1]; im.data[k + 2] = c[2]; im.data[k + 3] = 255; } }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, k)));
const cache = {};
const TEX = {
  terra: () => sphereTex(512, 256, (x, y, z, lat) => { const n = fbm(x * 1.1 + 3, y * 1.1, z * 1.1, 4) + .5 * SN.noise3d(x * .6, y * .6 + 9, z * .6) - .05, ice = Math.abs(lat) > 1.25 + n * .1; if (ice) return [235, 240, 245]; if (n > .08) { const d = fbm(x * 4, y * 4, z * 4); return Math.abs(lat) < .4 && d > .1 ? [190, 160, 100] : mix([60, 120, 50], [120, 110, 70], d + .3); } return mix([20, 50, 120], [40, 90, 160], n + .6); }),
  mercuri: () => sphereTex(256, 128, (x, y, z) => { const n = fbm(x * 3, y * 3, z * 3); return mix([90, 85, 80], [170, 160, 150], n + .5); }),
  venus: () => sphereTex(256, 128, (x, y, z) => { const n = fbm(x * 2 + y * 3, y * 6, z * 2); return mix([200, 150, 80], [240, 210, 150], n + .5); }),
  mart: () => sphereTex(256, 128, (x, y, z, lat) => { if (Math.abs(lat) > 1.35) return [230, 220, 210]; const n = fbm(x * 2.5, y * 2.5, z * 2.5); return mix([120, 50, 25], [210, 110, 60], n + .5); }),
  jupiter: () => sphereTex(512, 256, (x, y, z, lat) => { const b = Math.sin(lat * 14 + fbm(x * 2, y * 8, z * 2) * 1.5); let c = mix([170, 120, 80], [235, 220, 195], b * .5 + .5); const sx = x - .55, sy = y + .35; if (sx * sx * 3 + sy * sy * 12 < .03 && z > 0) c = [190, 80, 50]; return c; }),
  saturn: () => sphereTex(256, 128, (x, y, z, lat) => { const b = Math.sin(lat * 10 + fbm(x, y * 6, z) * .8); return mix([190, 160, 110], [235, 215, 170], b * .5 + .5); }),
  ura: () => sphereTex(128, 64, (x, y, z, lat) => mix([150, 210, 220], [180, 230, 235], Math.sin(lat * 6) * .3 + .5)),
  neptu: () => sphereTex(128, 64, (x, y, z, lat) => mix([40, 80, 190], [80, 130, 220], Math.sin(lat * 8 + fbm(x, y * 4, z)) * .5 + .5)),
  lluna: () => sphereTex(512, 256, (x, y, z) => { const n = fbm(x * 2, y * 2, z * 2), m = fbm(x * 6, y * 6, z * 6); let c = mix([95, 95, 95], [190, 188, 182], n * .8 + .6); if (n < -.25) c = mix(c, [70, 70, 75], .6); const cr = Math.abs(fbm(x * 10, y * 10, z * 10)); if (cr < .04) c = mix(c, [220, 220, 215], .5); return mix(c, [150, 150, 150], m * .2); }),
  sol: () => sphereTex(256, 128, (x, y, z) => { const n = fbm(x * 5, y * 5, z * 5); return mix([255, 140, 20], [255, 230, 120], n + .5); }),
  pluto: () => sphereTex(128, 64, (x, y, z) => mix([150, 120, 100], [230, 210, 190], fbm(x * 3, y * 3, z * 3) + .5)),
};
export const PLANETS = {
  mercuri: { n: 'Mercuri', r: .12, a: 2.0, T: .24, col: '#a8a098', tipus: 'rocós', d: "El més petit i el més proper al Sol. No té atmosfera: de dia 430 °C i de nit −180 °C." },
  venus: { n: 'Venus', r: .2, a: 2.7, T: .62, col: '#e8c080', tipus: 'rocós', d: "El més calent (460 °C): la seva atmosfera de CO₂ atrapa la calor. Gira al revés." },
  terra: { n: 'La Terra', r: .21, a: 3.5, T: 1, col: '#4a8ad0', tipus: 'rocós', d: "L'únic planeta conegut amb vida i aigua líquida a la superfície. Té un satèl·lit: la Lluna." },
  mart: { n: 'Mart', r: .15, a: 4.3, T: 1.88, col: '#d06a3a', tipus: 'rocós', d: "El planeta vermell: el seu sòl té òxid de ferro. Té els volcans més alts del sistema solar." },
  jupiter: { n: 'Júpiter', r: .62, a: 6.0, T: 11.9, col: '#d8b890', tipus: 'gasós', d: "El més gran: hi cabrien 1.300 Terres. La Gran Taca Vermella és una tempesta més gran que la Terra." },
  saturn: { n: 'Saturn', r: .52, a: 7.8, T: 29.5, col: '#e0c890', tipus: 'gasós', d: "Famós pels seus anells de gel i roca. És tan poc dens que suraria en l'aigua." },
  ura: { n: 'Urà', r: .34, a: 9.3, T: 84, col: '#9ad8e0', tipus: 'gasós', d: "Gira ajagut, amb l'eix gairebé horitzontal. És un gegant de gel." },
  neptu: { n: 'Neptú', r: .33, a: 10.7, T: 165, col: '#4a7ad8', tipus: 'gasós', d: "El més llunyà. Té els vents més forts del sistema solar (2.000 km/h)." },
};
const TLD = new THREE.TextureLoader(); const real = (f, srgb = true) => { const key = 'real_' + f; if (cache[key]) return cache[key]; const t = TLD.load('../../assets/tex/' + f); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return cache[key] = t; };
export function planet(k, { r, seg = 64 } = {}) {
  const P = PLANETS[k] || {}; r = r ?? P.r ?? .3;
  const tex = k === 'terra' ? real('earth_day.jpg') : (cache[k] || (cache[k] = TEX[k] ? TEX[k]() : null));
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2), new THREE.MeshStandardMaterial(k === 'terra' ? { map: tex, normalMap: real('earth_normal.jpg', false), normalScale: new THREE.Vector2(.6, .6), roughness: .7, metalness: 0 } : { map: tex, roughness: .85, metalness: 0 }));
  m.castShadow = true; m.receiveShadow = true; g.add(m); g.userData.body = m;
  if (k === 'terra') { const atm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.04, seg, seg / 2), new THREE.MeshPhysicalMaterial({ color: 0x8ac8ff, transparent: true, opacity: .18, roughness: 1, depthWrite: false, side: THREE.BackSide })); g.add(atm);
    const cl = real('earth_clouds.png', false); const clouds = new THREE.Mesh(new THREE.SphereGeometry(r * 1.015, seg, seg / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, alphaMap: cl, transparent: true, opacity: .9, depthWrite: false })); g.add(clouds); g.userData.clouds = clouds; }
  if (k === 'saturn') { const ringT = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 4; const c = cv.getContext('2d'); for (let i = 0; i < 256; i++) { const a = (Math.sin(i * .3) * .3 + .6) * (i < 30 || (i > 150 && i < 162) ? .1 : 1); c.fillStyle = `rgba(${200 + Math.sin(i * .1) * 30},${180 + Math.sin(i * .13) * 25},${140},${a})`; c.fillRect(i, 0, 1, 4); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const rg = new THREE.RingGeometry(r * 1.3, r * 2.3, 96, 1); const uv = rg.attributes.uv, pos = rg.attributes.position; for (let i = 0; i < uv.count; i++) { const d = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (d - r * 1.3) / (r * 1.0), .5); }
    const ring = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: ringT, transparent: true, side: THREE.DoubleSide, roughness: .9, depthWrite: false })); ring.rotation.x = -Math.PI / 2 + .45; ring.receiveShadow = true; g.add(ring); }
  if (k === 'ura') m.rotation.z = 1.7;
  g.userData.dy = r + .25; return g;
}
export function sun(r = 1) {
  const g = new THREE.Group(); const tex = cache.sol || (cache.sol = TEX.sol());
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 32), new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff })); g.add(s); g.userData.body = s;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(r * 5); g.add(glow);
  const light = new THREE.PointLight(0xfff2dd, 30, 0, 1.2); g.add(light); g.userData.light = light;
  g.userData.dy = r + .3; return g;
}
export function moon(r = .1) { const g = new THREE.Group(); const tex = real('moon.jpg'); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), new THREE.MeshStandardMaterial({ map: tex, roughness: .95 })); m.castShadow = m.receiveShadow = true; g.add(m); g.userData.body = m; g.userData.dy = r + .2; return g; }
export function starfield(n = 2500, R = 80) {
  const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.28, s = Math.sqrt(1 - u * u); p.set([s * Math.cos(a) * R, u * R, s * Math.sin(a) * R], i * 3); const t = Math.random(); const col = new THREE.Color().setHSL(t < .2 ? .6 : t < .3 ? .08 : 0, t < .3 ? .5 : 0, .6 + Math.random() * .4); c.set([col.r, col.g, col.b], i * 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: .9, depthWrite: false }));
}
export function orbit(a, col = 0x6a9ab0, op = .35) { const pts = []; for (let i = 0; i <= 160; i++) { const t = i / 160 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * a, 0, Math.sin(t) * a)); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); return l; }
export { sphereTex, fbm };
