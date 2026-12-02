import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { snail, mussel, octopus } from '../../lib/animals.js';

const INFO = {
  cargol: { n: 'Cargol', g: 'Gasteròpode («peu al ventre»)', d: "Es desplaça arrossegant un gran <b>peu</b> musculós per sota. Té una closca en espiral i dos parells de tentacles (els ulls a la punta dels llargs).", col: '#b8a080', r: 1.3 },
  peu: { n: 'Peu', d: "Múscul que serveix per desplaçar-se. Al cargol fa tota la part de baix.", col: '#b8a080', r: 1 },
  closca: { n: 'Closca i mantell', d: "El <b>mantell</b> és una pell que cobreix la <b>massa visceral</b> (els òrgans) i fabrica la <b>closca</b>.", col: '#a8703a', r: 1 },
  musclo: { n: 'Musclo', g: 'Bivalve', d: "Dues closques (valves) unides per una frontissa. Viu enganxat a les roques i <b>filtra</b> l'aigua per menjar.", col: '#1a1a2a', r: 1.3 },
  pop: { n: 'Pop', g: 'Cefalòpode («peus al cap»)', d: "El peu s'ha convertit en <b>vuit braços</b> amb ventoses que surten del cap. No té closca. Quan s'espanta llança <b>tinta</b> i s'escapa propulsant-se amb aigua.", col: '#c0504a', r: 1.8 },
  sCar: { n: 'Cargol', col: '#b8a080' }, sMus: { n: 'Musclo', col: '#2a2a3a' }, sPop: { n: 'Pop', col: '#c0504a' }, sBav: { n: 'Llimac', col: '#a88a5a' }, sCal: { n: 'Calamar', col: '#e8c8b0' }, sClo: { n: 'Cloïssa', col: '#d8c8a8' },
};
const R = room({
  unit: 't7', sala: 'sala2', unitName: 'Els animals invertebrats', title: 'Els mol·luscs',
  how: ['Cargol, musclo i pop: el mateix pla de cos, tres versions.', 'Classifica mol·luscs i fes fugir el pop.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: l\'aquari dels mol·luscs.'],
  bg: 0x07131a, info: INFO, view: { t: V(0, .4, 0), r: 3.0, dir: V(0, .5, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x07131a, 12, 26);
const sand = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b8a078'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8000; i++) { g.fillStyle = `rgba(${110 + Math.random() * 80},${90 + Math.random() * 60},${60 + Math.random() * 40},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const floor = mesh(null, new THREE.BoxGeometry(6.5, .2, 4), { map: sand, roughness: 1, bumpMap: sand, bumpScale: 2 }); floor.position.y = -.1;
const rock = mesh(null, new THREE.DodecahedronGeometry(.5, 1), { color: 0x5a5a5a, roughness: .9, flatShading: true }); rock.position.set(.2, .1, -1); rock.scale.set(1.4, .6, 1);
const SN = snail({ s: 1.8 }); SN.position.set(-1.8, 0, .2); W.add(SN); R.part('cargol', SN); SN.userData.dy = 1.0;
R.part('peu', SN.userData.parts.peu); R.part('closca', SN.userData.parts.closca); SN.userData.parts.peu.userData.anchor = SN.userData.parts.peu.children[0]; SN.userData.parts.peu.userData.dy = .1; SN.userData.parts.closca.userData.dy = .45;
R.objs.cargol = SN;
SN.traverse(m => { if (m.isMesh && !['peu', 'closca'].includes(m.userData.part)) m.userData.part = 'cargol'; });
const MU = mussel({ open: .35 }); MU.position.set(.2, .35, -1); MU.rotation.y = .4; MU.scale.setScalar(1.3); W.add(MU); R.part('musclo', MU);
const OC = octopus(); OC.position.set(1.8, 0, .3); W.add(OC); R.part('pop', OC);
// tinta
const INK = new THREE.InstancedMesh(new THREE.SphereGeometry(.08, 10, 8), new THREE.MeshStandardMaterial({ color: 0x0a0a12, transparent: true, opacity: .7, depthWrite: false }), 40); INK.visible = false; W.add(INK);
let inkT = 0, inkAt = V();
R.on((dt, t) => { OC.userData.arms.forEach((a, i) => a.rotation.y = Math.sin(t * 1.2 + i) * .06); SN.position.x = -1.8 + Math.sin(t * .2) * .1; MU.userData.parts.valves.rotation.z = .25 + Math.sin(t * .6) * .1;
  if (inkT > 0) { inkT -= dt; const d = new THREE.Object3D(); for (let i = 0; i < 40; i++) { const k = (3 - inkT) / 3; d.position.copy(inkAt).add(V(Math.cos(i * 2.4) * k * (.3 + (i % 5) * .1), .3 + Math.sin(i * 1.7) * k * .4, Math.sin(i * 2.4) * k * (.3 + (i % 5) * .1))); d.scale.setScalar(.5 + k * 2); d.updateMatrix(); INK.setMatrixAt(i, d.matrix); } INK.instanceMatrix.needsUpdate = true; INK.material.opacity = Math.min(.75, inkT * .4); if (inkT <= 0) INK.visible = false; } });
async function escape() { inkAt = OC.position.clone(); INK.visible = true; inkT = 3; const p0 = OC.position.clone(); await tween(900, k => { OC.position.set(p0.x + k * 1.6, p0.y + Math.sin(k * Math.PI) * .4, p0.z - k * 1.2); }); await R.wait(1200); await tween(1200, k => OC.position.lerpVectors(V(p0.x + 1.6, 0, p0.z - 1.2), p0, k)); }
// mostres per classificar
const SG = new THREE.Group(); SG.visible = false; W.add(SG); const SM = {};
const slug = () => { const g = snail({ s: 1 }); g.remove(g.userData.parts.closca); return g; };
const squid = () => { const g = octopus({ col: 0xe8c8b0 }); g.children[0].scale.set(.7, 2.2, .7); g.children[0].position.y = 1.0; g.scale.setScalar(.6); return g; };
const clam = () => { const g = mussel({ open: .1 }); g.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHex() === 0x1a1a2a) { m.material = m.material.clone(); m.material.color.set(0xd8c8a8); } }); g.scale.set(.7, .9, 1.1); return g; };
[['sCar', snail({ s: 1 })], ['sMus', mussel({ open: .1 })], ['sPop', octopus()], ['sBav', slug()], ['sCal', squid()], ['sClo', clam()]].forEach(([k, ob], i) => { if (k === 'sPop') ob.scale.multiplyScalar(.5); if (k === 'sMus') ob.scale.multiplyScalar(.7); ob.position.set(-2.3 + i * .92, 0, 2.2); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .5; SG.add(ob); R.part(k, ob); SM[k] = ob; });
const BINS = {}; [['gas', -2, 'GASTERÒPODES', '#b8a080'], ['biv', 0, 'BIVALVES', '#6a8ab0'], ['cef', 2, 'CEFALÒPODES', '#c0504a'] ].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.4, new THREE.Color(c).getHex(), { w: 1.8, d: 1.0 }); SG.add(g); BINS[k] = { obj: g, label: l, col: c, r: .95 }; });
R.onReset(() => { SG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; INK.visible = false; inkT = 0; OC.position.set(1.8, 0, .3); });

R.mira = [
  { t: "Tres <b>mol·luscs</b>: un cargol, un musclo i un pop.", d: "Són animals de <b>cos tou</b>. Gairebé tots tenen tres parts: <b>peu</b>, <b>massa visceral</b> i <b>mantell</b> (que sovint fabrica una closca).", btn: 'Comencem' },
  { tap: ['peu', 'closca'], t: "Toca el peu del cargol i la seva closca.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'musclo', t: "Toca el musclo, sobre la roca.", ok: `<b>Musclo.</b> ${INFO.musclo.d}` },
  { tap: 'pop', t: "Toca el pop.", ok: `<b>Pop.</b> ${INFO.pop.d}` },
  { t: "<b>Gasteròpodes</b> (peu al ventre), <b>bivalves</b> (dues valves) i <b>cefalòpodes</b> (peus al cap).", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: classifica cada mol·lusc al seu grup.", cam: { t: V(0, .2, 2.7), r: 3.2, dir: V(0, .9, 1), pz: 1.6 }, enter: () => { SG.visible = true; }, leave: () => { SG.visible = false; },
    sort: { y: 0, items: [{ k: 'sCar', ans: 'gas', why: 'El cargol camina sobre el peu: gasteròpode.' }, { k: 'sBav', ans: 'gas', why: 'El llimac és un gasteròpode sense closca.' }, { k: 'sMus', ans: 'biv', why: 'El musclo té dues valves.' }, { k: 'sClo', ans: 'biv', why: 'La cloïssa té dues valves.' }, { k: 'sPop', ans: 'cef', why: 'El pop té els braços al cap.' }, { k: 'sCal', ans: 'cef', why: 'El calamar té braços al cap i una closca interna (la ploma).' }], bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - .5) * .7, .02, 0)) } },
  { t: "Repte 2: un tauró s'acosta al pop! Fes-lo escapar.", cam: { t: V(2.2, .4, 0), r: 2.6, dir: V(0, .5, 1) }, custom: (R, S) => R.btn('▶ Espanta el pop', async () => { await escape(); S.finish("<b>Tinta i propulsió:</b> el pop llança un núvol de tinta per amagar-se i expulsa aigua amb força per sortir disparat.", 'Següent repte →'); }) },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Quin d'aquests animals NO és un mol·lusc?", o: ['La gamba', 'El calamar', 'La cloïssa', 'El llimac'], a: 'La gamba', e: "La gamba és un crustaci (artròpode)." },
    { q: "Un animal marí té el cos tou, braços al cap i una closca interna fina en forma de ploma. Què és?", o: ['Un calamar', 'Un pop', 'Un cargol'], a: 'Un calamar', e: "El pop no té closca; el calamar la té per dins." },
    { q: "Què significa «gasteròpode»?", o: ['Peu al ventre', 'Peus al cap', 'Dues closques'], a: 'Peu al ventre', e: "Gaster = ventre; podos = peu." },
  ] },
];
R.quiz = [
  { q: "Quines són les tres parts del cos d'un mol·lusc?", o: ['Peu, massa visceral i mantell', 'Cap, tòrax i abdomen', 'Closca, potes i antenes'], a: 0, e: "Cap, tòrax i abdomen són dels insectes." },
  { q: "Com s'escapen molts cefalòpodes dels depredadors?", o: ['Llancen tinta i es propulsen expulsant aigua', "S'enterren a la sorra", 'Es fan els morts'], a: 0, e: "Tinta i propulsió a raig." },
  { q: "Què significa «cefalòpode»?", o: ['Peus al cap', 'Peu al ventre', 'Pell amb espines'], a: 0, e: "Kephalé = cap." },
];
R.obs = { title: 'Mol·luscs', intro: 'Toca un animal o una part.', list: ['cargol', 'peu', 'closca', 'musclo', 'pop'] };
R.start();
