import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=6';
import { grain } from '../../lib/bio3d.js';
import { rock } from '../../lib/geo.js';
import { organic } from '../../lib/bio3d.js';
import { hud, tapPick, retry, stars } from '../../lib/games.js';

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
/* ── EXCURSIÓ GEOLÒGICA ── */
const EX = 16;
const land = mesh(null, organic(new THREE.CylinderGeometry(3.6, 3.8, .3, 72, 2), .03, 5), { color: 0x7a8a5a, roughness: 1, bumpMap: grain, bumpScale: 3 }); land.position.set(EX, -.15, 0);
{ const L = new THREE.DirectionalLight(0xfff4e0, 1.3); L.position.set(EX + 2, 6, 3); L.target.position.set(EX, 0, 0); L.castShadow = true; L.shadow.camera.left = L.shadow.camera.bottom = -4; L.shadow.camera.right = L.shadow.camera.top = 4; W.add(L, L.target); }
const volc = new THREE.Mesh(organic(new THREE.ConeGeometry(1, 1.1, 24, 4, true), .06, 7), new THREE.MeshPhysicalMaterial({ color: 0x4a3a34, roughness: .95, flatShading: true, side: THREE.DoubleSide })); volc.position.set(EX - 2.1, .5, -1.6); volc.castShadow = true; W.add(volc);
const cliff = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, .6), new THREE.MeshPhysicalMaterial({ map: canvasTex(128, 128, (g, w, h) => { const c = ['#d8cca8', '#c8b890', '#e0d4b4', '#b8a880', '#d0c098']; for (let y = 0; y < h; y += 12) { g.fillStyle = c[(y / 12) % 5]; g.fillRect(0, y, w, 12); } }), roughness: .9, bumpMap: grain, bumpScale: 3 })); cliff.position.set(EX + 1.6, .5, -2); cliff.castShadow = true; W.add(cliff);
const riverG = new THREE.Mesh(new THREE.PlaneGeometry(.7, 6).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x4a8aa0, roughness: .05, clearcoat: 1 })); riverG.position.set(EX + .2, .03, .4); riverG.rotation.y = 1.2; W.add(riverG);
const ER = {}; const EPOS = { granit: [-.4, -1.6], basalt: [-1.5, -.9], pumita: [-2.6, -.6], calcaria: [1.3, -1.45], gres: [2.4, .9], conglomerat: [.7, .9], marbre: [2.6, -.6], pissarra: [-1.6, 1.4] };
for (const k in EPOS) { const r = rock(k, { s: .27, seed: 40 + k.length }); r.position.set(EX + EPOS[k][0], .02, EPOS[k][1]); r.traverse(m => { if (m.isMesh) m.castShadow = true; }); W.add(r); const hit = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.copy(r.position).add(V(0, .12, 0)); W.add(hit); ER[k] = { r, hit, got: false }; }
const LUPA = { granit: 'Grans visibles de tres colors: blancs, rosats i negres brillants.', basalt: 'Negra i compacta: no es veu cap gra.', pumita: 'Plena de foradets, molt lleugera.', calcaria: 'Clara, amb restes de <b>petxines fòssils</b>.', gres: 'Feta de grans de sorra enganxats; rasposa.', conglomerat: 'Còdols arrodonits enganxats amb ciment.', marbre: 'Blanca, amb vetes i cristalls brillants.', pissarra: 'Fosca i en <b>làmines</b> planes.' };
const FIZZ = { calcaria: true, marbre: true };
const GMISS = [
  { q: "Troba una roca amb <b>fòssils</b> de petxines.", ok: ['calcaria'] },
  { q: "Troba una roca <b>volcànica que sura</b> a l'aigua.", ok: ['pumita'] },
  { q: "Troba una roca amb <b>grans grossos de tres colors</b> (es va refredar a poc a poc sota terra).", ok: ['granit'] },
  { q: "Troba una roca que es <b>separa en làmines</b> (es feia servir per a teulades).", ok: ['pissarra'] },
  { q: "Troba una roca <b>blanca que fa bombolles amb àcid</b> però que <b>no</b> té fòssils.", ok: ['marbre'] },
  { q: "Troba una roca feta de <b>còdols arrodonits</b> pel riu.", ok: ['conglomerat'] },
];
const BUB2 = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 8, 6), BUB.material, 60); BUB2.visible = false; W.add(BUB2); let b2T = 0; const b2At = V();
R.on((dt, t) => { if (b2T > 0) { b2T -= dt; const d = new THREE.Object3D(); for (let i = 0; i < 60; i++) { const ph = (t * .8 + i * .37) % 1; d.position.copy(b2At).add(V(Math.cos(i * 2.4) * .1 * Math.sqrt(i / 60), ph * .15, Math.sin(i * 2.4) * .1 * Math.sqrt(i / 60))); d.scale.setScalar(.5 + ph); d.updateMatrix(); BUB2.setMatrixAt(i, d.matrix); } BUB2.instanceMatrix.needsUpdate = true; if (b2T <= 0) BUB2.visible = false; } });
const GX_ = { on: false, tool: 'lupa', mi: 0, err: 0, uses: 0 }; const GHd = hud();
function gxHud() { GHd.set(`<span>Missió ${Math.min(GX_.mi + 1, GMISS.length)}/${GMISS.length}</span><span>Eina: ${{ lupa: '🔍 Lupa', acid: '💧 Àcid', recull: '🎒 Recull' }[GX_.tool]}</span><span>Errors ${GX_.err}</span>`); }
let GX_STEP = null;
function gxDraw() { const chips = document.getElementById('chips'); chips.innerHTML = [['lupa', '🔍 Lupa'], ['acid', '💧 Àcid'], ['recull', '🎒 Recull-la']].map(([k, n]) => `<button class="ch ${GX_.tool === k ? 'pick' : ''}" data-tl="${k}">${n}</button>`).join(''); chips.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => { GX_.tool = b.dataset.tl; gxDraw(); gxHud(); }); }
tapPick(R, () => Object.values(ER).filter(e => !e.got).map(e => e.hit), o => { const k = Object.keys(ER).find(x => ER[x].hit === o); const M = GMISS[GX_.mi]; GX_.uses++;
  if (GX_.tool === 'lupa') { R.say(`🔍 ${LUPA[k]}<br><small style="color:var(--mu)">Missió: ${M.q}</small>`); return; }
  if (GX_.tool === 'acid') { const f = FIZZ[k]; if (f) { BUB2.visible = true; b2T = 2.5; b2At.copy(ER[k].r.position).add(V(0, .15, 0)); } R.say(`💧 ${f ? '<b>Fa bombolles!</b> Té calcita.' : 'No passa res.'}<br><small style="color:var(--mu)">Missió: ${M.q}</small>`); return; }
  if (M.ok.includes(k)) { ER[k].got = true; ER[k].r.visible = false; GX_.mi++; R.say(`✓ <b>${RK[k][0]}</b> · ${RK[k][2]}. ${RK[k][3]}${GX_.mi < GMISS.length ? `<br><br>Missió següent: ${GMISS[GX_.mi].q}` : ''}`); gxHud(); if (GX_.mi >= GMISS.length) gxEnd(); }
  else { GX_.err++; R.say(`<b style="color:var(--rd)">Aquesta roca no és la que busques.</b> Fes servir la lupa o l'àcid abans de recollir. Missió: ${M.q}`); gxHud(); } }, () => GX_.on);
function gxEnd() { GX_.on = false; GHd.hide(); retry(R, GX_STEP); const st = GX_.err === 0 ? 3 : GX_.err <= 2 ? 2 : 1;
  GX_STEP.st.finish(`${stars(st)} · ${GX_.err} errors<br>Un bon geòleg <b>observa</b> (lupa), fa <b>proves</b> (àcid) i pensa <b>on</b> ha trobat la roca: al costat del volcà, al riu, al penya-segat...`, 'Següent →'); }
function geoStep() { const step = { t: "Repte 1 · <b>Excursió geològica.</b> Tria una eina i toca les roques del paisatge. Quan trobis la que demana la missió, <b>recull-la</b>.", cam: { t: V(EX, -.4, .3), r: 4.7, dir: V(0, 1.2, 1) },
  enter: () => { Object.values(ER).forEach(e => { e.got = false; e.r.visible = true; }); }, leave: () => { GX_.on = false; GHd.hide(); },
  custom: (R, St) => { step.st = St; GX_STEP = step; Object.assign(GX_, { on: true, tool: 'lupa', mi: 0, err: 0, uses: 0 }); Object.values(ER).forEach(e => { e.got = false; e.r.visible = true; }); GHd.show(); gxHud(); R.say(`Missió 1: ${GMISS[0].q}`); gxDraw(); } };
  return step; }
R.GX = GX_; R.ER = ER;
R.onReset(() => { GX_.on = false; GHd.hide(); });
R.fes = [ geoStep(),
  { t: "Repte 2: arrossega cada roca a la safata del seu origen.", cam: CAM_SORT, leave: () => { for (const b in BINS) { BINS[b].obj.visible = false; BINS[b].n = 0; } for (const k in ROCKS) { ROCKS[k].position.copy(ROCKS[k].userData.home); ROCKS[k].userData.placed = false; } }, sort: { y: 0, items: keys.map(k => ({ k, ans: RK[k][1], why: `${RK[k][0]}: ${RK[k][3].replace(/<[^>]+>/g, '')}` })), bins: BINS,
    place: (b, n) => R.wpos(b.obj).add(V((n % 3 - 1) * .6, .02, (Math.floor(n / 3) - .3) * .5)), done: e => `<b>✓ Classificades${e ? '' : ' sense errors'}!</b> L'origen és el que decideix el grup, no el color.` } },
  { t: "Últim repte: fes de geòleg.", choice: [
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
