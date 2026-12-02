import { room, V, THREE } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { planet, starfield } from '../../lib/space.js';

const RE = 2;
const LAY = [
  ['escorca', 'Escorça', .955, 1, '#8a7a6a', "La capa més prima i externa, de roca sòlida: <b>5-70 km</b>. Hi vivim nosaltres. Sota els oceans és de basalt; als continents, de granit."],
  ['mantell', 'Mantell', .546, .955, '#d0502a', "La capa més <b>gruixuda</b>: gairebé 2.900 km. Roca molt calenta que, en milions d'anys, es mou com una pasta."],
  ['nextern', 'Nucli extern', .19, .546, '#f0a020', "Ferro i níquel <b>fosos (líquids)</b>, a uns 4.000-5.000 °C. El seu moviment crea el camp magnètic de la Terra."],
  ['nintern', 'Nucli intern', 0, .19, '#fff0a0', "Una bola de ferro i níquel <b>sòlida</b>, a més de 5.000 °C (tan calenta com la superfície del Sol), però comprimida per la pressió."],
];
const INFO = {}; LAY.forEach(([k, n, , , col, d]) => INFO[k] = { n, d, col, r: 3.4 });
INFO.superficie = { n: 'Superfície', d: "Oceans i continents: només en veiem la pell.", col: '#4a8ad0', r: 4 };
const R = room({
  unit: 't2', sala: 'sala1', unitName: 'La geosfera', title: 'La Terra per dins',
  how: ['La Terra tallada com una poma: les seves capes.', 'Viatja fins al centre i ordena les capes.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: gira la Terra tallada.'],
  bg: 0x050a10, info: INFO, view: { t: V(0, 0, 0), r: 2.6, dir: V(.9, .5, 1) }, maxPolar: 2.2,
});
const { W, scene, tween } = R;
scene.add(starfield(1500));
R.key.position.set(5, 6, 8); R.key.intensity = 2.6;
// superfície amb un tall de 90°
const E = planet('terra', { r: RE, seg: 128 }); const body = E.userData.body;
body.geometry = new THREE.SphereGeometry(RE, 128, 64, Math.PI, Math.PI * 1.5); body.material.side = THREE.DoubleSide;
E.children.slice(1).forEach(c => { c.geometry = new THREE.SphereGeometry(c.geometry.parameters.radius, 96, 48, Math.PI, Math.PI * 1.5); });
W.add(E); R.part('superficie', E); E.userData.anchor = new THREE.Object3D(); E.userData.anchor.position.set(-1.4, 1.2, -.8); E.add(E.userData.anchor);
// cares del tall: dos semicercles amb anells de colors (plans x=0 i z=0)
const LM = {};
LAY.forEach(([k, n, r0, r1, col]) => { LM[k] = new THREE.MeshPhysicalMaterial({ color: col, roughness: k === 'nextern' ? .25 : .8, bumpMap: grain, bumpScale: k === 'nextern' ? .3 : 2, emissive: new THREE.Color(col), emissiveIntensity: k === 'escorca' ? 0 : k === 'mantell' ? .15 : .45, side: THREE.DoubleSide, clearcoat: k === 'nextern' ? .8 : 0 }); });
const anchors = {};
for (const face of [0, 1]) {
  LAY.forEach(([k, n, r0, r1]) => { const geo = r0 === 0 ? new THREE.CircleGeometry(r1 * RE, 64, -Math.PI / 2, Math.PI) : new THREE.RingGeometry(r0 * RE, r1 * RE, 64, 1, -Math.PI / 2, Math.PI); const m = new THREE.Mesh(geo, LM[k]); m.userData.part = k; m.receiveShadow = true;
    if (face === 0) { m.rotation.y = -Math.PI / 2; } // pla x=0, mirant +x... semidisc cap a +z
    else { m.rotation.y = 0; } // pla z=0, semidisc cap a +x
    W.add(m); });
}
// esferes interiors (per veure el volum)
LAY.slice(1).forEach(([k, n, r0, r1]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r1 * RE * .999, 64, 32, Math.PI, Math.PI * 1.5), LM[k]); s.userData.part = k; W.add(s); });
LAY.forEach(([k, n, r0, r1]) => { const a = new THREE.Object3D(); const rm = (r0 + r1) / 2 * RE; a.position.set(rm * .8, rm * .55, .02); a.userData.dy = .05; W.add(a); R.objs[k] = a; anchors[k] = a; });
R.objs.nintern.position.set(.08, .06, .02);
// sonda per al viatge
const probe = new THREE.Group(); W.add(probe); probe.visible = false;
{ const b = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .14, 6, 12), new THREE.MeshPhysicalMaterial({ color: 0xe8eef2, metalness: .6, roughness: .25 })); probe.add(b); const tip = new THREE.Mesh(new THREE.ConeGeometry(.05, .1, 12), new THREE.MeshPhysicalMaterial({ color: 0xff6b6b, metalness: .4, roughness: .3 })); tip.position.y = -.12; tip.rotation.x = Math.PI; probe.add(tip); }
const rayDir = V(1, 1.1, 1).normalize(); // baixa pel tall
let pTag = null;
let depth = 0;
function layerAt(km) { const r = 1 - km / 6371; return LAY.find(([, , r0, r1]) => r >= r0 - 1e-6 && r <= r1 + 1e-6) || LAY[3]; }
function setDepth(km) { depth = km; const r = (1 - km / 6371) * RE; const dir = V(.8, .6, 0).normalize(); probe.position.copy(dir.clone().multiplyScalar(r)).add(V(0, 0, .08)); probe.lookAt(0, 0, 0); probe.rotateX(Math.PI / 2);
  const L = layerAt(km); const T = km < 100 ? 15 + km * .3 : km < 2900 ? 500 + (km - 100) / 2800 * 3200 : km < 5150 ? 4000 + (km - 2900) / 2250 * 1000 : 5000 + (km - 5150) / 1221 * 400;
  if (!pTag) return; pTag.e.innerHTML = `${Math.round(km).toLocaleString('ca')} km · ${L[1]} · ~${Math.round(T / 50) * 50} °C`; }
R.on((dt) => { if (!probe.visible) return; });
R.onReset(() => { probe.visible = false; });

R.mira = [
  { t: "Si poguéssim tallar la Terra com una poma, veuríem això.", d: "No hi ha pogut arribar ningú: el forat més profund fa només 12 km. Les capes es coneixen estudiant com viatgen les <b>ones dels terratrèmols</b>.", btn: 'Comencem' },
  { tap: 'escorca', zoom: false, t: "Toca la capa de fora, la més prima.", ok: `<b>Escorça.</b> ${LAY[0][5]}` },
  { tap: 'mantell', zoom: false, t: "Toca la capa vermella, la més gruixuda.", ok: `<b>Mantell.</b> ${LAY[1][5]}` },
  { tap: 'nextern', zoom: false, t: "Toca la capa groga taronja.", ok: `<b>Nucli extern.</b> ${LAY[2][5]}` },
  { tap: 'nintern', zoom: false, t: "Toca el centre.", ok: `<b>Nucli intern.</b> ${LAY[3][5]}` },
  { t: "Escorça → mantell → <b>nucli</b> (extern i intern).", d: "Les capes es diferencien pels <b>materials</b> que les formen: com més endins, més <b>denses</b> i més calentes.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: baixa la sonda fins al <b>nucli intern</b>.", cam: { t: V(.6, 0, .6), r: 2.6, dir: V(.9, .45, 1) }, enter: () => { probe.visible = true; pTag = R.tag('', '#ffc65c', probe, .3); setDepth(0); }, leave: () => { probe.visible = false; pTag = null; },
    slider: { min: 0, max: 6371, step: 10, val: 0, fmt: v => `${Math.round(v).toLocaleString('ca')} km`, on: (R, v) => setDepth(v), goal: v => v > 5160, ok: "<b>✓ Al centre de la Terra!</b> Més de 5.000 °C. Fixa't que el mantell ha estat el tram més llarg." } },
  { t: "Repte 2: toca les capes de fora cap a dins.", order: { items: ['Escorça', 'Mantell', 'Nucli extern', 'Nucli intern'], onStep: (R, i) => { const k = LAY[i][0]; R.label(LAY[i][1], R.objs[k]); } } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Quina capa és la més gruixuda?", o: ['El mantell', "L'escorça", 'El nucli intern'], a: 'El mantell', e: "Uns 2.900 km de gruix." },
    { q: "Quina capa és líquida?", o: ['El nucli extern', 'El nucli intern', "L'escorça"], a: 'El nucli extern', e: "Ferro i níquel fosos. El nucli intern, tot i ser més calent, és sòlid per la pressió enorme." },
    { q: "Què passa amb la temperatura a mesura que baixem?", o: ['Augmenta', 'Disminueix', 'Es manté igual'], a: 'Augmenta', e: "A les mines profundes ja fa molta calor; al centre, més de 5.000 °C." },
  ] },
];
R.quiz = [
  { q: "Què anomenem geosfera?", o: ["La part sòlida i rocosa de la Terra, des de l'escorça fins al nucli", "L'aire que envolta la Terra", "L'aigua dels oceans"], a: 0, e: "Geo = Terra. La hidrosfera és l'aigua; l'atmosfera, l'aire." },
  { q: "Quina és la capa més externa de la geosfera?", o: ["L'escorça", 'El mantell', 'El nucli'], a: 0, e: "És on vivim." },
  { q: "Quina sèrie ordena les capes de la més densa a la menys densa?", o: ['Nucli, mantell, escorça', 'Escorça, mantell, nucli', 'Mantell, nucli, escorça'], a: 0, e: "Els materials més pesants (ferro) es van enfonsar cap al centre." },
];
R.obs = { title: 'La Terra per dins', intro: 'Gira-la i toca cada capa.', list: ['superficie', 'escorca', 'mantell', 'nextern', 'nintern'] };
R.start();
