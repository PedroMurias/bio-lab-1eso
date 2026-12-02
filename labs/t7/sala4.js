import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain, leafTex, leafGeo } from '../../lib/bio3d.js';
import { butterfly, caterpillar, chrysalis, eggs, am } from '../../lib/animals.js';
import { tube } from '../../lib/plants.js';

const INFO = {
  ou: { n: 'Ous', g: '1 · Ou', d: "La papallona pon els ous sota les fulles de la planta que menjarà la larva.", col: '#f0e8c0', r: 1 },
  eruga: { n: 'Eruga', g: '2 · Larva', d: "La <b>larva</b> només menja i creix. Muda la pell diverses vegades.", col: '#6ab83a', r: 1.2 },
  crisalide: { n: 'Crisàlide', g: '3 · Pupa', d: "Immòbil, sense menjar. A dins, el cos de l'eruga es <b>transforma completament</b> en el d'una papallona.", col: '#7a9a4a', r: 1 },
  papallona: { n: 'Papallona', g: '4 · Adult', d: "L'<b>adult</b> té ales, beu nèctar i es reprodueix.", col: '#f08a20', r: 1.2 },
};
const R = room({
  unit: 't7', sala: 'sala4', unitName: 'Els animals invertebrats', title: 'La metamorfosi',
  how: ["D'eruga a papallona, pas a pas.", 'Ordena les fases i fes avançar el cicle.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: les quatre fases.'],
  bg: 0x0e1510, info: INFO, view: { t: V(0, .8, 0), r: 2.6, dir: V(0, .35, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0e1510, 12, 26);
const ground = mesh(null, new THREE.CylinderGeometry(3, 3.2, .2, 64), { color: 0x3a5a2a, roughness: 1, bumpMap: grain, bumpScale: 3 }); ground.position.y = -.1;
// planta de col amb fulles grans
const leafM = new THREE.MeshPhysicalMaterial({ map: leafTex, color: 0x8ac07a, roughness: .5, side: THREE.DoubleSide, sheen: .5 });
const stem = tube([V(0, 0, 0), V(.05, .7, 0), V(0, 1.6, 0)], .05, 0x6a9a4a, 20); W.add(stem);
const LEAVES = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(leafGeo(1.0, .45, .2), leafM); l.position.set(0, .3 + i * .22, 0); l.rotation.set(-.35 - i * .05, i * 1.05 + .3, 0); l.castShadow = l.receiveShadow = true; W.add(l); LEAVES.push(l); }
// fases col·locades a la planta
const E = eggs({ n: 14, r: .035, spread: .14 }); E.position.set(.35, .74, .25); E.rotation.x = -.4; W.add(E); R.part('ou', E);
const C = caterpillar({ s: 2.2 }); C.position.set(-.4, .95, .3); C.rotation.set(-.3, .8, 0); W.add(C); R.part('eruga', C);
const P = chrysalis({ s: 1.9 }); P.position.set(.5, .95, -.25); W.add(P); R.part('crisalide', P); P.userData.dy = .5;
const B = butterfly({ s: 1.6 }); B.position.set(-.2, 1.9, .2); W.add(B); R.part('papallona', B);
// individu que fa el cicle sencer (per al lliscador)
const I = new THREE.Group(); W.add(I); I.visible = false;
const iE = eggs({ n: 1, r: .04 }), iC = caterpillar({ s: 1.4 }), iP = chrysalis({ s: 1.3 }), iB = butterfly({ s: 1.4 }); [iE, iC, iP, iB].forEach(o => I.add(o));
const holes = []; for (let i = 0; i < 8; i++) { const h = new THREE.Mesh(new THREE.CircleGeometry(.05 + Math.random() * .04, 10), new THREE.MeshBasicMaterial({ color: 0x0e1510 })); h.visible = false; LEAVES[2].add(h); h.position.set((Math.random() - .5) * .3, .002 + .01, .1 + Math.random() * .6); h.rotation.x = -Math.PI / 2; holes.push(h); }
function stage(d) { // d: 0..30 dies
  const s = d < 4 ? 0 : d < 18 ? 1 : d < 27 ? 2 : 3; iE.visible = s === 0; iC.visible = s === 1; iP.visible = s === 2; iB.visible = s === 3;
  const base = V(.1, .97, .45); iE.position.copy(base); iC.position.copy(base); iC.scale.setScalar(.5 + Math.min(1, (d - 4) / 14) * .9); iC.rotation.y = d * .3; iP.position.set(.1, 1.08, .4); iB.position.set(.1 + Math.max(0, d - 27) * .25, 1.05 + Math.max(0, d - 27) * .3, .4);
  holes.forEach((h, i) => h.visible = s >= 1 && d > 5 + i * 1.5); return ['Ou', 'Larva (eruga)', 'Pupa (crisàlide)', 'Adult (papallona)'][s]; }
R.on((dt, t) => { B.userData.wings.forEach(w => w.rotation.x = w.userData.s * Math.sin(t * 6) * .5); B.position.set(-.2 + Math.cos(t * .4) * .5, 1.9 + Math.sin(t * .9) * .15, .2 + Math.sin(t * .4) * .4); B.rotation.y = -t * .4; iB.userData.wings.forEach(w => w.rotation.x = w.userData.s * Math.sin(t * 6) * .4); C.children.forEach((c, i) => c.position.y = .06 + Math.max(0, Math.sin(t * 3 - i * .6)) * .02); P.rotation.y = Math.sin(t * .5) * .1; });
const showAll = on => { [E, C, P, B].forEach(o => o.visible = on); I.visible = !on; };
R.onReset(() => { showAll(true); holes.forEach(h => h.visible = false); });

R.mira = [
  { t: "Una col del jardí. Hi ha quatre fases de la vida d'una mateixa espècie de papallona.", d: "Molts invertebrats canvien molt de forma en créixer: és la <b>metamorfosi</b>.", btn: 'Comencem' },
  { tap: 'ou', t: "Toca els ous, a sobre d'una fulla.", ok: `<b>Ous.</b> ${INFO.ou.d}` },
  { tap: 'eruga', t: "Toca l'eruga.", ok: `<b>Eruga.</b> ${INFO.eruga.d}` },
  { tap: 'crisalide', t: "Toca la crisàlide penjada.", ok: `<b>Crisàlide.</b> ${INFO.crisalide.d}` },
  { tap: 'papallona', t: "Toca la papallona.", ok: `<b>Papallona.</b> ${INFO.papallona.d}` },
  { t: "Ou → larva → <b>pupa</b> → adult: <b>metamorfosi completa</b>.", d: "En la <b>incompleta</b> (saltamartins, libèl·lules) no hi ha pupa: la cria (nimfa) s'assembla a l'adult i va canviant a cada muda.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: ordena les fases de la metamorfosi.", order: { items: ['Ou', 'Larva', 'Pupa', 'Adult'], onStep: (R, i) => R.label(['Ous', 'Eruga', 'Crisàlide', 'Papallona'][i], [E, C, P, B][i]) } },
  { t: "Repte 2: segueix un ou fins que surti la papallona.", cam: { t: V(.1, 1.0, .4), r: 1.6, dir: V(0, .3, 1) }, enter: () => { showAll(false); stage(0); }, leave: () => showAll(true),
    slider: { min: 0, max: 30, step: .2, val: 0, fmt: v => `dia ${Math.floor(v)}`, on: (R, v) => R.say(`<b>${stage(v)}</b>`), goal: v => v >= 29.5, ok: "<b>✓ Ha nascut la papallona!</b> Fixa't com l'eruga s'ha menjat la fulla: larves i adults mengen coses diferents." } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Quina diferència hi ha entre la metamorfosi completa i la incompleta?", o: ['La completa té una fase de pupa', 'La incompleta té més fases', 'No hi ha diferència'], a: 'La completa té una fase de pupa', e: "Ou-larva-pupa-adult o ou-nimfa-adult." },
    { q: "Quin avantatge té la metamorfosi completa?", o: ['Larves i adults mengen coses diferents i no competeixen', 'Els animals viuen més', 'No han de menjar mai'], a: 'Larves i adults mengen coses diferents i no competeixen', e: "L'eruga menja fulles; la papallona, nèctar." },
    { q: "En una bassa hi ha un animal amb 6 potes i el cos en cap, tòrax i abdomen, sense ales. Pot ser...", o: ['Una nimfa de libèl·lula', 'Una aranya', 'Un cuc'], a: 'Una nimfa de libèl·lula', e: "Les libèl·lules fan metamorfosi incompleta: la nimfa viu a l'aigua." },
  ] },
];
R.quiz = [
  { q: "Una eruga menja fulles setmanes i després es fa una crisàlide. Què passa a dins?", o: ["El cos es transforma en el d'un adult amb ales", 'Dorm tot l\'hivern sense canviar', 'Es mor'], a: 0, e: "És la fase de pupa." },
  { q: "Si desapareguessin els pol·linitzadors d'una zona, què passaria?", o: ['Moltes plantes farien menys fruits i llavors', 'Hi hauria més fruits', 'Res'], a: 0, e: "Abelles, papallones i altres insectes porten el pol·len." },
  { q: "A les roses amb marietes hi ha pocs pugons. Per què?", o: ['Les marietes es mengen els pugons', 'Els pugons fugen del color vermell', 'Per casualitat'], a: 0, e: "Les marietes són depredadores de pugons." },
];
R.obs = { title: 'La metamorfosi', intro: 'Toca cada fase.', list: ['ou', 'eruga', 'crisalide', 'papallona'] };
R.start();
