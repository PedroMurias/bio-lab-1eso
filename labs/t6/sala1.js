import { room, V, THREE, canvasTex } from '../../lib/room.js?v=6';
import { grain, glowTex } from '../../lib/bio3d.js';
import { flowerPlant, roots, pm, flowerHead } from '../../lib/plants.js';
import { leafGeo, leafTex, organic } from '../../lib/bio3d.js';
import { retry, stars } from '../../lib/games.js';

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
/* ── TALLER: MUNTA UNA PLANTA A L'HERBARI ── */
const PX = 14;
const desk = mesh(null, new THREE.BoxGeometry(5.4, .12, 3.2), { color: 0x6a4a30, roughness: .55, bumpMap: grain, bumpScale: 1 }); desk.position.set(PX + .7, -.06, 0);
const sheet = mesh(null, new THREE.BoxGeometry(1.5, .01, 2.3), { map: canvasTex(256, 384, (g, w, h) => { g.fillStyle = '#f2ead4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,90,50,.25)'; g.lineWidth = 2; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = 'rgba(90,70,40,.6)'; g.font = 'italic 16px serif'; g.fillText('Herbari', 14, h - 16); g.fillStyle = 'rgba(140,100,60,.25)'; g.fillRect(0, h * .68, w, 3); }), color: 0xa8a090, roughness: .9 }); sheet.position.set(PX, .006, 0);
{ const L = new THREE.DirectionalLight(0xfff4e0, 1.3); L.position.set(PX + 1, 5, 3); L.target.position.set(PX, 0, 0); L.castShadow = true; L.shadow.camera.left = L.shadow.camera.bottom = -3; L.shadow.camera.right = L.shadow.camera.top = 3; W.add(L, L.target); }
const GZ = .45; // línia de terra a la fulla d'herbari
const gM = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .6, sheen: .4 });
const PK = {
  arrelF: () => { const g = new THREE.Group(); const m = gM(0xe0d0a8); for (let i = 0; i < 7; i++) { const a = (i - 3) * .22; const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(Math.sin(a) * .12, 0, .15), V(Math.sin(a) * .22, 0, .32 + (i % 2) * .05)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, .008, 5), m)); } return g; },
  arrelP: () => { const g = new THREE.Group(); const m = gM(0xd8b880); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(.02, 0, .35), V(-.02, 0, .75)]), 12, .022, 6), m)); for (let i = 0; i < 6; i++) { const z = .15 + i * .1, s = i % 2 ? 1 : -1; g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, z), V(s * .08, 0, z + .05), V(s * .14, 0, z + .08)]), 6, .006, 4), m)); } return g; },
  tijaP: () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.022, .03, 1.1, 10).rotateX(Math.PI / 2), gM(0x5a9a3a)); m.position.z = -.55; const g = new THREE.Group(); g.add(m); return g; },
  tijaC: () => { const m = new THREE.Mesh(organic(new THREE.CylinderGeometry(.13, .15, .95, 16, 6).rotateX(Math.PI / 2), .02, 3), new THREE.MeshPhysicalMaterial({ color: 0x4a8a4a, roughness: .5, flatShading: true, clearcoat: .3 })); m.position.z = -.48; m.scale.y = .55; const g = new THREE.Group(); g.add(m); return g; },
  fulla: () => { const g = new THREE.Group(); const l = new THREE.Mesh(leafGeo(.5, .22, .05), new THREE.MeshPhysicalMaterial({ map: leafTex, color: 0x8ac07a, roughness: .5, side: THREE.DoubleSide })); l.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); g.add(l); return g; },
  espina: () => { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: 0xe8e0c0, roughness: .4 }); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.01, .14, 5).rotateZ(-Math.PI / 2), m); c.position.set(.07, 0, (i - 2) * .05); c.rotation.y = (i - 2) * .25; g.add(c); } return g; },
  flor: () => { const f = flowerHead({ petal: 0xf06090, n: 6, s: .9 }); const g = new THREE.Group(); f.rotation.x = -Math.PI / 2; g.add(f); return g; },
  bolet: () => { const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .25, 10).rotateX(Math.PI / 2), gM(0xf0e8d8)); g.add(st); const cap = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2), gM(0xb06a3a)); cap.position.z = -.12; g.add(cap); return g; },
  ploma: () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CircleGeometry(.2, 20).scale(.35, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x8a6a4a, side: THREE.DoubleSide, sheen: 1 })); g.add(m); return g; },
};
const PN = { arrelF: 'Arrels fines', arrelP: 'Arrel llarga i profunda', tijaP: 'Tija prima', tijaC: 'Tija gruixuda i carnosa', fulla: 'Fulla gran', espina: 'Espines', flor: 'Flor', bolet: 'Bolet', ploma: 'Ploma' };
const PSLOT = { arrelF: 'arrel', arrelP: 'arrel', tijaP: 'tija', tijaC: 'tija', fulla: 'fulla', espina: 'fulla', flor: 'flor' };
// slots: [tipus, x, z, rotY]
const SLOTS0 = [['arrel', 0, GZ + .3, 0, GZ], ['tija', 0, GZ - .3, 0, GZ], ['fulla', .05, -.15, 0], ['fulla', -.05, -.15, Math.PI], ['fulla', .05, -.55, 0], ['flor', 0, -.88, 0]];
const PLV = [
  { t: "Repte 1 · Munta una <b>planta amb flor</b> a l'herbari: posa cada part al seu lloc. Compte, a la safata hi ha coses que <b>no</b> són d'una planta!", kit: ['flor', 'bolet', 'tijaP', 'fulla', 'arrelF', 'ploma', 'fulla', 'fulla'], need: null, env: 'test' },
  { t: "Repte 2 · Ara munta una planta que pugui viure al <b>desert</b>: molt sol i gairebé gens d'aigua. Tria bé les peces.", kit: ['arrelF', 'arrelP', 'tijaP', 'tijaC', 'fulla', 'espina', 'fulla', 'espina', 'espina', 'flor'], need: { arrel: 'arrelP', tija: 'tijaC', fulla: 'espina' }, env: 'desert' },
];
const WHYP = { arrelP: "l'arrel llarga arriba a l'aigua profunda", arrelF: "les arrels fines i curtes no arriben a l'aigua del fons", tijaC: 'la tija carnosa guarda aigua', tijaP: 'la tija prima no guarda aigua', espina: 'les espines no perden aigua per transpiració (i la defensen)', fulla: 'les fulles grans perden molta aigua per transpiració' };
const H = { kit: [], slots: [], err: 0, lv: null, grown: null, done: false };
const ringM = new THREE.MeshBasicMaterial({ color: 0xe09a20, transparent: true, opacity: .95 });
function hClear() { H.kit.forEach(p => W.remove(p)); H.slots.forEach(s => W.remove(s.ring)); if (H.grown) W.remove(H.grown); if (H.pot) { W.remove(H.pot); H.pot = null; } H.kit = []; H.slots = []; H.grown = null; H.done = false; }
function hBuild(i) { hClear(); H.lv = PLV[i]; H.err = 0;
  SLOTS0.forEach(([k, x, z, ry, zs], j) => { if (i === 1 && j === 4) return; const r = new THREE.Mesh(new THREE.TorusGeometry(.12, .016, 6, 30).rotateX(Math.PI / 2), ringM); r.position.set(PX + x * 3, .02, z); W.add(r); H.slots.push({ k, x, z, ry, zs: zs ?? z, ring: r, piece: null }); });
  H.lv.kit.forEach((k, j) => { const p = PK[k](); p.userData.kind = k; p.userData.grab = .3; p.position.set(PX + 1.25 + (j % 2) * .6, .04, -1.1 + Math.floor(j / 2) * .5); p.userData.tray = p.position.clone(); p.userData.home = p.position.clone(); p.traverse(m => { if (m.isMesh) m.castShadow = true; }); W.add(p); H.kit.push(p); }); }
async function hDrop(p) { const k = p.userData.kind, pos = p.position; const sl = H.slots.find(s => !s.piece && Math.hypot(pos.x - (PX + s.x * 3), pos.z - s.z) < .25) || H.slots.find(s => Math.hypot(pos.x - (PX + s.x * 3), pos.z - s.z) < .25);
  H.slots.forEach(s => { if (s.piece === p) { s.piece = null; s.ring.visible = true; } });
  if (!sl) { await R.moveTo(p, p.userData.tray, 300); p.rotation.set(0, 0, 0); return hRefresh(); }
  if (!PSLOT[k]) { H.err++; R.no(`<b>${PN[k]}</b>: no és part d'una planta! ${k === 'bolet' ? 'Els bolets són fongs.' : 'Les plomes són dels ocells.'}`); await R.moveTo(p, p.userData.tray, 300); return hRefresh(); }
  if (sl.piece) { R.say('Aquest lloc ja està ocupat.'); await R.moveTo(p, p.userData.tray, 300); return hRefresh(); }
  if (PSLOT[k] !== sl.k) { H.err++; R.no({ arrel: "Aquí va l'<b>arrel</b>, sota la línia de terra.", tija: "Aquí comença la <b>tija</b>, que surt de terra i aguanta la planta.", fulla: "Aquí va una <b>fulla</b>, que surt de la tija.", flor: "A dalt de tot va la <b>flor</b>." }[sl.k]); await R.moveTo(p, p.userData.tray, 300); return hRefresh(); }
  sl.piece = p; sl.ring.visible = false; p.position.set(PX + sl.x, .03, sl.zs); p.rotation.set(0, sl.ry, 0); R.ok(`${PN[k]} al seu lloc.`); hRefresh(); }
let H_STEP = null;
function hRefresh() { const chips = document.getElementById('chips'); const ready = H.slots.every(s => s.piece); chips.innerHTML = ready && !H.done ? '<button class="ch" id="plant" style="border-color:var(--am)">🌱 Planta-la i rega-la</button>' : ''; if (ready && !H.done) document.getElementById('plant').onclick = hTest; }
async function hTest() { const L = H.lv; const bad = L.need ? Object.entries(L.need).filter(([sk, v]) => H.slots.some(s => s.k === sk && s.piece.userData.kind !== v)) : [];
  H.done = true; document.getElementById('chips').innerHTML = ''; R.undrag();
  const g = new THREE.Group(); g.position.set(PX, 0, GZ); W.add(g); H.grown = g; H.slots.forEach(s => g.attach(s.piece));
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.3, .23, .55, 32), new THREE.MeshPhysicalMaterial({ color: L.env === 'desert' ? 0xd8b070 : 0xc8663a, roughness: .7 })); pot.position.set(PX, .275, GZ); pot.scale.setScalar(.01); W.add(pot); H.pot = pot;
  const soilTop = new THREE.Mesh(new THREE.CircleGeometry(.29, 32).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: L.env === 'desert' ? 0xd8c090 : 0x4a3020, roughness: 1 })); soilTop.position.y = .27; pot.add(soilTop);
  await tween(500, k => pot.scale.setScalar(Math.max(.01, k)));
  await tween(1300, k => { g.rotation.x = Math.PI / 2 * k; g.position.y = .55 * k; });
  if (L.env === 'desert') { scene.environmentIntensity = 1.2; }
  const leaves = H.slots.filter(s => s.k === 'fulla').map(s => s.piece);
  if (bad.length) { await tween(1500, k => { leaves.forEach(l => l.rotation.z = k * .9 * (l.position.x > 0 ? 1 : -1)); g.traverse(m => { if (m.isMesh && m.material?.color) { if (!m.userData.mc) { m.material = m.material.clone(); m.userData.mc = 1; } m.material.color.lerp(new THREE.Color(0x8a7a3a), .03); } }); });
    H.err++; R.no(`<b>La planta s'asseca...</b><br>` + bad.map(([sk]) => { const sl = H.slots.find(s => s.k === sk); return `✗ ${WHYP[sl.piece.userData.kind]}.`; }).join('<br>'));
    document.getElementById('chips').innerHTML = '<button class="ch" id="again">↻ Torna a muntar-la</button>'; document.getElementById('again').onclick = () => R.runStep(R.fes.indexOf(H_STEP)); return; }
  const fl = H.slots.find(s => s.k === 'flor').piece; await tween(900, k => fl.scale.setScalar(1 + Math.sin(k * Math.PI) * .3));
  const st = H.err === 0 ? 3 : H.err <= 2 ? 2 : 1; retry(R, H_STEP);
  H_STEP.st.finish(`${stars(st)}<br>` + (L.need ? "<b style=\"color:var(--gr)\">Sobreviu al desert!</b> Com un <b>cactus</b>: " + Object.values(L.need).map(k => WHYP[k]).join('; ') + '.' : "<b style=\"color:var(--gr)\">La planta creix!</b> <b>Arrel</b> sota terra (aigua i sals), <b>tija</b> que l'aguanta i porta la saba, <b>fulles</b> que fan la fotosíntesi i <b>flor</b> per reproduir-se."), 'Següent →'); }
function plantStep(i) { const step = { t: PLV[i].t, cam: { t: V(PX + .45, -.1, .75), r: 3.1, dir: V(0, 1.6, .55) },
  enter: () => hBuild(i), leave: () => { hClear(); R.undrag(); scene.environmentIntensity = 1; },
  custom: (R, St) => { step.st = St; H_STEP = step; hBuild(i); R.draggable({ y: .03, lift: .15, items: () => H.kit, start: p => R.label(PN[p.userData.kind], p), drop: async p => { R.unlabel(); await hDrop(p); return true; } }); R.say("Arrossega les peces de la safata fins als anells grocs."); hRefresh(); } };
  return step; }
R.H = H; R.hDrop = hDrop;
R.onReset(() => { hClear(); });
R.fes = [ plantStep(0), plantStep(1),
  { t: "Repte 3: les plantes també reaccionen. Mou la llum cap a un costat i espera.", enter: () => { lamp.visible = true; setLight(0); }, slider: { min: -80, max: 80, step: 1, val: 0, fmt: v => v === 0 ? 'a dalt' : v < 0 ? `${-v}° esquerra` : `${v}° dreta`, on: (R, v) => setLight(v), goal: () => Math.abs(bend) > .2, ok: "<b>La tija es corba cap a la llum!</b> És el <b>fototropisme positiu</b>: un moviment de creixement en resposta a la llum." } },
  { t: "Últim repte: relació de les plantes.", choice: [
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
