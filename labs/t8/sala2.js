import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { fish } from '../../lib/animals.js';

const INFO = {
  aletes: { n: 'Aletes', d: "Per nedar i mantenir l'equilibri. La <b>cua</b> (aleta caudal) empeny el peix endavant.", col: '#9aa4ac', r: 1.6 },
  escates: { n: 'Escates', d: "Plaquetes d'os primes que cobreixen la pell com teules, amb una capa de mucositat que ajuda a lliscar.", col: '#b8c4cc', r: 1.4 },
  opercle: { n: 'Opercle', d: "Una tapa d'os que protegeix les <b>brànquies</b>. Els peixos ossis en tenen; els taurons (cartilaginosos), no.", col: '#a8b4bc', r: 1.1 },
  branquies: { n: 'Brànquies', d: "Làmines plenes de <b>vasos sanguinis</b> (per això són vermelles). L'aigua hi passa i la sang en capta l'<b>oxigen</b> dissolt.", col: '#d02030', r: 1 },
  linia: { n: 'Línia lateral', d: "Un sentit propi dels peixos: detecta els <b>moviments i vibracions</b> de l'aigua.", col: '#3a4a5a', r: 1.4 },
  bufeta: { n: 'Bufeta natatòria', d: "Una bossa de gas: si s'omple, el peix puja; si es buida, baixa. Així <b>regula la flotació</b> sense esforç.", col: '#f0f0e0', r: 1.4 },
};
const R = room({
  unit: 't8', sala: 'sala2', unitName: 'Els animals vertebrats', title: 'Els peixos',
  how: ['Un llobarro al laboratori, per fora i per dins.', "Aixeca l'opercle i fes pujar el peix a l'aquari.", 'Tres preguntes per guanyar el segell.', 'Mode lliure: el llobarro.'],
  bg: 0x0a1418, info: INFO, view: { t: V(0, .4, 0), r: 2.2, dir: V(.1, .4, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0a1418, 12, 26);
const tray = mesh(null, new THREE.BoxGeometry(2.6, .06, 1.3), { color: 0xd8dcdf, metalness: .6, roughness: .3 }); tray.position.y = .03;
const top = mesh(null, new THREE.BoxGeometry(7, .12, 3.4), { color: 0x2a3438, roughness: .6 }); top.position.y = -.06;
const F = fish({ s: 1.6 }); F.position.set(0, .06, 0); W.add(F);
const FP = F.userData.parts;
R.part('escates', FP.cos); FP.cos.userData.dy = .2; R.part('aletes', FP.aletes); FP.cua.userData.part = 'aletes'; FP.aletes.userData.anchor = FP.cua; FP.aletes.userData.dy = .25;
R.part('opercle', FP.opercle); R.part('branquies', FP.branquies); FP.branquies.visible = false; R.objs.linia = FP.linia; R.objs.bufeta = FP.bufeta; FP.bufeta.userData.dy = .15;
// aquari amb un segon peix (bufeta)
const AQ = new THREE.Group(); AQ.position.set(3.0, 0, 0); W.add(AQ);
const glassM = new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transmission: 1, thickness: .05, roughness: .03, transparent: true, side: THREE.DoubleSide });
const tank = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2, 1), glassM); tank.position.y = 1; AQ.add(tank);
const water = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.85, .96), new THREE.MeshPhysicalMaterial({ color: 0x3a8ac0, transparent: true, opacity: .25, roughness: .1, depthWrite: false })); water.position.y = .95; AQ.add(water);
const F2 = fish({ s: .7 }); AQ.add(F2); F2.position.set(0, .6, 0); const bl = F2.userData.parts.bufeta; bl.material = bl.material.clone(); bl.material.opacity = .85;
let gas = .3;
function setGas(k) { gas = k; bl.scale.setScalar(.5 + k * .9); }
setGas(.3);
let swimY = .6;
R.on((dt, t) => { const target = .25 + gas * 1.35; swimY += (target - swimY) * Math.min(1, dt * .8); F2.position.y = swimY + Math.sin(t * 1.2) * .02; F2.position.x = Math.sin(t * .4) * .2; F2.rotation.y = Math.cos(t * .4) > 0 ? 0 : Math.PI; F2.userData.parts.cua.rotation.y = Math.sin(t * 6) * .3; });
function opercle(k) { FP.opercle.rotation.y = -k * 1.2; FP.branquies.visible = k > .15; }
function inside(on) { FP.cos.material.transparent = on; FP.cos.material.opacity = on ? .35 : 1; FP.bufeta.material.opacity = on ? .9 : 0; FP.bufeta.material.transparent = true; }
R.onReset(() => { opercle(0); inside(false); setGas(.3); });

const CAM_AQ = { t: V(3.0, 1, 0), r: 2.2, dir: V(0, .15, 1) };
R.mira = [
  { t: "Un <b>llobarro</b> de la peixateria, a la safata de dissecció.", d: "Els peixos són vertebrats que viuen a l'aigua, respiren per <b>brànquies</b> i es mouen amb <b>aletes</b>.", btn: 'Comencem' },
  { tap: ['escates', 'aletes'], t: "Toca les escates del cos i les aletes.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'linia', t: "Fixa't en la ratlla fosca del costat. Toca-la.", ok: `<b>Línia lateral.</b> ${INFO.linia.d}` },
  { tap: 'opercle', t: "Toca la tapa que hi ha darrere de l'ull.", ok: `<b>Opercle.</b> ${INFO.opercle.d}` },
  { tap: 'bufeta', t: "Mirem per dins. Toca la bossa blanca.", enter: () => inside(true), leave: () => inside(false), ok: `<b>Bufeta natatòria.</b> ${INFO.bufeta.d}` },
  { t: "Peixos <b>ossis</b> (llobarro, sardina): esquelet d'os, opercle i bufeta. Peixos <b>cartilaginosos</b> (taurons, rajades): esquelet de cartílag, sense opercle ni bufeta.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: aixeca l'opercle amb les pinces per veure què hi ha a sota.", cam: { t: V(.55, .5, .2), r: 1.2, dir: V(.3, .3, 1) }, slider: { min: 0, max: 100, step: 1, val: 0, fmt: v => `${v}%`, on: (R, v) => opercle(v / 100), goal: v => v >= 85, ok: "<b>Brànquies!</b> Són de color vermell intens perquè estan plenes de vasos sanguinis: aquí la sang agafa l'oxigen de l'aigua." } },
  { t: "Repte 2: a l'aquari, omple la bufeta natatòria perquè el peix pugi a la superfície.", cam: CAM_AQ, slider: { min: 0, max: 100, step: 1, val: 30, fmt: v => `gas ${v}%`, on: (R, v) => setGas(v / 100), goal: () => swimY > 1.45, ok: "<b>✓ Puja!</b> Amb més gas a la bufeta, el peix és menys dens i sura més. Sense moure ni una aleta." } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Què li passa a un peix si queda fora de l'aigua?", o: ["Les brànquies s'enganxen i s'assequen, i no pot captar oxigen", 'Respira per la pell', 'No li passa res'], a: "Les brànquies s'enganxen i s'assequen, i no pot captar oxigen", e: "Per això s'ofega, encara que a l'aire hi hagi més oxigen." },
    { q: "La classe compara el llobarro amb un gat (petit tauró). Quina diferència trobaran?", o: ['El gat és cartilaginós i no té opercle; el llobarro és ossi', 'El gat té pulmons', 'Cap'], a: 'El gat és cartilaginós i no té opercle; el llobarro és ossi', e: "Els taurons tenen fenedures branquials a la vista." },
    { q: "Un pescador puja de cop un peix de molta fondària i té el ventre inflat. Per què?", o: ['El gas de la bufeta natatòria s\'expandeix en baixar la pressió', 'Ha menjat massa', 'Ha empassat aire'], a: 'El gas de la bufeta natatòria s\'expandeix en baixar la pressió', e: "A dalt hi ha menys pressió i el gas ocupa més." },
  ] },
];
R.quiz = [
  { q: "Quina funció té la bufeta natatòria dels peixos ossis?", o: ['Regular la flotació per pujar o baixar sense esforç', 'Respirar', 'Digerir'], a: 0, e: "És un flotador." },
  { q: "En aixecar l'opercle, l'Arnau veu làmines de color vermell intens. Per què són vermelles?", o: ['Perquè tenen molts vasos sanguinis plens de sang', 'Perquè el peix està malalt', 'Perquè són músculs'], a: 0, e: "Són les brànquies." },
  { q: "Aproximadament, quina part de les espècies de vertebrats són peixos?", o: ['Gairebé la meitat', 'Una desena part', 'Totes'], a: 0, e: "Prop del 48 %." },
];
R.obs = { types: [
  { n: 'Llobarro', title: 'El llobarro', intro: 'Toca cada part.', list: ['escates', 'aletes', 'linia', 'opercle', 'branquies', 'bufeta'], enter: () => { opercle(.9); } },
  { n: 'Aquari', cam: CAM_AQ, title: "L'aquari", intro: 'El peix regula la flotació amb la bufeta.', list: ['bufeta'] },
] };
R.start();
