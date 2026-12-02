import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { mineral, rock, MINERALS } from '../../lib/geo.js';

const OBJ = {
  llapis: ['Llapis', 'grafit', "La mina del llapis és <b>grafit</b> barrejat amb argila."],
  got: ['Got de vidre', 'quars', "El vidre es fa fonent <b>sorra de quars</b> a uns 1.500 °C."],
  sal: ['Sal de cuina', 'halita', "La sal és el mineral <b>halita</b>. A Cardona n'hi ha una muntanya sencera."],
  cable: ['Cable elèctric', 'coure', "Els cables són de <b>coure</b>, que condueix molt bé l'electricitat."],
  placa: ['Placa de guix', 'guix', "Les parets i els sostres interiors es fan amb <b>guix</b>."],
  ciment: ['Bloc de ciment', 'calcaria', "El ciment es fa escalfant <b>calcària i argila</b> en forns."],
};
const INFO = {};
for (const k in OBJ) INFO[k] = { n: OBJ[k][0], d: OBJ[k][2], col: '#ffc65c', r: 1.2 };
const SRC = { grafit: 'Grafit', quars: 'Quars', halita: 'Halita', coure: 'Coure natiu', guix: 'Guix', calcaria: 'Calcària' };
for (const k in SRC) INFO['m' + k] = { n: SRC[k], d: MINERALS[k]?.d || "Roca sedimentària feta de calcita.", col: '#bfe8ff', r: 1 };
INFO.mobil = { n: 'Mòbil', d: "Un mòbil porta més de 30 elements: or, plata, coure, coltan, liti... Per això els mòbils vells són <b>mines urbanes</b>: es poden reciclar.", col: '#8ab0ff', r: 1.2 };
const R = room({
  unit: 't2', sala: 'sala5', unitName: 'La geosfera', title: 'Els recursos de la geosfera',
  how: ["D'on surten els materials de les coses de cada dia.", 'Porta cada mineral a l\'objecte que se\'n fa.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: objectes i minerals.'],
  bg: 0x0e1316, info: INFO, view: { t: V(0, .3, .2), r: 3.0, dir: V(0, .7, 1) },
});
const { W, scene, mesh, M } = R;
scene.fog = new THREE.Fog(0x0e1316, 12, 26);
const wood = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(30,15,5,${Math.random() * .2})`; g.fillRect(0, y, w, 1 + Math.random() * 2); } });
const top = mesh(null, new THREE.BoxGeometry(7, .12, 4.2), { map: wood, roughness: .5, clearcoat: .3 }); top.position.y = -.06;
const glass = () => new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transmission: 1, thickness: .05, roughness: .04, ior: 1.5, transparent: true, side: THREE.DoubleSide });
const O = {};
const put = (k, g, x, z, dy = .6) => { g.position.set(x, 0, z); g.userData.dy = dy; W.add(g); R.part(k, g); O[k] = g; return g; };
// objectes (fila del fons)
put('llapis', (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.1, 6), M(null, { color: 0xf0c020, roughness: .5 })); b.rotation.z = Math.PI / 2; b.position.y = .07; g.add(b); const w = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 6), M(null, { color: 0xe8c89a, roughness: .8 })); w.rotation.z = -Math.PI / 2; w.position.set(.65, .07, 0); g.add(w); const t = new THREE.Mesh(new THREE.ConeGeometry(.025, .07, 8), M(null, { color: 0x2a2a2e, metalness: .5, roughness: .4 })); t.rotation.z = -Math.PI / 2; t.position.set(.77, .07, 0); g.add(t); const er = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .12, 12), M(null, { color: 0xe88aa0 })); er.rotation.z = Math.PI / 2; er.position.set(-.6, .07, 0); g.add(er); return g; })(), -2.5, -.9, .35);
put('got', (() => { const g = new THREE.Group(); const p = [[0, 0], [.22, 0], [.26, .6], [.27, .62]].map(([x, y]) => new THREE.Vector2(x, y)); g.add(new THREE.Mesh(new THREE.LatheGeometry(p, 48), glass())); return g; })(), -1.5, -1.0, .9);
put('sal', (() => { const g = new THREE.Group(); const prof = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; prof.push(new THREE.Vector2(Math.sin(a) * .32 + .02, .3 - Math.cos(a) * .28)); } g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), M(null, { color: 0x2a5a8a, roughness: .3, clearcoat: .6, side: THREE.DoubleSide }))); const cr = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .03, .03), M(null, { color: 0xf8f8f8, roughness: .3, transmission: .3 }), 220); const d = new THREE.Object3D(); for (let i = 0; i < 220; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * .27; d.position.set(Math.cos(a) * r, .2 + Math.random() * .06 - r * .25, Math.sin(a) * r); d.rotation.set(Math.random() * 3, Math.random() * 3, 0); d.updateMatrix(); cr.setMatrixAt(i, d.matrix); } g.add(cr); return g; })(), -.4, -1.0, .6);
put('cable', (() => { const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2 * 3; pts.push(V(Math.cos(a) * .3, .05 + i / 200 * .25, Math.sin(a) * .3)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, .035, 10), M(null, { color: 0x2a6ad0, roughness: .45 }))); const end = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .2, 10), M(null, { color: 0xc87040, metalness: 1, roughness: .25 })); end.position.set(.3, .35, 0); g.add(end); return g; })(), .7, -1.0, .6);
put('placa', (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(.8, .6, .06), M(null, { color: 0xf2f0ea, roughness: .9, bumpMap: grain, bumpScale: .5 })); b.position.y = .3; b.rotation.y = .2; g.add(b); return g; })(), 1.8, -1.1, .8);
put('ciment', (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(.6, .3, .35), M(null, { color: 0x9a9a96, roughness: .95, bumpMap: grain, bumpScale: 3 })); b.position.y = .15; g.add(b); return g; })(), 2.8, -.9, .5);
put('mobil', (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(.32, .03, .62), M(null, { color: 0x1a1a1e, roughness: .2, clearcoat: 1 })); b.position.y = .015; g.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(.28, .56), new THREE.MeshBasicMaterial({ color: 0x2a4a8a })); s.rotation.x = -Math.PI / 2; s.position.y = .031; g.add(s); return g; })(), 3.1, .2, .3);
// minerals (fila del davant)
const MIN = {};
Object.keys(SRC).forEach((k, i) => { const m = k === 'calcaria' ? rock('calcaria', { s: .2, seed: 4 }) : mineral(k, { s: .26 }); m.position.set(-2.5 + i * 1.0, 0, 1.0); m.userData.home = m.position.clone(); m.userData.grab = .45; W.add(m); R.part('m' + k, m); MIN[k] = m; });
const DONE = new Set();
R.onReset(() => { for (const k in MIN) { MIN[k].position.copy(MIN[k].userData.home); MIN[k].visible = true; } DONE.clear(); });

R.mira = [
  { t: "Coses de cada dia... i minerals i roques.", d: "Gairebé tot el que fem servir ve de la <b>geosfera</b>: s'extreu de <b>mines</b> (minerals) i <b>pedreres</b> (roques).", btn: 'Comencem' },
  { tap: ['llapis', 'got', 'cable'], t: "Toca el llapis, el got i el cable.", ok: k => `<b>${OBJ[k][0]}.</b> ${OBJ[k][2]}` },
  { tap: 'mobil', t: "I el mòbil?", ok: `<b>Mòbil.</b> ${INFO.mobil.d}` },
  { t: "Els recursos minerals <b>no es renoven</b>: es formen en milions d'anys. Cal fer-los durar: reparar, reutilitzar i reciclar.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: arrossega cada mineral fins a l'objecte que se'n fa.", cam: { t: V(.2, .2, .1), r: 3.2, dir: V(0, .9, 1) },
    drag: { items: Object.keys(SRC).map(k => 'm' + k), y: 0, lift: .4, r: .6, to: k => O[Object.keys(OBJ).find(o => OBJ[o][1] === k.slice(1))],
      wrong: (R, k) => { const p = R.wpos(R.objs[k]); const o = Object.keys(OBJ).find(o => R.near(R.objs[k], O[o], .6)); return o ? `Amb ${SRC[k.slice(1)].toLowerCase()} no es fa: ${OBJ[o][0].toLowerCase()}.` : null; },
      onDrop: async (R, k, ob) => { const o = Object.keys(OBJ).find(o => OBJ[o][1] === k.slice(1)); await R.moveTo(ob, R.wpos(O[o]).add(V(0, .1, .45)), 350); R.label(OBJ[o][0], O[o]); R.ok(OBJ[o][2]); },
      ok: "<b>✓ Tots relacionats!</b> Darrere de cada objecte hi ha una mina o una pedrera." } },
  { t: "Repte 2: consum responsable.", choice: [
    { q: "Quin és un impacte ambiental d'una mina a cel obert?", o: ['Destrueix el paisatge i genera residus que poden contaminar', 'Fa ploure més', 'No en té cap'], a: 'Destrueix el paisatge i genera residus que poden contaminar', e: "Per això cal restaurar les mines quan es tanquen." },
    { q: "Per què es diu que els mòbils vells són «mines urbanes»?", o: ['Perquè contenen metalls valuosos que es poden recuperar', 'Perquè es fabriquen dins de mines', 'Perquè pesen molt'], a: 'Perquè contenen metalls valuosos que es poden recuperar', e: "Reciclar-los evita obrir mines noves." },
    { q: "Quina acció és un ús més responsable dels recursos minerals?", o: ['Reparar i reciclar els aparells', 'Canviar de mòbil cada any', 'Llençar-los a les escombraries'], a: 'Reparar i reciclar els aparells', e: "Com més duren les coses, menys minerals cal extreure." },
  ] },
];
R.quiz = [
  { q: "Quina és la matèria primera principal per fabricar vidre?", o: ['La sorra de quars', 'La sal', 'El grafit'], a: 0, e: "Es fon a molt alta temperatura." },
  { q: "Què s'escalfa en forns per obtenir ciment?", o: ['Calcària i argila', 'Granit i marbre', 'Coure i ferro'], a: 0, e: "Les cimenteres són a prop de pedreres de calcària." },
  { q: "Per què a Cardona (Bages) hi ha capes molt gruixudes de sal?", o: ['Fa milions d\'anys hi havia un mar que es va evaporar', 'Algú hi va abocar sal', 'Hi ha un volcà de sal'], a: 0, e: "La sal es va dipositar en evaporar-se l'aigua." },
];
R.obs = { title: 'Recursos', intro: 'Toca un objecte o un mineral.', list: [...Object.keys(OBJ), 'mobil', ...Object.keys(SRC).map(k => 'm' + k)] };
R.start();
