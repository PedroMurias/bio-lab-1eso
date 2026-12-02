import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { rock } from '../../lib/geo.js';

const RK = {
  granit: ['Granit', 'mag', 'Magmàtica plutònica', "El magma es va refredar <b>a poc a poc, sota terra</b>: els cristalls (quars, feldspat i mica) són grans i es veuen a simple vista."],
  basalt: ['Basalt', 'mag', 'Magmàtica volcànica', "La lava es va refredar <b>molt de pressa</b> a la superfície: cristalls tan petits que no es veuen. Forma el fons dels oceans."],
  pumita: ['Pumita', 'mag', 'Magmàtica volcànica', "Lava plena de gas que es va refredar de cop: és tan porosa que <b>sura</b> a l'aigua."],
  calcaria: ['Calcària', 'sed', 'Sedimentària', "Feta de restes de closques i esquelets acumulats al fons del mar. Sovint té <b>fòssils</b>. Fa bombolles amb àcid."],
  gres: ['Gres', 'sed', 'Sedimentària', "Grans de <b>sorra</b> enganxats. Es forma a platges, rius i deserts."],
  conglomerat: ['Conglomerat', 'sed', 'Sedimentària', "<b>Còdols arrodonits</b> per un riu o pel mar, enganxats amb un ciment natural."],
  marbre: ['Marbre', 'met', 'Metamòrfica', "Calcària transformada per <b>calor i pressió</b> sense fondre's. Blanca i amb vetes."],
  pissarra: ['Pissarra', 'met', 'Metamòrfica', "Argila transformada per la <b>pressió</b>: es separa en làmines planes. Teulades i pissarres d'escola."],
};
const INFO = {}; for (const k in RK) INFO[k] = { n: RK[k][0], g: RK[k][2], d: RK[k][3], col: { mag: '#ff7a4a', sed: '#e0c070', met: '#a8b0ff' }[RK[k][1]], r: 1.1 };
INFO.acid = { n: 'Àcid clorhídric (diluït)', d: "Unes gotes sobre una roca: si fa <b>bombolles</b> (efervescència), la roca té calcita. Sempre amb <b>ulleres i guants</b>.", col: '#ffc65c', r: 1.2 };
const R = room({
  unit: 't2', sala: 'sala3', unitName: 'La geosfera', title: 'Les roques',
  how: ['Vuit roques de veritat i com es van formar.', "Classifica-les i fes la prova de l'àcid.", 'Tres preguntes per guanyar el segell.', 'Mode lliure: examina cada roca.'],
  bg: 0x0d1214, info: INFO, view: { t: V(0, .3, .2), r: 2.7, dir: V(0, .7, 1) },
});
const { W, scene, mesh, M, tween } = R;
scene.fog = new THREE.Fog(0x0d1214, 12, 26);
const wood = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#5a3c26'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(30,15,5,${Math.random() * .25})`; g.fillRect(0, y, w, 1 + Math.random() * 2); } });
const top = mesh(null, new THREE.BoxGeometry(7, .12, 4.4), { map: wood, roughness: .55, clearcoat: .3 }); top.position.y = -.06;
const ROCKS = {}; const keys = Object.keys(RK);
keys.forEach((k, i) => { const r = rock(k, { s: .26, seed: i + 1 }); const x = -2.45 + (i % 4) * 1.6 + (i >= 4 ? .4 : 0), z = i < 4 ? -.4 : .7; r.position.set(x, 0, z); r.userData.home = r.position.clone(); r.userData.grab = .45; W.add(r); R.part(k, r); ROCKS[k] = r; });
// comptagotes d'àcid
const drop = new THREE.Group(); drop.position.set(2.9, 0, -1.4); W.add(drop);
{ const bot = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .35, 24), new THREE.MeshPhysicalMaterial({ color: 0x6a3a1a, transmission: .5, roughness: .1, transparent: true, opacity: .85 })); bot.position.y = .175; drop.add(bot); const lab = new THREE.Mesh(new THREE.CylinderGeometry(.142, .142, .14, 24, 1, true), new THREE.MeshBasicMaterial({ map: canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0a000'; g.beginPath(); g.moveTo(10, 50); g.lineTo(30, 14); g.lineTo(50, 50); g.fill(); g.fillStyle = '#000'; g.font = 'bold 22px sans-serif'; g.fillText('HCl', 62, 40); }) })); lab.position.y = .19; drop.add(lab); const tip = new THREE.Mesh(new THREE.CylinderGeometry(.03, .06, .18, 16), M(null, { color: 0xf0f0f0 })); tip.position.y = .44; drop.add(tip); const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 10).scale(1, 1.4, 1), M(null, { color: 0x202020, roughness: .6 })); bulb.position.y = .58; drop.add(bulb); }
drop.userData.grab = .5; drop.userData.dy = .8; drop.userData.home = drop.position.clone(); R.part('acid', drop);
const BUB = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .8, roughness: 0, transparent: true }), 80); BUB.visible = false; W.add(BUB);
let bubT = 0, bubAt = V();
R.on((dt, t) => { if (bubT > 0) { bubT -= dt; const d = new THREE.Object3D(); for (let i = 0; i < 80; i++) { const ph = (t * .8 + i * .37) % 1; d.position.copy(bubAt).add(V(Math.cos(i * 2.4) * .08 * Math.sqrt(i / 80), ph * .12, Math.sin(i * 2.4) * .08 * Math.sqrt(i / 80))); d.scale.setScalar(.5 + ph); d.updateMatrix(); BUB.setMatrixAt(i, d.matrix); } BUB.instanceMatrix.needsUpdate = true; if (bubT <= 0) BUB.visible = false; } });
const BINS = {}; [['mag', -2.2, 'MAGMÀTIQUES', '#ff7a4a'], ['sed', 0, 'SEDIMENTÀRIES', '#e0c070'], ['met', 2.2, 'METAMÒRFIQUES', '#a8b0ff']].forEach(([k, x, l, c]) => { const g = tray(R, x, 2.3, new THREE.Color(c).getHex(), { w: 2, d: 1.2 }); g.visible = false; BINS[k] = { obj: g, label: l, col: c, r: 1.1 }; });
R.onReset(() => { for (const k in ROCKS) { ROCKS[k].position.copy(ROCKS[k].userData.home); ROCKS[k].userData.placed = false; } for (const b in BINS) { BINS[b].obj.visible = false; BINS[b].n = 0; } drop.position.copy(drop.userData.home); BUB.visible = false; });

const CAM_SORT = { t: V(0, .2, 1.1), r: 3.4, dir: V(0, .95, 1), pz: 1.5 };
R.mira = [
  { t: "Vuit roques de Catalunya. Una <b>roca</b> és una barreja natural de minerals.", d: "Les classifiquem segons <b>com es van formar</b>: magmàtiques, sedimentàries i metamòrfiques.", btn: 'Comencem' },
  { tap: ['granit', 'basalt'], t: "Les <b>magmàtiques</b> neixen del magma. Toca el granit (clapejat) i el basalt (negre).", ok: k => `<b>${RK[k][0]} · ${RK[k][2]}.</b> ${RK[k][3]}` },
  { tap: ['calcaria', 'conglomerat'], t: "Les <b>sedimentàries</b> es fan amb restes acumulades. Toca la calcària (amb petxines) i el conglomerat (amb còdols).", ok: k => `<b>${RK[k][0]}.</b> ${RK[k][3]}` },
  { tap: ['marbre', 'pissarra'], t: "Les <b>metamòrfiques</b> són roques transformades. Toca el marbre i la pissarra.", ok: k => `<b>${RK[k][0]}.</b> ${RK[k][3]}` },
  { tap: 'acid', t: "Toca el flascó groc.", ok: `<b>Àcid.</b> ${INFO.acid.d}` },
  { t: "<b>Magmàtiques</b>: del magma. <b>Sedimentàries</b>: de sediments. <b>Metamòrfiques</b>: transformades per calor i pressió.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: arrossega cada roca a la safata del seu origen.", cam: CAM_SORT, leave: () => { for (const b in BINS) { BINS[b].obj.visible = false; BINS[b].n = 0; } for (const k in ROCKS) { ROCKS[k].position.copy(ROCKS[k].userData.home); ROCKS[k].userData.placed = false; } }, sort: { y: 0, items: keys.map(k => ({ k, ans: RK[k][1], why: `${RK[k][0]}: ${RK[k][3].replace(/<[^>]+>/g, '')}` })), bins: BINS,
    place: (b, n) => R.wpos(b.obj).add(V((n % 3 - 1) * .6, .02, (Math.floor(n / 3) - .3) * .5)), done: e => `<b>✓ Classificades${e ? '' : ' sense errors'}!</b> L'origen és el que decideix el grup, no el color.` } },
  { t: "Repte 2: posa unes gotes d'àcid a la <b>calcària</b> i al <b>granit</b>.", cam: { t: V(0, .2, .2), r: 2.4, dir: V(0, .7, 1) },
    custom: (R, St) => { const done = new Set(); R.pin(drop, 'Arrossega'); R.draggable({ y: 0, lift: .55, items: () => [drop], drop: async (ob) => { const k = keys.find(k => R.near(ob, ROCKS[k], .45)); if (!k) { R.say('Porta el flascó just a sobre d\'una roca.'); return false; } await R.moveTo(ob, R.wpos(ROCKS[k]).add(V(0, .45, 0)), 200);
      const fizz = k === 'calcaria' || k === 'marbre'; if (fizz) { bubAt = R.wpos(ROCKS[k]).add(V(0, .3, 0)); BUB.visible = true; bubT = 3; } R.say(fizz ? `<b>${RK[k][0]}: fa bombolles!</b> Té calcita (carbonat de calci), que reacciona amb l'àcid i desprèn CO₂.` : `<b>${RK[k][0]}:</b> no fa bombolles. No té calcita.`);
      if (k === 'calcaria' || k === 'granit') done.add(k); await R.wait(1500); await R.moveTo(ob, drop.userData.home, 400);
      if (done.size === 2) St.finish('<b>✓ Prova feta.</b> L\'àcid ens ajuda a reconèixer les roques calcàries (i el marbre, que és calcària transformada).', 'Següent repte →'); return true; } }); } },
  { t: "Repte 3: fes de geòleg.", choice: [
    { q: "Té cristalls visibles a simple vista? Sí → plutònica. No → volcànica. Una roca negra sense cristalls visibles és...", o: ['Volcànica, com el basalt', 'Plutònica, com el granit', 'Sedimentària'], a: 'Volcànica, com el basalt', e: "La lava es refreda tan de pressa que els cristalls no tenen temps de créixer." },
    { q: "En Pau troba una roca feta de còdols arrodonits enganxats. Què en pot deduir?", o: ['Els va arrodonir un riu o el mar', 'Es va formar dins un volcà', 'És una roca metamòrfica'], a: 'Els va arrodonir un riu o el mar', e: "És un conglomerat: l'aigua arrodoneix els còdols fregant-los." },
    { q: "Als Pirineus, a 1.500 m, trobes calcària amb fòssils de petxines. Què vol dir?", o: ['Es va formar al fons d\'un mar i després es va aixecar', 'Algú hi va portar petxines', 'Les petxines vivien a la muntanya'], a: 'Es va formar al fons d\'un mar i després es va aixecar', e: "Els moviments de l'escorça aixequen muntanyes." },
  ] },
];
R.quiz = [
  { q: "Quina d'aquestes roques NO és sedimentària?", o: ['La pissarra', 'La calcària', 'El gres', 'El conglomerat'], a: 0, e: "La pissarra és metamòrfica." },
  { q: "Quin criteri fa servir la classificació «magmàtiques, sedimentàries i metamòrfiques»?", o: ['Com s\'ha format la roca (el seu origen)', 'El color', 'La duresa'], a: 0, e: "L'origen." },
  { q: "Què vol dir que una roca és plutònica?", o: ['Que el magma es va refredar lentament a l\'interior de la Terra', 'Que ve de Plutó', 'Que es va formar al mar'], a: 0, e: "Per això té cristalls grans, com el granit." },
];
R.obs = { title: 'Les roques', intro: 'Toca una roca per veure-la de prop.', list: [...keys, 'acid'] };
R.start();
