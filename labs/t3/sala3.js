import { room, V, THREE } from '../../lib/room.js?v=11';
import { grain, glowTex, leafTex } from '../../lib/bio3d.js';
import { sun } from '../../lib/space.js';
import { retry, stars } from '../../lib/games.js';

const INFO = {
  sol: { n: 'El Sol', d: "L'<b>energia</b> que mou tot el cicle de l'aigua: escalfa l'aigua i la fa evaporar.", col: '#ffc040', r: 3 },
  mar: { n: 'Evaporació', g: 'Mar', d: "La calor del Sol converteix l'aigua líquida en <b>vapor</b>, que puja. La sal es queda al mar: el vapor és d'aigua <b>dolça</b>.", col: '#3a8ad0', r: 3 },
  arbres: { n: 'Transpiració', g: 'Plantes', d: "Les plantes absorbeixen aigua per les <b>arrels</b> i en deixen anar vapor per les <b>fulles</b>.", col: '#4aa83a', r: 2.6 },
  nuvol: { n: 'Condensació', g: 'Núvol', d: "Quan el vapor puja i troba aire més fred, es <b>condensa</b> en gotetes minúscules: es forma un núvol.", col: '#ffffff', r: 3 },
  pluja: { n: 'Precipitació', g: 'Pluja i neu', d: "Quan les gotetes s'ajunten i pesen massa, cauen: <b>pluja</b>, neu o calamarsa.", col: '#8ad0ff', r: 3 },
  riu: { n: 'Escolament', g: 'Rius', d: "L'aigua que cau corre per la superfície i, per la <b>gravetat</b>, baixa pels rius fins al mar.", col: '#5ab8ff', r: 3 },
  aquifer: { n: 'Infiltració', g: 'Aigües subterrànies', d: "Part de l'aigua s'<b>infiltra</b> dins del sòl i omple els forats de les roques: és un <b>aqüífer</b>. D'aquí surten fonts i pous.", col: '#2a6ab0', r: 3 },
};
const R = room({
  unit: 't3', sala: 'sala3', unitName: "L'atmosfera i la hidrosfera", title: "El cicle de l'aigua",
  how: ["Segueix una gota d'aigua: mar, núvol, pluja i riu.", 'Escalfa el Sol fins que plogui i ordena el cicle.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: el cicle en marxa.'],
  bg: 0x0a1820, info: INFO, view: { t: V(0, .6, 0), r: 5, dir: V(.1, .45, 1), pz: 1.5 },
});
const { W, scene, tween } = R;
scene.fog = new THREE.Fog(0x0a1820, 16, 34);
scene.background = new THREE.Color(0x4a7aa0);
R.hemi.intensity = .9;
const BW = 8, BD = 3.6, BASE = -1.6;
const g2 = (x, z, cx, cz, s) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
const H = (x, z) => { let h = .2 + 1.9 * g2(x, z, -2.8, -.4, .9) + .6 * g2(x, z, -1.6, .5, .7); const sea = 1 / (1 + Math.exp(-(x - 1.6) * 4)); h = h * (1 - sea) - .4 * sea; h -= .12 * Math.exp(-((z - (.7 - (x + 2) * .08)) ** 2) / .01) * (x > -2.2 && x < 1.6 ? 1 : 0); return h; };
const top = new THREE.PlaneGeometry(BW, BD, 160, 72); top.rotateX(-Math.PI / 2);
{ const p = top.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = H(x, z); p.setY(i, h); c.set(h > 1.5 ? [.95, .96, .98] : h > .9 ? [.5, .48, .45] : h < -.25 ? [.8, .72, .52] : [.3, .5, .22], i * 3); } top.setAttribute('color', new THREE.BufferAttribute(c, 3)); top.computeVertexNormals(); }
const land = new THREE.Mesh(top, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .9, bumpMap: grain, bumpScale: 2 })); land.receiveShadow = land.castShadow = true; W.add(land);
// cara frontal amb aqüífer
const fcv = document.createElement('canvas'); fcv.width = 1024; fcv.height = 400; const fg = fcv.getContext('2d'); const yMax = 2.2, toPx = (x, y) => [(x + BW / 2) / BW * 1024, (yMax - y) / (yMax - BASE) * 400];
fg.fillStyle = '#7a5a3a'; fg.fillRect(0, 0, 1024, 400); for (let i = 0; i < 3000; i++) { fg.fillStyle = `rgba(${50 + Math.random() * 60},${35 + Math.random() * 40},${20 + Math.random() * 20},.4)`; fg.fillRect(Math.random() * 1024, Math.random() * 400, 3, 3); }
fg.fillStyle = '#5a6a80'; fg.fillRect(0, toPx(0, -.6)[1], 1024, toPx(0, -1.0)[1] - toPx(0, -.6)[1]); for (let i = 0; i < 900; i++) { const [x0, y0] = [Math.random() * 1024, toPx(0, -.6)[1] + Math.random() * (toPx(0, -1)[1] - toPx(0, -.6)[1])]; fg.fillStyle = Math.random() < .5 ? '#9a8a78' : '#3a7ad0'; fg.beginPath(); fg.arc(x0, y0, 2 + Math.random() * 4, 0, 7); fg.fill(); }
fg.fillStyle = '#4a3a2a'; fg.fillRect(0, toPx(0, -1.0)[1], 1024, 400);
const ftex = new THREE.CanvasTexture(fcv); ftex.colorSpace = THREE.SRGBColorSpace;
const sh = new THREE.Shape(); sh.moveTo(-BW / 2, BASE); sh.lineTo(BW / 2, BASE); for (let x = BW / 2; x >= -BW / 2 - 1e-6; x -= BW / 160) sh.lineTo(x, H(x, BD / 2)); sh.closePath();
const fgeo = new THREE.ShapeGeometry(sh); { const p = fgeo.attributes.position, uv = fgeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + BW / 2) / BW, (p.getY(i) - BASE) / (yMax - BASE)); }
const front = new THREE.Mesh(fgeo, new THREE.MeshPhysicalMaterial({ map: ftex, roughness: .9 })); front.position.z = BD / 2; W.add(front);
const sea = new THREE.Mesh(new THREE.BoxGeometry(BW / 2 - 1.3, .42, BD), new THREE.MeshPhysicalMaterial({ color: 0x1a6aa0, transmission: .3, roughness: .05, transparent: true, opacity: .8, clearcoat: 1 })); sea.position.set(1.3 + (BW / 2 - 1.3) / 2 + .02, -.4 + .21 + .01, 0); W.add(sea);
// arbres
const TR = new THREE.Group(); W.add(TR);
for (let i = 0; i < 12; i++) { const x = -1.6 + Math.random() * 2.6, z = -1.2 + Math.random() * 1.4; const t = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .25, 6), new THREE.MeshStandardMaterial({ color: 0x5a3a20 })); tr.position.y = .12; t.add(tr); const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 1), new THREE.MeshStandardMaterial({ color: 0x2f7a2a, roughness: .9, flatShading: true })); cr.position.y = .35; cr.scale.y = 1.3; t.add(cr); t.position.set(x, H(x, z), z); t.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.part = 'arbres'; } }); TR.add(t); }
const trA = new THREE.Object3D(); trA.position.set(-.3, .8, -.5); W.add(trA); R.objs.arbres = trA;
// Sol
const S = sun(.45); S.position.set(3.2, 3.4, -1.5); S.userData.light.intensity = 10; W.add(S); R.part('sol', S);
// núvol
const cloud = new THREE.Group(); W.add(cloud); const cM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .95 });
const puffs = []; for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.22 + Math.random() * .15, 14, 10), cM); p.position.set((Math.random() - .5) * 1.2, Math.random() * .25, (Math.random() - .5) * .6); p.userData.part = 'nuvol'; cloud.add(p); puffs.push(p); }
cloud.position.set(-1.2, 2.5, -.2); R.objs.nuvol = cloud; cloud.userData.dy = .5;
// partícules
const VAP = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 }), 80); W.add(VAP);
const RAIN = new THREE.InstancedMesh(new THREE.CylinderGeometry(.006, .006, .12, 4), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: .8 }), 160); W.add(RAIN);
const RIV = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0x8ad0ff }), 70); W.add(RIV);
const INF = new THREE.InstancedMesh(new THREE.SphereGeometry(.025, 6, 4), new THREE.MeshBasicMaterial({ color: 0x5aa8ff }), 30); W.add(INF);
const anc = (k, x, y, z) => { const a = new THREE.Object3D(); a.position.set(x, y, z); W.add(a); R.objs[k] = a; return a; };
anc('mar', 2.6, 0, .5); anc('pluja', -2.2, 1.8, 0); anc('riu', 0, .25, .7); anc('aquifer', -1, -.8, BD / 2 + .02);
const pick = p => { let best = null, bd = 9; for (const k of ['mar', 'riu', 'aquifer', 'arbres', 'pluja']) { const d = R.wpos(R.objs[k]).distanceTo(p); if (d < bd) { bd = d; best = k; } } return best; };
R.resolvePart = h => (h.object === land || h.object === front || h.object === sea) ? pick(h.point) : h.object.userData.part;
let heat = .5, cloudSize = .6, raining = 0;
const riverPt = u => { const x = -2.2 + u * 3.9, z = .7 - (x + 2) * .08; return V(x, H(x, z) + .03, z); };
function setCloud(s) { cloudSize = s; cloud.scale.setScalar(.5 + s * .7); cM.color.setScalar(1 - Math.max(0, s - .7) * 1.2); }
R.on((dt, t) => {
  const d = new THREE.Object3D();
  for (let i = 0; i < 80; i++) { const ph = (t * (.1 + heat * .25) + i / 80) % 1; const fromSea = i < 60; const x0 = fromSea ? 1.8 + (i * 37 % 100) / 100 * 2 : -1.4 + (i % 7) * .35, z0 = -1 + (i * 53 % 100) / 100 * 2, y0 = fromSea ? -.15 : .7; d.position.set(x0 + (cloud.position.x - x0) * Math.max(0, ph - .4) / .6 * 1, y0 + ph * (cloud.position.y - y0), z0 * (1 - ph * .5)); d.scale.setScalar((fromSea ? heat * 1.2 + .2 : .8) * Math.sin(ph * Math.PI)); d.updateMatrix(); VAP.setMatrixAt(i, d.matrix); } VAP.instanceMatrix.needsUpdate = true;
  setCloud(Math.min(1.2, Math.max(.4, cloudSize + (heat - .55) * dt * .3)));
  raining = cloudSize > .85 ? Math.min(1, raining + dt) : Math.max(0, raining - dt);
  RAIN.visible = raining > .05; if (RAIN.visible) { for (let i = 0; i < 160; i++) { const ph = (t * 1.4 + i / 160 * 3) % 1; d.position.set(cloud.position.x + ((i * 37) % 100 / 100 - .5) * 1.4, cloud.position.y - .1 - ph * 2.2, cloud.position.z + ((i * 59) % 100 / 100 - .5) * .8); d.scale.setScalar(raining); d.updateMatrix(); RAIN.setMatrixAt(i, d.matrix); } RAIN.instanceMatrix.needsUpdate = true; }
  for (let i = 0; i < 70; i++) { const u = (t * .07 * (.4 + raining) + i / 70) % 1; d.position.copy(riverPt(u)).add(V(0, 0, Math.sin(i * 7) * .04)); d.scale.setScalar(1); d.updateMatrix(); RIV.setMatrixAt(i, d.matrix); } RIV.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 30; i++) { const ph = (t * .12 + i / 30) % 1; d.position.set(-2.4 + (i % 10) * .3, H(-2.4 + (i % 10) * .3, BD / 2) - ph * (.6 + (i % 3) * .1), BD / 2 + .03); d.scale.setScalar(Math.sin(ph * Math.PI)); d.updateMatrix(); INF.setMatrixAt(i, d.matrix); } INF.instanceMatrix.needsUpdate = true;
  puffs.forEach((p, i) => p.position.y = (i % 3) * .08 + Math.sin(t * .5 + i) * .03);
  S.userData.body.material.color.setScalar(.6 + heat * .4);
});
R.onReset(() => { heat = .5; setCloud(.6); });
R.mira = [
  { t: "L'aigua de la Terra no s'acaba ni es crea: <b>circula</b> sense parar.", d: "És el <b>cicle de l'aigua</b>, i el motor és el Sol.", btn: 'Comencem' },
  { tap: 'mar', zoom: false, t: "Toca el mar, d'on surten els filets de vapor.", ok: `<b>Evaporació.</b> ${INFO.mar.d}` },
  { tap: 'arbres', zoom: false, t: "Els boscos també en fan. Toca els arbres.", ok: `<b>Transpiració.</b> ${INFO.arbres.d}` },
  { tap: 'nuvol', zoom: false, t: "Toca el núvol.", ok: `<b>Condensació.</b> ${INFO.nuvol.d}` },
  { tap: 'pluja', zoom: false, enter: () => { setCloud(1.0); }, t: "Toca on plou, sobre la muntanya.", ok: `<b>Precipitació.</b> ${INFO.pluja.d}` },
  { tap: 'riu', zoom: false, t: "Toca el riu.", ok: `<b>Escolament.</b> ${INFO.riu.d}` },
  { tap: 'aquifer', zoom: false, t: "Toca la capa blava de sota terra.", ok: `<b>Infiltració.</b> ${INFO.aquifer.d}` },
  { t: "Evaporació → condensació → precipitació → escolament i infiltració → i tornem a començar.", btn: 'Anem als reptes →' },
];
/* ── JOC: PILOTA UNA GOTA D'AIGUA ── */
const DROP = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0x5ab8ff, transmission: .5, roughness: .05, clearcoat: 1, transparent: true, opacity: .95 })); b.scale.y = 1.15; DROP.add(b); const tip = new THREE.Mesh(new THREE.ConeGeometry(.09, .14, 20), b.material); tip.position.y = .17; DROP.add(tip);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.025, 10, 8), new THREE.MeshBasicMaterial({ color: 0x0a1a2a })); e.position.set(sx * .045, .02, .12); DROP.add(e); } DROP.userData.body = b; } DROP.scale.setScalar(2.2); DROP.visible = false; W.add(DROP);
const VAPC = new THREE.Group(); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); m.position.set(Math.cos(i) * .1, Math.sin(i * 1.7) * .1, Math.sin(i) * .1); VAPC.add(m); } VAPC.scale.setScalar(2.2); VAPC.visible = false; W.add(VAPC);
const GW = { st: 'mar', flags: {}, steps: 0, busy: false, mi: 0 };
const GMI = [
  { t: "Missió 1 · Ets una gota del mar. Fes el viatge i <b>torna al mar baixant pel riu</b>.", need: 'riu', ok: "Evaporació → condensació → precipitació → <b>escolament</b> pel riu fins al mar." },
  { t: "Missió 2 · Torna al mar passant per <b>l'aigua de sota terra</b> (aqüífer).", need: 'aquifer', ok: "Per <b>infiltració</b> l'aigua baixa a l'aqüífer i hi pot estar <b>anys</b> abans d'arribar al mar o a una font." },
  { t: "Missió 3 · Fes el viatge passant per <b>dins d'un arbre</b>.", need: 'arbre', ok: "Les arrels absorbeixen l'aigua, puja per la tija i surt per les fulles: és la <b>transpiració</b>." },
];
let GW_STEP = null;
const SEA = V(2.4, -.1, .5), CLOUDY = 2.5;
function dropAt(p) { DROP.position.copy(p); }
async function travel(pts, ms, obj = DROP) { const c = new THREE.CatmullRomCurve3(pts); await tween(ms, k => obj.position.copy(c.getPointAt(k))); }
function gwReset() { Object.assign(GW, { st: 'mar', flags: {}, steps: 0, busy: false }); DROP.visible = true; VAPC.visible = false; dropAt(SEA); heat = .5; setCloud(.6); cloud.position.x = -1.2; }
function where() { const x = cloud.position.x; return x < -2 ? 'muntanya' : x < 1.2 ? 'bosc' : 'mar'; }
function gwDraw() { const chips = document.getElementById('chips'); const A = {
    mar: [['evap', '☀ Escalfa\'t i evapora\'t']], vapor: [['puja', '⬆ Puja amb l\'aire calent']], nuvol: [['ve', '◀ Vent'], ['vd', 'Vent ▶'], ['plou', '🌧 Uneix-te i cau']],
    terra: [['riu', '〰 Escola pel riu'], ['inf', '⬇ Infiltra\'t a terra'], ['arrel', '🌳 Entra a una arrel']], aquifer: [['font', '➡ Avança sota terra fins al mar']], fulla: [['transp', '💨 Surt per un estoma']] }[GW.st] || [];
  chips.innerHTML = A.map(([k, n]) => `<button class="ch" data-a="${k}">${n}</button>`).join(''); chips.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act(b.dataset.a)); }
async function act(a) { if (GW.busy) return; GW.busy = true; GW.steps++; document.getElementById('chips').innerHTML = ''; const M = GMI[GW.mi];
  if (a === 'evap') { heat = .9; R.say("☀ La calor del Sol et converteix en <b>vapor</b>: ara ets invisible i lleugera. (<b>Evaporació</b>)"); DROP.visible = false; VAPC.visible = true; VAPC.position.copy(DROP.position); GW.st = 'vapor'; }
  else if (a === 'puja') { await travel([VAPC.position.clone(), V(VAPC.position.x - .3, 1.4, 0), V(cloud.position.x + .3, CLOUDY, -.2)], 1600, VAPC); R.say("Allà dalt fa fred: el vapor es refreda i es torna gotetes minúscules. Formes part d'un <b>núvol</b>! (<b>Condensació</b>) El vent et pot moure."); GW.st = 'nuvol'; heat = .5; }
  else if (a === 've' || a === 'vd') { const x1 = Math.max(-2.8, Math.min(2.4, cloud.position.x + (a === 've' ? -1 : 1))); const x0 = cloud.position.x; await tween(600, k => { cloud.position.x = x0 + (x1 - x0) * k; VAPC.position.x = cloud.position.x + .3; }); GW.steps--; R.say(`El núvol és sobre ${{ muntanya: 'la <b>muntanya</b>', bosc: 'el <b>bosc</b>', mar: 'el <b>mar</b>' }[where()]}.`); }
  else if (a === 'plou') { setCloud(1); VAPC.visible = false; DROP.visible = true; const x = cloud.position.x, z = .3; const gy = where() === 'mar' ? -.1 : H(x, z) + .1; dropAt(V(x, CLOUDY - .2, z)); await travel([DROP.position.clone(), V(x, gy, z)], 900); setCloud(.6);
    if (where() === 'mar') { R.say("🌧 Has caigut directament al <b>mar</b>! (<b>Precipitació</b>)"); return arrive(); } R.say(`🌧 Has caigut ${where() === 'muntanya' ? 'a la muntanya' : 'al bosc'}. (<b>Precipitació</b>) I ara?`); GW.st = 'terra'; }
  else if (a === 'riu') { GW.flags.riu = true; const pts = []; for (let u = 0; u <= 1; u += .1) pts.push(riverPt(u)); pts.unshift(DROP.position.clone()); pts.push(SEA.clone()); await travel(pts, 2400); R.say("〰 Has baixat pel <b>riu</b> fins al mar. (<b>Escolament</b>)"); return arrive(); }
  else if (a === 'inf') { GW.flags.aquifer = true; const p = DROP.position.clone(); await travel([p, V(p.x, -.4, BD / 2 + .05), V(p.x + .1, -.8, BD / 2 + .05)], 1500); R.say("⬇ T'has filtrat entre les roques fins a l'<b>aqüífer</b>. (<b>Infiltració</b>) Aquí l'aigua es mou molt a poc a poc."); GW.st = 'aquifer'; }
  else if (a === 'font') { const p = DROP.position.clone(); R.say("Passen <b>molts anys</b>..."); await travel([p, V(.5, -.8, BD / 2 + .05), V(1.8, -.5, BD / 2 + .05), SEA.clone()], 2600); R.say("Has arribat al mar per sota terra."); return arrive(); }
  else if (a === 'arrel') { GW.flags.arbre = true; const t = R.wpos(trA); const p = DROP.position.clone(); await travel([p, V(t.x, H(t.x, t.z) - .1, t.z), V(t.x, H(t.x, t.z) + .3, t.z)], 1600); R.say("🌳 Les <b>arrels</b> t'han absorbit i has pujat per la tija fins a una fulla."); GW.st = 'fulla'; }
  else if (a === 'transp') { R.say("💨 Has sortit per un estoma convertida en vapor. (<b>Transpiració</b>) Torna a pujar!"); DROP.visible = false; VAPC.visible = true; VAPC.position.copy(DROP.position); GW.st = 'vapor'; }
  GW.busy = false; gwDraw(); }
function arrive() { GW.busy = false; const M = GMI[GW.mi]; if (GW.flags[M.need]) { const st = GW.steps <= ({ riu: 6, aquifer: 7, arbre: 9 }[M.need]) ? 3 : 2; retry(R, GW_STEP); GW_STEP.st.finish(`${stars(st)} · ${GW.steps} passos<br><b style="color:var(--gr)">Viatge complet!</b> ${M.ok}`, GW.mi < 2 ? 'Missió següent →' : 'Següent →'); return; }
  GW.st = 'mar'; R.say(`Has tornat al mar... però la missió era: ${M.t.replace(/^Missió \d · /, '')} Torna-hi!`); gwDraw(); }
function dropStep(mi) { const step = { t: GMI[mi].t, cam: { t: V(0, -.3, 0), r: 5, dir: V(.1, .45, 1) },
  enter: () => { GW.mi = mi; gwReset(); }, leave: () => { DROP.visible = false; VAPC.visible = false; },
  custom: (R, St) => { step.st = St; GW_STEP = step; GW.mi = mi; gwReset(); R.say("Tria què fas a cada moment."); gwDraw(); } };
  return step; }
R.GW = GW; R.act = act;
R.onReset(() => { DROP.visible = false; VAPC.visible = false; });
R.fes = [ dropStep(0), dropStep(1), dropStep(2),
  { t: "El núvol és massa petit per ploure. Escalfa el Sol per fer més evaporació.", enter: () => { heat = .3; setCloud(.5); raining = 0; }, slider: { min: 0, max: 100, step: 1, val: 30, fmt: v => `Sol ${v}%`, on: (R, v) => { heat = v / 100; }, goal: () => raining > .5, ok: "<b>✓ Plou!</b> Més calor → més evaporació → núvols més grans → precipitació." } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Quina és la font d'energia que mou el cicle de l'aigua?", o: ['El Sol', 'El vent', 'La Lluna'], a: 'El Sol', e: "Sense la calor del Sol, no hi hauria evaporació." },
    { q: "Si analitzes l'aigua de pluja que s'ha evaporat del mar, com serà?", o: ['Dolça, perquè la sal no s\'evapora', 'Salada', 'Mig salada'], a: 'Dolça, perquè la sal no s\'evapora', e: "Per això la pluja és d'aigua dolça." },
    { q: "Què fa que l'aigua dels rius baixi cap al mar?", o: ['La gravetat', 'El Sol', 'El vent'], a: 'La gravetat', e: "L'aigua sempre baixa cap als llocs més baixos." },
  ] },
];
R.quiz = [
  { q: "Què és la «precipitació»?", o: ["L'aigua que cau dels núvols en forma de pluja, neu o calamarsa", "L'aigua que s'evapora", "L'aigua que corre pels rius"], a: 0, e: "Pluja, neu o calamarsa." },
  { q: "Què és la «infiltració»?", o: ["L'entrada de l'aigua de pluja dins del sòl", "La formació de núvols", 'L\'evaporació del mar'], a: 0, e: "Així es recarreguen els aqüífers." },
  { q: "Les plantes aporten vapor d'aigua a l'atmosfera per les fulles. Com es diu?", o: ['Transpiració', 'Condensació', 'Escolament'], a: 0, e: "Transpiració." },
];
R.obs = { title: "El cicle de l'aigua", intro: 'Toca un lloc o una fase.', list: ['sol', 'mar', 'arbres', 'nuvol', 'pluja', 'riu', 'aquifer'] };
R.start();
