import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { snail, mussel, octopus, fish, crab } from '../../lib/animals.js';
import { rock as rockG } from '../../lib/geo.js';
import { realify } from '../../lib/real.js';
const rl = (g, k) => { g.userData.realP = realify(g, k); return g; };
import { organic } from '../../lib/bio3d.js';
import { hud, retry, stars } from '../../lib/games.js';

const INFO = {
  cargol: { n: 'Cargol', g: 'Gasteròpode («peu al ventre»)', d: "Es desplaça arrossegant un gran <b>peu</b> musculós per sota. Té una closca en espiral i dos parells de tentacles (els ulls a la punta dels llargs).", col: '#b8a080', r: 1.3 },
  peu: { n: 'Peu', d: "Múscul que serveix per <b>desplaçar-se</b>. Al cargol fa tota la part de baix.", col: '#b8a080', r: 1 },
  closca: { n: 'Closca i mantell', d: "El <b>mantell</b> és una pell que cobreix la <b>massa visceral</b> (els òrgans) i fabrica la <b>closca</b>.", col: '#a8703a', r: 1 },
  musclo: { n: 'Musclo', g: 'Bivalve', d: "Dues closques (valves) unides per una frontissa. Viu enganxat a les roques i <b>filtra</b> l'aigua per menjar.", col: '#1a1a2a', r: 1.3 },
  pop: { n: 'Pop', g: 'Cefalòpode («peus al cap»)', d: "El peu s'ha convertit en <b>vuit braços</b> amb ventoses que surten del cap. No té closca. Quan s'espanta llança <b>tinta</b> i s'escapa propulsant-se amb aigua.", col: '#c0504a', r: 1.8 },
  sCar: { n: 'Cargol', col: '#b8a080' }, sMus: { n: 'Musclo', col: '#2a2a3a' }, sPop: { n: 'Pop', col: '#c0504a' }, sBav: { n: 'Llimac', col: '#a88a5a' }, sCal: { n: 'Calamar', col: '#e8c8b0' }, sClo: { n: 'Cloïssa', col: '#d8c8a8' },
};
const R = room({
  unit: 't7', sala: 'sala2', unitName: 'Els animals invertebrats', title: 'Els mol·luscs',
  how: ['Cargol, musclo i pop: el mateix pla de cos, tres versions.', 'Classifica mol·luscs i fes fugir el pop.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: l\'aquari dels mol·luscs.'],
  bg: 0x07131a, info: INFO, view: { t: V(0, .4, 0), r: 3.0, dir: V(0, .5, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x07131a, 12, 26);
const sand = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b8a078'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8000; i++) { g.fillStyle = `rgba(${110 + Math.random() * 80},${90 + Math.random() * 60},${60 + Math.random() * 40},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const floor = mesh(null, new THREE.BoxGeometry(6.5, .2, 4), { map: sand, roughness: 1, bumpMap: sand, bumpScale: 2 }); floor.position.y = -.1;
const rock = rockG('calcaria', { s: .6, seed: 5 }); rock.position.set(.2, -.05, -1); rock.scale.set(1.5, .55, 1.1); W.add(rock);
const SN = rl(snail({ s: 1.8 }), 'cargol'); SN.position.set(-1.8, 0, .2); W.add(SN); R.part('cargol', SN); SN.userData.dy = 1.0;
R.part('peu', SN.userData.parts.peu); R.part('closca', SN.userData.parts.closca); SN.userData.parts.peu.userData.anchor = SN.userData.parts.peu.children[0]; SN.userData.parts.peu.userData.dy = .1; SN.userData.parts.closca.userData.dy = .45;
R.objs.cargol = SN;
SN.traverse(m => { if (m.isMesh && !['peu', 'closca'].includes(m.userData.part)) m.userData.part = 'cargol'; });
const MU = rl(mussel({ open: .35 }), 'musclo'); MU.position.set(.2, .35, -1); MU.rotation.y = .4; MU.scale.setScalar(1.3); W.add(MU); R.part('musclo', MU);
const OC = rl(octopus(), 'pop'); OC.position.set(1.8, 0, .3); W.add(OC); R.part('pop', OC);
// tinta
const INK = new THREE.InstancedMesh(new THREE.SphereGeometry(.08, 10, 8), new THREE.MeshStandardMaterial({ color: 0x0a0a12, transparent: true, opacity: .7, depthWrite: false }), 40); INK.visible = false; W.add(INK);
let inkT = 0, inkAt = V();
R.on((dt, t) => { OC.userData.arms.forEach((a, i) => a.rotation.y = Math.sin(t * 1.2 + i) * .06); SN.position.x = -1.8 + Math.sin(t * .2) * .1; MU.userData.parts.valves.rotation.z = .25 + Math.sin(t * .6) * .1;
  if (inkT > 0) { inkT -= dt; const d = new THREE.Object3D(); for (let i = 0; i < 40; i++) { const k = (3 - inkT) / 3; d.position.copy(inkAt).add(V(Math.cos(i * 2.4) * k * (.3 + (i % 5) * .1), .3 + Math.sin(i * 1.7) * k * .4, Math.sin(i * 2.4) * k * (.3 + (i % 5) * .1))); d.scale.setScalar(.5 + k * 2); d.updateMatrix(); INK.setMatrixAt(i, d.matrix); } INK.instanceMatrix.needsUpdate = true; INK.material.opacity = Math.min(.75, inkT * .4); if (inkT <= 0) INK.visible = false; } });
async function escape() { inkAt = OC.position.clone(); INK.visible = true; inkT = 3; const p0 = OC.position.clone(); await tween(900, k => { OC.position.set(p0.x + k * 1.6, p0.y + Math.sin(k * Math.PI) * .4, p0.z - k * 1.2); }); await R.wait(1200); await tween(1200, k => OC.position.lerpVectors(V(p0.x + 1.6, 0, p0.z - 1.2), p0, k)); }
// mostres per classificar
const SG = new THREE.Group(); SG.visible = false; W.add(SG); const SM = {};
const slug = () => { const g = rl(snail({ s: 1 }), 'cargol'); g.remove(g.userData.parts.closca); return g; };
const squid = () => { const g = rl(octopus({ col: 0xe8c8b0 }), 'pop'); g.children[0].scale.set(.7, 2.2, .7); g.children[0].position.y = 1.0; g.scale.setScalar(.6); return g; };
const clam = () => { const g = rl(mussel({ open: .1 }), 'musclo'); g.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHex() === 0x1a1a2a) { m.material = m.material.clone(); m.material.color.set(0xd8c8a8); } }); g.scale.set(.7, .9, 1.1); return g; };
[['sCar', rl(snail({ s: 1 }), 'cargol')], ['sMus', rl(mussel({ open: .1 }), 'musclo')], ['sPop', rl(octopus(), 'pop')], ['sBav', slug()], ['sCal', squid()], ['sClo', clam()]].forEach(([k, ob], i) => { if (k === 'sPop') ob.scale.multiplyScalar(.5); if (k === 'sMus') ob.scale.multiplyScalar(.7); ob.position.set(-2.3 + i * .92, 0, 2.2); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .5; SG.add(ob); R.part(k, ob); SM[k] = ob; });
const BINS = {}; [['gas', -2, 'GASTERÒPODES', '#b8a080'], ['biv', 0, 'BIVALVES', '#6a8ab0'], ['cef', 2, 'CEFALÒPODES', '#c0504a'] ].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.4, new THREE.Color(c).getHex(), { w: 1.8, d: 1.0 }); SG.add(g); BINS[k] = { obj: g, label: l, col: c, r: .95 }; });
R.onReset(() => { SG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; INK.visible = false; inkT = 0; OC.position.set(1.8, 0, .3); });

R.mira = [
  { t: "Tres <b>mol·luscs</b>: un cargol, un musclo i un pop.", d: "Són animals de <b>cos tou</b>. Gairebé tots tenen tres parts: <b>peu</b>, <b>massa visceral</b> i <b>mantell</b> (que sovint fabrica una closca).", btn: 'Comencem' },
  { tap: ['peu', 'closca'], t: "Toca el peu del cargol i la seva closca.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'musclo', t: "Toca el musclo, sobre la roca.", ok: `<b>Musclo.</b> ${INFO.musclo.d}` },
  { tap: 'pop', t: "Toca el pop.", ok: `<b>Pop.</b> ${INFO.pop.d}` },
  { t: "<b>Gasteròpodes</b> (peu al ventre), <b>bivalves</b> (dues valves) i <b>cefalòpodes</b> (peus al cap).", btn: 'Anem als reptes →' },
];
/* ── JOC: PILOTA EL POP ── */
const OX = 15, OR = 3.6;
const oSand = mesh(null, organic(new THREE.CylinderGeometry(OR, OR + .1, .3, 80, 3), .03, 2), { map: sand, color: 0xa89878, roughness: 1, bumpMap: sand, bumpScale: 2 }); oSand.position.set(OX, -.15, 0);
{ const L = new THREE.DirectionalLight(0xe0f4ff, 1.2); L.position.set(OX + 1, 7, 2); L.target.position.set(OX, 0, 0); L.castShadow = true; L.shadow.camera.left = L.shadow.camera.bottom = -4.5; L.shadow.camera.right = L.shadow.camera.top = 4.5; W.add(L, L.target); }
const oRockM = new THREE.MeshPhysicalMaterial({ color: 0x6a6660, roughness: .85, flatShading: true });
const OROCKS = [[-2.2, -1.4, .6], [1.8, -2.0, .5], [2.4, 1.2, .55], [-1.6, 1.9, .5], [.2, .1, .45]].map(([x, z, r], i) => { const m = new THREE.Mesh(organic(new THREE.DodecahedronGeometry(r, 1), .12, 30 + i), oRockM); m.scale.set(1.2, .55, 1); m.position.set(OX + x, .1, z); m.castShadow = m.receiveShadow = true; W.add(m); return m; });
const DEN = V(OX - 2.6, 0, .2); { const d = new THREE.Mesh(new THREE.TorusGeometry(.38, .14, 10, 24, Math.PI).rotateY(Math.PI / 2), oRockM); d.position.copy(DEN); d.castShadow = true; W.add(d); }
const OP = rl(octopus({ col: 0xc0504a }), 'pop'); OP.scale.setScalar(.7); W.add(OP); const opMats = new Set(); OP.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); opMats.add(m.material); } }); const opCol = new THREE.Color(0xc0504a), sandCol = new THREE.Color(0xa89878), rockCol = new THREE.Color(0x6a6660);
const SH = fish({ s: 1, col: 0x6a7a88 }); SH.scale.setScalar(1.35); W.add(SH); SH.visible = OP.visible = false;
OP.userData.realP.then(h => h && h.traverse(m => { if (m.isMesh) { m.material.userData.base = new THREE.Color(1, 1, 1); opMats.add(m.material); } }));
const PREY = []; for (let i = 0; i < 6; i++) { const c = rl(crab(), 'cranc'); c.scale.multiplyScalar(.55); c.visible = false; W.add(c); PREY.push(c); }
const OINK = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshStandardMaterial({ color: 0x0a0a12, transparent: true, opacity: .75, depthWrite: false }), 30); OINK.visible = false; W.add(OINK);
const OH = hud();
const O = { on: false, t: 0, n: 0, lives: 3, tgt: null, vel: V(), boost: 0, boostCd: 0, ink: 3, inkT: 0, inkAt: V(), still: 0, camo: 0, sh: { p: V(), a: 0, mode: 'patrol', lost: 0 }, hit: 0, goal: 5, camoOn: true };
let O_STEP = null;
function oReset() { OP.position.set(DEN.x + .5, .02, DEN.z); OP.rotation.y = 0; Object.assign(O, { t: 60, n: 0, lives: 3, tgt: null, boost: 0, boostCd: 0, ink: 3, inkT: 0, still: 0, camo: 0, hit: 0 }); O.sh.p.set(OX + 2.5, .35, 0); O.sh.mode = 'patrol'; O.sh.lost = 0;
  PREY.forEach((c, i) => { const a = i / 6 * Math.PI * 2 + 1, r = 1 + (i % 3) * .75; c.position.set(OX + Math.cos(a) * r, 0, Math.sin(a) * r); c.visible = true; }); OINK.visible = false; opMats.forEach(m => m.color.copy(m.userData.base || opCol)); OP.visible = true; SH.visible = true; }
function oHud() { OH.set(`<span>🦀 ${O.n}/${O.goal}</span><span>${'❤'.repeat(O.lives)}${'♡'.repeat(3 - O.lives)}</span><span>⏱ ${Math.max(0, Math.ceil(O.t))} s</span>${O.camo > .8 ? '<span style="color:#9ad8a0">camuflat</span>' : ''}`); }
function hidden() { return O.camo > .8 || (O.inkT > 0 && OP.position.distanceTo(O.inkAt) < 1.3) || OP.position.distanceTo(DEN) < .5; }
function oTick(dt, t) {
  O.t -= dt; O.boost -= dt; O.boostCd -= dt; O.hit -= dt;
  const p = OP.position; let moving = false;
  if (O.tgt) { const d = V(O.tgt.x - p.x, 0, O.tgt.z - p.z); const L = d.length(); if (L > .08) { moving = true; const sp = O.boost > 0 ? 3.6 : 1.25; d.multiplyScalar(Math.min(L, sp * dt) / L); p.add(d); OP.rotation.y = -Math.atan2(d.z, d.x); } }
  const rr = Math.hypot(p.x - OX, p.z); if (rr > OR - .3) { p.x = OX + (p.x - OX) * (OR - .3) / rr; p.z = p.z * (OR - .3) / rr; }
  O.still = moving ? 0 : O.still + dt; O.camo = O.camoOn ? Math.max(0, Math.min(1, (O.still - .6) / .8)) : 0;
  const onRock = OROCKS.some(r => Math.hypot(r.position.x - p.x, r.position.z - p.z) < .7); const bg = onRock ? rockCol : sandCol; opMats.forEach(m => m.color.copy(m.userData.base || opCol).lerp(bg, O.camo));
  OP.userData.arms.forEach((a, i) => a.rotation.y = Math.sin(t * (moving ? 8 : 1.5) + i) * (moving ? .18 : .05)); OP.scale.set(.7 * (O.boost > 0 ? 1.25 : 1), .7 * (O.boost > 0 ? .8 : 1), .7);
  // presa
  PREY.forEach(c => { if (c.visible && Math.hypot(c.position.x - p.x, c.position.z - p.z) < .38) { c.visible = false; O.n++; if (O.n >= O.goal) oEnd(true); } });
  // tauró
  const S = O.sh; const toO = V(p.x - S.p.x, 0, p.z - S.p.z); const dO = toO.length(); const sees = !hidden() && dO < 2.6;
  if (sees) { S.mode = 'chase'; S.lost = 0; } else if (S.mode === 'chase') { S.lost += dt; if (S.lost > 1.2) S.mode = 'patrol'; }
  let dir;
  if (S.mode === 'chase' && !hidden()) dir = toO.normalize(); else { S.a += dt * .35; const tg = V(OX + Math.cos(S.a) * 2.3, 0, Math.sin(S.a * 1.3) * 2.0); dir = V(tg.x - S.p.x, 0, tg.z - S.p.z).normalize(); }
  const sp = S.mode === 'chase' ? 1.55 : .9; const cur = V(Math.cos(-SH.rotation.y), 0, Math.sin(-SH.rotation.y)); cur.lerp(dir, Math.min(1, dt * 2.5)).normalize(); S.p.addScaledVector(cur, sp * dt); SH.rotation.y = -Math.atan2(cur.z, cur.x); SH.position.set(S.p.x, .35 + Math.sin(t * 2) * .04, S.p.z);
  const tail = SH.userData.parts?.cua; if (tail) tail.rotation.y = Math.sin(t * (S.mode === 'chase' ? 12 : 5)) * .3;
  if (dO < .55 && !hidden() && O.hit <= 0) { O.lives--; O.hit = 2; S.mode = 'patrol'; S.a += 2; R.say('<b style="color:var(--rd)">Atrapat!</b> El pop torna al cau.'); p.set(DEN.x + .5, .02, DEN.z); O.tgt = null; if (O.lives <= 0) return oEnd(false); }
  // tinta
  if (O.inkT > 0) { O.inkT -= dt; const d = new THREE.Object3D(); const k = 1 - O.inkT / 3.5; for (let i = 0; i < 30; i++) { d.position.copy(O.inkAt).add(V(Math.cos(i * 2.4) * k * (.4 + (i % 5) * .15), .2 + Math.sin(i * 1.7) * k * .3 + k * .2, Math.sin(i * 2.4) * k * (.4 + (i % 5) * .15))); d.scale.setScalar(.6 + k * 2.2); d.updateMatrix(); OINK.setMatrixAt(i, d.matrix); } OINK.instanceMatrix.needsUpdate = true; OINK.material.opacity = Math.min(.8, O.inkT * .35); if (O.inkT <= 0) OINK.visible = false; }
  if (O.t <= 0) return oEnd(false);
  oHud();
}
function oEnd(win) { O.on = false; OH.hide(); R.controls.enabled = true; retry(R, O_STEP); const st = win ? O.lives : 0;
  O_STEP.st.finish(`${stars(st)} · ${O.n} crancs · ${O.lives} vides<br>${win ? '<b style="color:var(--gr)">El pop ha sopat i ha sobreviscut!</b> ' : ''}El pop no té closca: es defensa amb <b>tinta</b>, <b>propulsió a raig</b> (expulsa aigua pel sifó) i <b>camuflatge</b> (canvia de color en un instant).`, 'Següent →'); }
R.on((dt, t) => { if (O.on) oTick(Math.min(dt, .05), t); });
const ndcP = e => { const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), R.camera); const q = V(); return ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), q) ? q : null; };
let oDown = false; const cv = R.renderer.domElement;
cv.addEventListener('pointerdown', e => { if (!O.on) return; e.stopImmediatePropagation(); oDown = true; O.tgt = ndcP(e); }, true);
cv.addEventListener('pointermove', e => { if (O.on && oDown) O.tgt = ndcP(e); }, true);
addEventListener('pointerup', () => { oDown = false; if (O.on) O.tgt = null; });
function popStep() { const step = { t: "<b>Pilota el pop.</b> Arrossega el dit per moure'l i menja <b>5 crancs</b>. Compte amb el <b>tauró</b>!", cam: { t: V(OX, 0, .4), r: 4.6, dir: V(0, 1.6, 1) },
  enter: () => oReset(), leave: () => { O.on = false; OH.hide(); R.controls.enabled = true; },
  custom: (R, St) => { step.st = St; O_STEP = step; oReset(); const chips = document.getElementById('chips');
    const draw = () => { chips.innerHTML = O.on ? `<button class="ch" id="oboost">💨 Propulsió</button><button class="ch" id="oink">⚫ Tinta · ${O.ink}</button>` : '<button class="ch" id="ostart" style="border-color:var(--am)">▶ Comença</button>';
      const b = document.getElementById('ostart'); if (b) b.onclick = () => { O.on = true; R.controls.enabled = false; OH.show(); R.say("Si et quedes <b>quiet</b> un moment, el pop es <b>camufla</b>. Al <b>cau</b> estàs segur."); draw(); };
      const bo = document.getElementById('oboost'); if (bo) bo.onclick = () => { if (O.boostCd > 0) return; O.boost = .6; O.boostCd = 2.5; if (!O.tgt) { const f = V(Math.cos(-OP.rotation.y), 0, Math.sin(-OP.rotation.y)); O.tgt = OP.position.clone().addScaledVector(f, 2); setTimeout(() => { if (!oDown) O.tgt = null; }, 600); } };
      const bi = document.getElementById('oink'); if (bi) bi.onclick = () => { if (O.ink <= 0) return; O.ink--; O.inkAt.copy(OP.position); O.inkT = 3.5; OINK.visible = true; O.sh.mode = 'patrol'; draw(); }; };
    R.say("Tens tres trucs: <b>propulsió</b>, <b>tinta</b> i <b>camuflatge</b>."); draw(); } };
  return step; }
R.O = O; R.OP = OP; R.PREY = PREY;
R.onReset(() => { O.on = false; OH.hide(); });
R.fes = [ popStep(),
  { t: "Classifica cada mol·lusc al seu grup.", cam: { t: V(0, .2, 2.7), r: 3.2, dir: V(0, .9, 1), pz: 1.6 }, enter: () => { SG.visible = true; }, leave: () => { SG.visible = false; },
    sort: { y: 0, items: [{ k: 'sCar', ans: 'gas', why: 'El cargol camina sobre el peu: gasteròpode.' }, { k: 'sBav', ans: 'gas', why: 'El llimac és un gasteròpode sense closca.' }, { k: 'sMus', ans: 'biv', why: 'El musclo té dues valves.' }, { k: 'sClo', ans: 'biv', why: 'La cloïssa té dues valves.' }, { k: 'sPop', ans: 'cef', why: 'El pop té els braços al cap.' }, { k: 'sCal', ans: 'cef', why: 'El calamar té braços al cap i una closca interna (la ploma).' }], bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - .5) * .7, .02, 0)) } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Quin d'aquests animals NO és un mol·lusc?", o: ['La gamba', 'El calamar', 'La cloïssa', 'El llimac'], a: 'La gamba', e: "La gamba és un crustaci (artròpode)." },
    { q: "Un animal marí té el cos tou, braços al cap i una closca interna fina en forma de ploma. Què és?", o: ['Un calamar', 'Un pop', 'Un cargol'], a: 'Un calamar', e: "El pop no té closca; el calamar la té per dins." },
    { q: "Què significa «gasteròpode»?", o: ['Peu al ventre', 'Peus al cap', 'Dues closques'], a: 'Peu al ventre', e: "Gaster = ventre; podos = peu." },
  ] },
];
R.quiz = [
  { q: "Quines són les tres parts del cos d'un mol·lusc?", o: ['Peu, massa visceral i mantell', 'Cap, tòrax i abdomen', 'Closca, potes i antenes'], a: 0, e: "Cap, tòrax i abdomen són dels insectes." },
  { q: "Com s'escapen molts cefalòpodes dels depredadors?", o: ['Llancen tinta i es propulsen expulsant aigua', "S'enterren a la sorra", 'Es fan els morts'], a: 0, e: "Tinta i propulsió a raig." },
  { q: "Què significa «cefalòpode»?", o: ['Peus al cap', 'Peu al ventre', 'Pell amb espines'], a: 0, e: "Kephalé = cap." },
];
R.obs = { title: 'Mol·luscs', intro: 'Toca un animal o una part.', list: ['cargol', 'peu', 'closca', 'musclo', 'pop'] };
R.start();
