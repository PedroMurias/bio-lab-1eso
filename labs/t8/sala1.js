import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { skeleton, mammal, lizard, fish, bird, snail, spider, crab } from '../../lib/animals.js';

const INFO = {
  crani: { n: 'Crani', d: "Caixa d'os que protegeix l'<b>encèfal</b>.", col: '#f0e8d8', r: 1 },
  columna: { n: 'Columna vertebral', d: "Una filera de petits ossos (<b>vèrtebres</b>) que sosté el cos i protegeix la <b>medul·la espinal</b>. Els animals que la tenen són <b>vertebrats</b>.", col: '#f0e8d8', r: 1.6 },
  costelles: { n: 'Costelles', d: "Protegeixen el cor i els pulmons.", col: '#f0e8d8', r: 1.2 },
  extremitats: { n: 'Extremitats', d: "Potes, ales o aletes: en tots els vertebrats tenen ossos per dins.", col: '#f0e8d8', r: 1.2 },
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
const catM = []; CAT.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; catM.push(m.material); } });
function xray(k) { catM.forEach(m => { m.opacity = 1 - k * .85; m.depthWrite = k < .3; }); SK.visible = k > .05; }
xray(1);
// vertebrats i invertebrats
const SG = new THREE.Group(); SG.visible = false; W.add(SG); const SM = {};
[['vSar', lizard({ s: .8 })], ['vCar', snail({ s: .9 })], ['vPei', fish({ s: .55 })], ['vAra', spider({ s: .8 })], ['vOce', bird({ s: .7 })], ['vCra', crab({ s: .7 })]].forEach(([k, ob], i) => { ob.position.set(-2.4 + i * .95, 0, 1.8); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .55; SG.add(ob); R.part(k, ob); SM[k] = ob; });
const BINS = {}; [['ver', -1.3, 'VERTEBRATS', '#f0e8d8'], ['inv', 1.3, 'INVERTEBRATS', '#e0b020']].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.1, new THREE.Color(c).getHex(), { w: 2.3, d: 1.1 }); SG.add(g); BINS[k] = { obj: g, label: l, col: c, r: 1.15 }; });
R.onReset(() => { xray(1); SG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; });

R.mira = [
  { t: "Un gat... vist amb raigs X.", d: "Els <b>vertebrats</b> tenen un esquelet d'os per dins amb una <b>columna vertebral</b>.", btn: 'Comencem' },
  { tap: ['crani', 'columna'], t: "Toca el crani i la columna vertebral.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: ['costelles', 'extremitats'], t: "Toca les costelles i una pota.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "Hi ha cinc grups de vertebrats: <b>peixos, amfibis, rèptils, ocells i mamífers</b>.", d: "Només són el 5 % de les espècies animals, però inclouen els animals més grans.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: encén els raigs X i mira l'esquelet a través de la pell.", enter: () => xray(0), slider: { min: 0, max: 100, step: 1, val: 0, fmt: v => `raigs X ${v}%`, on: (R, v) => xray(v / 100), goal: v => v >= 95, ok: "<b>✓ Endosquelet:</b> ossos per dins, articulats, que creixen amb l'animal." } },
  { t: "Repte 2: separa vertebrats i invertebrats.", cam: { t: V(0, .2, 2.4), r: 3, dir: V(0, .9, 1), pz: 1.6 }, enter: () => { xray(1); SG.visible = true; }, leave: () => { SG.visible = false; },
    sort: { y: 0, items: [{ k: 'vSar', ans: 'ver', why: 'La sargantana té columna vertebral: és un rèptil.' }, { k: 'vPei', ans: 'ver', why: 'Els peixos tenen espina (columna) d\'os o cartílag.' }, { k: 'vOce', ans: 'ver', why: 'Els ocells són vertebrats.' }, { k: 'vCar', ans: 'inv', why: 'El cargol no té ossos: és un mol·lusc.' }, { k: 'vAra', ans: 'inv', why: "L'aranya té exosquelet, no ossos." }, { k: 'vCra', ans: 'inv', why: 'El cranc té una closca per fora (exosquelet).' }], bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - 1) * .6, .02, 0)) } },
  { t: "Repte 3: pensa-hi.", choice: [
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
