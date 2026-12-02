import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain, glowTex, molecule } from '../../lib/bio3d.js';
import { flowerPlant, roots, pm } from '../../lib/plants.js';

const INFO = {
  arrel: { n: 'Arrels', g: 'Absorció', d: "Absorbeixen <b>aigua i sals minerals</b>. Aquesta barreja és la <b>saba bruta</b>.", col: '#e8d8b0', r: 1.4 },
  xilema: { n: 'Xilema (vasos llenyosos)', g: 'Saba bruta ↑', d: "Tubs que porten la <b>saba bruta</b> (aigua + sals) <b>de les arrels cap a les fulles</b>.", col: '#5ab8ff', r: 1.2 },
  floema: { n: 'Floema (vasos liberians)', g: 'Saba elaborada ↓', d: "Tubs que reparteixen la <b>saba elaborada</b> (aigua + glucosa fabricada a les fulles) per tota la planta.", col: '#ffa040', r: 1.2 },
  estoma: { n: 'Estoma', g: 'Porta de la fulla', d: "Un forat microscòpic, sobretot al revers de la fulla, envoltat de dues cèl·lules que l'obren i el tanquen. Per aquí <b>entra el CO₂</b> i <b>surten l'oxigen i el vapor d'aigua</b>.", col: '#7ad06a', r: 1.4 },
  cloro: { n: 'Cloroplasts', g: 'Fotosíntesi', d: "Dins de les cèl·lules de la fulla. Amb la <b>llum</b>, fan glucosa a partir d'aigua i CO₂, i alliberen <b>oxigen</b>.", col: '#2f9a2a', r: 1.2 },
  aigua: { n: 'Aigua', col: '#5ab8ff' }, co2: { n: 'Diòxid de carboni', col: '#555' },
};
const R = room({
  unit: 't6', sala: 'sala2', unitName: 'Les plantes', title: 'La nutrició de les plantes',
  how: ['Saba bruta, saba elaborada i estomes.', 'Dona a la planta el que necessita per fer la fotosíntesi.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: la planta i la fulla per dins.'],
  bg: 0x0b1512, info: INFO, view: { t: V(.3, .5, 0), r: 3.4, dir: V(0, .25, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0b1512, 12, 26);
const top = mesh(null, new THREE.BoxGeometry(6, .12, 3), { color: 0x2a3a36, roughness: .6 }); top.position.y = -.66;
// planta amb terra
const PX = -1;
const soil = new THREE.Mesh(new THREE.CylinderGeometry(.55, .45, .6, 48), new THREE.MeshPhysicalMaterial({ color: 0x4a3020, roughness: 1, transparent: true, opacity: .55, depthWrite: false })); soil.position.set(PX, -.3, 0); W.add(soil);
const P = flowerPlant({ h: 1.5, leaves: 8 }); P.position.x = PX; W.add(P); P.userData.parts.tija.material = P.userData.parts.tija.material.clone(); P.userData.parts.tija.material.transparent = true; P.userData.parts.tija.material.opacity = .55;
const RT = roots({ depth: .5, spread: .6 }); RT.position.set(PX, -.02, 0); W.add(RT); R.part('arrel', RT); RT.userData.anchor = new THREE.Object3D(); RT.userData.anchor.position.set(0, -.3, .2); RT.add(RT.userData.anchor);
// vasos dins la tija
const vesPts = (dx) => { const p = []; for (let i = 0; i <= 10; i++) p.push(V(PX + dx + Math.sin(i * .6) * .03, -.3 + i / 10 * 1.75, Math.cos(i * .5) * .02)); return new THREE.CatmullRomCurve3(p); };
const xil = vesPts(-.012), flo = vesPts(.012);
const XM = new THREE.Mesh(new THREE.TubeGeometry(xil, 60, .008, 6), new THREE.MeshBasicMaterial({ color: 0x5ab8ff, transparent: true, opacity: .5 })); W.add(XM); R.part('xilema', XM); XM.userData.anchor = new THREE.Object3D(); XM.userData.anchor.position.set(PX - .02, .5, 0); XM.add(XM.userData.anchor);
const FM = new THREE.Mesh(new THREE.TubeGeometry(flo, 60, .008, 6), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .5 })); W.add(FM); R.part('floema', FM); FM.userData.anchor = new THREE.Object3D(); FM.userData.anchor.position.set(PX + .02, .9, 0); FM.add(FM.userData.anchor);
const UP = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0x6ac8ff }), 40); W.add(UP);
const DN = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa040 }), 40); W.add(DN);
let water = 1, co2 = 1, light = 1;
// fulla augmentada (lupa) amb estomes
const LX = 1.6, LY = .7;
const lens = new THREE.Mesh(new THREE.TorusGeometry(1, .04, 12, 80), pm(0x303438, { metalness: .6, roughness: .3 })); lens.position.set(LX, LY, 0); W.add(lens);
const leafT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a9a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.strokeStyle = 'rgba(40,90,30,.5)'; g.lineWidth = 1.5; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.ellipse(x, y, 18, 12, Math.random() * 3, 0, 7); g.stroke(); } });
const disc = new THREE.Mesh(new THREE.CircleGeometry(.98, 64), new THREE.MeshPhysicalMaterial({ map: leafT, roughness: .6, bumpMap: leafT, bumpScale: 2 })); disc.position.set(LX, LY, -.02); W.add(disc);
// estoma central (dues cèl·lules en ronyó)
const ST = new THREE.Group(); ST.position.set(LX, LY, 0); W.add(ST);
const guardM = pm(0x6ac85a, { roughness: .4, clearcoat: .4 });
const guards = [];
for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.2, .085, 16, 32, Math.PI), guardM); t.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; t.scale.set(1, .5, .7); t.position.x = s * .02; ST.add(t); guards.push(t);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.025, 10, 8), pm(0x2a8a2a)); const a = (i / 3 - .5) * 2.2; c.position.set(s * (Math.cos(a) * .2 * .5 + .02), Math.sin(a) * .2, .05); ST.add(c); } }
const pore = new THREE.Mesh(new THREE.CircleGeometry(.1, 24).scale(.25, 1.4, 1), new THREE.MeshBasicMaterial({ color: 0x0a1a0a })); pore.position.z = .01; ST.add(pore);
R.part('estoma', ST); ST.userData.dy = .35;
// cloroplasts a la vora
const CL = new THREE.Group(); W.add(CL); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .55 + (i % 3) * .1; const c = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10).scale(1.6, 1, .6), pm(0x2f9a2a, { clearcoat: .5 })); c.position.set(LX + Math.cos(a) * r, LY + Math.sin(a) * r, .03); CL.add(c); } R.part('cloro', CL); CL.userData.anchor = CL.children[0];
let open = .6;
function setOpen(k) { open = k; guards.forEach((g, i) => g.position.x = (i ? 1 : -1) * (.02 + k * .05)); pore.scale.x = .2 + k * 1.6; }
setOpen(.6);
// molècules que entren i surten de l'estoma
const MOLS = []; for (let i = 0; i < 8; i++) { const kind = i < 3 ? 'co2' : i < 6 ? 'o2' : 'h2o'; const m = molecule(kind, .32); m.userData = { kind, t: i / 8, i }; W.add(m); MOLS.push(m); }
// mostres arrossegables
const DRAG = {};
const wDrop = new THREE.Group(); { const d = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0x6ac8ff, transmission: .7, roughness: .02, clearcoat: 1, transparent: true })); d.scale.y = 1.2; wDrop.add(d); const t = new THREE.Mesh(new THREE.ConeGeometry(.085, .14, 20), d.material); t.position.y = .17; wDrop.add(t); }
wDrop.position.set(-2.4, -.4, .8); wDrop.userData.home = wDrop.position.clone(); wDrop.userData.grab = .4; wDrop.userData.dy = .4; W.add(wDrop); R.part('aigua', wDrop); wDrop.visible = false;
const cDrop = molecule('co2', 1.3); cDrop.position.set(2.9, .2, .8); cDrop.userData.home = cDrop.position.clone(); cDrop.userData.grab = .4; cDrop.userData.dy = .3; W.add(cDrop); R.part('co2', cDrop); cDrop.visible = false;
R.on((dt, t) => {
  const d = new THREE.Object3D(); const flow = water * light;
  for (let i = 0; i < 40; i++) { const u = (t * .12 * water + i / 40) % 1; d.position.copy(xil.getPointAt(u)); d.scale.setScalar(water > .05 ? 1 : 0); d.updateMatrix(); UP.setMatrixAt(i, d.matrix); const v = 1 - (t * .1 * flow + i / 40) % 1; d.position.copy(flo.getPointAt(v)); d.scale.setScalar(flow * co2 > .05 ? 1 : 0); d.updateMatrix(); DN.setMatrixAt(i, d.matrix); }
  UP.instanceMatrix.needsUpdate = true; DN.instanceMatrix.needsUpdate = true;
  const ps = light * co2 * water;
  MOLS.forEach(m => { m.userData.t = (m.userData.t + dt * .25) % 1; const u = m.userData.t; const inward = m.userData.kind === 'co2'; const z = inward ? .9 - u * .9 : u * .9; m.position.set(LX + Math.sin(u * 6 + m.userData.i) * .04 + (m.userData.i % 3 - 1) * .03, LY + (m.userData.kind === 'h2o' ? -.12 : m.userData.kind === 'o2' ? .12 : 0) + (m.userData.i % 2) * .04, z); m.visible = open > .2 && (inward ? co2 > .05 : (m.userData.kind === 'o2' ? ps > .05 : water > .05)); m.rotation.y += dt; });
  CL.children.forEach((c, i) => c.material.emissive = new THREE.Color(0x40ff40).multiplyScalar(ps * (.15 + .1 * Math.sin(t * 3 + i))));
});
R.onReset(() => { water = 1; co2 = 1; light = 1; setOpen(.6); wDrop.visible = false; cDrop.visible = false; wDrop.position.copy(wDrop.userData.home); cDrop.position.copy(cDrop.userData.home); });

const CAM_L = { t: V(LX, LY, 0), r: 1.6, dir: V(0, .1, 1) };
R.mira = [
  { t: "Com s'alimenta una planta? Fixa't en les boletes de colors que circulen per la tija.", d: "Les plantes fabriquen el seu aliment: són <b>autòtrofes</b>.", btn: 'Comencem' },
  { tap: 'arrel', t: "Tot comença a sota terra. Toca les arrels.", ok: `<b>Absorció.</b> ${INFO.arrel.d}` },
  { tap: 'xilema', r: 1.4, t: "Toca el tub per on pugen les boletes blaves.", ok: `<b>Xilema.</b> ${INFO.xilema.d}` },
  { tap: 'estoma', cam: CAM_L, zoom: false, t: "A la dreta, la fulla vista amb lupa. Toca l'estoma.", ok: `<b>Estoma.</b> ${INFO.estoma.d}` },
  { tap: 'cloro', cam: CAM_L, zoom: false, t: "Toca un dels grans verds.", ok: `<b>Cloroplasts.</b> ${INFO.cloro.d}` },
  { tap: 'floema', r: 1.4, t: "Toca el tub per on baixen les boletes taronges.", ok: `<b>Floema.</b> ${INFO.floema.d}` },
  { t: "Aigua + CO₂ + <b>llum</b> → glucosa + oxigen. És la <b>fotosíntesi</b>.", d: "I, com nosaltres, la planta també <b>respira</b> dia i nit: gasta glucosa i oxigen per obtenir energia.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: la planta s'ha quedat sense aigua ni CO₂. Arrossega la gota a les arrels i el CO₂ a l'estoma.", cam: { t: V(.3, .3, .3), r: 3.6, dir: V(0, .3, 1) }, enter: () => { water = 0; co2 = 0; wDrop.visible = true; cDrop.visible = true; },
    drag: { items: ['aigua', 'co2'], y: 0, lift: .2, r: .7, to: k => k === 'aigua' ? RT.userData.anchor : ST,
      wrong: (R, k) => k === 'aigua' && R.near(R.objs.aigua, ST, .8) ? "L'aigua entra per les arrels, no per la fulla." : k === 'co2' && R.near(R.objs.co2, RT.userData.anchor, .8) ? "El CO₂ és un gas de l'aire: entra per les fulles." : null,
      onDrop: async (R, k, ob) => { await tween(400, s => ob.scale.setScalar(1 - s)); ob.visible = false; ob.scale.setScalar(1); if (k === 'aigua') { water = 1; R.ok("Aigua a les arrels: la <b>saba bruta</b> puja pel xilema."); } else { co2 = 1; R.ok("CO₂ a l'estoma: ja pot fer la fotosíntesi."); } },
      ok: "<b>✓ Ara la planta té aigua, CO₂ i llum:</b> fa la fotosíntesi i la <b>saba elaborada</b> (taronja) baixa per repartir la glucosa." } },
  { t: "Repte 2: fa molta calor i l'aire és sec. Tanca els estomes i mira què passa.", cam: CAM_L, slider: { min: 0, max: 100, step: 1, val: 60, fmt: v => v > 70 ? 'molt oberts' : v > 30 ? 'oberts' : v > 5 ? 'gairebé tancats' : 'tancats', on: (R, v) => { setOpen(v / 100); co2 = Math.min(1, v / 50); }, goal: v => v <= 5, ok: "<b>Estomes tancats:</b> la planta perd menys aigua, però tampoc no hi entra CO₂ i fa <b>menys fotosíntesi</b>." } },
  { t: "Repte 3: el camí del carboni, des de l'aire fins a la fusta d'un arbre.", order: { items: ['Entra per l\'estoma', 'Fotosíntesi al cloroplast', 'Glucosa a la saba elaborada', 'Forma la fusta'] } },
  { t: "Repte 4: pensa-hi.", choice: [
    { q: "Si untem amb vaselina el revers de les fulles, què passarà?", o: ['Es taparan els estomes i gairebé no intercanviarà gasos', 'Farà més fotosíntesi', 'No passarà res'], a: 'Es taparan els estomes i gairebé no intercanviarà gasos', e: "La majoria d'estomes són al revers." },
    { q: "Un amic diu: «Les plantes fan oxigen, així que no respiren». Què li respons?", o: ['Sí que respiren, però de dia fan més oxigen del que gasten', 'Té raó', 'Només respiren de dia'], a: 'Sí que respiren, però de dia fan més oxigen del que gasten', e: "Respiren sempre; la fotosíntesi només amb llum." },
  ] },
];
R.quiz = [
  { q: "Quin gas allibera la planta a la fotosíntesi?", o: ['Oxigen', 'Diòxid de carboni', 'Nitrogen'], a: 0, e: "L'oxigen que respirem." },
  { q: "El prefix «foto-» de «fotosíntesi» vol dir...", o: ['llum', 'planta', 'aigua'], a: 0, e: "Síntesi amb llum." },
  { q: "D'on prové el midó que s'acumula a la patata?", o: ['De la glucosa que la planta fabrica a les fulles', 'De la terra', "De l'aigua de reg"], a: 0, e: "La saba elaborada la porta fins al tubercle." },
];
R.obs = { title: 'Nutrició', intro: 'Toca cada part.', list: ['arrel', 'xilema', 'floema', 'estoma', 'cloro'] };
R.start();
