import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { insect, spider, crab, caterpillar, am } from '../../lib/animals.js';
import { realify } from '../../lib/real.js';
const rl = (g, k) => { g.userData.realP = realify(g, k); return g; };

const INFO = {
  cap: { n: 'Cap', d: "Hi ha els ulls (compostos, fets de milers d'ullets), la boca i un parell d'<b>antenes</b>.", col: '#5a3a20', r: 1 },
  antenes: { n: 'Antenes', d: "Òrgans dels sentits: toquen i <b>oloren</b>. Els insectes en tenen un parell.", col: '#3a2a10', r: 1 },
  torax: { n: 'Tòrax', d: "La part del mig: d'aquí surten les <b>3 parells de potes</b> i, si en té, les <b>ales</b>.", col: '#5a3a20', r: 1 },
  abdomen: { n: 'Abdomen', d: "La part de darrere: hi ha l'<b>aparell digestiu, respiratori i reproductor</b>.", col: '#5a3a20', r: 1 },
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
const SPI = rl(spider({ s: 1.6 }), 'aranya'); SPI.position.set(-2.1, 0, -.6); SPI.rotation.y = .6; W.add(SPI); R.part('aranya', SPI);
const CR = rl(crab({ s: 1.7 }), 'cranc'); CR.position.set(2.0, 0, -.4); CR.rotation.y = -.5; W.add(CR); R.part('cranc', CR);
// exosquelet vell (per a la muda)
const old = rl(crab({ s: 1.7 }), 'cranc'); old.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = .5; m.material.color.set(0xb89070); } }); old.position.copy(CR.position); old.rotation.copy(CR.rotation); old.visible = false; W.add(old);
const crM = []; CR.traverse(m => { if (m.isMesh) crM.push(m.material); });
function moult(k) { old.visible = k > .05; old.position.set(CR.position.x + k * .7, 0, CR.position.z + k * .3); CR.scale.setScalar(1.7 * (1 + Math.max(0, k - .4) * .25)); const soft = k > .3 && k < .95 ? 1 : 0; crM.forEach(m => { m.color.set(soft ? 0xf0b090 : 0xd0602a); m.roughness = soft ? .9 : .4; }); }
// centpeus (miriàpode)
function centipede() { const g = new THREE.Group(); const m = am(0xa05a2a, { roughness: .4, clearcoat: .6, bumpMap: null }); const lm = am(0x8a4a1a, { bumpMap: null }); for (let i = 0; i < 14; i++) { const x = (i - 7) * .06; { const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8).scale(1, .6, 1.4), m); b.position.set(x, .04, Math.sin(i * .6) * .02); g.add(b); } for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .1, 4), lm); l.position.set(x, .03, s * .06); l.rotation.x = s * 1.1; g.add(l); } } return g; }
const SG = new THREE.Group(); SG.visible = false; W.add(SG); const SM = {};
[['sForm', insect({ kind: 'formiga', s: .8 })], ['sAbe', rl(insect({ kind: 'abella', s: .8 }), 'abella')], ['sMar', insect({ kind: 'marieta', s: .8 })], ['sAra', rl(spider({ s: .8 }), 'aranya')], ['sCra', rl(crab({ s: .7 }), 'cranc')], ['sCen', centipede()]].forEach(([k, ob], i) => { ob.position.set(-2.4 + i * .95, 0, 2.2); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .4; SG.add(ob); R.part(k, ob); SM[k] = ob; });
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
/* ── TALLER: munta un artròpode peça a peça ── */
const AX = 0, AZ = 1.2, AY = .32;   // centre del muntatge
const tubeM = (pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, r, 6), m);
const PM = { cos: am(0x2a1a08, { roughness: .35, clearcoat: .8, bumpMap: null }), pota: am(0x1a1008, { roughness: .45, bumpMap: null }), ull: am(0x0a0a0a, { roughness: .1, clearcoat: 1, bumpMap: null }), ala: new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .7, roughness: .1, transparent: true, opacity: .5, side: THREE.DoubleSide, iridescence: .9 }), ara: am(0x3a2a1a, { roughness: .8, bumpScale: 3 }) };
const stripes = canvasTex(64, 128, (g, w, h) => { for (let y = 0; y < h; y += 16) { g.fillStyle = (y / 16) % 2 ? '#1a1408' : '#e8b018'; g.fillRect(0, y, w, 16); } });
const MAKE = {
  cap: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 16), PM.cos)); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12).scale(.7, 1, .6), PM.ull); e.position.set(.06, .03, s * .09); g.add(e); } return g; },
  torax: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16).scale(1.25, .95, .95), am(0x8a6a30, { roughness: .9, bumpScale: 3 }))); return g; },
  abdomen: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.2, 28, 18).rotateZ(Math.PI / 2).scale(1.5, 1, 1), new THREE.MeshPhysicalMaterial({ map: stripes, roughness: .6, sheen: 1 }))); return g; },
  cefalo: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 16).scale(1.25, .7, 1), PM.ara)); for (let i = 0; i < 4; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), PM.ull); e.position.set(.2, .06, (i - 1.5) * .035); g.add(e); } return g; },
  abdomenA: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.24, 28, 18).scale(1.2, 1, 1), PM.ara)); return g; },
  pota: () => { const g = new THREE.Group(); g.add(tubeM([V(0, 0, 0), V(.02, .1, .2)], .014, PM.pota)); g.add(tubeM([V(.02, .1, .2), V(.05, -.28, .34)], .011, PM.pota)); return g; },
  antena: () => { const g = new THREE.Group(); g.add(tubeM([V(0, 0, 0), V(.12, .16, .04), V(.26, .22, .1)], .007, PM.pota)); return g; },
  ala: () => { const g = new THREE.Group(); const w = new THREE.Mesh(new THREE.CircleGeometry(.2, 24).scale(.55, 1, 1), PM.ala); w.rotation.x = -Math.PI / 2; w.position.z = .2; g.add(w); return g; },
};
const NAME = { cap: 'Cap', torax: 'Tòrax', abdomen: 'Abdomen', cefalo: 'Cefalotòrax', abdomenA: 'Abdomen (aranya)', pota: 'Pota', antena: 'Antena', ala: 'Ala' };
const LEVELS = {
  insecte: { title: "Munta una <b>abella</b>. Primer el cos (de davant a darrere) i després potes, antenes i ales. Hi ha peces que sobren!", slots: [['cap', .52], ['torax', .14], ['abdomen', -.34]], kit: ['abdomen', 'cap', 'cefalo', 'torax', ...Array(8).fill('pota'), ...Array(4).fill('antena'), ...Array(4).fill('ala')],
    mount: { pota: 'torax', antena: 'cap', ala: 'torax' }, rule: { pota: [6], antena: [2], ala: [0, 2, 4] },
    bad: { pota: n => n === 8 ? "Amb <b>8 potes</b> seria un aràcnid, no un insecte!" : n < 6 ? `Té ${n} potes. Els insectes en tenen <b>6</b> (3 parells).` : `Té ${n} potes. Els insectes en tenen <b>6</b>.`, antena: n => n === 4 ? "<b>Dos parells d'antenes</b> són de crustaci, no d'insecte." : "Els insectes tenen <b>un parell</b> d'antenes.", ala: () => "Les ales van de dues en dues: un o dos parells." },
    win: "<b>Bzzz! L'abella vola!</b> Cap amb antenes i ulls, tòrax amb <b>6 potes</b> i <b>4 ales</b>, i abdomen." },
  aranya: { title: "Ara munta una <b>aranya</b>. Compte: el seu cos és diferent.", slots: [['cefalo', .3], ['abdomenA', -.22]], kit: ['abdomenA', 'cefalo', 'cap', 'torax', ...Array(8).fill('pota'), ...Array(2).fill('antena'), ...Array(2).fill('ala')],
    mount: { pota: 'cefalo', antena: 'cefalo', ala: 'cefalo' }, rule: { pota: [8], antena: [0], ala: [0] },
    bad: { pota: n => n === 6 ? "Amb <b>6 potes</b> seria un insecte! Les aranyes en tenen <b>8</b>." : `Té ${n} potes. Les aranyes en tenen <b>8</b> (4 parells).`, antena: () => "Les aranyes <b>no tenen antenes</b>.", ala: () => "Les aranyes <b>no tenen ales</b>." },
    win: "<b>L'aranya camina!</b> Dues parts (cefalotòrax i abdomen), <b>8 potes</b> i cap antena." },
};
const SLOT_WHY = { cap: "El <b>cap</b>, amb els ulls, va al davant.", torax: "El <b>tòrax</b> va al mig: d'aquí surten potes i ales.", abdomen: "L'<b>abdomen</b>, el més gros, va al darrere.", cefalo: "L'aranya té el cap i el tòrax units: el <b>cefalotòrax</b>, al davant.", abdomenA: "L'abdomen de l'aranya, rodó, va al darrere." };
let KIT = [], SLOTS = [], SEG = {}, ATT = { pota: [], antena: [], ala: [] }, errs = 0, alive = false, LV = null;
const slotRing = () => { const r = new THREE.Mesh(new THREE.TorusGeometry(.2, .012, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffc65c, transparent: true, opacity: .8 })); r.rotation.x = Math.PI / 2; return r; };
function clearKit() { for (const p of KIT) W.remove(p); for (const s of SLOTS) W.remove(s.ring); KIT = []; SLOTS = []; SEG = {}; ATT = { pota: [], antena: [], ala: [] }; alive = false; }
function buildKit(lv) {
  clearKit(); LV = LEVELS[lv]; errs = 0;
  LV.slots.forEach(([k, x], i) => { const ring = slotRing(); ring.position.set(AX + x, .02, AZ); W.add(ring); SLOTS.push({ k, x, ring, piece: null }); });
  const n = LV.kit.length; LV.kit.forEach((k, i) => { const p = MAKE[k](); p.userData.kind = k; p.userData.grab = k === 'pota' || k === 'antena' ? .28 : .35; const row = i < 4 ? 0 : 1 + Math.floor((i - 4) / 8), col = i < 4 ? i : (i - 4) % 8;
    p.position.set(row === 0 ? -1.2 + col * .8 : -1.75 + col * .5, .1, AZ - .75 - row * .45); if (k === 'pota') p.rotation.set(0, Math.PI / 2, 0); if (k === 'ala' || k === 'antena') p.rotation.y = Math.PI / 2;
    p.userData.tray = { pos: p.position.clone(), rot: p.rotation.clone() }; p.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.part = 'kit'; } }); W.add(p); KIT.push(p); });
}
function mountPose(kind, i, seg) {
  const c = seg.position, side = i % 2 ? -1 : 1, j = Math.floor(i / 2);
  if (kind === 'pota') { const nPairs = LV === LEVELS.aranya ? 4 : 3; return { pos: c.clone().add(V(((nPairs - 1) / 2 - j) * .085, -.04, side * .1)), rot: new THREE.Euler(0, side > 0 ? -.15 * (j - 1) : Math.PI + .15 * (j - 1), 0) }; }
  if (kind === 'antena') return { pos: c.clone().add(V(.08, .08 + j * .03, side * (.04 + j * .03))), rot: new THREE.Euler(0, side > 0 ? -.4 - j * .3 : .4 + j * .3, 0) };
  return { pos: c.clone().add(V(-.04 - j * .12, .13, side * .05)), rot: new THREE.Euler(0, side > 0 ? 0 : Math.PI, 0).clone() };
}
function relayout(kind) { const seg = SEG[LV.mount[kind]]; ATT[kind].forEach((p, i) => { const m = mountPose(kind, i, seg); p.position.copy(m.pos); p.rotation.copy(m.rot); p.userData.base = m.rot.y; }); }
function detach(p) { for (const k in ATT) { const i = ATT[k].indexOf(p); if (i >= 0) { ATT[k].splice(i, 1); relayout(k); } } }
async function toTray(p) { detach(p); await R.moveTo(p, p.userData.tray.pos, 350); p.rotation.copy(p.userData.tray.rot); }
function kitDrop(p) {
  const k = p.userData.kind, pos = p.position;
  if (MAKE[k] && ['cap', 'torax', 'abdomen', 'cefalo', 'abdomenA'].includes(k)) {
    const sl = SLOTS.find(s => Math.hypot(pos.x - (AX + s.x), pos.z - AZ) < .3);
    if (!sl) return toTray(p);
    if (sl.piece) { R.say('Aquest lloc ja està ocupat.'); return toTray(p); }
    if (sl.k !== k) { errs++; R.no(!LV.slots.find(s => s[0] === k) ? `${NAME[k]}: aquesta peça no és d'aquest animal.` : SLOT_WHY[k]); return toTray(p); }
    sl.piece = p; SEG[k] = p; p.position.set(AX + sl.x, AY, AZ); p.rotation.set(0, 0, 0); sl.ring.visible = false; R.ok(`${NAME[k]} col·locat.`); refresh(); return;
  }
  const segK = Object.keys(SEG).find(s => SEG[s].position.distanceTo(V(pos.x, AY, pos.z)) < .32);
  if (!segK) return toTray(p);
  if (segK !== LV.mount[k]) { errs++; R.no(k === 'pota' ? (segK === 'cap' ? "Les potes no surten del cap: surten del <b>tòrax</b>." : "A l'abdomen no hi ha potes: surten del <b>" + (LV === LEVELS.aranya ? 'cefalotòrax' : 'tòrax') + "</b>.") : k === 'antena' ? "Les antenes van al <b>cap</b>." : "Les ales surten del <b>tòrax</b>."); return toTray(p); }
  if (ATT[k].length >= (k === 'pota' ? 8 : 4)) { R.say('No hi caben més.'); return toTray(p); }
  detach(p); ATT[k].push(p); relayout(k); R.say(`${NAME[k]}s: ${ATT[k].length}`); refresh();
}
function refresh() {
  const chips = document.getElementById('chips'); const ready = SLOTS.every(s => s.piece);
  chips.innerHTML = ready ? '<button class="ch" id="live" style="border-color:var(--am)">▶ Dona-li vida</button>' : '';
  if (ready) document.getElementById('live').onclick = test;
}
let STEP = null;
function test() {
  const probs = []; for (const k of ['pota', 'antena', 'ala']) if (!LV.rule[k].includes(ATT[k].length)) probs.push(LV.bad[k](ATT[k].length));
  if (probs.length) { errs++; R.no(probs.join(' ')); return; }
  alive = true; document.getElementById('chips').innerHTML = '';
  const st = errs === 0 ? 3 : errs <= 2 ? 2 : 1;
  STEP.finish(`<b style="font-size:22px;color:var(--am)">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</b><br>${LV.win}${errs ? ` <i>(${errs} errors pel camí)</i>` : ''}`);
}
R.on((dt, t) => { if (!alive) return; ATT.pota.forEach((p, i) => p.rotation.y = p.userData.base + Math.sin(t * 9 + i * 1.7) * .25); ATT.ala.forEach((p, i) => p.rotation.x = (i % 2 ? -1 : 1) * Math.sin(t * 45) * .5); ATT.antena.forEach((p, i) => p.rotation.z = Math.sin(t * 3 + i) * .15); const lift = LV === LEVELS.insecte ? .25 + Math.sin(t * 2) * .05 : Math.abs(Math.sin(t * 6)) * .01; for (const p of KIT) if (p.userData.y0 === undefined) p.userData.y0 = p.position.y; for (const p of [...Object.values(SEG), ...ATT.pota, ...ATT.antena, ...ATT.ala]) p.position.y = p.userData.y0 + lift; });
function buildStep(lv) {
  return { t: LEVELS[lv].title, cam: { t: V(0, .15, AZ - .5), r: 1.95, dir: V(0, 1.1, .7) },
    enter: () => { buildKit(lv); ANT.visible = SPI.visible = CR.visible = false; },
    leave: () => { clearKit(); ANT.visible = SPI.visible = CR.visible = true; },
    custom: (R, St) => { STEP = St; R.draggable({ y: .1, lift: .25, items: () => KIT.filter(p => !alive), start: p => R.label(NAME[p.userData.kind], p), drop: async p => { R.unlabel(); await kitDrop(p); return true; } }); R.say('Arrossega les peces de la safata fins als anells grocs.'); refresh(); } };
}
R.onReset(() => { clearKit(); ANT.visible = SPI.visible = CR.visible = true; });
Object.defineProperty(R, 'KITp', { get: () => KIT }); R.kitDrop = kitDrop; R.kitTest = () => test();
R.fes = [
  buildStep('insecte'), buildStep('aranya'),
  { t: "El cranc ha crescut i la closca li va petita. Fes-lo mudar.", cam: { t: V(2.3, .3, -.2), r: 2.2, dir: V(-.2, .7, 1) }, slider: { min: 0, max: 100, step: 1, val: 0, fmt: v => v < 30 ? 'closca vella' : v < 95 ? 'muda: closca tova' : 'closca nova', on: (R, v) => moult(v / 100), goal: v => v >= 98, ok: "<b>Muda feta.</b> L'exosquelet no creix: per fer-se gran, l'artròpode se'n desprèn i en fa un de nou. Mentre és tou, és molt <b>vulnerable</b>." } },
  { t: "Pensa-hi.", choice: [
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
