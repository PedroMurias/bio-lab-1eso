import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { organic, grain } from '../../lib/bio3d.js';
import { bolet, miceli, floridura, llevat, microMat } from '../../lib/microbes.js';

const INFO = {
  barret: { n: 'Barret', d: "La part de dalt del bolet. El bolet és només el «fruit» del fong: serveix per fer <b>espores</b>.", col: '#b06a3a' },
  lamines: { n: 'Làmines', d: "Sota el barret: aquí es formen milions d'<b>espores</b>, que el vent escampa per fer fongs nous.", col: '#d8b89a' },
  peu: { n: 'Peu', d: "Aguanta el barret enlaire perquè les espores arribin més lluny.", col: '#eee0c8' },
  miceli: { n: 'Miceli', g: 'El fong de veritat', d: "Xarxa de fils prims (<b>hifes</b>) sota terra. Absorbeix l'aliment de les restes mortes: el fong és <b>heteròtrof</b> i <b>sapròfit</b>.", col: '#f4efe4' },
  pa: { n: 'Pa florit', g: 'Floridura', d: "La <b>floridura</b> és un fong pluricel·lular fet d'hifes. Creix sobre el menjar en llocs <b>humits i calents</b>.", col: '#4a6a3a' },
  llevat: { n: 'Llevat', g: 'Fong unicel·lular', d: "Fong d'una sola cèl·lula. <b>Fermenta</b> el sucre i desprèn diòxid de carboni (CO₂): les bombolles inflen la massa del pa.", col: '#e8d6a8' },
  massa: { n: 'Massa de pa', d: "Farina, aigua i una mica de sucre.", col: '#f0dcb0' },
  // per classificar
  cLlevat: { n: 'Llevat de forner', col: '#e8d6a8' }, cTaronja: { n: 'Taronja florida', col: '#5a8a4a' }, cXamp: { n: 'Xampinyó', col: '#eee0c8' }, cRov: { n: 'Rovelló', col: '#d0702a' }, cPa: { n: 'Floridura del pa', col: '#4a6a3a' },
};
const R = room({
  unit: 't5', sala: 'sala4', unitName: 'Moneres, protoctists i fongs', title: 'Els fongs',
  how: ['Un bolet tallat per la meitat i el que hi ha sota terra.', 'Fes pa amb llevat i classifica fongs.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: bolet, floridura i llevat.'],
  bg: 0x0c1410, info: INFO, view: { t: V(0, .7, 0), r: 3.0, dir: V(.3, .45, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0c1410, 14, 30);
R.key.position.set(4, 9, 5);

/* terra del bosc tallada */
const soilT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a3020'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${30 + Math.random() * 60},${20 + Math.random() * 40},${10 + Math.random() * 20},.6)`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 4); } });
const clip = new THREE.Plane(V(0, 0, -1), .0);
const soil = mesh(null, new THREE.BoxGeometry(3, 1, 2.4), { map: soilT, roughness: .95, clearcoat: 0, side: THREE.DoubleSide, clippingPlanes: [clip], bumpMap: grain, bumpScale: 2 }); soil.position.y = -.5;
R.renderer.localClippingEnabled = true;
// fullaraca a sobre
const leafM = microMat(0x8a5a2a, { roughness: .8, clearcoat: 0, side: THREE.DoubleSide, clippingPlanes: [clip] });
const leaves = new THREE.InstancedMesh(new THREE.CircleGeometry(.09, 6).scale(1.6, 1, 1), leafM, 140); { const d = new THREE.Object3D(); for (let k = 0; k < 140; k++) { d.position.set((Math.random() - .5) * 2.9, .01 + Math.random() * .02, (Math.random() - .5) * 2.3); d.rotation.set(-Math.PI / 2 + (Math.random() - .5) * .4, 0, Math.random() * 6); d.updateMatrix(); leaves.setMatrixAt(k, d.matrix); leaves.setColorAt(k, new THREE.Color().setHSL(.07 + Math.random() * .05, .5, .2 + Math.random() * .15)); } } W.add(leaves);
// bolet
const bol = bolet({ s: .8 }); bol.rotation.y = -Math.PI / 2; W.add(bol);
R.part('barret', bol.userData.parts.cap); bol.userData.parts.cap.userData.dy = .5;
R.part('lamines', bol.userData.parts.gills); bol.userData.parts.gills.userData.dy = -.1;
R.part('peu', bol.userData.parts.stem); bol.userData.parts.stem.userData.dy = 0;
bol.traverse(m => { if (m.isMesh && !m.userData.part) m.userData.part = 'barret'; });
// miceli sota terra
const mic = miceli({ n: 60, R: 1.3 }); mic.position.y = -.08; W.add(mic); mic.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.clippingPlanes = []; } });
const micAnchor = new THREE.Object3D(); micAnchor.position.set(.5, -.25, .2); W.add(micAnchor); R.objs.miceli = micAnchor; micAnchor.userData.dy = 0; mic.traverse(m => { if (m.isMesh) m.userData.part = 'miceli'; });
// espores
const SP = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 6, 4), new THREE.MeshBasicMaterial({ color: 0xe8c8a0 }), 300); SP.visible = false; W.add(SP);
const spP = Array.from({ length: 300 }, () => ({ p: V(), v: V() }));
let spores = 0;
function releaseSpores() { spores = 4; SP.visible = true; spP.forEach(s => { const a = Math.random() * 6.28, r = Math.random() * .5; s.p.set(Math.cos(a) * r, .9, Math.sin(a) * r); s.v.set((Math.random() - .3) * .5, -.15 - Math.random() * .2, (Math.random() - .5) * .5); }); }

/* cuina: pa florit i massa amb llevat (x = 4) */
const KX = 4.2;
const table = mesh(null, new THREE.BoxGeometry(3.2, .12, 3.4), { color: 0x6a4a30, roughness: .6, clearcoat: .2, bumpMap: grain, bumpScale: 1 }); table.position.set(KX, -.06, 0);
const crumbT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ecd8a8'; g.fillRect(0, 0, w, h); for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(160,120,60,${Math.random() * .35})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 4, 0, 7); g.fill(); } });
const bread = new THREE.Group(); bread.position.set(KX - .6, 0, -.8); W.add(bread);
{ const sh = new THREE.Shape(); sh.moveTo(-.5, 0); sh.lineTo(.5, 0); sh.lineTo(.5, .7); sh.quadraticCurveTo(.55, 1, 0, 1); sh.quadraticCurveTo(-.55, 1, -.5, .7); sh.closePath();
  const sl = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: true, bevelSize: .03, bevelThickness: .02, bevelSegments: 2 }), [new THREE.MeshPhysicalMaterial({ map: crumbT, roughness: .9 }), new THREE.MeshPhysicalMaterial({ color: 0x9a5a22, roughness: .8 })]);
  sl.rotation.x = -Math.PI / 2; sl.castShadow = true; bread.add(sl);
  const fl = floridura({ n: 90, R: .22 }); fl.position.set(.15, .15, -.55); bread.add(fl);
  const fl2 = floridura({ n: 40, R: .12, col: 0x3a5a7a }); fl2.position.set(-.25, .15, -.3); bread.add(fl2); }
bread.userData.dy = .5; R.part('pa', bread);
// bol amb massa
const bowl = new THREE.Group(); bowl.position.set(KX + .6, 0, .2); W.add(bowl);
{ const prof = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI / 2; prof.push(new THREE.Vector2(Math.sin(a) * .55 + .05, .55 - Math.cos(a) * .5)); }
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), microMat(0xe8eef0, { bumpMap: null, roughness: .2, side: THREE.DoubleSide })); b.castShadow = true; bowl.add(b); }
const doughM = microMat(0xf0dcb0, { roughness: .85, clearcoat: 0, bumpScale: 1.5 });
const dough = new THREE.Mesh(organic(new THREE.SphereGeometry(.42, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), .02, 4), doughM); dough.position.y = .18; dough.scale.y = .6; bowl.add(dough);
bowl.userData.dy = .8; R.part('massa', bowl);
const BUB = new THREE.InstancedMesh(new THREE.SphereGeometry(.02, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .5, roughness: 0 }), 40); BUB.visible = false; bowl.add(BUB);
// llevat (pastilla)
const yeast = new THREE.Group(); yeast.position.set(KX + .9, .06, 1.3); W.add(yeast);
{ const c = new THREE.Mesh(organic(new THREE.BoxGeometry(.3, .14, .22, 6, 4, 6), .01, 8), microMat(0xd8c08a, { roughness: .9, clearcoat: 0, bumpScale: 3 })); c.castShadow = true; yeast.add(c);
  const cells = new THREE.Group(); for (let k = 0; k < 5; k++) { const l = llevat({ r: .05, bud: k % 2 === 0 }); l.position.set((k - 2) * .13, .35, 0); cells.add(l); } cells.visible = false; yeast.add(cells); yeast.userData.cells = cells; }
yeast.userData.grab = .45; yeast.userData.dy = .3; R.part('llevat', yeast);
let rise = 0, yeastIn = false;
function setRise(h) { rise = h; dough.scale.set(1 + h * .12, .6 + h * .35, 1 + h * .12); BUB.visible = yeastIn && h > .05; }

/* fongs per classificar (z = 3.4) */
const CL = {};
const cAdd = (k, ob, x) => { ob.position.set(x, .12, 2.0); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .5; ob.visible = false; W.add(ob); R.part(k, ob); CL[k] = ob; };
cAdd('cLlevat', (() => { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const l = llevat({ r: .09 }); l.position.set((k % 2 - .5) * .22, .1, (Math.floor(k / 2) - .5) * .22); g.add(l); } return g; })(), -1.6);
cAdd('cTaronja', (() => { const g = new THREE.Group(); const o = new THREE.Mesh(organic(new THREE.SphereGeometry(.22, 32, 20), .008, 12), microMat(0xe8862a, { bumpScale: 2 })); o.position.y = .1; g.add(o); const f = floridura({ n: 50, R: .12, col: 0x5a8a4a }); f.position.y = .3; g.add(f); return g; })(), -.8);
cAdd('cXamp', (() => { const b = bolet({ s: .28, cut: false }); b.traverse(m => { if (m.material?.color && m.material.color.getHex() === 0xb06a3a) m.material = microMat(0xf2ece0); }); return b; })(), 0);
cAdd('cRov', (() => { const b = bolet({ s: .28, cut: false }); b.traverse(m => { if (m.material?.color && m.material.color.getHex() === 0xb06a3a) m.material = microMat(0xd0702a); }); return b; })(), .8);
cAdd('cPa', (() => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.BoxGeometry(.32, .06, .32), new THREE.MeshPhysicalMaterial({ map: crumbT })); s.position.y = .03; g.add(s); const f = floridura({ n: 40, R: .12 }); f.position.y = .06; g.add(f); return g; })(), 1.6);
const BINS = {}; [['uni', -2.1, 'UNICEL·LULAR', '#e8d6a8'], ['flor', 0, 'FLORIDURA', '#7ab86a'], ['bol', 2.1, 'BOLET', '#d0905a']].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.6, new THREE.Color(c).getHex(), { w: 1.8, d: 1.3 }); g.visible = false; BINS[k] = { obj: g, label: l, col: c, r: 1 }; });

R.on((dt, t) => {
  if (spores > 0) { spores -= dt; const d = new THREE.Object3D(); spP.forEach((s, i) => { s.p.addScaledVector(s.v, dt); s.v.x += dt * .2; d.position.copy(s.p); d.updateMatrix(); SP.setMatrixAt(i, d.matrix); }); SP.instanceMatrix.needsUpdate = true; if (spores <= 0) SP.visible = false; SP.position.copy(bol.position); }
  if (BUB.visible) { const d = new THREE.Object3D(); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = .1 + (i % 5) * .06, y = .2 + ((t * .15 + i * .07) % 1) * .2 * (1 + rise); d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); d.scale.setScalar(.6 + (i % 3) * .3); d.updateMatrix(); BUB.setMatrixAt(i, d.matrix); } BUB.instanceMatrix.needsUpdate = true; }
  if (yeast.userData.cells.visible) yeast.userData.cells.rotation.y += dt * .4;
});
R.onReset(() => { yeastIn = false; setRise(0); yeast.visible = true; yeast.position.set(KX + .9, .06, 1.3); yeast.userData.cells.visible = false; for (const k in CL) { CL[k].visible = false; CL[k].position.copy(CL[k].userData.home); } for (const b in BINS) { BINS[b].obj.visible = false; BINS[b].n = 0; } SP.visible = false; spores = 0; });

const CAM_K = { t: V(KX, .3, .2), r: 2.4, dir: V(0, .8, 1) };
const CAM_SORT = { t: V(0, .2, 2.8), r: 3.6, dir: V(0, .9, 1), pz: 1.5 };
R.mira = [
  { t: "Un bolet del bosc, tallat per la meitat, i la terra de sota.", d: "Els fongs tenen nucli, no tenen clorofil·la i s'alimenten d'altres éssers: formen el regne dels <b>fongs</b>, no són plantes.", btn: 'Comencem' },
  { tap: ['barret', 'lamines', 'peu'], r: 1.4, t: "Toca les tres parts del bolet: barret, làmines i peu.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "Mira què passa sota el barret quan el bolet és madur.", custom: (R, S) => R.btn('▶ Allibera espores', async () => { releaseSpores(); await R.wait(2500); S.finish("Les <b>espores</b> cauen de les làmines i el vent les escampa. On caiguin, pot créixer un fong nou.", 'Següent'); }) },
  { tap: 'miceli', r: 1.8, t: "Però el bolet no és tot el fong. Toca els fils blancs de sota terra.", ok: `<b>Miceli.</b> ${INFO.miceli.d}` },
  { tap: 'pa', cam: CAM_K, zoom: false, t: "A la cuina també hi ha fongs. Toca el pa.", ok: `<b>Floridura.</b> ${INFO.pa.d}` },
  { tap: 'llevat', cam: CAM_K, zoom: false, t: "Toca la pastilla de llevat de forner.", ok: `<b>Llevat.</b> ${INFO.llevat.d}`, onTap: () => { yeast.userData.cells.visible = true; } },
  { t: "Fongs <b>pluricel·lulars</b>: bolets i floridures. Fongs <b>unicel·lulars</b>: llevats. Tots són <b>heteròtrofs</b>.", btn: 'Anem als reptes →', act: () => { yeast.userData.cells.visible = false; } },
];
R.fes = [
  { t: "Repte 1: fes pa. Arrossega el llevat dins de la massa.", cam: CAM_K, drag: { items: 'llevat', to: 'massa', r: .55, y: .06, lift: .4,
    onDrop: async () => { await R.moveTo(yeast, bowl.position.clone().add(V(0, .35, 0)), 300); await tween(400, k => yeast.scale.setScalar(1 - k)); yeast.visible = false; yeast.scale.setScalar(1); yeastIn = true; setRise(.01); },
    ok: "<b>✓ Llevat a la massa.</b> Ara deixa-la reposar en un lloc calentó." } },
  { t: "Repte 2: deixa passar el temps fins que la massa dobli la mida.", cam: CAM_K, slider: { min: 0, max: 3, step: .1, val: 0, fmt: v => `${v.toFixed(1)} h`,
    on: (R, v) => setRise(v / 2.5), goal: v => v >= 2, ok: "<b>✓ La massa s'ha inflat!</b> El llevat ha <b>fermentat</b> el sucre i ha desprès <b>CO₂</b>: són les bombolles que fan el pa esponjós." } },
  { t: "Repte 3: arrossega cada fong a la safata del seu tipus.", cam: CAM_SORT, enter: () => { for (const k in CL) CL[k].visible = true; }, sort: {
    y: .12, items: [{ k: 'cLlevat', ans: 'uni', why: 'El llevat no fa ni bolets ni floridura: és unicel·lular.' }, { k: 'cTaronja', ans: 'flor', why: 'Aquesta capa verda i pelussosa és floridura.' }, { k: 'cXamp', ans: 'bol', why: 'Té barret i peu: és un bolet.' }, { k: 'cRov', ans: 'bol', why: 'Té barret i peu: és un bolet.' }, { k: 'cPa', ans: 'flor', why: 'Això és floridura sobre el pa.' }],
    bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - .5) * .6, .15, 0)) } },
  { t: "Repte 4: decideix.", cam: CAM_K, choice: [
    { q: "Deixem una llesca de pa en un lloc humit i calent durant uns dies. Què passarà?", o: ['Hi creixerà floridura', 'Es tornarà més dur però net', 'Hi creixeran bolets'], a: 'Hi creixerà floridura', e: "Humitat + calor = condicions ideals per a les floridures." },
    { q: "Trobes floridura en un racó del pa de motlle. Què és més prudent?", o: ['Llençar tot el pa', 'Treure el racó i menjar la resta', 'Torrar-lo bé'], a: 'Llençar tot el pa', e: "Les <b>hifes</b> poden haver arribat a tot el pa encara que no es vegin." },
    { q: "Trobes bolets al bosc i no saps quins són.", o: ['No collir-los i consultar un expert', 'Tastar-ne un trosset', 'Si fan bona olor, són bons'], a: 'No collir-los i consultar un expert', e: "Hi ha bolets mortals molt semblants als comestibles." },
  ] },
];
R.quiz = [
  { q: "Per què els fongs no es classifiquen com a plantes?", o: ["Perquè són heteròtrofs i no tenen clorofil·la", "Perquè són més petits", "Perquè viuen sota terra"], a: 0, e: "No fan la fotosíntesi: absorbeixen matèria orgànica d'altres éssers." },
  { q: "Per què la massa de pa amb llevat s'infla?", o: ["El llevat fermenta els sucres i allibera CO₂", "La farina absorbeix aigua i creix", "El llevat fa la fotosíntesi i fa oxigen"], a: 0, e: "Les bombolles de CO₂ queden atrapades a la massa." },
  { q: "Què vol dir que un fong és sapròfit?", o: ["Que s'alimenta de matèria orgànica morta", "Que viu dins d'un animal i el perjudica", "Que fabrica el seu aliment amb llum"], a: 0, e: "Els sapròfits són descomponedors: reciclen restes." },
];
R.obs = { types: [
  { n: 'Bolet', list: ['barret', 'lamines', 'peu', 'miceli'], title: 'El bolet', intro: 'El bolet és el «fruit»; el miceli és el fong.', enter: () => releaseSpores() },
  { n: 'Cuina', cam: CAM_K, list: ['pa', 'llevat', 'massa'], title: 'Fongs a la cuina', intro: 'Floridura i llevat.', enter: () => { yeast.userData.cells.visible = true; } },
] };
R.start();
