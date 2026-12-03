import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { sponge, jellyfish, starfish, butterfly, earthworm, snail, crab, mussel, octopus, am } from '../../lib/animals.js';
import { realify } from '../../lib/real.js';
const rl = (g, k) => { g.userData.realP = realify(g, k); return g; };
import { organic } from '../../lib/bio3d.js';
import { hud, tapPick, retry, stars } from '../../lib/games.js';

const INFO = {
  esponja: { n: 'Esponja', g: 'Porífers', d: "L'animal més senzill: un sac ple de porus per on entra l'aigua amb l'aliment. Viu <b>fixada</b> a les roques (sèssil) i no té simetria.", col: '#e0a040', r: 1.6 },
  medusa: { n: 'Medusa', g: 'Cnidaris', d: "Té <b>simetria radial</b>: com un pastís, la pots tallar per molts plans. Els tentacles tenen <b>cnidòcits</b>, cèl·lules urticants que piquen.", col: '#c8a8ff', r: 1.8 },
  estrella: { n: 'Estrella de mar', g: 'Equinoderms', d: "Simetria radial de <b>cinc parts</b>. Camina amb centenars de peus petits (peus ambulacrals).", col: '#e0703a', r: 1.4 },
  papallona: { n: 'Papallona', g: 'Artròpodes', d: "<b>Simetria bilateral</b>: només un pla la divideix en dues meitats iguals, dreta i esquerra.", col: '#f08a20', r: 1.4 },
  cuc: { n: 'Cuc de terra', g: 'Anèl·lids', d: "Cos dividit en <b>anells</b>. També té simetria bilateral: cap, cua, costat dret i esquerre.", col: '#c87870', r: 1.4 },
  sMed: { n: 'Medusa', col: '#c8a8ff' }, sEst: { n: 'Estrella', col: '#e0703a' }, sPap: { n: 'Papallona', col: '#f08a20' }, sCuc: { n: 'Cuc', col: '#c87870' }, sEsp: { n: 'Esponja', col: '#e0a040' }, sCar: { n: 'Cargol', col: '#b8a080' },
};
const R = room({
  unit: 't7', sala: 'sala1', unitName: 'Els animals invertebrats', title: 'Què és un animal?',
  how: ['Esponges, meduses, estrelles i cucs: com són els animals.', 'Busca la simetria amb un mirall i classifica.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: el fons de la bassa.'],
  bg: 0x08141a, info: INFO, view: { t: V(0, .5, 0), r: 3.4, dir: V(0, .55, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x08141a, 12, 26);
const sand = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c8b088'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8000; i++) { g.fillStyle = `rgba(${120 + Math.random() * 80},${100 + Math.random() * 60},${60 + Math.random() * 40},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const floor = mesh(null, new THREE.CylinderGeometry(3.4, 3.6, .2, 72), { map: sand, roughness: 1, bumpMap: sand, bumpScale: 2 }); floor.position.y = -.1;
const add = (k, ob, x, z, y = 0) => { ob.position.set(x, y, z); W.add(ob); R.part(k, ob); return ob; };
const SP = add('esponja', rl(sponge(), 'esponja'), -2.0, -.8);
const JF = add('medusa', jellyfish(), -.6, -1.0, .4);
const SF = add('estrella', rl(starfish({ s: 1.2 }), 'estrella'), 1.0, -.6);
const BF = add('papallona', rl(butterfly({ s: 1.8 }), 'papallona'), .4, .7, .1);
const EW = add('cuc', earthworm({ L: 1.2 }), -1.4, .8); EW.rotation.y = .4;
// mirall (pla de simetria) sobre la papallona
const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .8), new THREE.MeshPhysicalMaterial({ color: 0x9ad8ff, transparent: true, opacity: .28, roughness: .05, metalness: .3, side: THREE.DoubleSide, depthWrite: false })); mirror.position.set(.4, .45, .7); mirror.visible = false; W.add(mirror);
const edge = new THREE.LineSegments(new THREE.EdgesGeometry(mirror.geometry), new THREE.LineBasicMaterial({ color: 0x9ad8ff })); mirror.add(edge);
let mAng = 60;
function setMirror(a) { mAng = a; mirror.rotation.y = a * Math.PI / 180; }
R.on((dt, t) => { JF.position.y = .4 + Math.sin(t * 1.2) * .1; JF.userData.tent.forEach((tn, i) => tn.rotation.y = Math.sin(t + i) * .05); BF.userData.wings.forEach(w => w.rotation.x = w.userData.s * Math.sin(t * 3) * .25); });
// classificar per simetria
const SG = new THREE.Group(); SG.visible = false; W.add(SG); const SM = {};
const sAdd = (k, ob, i, sc) => { ob.scale.multiplyScalar(sc); ob.position.set(-2.2 + i * .9, 0, 2.0); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .5; SG.add(ob); R.part(k, ob); SM[k] = ob; };
sAdd('sMed', jellyfish(), 0, .5); sAdd('sEst', rl(starfish(), 'estrella'), 1, .8); sAdd('sPap', rl(butterfly(), 'papallona'), 2, 1.2); sAdd('sCuc', earthworm({ L: .6 }), 3, 1); sAdd('sEsp', rl(sponge(), 'esponja'), 4, .55); sAdd('sCar', rl(snail(), 'cargol'), 5, 1);
const BINS = {}; [['rad', -1.9, 'RADIAL', '#c8a8ff'], ['bil', 0, 'BILATERAL', '#f0b020'], ['cap', 1.9, 'SENSE SIMETRIA', '#8a9aa0']].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.3, new THREE.Color(c).getHex(), { w: 1.7, d: 1.0 }); SG.add(g); BINS[k] = { obj: g, label: l, col: c, r: .9 }; });
R.onReset(() => { mirror.visible = false; SG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; });

R.mira = [
  { t: "El fons d'una bassa de mar. Tots aquests éssers són <b>animals</b>.", d: "Els animals són <b>pluricel·lulars</b>, <b>eucariotes</b> i <b>heteròtrofs</b>: s'alimenten d'altres éssers vius. El 95 % són <b>invertebrats</b>: no tenen ossos.", btn: 'Comencem' },
  { tap: 'esponja', t: "Sembla una planta, però no ho és. Toca l'esponja.", ok: `<b>Esponja.</b> ${INFO.esponja.d}` },
  { tap: 'medusa', t: "Toca la medusa.", ok: `<b>Medusa.</b> ${INFO.medusa.d}` },
  { tap: 'estrella', t: "Toca l'estrella de mar.", ok: `<b>Estrella de mar.</b> ${INFO.estrella.d}` },
  { tap: ['papallona', 'cuc'], t: "Toca la papallona i el cuc.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "Simetria <b>radial</b> (medusa, estrella) o <b>bilateral</b> (papallona, cuc, nosaltres). Les esponges no en tenen.", btn: 'Anem als reptes →' },
];
/* ── JOC: BUSCA A LA BASSA ── */
const PX = 13;
const pSand = mesh(null, organic(new THREE.CylinderGeometry(3.3, 3.5, .3, 80, 3), .03, 2), { map: sand, color: 0x9a8a70, roughness: 1, bumpMap: sand, bumpScale: 2 }); pSand.position.set(PX, -.15, 0);
const pWater = new THREE.Mesh(new THREE.CircleGeometry(3.3, 64).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x3a9ab0, transparent: true, opacity: .16, roughness: .05, clearcoat: 1, depthWrite: false })); pWater.position.set(PX, .75, 0); W.add(pWater);
{ const L = new THREE.DirectionalLight(0xfff4e0, 1.1); L.position.set(PX + 2, 6, 3); L.target.position.set(PX, 0, 0); L.castShadow = true; L.shadow.camera.left = L.shadow.camera.bottom = -4; L.shadow.camera.right = L.shadow.camera.top = 4; W.add(L, L.target); }
const rockM = new THREE.MeshPhysicalMaterial({ color: 0x6a6a62, roughness: .85, bumpMap: grain, bumpScale: 3, flatShading: true });
const weedM = new THREE.MeshPhysicalMaterial({ color: 0x4a7a2a, roughness: .6, side: THREE.DoubleSide });
function anemone(col = 0xd04a6a) { const g = new THREE.Group(); const m = am(col, { roughness: .4, clearcoat: .6 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, .14, 20).translate(0, .07, 0), m); g.add(b);
  for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, r = .03 + (k % 2) * .04; const t = new THREE.Mesh(new THREE.CapsuleGeometry(.012, .12, 2, 6).translate(0, .06, 0), m); t.position.set(Math.cos(a) * r, .14, Math.sin(a) * r); t.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); t.userData.ph = k; g.add(t); } g.userData.tent = g.children.slice(1); return g; }
const PK = { // tipus d'animal → [nom, simetria, fet]
  esponja: ['Esponja', 'cap', 'Té porus i viu fixada.'], anemone: ['Anemone de mar', 'rad', 'És un cnidari amb tentacles urticants.'], estrella: ['Estrella de mar', 'rad', 'Equinoderm: cinc braços i espines.'],
  cranc: ['Cranc', 'bil', 'Artròpode amb exosquelet.'], musclo: ['Musclo', 'bil', 'Mol·lusc bivalve, fixat a la roca.'], cargol: ['Cargol de mar', 'bil', 'Mol·lusc gasteròpode.'], cuc: ['Cuc marí', 'bil', 'Anèl·lid: cos en anells.'], pop: ['Pop', 'bil', 'Mol·lusc cefalòpode que s\'amaga als forats.'] };
const MAKE = { esponja: () => { const o = rl(sponge(), 'esponja'); o.scale.setScalar(.45); return o; }, anemone: () => anemone(), estrella: () => rl(starfish({ s: .55 }), 'estrella'), cranc: () => { const o = rl(crab(), 'cranc'); o.scale.multiplyScalar(.6); return o; }, musclo: () => { const o = rl(mussel({ open: .1 }), 'musclo'); o.scale.setScalar(.5); return o; }, cargol: () => { const o = rl(snail({ s: .55 }), 'cargol'); return o; }, cuc: () => earthworm({ L: .45, col: 0xd08a5a }), pop: () => { const o = rl(octopus({ col: 0x8a6a5a }), 'pop'); o.scale.setScalar(.35); return o; } };
// [tipus, x, z, roca a sobre?, rotació]
const LAYOUT = [['estrella', -1.6, .9, true], ['cranc', 1.2, 1.1, true], ['cuc', -.2, -1.6, true], ['pop', 2.0, -.6, true], ['esponja', -2.1, -.7, false], ['anemone', .4, .1, false], ['musclo', -.9, -.2, false], ['cargol', 1.0, -1.5, false], ['anemone', -1.0, 1.9, false], ['estrella', 2.2, 1.0, false]];
const ROCKS = [], PAN = [];
const rnd = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(7);
LAYOUT.forEach(([k, x, z, under], i) => { const a = MAKE[k](); a.scale.multiplyScalar(1.35); a.position.set(PX + x, 0, z); a.rotation.y = rnd() * 6.28; a.traverse(m => { if (m.isMesh) m.castShadow = true; }); W.add(a); a.userData.kind = k; a.userData.found = false; PAN.push(a);
  if (under) { const r = new THREE.Mesh(organic(new THREE.DodecahedronGeometry(.42, 1), .12, 3 + i), rockM); r.scale.set(1.2, .6, 1); r.position.set(PX + x, .18, z); r.castShadow = r.receiveShadow = true; W.add(r); r.userData.home = r.position.clone(); r.userData.cover = a; ROCKS.push(r); } });
// roques decoratives i algues (algunes amaguen només sorra)
for (let i = 0; i < 6; i++) { const a = i * 1.1 + .4, rr = 1.3 + (i % 3) * .55; const r = new THREE.Mesh(organic(new THREE.DodecahedronGeometry(.38, 1), .12, 20 + i), rockM); r.scale.set(1.2, .6, 1); r.position.set(PX + Math.cos(a) * rr, .16, Math.sin(a) * rr * .85 + .1); r.castShadow = r.receiveShadow = true; W.add(r); r.userData.home = r.position.clone(); r.userData.cover = null; ROCKS.push(r); }
for (let i = 0; i < 26; i++) { const g = new THREE.Mesh(new THREE.PlaneGeometry(.06, .5).translate(0, .25, 0), weedM); const a = rnd() * 6.28, rr = .6 + rnd() * 2.4; g.position.set(PX + Math.cos(a) * rr, 0, Math.sin(a) * rr); g.rotation.y = rnd() * 3; g.userData.ph = rnd() * 6; W.add(g); PAN.push(g); g.userData.weed = true; }
const flipped = new Set();
function resetPool() { flipped.clear(); ROCKS.forEach(r => { r.position.copy(r.userData.home); r.rotation.set(0, 0, 0); }); PAN.forEach(a => { if (!a.userData.weed) { a.userData.found = false; } }); R.untag(true); }
async function flipRock(r) { if (flipped.has(r)) return; flipped.add(r); const h = r.userData.home, dir = V(r.position.x - PX, 0, r.position.z).normalize();
  await tween(450, k => { r.position.set(h.x + dir.x * .55 * k, h.y + Math.sin(k * Math.PI) * .35, h.z + dir.z * .55 * k); r.rotation.set(dir.z * k * 1.4, 0, -dir.x * k * 1.4); }); }
R.on((dt, t) => { PAN.forEach(a => { if (a.userData.weed) a.rotation.z = Math.sin(t * 1.3 + a.userData.ph) * .15; else if (a.userData.tent) a.userData.tent.forEach(tn => tn.rotation.y = Math.sin(t * 2 + tn.userData.ph) * .3); }); pWater.material.opacity = .14 + Math.sin(t) * .03; });
const PH = hud();
const P = { on: false, mode: null, t: 0, found: 0, err: 0, clue: 0, flips: 0 };
const CLUES = [
  { q: "Té <b>simetria radial</b> i <b>tentacles urticants</b>.", ok: ['anemone'] },
  { q: "Viu <b>fixada</b>, té <b>porus</b> i <b>no té simetria</b>.", ok: ['esponja'] },
  { q: "Té <b>potes articulades</b> i un <b>exosquelet</b> dur.", ok: ['cranc'] },
  { q: "Té el <b>cos tou</b> protegit per <b>dues valves</b>.", ok: ['musclo'] },
  { q: "Té <b>cinc braços</b> i la pell amb espines.", ok: ['estrella'] },
  { q: "Té el <b>cos en anells</b>. Busca sota les roques!", ok: ['cuc'] },
];
const CAM_P = { t: V(PX, .1, .35), r: 3.6, dir: V(0, 1.1, 1) };
let P_STEP = null;
function pHud() { PH.set(P.mode === 'cens' ? `<span>Animals trobats ${P.found}/10</span><span>⏱ ${Math.max(0, Math.ceil(P.t))} s</span>` : `<span>Pista ${Math.min(P.clue + 1, CLUES.length)}/${CLUES.length}</span><span>Errors ${P.err}</span>`); }
function pEnd() { P.on = false; PH.hide(); retry(R, P_STEP);
  if (P.mode === 'cens') { const st = P.found >= 10 ? 3 : P.found >= 8 ? 2 : P.found >= 5 ? 1 : 0; P_STEP.st.finish(`${stars(st)} · ${P.found} de 10 animals<br>Molts invertebrats de la bassa <b>s'amaguen sota les roques</b> o viuen <b>fixats</b> i semblen plantes o pedres. Recorda: <b>deixa les roques com estaven</b>!`); }
  else { const st = P.err === 0 ? 3 : P.err <= 2 ? 2 : 1; P_STEP.st.finish(`${stars(st)} · ${P.err} errors<br>Has identificat cada animal per les seves <b>característiques</b>: simetria, cos, extremitats i on viu.`); } }
tapPick(R, () => [...ROCKS.filter(r => !flipped.has(r)), ...PAN.filter(a => !a.userData.weed && !a.userData.found && !(ROCKS.find(r => r.userData.cover === a && !flipped.has(r))))], async (o) => {
  if (ROCKS.includes(o)) { P.flips++; await flipRock(o); if (!o.userData.cover && P.mode === 'cens') R.say('Aquí només hi ha sorra.'); return; }
  const k = o.userData.kind;
  if (P.mode === 'cens') { o.userData.found = true; P.found++; R.tag(`✓ ${PK[k][0]}`, '#5ad06a', o, .35); R.say(`<b>${PK[k][0]}.</b> ${PK[k][2]}`); pHud(); if (P.found >= 10) pEnd(); return; }
  const C = CLUES[P.clue]; if (C.ok.includes(k)) { o.userData.found = true; R.tag(`✓ ${PK[k][0]}`, '#5ad06a', o, .35); P.clue++; pHud(); if (P.clue >= CLUES.length) return pEnd(); R.say(`<b style="color:var(--gr)">✓ ${PK[k][0]}!</b> Següent pista: ${CLUES[P.clue].q}`); }
  else { P.err++; pHud(); R.say(`<b style="color:var(--rd)">És ${PK[k][0].toLowerCase()}:</b> ${PK[k][2]} No encaixa. Pista: ${C.q}`); } }, () => P.on);
R.on(dt => { if (P.on && P.mode === 'cens') { P.t -= dt; pHud(); if (P.t <= 0) pEnd(); } });
function poolStep(mode) { const step = { t: mode === 'cens' ? "<b>Cens de la bassa</b>: troba els <b>10 animals</b>. Alguns semblen pedres o plantes... i d'altres s'amaguen <b>sota les roques</b> (toca-les per girar-les)." : "<b>Pistes</b>: llegeix la pista i toca l'animal que hi encaixa.", cam: CAM_P,
  enter: () => resetPool(), leave: () => { P.on = false; PH.hide(); R.untag(true); },
  custom: (R, St) => { step.st = St; P_STEP = step; Object.assign(P, { mode, on: false, t: 75, found: 0, err: 0, clue: 0, flips: 0 }); const chips = document.getElementById('chips');
    chips.innerHTML = '<button class="ch" id="pstart" style="border-color:var(--am)">▶ Comença</button>';
    document.getElementById('pstart').onclick = () => { chips.innerHTML = ''; P.on = true; PH.show(); pHud(); R.say(mode === 'cens' ? 'Pots girar la càmera per mirar des d\'un altre costat.' : `Pista: ${CLUES[0].q}`); }; } };
  return step; }
R.P = P; R.ROCKS = ROCKS; R.PAN = PAN;
R.onReset(() => { P.on = false; PH.hide(); resetPool(); });
R.fes = [ poolStep('cens'), poolStep('pistes'),
  { t: "Gira el mirall fins que divideixi la papallona en dues meitats iguals.", cam: { t: V(.4, .3, .7), r: 1.8, dir: V(0, 1.2, 1) }, enter: () => { mirror.visible = true; setMirror(60); }, leave: () => { mirror.visible = false; },
    slider: { min: -90, max: 90, step: 1, val: 60, fmt: v => `${v}°`, on: (R, v) => setMirror(v), goal: v => Math.abs(v) <= 4, ok: "<b>✓ Simetria bilateral!</b> Només hi ha un pla que la divideix en dues meitats iguals: el que va del cap a la cua." } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Quina característica tenen TOTS els animals?", o: ["Són heteròtrofs: s'alimenten d'altres éssers vius", 'Tenen esquelet', 'Es desplacen'], a: "Són heteròtrofs: s'alimenten d'altres éssers vius", e: "Les esponges no es desplacen i molts no tenen esquelet." },
    { q: "Què vol dir que un animal és «sèssil»?", o: ['Que viu fixat i no es desplaça', 'Que no menja', 'Que viu sol'], a: 'Que viu fixat i no es desplaça', e: "Com les esponges, els coralls o els musclos." },
    { q: "Un petit crustaci frega els tentacles d'una anemone de mar. Què passa?", o: ['Els cnidòcits disparen verí i el paralitzen', "L'anemone s'amaga", 'No passa res'], a: 'Els cnidòcits disparen verí i el paralitzen', e: "Les anemones són cnidaris, com les meduses." },
  ] },
];
R.quiz = [
  { q: "Aproximadament, quin percentatge de les espècies animals són invertebrats?", o: ['Un 95 %', 'Un 50 %', 'Un 10 %'], a: 0, e: "Gairebé tots!" },
  { q: "Una papallona té la meitat dreta i la meitat esquerra iguals. Quin tipus de simetria té?", o: ['Bilateral', 'Radial', 'Cap'], a: 0, e: "Un sol pla de simetria." },
  { q: "Quin d'aquests animals té simetria radial?", o: ['La medusa', 'El cuc de terra', 'La formiga'], a: 0, e: "Com un paraigua." },
];
R.obs = { title: 'La bassa', intro: 'Toca un animal.', list: ['esponja', 'medusa', 'estrella', 'papallona', 'cuc'] };
R.start();
