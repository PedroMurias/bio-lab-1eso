import { room, V, THREE, canvasTex } from '../../lib/room.js?v=11';
import { grain, glowTex } from '../../lib/bio3d.js';
import { frog, tadpole, lizard, eggs, am } from '../../lib/animals.js';
import { realify, loadScene, crop } from '../../lib/real.js';
import { rock } from '../../lib/geo.js';
import { insect } from '../../lib/animals.js';
import { organic } from '../../lib/bio3d.js';
import { hud, tapPick, retry, stars } from '../../lib/games.js';

const INFO = {
  granota: { n: 'Granota', g: 'Amfibi', d: "Pell <b>nua i humida</b>. Respira amb <b>pulmons i a través de la pell</b>: per això ha de viure a prop de l'aigua.", col: '#4a8a3a', r: 1.2 },
  ousG: { n: 'Ous de granota', d: "Ous <b>sense closca</b>, dins d'una gelatina. S'han de pondre a l'aigua o s'assecarien.", col: '#2a2a1a', r: .9 },
  capgros: { n: 'Capgròs', d: "La larva de la granota: viu a l'aigua, té <b>cua</b> i respira per <b>brànquies</b>, com un peix.", col: '#2a2a1a', r: .9 },
  sargantana: { n: 'Sargantana', g: 'Rèptil', d: "Pell seca coberta d'<b>escates</b>. Respira per pulmons tota la vida. Per escalfar-se necessita el <b>sol</b>.", col: '#6a8a4a', r: 1.2 },
  ousR: { n: 'Ous de rèptil', d: "Ous amb <b>closca</b> i membranes que no deixen que s'assequin: es poden pondre <b>a terra</b>, lluny de l'aigua.", col: '#f0ece0', r: .9 },
};
const R = room({
  unit: 't8', sala: 'sala3', unitName: 'Els animals vertebrats', title: 'Amfibis i rèptils',
  how: ["Una bassa: granotes, capgrossos i una sargantana al sol.", 'Fes créixer un capgròs i escalfa la sargantana.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: la bassa.'],
  bg: 0x0d1612, info: INFO, view: { t: V(0, .3, 0), r: 3.2, dir: V(0, .55, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0d1612, 12, 26);
const grassT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a6a2a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${50 + Math.random() * 50},${80 + Math.random() * 60},${30 + Math.random() * 30},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 4); } });
const ground = mesh(null, new THREE.CylinderGeometry(3.6, 3.8, .3, 72), { map: grassT, roughness: 1, bumpMap: grassT, bumpScale: 2 }); ground.position.y = -.15;
const pond = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x2a5a4a, roughness: .05, clearcoat: 1, transparent: true, opacity: .85 })); pond.position.set(-1, .01, .2); W.add(pond);
// escenari real: bassa amb arbres (Sketchfab, CC BY, Nicholas-3D)
loadScene('bassa.glb').then(D => {
  crop(D, v => v.x < 27); crop(D, v => v.x < -6, ['Bark', 'Leaves']); const S = 4.3 / 25.7; D.scale.setScalar(S); D.rotation.y = -Math.PI / 2; D.position.set(-.85, .04 - .7 * S, .2);
  D.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = o.material.name !== 'material'; if (o.material.name === 'material_3') o.visible = false; o.material.envMapIntensity = .7; } });
  W.add(D); ground.visible = false;
  pond.geometry.dispose(); pond.geometry = new THREE.CircleGeometry(2.8, 64).rotateX(-Math.PI / 2); pond.position.set(-.9, -.1, .2);
  pond.material.color.set(0x23413a); pond.material.opacity = .92;
});
// nenúfar + granota
const pad = new THREE.Mesh(new THREE.CircleGeometry(.4, 32, .3, Math.PI * 1.85).rotateX(-Math.PI / 2), am(0x3a8a3a, { side: THREE.DoubleSide })); pad.position.set(-1.2, .02, -.1); W.add(pad);
const FR = frog({ s: 1.3 }); FR.position.set(-1.2, .02, -.1); FR.rotation.y = .5; W.add(FR); R.part('granota', FR); realify(FR, 'granota');
const SPAWN = eggs({ n: 30, r: .035, col: 0x2a2a1a, spread: .2 }); SPAWN.position.set(-.5, .0, .7); W.add(SPAWN); SPAWN.children.forEach(e => { const j = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .9, roughness: .05, transparent: true, opacity: .4 })); j.position.copy(e.position); SPAWN.add(j); }); R.part('ousG', SPAWN);
const TADS = []; for (let i = 0; i < 4; i++) { const t = tadpole({ s: 1.4 }); t.position.set(-1.6 + i * .3, .0, .5 + (i % 2) * .3); W.add(t); TADS.push(t); } R.part('capgros', TADS[0]); TADS.forEach(t => t.traverse(m => { if (m.isMesh) m.userData.part = 'capgros'; }));
// roca amb sargantana i ous
const RK = rock('granit', { s: .55, seed: 3 }); RK.position.set(1.5, 0, -.3); W.add(RK);
const LZ = lizard({ s: 1.5 }); LZ.position.set(1.4, .62, -.3); W.add(LZ); R.part('sargantana', LZ); realify(LZ, 'sargantana');
const REG = eggs({ n: 5, r: .06, col: 0xf0ece0, spread: .1 }); REG.position.set(1.8, 0, .6); REG.children.forEach(e => e.scale.set(1, 1.3, 1)); W.add(REG); R.part('ousR', REG);
// sol
const sunG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sunG.position.set(2.8, 2.4, -1.6); sunG.scale.setScalar(1.6); W.add(sunG);
const sunL = new THREE.PointLight(0xffe0a0, 0, 6, 1.2); sunL.position.copy(sunG.position); W.add(sunL);
let temp = 25, lzT = 0;
// metamorfosi (un individu)
const MET = new THREE.Group(); MET.position.set(-.6, .02, .3); W.add(MET); MET.visible = false;
const mE = eggs({ n: 1, r: .05, col: 0x2a2a1a }); const mT = tadpole({ s: 2 }); const mF = frog({ s: .9 }); realify(mF, 'granota'); [mE, mT, mF].forEach(o => MET.add(o));
const legs = new THREE.Group(); mT.add(legs); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.008, .006, .08, 6), am(0x2a2a1a)); l.position.set(-.06, .05, s * .05); l.rotation.x = s * .9; legs.add(l); }
const fTail = new THREE.Mesh(new THREE.ConeGeometry(.05, .3, 8).rotateZ(Math.PI / 2), am(0x4a8a3a)); fTail.position.set(-.35, .15, 0); mF.add(fTail);
function morph(d) { const s = d < 6 ? 0 : d < 40 ? 1 : 2; mE.visible = s === 0; mT.visible = s === 1; mF.visible = s === 2; legs.visible = d > 22; legs.scale.setScalar(Math.min(1, (d - 22) / 10)); mT.scale.setScalar(.6 + Math.min(1, (d - 6) / 30) * .8); fTail.scale.setScalar(Math.max(.01, 1 - (d - 40) / 15)); fTail.visible = d < 55; mF.scale.setScalar(.5 + Math.min(1, (d - 40) / 30) * .5); return s === 0 ? 'Ou' : d < 22 ? 'Capgròs (brànquies i cua)' : d < 40 ? 'Capgròs amb potes' : d < 55 ? 'Granoteta amb cua' : 'Granota (pulmons)'; }
R.on((dt, t) => { TADS.forEach((tp, i) => { tp.position.x = -1.6 + i * .3 + Math.sin(t * .8 + i) * .15; tp.rotation.y = Math.cos(t * .8 + i) > 0 ? 0 : Math.PI; tp.userData.tail.rotation.y = Math.sin(t * 8 + i) * .4; }); mT.userData.tail.rotation.y = Math.sin(t * 8) * .4;
  const act = Math.max(0, Math.min(1, (temp - 14) / 18)); lzT += dt * act * 2.5; LZ.position.x = 1.4 + Math.sin(lzT * .7) * .25 * act; LZ.rotation.y = Math.cos(lzT * .7) * .5 * act; LZ.userData.parts.potes.position.y = Math.abs(Math.sin(lzT * 6)) * .01 * act; });
function setTemp(v) { temp = v; sunL.intensity = Math.max(0, (v - 10) / 25) * 6; sunG.material.opacity = Math.max(.1, (v - 8) / 30); scene.environmentIntensity = .25 + (v - 5) / 35 * .35; }
setTemp(25);
R.onReset(() => { MET.visible = false; setTemp(25); });

R.mira = [
  { t: "Una bassa a la primavera.", d: "Hi viuen <b>amfibis</b> (granotes) i, a les roques del costat, <b>rèptils</b> (sargantanes).", btn: 'Comencem' },
  { tap: 'granota', t: "Toca la granota del nenúfar.", ok: `<b>Granota.</b> ${INFO.granota.d}` },
  { tap: ['ousG', 'capgros'], t: "Toca els ous de dins l'aigua i un capgròs.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'sargantana', t: "Toca la sargantana de la roca.", ok: `<b>Sargantana.</b> ${INFO.sargantana.d}` },
  { tap: 'ousR', t: "Toca els ous blancs de terra.", ok: `<b>Ous de rèptil.</b> ${INFO.ousR.d}` },
  { t: "<b>Amfibis</b>: «doble vida», a l'aigua i a terra, amb metamorfosi. <b>Rèptils</b>: escates i ous amb closca, independents de l'aigua.", d: "Tots dos són <b>ectoterms</b>: la seva temperatura depèn de la de l'ambient.", btn: 'Anem als reptes →' },
];
/* ── SIMULACIÓ: UN DIA DE SARGANTANA ── */
const LX = 17, LRr = 3.2;
const lGround = mesh(null, organic(new THREE.CylinderGeometry(LRr, LRr + .1, .3, 72, 3), .02, 2), { map: grassT, color: 0xc8b890, roughness: 1, bumpMap: grassT, bumpScale: 2 }); lGround.position.set(LX, -.15, 0); lGround.receiveShadow = true;
const lSun = new THREE.DirectionalLight(0xfff0d0, 2); lSun.castShadow = true; lSun.shadow.mapSize.set(1024, 1024); lSun.shadow.camera.left = lSun.shadow.camera.bottom = -4; lSun.shadow.camera.right = lSun.shadow.camera.top = 4; lSun.target.position.set(LX, 0, 0); W.add(lSun, lSun.target);
const lSunG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); lSunG.scale.setScalar(1.4); W.add(lSunG);
const LROCKS = [[-1.4, -.9], [1.5, -.6], [.2, 1.3]].map(([x, z], i) => { const r = rock('granit', { s: .42, seed: 10 + i }); r.position.set(LX + x, -.05, z); r.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); W.add(r); return { o: r, p: V(LX + x, 0, z), top: .35 }; });
const bushM = new THREE.MeshPhysicalMaterial({ color: 0x3a6a2a, roughness: .8, flatShading: true });
const BUSH = [[-.3, -1.8, .55], [1.6, 1.4, .5], [-1.9, .9, .5]].map(([x, z, r], i) => { const g = new THREE.Group(); g.position.set(LX + x, 0, z); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(organic(new THREE.IcosahedronGeometry(r * (.7 + k * .1), 1), .1, 40 + i * 4 + k), bushM); b.position.set(Math.cos(k * 2) * r * .4, r * .7 + (k % 2) * .15, Math.sin(k * 2) * r * .4); b.castShadow = true; g.add(b); } W.add(g); return { g, h: r * 1.6, r }; });
const shadeM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false });
BUSH.forEach(b => { b.dec = new THREE.Mesh(new THREE.CircleGeometry(b.r * 1.1, 24).rotateX(-Math.PI / 2), shadeM); b.dec.position.y = .012; W.add(b.dec); });
const HOLE = V(LX - .2, 0, -.1); { const h = new THREE.Mesh(new THREE.CircleGeometry(.22, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x140c06 })); h.position.set(HOLE.x, .013, HOLE.z); W.add(h); const rim = new THREE.Mesh(new THREE.TorusGeometry(.24, .05, 8, 24).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x7a5a3a, roughness: 1 })); rim.position.set(HOLE.x, .01, HOLE.z); W.add(rim); }
const LZ2 = lizard({ s: 1.3 }); W.add(LZ2); realify(LZ2, 'sargantana'); LZ2.visible = false;
const BUGS = []; for (let i = 0; i < 4; i++) { const b = insect({ kind: 'marieta' }); b.scale.multiplyScalar(.45); b.visible = false; W.add(b); BUGS.push({ o: b, life: 0, p: V() }); }
const LH = hud();
const D = { on: false, h: 7, T: 14, hp: 1, eat: 0, tgt: null, place: 'sol', warn: 0, goal: 6 };
let D_STEP = null;
function sunAt(h) { const k = (h - 6) / 14; const az = Math.PI * k; const el = Math.sin(Math.PI * k) * 1.1; return { dir: V(Math.cos(az), Math.sin(el), -.35).normalize(), el, k }; }
function dayLight(h) { const S = sunAt(h); lSun.position.set(LX + S.dir.x * 6, Math.max(.2, S.dir.y * 6), S.dir.z * 6); lSun.intensity = Math.max(0, S.dir.y) * 1.5; lSunG.position.set(LX + S.dir.x * 5, S.dir.y * 4 + .3, -2.5); lSunG.material.opacity = S.dir.y > 0 ? 1 : 0;
  const cot = Math.min(3, 1 / Math.max(.15, Math.tan(Math.max(.05, S.el)))); BUSH.forEach(b => { b.sh = V(b.g.position.x - S.dir.x * b.h * cot * .45, 0, b.g.position.z - S.dir.z * b.h * cot * .45); b.dec.position.set(b.sh.x, .012, b.sh.z); b.dec.scale.set(1 + cot * .35, 1, 1); b.dec.rotation.y = 0; b.dec.material.opacity = S.dir.y > .05 ? .3 : 0; });
  scene.environmentIntensity = .15 + Math.max(0, S.dir.y) * .5; return S; }
function where(p) { if (p.distanceTo(HOLE) < .3) return 'cau'; if (BUSH.some(b => b.sh && Math.hypot(b.sh.x - p.x, b.sh.z - p.z) < b.r * 1.05)) return 'ombra'; if (LROCKS.some(r => Math.hypot(r.p.x - p.x, r.p.z - p.z) < .4)) return 'roca'; return 'sol'; }
function dReset() { Object.assign(D, { on: false, h: 7, T: 14, hp: 1, eat: 0, tgt: null, warn: 0 }); LZ2.position.set(HOLE.x + .4, 0, HOLE.z + .3); LZ2.visible = true; BUGS.forEach(b => { b.o.visible = false; b.life = 0; }); dayLight(7); }
function dHud() { const T = D.T, col = T < 25 ? '#7ab8ff' : T <= 38 ? '#5ad06a' : '#ff6a5a'; const hh = Math.floor(D.h), mm = Math.floor((D.h % 1) * 60 / 15) * 15;
  LH.set(`<span>🕑 ${hh}:${String(mm).padStart(2, '0')}</span><span style="color:${col}">🌡 ${T.toFixed(0)} °C ${T < 25 ? '(lenta)' : T <= 38 ? '(perfecta)' : '(massa calor!)'}</span><span>Salut ${'▮'.repeat(Math.round(D.hp * 5))}${'▯'.repeat(5 - Math.round(D.hp * 5))}</span><span>🐞 ${D.eat}/${D.goal}</span>`); }
R.on((dt, t) => { if (!D.on) return; dt = Math.min(dt, .05); D.h += dt * 14 / 70; const S = dayLight(D.h); const sunK = Math.max(0, S.dir.y);
  const air = 12 + 16 * sunK, pl = where(LZ2.position); D.place = pl; const env = pl === 'cau' ? 18 : pl === 'ombra' ? air - 2 : air + 18 * sunK + (pl === 'roca' ? 8 * sunK : 0);
  D.T += (env - D.T) * dt * .22;
  const sp = Math.max(.12, Math.min(1, (D.T - 14) / 16)) * 1.5;
  if (D.tgt) { const d = V(D.tgt.x - LZ2.position.x, 0, D.tgt.z - LZ2.position.z); const L = d.length(); if (L > .05) { d.multiplyScalar(Math.min(L, sp * dt) / L); LZ2.position.add(d); LZ2.rotation.y = -Math.atan2(d.z, d.x); LZ2.userData.parts.potes.position.y = Math.abs(Math.sin(t * 20 * sp)) * .01; } else D.tgt = null; }
  const onR = LROCKS.find(r => Math.hypot(r.p.x - LZ2.position.x, r.p.z - LZ2.position.z) < .4); LZ2.position.y += ((onR ? onR.top : 0) - LZ2.position.y) * Math.min(1, dt * 8); LZ2.visible = pl !== 'cau' || !!D.tgt;
  if (D.T > 40) { D.hp -= dt * .07; D.warn -= dt; if (D.warn <= 0) { R.say('<b style="color:var(--rd)">Massa calor!</b> Busca ombra o el cau.'); D.warn = 4; } }
  if (D.h > 19 && pl !== 'cau' && D.T < 16) D.hp -= dt * .05;
  BUGS.forEach((b, i) => { if (!b.o.visible) { if (D.h > 8 && D.h < 18.5 && Math.random() < dt * .25) { const a = Math.random() * 6.28, r = .5 + Math.random() * 2.2; b.p.set(LX + Math.cos(a) * r, 0, Math.sin(a) * r); b.o.visible = true; b.life = 7; } return; }
    b.life -= dt; b.o.position.set(b.p.x + Math.sin(t * 3 + i) * .08, .05 + Math.abs(Math.sin(t * 4 + i)) * .06, b.p.z + Math.cos(t * 2.5 + i) * .08); if (b.life <= 0) b.o.visible = false;
    if (b.o.visible && LZ2.position.distanceTo(b.o.position) < .32) { if (D.T >= 27) { b.o.visible = false; D.eat++; R.say(`🐞 <b>Atrapat!</b> (${D.eat}/${D.goal})`); } else if (D.warn <= 0) { R.say('<b>Massa freda per caçar:</b> la marieta s\'escapa. Primer escalfa\'t al sol!'); D.warn = 3; } } });
  D.warn -= dt * .5;
  if (D.hp <= 0) { D.hp = 0; return dEnd(); } if (D.h >= 20) return dEnd(); dHud(); });
function dEnd() { D.on = false; LH.hide(); R.controls.enabled = true; retry(R, D_STEP); const home = D.place === 'cau'; const st = D.hp <= 0 ? 0 : (D.eat >= D.goal && D.hp > .6 && home ? 3 : D.eat >= 4 && D.hp > .3 ? 2 : 1);
  D_STEP.st.finish(`${stars(st)} · ${D.eat} marietes · salut ${Math.round(D.hp * 100)} %${home ? ' · al cau a la nit' : ' · <b>s\'ha quedat fora de nit!</b>'}<br>La sargantana és <b>ectoterma</b>: no fabrica calor. Al matí <b>pren el sol</b> (sobre la roca s'escalfa més de pressa), al migdia <b>busca ombra</b> i a la nit s'amaga al <b>cau</b>.`, 'Següent →'); }
tapPick(R, () => [lGround], (o, pt) => { D.tgt = V(pt.x, 0, pt.z); }, () => D.on);
function dayStep() { const step = { t: "<b>Un dia de sargantana.</b> Toca on vols anar. Ha d'estar <b>calenta</b> per caçar <b>6 marietes</b>, sense passar-se de calor, i tornar al <b>cau</b> abans de les 8 del vespre.", cam: { t: V(LX, -.2, .2), r: 4.6, dir: V(0, 1.35, 1) },
  enter: () => dReset(), leave: () => { D.on = false; LH.hide(); R.controls.enabled = true; LZ2.visible = false; BUGS.forEach(b => b.o.visible = false); },
  custom: (R, St) => { step.st = St; D_STEP = step; dReset(); const chips = document.getElementById('chips'); chips.innerHTML = '<button class="ch" id="dgo" style="border-color:var(--am)">▶ Comença el dia</button>';
    document.getElementById('dgo').onclick = () => { D.on = true; R.controls.enabled = false; LH.show(); dHud(); chips.innerHTML = ''; R.say("Són les 7 del matí i fa fred. La sargantana va molt lenta..."); }; } };
  return step; }
R.D = D; R.LZ2 = LZ2; R.BUGS = BUGS; R.HOLE = HOLE; R.LROCKS = LROCKS;
R.onReset(() => { D.on = false; LH.hide(); LZ2.visible = false; BUGS.forEach(b => b.o.visible = false); });
R.fes = [ dayStep(),
  { t: "Segueix un ou de granota durant 3 mesos.", cam: { t: V(-.6, .2, .3), r: 1.3, dir: V(0, .5, 1) }, enter: () => { MET.visible = true; morph(0); }, leave: () => { MET.visible = false; },
    slider: { min: 0, max: 80, step: .5, val: 0, fmt: v => `dia ${Math.floor(v)}`, on: (R, v) => R.say(`<b>${morph(v)}</b>`), goal: v => v >= 78, ok: "<b>✓ Metamorfosi completa!</b> De capgròs amb brànquies a granota amb pulmons: la cua s'ha reabsorbit." } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Per què els amfibis han de viure en llocs humits?", o: ['Respiren en part per la pell, que ha d\'estar humida', 'Perquè no saben caminar', 'Perquè només mengen peixos'], a: 'Respiren en part per la pell, que ha d\'estar humida', e: "Si la pell s'asseca, no poden respirar bé." },
    { q: "Per què els ous dels rèptils es poden desenvolupar a terra i els de granota no?", o: ['Tenen closca i membranes que eviten que s\'assequin', 'Són més grans', 'Els rèptils els tapen amb sorra'], a: 'Tenen closca i membranes que eviten que s\'assequin', e: "Va ser un gran avenç: poder reproduir-se lluny de l'aigua." },
    { q: "Què és la muda en les serps i les sargantanes?", o: ['Desprendre\'s de la capa externa de la pell', 'Canviar de color', 'Perdre la cua'], a: 'Desprendre\'s de la capa externa de la pell', e: "Les escates velles es renoven." },
  ] },
];
R.quiz = [
  { q: "Com respira una granota adulta?", o: ['Amb pulmons i a través de la pell', 'Amb brànquies', 'Només amb la pell'], a: 0, e: "El capgròs, en canvi, té brànquies." },
  { q: "Què vol dir la paraula «amfibi»?", o: ["Doble vida: a l'aigua i a la terra", 'Pell humida', 'Que salta'], a: 0, e: "Amphi = doble; bios = vida." },
  { q: "Quin avantatge va suposar l'ou amb closca per als rèptils?", o: ['Poder reproduir-se lluny de l\'aigua', 'Fer més ous', 'Nedar millor'], a: 0, e: "La closca evita que l'ou s'assequi." },
];
R.obs = { title: 'La bassa', intro: 'Toca un animal.', list: ['granota', 'ousG', 'capgros', 'sargantana', 'ousR'] };
R.start();
