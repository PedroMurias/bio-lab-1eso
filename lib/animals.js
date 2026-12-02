// Models procedimentals d'animals (T7 i T8)
import * as THREE from 'three';
import { organic, grain } from './bio3d.js';

const V = (...a) => new THREE.Vector3(...a);
export const am = (col, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: col, roughness: .5, sheen: .25, bumpMap: grain, bumpScale: .5 }, o));
const M = (geo, mat, p, r, s, parent) => { const m = new THREE.Mesh(geo, mat); if (p) m.position.set(...p); if (r) m.rotation.set(...r); if (s) (typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s)); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
const tubeG = (pts, r, seg = 20, rs = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, rs);
const eye = (g, p, r = .03, col = 0x111111) => { const e = M(new THREE.SphereGeometry(r, 12, 10), am(col, { roughness: .1, clearcoat: 1, bumpMap: null }), p, null, null, g); return e; };
// pota articulada d'artròpode
function leg(g, base, dir, L, r, mat, up = .5) { const knee = base.clone().add(V(dir.x * L * .45, up * L * .5, dir.z * L * .45)); const foot = base.clone().add(V(dir.x * L, -base.y - .0, dir.z * L)); foot.y = 0; M(tubeG([base, knee], r, 6, 5), mat, null, null, null, g); M(tubeG([knee, foot], r * .8, 6, 5), mat, null, null, null, g); }
const tex = (draw, w = 256, h = 256) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const P = {}; // parts etiquetables: g.userData.parts

/* ── INVERTEBRATS ── */
export function sponge() { const g = new THREE.Group(); const m = am(0xe0a040, { roughness: .95, bumpScale: 4 }); const parts = {};
  for (let i = 0; i < 3; i++) { const h = .5 + i * .15; const prof = []; for (let k = 0; k <= 12; k++) { const u = k / 12; prof.push(new THREE.Vector2(.12 + Math.sin(u * Math.PI) * .06 + u * .02, u * h)); } const t = M(organic(new THREE.LatheGeometry(prof, 24), .015, 12, i), new THREE.MeshPhysicalMaterial({ color: 0xe0a040, roughness: .95, bumpMap: grain, bumpScale: 4, side: THREE.DoubleSide }), [(i - 1) * .2, 0, (i % 2) * .1], [0, 0, (i - 1) * .15], null, g); }
  g.userData.parts = parts; g.userData.dy = .8; return g; }
export function jellyfish({ col = 0xc8a8ff } = {}) { const g = new THREE.Group(); const bell = M(new THREE.SphereGeometry(.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: col, transmission: .7, roughness: .1, transparent: true, opacity: .75, side: THREE.DoubleSide, iridescence: .5 }), [0, .7, 0], null, [1, .7, 1], g);
  const tm = am(col, { transparent: true, opacity: .6, bumpMap: null }); g.userData.tent = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const pts = []; for (let k = 0; k < 8; k++) pts.push(V(Math.cos(a) * .24, .7 - k * .1, Math.sin(a) * .24)); const t = M(tubeG(pts, .006, 16, 4), tm, null, null, null, g); g.userData.tent.push(t); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; M(organic(new THREE.CylinderGeometry(.03, .05, .4, 8, 6), .02, 8), am(0xf0c8ff, { bumpMap: null }), [Math.cos(a) * .06, .5, Math.sin(a) * .06], [Math.sin(a) * .2, 0, -Math.cos(a) * .2], null, g); }
  g.userData.dy = .8; return g; }
export function earthworm({ L = 1, col = 0xc87870 } = {}) { const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(V((u - .5) * L, .04, Math.sin(u * 6) * .08)); } const c = new THREE.CatmullRomCurve3(pts);
  const ring = tex((g2, w, h) => { g2.fillStyle = '#c87870'; g2.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { g2.fillStyle = 'rgba(80,30,30,.35)'; g2.fillRect(x, 0, 1.5, h); } g2.fillStyle = '#d89890'; g2.fillRect(w * .3, 0, w * .08, h); }); ring.wrapS = THREE.RepeatWrapping;
  M(new THREE.TubeGeometry(c, 80, .04, 12), new THREE.MeshPhysicalMaterial({ map: ring, roughness: .3, clearcoat: .8 }), null, null, null, g); for (const u of [0, 1]) M(new THREE.SphereGeometry(.04, 12, 8), new THREE.MeshPhysicalMaterial({ color: col, roughness: .3, clearcoat: .8 }), c.getPoint(u).toArray(), null, null, g); g.userData.dy = .3; return g; }
export function starfish({ col = 0xe0703a, s = 1 } = {}) { const g = new THREE.Group(); const sh = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .12 : .45; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: true, bevelThickness: .05, bevelSize: .06, bevelSegments: 4, curveSegments: 4 }); geo.rotateX(-Math.PI / 2); M(organic(geo, .008, 30), am(col, { roughness: .8, bumpScale: 4 }), [0, .02, 0], null, null, g);
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 6, 4), am(0xf8d8a0, { bumpMap: null }), 60); const d = new THREE.Object3D(); for (let i = 0; i < 60; i++) { const arm = i % 5, u = .1 + Math.floor(i / 5) / 12 * .3; const a = arm / 5 * Math.PI * 2 + Math.PI / 2; d.position.set(Math.cos(a) * u, .1, -Math.sin(a) * u); d.updateMatrix(); dots.setMatrixAt(i, d.matrix); } g.add(dots);
  g.scale.setScalar(s); g.userData.dy = .3; return g; }
export function snail({ s = 1 } = {}) { const g = new THREE.Group(); const parts = {};
  const foot = new THREE.Group(); g.add(foot); const fm = am(0xb8a080, { roughness: .3, clearcoat: .8, bumpScale: 1 });
  const body = M(organic(new THREE.CapsuleGeometry(.09, .55, 8, 16), .01, 10).rotateZ(Math.PI / 2), fm, [0, .07, 0], null, [1, .7, 1], foot);
  const head = M(new THREE.SphereGeometry(.09, 16, 12), fm, [.32, .12, 0], null, null, foot);
  for (const s2 of [-1, 1]) { M(tubeG([V(.36, .17, s2 * .03), V(.42, .32, s2 * .07)], .012, 6, 5), fm, null, null, null, foot); eye(foot, [.42, .33, s2 * .07], .018); M(tubeG([V(.4, .1, s2 * .04), V(.47, .14, s2 * .07)], .009, 6, 5), fm, null, null, null, foot); }
  parts.peu = foot;
  // closca en espiral
  const shellM = new THREE.MeshPhysicalMaterial({ map: tex((c, w, h) => { for (let y = 0; y < h; y += 4) { c.fillStyle = `hsl(${30 + Math.sin(y * .2) * 8},55%,${35 + Math.sin(y * .5) * 12}%)`; c.fillRect(0, y, w, 4); } }), roughness: .35, clearcoat: .8 });
  const pts = []; for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2 * 2.6; const r = .03 + t * .021; pts.push(V(Math.cos(t) * r * .55, .12 + Math.sin(t) * r, -t * .012)); }
  const shell = new THREE.Group(); for (let i = 1; i < pts.length; i += 2) { const r = .015 + i / 120 * .085; M(new THREE.SphereGeometry(r, 14, 10), shellM, pts[i].toArray(), null, null, shell); }
  shell.position.set(-.08, .12, 0); shell.scale.setScalar(1.25); g.add(shell); parts.closca = shell; parts.mantell = shell;
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .55; return g; }
export function mussel({ open = .3 } = {}) { const g = new THREE.Group(); const parts = {};
  const valveGeo = new THREE.SphereGeometry(.3, 32, 16, 0, Math.PI); valveGeo.scale(1.6, .35, .8);
  const vm = new THREE.MeshPhysicalMaterial({ color: 0x1a1a2a, roughness: .25, clearcoat: 1, side: THREE.DoubleSide, sheen: .5, sheenColor: new THREE.Color(0x4a6aa0) });
  const top = new THREE.Group(); g.add(top); M(valveGeo, vm, [0, 0, 0], [0, 0, 0], null, top); const bot = M(valveGeo, vm, [0, 0, 0], [Math.PI, 0, 0], null, g);
  top.position.set(-.45, .12, 0); top.children[0].position.x = .45; top.rotation.z = open;
  const flesh = M(organic(new THREE.SphereGeometry(.25, 24, 14).scale(1.6, .3, .7), .02, 6), am(0xf09040, { roughness: .4 }), [0, .1, 0], null, null, g);
  bot.position.y = .12; parts.valves = top; parts.massa = flesh; g.userData.parts = parts; g.userData.dy = .45; return g; }
export function octopus({ col = 0xc0504a } = {}) { const g = new THREE.Group(); const m = am(col, { roughness: .35, clearcoat: .5, bumpScale: 2 });
  const head = M(organic(new THREE.SphereGeometry(.28, 32, 20).scale(1, 1.3, 1), .015, 6), m, [0, .55, 0], null, null, g); for (const s of [-1, 1]) { eye(g, [.14, .45, s * .16], .04, 0xf0e0a0); eye(g, [.17, .45, s * .17], .022); }
  g.userData.arms = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(V(Math.cos(a) * (.12 + u * .6), .32 - u * .3 + Math.sin(u * 3) * .05, Math.sin(a) * (.12 + u * .6))); } const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .045, 8), m); const pa = t.geometry.attributes.position; for (let j = 0; j < pa.count; j++) { const v = V(pa.getX(j), pa.getY(j), pa.getZ(j)); const dd = Math.hypot(v.x, v.z); const k = Math.max(.15, 1 - (dd - .12) / .65); const c = V(Math.cos(a) * dd, v.y, Math.sin(a) * dd); pa.setXYZ(j, c.x + (v.x - c.x) * k, c.y + (v.y - c.y) * k, c.z + (v.z - c.z) * k); } t.geometry.computeVertexNormals(); t.castShadow = true; g.add(t); g.userData.arms.push(t); }
  g.userData.dy = 1.0; return g; }
export function insect({ kind = 'formiga', s = 1 } = {}) { const g = new THREE.Group(); const parts = {}; const col = kind === 'abella' ? 0x2a1a08 : kind === 'escarabat' ? 0x1a3a2a : kind === 'marieta' ? 0xd02020 : 0x3a1a10;
  const m = am(col, { roughness: .25, clearcoat: 1, bumpMap: null }); const lm = am(0x1a1008, { roughness: .4, bumpMap: null });
  parts.cap = M(new THREE.SphereGeometry(.09, 20, 14).scale(1.1, .9, 1), m, [.36, .1, 0], null, null, g); for (const s2 of [-1, 1]) eye(g, [.42, .13, s2 * .06], .028, 0x101010);
  parts.antenes = new THREE.Group(); g.add(parts.antenes); for (const s2 of [-1, 1]) M(tubeG([V(.42, .16, s2 * .03), V(.5, .3, s2 * .08), V(.62, .34, s2 * .14)], .006, 10, 4), lm, null, null, null, parts.antenes);
  parts.torax = M(new THREE.SphereGeometry(.09, 20, 14).scale(1.3, .9, .9), kind === 'abella' ? am(0x8a6a30, { roughness: .9, bumpScale: 3 }) : m, [.18, .1, 0], null, null, g);
  const abdGeo = new THREE.SphereGeometry(.13, 24, 16).scale(1.6, 1, 1);
  const abdM = kind === 'abella' ? new THREE.MeshPhysicalMaterial({ map: tex((c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? '#1a1408' : '#e8b018'; c.fillRect(x, 0, 32, h); } }), roughness: .6, sheen: 1 }) : kind === 'marieta' ? m : m;
  parts.abdomen = M(abdGeo, abdM, [-.12, .13, 0], null, null, g);
  parts.potes = new THREE.Group(); g.add(parts.potes); for (const s2 of [-1, 1]) for (let i = 0; i < 3; i++) leg(parts.potes, V(.18 + (i - 1) * .06, .07, s2 * .05), V((i - 1) * .5, 0, s2), .32, .009, lm, .7);
  if (kind === 'abella' || kind === 'mosca') { parts.ales = new THREE.Group(); g.add(parts.ales); const wm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .8, roughness: .1, transparent: true, opacity: .45, side: THREE.DoubleSide, iridescence: .8 }); for (const s2 of [-1, 1]) { const w = M(new THREE.CircleGeometry(.16, 20).scale(1.4, .5, 1), wm, [.06, .22, s2 * .14], [-Math.PI / 2 + s2 * .3, 0, -.15], null, parts.ales); } }
  if (kind === 'marieta' || kind === 'escarabat') { parts.ales = new THREE.Group(); g.add(parts.ales); const em = am(col, { roughness: .15, clearcoat: 1, bumpMap: null }); for (const s2 of [-1, 1]) M(new THREE.SphereGeometry(.16, 20, 12, 0, Math.PI, 0, Math.PI / 2).scale(1.5, .9, .9), em, [-.08, .15, 0], [0, s2 > 0 ? 0 : Math.PI, 0], null, parts.ales); if (kind === 'marieta') { for (let i = 0; i < 7; i++) M(new THREE.SphereGeometry(.03, 10, 6).scale(1, .3, 1), am(0x101010, { bumpMap: null }), [-.2 + (i % 4) * .1, .29, (i % 2 ? 1 : -1) * (.05 + (i % 3) * .03)], null, null, g); } }
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .5; return g; }
export function spider({ s = 1 } = {}) { const g = new THREE.Group(); const parts = {}; const m = am(0x2a2018, { roughness: .8, bumpScale: 3, sheen: 1, sheenColor: new THREE.Color(0x8a7a60) });
  parts.cefalotorax = M(new THREE.SphereGeometry(.1, 20, 14).scale(1.2, .7, 1), m, [.14, .1, 0], null, null, g); for (let i = 0; i < 4; i++) eye(g, [.24, .14, (i - 1.5) * .025], .012);
  parts.abdomen = M(new THREE.SphereGeometry(.16, 24, 16).scale(1.2, 1, 1), m, [-.12, .15, 0], null, null, g);
  parts.potes = new THREE.Group(); g.add(parts.potes); for (const s2 of [-1, 1]) for (let i = 0; i < 4; i++) leg(parts.potes, V(.14 + (i - 1.5) * .04, .1, s2 * .06), V((i - 1.5) * .6, 0, s2), .5, .01, m, .9);
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .5; return g; }
export function crab({ s = 1 } = {}) { const g = new THREE.Group(); const parts = {}; const m = am(0xd0602a, { roughness: .4, clearcoat: .6, bumpScale: 3 });
  parts.closca = M(organic(new THREE.SphereGeometry(.22, 28, 16).scale(1.3, .45, 1), .01, 10), m, [0, .14, 0], null, null, g); for (const s2 of [-1, 1]) { M(tubeG([V(.2, .17, s2 * .05), V(.26, .25, s2 * .06)], .01, 4, 4), m, null, null, null, g); eye(g, [.26, .26, s2 * .06], .02); }
  parts.potes = new THREE.Group(); g.add(parts.potes); for (const s2 of [-1, 1]) for (let i = 0; i < 4; i++) leg(parts.potes, V(-.12 + i * .07, .12, s2 * .2), V(-.4 + i * .15, 0, s2), .36, .018, m, .25);
  parts.pinces = new THREE.Group(); g.add(parts.pinces); for (const s2 of [-1, 1]) { M(tubeG([V(.2, .13, s2 * .15), V(.35, .18, s2 * .25)], .025, 6, 6), m, null, null, null, parts.pinces); M(organic(new THREE.SphereGeometry(.07, 16, 10).scale(1.6, .8, .9), .01, 10), m, [.44, .19, s2 * .27], null, null, parts.pinces); }
  for (const s2 of [-1, 1]) M(tubeG([V(.25, .14, s2 * .02), V(.38, .2, s2 * .08)], .004, 4, 3), m, null, null, null, g);
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .5; return g; }
export function butterfly({ s = 1, col = 0xf08a20 } = {}) { const g = new THREE.Group(); const bm = am(0x1a1410, { roughness: .8 });
  M(new THREE.CapsuleGeometry(.025, .3, 4, 8), bm, [0, .1, 0], [0, 0, Math.PI / 2], null, g); for (const s2 of [-1, 1]) M(tubeG([V(.15, .12, s2 * .01), V(.25, .2, s2 * .05)], .004, 6, 3), bm, null, null, null, g);
  const wt = tex((c, w, h) => { c.fillStyle = '#' + col.toString(16).padStart(6, '0'); c.fillRect(0, 0, w, h); c.strokeStyle = '#1a1008'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = '#fff'; c.beginPath(); c.arc(w - 20 - (i % 2) * 18, 20 + i * 28, 6, 0, 7); c.fill(); } c.strokeStyle = 'rgba(20,10,5,.7)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, i * h / 5); c.stroke(); } });
  const wm = new THREE.MeshPhysicalMaterial({ map: wt, side: THREE.DoubleSide, roughness: .6, sheen: .6 }); g.userData.wings = [];
  for (const s2 of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(0, .1, 0); g.add(wg); const f = M(new THREE.CircleGeometry(.2, 24).scale(1, 1.3, 1), wm, [.06, 0, s2 * .22], [-Math.PI / 2, 0, 0], null, wg); const b = M(new THREE.CircleGeometry(.14, 20), wm, [-.1, 0, s2 * .16], [-Math.PI / 2, 0, 0], null, wg); wg.userData.s = s2; g.userData.wings.push(wg); }
  g.scale.setScalar(s); g.userData.dy = .4; return g; }
export function caterpillar({ s = 1 } = {}) { const g = new THREE.Group(); const m = am(0x6ab83a, { roughness: .5 }); for (let i = 0; i < 9; i++) { const seg = M(new THREE.SphereGeometry(.06, 14, 10), i === 8 ? am(0x3a5a1a) : m, [(i - 4) * .08, .06 + Math.sin(i * .8) * .015, 0], null, null, g); if (i % 2) M(new THREE.SphereGeometry(.015, 6, 4), am(0x1a1a1a, { bumpMap: null }), [(i - 4) * .08, .1, .055], null, null, g); } g.scale.setScalar(s); g.userData.dy = .25; return g; }
export function chrysalis({ s = 1 } = {}) { const g = new THREE.Group(); const prof = []; for (let i = 0; i <= 16; i++) { const u = i / 16; prof.push(new THREE.Vector2(Math.sin(u * Math.PI) * .07 * (1 + u * .3) + .002, u * .4)); } M(organic(new THREE.LatheGeometry(prof, 20), .004, 20), am(0x7a9a4a, { roughness: .3, clearcoat: .8 }), [0, 0, 0], [Math.PI, 0, 0], null, g); g.children[0].position.y = .5; M(new THREE.CylinderGeometry(.005, .005, .1, 4), am(0x5a4a2a), [0, .55, 0], null, null, g); g.scale.setScalar(s); g.userData.dy = .3; return g; }
export function eggs({ n = 12, r = .03, col = 0xf0e8c0, spread = .12 } = {}) { const g = new THREE.Group(); const m = am(col, { roughness: .3, clearcoat: .6, bumpMap: null }); for (let i = 0; i < n; i++) { const a = i * 2.4, rr = Math.sqrt(i / n) * spread; M(new THREE.SphereGeometry(r, 12, 10), m, [Math.cos(a) * rr, r, Math.sin(a) * rr], null, null, g); } g.userData.dy = .2; return g; }

/* ── VERTEBRATS ── */
// peix ossi (llobarro)
export function fish({ s = 1, col = 0x8a9aa8, opercOpen = 0 } = {}) { const g = new THREE.Group(); const parts = {};
  const scaleT = tex((c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a5a68'); gr.addColorStop(.5, '#b8c4cc'); gr.addColorStop(1, '#f0f4f4'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(40,50,60,.35)'; c.lineWidth = 1.2; for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 * 6; x < w; x += 12) { c.beginPath(); c.arc(x, y, 6, 0, Math.PI); c.stroke(); } c.strokeStyle = 'rgba(30,30,40,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, h * .42); c.bezierCurveTo(w * .3, h * .38, w * .7, h * .4, w, h * .45); c.stroke(); }, 512, 256);
  const body = new THREE.SphereGeometry(.3, 48, 24); body.scale(2.2, .9, .55); const p = body.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); const k = x < 0 ? 1 - Math.min(.75, (-x / .66) ** 1.6 * .75) : 1; p.setY(i, p.getY(i) * k); p.setZ(i, p.getZ(i) * k); } body.computeVertexNormals();
  const uv = body.attributes.uv; for (let i = 0; i < uv.count; i++) { uv.setXY(i, (p.getX(i) / .66 + 1) / 2, (p.getY(i) / .27 + 1) / 2); }
  parts.cos = M(body, new THREE.MeshPhysicalMaterial({ map: scaleT, roughness: .25, clearcoat: 1, iridescence: .4, metalness: .2, bumpMap: scaleT, bumpScale: .5 }), [0, .3, 0], null, null, g);
  for (const s2 of [-1, 1]) { eye(g, [.5, .36, s2 * .1], .045, 0xe8d8a0); eye(g, [.52, .36, s2 * .115], .028); }
  // opercle
  parts.opercle = new THREE.Group(); parts.opercle.position.set(.36, .3, .135); g.add(parts.opercle); M(new THREE.SphereGeometry(.13, 20, 12, 0, Math.PI, 0, Math.PI).scale(.5, 1.3, .25), am(0xa8b4bc, { roughness: .3, clearcoat: .8, side: THREE.DoubleSide }), [0, 0, 0], [0, Math.PI / 2, 0], null, parts.opercle); parts.opercle.rotation.y = -opercOpen;
  parts.branquies = new THREE.Group(); g.add(parts.branquies); for (let i = 0; i < 4; i++) M(new THREE.TorusGeometry(.1 - i * .012, .012, 6, 16, Math.PI), am(0xd02030, { roughness: .6, bumpScale: 3 }), [.34 - i * .025, .3, .1], [0, 0, Math.PI / 2], [1, 1.3, 1], parts.branquies);
  // aletes
  const finM = new THREE.MeshPhysicalMaterial({ color: 0x9aa4ac, transmission: .4, roughness: .3, transparent: true, opacity: .8, side: THREE.DoubleSide });
  const fin = (pts, pos, rot) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), finM); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = true; return m; };
  parts.aletes = new THREE.Group(); g.add(parts.aletes);
  parts.aletes.add(fin([[0, 0], [.2, .15], [.3, .02]], [-.05, .52, 0])); parts.aletes.add(fin([[0, 0], [.2, .12], [.28, 0]], [-.38, .48, 0]));
  parts.cua = fin([[0, 0], [-.3, .22], [-.22, 0], [-.3, -.22]], [-.6, .3, 0]); g.add(parts.cua);
  parts.aletes.add(fin([[0, 0], [-.15, -.12], [.05, -.02]], [.28, .24, .1], [0, -.5, 0])); parts.aletes.add(fin([[0, 0], [-.2, -.1], [.0, -.02]], [-.2, .12, 0]));
  // bufeta natatòria (interna)
  parts.bufeta = M(new THREE.SphereGeometry(.09, 20, 12).scale(2.2, .7, .7), new THREE.MeshPhysicalMaterial({ color: 0xf0f0e0, transmission: .5, roughness: .2, transparent: true, opacity: .0 }), [-.02, .38, 0], null, null, g);
  parts.linia = new THREE.Object3D(); parts.linia.position.set(0, .4, .17); g.add(parts.linia);
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .45; return g; }
// granota
export function frog({ s = 1, col = 0x4a8a3a } = {}) { const g = new THREE.Group(); const m = am(col, { roughness: .2, clearcoat: 1, bumpScale: 1.5 }); const parts = {};
  parts.cos = M(organic(new THREE.SphereGeometry(.22, 32, 20).scale(1.3, .75, 1), .015, 8), m, [0, .18, 0], [0, 0, .25], null, g);
  const head = M(new THREE.SphereGeometry(.15, 24, 16).scale(1.1, .65, 1.15), m, [.24, .26, 0], null, null, g);
  for (const s2 of [-1, 1]) { M(new THREE.SphereGeometry(.05, 14, 10), m, [.27, .33, s2 * .09], null, null, g); eye(g, [.29, .35, s2 * .1], .035, 0xd8b030); eye(g, [.31, .355, s2 * .11], .02); }
  parts.potes = new THREE.Group(); g.add(parts.potes);
  for (const s2 of [-1, 1]) { M(tubeG([V(.16, .14, s2 * .12), V(.22, .06, s2 * .2), V(.28, .0, s2 * .2)], .03, 8, 6), m, null, null, null, parts.potes); M(tubeG([V(-.18, .16, s2 * .15), V(-.02, .1, s2 * .32), V(-.28, .04, s2 * .34), V(-.08, .0, s2 * .42)], .045, 14, 8), m, null, null, null, parts.potes); }
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .45; return g; }
export function tadpole({ s = 1 } = {}) { const g = new THREE.Group(); const m = am(0x2a2a1a, { roughness: .3, clearcoat: .8 }); M(new THREE.SphereGeometry(.08, 20, 14).scale(1.3, .9, 1), m, [0, .08, 0], null, null, g); const tail = new THREE.Mesh(new THREE.PlaneGeometry(.25, .08, 10, 1), new THREE.MeshPhysicalMaterial({ color: 0x4a4a3a, transparent: true, opacity: .8, side: THREE.DoubleSide })); tail.position.set(-.18, .08, 0); g.add(tail); g.userData.tail = tail; for (const s2 of [-1, 1]) eye(g, [.07, .11, s2 * .05], .012); g.scale.setScalar(s); g.userData.dy = .25; return g; }
// sargantana (rèptil)
export function lizard({ s = 1, col = 0x6a8a4a } = {}) { const g = new THREE.Group(); const parts = {};
  const sc = tex((c, w, h) => { c.fillStyle = '#6a8a4a'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) for (let x = (y / 6) % 2 * 3; x < w; x += 6) { c.fillStyle = `rgba(${30 + Math.random() * 40},${50 + Math.random() * 40},20,.6)`; c.fillRect(x, y, 5, 5); } for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(30,40,20,.7)'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 3, 0, 7); c.fill(); } });
  const m = new THREE.MeshPhysicalMaterial({ map: sc, roughness: .5, bumpMap: sc, bumpScale: 2, clearcoat: .3 });
  const pts = [V(.38, .1, 0), V(.2, .1, 0), V(0, .1, 0), V(-.2, .08, .02), V(-.45, .05, .08), V(-.7, .03, .02)]; const spine = new THREE.CatmullRomCurve3(pts);
  const t = new THREE.TubeGeometry(spine, 60, .07, 12); const pa = t.attributes.position; for (let i = 0; i < pa.count; i++) { const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)); const u = Math.max(0, Math.min(1, (.38 - v.x) / 1.08)); const k = u < .1 ? .55 + u * 4.5 : 1 - (u - .1) * .95; const c = spine.getPoint(u); pa.setXYZ(i, c.x + (v.x - c.x) * k, c.y + (v.y - c.y) * k * .8, c.z + (v.z - c.z) * k); } t.computeVertexNormals();
  parts.cos = M(t, m, null, null, null, g); M(new THREE.ConeGeometry(.055, .14, 12).rotateZ(-Math.PI / 2), m, [.44, .1, 0], null, [1, .7, 1], g); for (const s2 of [-1, 1]) eye(g, [.38, .13, s2 * .04], .014, 0x2a1a0a);
  parts.potes = new THREE.Group(); g.add(parts.potes); for (const [x, s2] of [[.22, 1], [.22, -1], [-.15, 1], [-.15, -1]]) M(tubeG([V(x, .08, s2 * .05), V(x + .03, .07, s2 * .14), V(x + .06, 0, s2 * .17)], .018, 8, 6), m, null, null, null, parts.potes);
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .35; return g; }
// ocell (pardal / colom)
export function bird({ s = 1, col = 0x8a6a4a, beak = 'gra' } = {}) { const g = new THREE.Group(); const parts = {};
  const fth = tex((c, w, h) => { c.fillStyle = '#8a6a4a'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 7) for (let x = (y / 7) % 2 * 5; x < w; x += 10) { c.fillStyle = `rgba(${60 + Math.random() * 40},${40 + Math.random() * 30},20,.6)`; c.beginPath(); c.ellipse(x, y, 5, 7, 0, 0, Math.PI); c.fill(); } });
  const m = new THREE.MeshPhysicalMaterial({ map: fth, color: col, roughness: .85, sheen: 1, sheenColor: new THREE.Color(0xffe8c8) });
  parts.cos = M(organic(new THREE.SphereGeometry(.2, 32, 20).scale(1.4, 1, 1), .01, 6), m, [0, .32, 0], [0, 0, .25], null, g);
  M(new THREE.SphereGeometry(.12, 24, 16), m, [.25, .48, 0], null, null, g); for (const s2 of [-1, 1]) eye(g, [.32, .52, s2 * .07], .022);
  const bk = beak === 'ganxo' ? new THREE.ConeGeometry(.04, .14, 10).rotateZ(-Math.PI / 2 - .5) : beak === 'llarg' ? new THREE.ConeGeometry(.02, .3, 8).rotateZ(-Math.PI / 2) : new THREE.ConeGeometry(.045, .1, 10).rotateZ(-Math.PI / 2);
  parts.bec = M(bk, am(0xe8a030, { roughness: .4, bumpMap: null }), [beak === 'llarg' ? .5 : .4, .46, 0], null, null, g);
  parts.ales = new THREE.Group(); g.add(parts.ales); for (const s2 of [-1, 1]) { const w = M(organic(new THREE.SphereGeometry(.16, 20, 12).scale(1.6, .3, .8), .01, 8), m, [-.05, .36, s2 * .17], [s2 * .2, 0, .3], null, parts.ales); }
  const tail = new THREE.Shape(); tail.moveTo(0, 0); tail.lineTo(-.3, .08); tail.lineTo(-.32, -.08); tail.closePath(); M(new THREE.ExtrudeGeometry(tail, { depth: .1, bevelEnabled: false }), m, [-.2, .3, -.05], [0, 0, .3], null, g);
  parts.potes = new THREE.Group(); g.add(parts.potes); for (const s2 of [-1, 1]) { M(tubeG([V(0, .18, s2 * .07), V(.02, 0, s2 * .07)], .012, 4, 5), am(0xd09040, { bumpMap: null }), null, null, null, parts.potes); for (let k = -1; k <= 1; k++) M(tubeG([V(.02, .005, s2 * .07), V(.1, .005, s2 * .07 + k * .04)], .007, 3, 4), am(0xd09040, { bumpMap: null }), null, null, null, parts.potes); }
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .75; return g; }
// mamífer (gat / gos genèric)
export function mammal({ s = 1, col = 0xc88a4a, kind = 'gat' } = {}) { const g = new THREE.Group(); const parts = {};
  const fur = tex((c, w, h) => { c.fillStyle = '#c88a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.strokeStyle = `rgba(${120 + Math.random() * 80},${70 + Math.random() * 50},${30 + Math.random() * 30},.5)`; c.beginPath(); const x = Math.random() * w, y = Math.random() * h; c.moveTo(x, y); c.lineTo(x + 2, y + 6); c.stroke(); } if (kind === 'gat') for (let x = 0; x < w; x += 30) { c.fillStyle = 'rgba(120,70,30,.5)'; c.fillRect(x, 0, 10, h); } });
  const m = new THREE.MeshPhysicalMaterial({ map: fur, color: col, roughness: .9, sheen: 1, sheenColor: new THREE.Color(0xffe0c0), bumpMap: fur, bumpScale: 2 });
  parts.cos = M(organic(new THREE.CapsuleGeometry(.16, .45, 8, 20).rotateZ(Math.PI / 2), .01, 6), m, [0, .42, 0], null, null, g);
  const head = M(organic(new THREE.SphereGeometry(.15, 28, 18).scale(1.1, 1, 1), .005, 6), m, [.42, .58, 0], null, null, g); M(new THREE.SphereGeometry(.07, 16, 12).scale(1.2, .8, 1), m, [.54, .54, 0], null, null, g); M(new THREE.SphereGeometry(.022, 10, 8), am(0x2a1a1a, { bumpMap: null }), [.62, .56, 0], null, null, g);
  for (const s2 of [-1, 1]) { eye(g, [.53, .63, s2 * .07], .025, 0x8ac040); eye(g, [.55, .63, s2 * .075], .014); M(new THREE.ConeGeometry(.05, .1, 4), m, [.4, .75, s2 * .08], [s2 * .2, 0, 0], null, g); for (let k = 0; k < 3; k++) M(new THREE.CylinderGeometry(.002, .002, .18, 3), am(0xffffff, { bumpMap: null }), [.6, .53 + k * .015, s2 * .09], [Math.PI / 2 + s2 * (.2 - k * .2), 0, 0], null, g); }
  parts.potes = new THREE.Group(); g.add(parts.potes); for (const [x, s2] of [[.25, 1], [.25, -1], [-.25, 1], [-.25, -1]]) { M(new THREE.CapsuleGeometry(.05, .3, 4, 10), m, [x, .2, s2 * .1], null, null, parts.potes); M(new THREE.SphereGeometry(.055, 12, 8).scale(1.3, .6, 1), m, [x + .03, .03, s2 * .1], null, null, parts.potes); }
  parts.cua = M(tubeG([V(-.38, .45, 0), V(-.55, .55, 0), V(-.65, .75, .05), V(-.6, .9, .1)], .035, 20, 8), m, null, null, null, g);
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .95; return g; }
// esquelet de vertebrat simplificat (gos/gat)
export function skeleton({ s = 1 } = {}) { const g = new THREE.Group(); const parts = {}; const bm = am(0xf0e8d8, { roughness: .5, bumpScale: 1 });
  parts.crani = M(organic(new THREE.SphereGeometry(.14, 24, 16).scale(1.4, .9, .9), .005, 6), bm, [.55, .58, 0], null, null, g); M(new THREE.SphereGeometry(.07, 16, 10).scale(1.4, .7, .9), bm, [.7, .53, 0], null, null, g); for (const s2 of [-1, 1]) M(new THREE.SphereGeometry(.035, 12, 8), am(0x1a1a1a, { bumpMap: null }), [.62, .6, s2 * .07], null, null, g);
  parts.columna = new THREE.Group(); g.add(parts.columna); for (let i = 0; i < 26; i++) { const u = i / 25; const x = .42 - u * 1.25, y = .5 + Math.sin(u * Math.PI) * .06 - (u > .7 ? (u - .7) * .4 : 0); const v = M(new THREE.CylinderGeometry(.03 - u * .015, .03 - u * .015, .04, 10), bm, [x, y, 0], [0, 0, Math.PI / 2], null, parts.columna); if (u < .7) M(new THREE.BoxGeometry(.012, .05, .012), bm, [x, y + .045, 0], null, null, parts.columna); }
  parts.costelles = new THREE.Group(); g.add(parts.costelles); for (let i = 0; i < 10; i++) for (const s2 of [-1, 1]) M(new THREE.TorusGeometry(.13, .008, 6, 20, Math.PI * .9), bm, [.25 - i * .045, .38, 0], [Math.PI / 2 * 0, s2 > 0 ? 0 : Math.PI, -Math.PI / 2 - .1], [1, 1, 1], parts.costelles);
  parts.extremitats = new THREE.Group(); g.add(parts.extremitats); for (const [x, s2] of [[.25, 1], [.25, -1], [-.55, 1], [-.55, -1]]) { M(new THREE.CylinderGeometry(.018, .015, .25, 8), bm, [x, .35, s2 * .1], [0, 0, .15], null, parts.extremitats); M(new THREE.SphereGeometry(.025, 8, 6), bm, [x + .02, .22, s2 * .1], null, null, parts.extremitats); M(new THREE.CylinderGeometry(.014, .012, .22, 8), bm, [x + .01, .1, s2 * .1], [0, 0, -.1], null, parts.extremitats); }
  g.scale.setScalar(s); g.userData.parts = parts; g.userData.dy = .9; return g; }
