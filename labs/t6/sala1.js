import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain, glowTex } from '../../lib/bio3d.js';
import { flowerPlant, roots, pm } from '../../lib/plants.js';

const INFO = {
  arrel: { n: 'Arrel', d: "Fixa la planta a terra i <b>absorbeix aigua i sals minerals</b> amb uns pèls molt fins (pèls absorbents).", col: '#e8d8b0', r: 1.6 },
  tija: { n: 'Tija', d: "Aguanta la planta i <b>transporta la saba</b> per dins dels vasos conductors, de les arrels a les fulles i al revés.", col: '#4a9a2a', r: 1.8 },
  fulla: { n: 'Fulla', d: "Hi fa la <b>fotosíntesi</b>: amb llum, aigua i CO₂ fabrica el seu aliment. És verda per la <b>clorofil·la</b>.", col: '#5ab040', r: 1.2 },
  flor: { n: 'Flor', d: "L'òrgan de la <b>reproducció</b>: d'ella sortiran les llavors.", col: '#f06090', r: 1 },
  fruit: { n: 'Fruit', d: "Protegeix les <b>llavors</b> i ajuda a escampar-les.", col: '#e8702a', r: 1 },
  llum: { n: 'Llum', d: "Les plantes la necessiten per fer la fotosíntesi.", col: '#ffe070', r: 1.6 },
};
const R = room({
  unit: 't6', sala: 'sala1', unitName: 'Les plantes', title: 'Què és una planta?',
  how: ['Les parts d\'una planta i per a què serveix cada una.', 'Relaciona parts i funcions i mou la llum.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: la planta per dins i per fora.'],
  bg: 0x0d1612, info: INFO, view: { t: V(0, .55, 0), r: 2.1, dir: V(.2, .3, 1) },
});
const { W, scene, mesh, M, tween } = R;
scene.fog = new THREE.Fog(0x0d1612, 12, 26);
const top = mesh(null, new THREE.BoxGeometry(5, .12, 3), { color: 0x6a4a30, roughness: .55, bumpMap: grain, bumpScale: 1 }); top.position.y = -.66;
// test de vidre amb terra tallada
const soilT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a3020'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${30 + Math.random() * 60},${20 + Math.random() * 30},${10 + Math.random() * 20},.6)`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3); } });
const clip = new THREE.Plane(V(0, 0, -1), 0); R.renderer.localClippingEnabled = true;
const soil = new THREE.Mesh(new THREE.CylinderGeometry(.5, .4, .6, 48), new THREE.MeshPhysicalMaterial({ map: soilT, roughness: 1, side: THREE.DoubleSide, clippingPlanes: [clip] })); soil.position.y = -.3; W.add(soil);
const pot = new THREE.Mesh(new THREE.CylinderGeometry(.53, .42, .62, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xc8663a, roughness: .7, side: THREE.DoubleSide, clippingPlanes: [clip] })); pot.position.y = -.31; W.add(pot);
// planta
const P = flowerPlant({ h: 1.4, leaves: 9, fruit: true }); W.add(P);
const pivot = P; // per al fototropisme, es corba la planta sencera (aprox.)
const RT = roots({ depth: .5, spread: .7 }); RT.position.y = -.02; W.add(RT);
RT.traverse(m => { if (m.isMesh) m.material = m.material.clone(); });
const pp = P.userData.parts;
R.part('tija', pp.tija); pp.tija.userData.anchor = new THREE.Object3D(); pp.tija.userData.anchor.position.set(0, .45, 0); pp.tija.add(pp.tija.userData.anchor); pp.tija.userData.dy = 0;
R.part('fulla', pp.fulles); pp.fulles.userData.anchor = pp.fulles.children[3]; pp.fulles.userData.dy = .1;
R.part('flor', pp.flor); pp.flor.userData.dy = .2;
R.part('fruit', pp.fruit); pp.fruit.userData.dy = .2;
R.part('arrel', RT); RT.userData.anchor = new THREE.Object3D(); RT.userData.anchor.position.set(0, -.3, .2); RT.add(RT.userData.anchor); RT.userData.dy = 0;
// pèls absorbents (petits)
// llum
const lamp = new THREE.Group(); W.add(lamp); const bulb = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 12), new THREE.MeshBasicMaterial({ color: 0xfff0b0 })); lamp.add(bulb); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(1); lamp.add(gl); const pl = new THREE.PointLight(0xffe0a0, 6, 5, 1.5); lamp.add(pl); lamp.visible = false; R.part('llum', lamp);
let bend = 0;
function setLight(a) { const r = 1.6; lamp.position.set(Math.sin(a * Math.PI / 180) * r, .9 + Math.cos(a * Math.PI / 180) * .7, .3); }
R.on((dt) => { const target = lamp.visible ? lamp.position.x * .22 : 0; bend += (target - bend) * Math.min(1, dt * 1.2); P.rotation.z = -bend; });
R.onReset(() => { lamp.visible = false; });

R.mira = [
  { t: "Una planta amb flor, dins d'un test tallat.", d: "Les plantes són <b>pluricel·lulars</b>, <b>eucariotes</b> i <b>autòtrofes</b>: fabriquen el seu propi aliment.", btn: 'Comencem' },
  { tap: 'arrel', t: "Toca les arrels, dins de la terra.", ok: `<b>Arrel.</b> ${INFO.arrel.d}` },
  { tap: 'tija', t: "Toca la tija.", ok: `<b>Tija.</b> ${INFO.tija.d}` },
  { tap: 'fulla', t: "Toca una fulla.", ok: `<b>Fulla.</b> ${INFO.fulla.d}` },
  { tap: ['flor', 'fruit'], t: "Toca la flor i el fruit.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "<b>Arrel, tija i fulles</b> serveixen per a la nutrició. <b>Flor, fruit i llavor</b>, per a la reproducció.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: quina part fa cada feina?", choice: [
    { q: "Absorbeix aigua i sals minerals del sòl.", o: ['Arrel', 'Tija', 'Fulla', 'Flor'], a: 'Arrel', e: INFO.arrel.d, after: () => R.label('Arrel', RT) },
    { q: "Fabrica l'aliment de la planta amb la llum.", o: ['Arrel', 'Tija', 'Fulla', 'Flor'], a: 'Fulla', e: INFO.fulla.d, after: () => R.label('Fulla', pp.fulles) },
    { q: "Transporta la saba i aguanta les fulles.", o: ['Arrel', 'Tija', 'Fulla', 'Flor'], a: 'Tija', e: INFO.tija.d, after: () => R.label('Tija', pp.tija) },
    { q: "Fa les llavors.", o: ['Arrel', 'Tija', 'Fulla', 'Flor'], a: 'Flor', e: INFO.flor.d, after: () => R.label('Flor', pp.flor) },
  ] },
  { t: "Repte 2: les plantes també reaccionen. Mou la llum cap a un costat i espera.", enter: () => { lamp.visible = true; setLight(0); }, slider: { min: -80, max: 80, step: 1, val: 0, fmt: v => v === 0 ? 'a dalt' : v < 0 ? `${-v}° esquerra` : `${v}° dreta`, on: (R, v) => setLight(v), goal: () => Math.abs(bend) > .2, ok: "<b>La tija es corba cap a la llum!</b> És el <b>fototropisme positiu</b>: un moviment de creixement en resposta a la llum." } },
  { t: "Repte 3: relació de les plantes.", choice: [
    { q: "Quan toques una mimosa púdica, plega les fulles, la toquis pel costat que la toquis. És...", o: ['Una nàstia', 'Un tropisme', 'Una fotosíntesi'], a: 'Una nàstia', e: "Les nàsties no depenen de la direcció de l'estímul; els tropismes, sí." },
    { q: "La maduixera fa tiges llargues que s'arrosseguen per terra i fan arrels on toquen el sòl. Com es diuen?", o: ['Estolons', 'Bulbs', 'Tubercles'], a: 'Estolons', e: "És una reproducció asexual: les noves plantes són iguals que la mare." },
  ] },
];
R.quiz = [
  { q: "Quines tres característiques tenen les plantes?", o: ['Pluricel·lulars, eucariotes i autòtrofes', 'Unicel·lulars, procariotes i autòtrofes', 'Pluricel·lulars, eucariotes i heteròtrofes'], a: 0, e: "Moltes cèl·lules amb nucli que fabriquen el seu aliment." },
  { q: "Per què les fulles de la majoria de plantes són verdes?", o: ['Perquè contenen clorofil·la', 'Perquè absorbeixen el verd', 'Perquè tenen aigua'], a: 0, e: "La clorofil·la captura la llum." },
  { q: "Quin d'aquests éssers vius és una planta?", o: ['La molsa', 'El bolet', 'El corall'], a: 0, e: "El bolet és un fong i el corall, un animal." },
];
R.obs = { title: 'La planta', intro: 'Toca cada part.', list: ['arrel', 'tija', 'fulla', 'flor', 'fruit'] };
R.start();
