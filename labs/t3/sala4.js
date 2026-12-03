import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { stars } from '../../lib/games.js';

const INFO = {
  salada: { n: 'Aigua salada', g: '97 ampolles de 100', d: "Mars i oceans. No es pot beure ni regar sense treure-li la <b>sal</b> (<b>dessalinitzar</b>).", col: '#2a6ab0', r: 3.4 },
  gel: { n: 'Gel', g: '2 ampolles', d: "Glaceres i casquets polars: hi ha la <b>major part de l'aigua dolça</b>, però congelada.", col: '#e8f4ff', r: 2 },
  sub: { n: 'Aigües subterrànies', g: 'Gairebé 1 ampolla', d: "<b>Aigua dolça</b> dins de les roques (<b>aqüífers</b>). En traiem amb pous.", col: '#6a8aa0', r: 2 },
  rius: { n: 'Rius, llacs i atmosfera', g: '0,03 L: un culleradet!', d: "L'aigua dolça fàcil d'agafar és una part petitíssima. Per això cal <b>estalviar-la</b>.", col: '#5ad0ff', r: 1.2 },
  got: { n: "Got d'aigua", d: "Aigua líquida a temperatura ambient.", col: '#8ad0ff', r: 1.2 },
  glacó: { n: 'Glaçó', d: "Aigua sòlida.", col: '#ffffff', r: 1 },
  // mostres per classificar
  mMar: { n: 'Aigua de mar', col: '#2a6ab0' }, mGlac: { n: 'Gel de glacera', col: '#e8f4ff' }, mPou: { n: "Aigua d'un pou", col: '#6a8aa0' }, mRiu: { n: 'Aigua de riu', col: '#5ad0ff' }, mNeu: { n: 'Neu', col: '#ffffff' }, mLlac: { n: "Aigua d'un llac", col: '#4ac0d0' },
};
const R = room({
  unit: 't3', sala: 'sala4', unitName: "L'atmosfera i la hidrosfera", title: "L'aigua del planeta",
  how: ["Si tota l'aigua de la Terra fossin 100 ampolles...", 'Classifica aigües i descobreix per què sura el gel.', 'Tres preguntes per guanyar el segell.', "Mode lliure: les 100 ampolles."],
  bg: 0x0a1418, info: INFO, view: { t: V(0, .4, .3), r: 3.6, dir: V(0, .9, 1), pz: 1.4 },
});
const { W, scene, mesh, M, tween } = R;
scene.fog = new THREE.Fog(0x0a1418, 14, 30);
const top = mesh(null, new THREE.BoxGeometry(8, .12, 6), { color: 0x2a3a3e, roughness: .55, clearcoat: .3 }); top.position.y = -.06;
// 100 ampolles
const prof = [[0, 0], [.09, 0], [.1, .02], [.1, .3], [.06, .38], [.035, .42], [.035, .48], [0, .48]].map(([x, y]) => new THREE.Vector2(x, y));
const bGeo = new THREE.LatheGeometry(prof, 20);
const bMat = new THREE.MeshPhysicalMaterial({ roughness: .1, clearcoat: 1, transmission: .35, thickness: .2, transparent: true });
const BOT = new THREE.InstancedMesh(bGeo, bMat, 100); BOT.castShadow = true; W.add(BOT);
const COLS = { salada: 0x2a6ab0, gel: 0xf0f8ff, sub: 0x7a90a0 };
const kindOf = i => i < 97 ? 'salada' : i < 99 ? 'gel' : 'sub';
{ const d = new THREE.Object3D(); for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), c = i % 10; d.position.set(-1.6 + c * .32 + (i >= 97 ? .3 : 0), 0, -1.6 + r * .32 + (i >= 97 ? .25 : 0)); d.updateMatrix(); BOT.setMatrixAt(i, d.matrix); BOT.setColorAt(i, new THREE.Color(COLS[kindOf(i)])); } }
BOT.userData.part = 'salada';
const anc = (k, x, y, z) => { const a = new THREE.Object3D(); a.position.set(x, y, z); W.add(a); R.objs[k] = a; a.userData.dy = .4; return a; };
anc('salada', -.2, .3, -.4); anc('gel', 1.3, .3, 1.55); anc('sub', 1.6, .3, 1.55);
R.resolvePart = h => h.object === BOT ? kindOf(h.instanceId) : h.object.userData.part;
// el culleradet (rius i llacs)
const spoon = new THREE.Group(); spoon.position.set(2.6, 0, 1.5); W.add(spoon);
{ const h = new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, .5, 8), M(null, { color: 0xc8ccd0, metalness: .9, roughness: .2 })); h.rotation.z = Math.PI / 2; h.position.set(-.3, .03, 0); spoon.add(h); const b = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.3, .5, 1), M(null, { color: 0xc8ccd0, metalness: .9, roughness: .2, side: THREE.DoubleSide })); b.position.y = .04; spoon.add(b); const w = new THREE.Mesh(new THREE.CircleGeometry(.065, 20).rotateX(-Math.PI / 2).scale(1.3, 1, 1), new THREE.MeshPhysicalMaterial({ color: 0x5ad0ff, roughness: .05, clearcoat: 1 })); w.position.y = .035; spoon.add(w); }
spoon.userData.dy = .3; R.part('rius', spoon);
// experiment del gel
const EX = new THREE.Group(); EX.position.set(3.0, 0, -.8); W.add(EX);
const glassM = new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transmission: 1, thickness: .05, roughness: .03, ior: 1.5, transparent: true, side: THREE.DoubleSide });
const gl = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.32, 0], [.36, .8], [.37, .81]].map(([x, y]) => new THREE.Vector2(x, y)), 48), glassM); EX.add(gl);
const water = new THREE.Mesh(new THREE.CylinderGeometry(.32, .3, .55, 40), new THREE.MeshPhysicalMaterial({ color: 0x6ac0ff, transmission: .7, roughness: .05, transparent: true, opacity: .7 })); water.position.y = .28; EX.add(water);
R.part('got', EX); EX.userData.dy = 1.1;
const ice = new THREE.Mesh(new THREE.BoxGeometry(.2, .18, .2, 4, 4, 4), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .6, roughness: .2, clearcoat: 1, thickness: .3, transparent: true })); ice.position.set(3.0, .09, .3); ice.castShadow = true; W.add(ice); ice.userData.home = ice.position.clone(); ice.userData.grab = .35; ice.userData.dy = .3; R.part('glacó', ice);
// mostres per classificar
const SM = {}; const SG = new THREE.Group(); SG.visible = false; W.add(SG);
const jar = (col, solid) => { const g = new THREE.Group(); const j = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .26, 24), glassM); j.position.y = .13; g.add(j); const c = solid ? new THREE.Mesh(new THREE.BoxGeometry(.14, .14, .14), new THREE.MeshPhysicalMaterial({ color: col, roughness: .3, transmission: .3 })) : new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .18, 24), new THREE.MeshPhysicalMaterial({ color: col, roughness: .1, transmission: .4, transparent: true, opacity: .85 })); c.position.y = .1; g.add(c); return g; };
[['mMar', 0x2a6ab0, 0], ['mGlac', 0xe8f4ff, 1], ['mPou', 0x7a90a0, 0], ['mRiu', 0x5ad0ff, 0], ['mNeu', 0xffffff, 1], ['mLlac', 0x4ac0d0, 0]].forEach(([k, c, s], i) => { const j = jar(c, s); j.position.set(-2.2 + i * .75, 0, 2.2); j.userData.home = j.position.clone(); j.userData.grab = .35; j.userData.dy = .45; SG.add(j); R.part(k, j); SM[k] = j; });
const BINS = {}; [['sal', -2, 'SALADA', '#2a6ab0'], ['sol', 0, 'DOLÇA SÒLIDA', '#e8f4ff'], ['liq', 2, 'DOLÇA LÍQUIDA', '#5ad0ff']].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.4, new THREE.Color(c).getHex(), { w: 1.8, d: 1.0 }); SG.add(g); BINS[k] = { obj: g, label: l, col: c, r: 1 }; });
R.onReset(() => { SG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; ice.position.copy(ice.userData.home); ice.rotation.set(0, 0, 0); });
let bob = false; R.on((dt, t) => { if (bob) { ice.position.y = .27 + .55 - .14 + Math.sin(t * 1.5) * .01; ice.rotation.z = Math.sin(t) * .05; } });
R.onReset(() => { bob = false; });

const CAM_EX = { t: V(3.0, .4, -.5), r: 2, dir: V(.7, .55, 1) };
R.mira = [
  { t: "Si tota l'aigua de la Terra cabés en <b>100 ampolles</b> d'un litre...", d: "Tota junta forma la <b>hidrosfera</b> («esfera d'aigua»).", btn: 'Comencem' },
  { tap: 'salada', zoom: false, t: "Toca una ampolla blava.", ok: `<b>Aigua salada: 97 de 100.</b> ${INFO.salada.d}` },
  { tap: 'gel', r: 1.6, t: "Toca una ampolla blanca.", ok: `<b>Gel: 2 de 100.</b> ${INFO.gel.d}` },
  { tap: 'sub', r: 1.6, t: "Toca l'ampolla grisa.", ok: `<b>Aigües subterrànies.</b> ${INFO.sub.d}` },
  { tap: 'rius', r: 1.2, t: "I els rius i els llacs? Toca la cullereta.", ok: `<b>Rius i llacs: 0,03 L.</b> ${INFO.rius.d}` },
  { t: "De 100 litres, només una cullerada és aigua dolça fàcil d'aconseguir.", btn: 'Anem als reptes →' },
];
/* ── PREDIU I COMPROVA ── */
const QX = 12;
const qTop = mesh(null, new THREE.BoxGeometry(4.4, .12, 2.6), { color: 0x2a3a3e, roughness: .55, clearcoat: .3 }); qTop.position.set(QX, -.06, 0);
{ const L = new THREE.DirectionalLight(0xffffff, 1.1); L.position.set(QX + 1, 5, 3); L.target.position.set(QX, 0, 0); W.add(L, L.target); }
const gProf = [[0, 0], [.32, 0], [.36, .8], [.37, .81]].map(([x, y]) => new THREE.Vector2(x, y));
function glass(x, col) { const g = new THREE.Group(); g.position.set(QX + x, 0, 0); W.add(g); g.add(new THREE.Mesh(new THREE.LatheGeometry(gProf, 48), glassM)); const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .3, .55, 40), new THREE.MeshPhysicalMaterial({ color: col, transmission: .6, roughness: .05, transparent: true, opacity: .7 })); w.position.y = .28; g.add(w); g.userData.w = w; g.visible = false; return g; }
const GA = glass(-.6, 0x6ac0ff), GB_ = glass(.6, 0x4a90c0);
const iceQ = new THREE.Mesh(new THREE.BoxGeometry(.2, .18, .2, 4, 4, 4), ice.material); W.add(iceQ); iceQ.visible = false;
const egg = new THREE.Mesh(new THREE.SphereGeometry(.09, 24, 16).scale(1, 1.3, 1), new THREE.MeshPhysicalMaterial({ color: 0xe8d8c0, roughness: .5 })); W.add(egg); egg.visible = false; const egg2 = egg.clone(); W.add(egg2);
const salt = new THREE.Mesh(new THREE.BoxGeometry(.2, .3, .2), new THREE.MeshPhysicalMaterial({ color: 0xf8f8f8, roughness: .8 })); salt.position.set(QX + 1.3, .15, .5); W.add(salt); salt.visible = false;
const fridgeQ = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, .8), new THREE.MeshPhysicalMaterial({ color: 0xe8f0f4, roughness: .3, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false })); b.position.y = .65; fridgeQ.add(b); } fridgeQ.position.set(QX, 0, 0); fridgeQ.visible = false; W.add(fridgeQ);
const bottle = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), new THREE.MeshPhysicalMaterial({ color: 0x6ac0ff, roughness: .1, transmission: .4, transparent: true, clearcoat: 1 })); bottle.scale.setScalar(1.6); bottle.position.set(QX, .05, 0); bottle.visible = false; W.add(bottle);
const cap = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .05, 16), new THREE.MeshPhysicalMaterial({ color: 0x2a6ae0 })); W.add(cap); cap.visible = false;
const frost = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .6, transparent: true, opacity: 0 })); frost.scale.setScalar(1.62); frost.position.copy(bottle.position); W.add(frost); frost.visible = false;
function qClear() { [GA, GB_, iceQ, egg, egg2, salt, fridgeQ, bottle, cap, frost].forEach(o => o.visible = false); GA.userData.w.scale.y = 1; GA.userData.w.position.y = .28; GB_.userData.w.material.color.set(0x4a90c0); bottle.scale.setScalar(1.6); }
const PRED = [
  { q: "Poso un <b>glaçó</b> dins d'un got d'aigua. Què farà?", o: ['Surarà', "S'enfonsarà", 'Quedarà al mig'], a: 'Surarà',
    set: () => { GA.visible = true; iceQ.visible = true; iceQ.position.set(QX - .6, 1.2, 0); },
    run: async () => { await tween(900, k => iceQ.position.y = 1.2 - k * .65); await tween(500, k => iceQ.position.y = .55 + Math.sin(k * Math.PI) * -.08); },
    e: "El gel <b>sura</b>: és menys dens que l'aigua líquida perquè, en congelar-se, l'aigua <b>s'expandeix</b>. Per això els icebergs suren (i el 90 % queda sota l'aigua!)." },
  { q: "Un <b>ou</b> s'enfonsa en aigua de l'aixeta. I si dissolem molta <b>sal</b> a l'aigua?", o: ["L'ou surarà", "L'ou s'enfonsarà igual", "L'ou es desfarà"], a: "L'ou surarà",
    set: () => { GA.visible = GB_.visible = true; egg.visible = egg2.visible = salt.visible = true; egg.position.set(QX - .6, 1.1, 0); egg2.position.set(QX + .6, 1.1, 0); },
    run: async () => { await tween(800, k => { egg.position.y = 1.1 - k * 1.0; egg2.position.y = 1.1 - k * .55; }); GB_.userData.w.material.color.set(0x8ab8d8); R.tag('Aigua dolça', '#6ac0ff', GA, 1.05); R.tag('Aigua amb molta sal', '#8ab8d8', GB_, 1.05); },
    e: "L'aigua <b>salada és més densa</b> que la dolça i empeny més cap amunt. Per això al mar (i encara més al mar Mort) es sura més fàcilment." },
  { q: "Omplo un got <b>fins a dalt de tot</b> amb aigua i glaçons. Quan els glaçons es fonguin, l'aigua...", o: ['Vessarà', 'Quedarà igual de plena', 'Baixarà molt'], a: 'Quedarà igual de plena',
    set: () => { GA.visible = true; GA.userData.w.scale.y = 1.4; GA.userData.w.position.y = .39; iceQ.visible = true; iceQ.position.set(QX - .6, .74, 0); },
    run: async () => { await tween(2200, k => { iceQ.scale.setScalar(Math.max(.01, 1 - k)); }); },
    e: "<b>No vessa!</b> El glaçó que sura ja desplaça just l'aigua que farà quan es fongui. (Per això el gel que <b>sura</b> al mar no fa pujar el nivell; el que fa pujar el mar és el gel que es fon <b>sobre terra</b>, com a Groenlàndia.)" },
  { q: "Poso una <b>ampolla plena d'aigua i tapada</b> al congelador. L'endemà...", o: ["L'ampolla s'ha inflat o rebentat", "L'ampolla està igual", "L'ampolla s'ha encongit"], a: "L'ampolla s'ha inflat o rebentat",
    set: () => { fridgeQ.visible = bottle.visible = cap.visible = true; cap.position.set(QX, .05 + .49 * 1.6, 0); },
    run: async () => { frost.visible = true; await tween(1800, k => { frost.material.opacity = k * .6; bottle.scale.set(1.6 + k * .25, 1.6 + k * .08, 1.6 + k * .25); frost.scale.set(1.62 + k * .25, 1.62 + k * .08, 1.62 + k * .25); }); await tween(500, k => { cap.position.y = .05 + .49 * 1.68 + k * .5; cap.rotation.z = k * 3; }); },
    e: "En congelar-se, l'aigua <b>augmenta de volum</b> (un 9 %). Per això rebenten les ampolles, les canonades a l'hivern i fins i tot les <b>roques</b> (gelifracció)." },
];
function predStep(i) { const P = PRED[i]; const step = { t: `Repte ${i + 1} · <b>Prediu i comprova.</b> ${P.q}`, cam: { t: V(QX, -.35, .1), r: 2.4, dir: V(0, .5, 1) },
  enter: () => { qClear(); R.untag(true); P.set(); }, leave: () => { qClear(); R.untag(true); },
  custom: (R, St) => { qClear(); R.untag(true); P.set(); const chips = document.getElementById('chips'); R.say('Primer, <b>prediu</b>: què creus que passarà?');
    chips.innerHTML = P.o.map(o => `<button class="ch" data-o="${o}">${o}</button>`).join('');
    chips.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => { const ok = b.dataset.o === P.a; chips.innerHTML = ''; R.say(`La teva predicció: <b>${b.dataset.o}</b>. Comprovem-ho...`); await P.run();
      St.finish(`${stars(ok ? 3 : 1)}<br>${ok ? '<b style="color:var(--gr)">Predicció encertada!</b>' : '<b style="color:var(--am)">Sorpresa!</b> La realitat ha estat diferent.'} ${P.e}`, 'Següent →'); }); } };
  return step; }
R.onReset(() => { qClear(); });
R.fes = [ predStep(0), predStep(1), predStep(2), predStep(3),
  { t: "Arrossega cada mostra d'aigua a la safata que toca.", cam: { t: V(0, .2, 2.8), r: 3.2, dir: V(0, .9, 1), pz: 1.6 }, enter: () => { SG.visible = true; }, leave: () => { SG.visible = false; },
    sort: { y: 0, items: [{ k: 'mMar', ans: 'sal', why: "L'aigua de mar és salada." }, { k: 'mGlac', ans: 'sol', why: 'El gel de glacera és aigua dolça sòlida.' }, { k: 'mNeu', ans: 'sol', why: 'La neu és aigua dolça sòlida.' }, { k: 'mPou', ans: 'liq', why: "L'aigua de pou és dolça i líquida (subterrània)." }, { k: 'mRiu', ans: 'liq', why: "L'aigua de riu és dolça." }, { k: 'mLlac', ans: 'liq', why: "L'aigua dels llacs (com l'Estany de Banyoles) és dolça." }], bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - 1) * .5, .02, 0)) } },
  { t: "Últim repte: pensa-hi.", cam: CAM_EX, choice: [
    { q: "Una ampolla de vidre plena d'aigua i tancada es trenca dins del congelador. Per què?", o: ["L'aigua augmenta de volum en congelar-se", 'El vidre es contrau amb el fred', 'El fred trenca el vidre'], a: "L'aigua augmenta de volum en congelar-se", e: "El gel ocupa més espai: empeny i trenca l'ampolla." },
    { q: "Quin sector fa servir més aigua dolça al món?", o: ["L'agricultura", 'Les cases', 'Les fàbriques'], a: "L'agricultura", e: "Al voltant del 70 %: el reg." },
    { q: "Quin hàbit estalvia més aigua a casa?", o: ['Dutxar-se en lloc de banyar-se', 'Rentar els plats amb l\'aixeta oberta', 'Regar al migdia'], a: 'Dutxar-se en lloc de banyar-se', e: "Un bany gasta 150-200 L; una dutxa curta, uns 50." },
  ] },
];
R.quiz = [
  { q: "On es troba la major part de l'aigua dolça del planeta?", o: ['A les glaceres i els casquets polars', 'Als rius', 'Als núvols'], a: 0, e: "Congelada." },
  { q: "Què vol dir «hidrosfera» segons les parts de la paraula?", o: ["Esfera d'aigua", 'Esfera de roca', "Esfera d'aire"], a: 0, e: "Hidro = aigua." },
  { q: "Si tota l'aigua de la Terra fossin 100 litres, quanta seria de rius, llacs i atmosfera?", o: ['0,03 L (30 mL)', '10 L', '50 L'], a: 0, e: "Una cullerada." },
];
R.obs = { title: "L'aigua del planeta", intro: 'Toca les ampolles.', list: ['salada', 'gel', 'sub', 'rius', 'got'] };
R.start();
