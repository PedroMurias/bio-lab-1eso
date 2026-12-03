import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=11';
import { organic, grain } from '../../lib/bio3d.js';
import { bolet, miceli, floridura, llevat, microMat } from '../../lib/microbes.js';
import { detectiveSteps, microView } from '../../lib/games.js';

const INFO = {
  barret: { n: 'Barret', d: "La part de dalt del bolet. El bolet és només el «fruit» del fong: serveix per fer <b>espores</b>.", col: '#b06a3a' },
  lamines: { n: 'Làmines', d: "Sota el barret: aquí es formen milions d'<b>espores</b>, que el vent escampa per fer fongs nous.", col: '#d8b89a' },
  peu: { n: 'Peu', d: "Aguanta el barret enlaire perquè les <b>espores</b> arribin més lluny.", col: '#eee0c8' },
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
/* ── DETECTIU DELS FONGS ── */
const DX = -6;
const dTable = mesh(null, new THREE.BoxGeometry(3.4, .12, 2.4), { color: 0x6a4a30, roughness: .6, clearcoat: .2, bumpMap: grain, bumpScale: 1 }); dTable.position.set(DX, -.06, 0);
const SMP = {};
SMP.taronja = (() => { const g = new THREE.Group(); const o = new THREE.Mesh(organic(new THREE.SphereGeometry(.42, 40, 24), .01, 12), microMat(0xe8862a, { bumpScale: 2 })); o.position.y = .42; g.add(o); const f = floridura({ n: 160, R: .3, col: 0x5a8a4a }); f.position.set(.08, .8, .12); f.rotation.x = -.35; f.scale.setScalar(.4); g.add(f); return g; })();
SMP.llevat = (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.42, .36, .2, 40), microMat(0xe8eef0, { bumpMap: null, roughness: .3 })); b.position.y = .1; g.add(b); const pw = new THREE.Mesh(organic(new THREE.SphereGeometry(.34, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), .02, 12), microMat(0xe0c890, { roughness: 1, bumpScale: 4 })); pw.position.y = .18; pw.scale.y = .35; g.add(pw); return g; })();
SMP.bolet = (() => { const b = bolet({ s: .55, cut: false }); b.traverse(m => { if (m.material?.color && m.material.color.getHex() === 0xb06a3a) m.material = microMat(0xf2ece0); }); return b; })();
for (const k in SMP) { SMP[k].position.set(DX, 0, 0); SMP[k].visible = false; W.add(SMP[k]); }
const dBubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(.02, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .8, roughness: 0, transparent: true }), 50); dBubbles.visible = false; W.add(dBubbles); let dbT = 0;
R.on((dt, t) => { if (dbT > 0) { dbT -= dt; const d = new THREE.Object3D(); for (let i = 0; i < 50; i++) { const ph = (t * .6 + i * .31) % 1; d.position.set(DX + Math.cos(i * 2.4) * .3 * Math.sqrt(i / 50), .25 + ph * .3, Math.sin(i * 2.4) * .3 * Math.sqrt(i / 50)); d.scale.setScalar(.5 + ph); d.updateMatrix(); dBubbles.setMatrixAt(i, d.matrix); } dBubbles.instanceMatrix.needsUpdate = true; if (dbT <= 0) dBubbles.visible = false; } });
const MV = microView();
const DRAW = {
  hifes: g => { g.strokeStyle = 'rgba(90,120,80,.8)'; g.lineWidth = 4; for (let i = 0; i < 14; i++) { g.beginPath(); let x = Math.random() * 320, y = Math.random() * 320; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - .5) * 120; y += (Math.random() - .5) * 120; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 10; i++) { const x = 40 + Math.random() * 240, y = 40 + Math.random() * 240; g.fillStyle = '#4a7a3a'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(x + Math.cos(k) * 12, y + Math.sin(k * 1.3) * 12, 5, 0, 7); g.fill(); } } },
  llevats: g => { for (let i = 0; i < 26; i++) { const x = 30 + Math.random() * 260, y = 30 + Math.random() * 260; g.fillStyle = 'rgba(200,170,110,.85)'; g.strokeStyle = '#8a6a3a'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 16, 20, Math.random() * 3, 0, 7); g.fill(); g.stroke(); if (i % 3 === 0) { g.beginPath(); g.ellipse(x + 16, y - 18, 8, 9, 0, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } },
  espores: g => { g.fillStyle = '#f8f8f0'; g.fillRect(0, 0, 320, 320); g.strokeStyle = 'rgba(90,60,40,.75)'; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; g.beginPath(); g.moveTo(160 + Math.cos(a) * 26, 160 + Math.sin(a) * 26); g.lineTo(160 + Math.cos(a) * 140, 160 + Math.sin(a) * 140); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(160, 160, 24, 0, 7); g.fill(); },
  lamines: g => { g.fillStyle = '#efe4d4'; g.fillRect(0, 0, 320, 320); g.strokeStyle = '#b89a7a'; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.beginPath(); g.moveTo(160 + Math.cos(a) * 30, 160 + Math.sin(a) * 30); g.lineTo(160 + Math.cos(a) * 150, 160 + Math.sin(a) * 150); g.stroke(); } },
  miceli: g => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, 320, 320); g.strokeStyle = 'rgba(245,240,228,.9)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { g.beginPath(); let x = 160, y = 40; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (Math.random() - .5) * 90; y += 30 + Math.random() * 20; g.lineTo(x, y); } g.stroke(); } },
};
const D_TESTS = [['lupa', 'Mirar amb la lupa'], ['micro', 'Microscopi'], ['sucre', 'Aigua tèbia i sucre'], ['tall', 'Tallar-lo'], ['espores', 'Deixar-lo sobre un paper'], ['terra', 'Mirar sota terra'], ['tastar', 'Tastar-lo']];
const D_CASES = [
  { id: 'taronja', story: "Cas 1 · Una taronja oblidada a la nevera té una taca verda i pelussosa. Què és?", opts: ['Floridura', 'Llevat', 'Bolet', 'Bacteris'], ans: 'Floridura', key: ['micro', 'lupa'],
    R: { lupa: 'Pèls finíssims amb boletes verdes a la punta.', micro: 'Fils llargs (<b>hifes</b>) i munts d\'<b>espores</b>.', sucre: 'No passa res.', tall: 'La taronja està tova per dins.', espores: 'Deixa una pols verda.', terra: 'No és a terra.' },
    win: "És una <b>floridura</b>: un fong pluricel·lular fet d'<b>hifes</b>. Algunes, com el <i>Penicillium</i>, fabriquen antibiòtics.", bad: { Bacteris: "Els bacteris no fan fils ni espores verdes visibles." } },
  { id: 'llevat', story: "Cas 2 · Al forn de pa fan servir aquesta pols beix per fer la massa. Què hi ha a dins?", opts: ['Floridura', 'Llevat', 'Bolet', 'Bacteris'], ans: 'Llevat', key: ['micro', 'sucre'],
    R: { lupa: 'Només es veu una pols.', micro: '<b>Cèl·lules ovalades soltes</b>, algunes amb una gemma (s\'estan reproduint).', sucre: '<b>Fa bombolles de CO₂!</b> Està viu i fermenta el sucre.', tall: 'És pols, no es pot tallar.', espores: 'No deixa cap dibuix.', terra: 'No ve de terra.' },
    win: "És <b>llevat</b>, un fong <b>unicel·lular</b>. Fermenta el sucre i el CO₂ infla el pa.", bad: { Bacteris: "Les cèl·lules tenen nucli i fan gemmes: són fongs." } },
  { id: 'bolet', story: "Cas 3 · Al bosc, la Laia troba això sota un pi. Vol saber què és abans de fer res.", opts: ['Floridura', 'Llevat', 'Bolet', 'Planta'], ans: 'Bolet', key: ['tall', 'espores', 'terra'],
    R: { lupa: 'Barret, peu i làmines sota el barret.', micro: 'Fils (hifes) molt atapeïts.', sucre: 'No passa res.', tall: '<b>Làmines</b> sota el barret i un peu: és un cos fructífer.', espores: 'Deixa un dibuix d\'<b>espores</b> en forma d\'estrella.', terra: 'Sota terra hi ha una xarxa blanca: el <b>miceli</b>.' },
    win: "És un <b>bolet</b>: el «fruit» d'un fong que viu sota terra com a miceli. I <b>no s'ha de tastar mai</b> si no el coneix un expert.", bad: { Planta: "No té fulles ni clorofil·la: no és una planta." } },
];
async function dAnim(k, c) {
  const S = SMP[c.id];
  if (k === 'lupa') { MV.hide(); await R.camTo(S.position.clone().add(V(0, .55, 0)), 1.25, 700, V(0, 1, .9)); return; }
  if (k === 'micro') { MV.show(c.id === 'llevat' ? DRAW.llevats : DRAW.hifes, 'Microscopi · 400×'); await R.wait(400); return; }
  if (k === 'sucre') { MV.hide(); if (c.id === 'llevat') { dBubbles.visible = true; dbT = 3.5; } await R.wait(1200); return; }
  if (k === 'tall') { if (c.id === 'bolet') MV.show(DRAW.lamines, 'Sota el barret'); await R.wait(300); return; }
  if (k === 'espores') { if (c.id === 'bolet') MV.show(DRAW.espores, 'Empremta d\'espores'); await R.wait(300); return; }
  if (k === 'terra') { if (c.id === 'bolet') MV.show(DRAW.miceli, 'Sota terra'); await R.wait(300); return; }
}
const CAM_D = { t: V(DX, .45, 0), r: 1.6, dir: V(0, .45, 1) };
R.onReset(() => { MV.hide(); for (const k in SMP) SMP[k].visible = false; });
R.fes = [
  ...detectiveSteps(R, { cases: D_CASES, tests: D_TESTS, max: 3, cam: CAM_D, sample: c => SMP[c.id], sampleDy: 1.0,
    forbidden: { tastar: "Tastar un fong desconegut? <b>Mai!</b> Alguns bolets són mortals. (−1 estrella)" },
    enter: c => { MV.hide(); for (const k in SMP) SMP[k].visible = k === c.id; }, leave: () => { MV.hide(); for (const k in SMP) SMP[k].visible = false; }, anim: dAnim }),
  { t: "Últim repte: decideix.", cam: CAM_K, choice: [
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
