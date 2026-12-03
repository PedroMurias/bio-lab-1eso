// Bio·Lab · peces 3D compartides per totes les sales (vegeu docs/REGLES.md)
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { stage } from './stage.js';

export const V = (...a) => new THREE.Vector3(...a);

/* escena realista: foto de fons desenfocada, llum HDR, ombres i ombres de contacte */
export function scene3d(canvas, { img, root = '../../', bloom = .2, fov = 40, exposure = .9, shiftY = .12, ao = true } = {}) {
  const ST = stage(canvas, { bg: 0x0b1517, bloom, fov });
  const { renderer, scene, camera, composer } = ST;
  ST.S.shiftX = 0; ST.S.shiftY = shiftY; ST.layout();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMappingExposure = exposure; scene.environmentIntensity = .5;
  if (ao && new URLSearchParams(location.search).get('fx') !== '0') {
    const gtao = new GTAOPass(scene, camera, innerWidth, innerHeight);
    gtao.updateGtaoMaterial({ radius: .25, distanceExponent: 1.2, thickness: .4, distanceFallOff: .6, scale: 1.1, samples: 16 });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 16 });
    composer.insertPass(gtao, 1);
    const r0 = gtao.render.bind(gtao);
    gtao.render = (...a) => { const bg = scene.background, hid = []; scene.background = null; scene.traverse(o => { if (o.visible && (o.isSprite || o.isLine || o.isPoints || o.isInstancedMesh || (o.material && o.material.transparent))) { o.visible = false; hid.push(o); } }); r0(...a); scene.background = bg; hid.forEach(o => o.visible = true); };
    ST.layout();
    new RGBELoader().load(root + 'assets/hdr/venice_sunset_1k.hdr', t => { if (scene.userData.pano) return; t.mapping = THREE.EquirectangularReflectionMapping; scene.environment = t; });
  }
  if (img) { const im = new Image(); im.src = img; im.onload = () => {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * im.height / im.width);
    const g = cv.getContext('2d'); g.filter = 'blur(12px) brightness(.38) saturate(.8)'; g.drawImage(im, -20, -20, cv.width + 40, cv.height + 40);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
    const ia = im.width / im.height, fit = () => { const a = innerWidth / innerHeight; if (a > ia) { t.repeat.set(1, ia / a); t.offset.set(0, (1 - ia / a) / 2); } else { t.repeat.set(a / ia, 1); t.offset.set((1 - a / ia) / 2, 0); } };
    fit(); addEventListener('resize', fit); }; }
  const hemi = new THREE.HemisphereLight(0xe6f4ff, 0x2a2420, .7); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff0dc, 2.0); key.position.set(3, 8, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); key.shadow.bias = -0.0004; key.shadow.radius = 4; scene.add(key); scene.add(key.target);
  const rim = new THREE.DirectionalLight(0x8fd8ff, 1.0); rim.position.set(-6, 4, -6); scene.add(rim);
  ST.controls.enablePan = false; ST.controls.maxDistance = 60; ST.controls.minDistance = 1;
  return Object.assign(ST, { hemi, key, rim });
}

/* registre de materials i peces tocables */
export function kit(scene) {
  const W = new THREE.Group(); scene.add(W); const mats = {}, parts = {};
  const M = (part, o) => { const m = new THREE.MeshPhysicalMaterial(Object.assign({ roughness: .45 }, o)); if (part) (mats[part] = mats[part] || []).push(m); return m; };
  const mesh = (part, geo, o, parent = W) => { const m = new THREE.Mesh(geo, o.isMaterial ? o : M(part, o)); m.castShadow = true; m.receiveShadow = true; m.userData.part = part; if (part) (parts[part] = parts[part] || []).push(m); parent.add(m); return m; };
  return { W, mats, parts, M, mesh };
}

export const grain = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), im = g.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = 150 + Math.random() * 70; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
const nz = (x, y, z, s) => (Math.sin(x + s * 1.3) * Math.sin(y * 1.13 + s * 2.1) * Math.sin(z * .97 + s * .7) + .5 * Math.sin(x * 2.1 + y * 1.7 + s) * Math.sin(z * 2.3 - y * .9 + s * 1.9)) / 1.5;
export function organic(geo, amp = 0, f = 1, seed = 1) { geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); geo = mergeVertices(geo); geo.computeVertexNormals(); const p = geo.attributes.position, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = amp * nz(x * f, y * f, z * f, seed); p.setXYZ(i, x + n.getX(i) * k, y + n.getY(i) * k, z + n.getZ(i) * k); } geo.computeVertexNormals(); return geo; }

export const leafTex = (() => {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#3d8f2f'); gr.addColorStop(.5, '#56b043'); gr.addColorStop(1, '#3d8f2f'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = 'rgba(210,240,160,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.stroke();
  g.lineWidth = 1.4; g.strokeStyle = 'rgba(200,235,150,.55)';
  for (let x = 20; x < 240; x += 22) { g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 18, 40, x + 34, 8); g.stroke(); g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 18, 88, x + 34, 120); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
export function leafGeo(L = .7, Wd = .26, curl = .12) {
  const g = new THREE.PlaneGeometry(1, 1, 24, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + .5, v = p.getY(i) * 2, w = Math.pow(Math.sin(Math.PI * Math.min(.999, u * .96 + .02)), .75) * Wd;
    p.setXYZ(i, u * L, v * w, -curl * u * u * L + .06 * v * v * w * 4);
  }
  g.computeVertexNormals(); return g;
}

export const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(.3, 'rgba(255,200,90,.5)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();

export const ATOM = { C: [0x2b2b2b, .085], O: [0xe0352b, .08], H: [0xf4f4f4, .05], N: [0x3a62d8, .082] };
const atomMat = {}; for (const k in ATOM) atomMat[k] = new THREE.MeshPhysicalMaterial({ color: ATOM[k][0], roughness: .25, clearcoat: 1 });
const bondMat = new THREE.MeshPhysicalMaterial({ color: 0xd9dde0, roughness: .3 });
export function molecule(kind, s = 1) {
  const g = new THREE.Group(), at = (e, x, y, z = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(ATOM[e][1], 20, 14), atomMat[e]); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m.position; };
  const bond = (a, b) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, d.length(), 8), bondMat); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); };
  if (kind === 'co2') { const c = at('C', 0, 0), o1 = at('O', -.17, 0), o2 = at('O', .17, 0); bond(c, o1); bond(c, o2); }
  if (kind === 'o2') { const o1 = at('O', -.075, 0), o2 = at('O', .075, 0); bond(o1, o2); }
  if (kind === 'h2o') { const o = at('O', 0, 0), h1 = at('H', -.1, -.08), h2 = at('H', .1, -.08); bond(o, h1); bond(o, h2); }
  if (kind === 'glu') { const ps = []; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ps.push(at(k ? 'C' : 'O', Math.cos(a) * .15, Math.sin(a) * .15)); } for (let k = 0; k < 6; k++) bond(ps[k], ps[(k + 1) % 6]); for (let k = 1; k < 6; k += 2) { const p = ps[k].clone().multiplyScalar(1.7); bond(ps[k], at('O', p.x, p.y)); } }
  if (kind === 'llum') { const m = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })); g.add(m); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(.9); g.add(sp); }
  g.scale.setScalar(s); g.userData.kind = kind; return g;
}

/* animació i càmera */
export function animator(camera, controls) {
  const tw = [];
  const tween = (ms, fn, e = k => 1 - Math.pow(1 - k, 3)) => new Promise(res => tw.push({ t0: performance.now(), ms, fn, e, res }));
  const camTo = (target, dist, ms = 1000, dir) => { const t0 = controls.target.clone(), p0 = camera.position.clone(); const d = (dir || camera.position.clone().sub(controls.target)).clone().normalize(); const p1 = target.clone().addScaledVector(d, dist); return tween(ms, k => { controls.target.lerpVectors(t0, target, k); camera.position.lerpVectors(p0, p1, k); }); };
  const run = () => { const now = performance.now(); for (const w of [...tw]) { const k = Math.min(1, (now - w.t0) / w.ms); w.fn(w.e(k)); if (k >= 1) { tw.splice(tw.indexOf(w), 1); w.res(); } } };
  return { tween, camTo, run, wait: ms => new Promise(r => setTimeout(r, ms)) };
}
export const back = k => { const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export function placeEl(el, p, camera) { const v = p.clone().project(camera); if (v.z > 1 || Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2) { el.style.visibility = 'hidden'; return; } el.style.visibility = 'visible'; el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; }

/* éssers vius i objectes (models fets per codi) */
export function organism(kind, mesh, grain) {
  const g = new THREE.Group(); g.userData.kind = kind;
  const P = (geo, o) => mesh(kind, geo, o, g);
  if (kind === 'bacteri' || kind === 'iogurt') {
    const b = P(organic(new THREE.CapsuleGeometry(.1, .28, 10, 24).rotateZ(Math.PI / 2), .008, 9, 2), { color: kind === 'bacteri' ? 0x7fb8e8 : 0xb9d6f0, roughness: .3, clearcoat: 1 }); b.position.y = .12;
    const fl = []; for (let i = 0; i <= 40; i++) { const u = i / 40; fl.push(V(-.24 - u * .35, .12 + .04 * Math.sin(u * 18), .04 * Math.cos(u * 18))); }
    P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fl), 60, .012, 5), { color: 0xe0c48e });
    g.scale.setScalar(1.4);
  } else if (kind === 'ciano') {
    for (let k = 0; k < 8; k++) { const s = P(new THREE.SphereGeometry(.07, 20, 14), { color: 0x3fa46a, roughness: .35, clearcoat: .8 }); s.position.set(-.3 + k * .085, .12 + Math.sin(k) * .03, Math.cos(k * 1.3) * .03); }
    g.scale.setScalar(1.3);
  } else if (kind === 'ameba') {
    P(organic(new THREE.IcosahedronGeometry(.18, 6), .07, 7, 4).scale(1.5, .45, 1.2), { color: 0xa9c8d8, transparent: true, opacity: .75, roughness: .2, clearcoat: 1 }).position.y = .08;
    P(new THREE.SphereGeometry(.05, 16, 12), { color: 0x6a5a9a }).position.set(.03, .09, 0);
    g.scale.setScalar(1.3);
  } else if (kind === 'alga') {
    for (let k = 0; k < 7; k++) { const s = P(new THREE.CylinderGeometry(.05, .05, .1, 16).rotateZ(Math.PI / 2), { color: 0x45b03a, transparent: true, opacity: .9, roughness: .3, clearcoat: .8 }); s.position.set(-.3 + k * .1, .08 + Math.sin(k * .8) * .05, 0); }
    g.scale.setScalar(1.4);
  } else if (kind === 'bolet') {
    P(new THREE.CylinderGeometry(.05, .07, .26, 20), { color: 0xf0d6b0, roughness: .6 }).position.y = .13;
    const cap = P(organic(new THREE.SphereGeometry(.19, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), .01, 10, 3).scale(1, .55, 1), { color: 0xd8692a, roughness: .45, clearcoat: .5 }); cap.position.y = .25;
    const gills = P(new THREE.CylinderGeometry(.185, .06, .03, 40, 1, true), { color: 0xf3c89a, side: THREE.DoubleSide, roughness: .7 }); gills.position.y = .245;
    g.scale.setScalar(1.3);
  } else if (kind === 'llevat') {
    for (let k = 0; k < 6; k++) { const r = .06 + (k % 3) * .015, s = P(new THREE.SphereGeometry(r, 20, 14), { color: 0xf0e0b8, roughness: .5, clearcoat: .5 }); s.position.set(Math.cos(k * 1.1) * .1, .08 + (k % 2) * .06, Math.sin(k * 1.1) * .08); }
    g.scale.setScalar(1.4);
  } else if (kind === 'alzina') {
    P(new THREE.CylinderGeometry(.03, .05, .3, 12), { color: 0x5a3e28, roughness: .9, bumpMap: grain, bumpScale: 2 }).position.y = .15;
    for (let k = 0; k < 9; k++) { const s = P(organic(new THREE.IcosahedronGeometry(.11, 3), .02, 15, k), { color: 0x2e6b2a, roughness: .7, sheen: .5 }); const a = k * 2.3; s.position.set(Math.cos(a) * .12 * (k % 3 ? 1 : .2), .38 + (k % 3) * .06, Math.sin(a) * .1); }
    g.scale.setScalar(1.25);
  } else if (kind === 'falguera') {
    for (let k = 0; k < 7; k++) { const fr = new THREE.Group(); fr.rotation.y = k * .9; g.add(fr); const pts = []; for (let i = 0; i <= 10; i++) pts.push(V(i * .035, .04 + Math.sin(i / 10 * 2.2) * .22, 0)); P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .006, 4), { color: 0x3f7f2a }).removeFromParent(); const tb = mesh('falguera', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .006, 4), { color: 0x3f7f2a }, fr);
      for (let i = 1; i < 10; i++) for (const s of [-1, 1]) { const l = mesh('falguera', new THREE.SphereGeometry(.03, 10, 6).scale(.5, .15, 1.2), { color: 0x4fa03a, roughness: .5 }, fr); const p = pts[i]; l.position.set(p.x, p.y, s * .035 * (1 - i / 12)); } }
    g.scale.setScalar(1.4);
  } else if (kind === 'marieta') {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#d4231d'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#111';
    for (const [x, y, r] of [[40, 40, 14], [90, 30, 12], [150, 45, 13], [210, 35, 12], [70, 85, 12], [180, 90, 13], [128, 20, 10]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    P(new THREE.SphereGeometry(.17, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .75, 1.15), { map: t, roughness: .2, clearcoat: 1 }).position.y = .05;
    P(new THREE.SphereGeometry(.08, 20, 14).scale(1.1, .8, 1), { color: 0x111111, roughness: .3 }).position.set(0, .07, .18);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const l = P(new THREE.CylinderGeometry(.008, .008, .14, 6), { color: 0x111 }); l.position.set(s * .16, .03, -.08 + k * .08); l.rotation.z = s * 1.0; }
    g.scale.setScalar(1.2);
  } else if (kind === 'cargol') {
    const pts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 6, r = .14 * (1 - i / 140); pts.push(V(Math.cos(a) * r * .9, .2 + Math.sin(a) * r, -i / 120 * .1)); }
    P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, .055, 12).scale(1, 1, 1), { color: 0xb07a3e, roughness: .3, clearcoat: .8, bumpMap: grain, bumpScale: .5 });
    const body = P(new THREE.CapsuleGeometry(.05, .36, 8, 16).rotateZ(Math.PI / 2), { color: 0xa89a80, roughness: .35, clearcoat: .9 }); body.position.set(.05, .05, -.05);
    for (const s of [-1, 1]) { const t = P(new THREE.CylinderGeometry(.008, .01, .12, 6), { color: 0x8a7c62 }); t.position.set(.27, .12, -.05 + s * .025); t.rotation.z = -.6; }
    g.scale.setScalar(1.2);
  } else if (kind === 'virus' || kind === 'virus2') {
    P(new THREE.IcosahedronGeometry(.14, 0), { color: kind === 'virus' ? 0xc06080 : 0x8a7ad8, roughness: .3, clearcoat: 1, flatShading: true }).position.y = .2;
    const ic = new THREE.IcosahedronGeometry(.14, 0), p = ic.attributes.position, seen = new Set();
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), key = v.toArray().map(x => x.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key); const d = v.clone().normalize(); const sp = P(new THREE.CylinderGeometry(.008, .008, .1, 6), { color: 0xeeeeee }); sp.position.copy(d.clone().multiplyScalar(.18)).add(V(0, .2, 0)); sp.quaternion.setFromUnitVectors(V(0, 1, 0), d); const k = P(new THREE.SphereGeometry(.018, 10, 8), { color: 0xffe08a }); k.position.copy(d.clone().multiplyScalar(.23)).add(V(0, .2, 0)); }
    g.scale.setScalar(1.3);
  }
  else if (kind === 'sal' || kind === 'quars') { // cristalls
    const q = kind === 'quars';
    for (let k = 0; k < 7; k++) { const sz = .06 + (k % 3) * .03, m = P(q ? new THREE.CylinderGeometry(sz * .6, sz * .6, sz * 3, 6) : new THREE.BoxGeometry(sz, sz, sz), { color: q ? 0xe8d8f0 : 0xf4f8fa, transparent: true, opacity: .75, roughness: .05, clearcoat: 1, ior: 1.5 }); m.position.set(Math.cos(k * 2.1) * .08, (q ? sz * 1.5 : sz / 2) + (k % 2) * .03, Math.sin(k * 2.1) * .07); m.rotation.set(q ? (k - 3) * .15 : k, k * .7, q ? (k - 3) * .12 : k * .3); }
    g.scale.setScalar(1.4);
  } else if (kind === 'llavor' || kind === 'gla') {
    const s = P(organic(new THREE.SphereGeometry(.09, 32, 16).scale(kind === 'gla' ? 1 : 1.35, kind === 'gla' ? 1.35 : .8, 1), .004, 15, 3), { color: kind === 'gla' ? 0x9a6a30 : 0x8a4a2a, roughness: .35, clearcoat: .8 }); s.position.y = .08;
    if (kind === 'gla') { const c = P(new THREE.SphereGeometry(.095, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), { color: 0x6a5032, roughness: .9, bumpMap: grain, bumpScale: 3 }); c.position.y = .15; }
    g.scale.setScalar(1.6);
  } else if (kind === 'robot') {
    const met = { color: 0x9fb3c0, metalness: .8, roughness: .3 };
    P(new THREE.BoxGeometry(.22, .22, .16), met).position.y = .2; P(new THREE.BoxGeometry(.16, .13, .13), met).position.y = .39;
    for (const x of [-.04, .04]) { const e = P(new THREE.SphereGeometry(.018, 12, 8), { color: 0x7ff0ff, emissive: 0x3fd0ff, emissiveIntensity: 2 }); e.position.set(x, .4, .066); }
    P(new THREE.CylinderGeometry(.006, .006, .08, 6), met).position.y = .49; for (const x of [-.06, .06]) P(new THREE.BoxGeometry(.06, .1, .08), met).position.set(x, .05, 0);
    for (const x of [-.14, .14]) P(new THREE.BoxGeometry(.04, .16, .04), met).position.set(x, .22, 0);
    g.scale.setScalar(1.2);
  } else if (kind === 'espelma') {
    P(new THREE.CylinderGeometry(.07, .07, .26, 24), { color: 0xf3ead6, roughness: .5, sheen: .5 }).position.y = .13;
    P(new THREE.CylinderGeometry(.005, .005, .04, 6), { color: 0x222 }).position.y = .28;
    const fl = P(new THREE.SphereGeometry(.035, 16, 12).scale(1, 2, 1), new THREE.MeshBasicMaterial({ color: 0xffc860 })); fl.position.y = .33; fl.castShadow = false; g.userData.flame = fl;
    const pl = new THREE.PointLight(0xffa040, 1.5, 1.2); pl.position.y = .35; g.add(pl);
    g.scale.setScalar(1.3);
  } else if (kind === 'pedra') {
    P(organic(new THREE.DodecahedronGeometry(.14, 1).scale(1.3, .75, 1), .025, 9, 5), { color: 0x7d7a74, roughness: .9, bumpMap: grain, bumpScale: 3 }).position.y = .1;
    g.scale.setScalar(1.3);
  } else if (kind === 'molsa') {
    P(organic(new THREE.SphereGeometry(.16, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.3, .5, 1.1), .015, 20, 2), { color: 0x4a7a2a, roughness: .9, bumpMap: grain, bumpScale: 4, sheen: 1, sheenColor: 0x9fe060 });
    for (let k = 0; k < 18; k++) { const st = P(new THREE.CylinderGeometry(.004, .004, .07, 4), { color: 0x7a9a3a }); const a = k * 2.4, r = .03 + (k % 5) * .025; st.position.set(Math.cos(a) * r, .09, Math.sin(a) * r * .9); }
    g.scale.setScalar(1.3);
  } else if (kind === 'rellotge') {
    const b = P(new THREE.CylinderGeometry(.13, .13, .08, 32).rotateX(Math.PI / 2), { color: 0xc23a2e, metalness: .5, roughness: .3, clearcoat: 1 }); b.position.y = .17;
    const f = P(new THREE.CylinderGeometry(.11, .11, .01, 32).rotateX(Math.PI / 2), { color: 0xfbf8f0 }); f.position.set(0, .17, .042);
    for (const s of [-1, 1]) { const bl = P(new THREE.SphereGeometry(.05, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), { color: 0xe4e9ed, metalness: 1, roughness: .15 }); bl.position.set(s * .08, .29, 0); bl.rotation.z = -s * .5; const l = P(new THREE.CylinderGeometry(.008, .01, .07, 8), { color: 0xe4e9ed, metalness: 1 }); l.position.set(s * .07, .04, 0); l.rotation.z = s * .4; }
    g.scale.setScalar(1.3);
  }
  return g;
}
