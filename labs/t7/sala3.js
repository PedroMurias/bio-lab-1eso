import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { insect, spider, crab, caterpillar, am } from '../../lib/animals.js';

const INFO = {
  cap: { n: 'Cap', d: "Hi ha els ulls (compostos, fets de milers d'ullets), la boca i un parell d'<b>antenes</b>.", col: '#5a3a20', r: 1 },
  antenes: { n: 'Antenes', d: "Òrgans dels sentits: toquen i <b>oloren</b>. Els insectes en tenen un parell.", col: '#3a2a10', r: 1 },
  torax: { n: 'Tòrax', d: "La part del mig: d'aquí surten les <b>3 parells de potes</b> i, si en té, les <b>ales</b>.", col: '#5a3a20', r: 1 },
  abdomen: { n: 'Abdomen', d: "La part de darrere: hi ha l'aparell digestiu, respiratori i reproductor.", col: '#5a3a20', r: 1 },
  potes: { n: 'Potes articulades', d: "<b>Artròpode</b> vol dir «potes articulades»: estan fetes de peces que es dobleguen.", col: '#2a1a10', r: 1.2 },
  aranya: { n: 'Aranya', g: 'Aràcnid', d: "Dues parts (<b>cefalotòrax</b> i abdomen), <b>4 parells de potes</b> i <b>cap antena</b>.", col: '#2a2018', r: 1.4 },
  cranc: { n: 'Cranc', g: 'Crustaci', d: "<b>Dos parells d'antenes</b>, 5 parells de potes (les primeres són pinces) i respira per <b>brànquies</b>. Té un exosquelet dur amb calci.", col: '#d0602a', r: 1.6 },
  sForm: { n: 'Formiga', col: '#5a3a20' }, sAbe: { n: 'Abella', col: '#e0b020' }, sMar: { n: 'Marieta', col: '#d02020' }, sAra: { n: 'Aranya', col: '#2a2018' }, sCra: { n: 'Cranc', col: '#d0602a' }, sCen: { n: 'Centpeus', col: '#a05a2a' },
};
const R = room({
  unit: 't7', sala: 'sala3', unitName: 'Els animals invertebrats', title: 'Els artròpodes',
  how: ['Una formiga gegant, una aranya i un cranc.', 'Compta potes, classifica i fes mudar el cranc.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: el terrari.'],
  bg: 0x10140e, info: INFO, view: { t: V(0, .5, 0), r: 2.6, dir: V(.15, .6, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x10140e, 12, 26);
const soil = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#5a4a32'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${60 + Math.random() * 60},${45 + Math.random() * 40},${25 + Math.random() * 25},.6)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const floor = mesh(null, new THREE.BoxGeometry(6.5, .2, 4.2), { map: soil, roughness: 1, bumpMap: soil, bumpScale: 2 }); floor.position.y = -.1;
const ANT = insect({ kind: 'formiga', s: 3 }); ANT.position.set(-.2, 0, 0); W.add(ANT);
const AP = ANT.userData.parts; for (const k of ['cap', 'antenes', 'torax', 'abdomen', 'potes']) R.part(k, AP[k]);
AP.antenes.userData.anchor = AP.antenes.children[0]; AP.potes.userData.anchor = AP.potes.children[1]; AP.potes.userData.dy = .05; AP.antenes.userData.dy = .2; AP.cap.userData.dy = .25; AP.torax.userData.dy = .3; AP.abdomen.userData.dy = .45;
const SPI = spider({ s: 1.6 }); SPI.position.set(-2.1, 0, -.6); SPI.rotation.y = .6; W.add(SPI); R.part('aranya', SPI);
const CR = crab({ s: 1.7 }); CR.position.set(2.0, 0, -.4); CR.rotation.y = -.5; W.add(CR); R.part('cranc', CR);
// exosquelet vell (per a la muda)
const old = crab({ s: 1.7 }); old.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = .5; m.material.color.set(0xb89070); } }); old.position.copy(CR.position); old.rotation.copy(CR.rotation); old.visible = false; W.add(old);
const crM = []; CR.traverse(m => { if (m.isMesh) crM.push(m.material); });
function moult(k) { old.visible = k > .05; old.position.set(CR.position.x + k * .7, 0, CR.position.z + k * .3); CR.scale.setScalar(1.7 * (1 + Math.max(0, k - .4) * .25)); const soft = k > .3 && k < .95 ? 1 : 0; crM.forEach(m => { m.color.set(soft ? 0xf0b090 : 0xd0602a); m.roughness = soft ? .9 : .4; }); }
// centpeus (miriàpode)
function centipede() { const g = new THREE.Group(); const m = am(0xa05a2a, { roughness: .4, clearcoat: .6, bumpMap: null }); const lm = am(0x8a4a1a, { bumpMap: null }); for (let i = 0; i < 14; i++) { const x = (i - 7) * .06; { const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8).scale(1, .6, 1.4), m); b.position.set(x, .04, Math.sin(i * .6) * .02); g.add(b); } for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .1, 4), lm); l.position.set(x, .03, s * .06); l.rotation.x = s * 1.1; g.add(l); } } return g; }
const SG = new THREE.Group(); SG.visible = false; W.add(SG); const SM = {};
[['sForm', insect({ kind: 'formiga', s: .8 })], ['sAbe', insect({ kind: 'abella', s: .8 })], ['sMar', insect({ kind: 'marieta', s: .8 })], ['sAra', spider({ s: .8 })], ['sCra', crab({ s: .7 })], ['sCen', centipede()]].forEach(([k, ob], i) => { ob.position.set(-2.4 + i * .95, 0, 2.2); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .4; SG.add(ob); R.part(k, ob); SM[k] = ob; });
const BINS = {}; [['ins', -2.4, 'INSECTES · 6', '#e0b020'], ['ara', -.8, 'ARÀCNIDS · 8', '#a08a70'], ['cru', .8, 'CRUSTACIS · 10', '#d0602a'], ['mir', 2.4, 'MIRIÀPODES · MOLTES', '#a05a2a']].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.4, new THREE.Color(c).getHex(), { w: 1.5, d: 1.0 }); SG.add(g); BINS[k] = { obj: g, label: l, col: c, r: .8 }; });
R.on((dt, t) => { ANT.position.y = Math.abs(Math.sin(t * 4)) * .005; AP.antenes.rotation.z = Math.sin(t * 2) * .05; });
R.onReset(() => { SG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; moult(0); });

R.mira = [
  { t: "Una formiga augmentada, una aranya i un cranc: tres <b>artròpodes</b>.", d: "El grup d'animals amb més espècies. Tenen el cos cobert d'una closca dura, l'<b>exosquelet</b>, i <b>potes articulades</b>.", btn: 'Comencem' },
  { tap: ['cap', 'torax', 'abdomen'], t: "El cos d'un insecte té tres parts. Toca-les.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: ['antenes', 'potes'], t: "Toca les antenes i les potes.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'aranya', t: "Toca l'aranya. Compta-li les potes.", ok: `<b>Aranya.</b> ${INFO.aranya.d}` },
  { tap: 'cranc', t: "Toca el cranc.", ok: `<b>Cranc.</b> ${INFO.cranc.d}` },
  { t: "<b>Insectes</b>: 3 parells de potes. <b>Aràcnids</b>: 4. <b>Crustacis</b>: 5 o més. <b>Miriàpodes</b>: moltíssimes.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: compta les potes i arrossega cada artròpode al seu grup.", cam: { t: V(0, .2, 2.7), r: 3.2, dir: V(0, .9, 1), pz: 1.6 }, enter: () => { SG.visible = true; }, leave: () => { SG.visible = false; },
    sort: { y: 0, items: [{ k: 'sForm', ans: 'ins', why: 'La formiga té 6 potes: insecte.' }, { k: 'sAbe', ans: 'ins', why: "L'abella té 6 potes i ales: insecte." }, { k: 'sMar', ans: 'ins', why: 'La marieta és un escarabat: insecte.' }, { k: 'sAra', ans: 'ara', why: "L'aranya té 8 potes i cap antena." }, { k: 'sCra', ans: 'cru', why: 'El cranc té 10 potes (amb pinces): crustaci.' }, { k: 'sCen', ans: 'mir', why: 'El centpeus té moltes potes: miriàpode.' }], bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - 1) * .45, .02, 0)) } },
  { t: "Repte 2: el cranc ha crescut i la closca li va petita. Fes-lo mudar.", cam: { t: V(2.3, .3, -.2), r: 2.2, dir: V(-.2, .7, 1) }, slider: { min: 0, max: 100, step: 1, val: 0, fmt: v => v < 30 ? 'closca vella' : v < 95 ? 'muda: closca tova' : 'closca nova', on: (R, v) => moult(v / 100), goal: v => v >= 98, ok: "<b>Muda feta.</b> L'exosquelet no creix: per fer-se gran, l'artròpode se'n desprèn i en fa un de nou. Mentre és tou, és molt <b>vulnerable</b>." } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Un animal té 4 parells de potes, no té antenes i té el cos en dues parts. És...", o: ['Un aràcnid', 'Un insecte', 'Un crustaci'], a: 'Un aràcnid', e: "Com les aranyes, els escorpins i les paparres." },
    { q: "Quin grup té dos parells d'antenes i respira per brànquies?", o: ['Crustacis', 'Insectes', 'Miriàpodes'], a: 'Crustacis', e: "Crancs, gambes, llagostes..." },
    { q: "D'on surten les potes i les ales d'un insecte?", o: ['Del tòrax', 'Del cap', "De l'abdomen"], a: 'Del tòrax', e: "El tòrax és el «motor» de l'insecte." },
  ] },
];
R.quiz = [
  { q: "Quantes parts té el cos d'un insecte?", o: ['Tres: cap, tòrax i abdomen', 'Dues', 'Quatre'], a: 0, e: "Cap, tòrax i abdomen." },
  { q: "Què vol dir el nom «artròpode»?", o: ['Potes articulades', 'Cos tou', 'Pell amb espines'], a: 0, e: "Arthron = articulació; podos = peu." },
  { q: "Per què un artròpode és especialment vulnerable just després de mudar?", o: ['El nou exosquelet encara és tou', 'No té potes', 'Perd els ulls'], a: 0, e: "Fins que s'endureix, es protegeix amagat." },
];
R.obs = { title: 'Artròpodes', intro: 'Toca un animal o una part.', list: ['cap', 'antenes', 'torax', 'abdomen', 'potes', 'aranya', 'cranc'] };
R.start();
