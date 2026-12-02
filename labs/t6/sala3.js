import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain, organic } from '../../lib/bio3d.js';
import { flowerCut, flowerHead, pm } from '../../lib/plants.js';

const INFO = {
  sepals: { n: 'Sèpals', d: "Fulletes verdes que protegeixen la flor quan encara és un botó. Tots junts formen el <b>calze</b>.", col: '#5aa83a', r: 1.6 },
  petals: { n: 'Pètals', d: "De colors i sovint amb perfum per <b>atreure els insectes</b>. Tots junts formen la <b>corol·la</b>.", col: '#f07aa8', r: 1.8 },
  estams: { n: 'Estams', g: 'Part masculina', d: "Un fil (filament) acabat en una bosseta (<b>antera</b>) plena de <b>grans de pol·len</b>, que contenen les cèl·lules sexuals masculines.", col: '#f0b020', r: 1.4 },
  estigma: { n: 'Estigma', g: 'Part femenina (pistil)', d: "La punta enganxosa del <b>pistil</b>, on s'enganxa el pol·len.", col: '#c8e04a', r: 1.2 },
  ovari: { n: 'Ovari', g: 'Part femenina (pistil)', d: "La base inflada del pistil. A dins hi ha els <b>òvuls</b> amb les cèl·lules sexuals femenines. L'ovari es convertirà en el <b>fruit</b>.", col: '#8ad06a', r: 1.2 },
  abella: { n: 'Abella', d: "Va de flor en flor a buscar nèctar i, sense voler, <b>transporta el pol·len</b>.", col: '#f0c020', r: 1.2 },
  pollen: { n: 'Gra de pol·len', col: '#ffd040' },
};
const R = room({
  unit: 't6', sala: 'sala3', unitName: 'Les plantes', title: 'La flor i el fruit',
  how: ['Una flor gegant tallada per la meitat.', 'Pol·linitza la flor i fes créixer el fruit.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: totes les parts de la flor.'],
  bg: 0x101614, info: INFO, view: { t: V(0, .8, 0), r: 1.9, dir: V(.2, .4, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x101614, 12, 26);
const ground = mesh(null, new THREE.CylinderGeometry(3, 3.2, .2, 64), { color: 0x3a5a2a, roughness: .95, bumpMap: grain, bumpScale: 3 }); ground.position.y = -1.6;
const FS = 2.2;
const F = flowerCut({ s: FS }); F.position.y = 0; W.add(F);
const FP = F.userData.parts;
R.part('sepals', FP.sepals); R.part('petals', FP.petals); R.part('estams', FP.estams); FP.antera.traverse(m => { if (m.isMesh) m.userData.part = 'estams'; });
R.part('estigma', FP.estigma); R.part('ovari', FP.ovari); FP.ovuls.traverse(m => { if (m.isMesh) m.userData.part = 'ovari'; }); FP.estil.traverse(m => { if (m.isMesh) m.userData.part = 'estigma'; });
FP.sepals.userData.anchor = FP.sepals.children[1]; FP.petals.userData.anchor = FP.petals.children[0]; FP.estams.userData.anchor = FP.antera.children[2]; FP.estigma.userData.dy = .15; FP.ovari.userData.dy = .1;
const lab = (k, dy) => { R.objs[k].userData.dy = dy; };
lab('sepals', .1); lab('petals', .15); lab('estams', .12);
// segona flor petita
const F2 = flowerHead({ petal: 0xf07aa8, s: 2.2 }); F2.position.set(-2.2, .4, -1); W.add(F2); const st2 = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 2, 10), pm(0x4a9a2a)); st2.position.set(-2.2, -.6, -1); W.add(st2);
// abella
const bee = new THREE.Group(); { const stripes = canvasTex(128, 64, (g, w, h) => { for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? '#1a1408' : '#f0b818'; g.fillRect(x, 0, 16, h); } });
  const body = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16).scale(1.6, 1, 1), new THREE.MeshPhysicalMaterial({ map: stripes, roughness: .6, sheen: 1, sheenColor: new THREE.Color(0xffe0a0) })); body.castShadow = true; bee.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 12), pm(0x1a1408)); head.position.x = .22; bee.add(head);
  const wm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .8, roughness: .1, transparent: true, opacity: .5, side: THREE.DoubleSide, iridescence: .8 });
  bee.userData.wings = []; for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.14, 20).scale(1.3, .6, 1), wm); w.position.set(0, .1, s * .08); w.rotation.x = -Math.PI / 2 + s * .4; bee.add(w); bee.userData.wings.push(w); }
  const pb = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), pm(0xffd040, { roughness: 1 })); pb.position.set(0, -.1, 0); pb.visible = false; bee.add(pb); bee.userData.pollen = pb; }
bee.position.set(1.6, 1.4, .6); W.add(bee); R.part('abella', bee);
// gra de pol·len arrossegable
const pol = new THREE.Mesh(organic(new THREE.IcosahedronGeometry(.07, 3), .015, 30), pm(0xffd040, { roughness: .9, bumpScale: 2 })); pol.castShadow = true; W.add(pol); R.part('pollen', pol); pol.visible = false; pol.userData.grab = .35; pol.userData.dy = .2;
const antPos = () => R.wpos(FP.antera.children[2]);
// tub pol·línic
const tubeM = new THREE.MeshBasicMaterial({ color: 0xfff080 }); let ptube = null;
function growTube(k) { if (ptube) { W.remove(ptube); ptube.geometry.dispose(); } const a = R.wpos(FP.estigma), b = R.wpos(FP.ovuls.children[2]); const pts = [a, a.clone().lerp(b, .5).add(V(.02, 0, .03)), b]; const c = new THREE.CatmullRomCurve3(pts); const n = Math.max(2, Math.floor(k * 40)); ptube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => c.getPoint(i / n * k))), 30, .006 * FS, 6), tubeM); W.add(ptube); }
// fruit (préssec) que creix
const fruit = new THREE.Group(); fruit.position.copy(FP.ovari.children[0].position).multiplyScalar(FS); W.add(fruit); fruit.visible = false;
const peachM = pm(0xf09a4a, { roughness: .6, sheen: 1, sheenColor: new THREE.Color(0xffc0a0), bumpMap: null });
const peach = new THREE.Mesh(new THREE.SphereGeometry(.4, 40, 24, Math.PI, Math.PI), peachM); fruit.add(peach); const pulp = new THREE.Mesh(new THREE.CircleGeometry(.39, 40), pm(0xf8c060, { roughness: .4 })); fruit.add(pulp);
const pit = new THREE.Mesh(organic(new THREE.SphereGeometry(.13, 24, 16).scale(.8, 1.1, .8), .02, 20), pm(0x8a4a2a, { roughness: .9, bumpScale: 4 })); pit.position.z = .02; fruit.add(pit);
let grow = 0;
function setGrow(k) { grow = k; FP.petals.children.forEach((p, i) => { p.visible = k < .25 + i * .05; }); FP.estams.visible = FP.antera.visible = k < .35; FP.estigma.visible = k < .4; FP.estil.visible = k < .4; FP.sepals.scale.setScalar(1 - k * .3); fruit.visible = k > .3; fruit.scale.setScalar(Math.max(.01, (k - .3) / .7)); FP.ovari.visible = FP.ovuls.visible = k <= .3; if (ptube) ptube.visible = k < .3; }
let beeMode = 'fly';
R.on((dt, t) => { bee.userData.wings.forEach((w, i) => w.rotation.z = Math.sin(t * 60) * .5 * (i ? 1 : -1)); if (beeMode === 'fly') { bee.position.set(Math.cos(t * .5) * 1.8, 1.3 + Math.sin(t * 1.3) * .15, Math.sin(t * .5) * 1.1 + .3); bee.rotation.y = -t * .5 - Math.PI / 2; } });
async function beeVisit() { beeMode = 'go'; const p0 = bee.position.clone(), a = R.wpos(FP.estams).add(V(.1, .2, 0)); await R.moveTo(bee, a, 1200); bee.userData.pollen.visible = true; R.say("L'abella busca nèctar i s'empolvora de <b>pol·len</b>..."); await R.wait(900); const b = F2.position.clone().add(V(0, .25, 0)); await R.moveTo(bee, b, 1500); R.say("...i el deixa a l'<b>estigma</b> d'una altra flor: <b>pol·linització</b>."); await R.wait(900); bee.userData.pollen.visible = false; beeMode = 'fly'; }
R.onReset(() => { setGrow(0); pol.visible = false; if (ptube) { W.remove(ptube); ptube = null; } beeMode = 'fly'; bee.userData.pollen.visible = false; });

R.mira = [
  { t: "Una flor gegant, tallada per la meitat.", d: "La flor és l'òrgan de la <b>reproducció sexual</b> de les plantes amb flor.", btn: 'Comencem' },
  { tap: ['sepals', 'petals'], t: "Toca els sèpals (verds) i els pètals (rosa).", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'estams', t: "Toca un estam: un fil amb una bosseta groga.", ok: `<b>Estams.</b> ${INFO.estams.d}` },
  { tap: ['estigma', 'ovari'], t: "Al centre hi ha el <b>pistil</b>. Toca'n la punta i la base.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "Com arriba el pol·len a una altra flor?", custom: (R, S) => R.btn('▶ Segueix l\'abella', async () => { await beeVisit(); S.finish("Insectes, vent o ocells porten el pol·len d'una flor a l'estigma d'una altra.", 'Següent'); }) },
  { t: "<b>Pol·linització</b>: el pol·len arriba a l'estigma. <b>Fecundació</b>: dins de l'òvul s'uneixen les cèl·lules sexuals.", d: "Després, l'òvul es fa <b>llavor</b> i l'ovari es fa <b>fruit</b>.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: pol·linitza tu la flor. Arrossega el gra de pol·len des de l'antera fins a l'estigma.", enter: () => { pol.visible = true; pol.position.copy(antPos()).add(V(0, .05, 0)); pol.userData.home = pol.position.clone(); },
    drag: { items: 'pollen', to: 'estigma', r: .25, y: 1.2, lift: .05,
      onDrop: async (R, k, ob) => { await R.moveTo(ob, R.wpos(FP.estigma).add(V(0, .06, 0)), 300); R.say("Pol·linització feta! Ara el pol·len fa créixer un <b>tub</b> cap a l'òvul..."); await tween(2200, k => growTube(k)); },
      ok: "<b>✓ Fecundació!</b> El tub pol·línic ha portat la cèl·lula masculina fins a l'òvul." } },
  { t: "Repte 2: fes passar les setmanes i mira què passa amb la flor.", slider: { min: 0, max: 100, step: 1, val: 0, fmt: v => `${Math.round(v / 100 * 12)} setmanes`, on: (R, v) => setGrow(v / 100), goal: v => v >= 98, ok: "<b>✓ Un préssec!</b> Els pètals han caigut, l'<b>ovari</b> s'ha convertit en el <b>fruit</b> i l'<b>òvul</b> en la <b>llavor</b> (dins del pinyol)." } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Quina diferència hi ha entre la pol·linització i la fecundació?", o: ["La pol·linització porta el pol·len a l'estigma; la fecundació uneix les cèl·lules sexuals dins de l'òvul", 'Són el mateix', 'La fecundació passa abans'], a: "La pol·linització porta el pol·len a l'estigma; la fecundació uneix les cèl·lules sexuals dins de l'òvul", e: "Primer pol·linització, després fecundació." },
    { q: "Si un pesticida elimina les abelles d'una zona de fruiters, què passarà?", o: ['Hi haurà menys pol·linització i menys fruits', 'Hi haurà més fruits', 'No canviarà res'], a: 'Hi haurà menys pol·linització i menys fruits', e: "Sense pol·linitzadors, moltes flors no es fecunden." },
    { q: "La Martina talla un préssec: pell, polpa i pinyol. De quina part de la flor ve la polpa?", o: ["De l'ovari", 'Dels pètals', 'De l\'estigma'], a: "De l'ovari", e: "El fruit és l'ovari madur." },
  ] },
];
R.quiz = [
  { q: "Per què moltes flors pol·linitzades per insectes tenen pètals de colors i nèctar?", o: ['Per atreure els insectes que transporten el pol·len', 'Per fer la fotosíntesi', 'Per protegir-se del fred'], a: 0, e: "Colors, perfum i nèctar són un reclam." },
  { q: "Què vol dir la paraula «angiosperma»?", o: ['Llavor dins d\'un recipient (el fruit)', 'Planta sense flors', 'Llavor nua'], a: 0, e: "Angio = recipient; sperma = llavor." },
  { q: "Les llavors del pi tenen una ala prima i lleugera. Com es dispersen?", o: ['Pel vent', 'Pels animals', "Per l'aigua"], a: 0, e: "L'ala les fa planar." },
];
R.obs = { title: 'La flor', intro: 'Toca cada part.', list: ['sepals', 'petals', 'estams', 'estigma', 'ovari', 'abella'] };
R.start();
