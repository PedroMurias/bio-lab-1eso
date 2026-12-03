import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { fish, frog, lizard, bird, mammal, am } from '../../lib/animals.js';
import { realify } from '../../lib/real.js';
const rl = (g, k) => { g.userData.realP = realify(g, k); return g; };
import { hud, retry, stars } from '../../lib/games.js';

const G = { pei: ['PEIXOS', '#6a9ab0', "Escates, aletes, brànquies. Ectoterms."], amf: ['AMFIBIS', '#4a8a3a', "Pell nua i humida, metamorfosi, ous sense closca."], rep: ['RÈPTILS', '#8a8a3a', "Escates, pulmons, ous amb closca. Ectoterms."], ocl: ['OCELLS', '#c89a5a', "Plomes, bec, ous amb closca. Homeoterms."], mam: ['MAMÍFERS', '#c86a4a', "Pèl, llet, gairebé tots vivípars. Homeoterms."] };
function turtle() { const g = lizard({ s: .8, col: 0x5a6a3a }); const sh = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.4, .7, 1.1), new THREE.MeshPhysicalMaterial({ map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#6a5a2a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a2a10'; c.lineWidth = 4; for (let x = 0; x < w; x += 40) for (let y = 0; y < h; y += 34) { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; c.lineTo(x + 20 + Math.cos(a) * 18, y + 17 + Math.sin(a) * 16); } c.closePath(); c.stroke(); } }), roughness: .5, clearcoat: .5 })); sh.position.set(-.05, .07, 0); g.add(sh); return g; }
function bat() { const g = mammal({ s: .45, col: 0x4a3a30 }); const wm = am(0x3a2a22, { side: THREE.DoubleSide, roughness: .7 }); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.35, 3, 0, Math.PI).scale(1, .5, 1), wm); w.rotation.x = -Math.PI / 2; w.position.set(0, .25, s * .1); w.scale.z = s; g.add(w); } return g; }
const AN = { llobarro: ['Llobarro', 'pei', () => fish({ s: .5 })], granota: ['Granota', 'amf', () => rl(frog({ s: .8 }), 'granota')], sargantana: ['Sargantana', 'rep', () => rl(lizard({ s: .8 }), 'sargantana')], tortuga: ['Tortuga', 'rep', () => rl(turtle(), 'tortuga')], pardal: ['Pardal', 'ocl', () => rl(bird({ s: .7 }), 'pardal')], gat: ['Gat', 'mam', () => rl(mammal({ s: .55 }), 'gat')], ratpenat: ['Ratpenat', 'mam', () => rl(bat(), 'ratpenat')] };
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
/* ── CONTRARELLOTGE: L'ANIMAL MISTERIÓS (com menys pistes, més punts) ── */
const MX = 14;
const stage = mesh(null, new THREE.CylinderGeometry(1.2, 1.35, .3, 48), { color: 0x2a3438, roughness: .4, clearcoat: .5 }); stage.position.set(MX, .15, 0);
const spot = new THREE.SpotLight(0xffffff, 0, 8, .5, .5); spot.position.set(MX, 4, 2); spot.target.position.set(MX, .3, 0); W.add(spot, spot.target);
const MYS = [
  ['Llobarro', 'pei', () => fish({ s: .7 }), ['Pon molts ous.', 'Té la temperatura de l\'aigua.', 'Té el cos cobert d\'escates.', 'Respira per brànquies.', 'Es mou amb aletes.']],
  ['Salamandra', 'amf', () => lizard({ s: 1, col: 0x1a1a1a }), ['Té quatre potes i cua.', 'És de sang freda.', 'La pell és nua, sense escates, i sempre humida.', 'Les cries neixen a l\'aigua i respiren per brànquies.', 'Fa metamorfosi.']],
  ['Tortuga', 'rep', null, ['Viu molts anys.', 'Pon ous a la sorra.', 'Els ous tenen closca.', 'És de sang freda i té escates.', 'Respira per pulmons tota la vida.']],
  ['Ratpenat', 'mam', null, ['Vola.', 'Surt de nit.', 'Té el cos cobert de pèl.', 'Les cries neixen vives.', 'Les mares alleten les cries.']],
  ['Granota', 'amf', () => rl(frog({ s: 1 }), 'granota'), ['Menja insectes.', 'És de sang freda.', 'Té la pell humida i sense escates.', 'Pon ous sense closca a l\'aigua.', 'De petita és un capgròs.']],
  ['Gavina', 'ocl', () => bird({ s: 1.1, col: 0xe8e8e8 }), ['Viu a la costa.', 'Menja peixos.', 'Pon ous amb closca.', 'Té la temperatura sempre igual.', 'Té el cos cobert de plomes.']],
  ['Sargantana', 'rep', () => rl(lizard({ s: 1.2 }), 'sargantana'), ['Té quatre potes i cua.', 'Pren el sol al matí.', 'Té la pell seca.', 'Té escates.', 'Pon ous amb closca a terra.']],
  ['Gat', 'mam', () => rl(mammal({ s: .9 }), 'gat'), ['Té quatre potes.', 'Caça ratolins.', 'Té la temperatura sempre igual.', 'Té pèl.', 'Alleta les cries.']],
];
MYS[2][2] = () => { const o = AN.tortuga[2](); o.scale.multiplyScalar(1.4); return o; }; MYS[3][2] = () => { const o = AN.ratpenat[2](); o.scale.multiplyScalar(1.8); return o; };
const MH = hud();
const MQ = { on: false, i: 0, clue: 0, ct: 0, pts: 0, err: 0, t: 0, o: null, mats: [], order: [], solved: 0, lock: false };
let MQ_STEP = null;
function silhouette(o) { const mats = []; o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); mats.push({ m: m.material, c: m.material.color ? m.material.color.clone() : null, sh: m.material.sheen || 0, ei: m.material.envMapIntensity ?? 1, cc: m.material.clearcoat || 0 }); } }); mats.forEach(x => x.ok = true); MQ.mats = mats; reveal(0); return mats; }
function reveal(k) { MQ.mats.forEach(x => { if (!x.c) return; x.m.color.setRGB(0, 0, 0).lerp(x.c, k); if ('sheen' in x.m) x.m.sheen = x.sh * k; x.m.envMapIntensity = x.ei * k; if ('clearcoat' in x.m) x.m.clearcoat = x.cc * k; if (x.m.emissive) x.m.emissive.setScalar(0); }); }
function mqNext() { if (MQ.o) W.remove(MQ.o); MQ.lock = false; if (MQ.i >= MQ.order.length) return mqEnd(); const a = MQ.order[MQ.i]; const o = MQ.o = a[2](); o.position.set(MX, .3, 0); W.add(o); MQ.clue = 1; MQ.ct = 0; MQ.mats = []; (o.userData.realP || Promise.resolve()).then(() => { if (MQ.o !== o) return; MQ.mats = silhouette(o); mqSay(); }); }
function mqSay() { const a = MQ.order[MQ.i]; R.say(a[3].slice(0, MQ.clue).map((c, i) => `<div>${i + 1}. ${c}</div>`).join('') + `<div style="color:var(--mu);font-size:13px">Si encertes ara: <b style="color:var(--am)">+${6 - MQ.clue} punts</b></div>`); reveal((MQ.clue - 1) / 6); }
function mqHud() { MH.set(`<span>Animal ${Math.min(MQ.i + 1, MQ.order.length)}/${MQ.order.length}</span><span>⭐ ${MQ.pts} punts</span><span>⏱ ${Math.max(0, Math.ceil(MQ.t))} s</span>`); }
function mqAnswer(g) { if (!MQ.on || MQ.lock) return; const a = MQ.order[MQ.i];
  if (g === a[1]) { MQ.lock = true; const p = 6 - MQ.clue; MQ.pts += p; MQ.solved++; reveal(1); R.say(`<b style="color:var(--gr)">✓ ${a[0]}!</b> +${p} punts · ${G[g][0].charAt(0) + G[g][0].slice(1).toLowerCase()}: ${G[g][2]}`); setTimeout(() => { MQ.i++; mqNext(); }, 1600); }
  else { MQ.err++; MQ.pts = Math.max(0, MQ.pts - 2); R.say(`<b style="color:var(--rd)">✗ No és ${G[g][0].toLowerCase()}!</b> −2 punts.` + a[3].slice(0, MQ.clue).map((c, i) => `<div>${i + 1}. ${c}</div>`).join('')); }
  mqHud(); }
R.on((dt, t) => { if (MQ.o) MQ.o.rotation.y = t * .5; if (!MQ.on) return; MQ.t -= dt; if (!MQ.lock) { MQ.ct += dt; if (MQ.ct > 3.2 && MQ.clue < 5) { MQ.clue++; MQ.ct = 0; mqSay(); } } if (MQ.t <= 0) return mqEnd(); mqHud(); });
function mqEnd() { MQ.on = false; MH.hide(); spot.intensity = 0; retry(R, MQ_STEP); const max = MQ.order.length * 5; const st = MQ.pts >= max * .6 ? 3 : MQ.pts >= max * .4 ? 2 : MQ.pts > 0 ? 1 : 0;
  MQ_STEP.st.finish(`${stars(st)} · ${MQ.pts} punts · ${MQ.solved} de ${MQ.order.length} animals<br>Les pistes «fluixes» (té potes, pon ous) serveixen per a molts grups. Les <b>clau</b> són: <b>plomes</b> → ocell; <b>pèl i llet</b> → mamífer; <b>pell nua i humida</b> → amfibi; <b>escates i pulmons</b> → rèptil; <b>brànquies i aletes</b> → peix.`, 'Següent →'); }
function mysStep() { const step = { t: "<b>L'animal misteriós.</b> Les pistes van sortint i l'animal s'il·lumina. Com <b>abans</b> l'endevinis, <b>més punts</b>... però si falles, en perds 2!", cam: { t: V(MX, .05, 0), r: 1.9, dir: V(0, .5, 1) },
  enter: () => { MQ.on = false; spot.intensity = 30; }, leave: () => { MQ.on = false; MH.hide(); spot.intensity = 0; if (MQ.o) { W.remove(MQ.o); MQ.o = null; } },
  custom: (R, St) => { step.st = St; MQ_STEP = step; const chips = document.getElementById('chips'); chips.innerHTML = '<button class="ch" id="mgo" style="border-color:var(--am)">▶ Comença</button>';
    document.getElementById('mgo').onclick = () => { Object.assign(MQ, { on: true, i: 0, pts: 0, err: 0, t: 120, solved: 0, order: [...MYS].sort(() => Math.random() - .5).slice(0, 7) }); spot.intensity = 30; MH.show(); mqNext(); mqHud();
      chips.innerHTML = Object.keys(G).map(k => `<button class="ch sm" data-g="${k}" style="border-color:${G[k][1]};color:${G[k][1]}">${G[k][0].charAt(0) + G[k][0].slice(1).toLowerCase()}</button>`).join('');
      chips.querySelectorAll('[data-g]').forEach(b => b.onclick = () => mqAnswer(b.dataset.g)); }; } };
  return step; }
R.MQ = MQ; R.mqAnswer = mqAnswer;
R.onReset(() => { MQ.on = false; MH.hide(); spot.intensity = 0; if (MQ.o) { W.remove(MQ.o); MQ.o = null; } });
R.fes = [ mysStep(),
  { t: "Arrossega cada vertebrat al seu grup.", sort: { y: 0, items: keys.map(k => ({ k, ans: AN[k][1], why: `${AN[k][0]}: ${G[AN[k][1]][2]}` })), bins: BINS, place: (b, n) => R.wpos(b.obj).add(V(0, .02, (n - .5) * .55)), done: e => `<b>✓ Cinc grups${e ? '' : ' sense errors'}!</b> Fixa't: la tortuga és un rèptil i el ratpenat, un mamífer.` } },
  { t: "Últim repte: pensa-hi.", choice: [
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
