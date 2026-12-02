import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';

const INFO = {
  salada: { n: 'Aigua salada', g: '97 ampolles de 100', d: "Mars i oceans. No es pot beure ni regar sense treure-li la sal (dessalinitzar).", col: '#2a6ab0', r: 3.4 },
  gel: { n: 'Gel', g: '2 ampolles', d: "Glaceres i casquets polars: hi ha la <b>major part de l'aigua dolça</b>, però congelada.", col: '#e8f4ff', r: 2 },
  sub: { n: 'Aigües subterrànies', g: 'Gairebé 1 ampolla', d: "Aigua dolça dins de les roques (aqüífers). En traiem amb pous.", col: '#6a8aa0', r: 2 },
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
R.fes = [
  { t: "Repte 1: arrossega cada mostra d'aigua a la safata que toca.", cam: { t: V(0, .2, 2.8), r: 3.2, dir: V(0, .9, 1), pz: 1.6 }, enter: () => { SG.visible = true; }, leave: () => { SG.visible = false; },
    sort: { y: 0, items: [{ k: 'mMar', ans: 'sal', why: "L'aigua de mar és salada." }, { k: 'mGlac', ans: 'sol', why: 'El gel de glacera és aigua dolça sòlida.' }, { k: 'mNeu', ans: 'sol', why: 'La neu és aigua dolça sòlida.' }, { k: 'mPou', ans: 'liq', why: "L'aigua de pou és dolça i líquida (subterrània)." }, { k: 'mRiu', ans: 'liq', why: "L'aigua de riu és dolça." }, { k: 'mLlac', ans: 'liq', why: "L'aigua dels llacs (com l'Estany de Banyoles) és dolça." }], bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - 1) * .5, .02, 0)) } },
  { t: "Repte 2: posa el glaçó dins del got d'aigua.", cam: CAM_EX, drag: { items: 'glacó', to: 'got', r: .45, y: .09, lift: .9,
    onDrop: async () => { await R.moveTo(ice, V(3.0, .95, -.8), 250); await tween(900, k => { ice.position.y = .95 - k * (.95 - .68); }, k => 1 - Math.pow(1 - k, 2)); bob = true; },
    ok: "<b>Sura!</b> El gel és <b>menys dens</b> que l'aigua líquida: en congelar-se, l'aigua s'expandeix. Per això els llacs es glacen per dalt i els peixos sobreviuen a sota." } },
  { t: "Repte 3: pensa-hi.", cam: CAM_EX, choice: [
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
