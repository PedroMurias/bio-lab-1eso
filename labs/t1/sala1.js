import { room, V, THREE } from '../../lib/room.js';
import { planet, sun, starfield, orbit, PLANETS } from '../../lib/space.js';

const KEYS = Object.keys(PLANETS);
const INFO = { sol: { n: 'El Sol', g: 'Estrella', d: "Una <b>estrella</b>: una bola de gas que fa <b>llum i calor pròpies</b>. Té el 99,8 % de la massa del sistema solar i tot gira al seu voltant.", col: '#ffc040', r: 3 },
  cinturo: { n: "Cinturó d'asteroides", d: "Milions de roques sense llum pròpia, entre <b>Mart i Júpiter</b>.", col: '#a09080', r: 4 } };
for (const k of KEYS) INFO[k] = { n: PLANETS[k].n, g: `Planeta ${PLANETS[k].tipus} · una volta al Sol: ${PLANETS[k].T < 1 ? Math.round(PLANETS[k].T * 365) + ' dies' : PLANETS[k].T === 1 ? '365 dies' : PLANETS[k].T + ' anys'}`, d: PLANETS[k].d, col: PLANETS[k].col, r: PLANETS[k].r * 7 };

const R = room({
  unit: 't1', sala: 'sala1', unitName: "La Terra a l'Univers", title: 'El sistema solar',
  how: ['El Sol, els vuit planetes i el cinturó d\'asteroides.', 'Torna cada planeta a la seva òrbita.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: visita cada planeta.'],
  bg: 0x01040a, info: INFO, scene: { ao: false, bloom: .35, exposure: 1.0 }, maxPolar: 1.5,
  view: { t: V(0, 0, 0), r: 11.5, dir: V(0, .7, 1), pz: 1.6 },
});
const { W, scene } = R;
scene.environment = null; R.hemi.intensity = .06; R.key.intensity = 0; R.rim.intensity = 0; scene.add(new THREE.AmbientLight(0x404858, .35));
scene.add(starfield());
const S = sun(1); W.add(S); R.part('sol', S);
const P = {}, ang = {};
KEYS.forEach((k, i) => { W.add(orbit(PLANETS[k].a)); const p = planet(k); p.userData.follow = true; p.userData.grab = Math.max(.5, PLANETS[k].r * 1.6); W.add(p); R.part(k, p); P[k] = p; ang[k] = i * 1.7; });
// cinturó d'asteroides
const AST = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.03, 0), new THREE.MeshStandardMaterial({ color: 0x8a8070, roughness: 1, flatShading: true }), 700);
{ const d = new THREE.Object3D(); for (let i = 0; i < 700; i++) { const a = Math.random() * 6.28, r = 4.85 + (Math.random() - .5) * .5; d.position.set(Math.cos(a) * r, (Math.random() - .5) * .12, Math.sin(a) * r); d.rotation.set(Math.random() * 6, Math.random() * 6, 0); d.scale.setScalar(.5 + Math.random() * 1.5); d.updateMatrix(); AST.setMatrixAt(i, d.matrix); } }
W.add(AST);
const astA = new THREE.Object3D(); astA.position.set(4.85, 0, 0); AST.add(astA); R.objs.cinturo = astA; AST.userData.part = 'cinturo'; astA.userData.dy = .3;
// lluna de la Terra
const moonM = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 8), new THREE.MeshStandardMaterial({ color: 0xbbbbbb, roughness: 1 })); P.terra.add(moonM);

let speed = 1, frozen = false, years = 0, yearsMode = false;
R.on((dt, t) => {
  S.userData.body.rotation.y += dt * .05;
  if (!frozen) { const k0 = yearsMode ? 0 : dt * speed * .25; for (const k of KEYS) { ang[k] += k0 / PLANETS[k].T; } }
  for (const k of KEYS) { const p = P[k]; if (p.userData.slot || R.isDragging(p) || p.userData.loose) { p.userData.body.rotation.y += dt * .5; continue; } const a = yearsMode ? ang[k] + years * Math.PI * 2 / PLANETS[k].T : ang[k]; p.position.set(Math.cos(a) * PLANETS[k].a, 0, -Math.sin(a) * PLANETS[k].a); p.userData.body.rotation.y += dt * .6; if (p.userData.clouds) p.userData.clouds.rotation.y += dt * .1; }
  moonM.position.set(Math.cos(t * 1.5) * .38, 0, Math.sin(t * 1.5) * .38);
  AST.rotation.y += dt * .01;
});

/* repte: tornar els planetes a l'òrbita */
const SORTK = ['mercuri', 'venus', 'mart', 'jupiter', 'saturn', 'neptu'];
const SLOTS = {};
SORTK.forEach(k => { const g = new THREE.Group(); const a = .35; g.position.set(Math.cos(a) * PLANETS[k].a, 0, -Math.sin(a) * PLANETS[k].a); const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.max(.25, PLANETS[k].r * 1.4), .025, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffc65c, transparent: true, opacity: .8 })); ring.rotation.x = Math.PI / 2; g.add(ring); g.visible = false; W.add(g); SLOTS['s_' + k] = { obj: g, label: '?', col: '#ffc65c', r: .9, dy: .5 }; });
function scatter() { SORTK.forEach((k, i) => { const p = P[k]; p.userData.loose = true; p.position.set(-5 + i * 2, 0, 6.2); p.userData.home = p.position.clone(); }); }
R.onReset(() => { frozen = false; yearsMode = false; years = 0; for (const k of KEYS) { P[k].userData.loose = false; P[k].userData.slot = false; P[k].userData.placed = false; } for (const s in SLOTS) { SLOTS[s].obj.visible = false; SLOTS[s].n = 0; } });

const CAM_IN = { t: V(0, 0, 0), r: 5.2, dir: V(0, .6, 1) };
const CAM_SORT = { t: V(1.5, 0, 1.6), r: 10, dir: V(0, 1.3, 1), pz: 1.7 };
R.mira = [
  { t: "El <b>sistema solar</b>: el Sol i tot el que gira al seu voltant.", d: "Les mides dels planetes estan augmentades perquè es puguin veure; les distàncies, reduïdes.", btn: 'Comencem' },
  { tap: 'sol', t: "Toca el Sol.", ok: `<b>El Sol.</b> ${INFO.sol.d}` },
  { tap: 'terra', cam: CAM_IN, t: "Busca la Terra, el tercer planeta, i toca-la.", ok: `<b>La Terra.</b> ${PLANETS.terra.d}` },
  { tap: ['mercuri', 'venus', 'mart'], cam: CAM_IN, t: "Toca els altres tres planetes interiors: Mercuri, Venus i Mart.", ok: k => `<b>${PLANETS[k].n}.</b> ${PLANETS[k].d}`, d: '<b>Planetes rocosos:</b> petits i fets de roca.' },
  { tap: 'cinturo', t: "Entre Mart i Júpiter hi ha una frontera de roques. Toca-la.", ok: `<b>Cinturó d'asteroides.</b> ${INFO.cinturo.d}` },
  { tap: ['jupiter', 'saturn'], t: "Ara els gegants: toca Júpiter i Saturn.", ok: k => `<b>${PLANETS[k].n}.</b> ${PLANETS[k].d}`, d: '<b>Planetes gasosos:</b> enormes, fets de gas, amb anells i moltes llunes.' },
  { t: "Els 8 planetes: <b>4 rocosos</b> (a prop del Sol) i <b>4 gasosos</b> (lluny). Tots fan voltes al Sol: <b>translació</b>.", d: "Com més lluny, més tarden: Mercuri fa una volta en 88 dies; Neptú, en 165 anys.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: els planetes s'han escapat! Arrossega cada un fins a l'anell de la seva òrbita.", cam: CAM_SORT, enter: () => { frozen = true; scatter(); for (const s in SLOTS) SLOTS[s].obj.visible = true; },
    sort: { y: 0, lift: .2, items: SORTK.map(k => ({ k, ans: 's_' + k })), bins: SLOTS, hint: true,
      why: (x, got) => { const g = got.slice(2), a = PLANETS[x.k].a, b = PLANETS[g].a; return `${PLANETS[x.k].n} ${a < b ? 'és més a prop' : 'és més lluny'} del Sol que aquesta òrbita.`; },
      place: (b) => R.wpos(b.obj), onPlace: (R, x) => { P[x.k].userData.slot = true; SLOTS['s_' + x.k].obj.visible = false; R.ok(`${PLANETS[x.k].n}: ${KEYS.indexOf(x.k) + 1}r planeta.`); },
      done: e => `<b>✓ Sistema solar complet${e ? '' : ' a la primera'}!</b> Mercuri, Venus, Terra, Mart · Júpiter, Saturn, Urà, Neptú.` } },
  { t: "Repte 2: fes passar el temps fins que la Terra faci <b>una volta completa</b> al Sol.", cam: { t: V(0, 0, 0), r: 6.5, dir: V(0, 1.4, 1) }, enter: () => { for (const k of KEYS) { P[k].userData.slot = false; P[k].userData.loose = false; } yearsMode = true; frozen = true; for (const k of KEYS) ang[k] = 0; },
    slider: { min: 0, max: 2, step: .02, val: 0, fmt: v => `${Math.round(v * 365)} dies`, on: (R, v) => { years = v; R.say(`Mercuri: <b>${(v / .24).toFixed(1)}</b> voltes · Terra: <b>${v.toFixed(2)}</b> · Mart: <b>${(v / 1.88).toFixed(2)}</b>`); }, goal: v => Math.abs(v - 1) < .03, ok: "<b>✓ 365 dies = 1 any.</b> En aquest temps Mercuri ha fet unes 4 voltes i Mart només mitja: com més lluny, més lent." } },
  { t: "Repte 3: dades dels planetes.", choice: [
    { q: "Quin planeta tarda més de 600 dies a fer una volta al Sol, però menys de dos anys terrestres?", o: ['Mart', 'Venus', 'Júpiter'], a: 'Mart', e: "Mart tarda 687 dies (1,88 anys)." },
    { q: "Quin planeta té una mida semblant a la de la Terra?", o: ['Venus', 'Mercuri', 'Neptú'], a: 'Venus', e: "Venus és gairebé tan gran com la Terra, però molt més calent." },
    { q: "Un cos petit i rocós, sense llum pròpia, que gira al voltant del Sol entre Mart i Júpiter és...", o: ['Un asteroide', 'Un cometa', 'Una estrella'], a: 'Un asteroide', e: "Forma part del cinturó d'asteroides." },
  ] },
];
R.quiz = [
  { q: "Quin és el planeta més gran del sistema solar?", o: ['Júpiter', 'Saturn', 'La Terra', 'Neptú'], a: 0, e: "Hi cabrien unes 1.300 Terres." },
  { q: "On és el cinturó principal d'asteroides?", o: ['Entre Mart i Júpiter', 'Entre la Terra i Mart', 'Després de Neptú'], a: 0, e: "Separa els planetes rocosos dels gasosos." },
  { q: "Quins són els planetes rocosos?", o: ['Mercuri, Venus, Terra i Mart', 'Júpiter, Saturn, Urà i Neptú', 'Només la Terra'], a: 0, e: "Són els quatre més propers al Sol." },
];
R.obs = { list: ['sol', ...KEYS, 'cinturo'], title: 'El sistema solar', intro: 'Tria un astre per apropar-t\'hi.' };
R.start();
