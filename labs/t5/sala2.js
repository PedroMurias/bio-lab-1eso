import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { bacil, cocs, espiril, microMat } from '../../lib/microbes.js';

const INFO = {
  bacil: { n: 'Bacil', g: 'Forma de bastó', d: "Cèl·lula <b>procariota</b>: no té nucli, l'ADN està lliure al citoplasma. Té paret, membrana i <b>flagels</b> per moure's.", col: '#d99a5a' },
  estafilo: { n: 'Estafilococ', g: 'Coc · en raïm', d: "Els <b>cocs</b> són rodons. Els estafilococs s'agrupen com un raïm.", col: '#8a6ad0' },
  estrepto: { n: 'Estreptococ', g: 'Coc · en cadena', d: "Cocs units en <b>cadena</b>, com un collaret.", col: '#8a6ad0' },
  espiril: { n: 'Espiril', g: 'Forma d\'hèlix', d: "Els <b>espirils</b> tenen forma de molla o tirabuixó.", col: '#d4c24a' },
  lacto: { n: 'Lactobacil', g: 'Bacil · fa iogurt', d: "Bacils que transformen el sucre de la llet en àcid: la llet s'espesseix i es fa <b>iogurt</b>.", col: '#e8d8b0' },
  diplo: { n: 'Diplococ', g: 'Coc · en parella', d: "Cocs units de dos en dos.", col: '#8a6ad0' },
  pot: { n: 'Pot de llet', g: 'Experiment del iogurt', d: "Llet + una cullerada de iogurt (amb lactobacils vius) + temperatura adequada = iogurt.", col: '#f4f0e6' },
  cullera: { n: 'Cullerada de iogurt', d: "Porta milions de lactobacils vius.", col: '#f4f0e6' },
};
const R = room({
  unit: 't5', sala: 'sala2', unitName: 'Moneres, protoctists i fongs', title: 'Els bacteris',
  how: ['Formes dels bacteris i com és una cèl·lula sense nucli.', 'Classifica formes i fes iogurt al laboratori.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: formes i experiment del iogurt.'],
  bg: 0x061418, info: INFO,
  view: { t: V(0, .4, 0), r: 3.0, dir: V(0, .75, 1) },
  mira: [], fes: [], quiz: [],
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x061418, 14, 30);

/* camp del microscopi (agar) */
const agar = canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#f4ecd0'); gr.addColorStop(.85, '#d8cfa8'); gr.addColorStop(1, '#3a3a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(150,130,80,${Math.random() * .15})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 2.5, 0, 7); g.fill(); } });
const field = mesh(null, new THREE.CylinderGeometry(3.2, 3.3, .15, 96), { map: agar, roughness: .35, clearcoat: .9 }); field.position.y = -.08; field.receiveShadow = true;
const ring = mesh(null, new THREE.TorusGeometry(3.25, .07, 12, 120), { color: 0xcfe6ee, transparent: true, opacity: .55, roughness: .05, clearcoat: 1 }); ring.rotation.x = Math.PI / 2;

/* bacteris (gegants) */
const B = {};
const add = (k, ob, x, z, y = .3) => { ob.position.set(x, y, z); ob.userData.home = ob.position.clone(); ob.userData.grab = .6; W.add(ob); R.part(k, ob); B[k] = ob; return ob; };
add('bacil', bacil({ col: 0xd99a5a }), -.2, .3, .3);
add('estafilo', cocs('estafilo'), -1.6, -.6);
add('estrepto', cocs('estrepto', { col: 0x7a5ac8 }), 1.4, -.9);
add('espiril', espiril(), 1.5, .8);
add('lacto', bacil({ col: 0xe8d8b0, L: .9, r: .11, flags: 0 }), -1.5, 1.2);
add('diplo', cocs('diplo', { col: 0x9a7ae0 }), .2, -1.7);
// ADN visible dins el bacil (cut-away suggerit amb transparència)
{ const body = B.bacil.children[0]; body.material.transparent = true; body.material.opacity = .78; body.material.depthWrite = false;
  const pts = []; for (let i = 0; i < 60; i++) { const a = i * .7; pts.push(new THREE.Vector3(Math.sin(a * .5) * .3, Math.sin(a) * .07, Math.cos(a * 1.3) * .07)); }
  B.bacil.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, .012, 5), microMat(0x3a62d8)));
  const rib = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 6, 4), microMat(0x6a3a2a), 80), d = new THREE.Object3D(); for (let k = 0; k < 80; k++) { d.position.set((Math.random() - .5) * .8, (Math.random() - .5) * .2, (Math.random() - .5) * .2); d.updateMatrix(); rib.setMatrixAt(k, d.matrix); } B.bacil.add(rib); }

/* banc del iogurt (a la dreta) */
const BX = 10;
const bench = mesh(null, new THREE.BoxGeometry(5, .2, 3.2), { color: 0x2c3e42, roughness: .5, clearcoat: .3 }); bench.position.set(BX, -.1, 0);
const heater = new THREE.Group(); heater.position.set(BX, 0, 0); W.add(heater);
{ const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, .25, 1.4), microMat(0xdfe4e6, { bumpMap: null, roughness: .3 })); base.position.y = .125; base.castShadow = true; heater.add(base);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .03, 48), microMat(0x555a5c, { bumpMap: null, metalness: .6, roughness: .3 })); plate.position.y = .26; heater.add(plate); heater.userData.plate = plate;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.5, .14), new THREE.MeshBasicMaterial({ color: 0x0a2a20 })); scr.position.set(0, .14, .705); heater.add(scr); }
const tempCv = document.createElement('canvas'); tempCv.width = 256; tempCv.height = 72; const tempTex = new THREE.CanvasTexture(tempCv);
heater.children[2].material = new THREE.MeshBasicMaterial({ map: tempTex });
function drawTemp(v) { const g = tempCv.getContext('2d'); g.fillStyle = '#062018'; g.fillRect(0, 0, 256, 72); g.fillStyle = '#5effb0'; g.font = 'bold 54px monospace'; g.textAlign = 'center'; g.fillText(`${Math.round(v)} °C`, 128, 56); tempTex.needsUpdate = true; }
drawTemp(20);
// pot de vidre amb llet
const jar = new THREE.Group(); jar.position.set(BX, .27, 0); W.add(jar);
const glass = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.1, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transparent: true, opacity: .2, roughness: .03, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = .55; jar.add(glass);
const milkM = new THREE.MeshPhysicalMaterial({ color: 0xf7f5ee, roughness: .25, clearcoat: .5, sheen: .6 });
const milk = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .8, 48), milkM); milk.position.y = .41; milk.castShadow = true; jar.add(milk);
const milkTop = new THREE.Mesh(organic2(), milkM); milkTop.position.y = .81; jar.add(milkTop);
function organic2() { const g = new THREE.CircleGeometry(.4, 48); g.rotateX(-Math.PI / 2); return g; }
R.part('pot', jar); jar.userData.dy = 1.4;
// cullera amb iogurt
const spoon = new THREE.Group(); spoon.position.set(BX - 1.6, .1, .6); W.add(spoon);
{ const h = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, .9, 10), microMat(0xc8ccd0, { metalness: .9, roughness: .2, bumpMap: null })); h.rotation.z = Math.PI / 2; h.position.x = -.5; spoon.add(h);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(.14, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.3, .6, 1), microMat(0xc8ccd0, { metalness: .9, roughness: .2, bumpMap: null, side: THREE.DoubleSide })); bowl.position.y = .06; spoon.add(bowl);
  const yo = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.2, .5, .9), milkM.clone()); yo.position.y = .05; spoon.add(yo); }
spoon.userData.grab = .6; spoon.userData.dy = .45; R.part('cullera', spoon);
let inoculated = false, thick = 0, temp = 20;
// lactobacils que apareixen dins el pot
const LB = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.012, .05, 4, 6), microMat(0xe8d8b0, { bumpMap: null }), 120); LB.visible = false; jar.add(LB);
const lbP = Array.from({ length: 120 }, () => [(Math.random() - .5) * .6, .2 + Math.random() * .55, (Math.random() - .5) * .6, Math.random() * 6]);
// termòmetre de pH (barra)
const phTag = R.tag('', '#ffc65c', jar, 1.55, false); phTag.e.style.display = 'none';
function setYog(k) { thick = k; milkM.color.setRGB(.97 - k * .02, .96 - k * .04, .93 - k * .1); milkM.roughness = .25 + k * .5; milkTop.scale.y = 1; milkTop.position.y = .81 + k * .03; }

R.on((dt, t) => {
  for (const k in B) { const o = B[k]; if (R.isDragging(o) || o.userData.placed) continue; o.rotation.y += dt * .15; o.position.y = o.userData.home.y + Math.sin(t + o.userData.home.x) * .04; }
  B.bacil.userData.flags.forEach((f, i) => f.rotation.x = t * 6 + i * 2);
  if (inoculated) { const d = new THREE.Object3D(), act = temp < 10 ? .05 : temp > 55 ? 0 : 1 - Math.abs(temp - 42) / 40; lbP.forEach((p, i) => { d.position.set(p[0] + Math.sin(t * act * 2 + p[3]) * .03, p[1], p[2] + Math.cos(t * act * 2 + p[3]) * .03); d.rotation.set(p[3], t * act + p[3], 0); d.updateMatrix(); LB.setMatrixAt(i, d.matrix); }); LB.instanceMatrix.needsUpdate = true; }
  heater.userData.plate.material.emissive = new THREE.Color(temp > 25 ? 0xff5020 : 0).multiplyScalar(Math.min(1, (temp - 20) / 60));
});

/* safates per classificar formes */
const BINS = {}; const binDef = [['coc', -2.2, 'COCS', '#a58aff'], ['bacilB', 0, 'BACILS', '#ffb070'], ['espB', 2.2, 'ESPIRILS', '#ffe066']];
for (const [k, x, l, c] of binDef) { const g = tray(R, x, 4.4, new THREE.Color(c).getHex(), { w: 1.9, d: 1.6 }); g.visible = false; BINS[k] = { obj: g, label: l, col: c, r: 1.1 }; }
R.onReset(() => { for (const k in B) { const o = B[k]; o.position.copy(o.userData.home); o.userData.placed = false; o.scale.setScalar(1); } for (const b in BINS) { BINS[b].obj.visible = false; BINS[b].n = 0; } spoon.position.set(BX - 1.6, .1, .6); spoon.visible = true; inoculated = false; LB.visible = false; setYog(0); temp = 20; drawTemp(20); phTag.e.style.visibility = 'hidden'; });

const CAM_B = { t: V(BX, .7, 0), r: 2.6, dir: V(0, .55, 1) };
const CAM_SORT = { t: V(0, .2, 2.1), r: 4.4, dir: V(0, .9, .9), pz: 1.5 };

R.mira = [
  { t: "Això són <b>bacteris</b> vistos a 1.000 augments.", d: "Són els éssers vius més senzills: una sola cèl·lula <b>sense nucli</b> (procariota). Formen el regne de les <b>moneres</b>.", btn: 'Comencem' },
  { tap: 'bacil', r: 1.1, t: "Toca el bacil, el que té forma de bastó i cua.", ok: `<b>Bacil.</b> ${INFO.bacil.d} El fil blau és el seu <b>ADN</b>.` },
  { tap: ['estafilo', 'estrepto'], t: "Toca els dos grups de boletes: els <b>cocs</b>.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'espiril', t: "Toca el que sembla una molla.", ok: `<b>Espiril.</b> ${INFO.espiril.d}` },
  { t: "Tres formes bàsiques: <b>cocs</b> (rodons), <b>bacils</b> (bastons) i <b>espirils</b> (hèlix).", d: "Són petitíssims: un bacil fa 0,002 mm. En un punt de llapis n'hi caben milers.", btn: 'Següent' },
  { tap: 'pot', cam: CAM_B, zoom: false, t: "Alguns bacteris són molt útils. Toca el pot de llet.", ok: `<b>Iogurt casolà.</b> ${INFO.pot.d} Ho provaràs als reptes.` },
  { t: "Hi ha bacteris <b>beneficiosos</b> (iogurt, digestió, descomposició) i <b>perjudicials</b> (infeccions com el tètanus o la salmonel·losi).", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: arrossega cada bacteri a la safata de la seva forma.", cam: CAM_SORT, sort: {
    y: .3, items: [{ k: 'estafilo', ans: 'coc' }, { k: 'estrepto', ans: 'coc' }, { k: 'diplo', ans: 'coc' }, { k: 'bacil', ans: 'bacilB' }, { k: 'lacto', ans: 'bacilB' }, { k: 'espiril', ans: 'espB' }],
    bins: BINS, why: (x, got) => ({ coc: 'Aquest no és rodó.', bacilB: 'Aquest no té forma de bastó.', espB: 'Aquest no té forma d\'hèlix.' })[got],
    place: (b, n) => R.wpos(b.obj).add(V((n % 2 - .5) * .8, .3, (Math.floor(n / 2) - .5) * .6)),
  } },
  { t: "Repte 2: fes iogurt. Arrossega la cullerada de iogurt dins el pot de llet.", cam: CAM_B, drag: { items: 'cullera', to: 'pot', r: .6, y: .9,
    onDrop: async () => { const p0 = spoon.position.clone(); await R.moveTo(spoon, V(BX, 1.25, 0), 350); await tween(500, k => spoon.rotation.z = -k * 1.2); spoon.visible = false; spoon.rotation.z = 0; inoculated = true; LB.visible = true; },
    ok: "<b>✓ Llet inoculada</b> amb lactobacils vius (els bastonets que veus dins el pot). Ara cal la temperatura bona." } },
  { t: "Repte 3: posa l'escalfador a la temperatura on els lactobacils treballen millor.", cam: CAM_B, keepCam: false, slider: {
    min: 0, max: 80, val: 20, fmt: v => `${v} °C`,
    on: (R, v) => { temp = v; drawTemp(v); const act = v < 10 ? 0 : v > 55 ? 0 : Math.max(0, 1 - Math.abs(v - 42) / 30); setYog(act); phTag.e.style.visibility = 'visible'; phTag.e.innerHTML = `8 h → pH ${(6.6 - act * 2.2).toFixed(1)} · ${act > .8 ? 'iogurt espès' : act > .3 ? 'una mica espès' : 'llet líquida'}`;
      R.say(v < 10 ? 'Massa fred: els bacteris gairebé no treballen (per això la llet a la nevera dura més).' : v > 55 ? 'Massa calent: la calor <b style="color:var(--rd)">mata</b> els bacteris. No es fa iogurt.' : act > .8 ? '' : 'Funciona una mica... però pot anar millor.'); },
    goal: v => v >= 38 && v <= 46, ok: "<b>✓ Uns 40-45 °C!</b> Els lactobacils fermenten el sucre de la llet i fan àcid làctic: la llet s'espesseix i es torna àcida." } },
  { t: "Repte 4: beneficiós o perjudicial?", cam: CAM_B, choice: [
    { q: "Rhizobium: viu a les arrels de les mongeteres i els dona nitrogen.", o: ['Beneficiós', 'Perjudicial'], a: 'Beneficiós', shuffle: false, e: "Ajuda les plantes a créixer." },
    { q: "Clostridium tetani: entra per una ferida i causa el tètanus.", o: ['Beneficiós', 'Perjudicial'], a: 'Perjudicial', shuffle: false, e: "Per això ens vacunem contra el tètanus." },
    { q: "Bacteris descomponedors del sòl.", o: ['Beneficiós', 'Perjudicial'], a: 'Beneficiós', shuffle: false, e: "Reciclen les restes d'éssers vius en sals minerals." },
    { q: "Salmonel·la: es troba en ous i carn mal cuinats.", o: ['Beneficiós', 'Perjudicial'], a: 'Perjudicial', shuffle: false, e: "Causa intoxicacions alimentàries: cal cuinar bé els aliments." },
  ] },
];
R.quiz = [
  { q: "Per què diem que els bacteris són procariotes?", o: ["Perquè les seves cèl·lules no tenen nucli", "Perquè tenen moltes cèl·lules", "Perquè fan la fotosíntesi"], a: 0, e: "L'ADN està lliure al citoplasma, sense membrana nuclear." },
  { q: "Un bacteri amb forma de bastó és un...", o: ["Bacil", "Coc", "Espiril"], a: 0, e: "Cocs = rodons; bacils = bastons; espirils = hèlix." },
  { q: "La Jana deixa un pot de llet amb iogurt a 70 °C durant 8 hores. Què passarà?", o: ["No es farà iogurt: la calor mata els bacteris", "Es farà iogurt més ràpid", "Es farà iogurt igual que a 42 °C"], a: 0, e: "A 70 °C els lactobacils moren; la temperatura ideal és uns 40-45 °C." },
];
R.obs = { types: [
  { n: 'Formes', cam: R.view, list: ['bacil', 'lacto', 'estafilo', 'estrepto', 'diplo', 'espiril'], title: 'Formes dels bacteris', intro: 'Cocs, bacils i espirils.' },
  { n: 'Iogurt', cam: CAM_B, list: ['pot', 'cullera'], title: 'Experiment del iogurt', intro: 'Llet + lactobacils + 42 °C.' },
] };
R.obs.types[0].cam = { t: V(0, .4, 0), r: 3.6, dir: V(0, .75, 1) };
R.start();
