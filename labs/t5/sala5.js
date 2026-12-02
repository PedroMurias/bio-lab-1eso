import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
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
R.fes = [
  { t: "Repte 1: ordena el cicle de la matèria al bosc. Toca els passos en ordre.", order: { items: ['La planta fabrica matèria orgànica', 'Un animal se la menja', 'Queden restes i excrements', 'Fongs i bacteris els descomponen', 'Les sals minerals tornen al sòl'],
    onStep: async (R, i) => { if (i === 3) await tween(1500, k => setDecay(k)); if (i === 4) { salsK = 0; SALS.visible = true; } }, ok: "<b>✓ Un cicle tancat:</b> la matèria no s'acaba mai, es recicla." } },
  { t: "Repte 2: arrossega cada ésser a la safata del seu paper.", cam: CAM_SORT, enter: () => { for (const k in CL) CL[k].visible = true; }, sort: {
    y: .05, items: [{ k: 'rAlga', ans: 'prod', why: "L'alga té clorofil·la: fa la fotosíntesi." }, { k: 'rCiano', ans: 'prod', why: 'Els cianobacteris fan la fotosíntesi.' }, { k: 'rBolet', ans: 'desc', why: 'Els fongs no fan la fotosíntesi: s\'alimenten de restes.' }, { k: 'rBact', ans: 'desc', why: 'Aquest bacteri del sòl s\'alimenta de restes mortes.' }, { k: 'rFlor', ans: 'desc', why: 'La floridura és un fong: descompon.' }],
    bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n % 3 - 1) * .6, .1, (Math.floor(n / 3) - .3) * .5)) } },
  { t: "Repte 3: dona llum a l'estany perquè les algues facin més oxigen.", cam: CAM_POND, slider: { min: 0, max: 100, val: 10, fmt: v => `llum ${v}%`,
    on: (R, v) => { o2rate = v / 100 * 1.6; R.scene.environmentIntensity = .2 + v / 100 * .5; }, goal: v => v >= 85, ok: "<b>✓ Més llum, més fotosíntesi, més oxigen!</b> A les fosques, les algues no en fan." } },
  { t: "Repte 4: pensa-hi.", choice: [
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
