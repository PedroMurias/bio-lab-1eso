import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=6';
import { organic, grain, organism, leafGeo, leafTex } from '../../lib/bio3d.js';
import { bolet, floridura, bacil, microMat } from '../../lib/microbes.js';

const INFO = {
  tronc: { n: 'Tronc mort', d: "Restes d'un ésser viu. Està fet de <b>matèria orgànica</b>.", col: '#7a5030' },
  fulles: { n: 'Fulles caigudes', d: "Restes d'un ésser viu: matèria orgànica que es podria acumular per sempre... si no fos pels descomponedors.", col: '#b06a2a' },
  descomp: { n: 'Fongs descomponedors', g: 'Descomponedors', d: "Fongs i bacteris que s'alimenten de restes mortes i les transformen en <b>sals minerals</b>.", col: '#e8d0a0' },
  planta: { n: 'Planta', g: 'Productora', d: "Absorbeix les <b>sals minerals</b> per les arrels i, amb la llum, fabrica matèria orgànica nova.", col: '#4aa83a' },
  estany: { n: 'Algues i cianobacteris', g: 'Productors', d: "Fan la <b>fotosíntesi</b> a l'aigua i alliberen <b>oxigen</b>. Les algues del mar fan més de la meitat de l'oxigen del planeta.", col: '#3a9a6a' },
  sals: { n: 'Sals minerals', d: "El resultat de la descomposició: aliment per a les plantes.", col: '#7ad0ff' },
  // classificar
  rAlga: { n: 'Alga verda', col: '#3fae3a' }, rCiano: { n: 'Cianobacteri', col: '#2a9a8a' }, rBolet: { n: 'Bolet', col: '#b06a3a' }, rBact: { n: 'Bacteri del sòl', col: '#d99a5a' }, rFlor: { n: 'Floridura', col: '#4a6a3a' },
};
const R = room({
  unit: 't5', sala: 'sala5', unitName: 'Moneres, protoctists i fongs', title: 'Els microbis a la natura',
  how: ['Qui recicla les restes del bosc i qui fa l\'oxigen.', 'Fes girar el cicle de la matèria.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: el bosc i l\'estany.'],
  bg: 0x0d1612, info: INFO, view: { t: V(0, .6, 0), r: 3.8, dir: V(.2, .55, 1) },
});
const { W, scene, mesh, tween, M } = R;
scene.fog = new THREE.Fog(0x0d1612, 14, 30);

/* terra del bosc */
const soilT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3a2a1a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(${40 + Math.random() * 60},${30 + Math.random() * 40},${15 + Math.random() * 20},.6)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 0, 7); g.fill(); } });
const ground = mesh(null, organic(new THREE.CylinderGeometry(3.2, 3.3, .5, 72, 4), .04, 2), { map: soilT, roughness: .95, clearcoat: 0, bumpMap: grain, bumpScale: 2 }); ground.position.y = -.25; ground.receiveShadow = true;
// tronc mort
const bark = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { g.strokeStyle = `rgba(20,10,5,${.3 + Math.random() * .4})`; g.lineWidth = 2 + Math.random() * 2; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y < h; y += 20) g.lineTo(x + Math.sin(y * .05 + x) * 3, y); g.stroke(); } });
const log = new THREE.Group(); log.position.set(-.8, .28, -.4); log.rotation.y = .4; W.add(log);
const logM = new THREE.MeshPhysicalMaterial({ map: bark, roughness: .9, bumpMap: bark, bumpScale: 3 });
const logB = new THREE.Mesh(organic(new THREE.CylinderGeometry(.3, .34, 2.2, 32, 8).rotateZ(Math.PI / 2), .03, 3), logM); logB.castShadow = true; logB.receiveShadow = true; log.add(logB);
const ringT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c89a62'; g.fillRect(0, 0, w, h); for (let r = 10; r < 128; r += 9) { g.strokeStyle = `rgba(110,70,30,${.4 + Math.random() * .3})`; g.lineWidth = 2; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } });
for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(s < 0 ? .3 : .34, 32), new THREE.MeshPhysicalMaterial({ map: ringT, roughness: .8 })); c.position.x = s * 1.1; c.rotation.y = s * Math.PI / 2; log.add(c); }
R.part('tronc', log); log.userData.dy = .5;
// bolets sobre el tronc (descomponedors)
const dec = new THREE.Group(); log.add(dec);
for (let k = 0; k < 5; k++) { const b = bolet({ s: .12 + Math.random() * .06, cut: false }); b.position.set(-.6 + k * .3, .22, .15 + (k % 2) * .05); b.rotation.set(-.3, 0, (Math.random() - .5) * .3); dec.add(b); }
const flor = floridura({ n: 80, R: .25, col: 0xe8e0c8 }); flor.position.set(.5, .27, 0); dec.add(flor);
const decA = new THREE.Object3D(); decA.position.set(-.2, .3, .2); log.add(decA); R.objs.descomp = decA; dec.traverse(m => { if (m.isMesh) m.userData.part = 'descomp'; }); decA.userData.dy = .2;
// fulles caigudes
const LV = new THREE.Group(); W.add(LV);
const lvM = new THREE.MeshPhysicalMaterial({ color: 0xa8642a, roughness: .75, side: THREE.DoubleSide, bumpMap: grain, bumpScale: 1 });
for (let k = 0; k < 26; k++) { const l = new THREE.Mesh(leafGeo(.32, .14, .05), lvM); const a = Math.random() * 6.28, r = .9 + Math.random() * 1.6; l.position.set(Math.cos(a) * r, .02 + Math.random() * .02, Math.sin(a) * r + .5); l.rotation.set(-Math.PI / 2 + (Math.random() - .5) * .3, 0, Math.random() * 6.28); l.castShadow = true; LV.add(l); }
const lvA = new THREE.Object3D(); lvA.position.set(.9, .05, 1.3); W.add(lvA); R.objs.fulles = lvA; LV.traverse(m => { if (m.isMesh) m.userData.part = 'fulles'; }); lvA.userData.dy = .3;
// planta
const plant = new THREE.Group(); plant.position.set(1.4, 0, -.6); W.add(plant);
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, 1.2, 10), microMat(0x4a8a2a)); st.position.y = .6; plant.add(st);
  const lm = new THREE.MeshPhysicalMaterial({ map: leafTex, color: 0x6ac04a, roughness: .5, side: THREE.DoubleSide, sheen: .3 });
  for (let k = 0; k < 8; k++) { const l = new THREE.Mesh(leafGeo(.5, .2, .1), lm); l.position.y = .3 + k * .12; l.rotation.set(-.5, k * 2.4, 0); l.castShadow = true; plant.add(l); }
  const roots = new THREE.Group(); for (let k = 0; k < 10; k++) { const pts = [V(0, 0, 0)]; let p = V(); for (let i = 0; i < 4; i++) { p = p.clone().add(V((Math.random() - .5) * .25, -.1, (Math.random() - .5) * .25)); pts.push(p); } roots.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, .012, 4), microMat(0xe8d8b0))); } plant.add(roots); }
R.part('planta', plant); plant.userData.dy = 1.4;
// estany amb algues
const pond = new THREE.Group(); pond.position.set(-2.2, 0, 1.3); W.add(pond);
const water = new THREE.Mesh(new THREE.CircleGeometry(.9, 48).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x2a6a5a, roughness: .05, transmission: .2, transparent: true, opacity: .85, clearcoat: 1 })); water.position.y = .07; pond.add(water);
const algae = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 8, 6), microMat(0x3fae3a, { bumpMap: null }), 90); { const d = new THREE.Object3D(); for (let k = 0; k < 90; k++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * .8; d.position.set(Math.cos(a) * r, -.02, Math.sin(a) * r); d.scale.set(1 + Math.random() * 2, .4, 1); d.updateMatrix(); algae.setMatrixAt(k, d.matrix); } } pond.add(algae);
R.part('estany', pond); pond.userData.dy = .5;
const O2 = new THREE.InstancedMesh(new THREE.SphereGeometry(.025, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .6, roughness: 0, emissive: 0x6ad0ff, emissiveIntensity: .3 }), 30); pond.add(O2);
let o2rate = .5;
// sals minerals (partícules blaves)
const SALS = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.03), microMat(0x7ad0ff, { bumpMap: null, emissive: 0x2a6a9a, emissiveIntensity: .4 }), 40); SALS.visible = false; W.add(SALS);
let salsK = -1;

/* descomposició */
let decayK = 0;
function setDecay(k) { decayK = k; LV.children.forEach((l, i) => { const f = Math.max(0, 1 - k * (1 + (i % 5) * .25)); l.scale.setScalar(Math.max(.001, f)); }); lvM.color.setHSL(.07, .5 - k * .3, .38 - k * .15); logB.scale.set(1, 1 - k * .3, 1 - k * .3); logM.color.setScalar(1 - k * .4); dec.scale.setScalar(1 + k * .4); ground.material.color.setScalar(1 - k * .25); }

R.on((dt, t) => {
  const d = new THREE.Object3D();
  for (let i = 0; i < 30; i++) { const ph = ((t * o2rate * .4 + i * .13) % 1); d.position.set(Math.cos(i * 2.4) * (.15 + (i % 6) * .11), ph * .9, Math.sin(i * 2.4) * (.15 + (i % 6) * .11)); d.scale.setScalar(o2rate > .05 ? .5 + ph : 0); d.updateMatrix(); O2.setMatrixAt(i, d.matrix); } O2.instanceMatrix.needsUpdate = true;
  if (salsK >= 0) { salsK = (salsK + dt * .25) % 1; const a = log.position.clone().add(V(.4, -.2, .3)), b = plant.position.clone().add(V(0, -.25, 0)); for (let i = 0; i < 40; i++) { const u = (salsK + i / 40) % 1; d.position.lerpVectors(a, b, u); d.position.y = -.12 - Math.sin(u * Math.PI) * .05; d.position.x += Math.sin(i * 3) * .15; d.position.z += Math.cos(i * 2) * .15; d.rotation.set(t, t, 0); d.scale.setScalar(1); d.updateMatrix(); SALS.setMatrixAt(i, d.matrix); } SALS.instanceMatrix.needsUpdate = true; }
  plant.rotation.y = Math.sin(t * .5) * .05;
});

/* classificar: productor o descomponedor */
const CL = {};
const cAdd = (k, ob, x) => { ob.position.set(x, .05, 2.6); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .5; ob.visible = false; W.add(ob); R.part(k, ob); CL[k] = ob; };
cAdd('rAlga', organism('alga', R.mesh, grain), -1.6);
cAdd('rCiano', organism('ciano', R.mesh, grain), -.8);
cAdd('rBolet', bolet({ s: .3, cut: false }), 0);
cAdd('rBact', (() => { const g = new THREE.Group(); const b = bacil({ L: .3, r: .08, flags: 1 }); b.position.y = .12; g.add(b); return g; })(), .8);
cAdd('rFlor', (() => { const g = new THREE.Group(); const f = floridura({ n: 60, R: .15 }); g.add(f); return g; })(), 1.6);
for (const k in CL) CL[k].traverse(m => { if (m.isMesh) m.userData.part = k; });
const BINS = {}; [['prod', -1.3, 'PRODUCTORS', '#5ad06a'], ['desc', 1.3, 'DESCOMPONEDORS', '#e0a060']].forEach(([k, x, l, c]) => { const g = tray(R, x, 4.0, new THREE.Color(c).getHex(), { w: 2.2, d: 1.3 }); g.visible = false; BINS[k] = { obj: g, label: l, col: c, r: 1.2 }; });

R.onReset(() => { setDecay(0); salsK = -1; SALS.visible = false; o2rate = .5; for (const k in CL) { CL[k].visible = false; CL[k].position.copy(CL[k].userData.home); } for (const b in BINS) { BINS[b].obj.visible = false; BINS[b].n = 0; } });

const CAM_SORT = { t: V(0, .2, 3.2), r: 3.4, dir: V(0, 1, .9), pz: 1.5 };
const CAM_POND = { t: V(-2.2, .3, 1.3), r: 1.8, dir: V(.2, .7, 1) };
R.mira = [
  { t: "Un racó de bosc. Cada tardor hi cauen tones de fulles i branques.", d: "On van a parar totes aquestes restes? Els protagonistes són <b>microscòpics</b>.", btn: 'Comencem' },
  { tap: 'tronc', r: 2.2, t: "Toca el tronc mort.", ok: `<b>Tronc mort.</b> ${INFO.tronc.d}` },
  { tap: 'descomp', r: 1.4, t: "Toca els bolets i la floridura que hi creixen.", ok: `<b>Descomponedors.</b> ${INFO.descomp.d} Al sòl hi ha també milions de <b>bacteris</b> que fan el mateix.` },
  { t: "Fes passar un any al bosc.", custom: (R, S) => R.btn('▶ Passa un any', async () => { await tween(3500, k => setDecay(k), k => k); salsK = 0; SALS.visible = true; S.finish("Les fulles han desaparegut i el tronc s'ha estovat. Els descomponedors les han convertit en <b>sals minerals</b> (els cristalls blaus).", 'Següent'); }) },
  { tap: 'planta', r: 2, t: "Mira cap on van les sals minerals. Toca la planta.", ok: `<b>Planta.</b> ${INFO.planta.d} La matèria torna a començar: és el <b>cicle de la matèria</b>.` },
  { tap: 'estany', cam: CAM_POND, zoom: false, t: "Toca l'aigua de l'estany.", ok: `<b>Algues i cianobacteris.</b> ${INFO.estany.d} Les bombolles són oxigen.` },
  { t: "Sense microorganismes, les restes s'acumularien i les plantes es quedarien sense sals minerals.", btn: 'Anem als reptes →' },
];
/* ── JOC: EL BOSC QUE ES RECICLA ── */
const FX = 14, FR = 3.1;
const fGround = mesh(null, organic(new THREE.CylinderGeometry(FR, FR + .1, .4, 72, 3), .03, 2), { map: soilT, roughness: .95, clearcoat: 0, bumpMap: grain, bumpScale: 2 }); fGround.position.set(FX, -.2, 0); fGround.receiveShadow = true;
const trunkM = new THREE.MeshPhysicalMaterial({ map: bark, color: 0x8a6a4a, roughness: .9, bumpMap: bark, bumpScale: 2 });
const TREES = [[-1.6, -1.2], [0, -1.8], [1.6, -1.2]].map(([x, z], i) => { const g = new THREE.Group(); g.position.set(FX + x, 0, z); W.add(g);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.05, .09, 1, 10).translate(0, .5, 0), trunkM); tr.castShadow = true; g.add(tr);
  const cm = new THREE.MeshPhysicalMaterial({ color: 0x4a9a3a, roughness: .7, flatShading: true, sheen: .3 });
  const crowns = []; for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(organic(new THREE.IcosahedronGeometry(.32, 1), .08, 3 + k), cm); c.position.set(Math.cos(k * 2.1) * .18, .9 + (k % 2) * .18, Math.sin(k * 2.1) * .18); c.castShadow = true; g.add(c); crowns.push(c); }
  return { g, tr, cm, crowns, v: 0 }; });
const FULL = 6;
{ const L = new THREE.DirectionalLight(0xfff0d8, 1.6); L.position.set(FX + 2, 5, 3); L.target.position.set(FX, 0, 0); L.castShadow = true; L.shadow.camera.left = L.shadow.camera.bottom = -4; L.shadow.camera.right = L.shadow.camera.top = 4; W.add(L, L.target); }
const grassM = new THREE.MeshPhysicalMaterial({ color: 0x5a8a3a, roughness: .8, side: THREE.DoubleSide }); { const gr = new THREE.InstancedMesh(new THREE.ConeGeometry(.02, .16, 3).translate(0, .08, 0), grassM, 500); const o = new THREE.Object3D(); for (let k = 0; k < 500; k++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * (FR - .15); o.position.set(FX + Math.cos(a) * r, 0, Math.sin(a) * r); o.rotation.set((Math.random() - .5) * .5, 0, (Math.random() - .5) * .5); o.scale.setScalar(.6 + Math.random()); o.updateMatrix(); gr.setMatrixAt(k, o.matrix); } W.add(gr); }
function setTree(T, v) { T.v = v; const k = v / FULL; T.tr.scale.set(.6 + k * .9, .45 + k * 1.1, .6 + k * .9); T.crowns.forEach((c, i) => { c.position.y = (.9 + (i % 2) * .18) * (.45 + k * 1.1); c.scale.setScalar(.35 + k * .85); }); T.cm.color.setHSL(.3, .35 + k * .2, .22 + k * .05); }
const lvM2 = new THREE.MeshPhysicalMaterial({ color: 0xb0682a, roughness: .75, side: THREE.DoubleSide, bumpMap: grain, bumpScale: 1 });
const fruitM = microMat(0xb8402a, { roughness: .4, bumpScale: 1 });
function mkDebris(kind) { const g = new THREE.Group();
  if (kind === 'fulles') { for (let k = 0; k < 9; k++) { const l = new THREE.Mesh(leafGeo(.3, .13, .05), lvM2.clone()); l.material.color.offsetHSL((Math.random() - .5) * .04, 0, (Math.random() - .5) * .1); l.position.set((Math.random() - .5) * .3, .03 + k * .012, (Math.random() - .5) * .3); l.rotation.set(-Math.PI / 2 + (Math.random() - .5) * .4, 0, Math.random() * 6.28); l.castShadow = true; g.add(l); } }
  else if (kind === 'fusta') { const b = new THREE.Mesh(organic(new THREE.CylinderGeometry(.11, .13, .7, 20, 4).rotateZ(Math.PI / 2), .03, 4), new THREE.MeshPhysicalMaterial({ map: bark, roughness: .9, bumpMap: bark, bumpScale: 3 })); b.position.y = .12; b.rotation.y = Math.random() * 3; b.castShadow = true; g.add(b); }
  else { for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(organic(new THREE.SphereGeometry(.09, 20, 14), .03, 5 + k), fruitM.clone()); f.position.set((k - 1) * .14, .08, (k % 2) * .1); f.castShadow = true; g.add(f); } }
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .4, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .15; g.add(hit); g.userData.hit = hit; return g; }
const fuzzM = new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 1, transparent: true, opacity: .85 });
const bactM = new THREE.MeshPhysicalMaterial({ color: 0x8ad06a, roughness: .6, emissive: 0x2a6a1a, emissiveIntensity: .3, transparent: true, opacity: .9 });
function mkWorkers(tool) { const g = new THREE.Group(); const geo = tool === 'fong' ? new THREE.CylinderGeometry(.006, .006, .14, 4) : new THREE.CapsuleGeometry(.012, .03, 2, 6);
  for (let k = 0; k < (tool === 'fong' ? 40 : 30); k++) { const m = new THREE.Mesh(geo, tool === 'fong' ? fuzzM : bactM); m.position.set((Math.random() - .5) * .45, .08 + Math.random() * .12, (Math.random() - .5) * .45); m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); g.add(m); }
  if (tool === 'fong') for (let k = 0; k < 2; k++) { const b = bolet({ s: .14 }); b.position.set((k - .5) * .25, 0, .1); g.add(b); }
  return g; }
const XT = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.045), microMat(0x7ad0ff, { bumpMap: null, emissive: 0x3a8ac0, emissiveIntensity: .7 }), 60); XT.count = 0; XT.frustumCulled = false; W.add(XT);
const fhud = document.createElement('div'); fhud.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:9;display:none;gap:16px;padding:8px 16px;border-radius:14px;background:rgba(4,16,14,.88);border:2px solid var(--te);font-weight:700;font-size:16px;color:#e8fff9;pointer-events:none;white-space:nowrap'; document.body.appendChild(fhud);
const TOOLS = { bac: ['🦠 Bacteris', 1], fong: ['🍄 Fongs', 2] };
const SPEED = { fulles: { bac: 2.5, fong: 4 }, fruita: { bac: 2, fong: 3.5 }, fusta: { bac: 0, fong: 5 } };
const FROUNDS = {
  f1: { t: "Repte 1 · És tardor i cauen <b>fulles</b>. Fes créixer els <b>3 arbres</b>: toca cada pila de fulles per posar-hi descomponedors.", kinds: ['fulles'], tools: ['bac'], dur: 60 },
  f2: { t: "Repte 2 · Ara també cauen <b>branques</b> i <b>fruita</b>. Tria bé qui envies a cada resta.", kinds: ['fulles', 'fusta', 'fruita', 'fusta'], tools: ['bac', 'fong'], dur: 75 },
};
const F = { on: false, tool: 'bac', spores: 5, debris: [], xt: [], spawnT: 0, t: 0, K: null, wrong: 0 };
const SPOTS = []; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + .3, r = 1.3 + (k % 3) * .55; SPOTS.push(V(FX + Math.cos(a) * r, 0, Math.sin(a) * r * .9 + .5)); }
function fClean() { F.debris.forEach(d => { W.remove(d.g); if (d.w) W.remove(d.w); }); F.debris = []; F.xt = []; XT.count = 0; }
function fReset(K) { fClean(); F.K = K; F.tool = K.tools[0]; F.spores = 5; F.t = K.dur; F.spawnT = .2; F.wrong = 0; TREES.forEach(T => setTree(T, 0)); }
function spawnDebris() { const free = SPOTS.filter(p => !F.debris.some(d => d.p.distanceTo(p) < .4)); if (!free.length || F.debris.length >= 6) return;
  const p = free[Math.floor(Math.random() * free.length)]; const kind = F.K.kinds[Math.floor(Math.random() * F.K.kinds.length)]; const g = mkDebris(kind); g.scale.setScalar(1.4); g.position.copy(p).add(V(0, 1.5, 0)); W.add(g);
  const d = { g, p, kind, st: 'new', k: 0 }; F.debris.push(d); tween(500, k => { g.position.y = 1.5 * (1 - k) * (1 - k); }); }
function nearestTree(p) { let best = null, bd = 1e9; TREES.forEach(T => { if (T.v >= FULL) return; const dd = T.g.position.distanceTo(p); if (dd < bd) { bd = dd; best = T; } }); return best; }
function fTick(dt, t) {
  F.t -= dt; F.spores = Math.min(5, F.spores + dt * .6); F.spawnT -= dt; if (F.spawnT <= 0) { spawnDebris(); F.spawnT = 2.6; }
  for (const d of [...F.debris]) {
    if (d.st === 'dec') { d.k += dt / d.dur; const k = Math.min(1, d.k); d.g.children.forEach(c => { if (c !== d.g.userData.hit) { c.scale.setScalar(Math.max(.001, 1 - k * .95)); } });
      if (k >= 1) { W.remove(d.g); W.remove(d.w); F.debris.splice(F.debris.indexOf(d), 1); for (let i = 0; i < 3; i++) { const T = nearestTree(d.p); if (T) F.xt.push({ a: d.p.clone().add(V((Math.random() - .5) * .3, .05, (Math.random() - .5) * .3)), T, u: -i * .15 }); } } }
    else if (d.st === 'bad') { d.k -= dt; if (d.k <= 0) { W.remove(d.w); d.w = null; d.st = 'new'; } }
  }
  for (const x of [...F.xt]) { x.u += dt * .7; if (x.u >= 1) { F.xt.splice(F.xt.indexOf(x), 1); if (x.T.v < FULL) { setTree(x.T, x.T.v + 1); tween(250, k => x.T.g.scale.setScalar(1 + Math.sin(k * Math.PI) * .06)); } } }
  const o = new THREE.Object3D(); XT.count = F.xt.length; F.xt.forEach((x, i) => { const u = Math.max(0, x.u), b = x.T.g.position; o.position.lerpVectors(x.a, b, u); o.position.y = -.05 + Math.sin(u * Math.PI) * .12 + (x.u < 0 ? -1 : 0); o.rotation.set(t * 2, t * 3, 0); o.scale.setScalar(x.u < 0 ? .001 : 1); o.updateMatrix(); XT.setMatrixAt(i, o.matrix); }); XT.instanceMatrix.needsUpdate = true;
  const done = TREES.filter(T => T.v >= FULL).length;
  fhud.innerHTML = `<span>🌳 ${done}/3</span><span>Espores ${'●'.repeat(Math.floor(F.spores))}${'○'.repeat(5 - Math.floor(F.spores))}</span><span>⏱ ${Math.max(0, Math.ceil(F.t))} s</span>`;
  if (done === 3 || F.t <= 0) fEnd(done);
}
let F_STEP = null;
function fEnd(done) { F.on = false; fhud.style.display = 'none'; R.controls.enabled = true; const st = done === 3 ? (F.t > F.K.dur * .3 ? 3 : 2) : done >= 1 ? 1 : 0;
  const lesson = F.K.tools.length === 1 ? "Els <b>descomponedors</b> transformen les restes en <b>sals minerals</b>, i les arrels dels arbres les aprofiten per créixer." : `La <b>fusta</b> és molt dura: només els <b>fongs</b> la poden descompondre.${F.wrong ? ` Has enviat bacteris a la fusta ${F.wrong} cops.` : ''} Fulles i fruita les descomponen tots dos, però els bacteris són més ràpids.`;
  document.getElementById('chips').innerHTML = '<button class="ch" id="again">↻ Torna-ho a provar</button>'; document.getElementById('again').onclick = () => R.runStep(R.fes.indexOf(F_STEP));
  F_STEP.st.finish(`<b style="font-size:22px;color:var(--am)">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</b> · ${done} de 3 arbres crescuts<br>${lesson}`); }
R.on((dt, t) => { if (F.on) fTick(dt, t); });
function fStep(id) { const K = FROUNDS[id]; const step = { t: K.t, cam: { t: V(FX, .2, -.2), r: 3.9, dir: V(0, 1.15, 1) },
  enter: () => fReset(K), leave: () => { F.on = false; fhud.style.display = 'none'; R.controls.enabled = true; },
  custom: (R, St) => { step.st = St; F_STEP = step; const chips = document.getElementById('chips');
    const draw = () => { chips.innerHTML = (K.tools.length > 1 ? K.tools.map(k => `<button class="ch sm ${F.tool === k ? 'pick' : ''}" data-t="${k}">${TOOLS[k][0]} · ${TOOLS[k][1]}●</button>`).join('') : '') + (F.on ? '' : '<button class="ch" id="fstart" style="border-color:var(--am)">▶ Comença</button>');
      chips.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { F.tool = b.dataset.t; draw(); });
      const go = document.getElementById('fstart'); if (go) go.onclick = () => { F.on = true; R.controls.enabled = false; fhud.style.display = 'flex'; R.say(''); draw(); }; };
    R.say(K.tools.length > 1 ? 'Bacteris: barats i ràpids. Fongs: costen més, però poden amb tot.' : 'Cada pila que toques gasta una espora. Les espores es recarreguen soles.'); draw(); } };
  return step; }
R.renderer.domElement.addEventListener('pointerdown', e => { if (!F.on) return; e.stopImmediatePropagation(); const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), R.camera);
  const hits = ray.intersectObjects(F.debris.filter(d => d.st === 'new').map(d => d.g.userData.hit)); if (!hits.length) return; const d = F.debris.find(x => x.g.userData.hit === hits[0].object);
  const cost = TOOLS[F.tool][1]; if (F.spores < cost) { R.say('<b style="color:var(--rd)">No et queden espores.</b> Espera un moment.'); return; } F.spores -= cost;
  d.w = mkWorkers(F.tool); d.w.position.copy(d.p); W.add(d.w); d.w.scale.setScalar(.01); tween(300, k => d.w.scale.setScalar(k * 1.4));
  const sp = SPEED[d.kind][F.tool]; if (!sp) { F.wrong++; d.st = 'bad'; d.k = 1.5; R.say('<b style="color:var(--rd)">Els bacteris no poden amb la fusta!</b> Necessites fongs.'); return; }
  d.st = 'dec'; d.k = 0; d.dur = sp; }, true);
R.F = F; R.TREES = TREES;
R.onReset(() => { F.on = false; fhud.style.display = 'none'; fClean(); });
R.fes = [ fStep('f1'), fStep('f2'),
  { t: "Repte 3: ordena el cicle de la matèria al bosc. Toca els passos en ordre.", cam: { t: V(0, .3, 0), r: 4.2, dir: V(.3, 1, 1) }, order: { items: ['La planta fabrica matèria orgànica', 'Un animal se la menja', 'Queden restes i excrements', 'Fongs i bacteris els descomponen', 'Les sals minerals tornen al sòl'],
    onStep: async (R, i) => { if (i === 3) await tween(1500, k => setDecay(k)); if (i === 4) { salsK = 0; SALS.visible = true; } }, ok: "<b>✓ Un cicle tancat:</b> la matèria no s'acaba mai, es recicla." } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Què passaria al bosc si desapareguessin tots els fongs i bacteris descomponedors?", o: ["Les restes s'acumularien i el sòl perdria sals minerals", "Els arbres creixerien més ràpid", "No passaria res"], a: "Les restes s'acumularien i el sòl perdria sals minerals", e: "Sense descomponedors, el cicle de la matèria s'atura." },
    { q: "Planten mongetes en terra normal i en terra esterilitzada (sense bacteris). On creixen millor?", o: ['A la terra normal', 'A la terra esterilitzada', 'Igual'], a: 'A la terra normal', e: "A la terra hi ha bacteris beneficiosos que ajuden les plantes (sals minerals, nitrogen)." },
  ] },
];
R.quiz = [
  { q: "Quin d'aquests és un benefici dels microorganismes per a la natura?", o: ["Descomponen les restes i reciclen la matèria", "Fan que les fulles no caiguin", "Fan ploure"], a: 0, e: "Són els recicladors de la natura." },
  { q: "Per què les algues són tan importants per a la vida a la Terra?", o: ["Fan la fotosíntesi i produeixen molt oxigen", "Mengen els bacteris dolents", "Fan que l'aigua sigui salada"], a: 0, e: "Les algues i els cianobacteris del mar fan una gran part de l'oxigen." },
  { q: "Quin paper fan els fongs i bacteris descomponedors al cicle de la matèria?", o: ["Transformen la matèria orgànica morta en sals minerals", "Fabriquen matèria orgànica amb la llum", "Mengen animals vius"], a: 0, e: "Les sals minerals tornen a les plantes." },
];
R.obs = { types: [
  { n: 'Bosc', list: ['tronc', 'fulles', 'descomp', 'planta'], title: 'El bosc', intro: 'Qui recicla la matèria.' },
  { n: 'Estany', cam: CAM_POND, list: ['estany'], title: "L'estany", intro: 'Algues i cianobacteris fan oxigen.' },
] };
R.start();
