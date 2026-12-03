import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { sponge, jellyfish, earthworm, snail, octopus, starfish, spider, crab, insect, mussel, butterfly, caterpillar } from '../../lib/animals.js';
import { realify } from '../../lib/real.js';
const rl = (g, k) => { g.userData.realP = realify(g, k); return g; };
import { hud, retry, stars } from '../../lib/games.js';

const G = { por: ['PORÍFERS', '#e0a040', "Esponges: porus, sense teixits, sèssils."], cni: ['CNIDARIS', '#c8a8ff', "Meduses, coralls i anemones: tentacles urticants, simetria radial."], ane: ['ANÈL·LIDS', '#c87870', "Cucs amb el cos en anells."], mol: ['MOL·LUSCS', '#b8a080', "Cos tou; sovint amb closca."], art: ['ARTRÒPODES', '#e0b020', "Exosquelet i potes articulades."], equ: ['EQUINODERMS', '#e0703a', "Pell amb espines i simetria de cinc parts."] };
const AN = { esponja: ['Esponja', 'por', () => rl(sponge(), 'esponja'), .6], medusa: ['Medusa', 'cni', jellyfish, .6], cuc: ['Cuc de terra', 'ane', () => earthworm({ L: .7 }), 1], cargol: ['Cargol', 'mol', () => rl(snail(), 'cargol'), 1.1], pop: ['Pop', 'mol', () => rl(octopus(), 'pop'), .55], estrella: ['Estrella de mar', 'equ', () => rl(starfish(), 'estrella'), .9], aranya: ['Aranya', 'art', () => rl(spider(), 'aranya'), 1], cranc: ['Cranc', 'art', () => rl(crab(), 'cranc'), .9], formiga: ['Formiga', 'art', () => insect({ kind: 'formiga' }), 1] };
const INFO = {}; for (const k in AN) INFO[k] = { n: AN[k][0], g: G[AN[k][1]][0].charAt(0) + G[AN[k][1]][0].slice(1).toLowerCase(), d: G[AN[k][1]][2], col: G[AN[k][1]][1], r: 1.2 };
const R = room({
  unit: 't7', sala: 'sala5', unitName: 'Els animals invertebrats', title: 'Classifiquem invertebrats',
  how: ['Nou invertebrats en una vitrina.', 'Fes servir una clau i classifica\'ls en sis grups.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: la col·lecció.'],
  bg: 0x0d1214, info: INFO, view: { t: V(0, .3, .6), r: 3.0, dir: V(0, .9, 1), pz: 1.6 },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0d1214, 14, 30);
const felt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#20302e'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .04})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); } });
const top = mesh(null, new THREE.BoxGeometry(7.5, .12, 5), { map: felt, roughness: .95 }); top.position.set(0, -.06, .8);
const A = {}; const keys = Object.keys(AN);
keys.forEach((k, i) => { const o = AN[k][2](); o.scale.multiplyScalar(AN[k][3]); o.position.set(-3 + i * .75, k === 'medusa' ? .1 : 0, -.6); o.userData.home = o.position.clone(); o.userData.grab = .4; o.userData.dy = .55; W.add(o); R.part(k, o); A[k] = o; });
const BINS = {}; Object.entries(G).forEach(([k, [l, c]], i) => { const x = -2.4 + (i % 3) * 2.4, z = .9 + Math.floor(i / 3) * 1.5; const g = tray(R, x, z, new THREE.Color(c).getHex(), { w: 2.0, d: 1.1 }); BINS[k] = { obj: g, label: l, col: c, r: 1 }; });
R.on((dt, t) => { if (!A.medusa.userData.placed) A.medusa.position.y = .1 + Math.sin(t * 1.3) * .04; });
R.onReset(() => { for (const k in A) { A[k].position.copy(A[k].userData.home); A[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; });

R.mira = [
  { t: "La col·lecció d'invertebrats del museu.", d: "Els classifiquem en <b>grups</b> segons com és el seu <b>cos</b>.", btn: 'Comencem' },
  { tap: ['esponja', 'medusa'], t: "Toca l'esponja i la medusa: els invertebrats més senzills.", ok: k => `<b>${INFO[k].n}</b> · ${INFO[k].g}. ${INFO[k].d}` },
  { tap: ['cuc', 'cargol'], t: "Toca el cuc i el cargol.", ok: k => `<b>${INFO[k].n}</b> · ${INFO[k].g}. ${INFO[k].d}` },
  { tap: ['estrella', 'aranya'], t: "Toca l'estrella i l'aranya.", ok: k => `<b>${INFO[k].n}</b> · ${INFO[k].g}. ${INFO[k].d}` },
  { t: "Sis grups: <b>porífers, cnidaris, anèl·lids, mol·luscs, artròpodes i equinoderms</b>.", btn: 'Anem als reptes →' },
];
/* ── CONTRARELLOTGE: LA CINTA DEL MUSEU ── */
const BX = 16;
const beltT = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#1e2628'; g.fillRect(0, 0, w, h); g.fillStyle = '#2e3a3c'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 8, h); });
beltT.wrapS = beltT.wrapT = THREE.RepeatWrapping; beltT.repeat.set(9, 1);
const belt = mesh(null, new THREE.BoxGeometry(5.2, .2, 1.1), { map: beltT, roughness: .6 }); belt.position.set(BX, .1, 0);
for (const z of [-.6, .6]) { const rl = mesh(null, new THREE.BoxGeometry(5.3, .12, .08), { color: 0x8a9aa0, metalness: .8, roughness: .3 }); rl.position.set(BX, .24, z); }
const BL = new THREE.DirectionalLight(0xffffff, 1.2); BL.position.set(BX, 6, 3); BL.target.position.set(BX, 0, 0); BL.castShadow = true; BL.shadow.camera.left = BL.shadow.camera.bottom = -5; BL.shadow.camera.right = BL.shadow.camera.top = 5; W.add(BL, BL.target);
const CB = {}; Object.entries(G).forEach(([k, [l, c]], i) => { const x = BX - 1.3 + (i % 3) * 1.3; const b = new THREE.Group(); b.position.set(x, 0, -1.3 - Math.floor(i / 3) * 1.05); W.add(b);
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.0, .45, .8), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c), roughness: .5, clearcoat: .3, transparent: true, opacity: .85 })); box.position.y = .22; b.add(box);
  const lt = canvasTex(256, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#0d1214'; g.font = 'bold 36px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, w / 2, h / 2 + 2); }); const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .25), new THREE.MeshBasicMaterial({ map: lt })); lp.position.set(0, .25, .41); b.add(lp); CB[k] = { obj: b, l, c, n: 0 }; });
const BELT_AN = [['Esponja', 'por', () => { const o = rl(sponge(), 'esponja'); o.scale.setScalar(.5); return o; }], ['Medusa', 'cni', () => { const o = jellyfish(); o.scale.setScalar(.55); return o; }], ['Cuc de terra', 'ane', () => earthworm({ L: .7 }), ], ['Cargol', 'mol', () => rl(snail(), 'cargol')], ['Pop', 'mol', () => { const o = rl(octopus(), 'pop'); o.scale.setScalar(.5); return o; }], ['Musclo', 'mol', () => { const o = rl(mussel({ open: .2 }), 'musclo'); o.scale.setScalar(.7); return o; }],
  ['Estrella de mar', 'equ', () => rl(starfish({ s: .9 }), 'estrella')], ['Aranya', 'art', () => rl(spider(), 'aranya')], ['Cranc', 'art', () => { const o = rl(crab(), 'cranc'); o.scale.multiplyScalar(.9); return o; }], ['Formiga', 'art', () => insect({ kind: 'formiga' })], ['Marieta', 'art', () => insect({ kind: 'marieta' })], ['Papallona', 'art', () => rl(butterfly({ s: 1.2 }), 'papallona')], ['Eruga', 'art', () => caterpillar({ s: 1.6 })], ['Abella', 'art', () => rl(insect({ kind: 'abella' }), 'abella')]];
const BH = hud();
const K = { on: false, items: [], queue: [], spawnT: 0, speed: .4, ok: 0, miss: 0, err: 0, streak: 0, best: 0, total: 14, done: 0, cur: null };
let K_STEP = null;
function kClean() { K.items.forEach(it => W.remove(it.o)); K.items = []; }
function kReset() { kClean(); Object.assign(K, { on: false, spawnT: 0, speed: .4, ok: 0, miss: 0, err: 0, streak: 0, best: 0, done: 0, cur: null }); K.queue = BELT_AN.map(a => a).sort(() => Math.random() - .5); for (const k in CB) CB[k].n = 0; }
function kSpawn() { const a = K.queue.shift(); if (!a) return; const o = a[2](); o.position.set(BX - 2.5, .2, 0); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); W.add(o); K.items.push({ o, name: a[0], g: a[1], st: 'belt' }); }
function front() { return K.items.filter(i => i.st === 'belt').sort((a, b) => b.o.position.x - a.o.position.x)[0]; }
function kHud() { BH.set(`<span>✓ ${K.ok}</span><span>✗ ${K.err + K.miss}</span><span>Ratxa ${K.streak}${K.streak >= 3 ? ' 🔥' : ''}</span><span>Queden ${K.total - K.done}</span>`); }
function kAnswer(g) { const it = front(); if (!it || !K.on) return;
  if (g === it.g) { it.st = 'fly'; K.ok++; K.done++; K.streak++; K.best = Math.max(K.best, K.streak); K.speed = Math.min(1.0, K.speed + .04); const bin = CB[g]; const p0 = it.o.position.clone(), p1 = bin.obj.position.clone().add(V((bin.n % 3 - 1) * .25, .5, 0)); bin.n++;
    tween(500, k => { it.o.position.lerpVectors(p0, p1, k); it.o.position.y += Math.sin(k * Math.PI) * .8; it.o.scale.multiplyScalar(k > .7 ? .97 : 1); }).then(() => { it.st = 'in'; W.remove(it.o); }); R.say(`<b style="color:var(--gr)">✓ ${it.name}</b> → ${G[g][0].toLowerCase()}. ${G[g][2]}`); }
  else { K.err++; K.streak = 0; R.say(`<b style="color:var(--rd)">✗ ${it.name} no és ${G[g][0].toLowerCase()}.</b> Torna-hi, de pressa!`); const p = it.o.position.x; tween(240, k => it.o.position.x = p + Math.sin(k * Math.PI * 4) * .05); }
  kHud(); }
R.on((dt, t) => { beltT.offset.x -= dt * (K.on ? K.speed : .1) * 1.7; if (!K.on) return;
  K.spawnT -= dt; const fr = front(); if (K.spawnT <= 0 && K.queue.length && (!fr || fr.o.position.x > BX - 1.0)) { kSpawn(); K.spawnT = 1.4; }
  for (const it of K.items) if (it.st === 'belt') { it.o.position.x += dt * K.speed; it.o.rotation.y = t * .5; if (it.o.position.x > BX + 2.55) { it.st = 'out'; K.miss++; K.done++; K.streak = 0; R.say(`<b style="color:var(--rd)">S'ha escapat: ${it.name}</b> (era ${G[it.g][0].toLowerCase()}).`); tween(300, k => it.o.position.y = .2 - k * .8).then(() => W.remove(it.o)); kHud(); } }
  if (K.done >= K.total && !K.items.some(i => i.st === 'fly')) kEnd(); });
function kEnd() { K.on = false; BH.hide(); retry(R, K_STEP); const bad = K.err + K.miss; const st = bad === 0 ? 3 : bad <= 3 ? 2 : K.ok >= 7 ? 1 : 0;
  K_STEP.st.finish(`${stars(st)} · ${K.ok} de ${K.total} encerts · millor ratxa ${K.best}<br>Fixa't en la clau: <b>potes articulades</b> → artròpode; <b>cos tou</b> (amb closca o braços) → mol·lusc; <b>anells</b> → anèl·lid; <b>espines i 5 parts</b> → equinoderm; <b>tentacles urticants</b> → cnidari; <b>porus</b> → porífer.`, 'Següent →'); }
function beltStep() { const step = { t: "<b>Contrarellotge!</b> Els animals arriben per la cinta. Toca el <b>grup</b> del primer abans que caigui. Com més encertes, més de pressa va!", cam: { t: V(BX, .1, -.8), r: 3.6, dir: V(0, 1.3, 1) },
  enter: () => kReset(), leave: () => { K.on = false; BH.hide(); kClean(); },
  custom: (R, St) => { step.st = St; K_STEP = step; kReset(); const chips = document.getElementById('chips');
    chips.innerHTML = '<button class="ch" id="kstart" style="border-color:var(--am)">▶ Engega la cinta</button>';
    document.getElementById('kstart').onclick = () => { K.on = true; BH.show(); kHud(); R.say('');
      chips.innerHTML = Object.keys(G).map(k => `<button class="ch sm" data-g="${k}" style="border-color:${G[k][1]};color:${G[k][1]}">${G[k][0].charAt(0) + G[k][0].slice(1).toLowerCase()}</button>`).join('');
      chips.querySelectorAll('[data-g]').forEach(b => b.onclick = () => kAnswer(b.dataset.g)); }; } };
  return step; }
R.K = K; R.kAnswer = kAnswer; R.front = front;
R.onReset(() => { K.on = false; BH.hide(); kClean(); });
R.fes = [ beltStep(),
  { t: "Clau dicotòmica.", choice: [
    { enter: () => R.focus('cuc', 1.3), q: "Cuc de terra · Té potes articulades?", o: ['Sí', 'No'], shuffle: false, a: 'No', e: "No és artròpode. Seguim." },
    { enter: () => R.focus('cuc', 1.3), q: "Cuc de terra · Té el cos tou amb closca o braços?", o: ['Sí', 'No'], shuffle: false, a: 'No', e: "No és mol·lusc. Seguim." },
    { enter: () => R.focus('cuc', 1.3), q: "Cuc de terra · Té el cos dividit en anells?", o: ['Sí', 'No'], shuffle: false, a: 'Sí', e: "→ <b>Anèl·lid</b>." },
  ] },
  { t: "Últim repte: pensa-hi.", choice: [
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
