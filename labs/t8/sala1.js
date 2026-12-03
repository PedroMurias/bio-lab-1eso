import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { skeleton, mammal, lizard, fish, bird, snail, spider, crab, frog } from '../../lib/animals.js';
import { realify } from '../../lib/real.js';
const rl = (g, k) => (realify(g, k), g);
import { detectiveSteps, microView } from '../../lib/games.js';

const INFO = {
  crani: { n: 'Crani', d: "Caixa d'os que protegeix l'<b>encèfal</b>.", col: '#f0e8d8', r: 1 },
  columna: { n: 'Columna vertebral', d: "Una filera de petits ossos (<b>vèrtebres</b>) que sosté el cos i protegeix la <b>medul·la espinal</b>. Els animals que la tenen són <b>vertebrats</b>.", col: '#f0e8d8', r: 1.6 },
  costelles: { n: 'Costelles', d: "Protegeixen el cor i els pulmons.", col: '#f0e8d8', r: 1.2 },
  extremitats: { n: 'Extremitats', d: "Potes, ales o aletes: en tots els vertebrats tenen <b>ossos</b> per dins.", col: '#f0e8d8', r: 1.2 },
  gat: { n: 'Gat', g: 'Mamífer', d: "Per fora, pell i pèl; per dins, un esquelet d'os articulat que creix amb l'animal (<b>endosquelet</b>).", col: '#c88a4a', r: 1.6 },
  vSar: { n: 'Sargantana', col: '#6a8a4a' }, vCar: { n: 'Cargol', col: '#b8a080' }, vPei: { n: 'Peix', col: '#8a9aa8' }, vAra: { n: 'Aranya', col: '#2a2018' }, vOce: { n: 'Pardal', col: '#8a6a4a' }, vCra: { n: 'Cranc', col: '#d0602a' },
};
const R = room({
  unit: 't8', sala: 'sala1', unitName: 'Els animals vertebrats', title: 'Què és un vertebrat?',
  how: ['Un gat i el seu esquelet, peça a peça.', 'Fes una radiografia i separa vertebrats i invertebrats.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: l\'esquelet.'],
  bg: 0x0c1216, info: INFO, view: { t: V(0, .55, 0), r: 1.5, dir: V(.1, .3, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0c1216, 12, 26);
const top = mesh(null, new THREE.BoxGeometry(6.5, .12, 4.2), { color: 0x2a3438, roughness: .6 }); top.position.y = -.06;
const SK = skeleton({ s: .93 }); SK.position.set(.075, .14, 0); W.add(SK);
for (const k of ['crani', 'columna', 'costelles', 'extremitats']) R.part(k, SK.userData.parts[k]);
SK.userData.parts.columna.userData.anchor = SK.userData.parts.columna.children[10]; SK.userData.parts.costelles.userData.anchor = SK.userData.parts.costelles.children[8]; SK.userData.parts.extremitats.userData.anchor = SK.userData.parts.extremitats.children[1];
for (const k of ['columna', 'costelles', 'extremitats', 'crani']) R.objs[k].userData.dy = .15;
const CAT = mammal({ s: 1.5 }); W.add(CAT); R.part('gat', CAT);
let catM = [], XK = 1; CAT.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; catM.push(m.material); } });
realify(CAT, 'gat').then(h => { if (!h) return;
  // encaixa el gat real amb l'esquelet: mateixa alçada (+ pelatge), morro just davant del crani, potes a terra
  const wb = () => { W.updateMatrixWorld(true); return new THREE.Box3().setFromObject(h, true); };
  let sb = new THREE.Box3().setFromObject(SK), b = wb(); h.scale.multiplyScalar((sb.max.y - sb.min.y) * 1.12 / (b.max.y - b.min.y)); b = wb();
  const x0 = SK.position.x + (sb.max.x - SK.position.x) * 0; SK.scale.x *= (b.max.x - b.min.x) * .97 / (sb.max.x - sb.min.x); W.updateMatrixWorld(true); const sb2 = new THREE.Box3().setFromObject(SK); SK.position.x += sb.max.x - sb2.max.x; W.updateMatrixWorld(true); sb = new THREE.Box3().setFromObject(SK);
  const cs = CAT.getWorldScale(new THREE.Vector3()).x; h.position.x += (sb.max.x + .05 - b.max.x) / cs; h.position.y += (sb.min.y - b.min.y) / cs; h.position.z += ((sb.min.z + sb.max.z) / 2 - (b.min.z + b.max.z) / 2) / cs;
  catM = []; h.traverse(m => { if (m.isMesh) { m.material.transparent = true; catM.push(m.material); } }); xray(XK); });
function xray(k) { XK = k; catM.forEach(m => { m.opacity = 1 - k * .85; m.depthWrite = k < .3; }); SK.visible = k > .05; }
xray(1);
// vertebrats i invertebrats
const SG = new THREE.Group(); SG.visible = false; W.add(SG); const SM = {};
[['vSar', rl(lizard({ s: .8 }), 'sargantana')], ['vCar', rl(snail({ s: .9 }), 'cargol')], ['vPei', fish({ s: .55 })], ['vAra', rl(spider({ s: .8 }), 'aranya')], ['vOce', rl(bird({ s: .7 }), 'pardal')], ['vCra', rl(crab({ s: .7 }), 'cranc')]].forEach(([k, ob], i) => { ob.position.set(-2.4 + i * .95, 0, 1.8); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .55; SG.add(ob); R.part(k, ob); SM[k] = ob; });
const BINS = {}; [['ver', -1.3, 'VERTEBRATS', '#f0e8d8'], ['inv', 1.3, 'INVERTEBRATS', '#e0b020']].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.1, new THREE.Color(c).getHex(), { w: 2.3, d: 1.1 }); SG.add(g); BINS[k] = { obj: g, label: l, col: c, r: 1.15 }; });
R.onReset(() => { xray(1); SG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; });

R.mira = [
  { t: "Un gat... vist amb raigs X.", d: "Els <b>vertebrats</b> tenen un esquelet d'os per dins amb una <b>columna vertebral</b>.", btn: 'Comencem' },
  { tap: ['crani', 'columna'], t: "Toca el crani i la columna vertebral.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: ['costelles', 'extremitats'], t: "Toca les costelles i una pota.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "Hi ha cinc grups de vertebrats: <b>peixos, amfibis, rèptils, ocells i mamífers</b>.", d: "Només són el <b>5 %</b> de les espècies animals, però inclouen <b>els animals més grans</b>.", btn: 'Anem als reptes →' },
];
/* ── DETECTIU: LA CAIXA MISTERIOSA ── */
const DX = 8;
const dTop = mesh(null, new THREE.BoxGeometry(3, .1, 2.2), { color: 0x4a3828, roughness: .6, bumpMap: grain, bumpScale: 1 }); dTop.position.set(DX, -.05, 0);
const boxM = new THREE.MeshPhysicalMaterial({ color: 0x9a7448, roughness: .7, bumpMap: grain, bumpScale: 2 });
const BOX = new THREE.Group(); BOX.position.set(DX, 0, 0); W.add(BOX);
const bBase = new THREE.Mesh(new THREE.BoxGeometry(1.2, .55, .8), boxM); bBase.position.y = .275; bBase.castShadow = true; BOX.add(bBase);
const LID = new THREE.Group(); LID.position.set(0, .55, -.4); BOX.add(LID); const lid = new THREE.Mesh(new THREE.BoxGeometry(1.26, .06, .86), boxM); lid.position.set(0, .03, .4); LID.add(lid);
{ const h = new THREE.Mesh(new THREE.CircleGeometry(.07, 16), new THREE.MeshBasicMaterial({ color: 0x100a06 })); h.position.set(.3, .3, .401); BOX.add(h); const h2 = h.clone(); h2.position.x = -.3; BOX.add(h2); }
const SAM = { gat: () => rl(mammal({ s: .9 }), 'gat'), sargantana: () => rl(lizard({ s: .9 }), 'sargantana'), cargol: () => rl(snail({ s: 1.1 }), 'cargol'), granota: () => rl(frog({ s: .9 }), 'granota') };
const SOBJ = {}; for (const k in SAM) { const o = SAM[k](); o.position.set(DX, .58, 0); o.visible = false; W.add(o); SOBJ[k] = o; }
const MVx = microView();
const XR = {
  gat: g => { bones(g, () => { g.beginPath(); g.ellipse(60, 120, 26, 20, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(84, 128); g.bezierCurveTo(150, 110, 200, 112, 250, 132); g.stroke(); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(110 + i * 12, 122); g.quadraticCurveTo(118 + i * 12, 165, 108 + i * 12, 185); g.stroke(); } [[110, 0], [130, 1], [230, 0], [245, 1]].forEach(([x]) => { g.beginPath(); g.moveTo(x, 130); g.lineTo(x + 6, 195); g.lineTo(x - 2, 250); g.stroke(); }); g.beginPath(); g.moveTo(250, 132); g.quadraticCurveTo(290, 100, 300, 60); g.stroke(); }); },
  sargantana: g => { bones(g, () => { g.beginPath(); g.ellipse(50, 160, 22, 12, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(72, 160); g.bezierCurveTo(140, 150, 200, 170, 310, 175); g.stroke(); for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(95 + i * 8, 156); g.lineTo(97 + i * 8, 172); g.stroke(); } [[100, -1], [100, 1], [175, -1], [175, 1]].forEach(([x, sd]) => { g.beginPath(); g.moveTo(x, 162); g.lineTo(x + 18, 162 + sd * 28); g.lineTo(x + 6, 162 + sd * 50); g.stroke(); }); }); },
  cargol: g => { g.fillStyle = '#081620'; g.fillRect(0, 0, 320, 320); g.strokeStyle = 'rgba(160,200,230,.35)'; g.lineWidth = 3; g.beginPath(); for (let a = 0; a < 16; a += .1) { const r = 6 + a * 5; g.lineTo(170 + Math.cos(a) * r, 150 + Math.sin(a) * r); } g.stroke(); g.fillStyle = 'rgba(120,150,170,.18)'; g.beginPath(); g.ellipse(150, 220, 120, 30, 0, 0, 7); g.fill(); g.fillStyle = '#9ac0d8'; g.font = 'bold 18px sans-serif'; g.fillText('Cap os!', 120, 290); },
  granota: g => { bones(g, () => { g.beginPath(); g.ellipse(160, 90, 40, 26, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(160, 116); g.lineTo(160, 190); g.stroke(); for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(148, 122 + i * 10); g.lineTo(172, 122 + i * 10); g.stroke(); } [[-1], [1]].forEach(([sd]) => { g.beginPath(); g.moveTo(160, 190); g.lineTo(160 + sd * 70, 215); g.lineTo(160 + sd * 30, 255); g.lineTo(160 + sd * 90, 280); g.stroke(); g.beginPath(); g.moveTo(160, 125); g.lineTo(160 + sd * 50, 150); g.lineTo(160 + sd * 60, 185); g.stroke(); }); }); },
};
function bones(g, f) { g.fillStyle = '#081620'; g.fillRect(0, 0, 320, 320); g.strokeStyle = '#e8f4ff'; g.lineWidth = 6; g.lineCap = 'round'; g.shadowColor = '#9ad0ff'; g.shadowBlur = 8; f(); g.shadowBlur = 0; }
const X_TESTS = [['xray', 'Raigs X'], ['tocar', 'Tocar la pell (forat)'], ['temp', 'Termòmetre'], ['ous', 'Com neixen les cries?'], ['resp', 'Com respira?'], ['olor', 'Ensumar-lo']];
const X_CASES = [
  { id: 'gat', story: "Cas 1 · Aquesta caixa fa una mica de soroll i està calenteta. Què hi ha a dins?", opts: ['Mamífer', 'Rèptil', 'Amfibi', 'Invertebrat'], ans: 'Mamífer', key: ['tocar', 'temp', 'ous'],
    R: { xray: 'Hi ha un <b>esquelet amb columna</b>: és un vertebrat.', tocar: 'Toves i càlides: <b>pèl</b>!', temp: 'Sempre a <b>38 °C</b>, encara que faci fred: <b>sang calenta</b>.', ous: 'Les cries neixen <b>de la mare</b> i prenen <b>llet</b>.', resp: 'Respira per <b>pulmons</b>.', olor: 'Fa olor d\'animal.' },
    win: 'És un <b>gat</b>: un <b>mamífer</b> (pèl, sang calenta, vivípar i alleta les cries).', bad: { Rèptil: 'Els rèptils tenen escates i no mantenen la temperatura.', Invertebrat: 'Té columna vertebral!' } },
  { id: 'cargol', story: "Cas 2 · Aquesta caixa és fresca i humida, i el que hi ha dins va molt a poc a poc.", opts: ['Mamífer', 'Rèptil', 'Amfibi', 'Invertebrat'], ans: 'Invertebrat', key: ['xray', 'tocar'],
    R: { xray: 'Només es veu una closca en espiral: <b>no té cap os</b>.', tocar: 'Un cos <b>tou i viscós</b>, i una closca dura.', temp: 'A la mateixa temperatura que l\'aire.', ous: 'Pon <b>ous</b> sota terra.', resp: 'Respira per un pulmó senzill (un forat al costat).', olor: 'Fa olor de terra mullada.' },
    win: 'És un <b>cargol</b>: un <b>invertebrat</b> (mol·lusc). Sense columna vertebral!', bad: { Amfibi: 'Els amfibis tenen esquelet d\'os. Aquí els raigs X no en mostren cap.' } },
  { id: 'sargantana', story: "Cas 3 · La caixa ha estat al sol. Quan s'escalfa, el que hi ha dins es mou de pressa.", opts: ['Mamífer', 'Rèptil', 'Amfibi', 'Ocell'], ans: 'Rèptil', key: ['tocar', 'temp', 'ous'],
    R: { xray: 'Esquelet amb columna i una <b>cua molt llarga</b>.', tocar: 'Pell <b>seca i amb escates</b>.', temp: 'Té la temperatura de l\'ambient: <b>sang freda</b>.', ous: 'Pon <b>ous amb closca</b> a terra.', resp: 'Respira per <b>pulmons</b>.', olor: 'No fa gaire olor.' },
    win: 'És una <b>sargantana</b>: un <b>rèptil</b> (escates seques, sang freda, ous amb closca).', bad: { Amfibi: 'Els amfibis tenen la pell nua i humida, no escates.', Mamífer: 'No té pèl ni sang calenta.' } },
  { id: 'granota', story: "Cas 4 · Aquesta caixa és plena d'aigua i fang. Alguna cosa salta a dins!", opts: ['Peix', 'Rèptil', 'Amfibi', 'Invertebrat'], ans: 'Amfibi', key: ['tocar', 'ous', 'resp'],
    R: { xray: 'Esquelet amb columna i <b>potes de darrere molt llargues</b>.', tocar: 'Pell <b>nua, fina i humida</b>, sense escates.', temp: 'Sang freda, com l\'aigua.', ous: 'Pon <b>ous gelatinosos a l\'aigua</b>; en surten <b>capgrossos</b>.', resp: 'De petita per <b>brànquies</b>; d\'adulta per <b>pulmons i la pell</b>.', olor: 'Fa olor de bassa.' },
    win: 'És una <b>granota</b>: un <b>amfibi</b> (pell nua i humida, metamorfosi, viu entre l\'aigua i la terra).', bad: { Peix: 'Els peixos no tenen potes ni pulmons.', Rèptil: 'Els rèptils tenen escates i ous amb closca.' } },
];
async function xAnim(k, c) {
  if (k === 'xray') { MVx.show(XR[c.id], 'Radiografia'); await R.wait(500); return; }
  MVx.hide(); if (k === 'tocar') { await tween(500, q => BOX.rotation.y = Math.sin(q * Math.PI) * .15); return; } await R.wait(500);
}
async function reveal(c) { MVx.hide(); R.untag(true); await tween(600, q => LID.rotation.x = -q * 1.9); const o = SOBJ[c.id]; o.visible = true; const y0 = o.position.y; await tween(500, q => o.position.y = y0 + q * .15); }
function closeBox() { LID.rotation.x = 0; for (const k in SOBJ) { SOBJ[k].visible = false; SOBJ[k].position.y = .58; } }
R.onReset(() => { MVx.hide(); closeBox(); });
R.fes = [
  ...detectiveSteps(R, { cases: X_CASES, tests: X_TESTS, max: 3, cam: { t: V(DX, -.25, 0), r: 2.4, dir: V(0, .55, 1) }, sample: () => BOX, sampleDy: .95,
    enter: () => closeBox(), leave: () => { MVx.hide(); closeBox(); }, anim: xAnim, onSolve: (c, ok) => { if (ok) reveal(c); } }),
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "A més de sostenir el cos, quina funció té la columna vertebral?", o: ['Protegir la medul·la espinal', 'Fabricar sang', 'Digerir el menjar'], a: 'Protegir la medul·la espinal', e: "La medul·la és un cordó nerviós que va per dins de les vèrtebres." },
    { q: "Com són les cèl·lules dels vertebrats?", o: ['Eucariotes animals, sense paret cel·lular ni cloroplasts', 'Procariotes', 'Amb cloroplasts'], a: 'Eucariotes animals, sense paret cel·lular ni cloroplasts', e: "Com totes les cèl·lules animals." },
  ] },
];
R.quiz = [
  { q: "Quin d'aquests animals és un vertebrat?", o: ['Sargantana', 'Cargol', 'Aranya', 'Pop'], a: 0, e: "És un rèptil." },
  { q: "Quins són els cinc grups de vertebrats?", o: ['Peixos, amfibis, rèptils, ocells i mamífers', 'Peixos, insectes, ocells, mamífers i cucs', 'Mamífers, aus, serps, granotes i tortugues'], a: 0, e: "Cinc grups." },
  { q: "Què vol dir que un animal té endosquelet?", o: ["Té l'esquelet per dins", "Té l'esquelet per fora", 'No té esquelet'], a: 0, e: "Endo = dins." },
];
R.obs = { title: "L'esquelet", intro: 'Toca un os.', list: ['crani', 'columna', 'costelles', 'extremitats', 'gat'], enter: () => xray(.7) };
R.start();
