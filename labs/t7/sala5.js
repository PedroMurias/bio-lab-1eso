import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { sponge, jellyfish, earthworm, snail, octopus, starfish, spider, crab, insect } from '../../lib/animals.js';

const G = { por: ['PORÍFERS', '#e0a040', "Esponges: porus, sense teixits, sèssils."], cni: ['CNIDARIS', '#c8a8ff', "Meduses, coralls i anemones: tentacles urticants, simetria radial."], ane: ['ANÈL·LIDS', '#c87870', "Cucs amb el cos en anells."], mol: ['MOL·LUSCS', '#b8a080', "Cos tou; sovint amb closca."], art: ['ARTRÒPODES', '#e0b020', "Exosquelet i potes articulades."], equ: ['EQUINODERMS', '#e0703a', "Pell amb espines i simetria de cinc parts."] };
const AN = { esponja: ['Esponja', 'por', sponge, .6], medusa: ['Medusa', 'cni', jellyfish, .6], cuc: ['Cuc de terra', 'ane', () => earthworm({ L: .7 }), 1], cargol: ['Cargol', 'mol', () => snail(), 1.1], pop: ['Pop', 'mol', () => octopus(), .55], estrella: ['Estrella de mar', 'equ', () => starfish(), .9], aranya: ['Aranya', 'art', () => spider(), 1], cranc: ['Cranc', 'art', () => crab(), .9], formiga: ['Formiga', 'art', () => insect({ kind: 'formiga' }), 1] };
const INFO = {}; for (const k in AN) INFO[k] = { n: AN[k][0], g: G[AN[k][1]][0].charAt(0) + G[AN[k][1]][0].slice(1).toLowerCase(), d: G[AN[k][1]][2], col: G[AN[k][1]][1], r: 1.2 };
const R = room({
  unit: 't7', sala: 'sala5', unitName: 'Els animals invertebrats', title: 'Classifiquem invertebrats',
  how: ['Nou invertebrats en una vitrina.', 'Fes servir una clau i classifica\'ls en sis grups.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: la col·lecció.'],
  bg: 0x0d1214, info: INFO, view: { t: V(0, .3, .6), r: 3.6, dir: V(0, .9, 1), pz: 1.6 },
});
const { W, scene, mesh } = R;
scene.fog = new THREE.Fog(0x0d1214, 14, 30);
const felt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#20302e'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .04})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); } });
const top = mesh(null, new THREE.BoxGeometry(7.5, .12, 5), { map: felt, roughness: .95 }); top.position.set(0, -.06, .8);
const A = {}; const keys = Object.keys(AN);
keys.forEach((k, i) => { const o = AN[k][2](); o.scale.multiplyScalar(AN[k][3]); o.position.set(-3 + i * .75, k === 'medusa' ? .1 : 0, -.6); o.userData.home = o.position.clone(); o.userData.grab = .4; o.userData.dy = .55; W.add(o); R.part(k, o); A[k] = o; });
const BINS = {}; Object.entries(G).forEach(([k, [l, c]], i) => { const x = -2.4 + (i % 3) * 2.4, z = .9 + Math.floor(i / 3) * 1.5; const g = tray(R, x, z, new THREE.Color(c).getHex(), { w: 2.0, d: 1.1 }); BINS[k] = { obj: g, label: l, col: c, r: 1 }; });
R.on((dt, t) => { if (!A.medusa.userData.placed) A.medusa.position.y = .1 + Math.sin(t * 1.3) * .04; });
R.onReset(() => { for (const k in A) { A[k].position.copy(A[k].userData.home); A[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; });

R.mira = [
  { t: "La col·lecció d'invertebrats del museu.", d: "Els classifiquem en grups segons com és el seu cos.", btn: 'Comencem' },
  { tap: ['esponja', 'medusa'], t: "Toca l'esponja i la medusa: els invertebrats més senzills.", ok: k => `<b>${INFO[k].n}</b> · ${INFO[k].g}. ${INFO[k].d}` },
  { tap: ['cuc', 'cargol'], t: "Toca el cuc i el cargol.", ok: k => `<b>${INFO[k].n}</b> · ${INFO[k].g}. ${INFO[k].d}` },
  { tap: ['estrella', 'aranya'], t: "Toca l'estrella i l'aranya.", ok: k => `<b>${INFO[k].n}</b> · ${INFO[k].g}. ${INFO[k].d}` },
  { t: "Sis grups: <b>porífers, cnidaris, anèl·lids, mol·luscs, artròpodes i equinoderms</b>.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: clau dicotòmica.", choice: [
    { enter: () => R.focus('cuc', 1.3), q: "Cuc de terra · Té potes articulades?", o: ['Sí', 'No'], shuffle: false, a: 'No', e: "No és artròpode. Seguim." },
    { enter: () => R.focus('cuc', 1.3), q: "Cuc de terra · Té el cos tou amb closca o braços?", o: ['Sí', 'No'], shuffle: false, a: 'No', e: "No és mol·lusc. Seguim." },
    { enter: () => R.focus('cuc', 1.3), q: "Cuc de terra · Té el cos dividit en anells?", o: ['Sí', 'No'], shuffle: false, a: 'Sí', e: "→ <b>Anèl·lid</b>." },
  ] },
  { t: "Repte 2: arrossega cada invertebrat al seu grup.", sort: { y: 0, items: keys.map(k => ({ k, ans: AN[k][1], why: `${AN[k][0]}: ${G[AN[k][1]][2]}` })), bins: BINS, hint: true, place: (b, n) => R.wpos(b.obj).add(V((n % 3 - 1) * .55, .02, Math.floor(n / 3) * .4 - .2)), done: e => `<b>✓ Col·lecció ordenada${e ? '' : ' sense errors'}!</b>` } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Un pescador troba un animal marí rodó, cobert d'espines, amb cinc franges de peus petits. De quin grup és?", o: ['Equinoderms', 'Cnidaris', 'Mol·luscs'], a: 'Equinoderms', e: "És un eriçó de mar." },
    { q: "Quina parella animal-característica és INCORRECTA?", o: ['Esponja: cèl·lules urticants', 'Medusa: cèl·lules urticants', 'Cargol: peu musculós'], a: 'Esponja: cèl·lules urticants', e: "Les cèl·lules urticants són dels cnidaris." },
    { q: "Quin parell d'animals pertany al mateix grup?", o: ["L'escorpí i l'aranya", 'El pop i el cranc', 'El cuc i la serp'], a: "L'escorpí i l'aranya", e: "Tots dos són aràcnids (artròpodes)." },
  ] },
];
R.quiz = [
  { q: "Què tenen en comú una abella, un pop i un cuc de terra?", o: ['Són invertebrats amb simetria bilateral', 'Són artròpodes', 'Tenen closca'], a: 0, e: "Cap té columna vertebral." },
  { q: "El nom «equinoderm» ve del grec. Què significa?", o: ['Pell amb espines', 'Potes articulades', 'Cos tou'], a: 0, e: "Echinos = eriçó; derma = pell." },
  { q: "En quin grup classificaries un corall?", o: ['Cnidaris', 'Porífers', 'Equinoderms'], a: 0, e: "Són colònies de pòlips, parents de les meduses." },
];
R.obs = { title: 'La col·lecció', intro: 'Toca un animal.', list: keys };
R.start();
