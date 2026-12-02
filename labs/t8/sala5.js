import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { fish, frog, lizard, bird, mammal, am } from '../../lib/animals.js';

const G = { pei: ['PEIXOS', '#6a9ab0', "Escates, aletes, brànquies. Ectoterms."], amf: ['AMFIBIS', '#4a8a3a', "Pell nua i humida, metamorfosi, ous sense closca."], rep: ['RÈPTILS', '#8a8a3a', "Escates, pulmons, ous amb closca. Ectoterms."], ocl: ['OCELLS', '#c89a5a', "Plomes, bec, ous amb closca. Homeoterms."], mam: ['MAMÍFERS', '#c86a4a', "Pèl, llet, gairebé tots vivípars. Homeoterms."] };
function turtle() { const g = lizard({ s: .8, col: 0x5a6a3a }); const sh = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.4, .7, 1.1), new THREE.MeshPhysicalMaterial({ map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#6a5a2a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a2a10'; c.lineWidth = 4; for (let x = 0; x < w; x += 40) for (let y = 0; y < h; y += 34) { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; c.lineTo(x + 20 + Math.cos(a) * 18, y + 17 + Math.sin(a) * 16); } c.closePath(); c.stroke(); } }), roughness: .5, clearcoat: .5 })); sh.position.set(-.05, .07, 0); g.add(sh); return g; }
function bat() { const g = mammal({ s: .45, col: 0x4a3a30 }); const wm = am(0x3a2a22, { side: THREE.DoubleSide, roughness: .7 }); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.35, 3, 0, Math.PI).scale(1, .5, 1), wm); w.rotation.x = -Math.PI / 2; w.position.set(0, .25, s * .1); w.scale.z = s; g.add(w); } return g; }
const AN = { llobarro: ['Llobarro', 'pei', () => fish({ s: .5 })], granota: ['Granota', 'amf', () => frog({ s: .8 })], sargantana: ['Sargantana', 'rep', () => lizard({ s: .8 })], tortuga: ['Tortuga', 'rep', turtle], pardal: ['Pardal', 'ocl', () => bird({ s: .7 })], gat: ['Gat', 'mam', () => mammal({ s: .55 })], ratpenat: ['Ratpenat', 'mam', bat] };
const INFO = {}; for (const k in AN) INFO[k] = { n: AN[k][0], g: G[AN[k][1]][0].charAt(0) + G[AN[k][1]][0].slice(1).toLowerCase(), d: G[AN[k][1]][2], col: G[AN[k][1]][1], r: 1.1 };
const R = room({
  unit: 't8', sala: 'sala5', unitName: 'Els animals vertebrats', title: 'Classifiquem vertebrats',
  how: ['Set vertebrats de Catalunya.', 'Classifica\'ls en els cinc grups i resol casos.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: la col·lecció.'],
  bg: 0x0d1214, info: INFO, view: { t: V(0, .3, .5), r: 3.1, dir: V(0, .9, 1), pz: 1.6 },
});
const { W, scene, mesh } = R;
scene.fog = new THREE.Fog(0x0d1214, 14, 30);
const top = mesh(null, new THREE.BoxGeometry(7.5, .12, 5), { color: 0x22302e, roughness: .95 }); top.position.set(0, -.06, .8);
const A = {}; const keys = Object.keys(AN);
keys.forEach((k, i) => { const o = AN[k][2](); o.position.set(-2.8 + i * .93, 0, -.6); o.userData.home = o.position.clone(); o.userData.grab = .45; o.userData.dy = .6; W.add(o); R.part(k, o); A[k] = o; });
const BINS = {}; Object.entries(G).forEach(([k, [l, c]], i) => { const x = -3 + i * 1.5; const g = tray(R, x, 1.3, new THREE.Color(c).getHex(), { w: 1.35, d: 1.5 }); BINS[k] = { obj: g, label: l, col: c, r: .75 }; });
R.onReset(() => { for (const k in A) { A[k].position.copy(A[k].userData.home); A[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; });

R.mira = [
  { t: "Set vertebrats de casa nostra.", d: "Per classificar-los mirem la <b>pell</b>, com <b>respiren</b>, com es <b>reprodueixen</b> i si mantenen la <b>temperatura</b> constant.", btn: 'Comencem' },
  { tap: ['llobarro', 'granota', 'sargantana'], t: "Toca el peix, l'amfibi i el rèptil.", ok: k => `<b>${INFO[k].n}</b> · ${INFO[k].g}. ${INFO[k].d}` },
  { tap: ['pardal', 'gat'], t: "Toca l'ocell i el mamífer.", ok: k => `<b>${INFO[k].n}</b> · ${INFO[k].g}. ${INFO[k].d}` },
  { tap: 'ratpenat', t: "I aquest, que vola? Toca'l.", ok: `<b>Ratpenat · Mamífer.</b> Té pèl i alleta les cries: és un mamífer que vola, no un ocell.` },
  { t: "Peixos, amfibis i rèptils: <b>ectoterms</b>. Ocells i mamífers: <b>homeoterms</b>.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: arrossega cada vertebrat al seu grup.", sort: { y: 0, items: keys.map(k => ({ k, ans: AN[k][1], why: `${AN[k][0]}: ${G[AN[k][1]][2]}` })), bins: BINS, place: (b, n) => R.wpos(b.obj).add(V(0, .02, (n - .5) * .55)), done: e => `<b>✓ Cinc grups${e ? '' : ' sense errors'}!</b> Fixa't: la tortuga és un rèptil i el ratpenat, un mamífer.` } },
  { t: "Repte 2: de quin grup és?", choice: [
    { q: "Té escates, respira amb pulmons tota la vida i pon a terra ous amb closca.", o: ['Rèptil', 'Amfibi', 'Peix'], a: 'Rèptil', e: "Com la sargantana o la tortuga." },
    { q: "Animal marí que respira aire per un orifici del cap, té temperatura constant i alleta les cries.", o: ['Mamífer (cetaci)', 'Peix', 'Rèptil'], a: 'Mamífer (cetaci)', e: "Com el dofí o la balena." },
    { q: "Al bosc, un animal de quatre potes, pell llisa i humida, negra amb taques grogues.", o: ['Una salamandra (amfibi)', 'Una sargantana (rèptil)', 'Un gat (mamífer)'], a: 'Una salamandra (amfibi)', e: "Pell nua i humida: amfibi urodel (amb cua)." },
  ] },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "El tauró (peix) i el dofí (mamífer) tenen una forma molt semblant. Per què?", o: ['Tots dos estan adaptats a nedar ràpid a l\'aigua', 'Són parents molt propers', 'Per casualitat'], a: 'Tots dos estan adaptats a nedar ràpid a l\'aigua', e: "Ambients iguals, solucions semblants." },
    { q: "Per què no s'ha d'alliberar mai una tortuga de Florida que teníem a casa?", o: ['És una espècie invasora que competeix amb les autòctones', 'Perquè es moriria de fred', 'Perquè mossega'], a: 'És una espècie invasora que competeix amb les autòctones', e: "Ha desplaçat les tortugues d'aigua d'aquí." },
  ] },
];
R.quiz = [
  { q: "Segons la seva temperatura, quins grups la mantenen constant?", o: ['Ocells i mamífers', 'Peixos i amfibis', 'Rèptils i ocells'], a: 0, e: "Són homeoterms." },
  { q: "Quin d'aquests mamífers pon ous?", o: ['Ornitorinc', 'Dofí', 'Ratpenat'], a: 0, e: "És un monotrema." },
  { q: "Què vol dir «herbívor»?", o: ["Que s'alimenta de plantes", 'Que menja carn', 'Que ho menja tot'], a: 0, e: "Herba + vor (que menja)." },
];
R.obs = { title: 'La col·lecció', intro: 'Toca un animal.', list: keys };
R.start();
