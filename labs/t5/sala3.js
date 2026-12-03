import { room, V, THREE, canvasTex } from '../../lib/room.js?v=6';
import { organic } from '../../lib/bio3d.js';
import { bacil, virus, leucocit, microMat } from '../../lib/microbes.js';

const INFO = {
  virus: { n: 'Virus', g: 'No és una cèl·lula', d: "Només té una coberta de proteïnes i material genètic. <b>No és viu</b> fora d'una cèl·lula: per fer còpies ha d'entrar dins d'una cèl·lula i fer-la treballar per a ell.", col: '#e05a8a' },
  cel: { n: 'Cèl·lula humana', d: "Cèl·lula del nostre cos. Si un virus hi entra, la converteix en una fàbrica de virus.", col: '#f0a0a0' },
  leuco: { n: 'Glòbul blanc', g: 'Defensa del cos', d: "Viatja per la sang i <b>envolta i destrueix</b> els microbis que entren al cos. Alguns fabriquen <b>anticossos</b>.", col: '#e8eef6' },
  bact: { n: 'Bacteri patogen', d: "Bacteri que causa una infecció.", col: '#d99a5a' },
  placaB: { n: 'Placa de Petri amb bacteris', d: "Cada puntet és una colònia de milions de bacteris que creixen sobre l'agar (aliment).", col: '#f2e2a0' },
  placaV: { n: 'Cultiu infectat amb virus', d: "Cèl·lules humanes infectades amb el virus de la grip.", col: '#f0b0c0' },
  disc: { n: 'Disc d\'antibiòtic', g: 'Medicament', d: "Un <b>antibiòtic</b> és una substància que mata bacteris (bactericida). <b>No fa res contra els virus.</b>", col: '#ffffff' },
  disc2: { n: 'Disc d\'antibiòtic', d: "Un altre disc del mateix antibiòtic.", col: '#ffffff' },
  vacuna: { n: 'Vacuna', g: 'Prevenció', d: "Conté microbis morts, debilitats o trossos d'ells. <b>Ensenya</b> el sistema immunitari a reconèixer el microbi abans que arribi de veritat.", col: '#7ad0ff' },
};
const R = room({
  unit: 't5', sala: 'sala3', unitName: 'Moneres, protoctists i fongs', title: 'Infeccions i defenses',
  how: ['Virus, bacteris i glòbuls blancs, ben a prop.', 'Prova antibiòtics a les plaques de Petri.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: el cos per dins i el laboratori.'],
  bg: 0x0a1214, info: INFO, view: { t: V(0, .5, 0), r: 3.2, dir: V(0, .7, 1) },
});
const { W, scene, mesh, tween, wait } = R;
scene.fog = new THREE.Fog(0x0a1214, 16, 34);

/* ── el cos per dins (x = 0) ── */
const floorT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a1a22'; g.fillRect(0, 0, w, h); for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(${150 + Math.random() * 60},${50 + Math.random() * 30},${60 + Math.random() * 30},.35)`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 22, 8 + Math.random() * 16, Math.random() * 3, 0, 7); g.fill(); } });
const tissue = mesh(null, organic(new THREE.CircleGeometry(4.2, 64).rotateX(-Math.PI / 2), 0), { map: floorT, roughness: .7, clearcoat: .4 }); tissue.receiveShadow = true;
// cèl·lula humana
const cel = new THREE.Group(); cel.position.set(-1.3, .55, -.3); W.add(cel);
const celM = microMat(0xf0a8a8, { transparent: true, opacity: .75, depthWrite: false, roughness: .45 });
const celB = new THREE.Mesh(organic(new THREE.IcosahedronGeometry(.75, 5), .05, 2, 7), celM); cel.add(celB);
const celN = new THREE.Mesh(new THREE.SphereGeometry(.25, 24, 16), microMat(0x8a4a9a)); cel.add(celN);
cel.userData.dy = 1; R.part('cel', cel);
// virus
const vir = virus(); vir.position.set(.3, .9, .6); vir.userData.home = vir.position.clone(); W.add(vir); R.part('virus', vir);
const copies = []; for (let k = 0; k < 14; k++) { const c = virus({ r: .12 }); c.visible = false; W.add(c); copies.push(c); }
// glòbul blanc i bacteris
const leu = leucocit(); leu.position.set(1.6, .6, .2); W.add(leu); R.part('leuco', leu);
const bact = bacil({ col: 0xd99a5a, L: .45, r: .1, flags: 2 }); bact.position.set(2.6, .35, 1.0); bact.userData.home = bact.position.clone(); W.add(bact); R.part('bact', bact);

/* ── laboratori (x = 9) ── */
const LX = 9;
const bench = mesh(null, new THREE.BoxGeometry(6, .2, 3.6), { color: 0x2b3b3e, roughness: .5, clearcoat: .3 }); bench.position.set(LX, -.1, 0);
function petri(x, z, draw) {
  const g = new THREE.Group(); g.position.set(x, 0, z); W.add(g);
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; draw(cv.getContext('2d'));
  const agar = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .06, 64), new THREE.MeshPhysicalMaterial({ map: t, roughness: .2, clearcoat: 1 })); agar.position.y = .04; agar.receiveShadow = true; g.add(agar);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .14, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transparent: true, opacity: .28, roughness: .03, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); wall.position.y = .07; g.add(wall);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .01, 64), new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transparent: true, opacity: .3, roughness: .03 })); g.add(base);
  g.userData = { cv, t, dy: .45 }; return g;
}
const colonies = Array.from({ length: 420 }, () => { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 236; return [256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 3 + Math.random() * 6]; });
let halo = 0, haloAt = null;
function drawB(g) { g.fillStyle = '#e8d48a'; g.fillRect(0, 0, 512, 512); for (const [x, y, r] of colonies) { if (haloAt && Math.hypot(x - haloAt[0], y - haloAt[1]) < halo) continue; g.fillStyle = '#f6f0d8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(120,100,40,.25)'; g.beginPath(); g.arc(x + 1, y + 1, r * .6, 0, 7); g.fill(); } if (haloAt) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(haloAt[0], haloAt[1], halo, 0, 7); g.stroke(); } }
const cellsV = Array.from({ length: 300 }, () => { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 236; return [256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 5 + Math.random() * 5, Math.random() < .45]; });
function drawV(g) { g.fillStyle = '#e8b8c0'; g.fillRect(0, 0, 512, 512); for (const [x, y, r, inf] of cellsV) { g.fillStyle = inf ? '#a04060' : '#f6dce0'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
const pB = petri(LX - 1.3, 0, drawB); R.part('placaB', pB);
const pV = petri(LX + 1.3, 0, drawV); R.part('placaV', pV);
function redrawB() { drawB(pB.userData.cv.getContext('2d')); pB.userData.t.needsUpdate = true; }
// discs d'antibiòtic
function disc(x, z) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .02, 32), microMat(0xffffff, { bumpMap: null, roughness: .8, clearcoat: 0 })); d.position.set(x, .02, z); d.castShadow = true; d.userData.home = d.position.clone(); d.userData.grab = .4; d.userData.dy = .25; W.add(d); return d; }
const d1 = disc(LX - .6, 1.4), d2 = disc(LX + .6, 1.4); R.part('disc', d1); R.part('disc2', d2);
// vial de vacuna
const vac = new THREE.Group(); vac.position.set(LX + 2.6, 0, -1); W.add(vac);
{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .45, 24), new THREE.MeshPhysicalMaterial({ color: 0xdff0ff, transparent: true, opacity: .35, roughness: .03, clearcoat: 1, depthWrite: false })); gl.position.y = .225; vac.add(gl);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(.115, .115, .3, 24), microMat(0x7ad0ff, { bumpMap: null, transparent: true, opacity: .8 })); liq.position.y = .16; vac.add(liq);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .1, 24), microMat(0xd04050, { bumpMap: null })); cap.position.y = .5; vac.add(cap); }
vac.userData.dy = .8; R.part('vacuna', vac);

/* animacions */
let virusAnim = false, engulf = false;
R.on((dt, t) => {
  if (!virusAnim && !R.isDragging(vir)) { vir.position.y = vir.userData.home.y + Math.sin(t * 1.3) * .06; vir.rotation.y += dt * .5; vir.rotation.x += dt * .3; }
  copies.forEach((c, i) => { if (c.visible && c.userData.v) { c.position.addScaledVector(c.userData.v, dt); c.userData.v.multiplyScalar(.985); c.rotation.y += dt; } });
  celB.rotation.y += dt * .05; leu.userData.body.rotation.y += dt * .1;
  if (!engulf) { bact.position.x = bact.userData.home.x + Math.sin(t * .7) * .25; bact.rotation.y = Math.sin(t * .7) * .5; }
});
async function infect() {
  virusAnim = true; vir.visible = true; copies.forEach(c => { c.visible = false; c.userData.v = null; });
  const p0 = vir.position.clone(), tgt = cel.position.clone().add(V(.5, .3, .4));
  await tween(1200, k => vir.position.lerpVectors(p0, tgt, k));
  R.say("1 · El virus s'enganxa a la cèl·lula i hi <b>injecta</b> el seu material genètic.");
  await tween(900, k => { vir.position.lerpVectors(tgt, cel.position, k); vir.scale.setScalar(1 - k * .6); }); vir.visible = false;
  R.say("2 · La cèl·lula, enganyada, <b>fabrica còpies</b> del virus.");
  copies.forEach((c, i) => { c.visible = true; c.position.copy(cel.position).add(V((Math.random() - .5) * .8, (Math.random() - .5) * .8, (Math.random() - .5) * .8)); c.scale.setScalar(.01); });
  await tween(1600, k => { copies.forEach(c => c.scale.setScalar(.01 + k)); celB.scale.setScalar(1 + k * .25); });
  R.say("3 · La cèl·lula <b>esclata</b> i surten centenars de virus nous, que infecten més cèl·lules.");
  copies.forEach(c => c.userData.v = c.position.clone().sub(cel.position).normalize().multiplyScalar(1.4));
  await tween(500, k => { celM.opacity = .75 * (1 - k); celN.scale.setScalar(1 - k); });
  virusAnim = false;
}
function resetCell() { vir.visible = true; vir.scale.setScalar(1); vir.position.copy(vir.userData.home); copies.forEach(c => { c.visible = false; c.userData.v = null; }); celB.scale.setScalar(1); celM.opacity = .75; celN.scale.setScalar(1); }
async function eat() {
  engulf = true; const p0 = bact.position.clone(), lp = leu.position.clone();
  await tween(1100, k => leu.position.lerpVectors(lp, V(p0.x - .4, lp.y, p0.z - .2), k));
  R.say("El glòbul blanc estira el seu cos i <b>envolta</b> el bacteri...");
  await tween(1000, k => { bact.position.lerpVectors(p0, leu.position.clone().add(V(0, .05, 0)), k); bact.scale.setScalar(1 - k * .5); });
  await tween(800, k => bact.scale.setScalar(.5 * (1 - k))); bact.visible = false;
}
function resetLeu() { engulf = false; bact.visible = true; bact.scale.setScalar(1); bact.position.copy(bact.userData.home); leu.position.set(1.6, .6, .2); }
R.onReset(() => { resetCell(); resetLeu(); halo = 0; haloAt = null; redrawB(); d1.position.copy(d1.userData.home); d2.position.copy(d2.userData.home); });

const CAM_LAB = { t: V(LX, .2, .3), r: 2.6, dir: V(0, 1, .8) };
const CAM_CEL = { t: V(-.5, .7, 0), r: 2.0, dir: V(.2, .4, 1) };
R.mira = [
  { t: "Som dins del cos, a 10.000 augments. Aquí lluiten microbis i defenses.", d: "Alguns microbis són <b>patògens</b>: causen malalties infeccioses.", btn: 'Comencem' },
  { tap: 'virus', r: .9, t: "Toca el virus, la peça amb punxes.", ok: `<b>Virus.</b> ${INFO.virus.d}` },
  { cam: CAM_CEL, t: "Mira com un virus es multiplica.", custom: async (R, S) => { R.btn('▶ Mira-ho', async () => { await infect(); S.finish(null, 'Següent'); }); } },
  { tap: 'leuco', r: 1.6, t: "El cos es defensa. Toca el glòbul blanc.", ok: `<b>Glòbul blanc.</b> ${INFO.leuco.d}`, after: () => resetCell() },
  { cam: { t: V(2, .5, .5), r: 2.2, dir: V(0, .6, 1) }, t: "Mira com atrapa un bacteri.", custom: async (R, S) => { R.btn('▶ Mira-ho', async () => { await eat(); S.finish("<b>Fagocitosi:</b> el bacteri queda tancat dins del glòbul blanc i es destrueix.", 'Següent'); }); } },
  { tap: 'vacuna', cam: CAM_LAB, zoom: false, t: "Al laboratori: toca la vacuna.", ok: `<b>Vacuna.</b> ${INFO.vacuna.d}` },
  { tap: 'disc', cam: CAM_LAB, zoom: false, t: "I ara, el disc blanc.", ok: `<b>Antibiòtic.</b> ${INFO.disc.d}` },
  { t: "Resum: <b>vacuna</b> = prevenir. <b>Antibiòtic</b> = curar infeccions de <b>bacteris</b> (no de virus).", btn: 'Anem als reptes →' },
];
/* ── JOC: defensa el cos ── */
const GX = -14, GR = 3.2;
const gFloor = new THREE.Mesh(organic(new THREE.CircleGeometry(GR + .3, 64).rotateX(-Math.PI / 2), 0), new THREE.MeshPhysicalMaterial({ map: floorT, roughness: .7, clearcoat: .4 })); gFloor.position.set(GX, 0, 0); gFloor.receiveShadow = true; W.add(gFloor);
const gRing = new THREE.Mesh(new THREE.TorusGeometry(GR + .3, .05, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff8a8a, transparent: true, opacity: .4 })); gRing.rotation.x = Math.PI / 2; gRing.position.set(GX, .02, 0); W.add(gRing);
const CELLS = []; const cellGeo = organic(new THREE.IcosahedronGeometry(.28, 4), .03, 6, 2);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + (i % 2) * .2, r = i % 3 === 0 ? .55 : 1.25; const m = new THREE.Mesh(cellGeo, microMat(0xf0a8a8, { roughness: .45 })); m.position.set(GX + Math.cos(a) * r, .25, Math.sin(a) * r); m.scale.y = .7; m.castShadow = true; const n = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), microMat(0x8a4a9a)); n.position.y = .1; m.add(n); m.visible = false; W.add(m); CELLS.push({ m, hp: 1, inf: 0, dead: false }); }
const POOL = { bac: [], vir: [], leu: [], ab: [] };
const take = (k, make) => { let o = POOL[k].find(o => !o.visible); if (!o) { o = make(); W.add(o); POOL[k].push(o); } o.visible = true; return o; };
const mkB = () => { const b = bacil({ col: 0xd99a5a, L: .35, r: .08, flags: 1 }); b.scale.setScalar(.9); return b; };
const mkV = () => virus({ r: .1 });
const mkL = () => { const l = leucocit({ r: .3 }); return l; };
const mkA = () => { const g = new THREE.Group(); const m = microMat(0x7ad0ff, { bumpMap: null }); const st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .12, 5), m); g.add(st); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .09, 5), m); a.position.set(s * .03, .09, 0); a.rotation.z = -s * .6; g.add(a); } return g; };
const AREA = new THREE.Mesh(new THREE.CircleGeometry(1.1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7ad0ff, transparent: true, opacity: .25, depthWrite: false })); AREA.visible = false; W.add(AREA);
const G = { on: false, tool: 'leu', energy: 6, spawned: 0, total: 0, kind: 'bac', vax: false, t: 0, next: 0, mic: [], leus: [], abs: [], areaT: 0, wasted: 0, msg: '' };
const ghud = document.createElement('div'); ghud.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:9;display:none;gap:16px;padding:8px 16px;border-radius:14px;background:rgba(4,16,14,.88);border:2px solid var(--te);font-weight:700;font-size:16px;color:#e8fff9;pointer-events:none;white-space:nowrap'; document.body.appendChild(ghud);
const ROUNDS = {
  r1: { t: "Repte 1 · Una <b>ferida</b> s'ha infectat de <b>bacteris</b>. Protegeix les cèl·lules! Tria una defensa i toca on la vols.", kind: 'bac', total: 16, tools: ['leu', 'anti'], vax: false },
  r2: { t: "Repte 2 · Arriba la <b>grip</b>: són <b>virus</b>. Quina defensa funcionarà ara?", kind: 'vir', total: 10, tools: ['leu', 'anti'], vax: false },
  r3: { t: "Repte 3 · Torna la grip... però aquest cop hi ha <b>vacuna</b>. Fes-la servir <b>abans</b> que arribin els virus.", kind: 'vir', total: 12, tools: ['vax', 'leu', 'anti'], vax: true },
};
const TOOL = { leu: ['Glòbul blanc', 3], anti: ['Antibiòtic', 4], vax: ['Vacuna', 0] };
function cleanup() { for (const k in POOL) POOL[k].forEach(o => o.visible = false); G.mic = []; G.leus = []; G.abs = []; AREA.visible = false; }
function startRound(R0) { cleanup(); Object.assign(G, { on: false, tool: R0.tools[0] === 'vax' ? 'vax' : 'leu', energy: 6, spawned: 0, total: R0.total, kind: R0.kind, vax: false, t: 0, next: 1.5, wasted: 0, R0 }); CELLS.forEach(c => { c.hp = 1; c.inf = 0; c.dead = false; c.m.visible = true; c.m.scale.set(1, .7, 1); c.m.material.color.set(0xf0a8a8); }); }
const healthy = () => CELLS.filter(c => !c.dead && !c.inf).length;
function spawn() { const a = Math.random() * Math.PI * 2; const o = take(G.kind, G.kind === 'bac' ? mkB : mkV); o.position.set(GX + Math.cos(a) * GR, .3, Math.sin(a) * GR); o.scale.setScalar(G.kind === 'bac' ? .9 : 1); o.userData.alive = true; o.userData.kind = G.kind; o.userData.age = 0; G.mic.push(o); G.spawned++;
  if (G.vax && G.kind === 'vir') { const ab = take('ab', mkA); ab.position.set(GX, .3, 0); ab.userData.tgt = o; G.abs.push(ab); } }
function kill(o) { o.userData.alive = false; const p0 = o.position.clone(); tween(400, k => o.scale.setScalar((o.userData.kind === 'bac' ? .9 : 1) * (1 - k))).then(() => { o.visible = false; }); }
function nearestCell(p) { let b = null, bd = 9; CELLS.forEach(c => { if (c.dead || c.inf) return; const d = c.m.position.distanceTo(p); if (d < bd) { bd = d; b = c; } }); return b; }
function tick(dt) {
  if (!G.on) return; G.t += dt; G.energy = Math.min(10, G.energy + dt * .8);
  if (G.spawned < G.total && G.t > G.next) { spawn(); G.next = G.t + (G.kind === 'bac' ? .9 : 1.4); }
  for (const o of G.mic) { if (!o.userData.alive) continue; o.userData.age += dt; const c = nearestCell(o.position); if (!c) continue; const d = c.m.position.clone().sub(o.position); d.y = 0; const dist = d.length();
    if (dist > .3) { o.position.addScaledVector(d.normalize(), dt * (o.userData.kind === 'bac' ? .45 : .6)); o.rotation.y += dt * 2; }
    else if (o.userData.kind === 'bac') { c.hp -= dt * .35; if (c.hp <= 0) { c.dead = true; c.m.material.color.set(0x6a4a4a); c.m.scale.set(.8, .35, .8); } }
    else { c.inf = .01; o.userData.alive = false; o.visible = false; c.m.material.color.set(0xa05ad0); } }
  CELLS.forEach(c => { if (c.inf && !c.dead) { c.inf += dt; c.m.scale.setScalar(1 + c.inf * .08); c.m.scale.y = .7 + c.inf * .05; if (c.inf > 4.5) { c.dead = true; c.m.material.color.set(0x5a3a5a); c.m.scale.set(.8, .3, .8); for (let i = 0; i < 3; i++) { const v = take('vir', mkV); v.position.copy(c.m.position).add(V((Math.random() - .5) * .5, .1, (Math.random() - .5) * .5)); v.scale.setScalar(1); v.userData.alive = true; v.userData.kind = 'vir'; G.mic.push(v); if (G.vax) { const ab = take('ab', mkA); ab.position.copy(c.m.position); ab.userData.tgt = v; G.abs.push(ab); } } } } });
  for (const l of G.leus) { if (!l.visible) continue; l.userData.life -= dt; if (l.userData.life <= 0) { l.visible = false; continue; } l.rotation.y += dt; if (l.userData.eat > 0) { l.userData.eat -= dt; continue; }
    let best = null, bd = 1.6; for (const o of G.mic) { if (!o.userData.alive) continue; const d = o.position.distanceTo(l.position); if (d < bd) { bd = d; best = o; } }
    if (best) { const d = best.position.clone().sub(l.position); d.y = 0; if (bd < .3) { kill(best); l.userData.eat = .5; } else l.position.addScaledVector(d.normalize(), dt * .9); } }
  for (const a of G.abs) { if (!a.visible) continue; const t0 = a.userData.tgt; if (!t0 || !t0.userData.alive) { a.visible = false; continue; } const d = t0.position.clone().sub(a.position); if (d.length() < .12) { kill(t0); a.visible = false; } else a.position.addScaledVector(d.normalize(), dt * 2.2); a.rotation.y += dt * 4; }
  if (G.areaT > 0) { G.areaT -= dt; AREA.material.opacity = .25 * Math.min(1, G.areaT); for (const o of G.mic) if (o.userData.alive && o.userData.kind === 'bac' && Math.hypot(o.position.x - AREA.position.x, o.position.z - AREA.position.z) < 1.1) kill(o); if (G.areaT <= 0) AREA.visible = false; }
  const alive = G.mic.filter(o => o.userData.alive).length, infected = CELLS.some(c => c.inf && !c.dead);
  ghud.innerHTML = `<span>Cèl·lules sanes ${healthy()}/12</span><span>Energia ${'▮'.repeat(Math.floor(G.energy))}${'▯'.repeat(10 - Math.floor(G.energy))}</span><span>${G.kind === 'bac' ? 'Bacteris' : 'Virus'} ${G.total - G.spawned + alive}</span>`;
  if ((G.spawned >= G.total && !alive && !infected) || healthy() <= 3) endRound();
}
let ROUND_STEP = null;
function endRound() { G.on = false; ghud.style.display = 'none'; R.controls.enabled = true; const h = healthy(), st = h >= 11 ? 3 : h >= 8 ? 2 : h >= 5 ? 1 : 0; const K = G.R0;
  const lesson = K.kind === 'bac' ? "Contra els <b>bacteris</b>, l'<b>antibiòtic</b> és molt eficaç i els glòbuls blancs ajuden." : K.vax ? "Amb la <b>vacuna</b>, els <b>anticossos</b> ja estaven preparats i han neutralitzat cada virus de seguida." : `Contra els <b>virus</b>, l'antibiòtic <b>no fa res</b>${G.wasted ? ` (n'has gastat ${G.wasted} per res)` : ''}. Només et queden els glòbuls blancs... i els virus es multipliquen dins les cèl·lules.`;
  document.getElementById('chips').innerHTML = '<button class="ch" id="again">↻ Torna-ho a provar</button>'; document.getElementById('again').onclick = () => R.runStep(R.fes.indexOf(ROUND_STEP));
  ROUND_STEP.st.finish(`<b style="font-size:22px;color:var(--am)">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</b> · ${h} cèl·lules sanes de 12<br>${lesson}`); }
function roundStep(id) {
  const K = ROUNDS[id]; const step = { t: K.t, cam: { t: V(GX, 0, .9), r: 3.6, dir: V(0, 1.6, 1) },
    enter: () => { startRound(K); }, leave: () => { G.on = false; ghud.style.display = 'none'; cleanup(); CELLS.forEach(c => c.m.visible = false); R.controls.enabled = true; },
    custom: (R, St) => { step.st = St; ROUND_STEP = step; const chips = document.getElementById('chips');
      const draw = () => { chips.innerHTML = K.tools.map(k => `<button class="ch sm ${G.tool === k ? 'pick' : ''}" data-t="${k}">${TOOL[k][0]}${TOOL[k][1] ? ` · ${TOOL[k][1]}⚡` : ''}</button>`).join('') + (G.on ? '' : '<button class="ch" id="gstart" style="border-color:var(--am)">▶ Comença</button>');
        chips.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { if (b.dataset.t === 'vax') { if (G.on) { R.say('Massa tard: la vacuna s\'ha de posar <b>abans</b> de la infecció.'); return; } G.vax = true; R.ok("Vacunat! El sistema immunitari ja coneix aquest virus i té <b>anticossos</b> preparats."); G.tool = 'leu'; draw(); return; } G.tool = b.dataset.t; draw(); });
        const go = document.getElementById('gstart'); if (go) go.onclick = () => { G.on = true; R.controls.enabled = false; ghud.style.display = 'flex'; R.say(K.vax && !G.vax ? 'Sense vacuna...' : ''); draw(); }; };
      R.say(K.kind === 'bac' ? "Glòbul blanc: persegueix i es menja microbis. Antibiòtic: mata els bacteris d'una zona." : K.vax ? 'Pots vacunar ara, abans de començar.' : 'Pensa bé quina defensa serveix contra els virus.'); draw(); } };
  return step;
}
R.renderer.domElement.addEventListener('pointerdown', e => { if (!G.on) return; e.stopImmediatePropagation(); const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), R.camera); const p = new THREE.Vector3(); if (!ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), p)) return; if (Math.hypot(p.x - GX, p.z) > GR + .3) return;
  const cost = TOOL[G.tool][1]; if (G.energy < cost) { R.say('<b style="color:var(--rd)">No tens prou energia.</b> Espera que es recarregui.'); return; } G.energy -= cost;
  if (G.tool === 'leu') { const l = take('leu', mkL); l.position.set(p.x, .3, p.z); l.userData.life = 12; l.userData.eat = 0; l.scale.setScalar(.01); tween(300, k => l.scale.setScalar(k)); G.leus.push(l); }
  else if (G.tool === 'anti') { AREA.position.set(p.x, .03, p.z); AREA.visible = true; G.areaT = 3; if (G.kind === 'vir') { G.wasted++; R.say("<b style=\"color:var(--rd)\">L'antibiòtic no fa res als virus!</b>"); } } }, true);
R.on(tick); R.G = G;
R.onReset(() => { G.on = false; ghud.style.display = 'none'; cleanup(); CELLS.forEach(c => c.m.visible = false); });
R.fes = [ roundStep('r1'), roundStep('r2'), roundStep('r3'),
  { t: "Últim repte: quin és el millor remei?", cam: CAM_LAB, choice: [
    { q: "La Marta té la grip (virus).", o: ['Repòs i el que digui el metge', 'Antibiòtics que sobraven a casa', 'Un antifúngic'], a: 'Repòs i el que digui el metge', e: "La grip és un virus: els antibiòtics no hi fan res. Es pot prevenir amb la vacuna." },
    { q: "En Pau té una infecció d'orella causada per bacteris.", o: ['Antibiòtic receptat pel metge', 'Antibiòtic que li va sobrar al germà', 'Res, els bacteris no fan mal'], a: 'Antibiòtic receptat pel metge', e: "Sempre el que recepta el metge, la dosi i els dies que diu: si no, els bacteris es poden tornar <b>resistents</b>." },
    { q: "En Joan té peu d'atleta (un fong).", o: ['Un antifúngic', 'Un antibiòtic', 'Una vacuna'], a: 'Un antifúngic', e: "Contra els fongs hi ha medicaments <b>antifúngics</b>." },
    { q: "Volem evitar emmalaltir de xarampió.", o: ['Vacunar-se', 'Prendre antibiòtics cada dia', 'Rentar la roba amb lleixiu'], a: 'Vacunar-se', e: "La vacuna prepara les defenses abans d'emmalaltir." },
  ] },
];
R.quiz = [
  { q: "Per què un virus necessita una cèl·lula?", o: ["Perquè no té els mecanismes per fabricar còpies de si mateix", "Perquè li agrada la calor del cos", "Perquè s'alimenta de glucosa"], a: 0, e: "Fora d'una cèl·lula, un virus no pot fer res: no és una cèl·lula." },
  { q: "Què fa una vacuna?", o: ["Ensenya el sistema immunitari a reconèixer un microbi", "Mata tots els virus que tens", "És un antibiòtic més fort"], a: 0, e: "Prevé: el cos aprèn a reconèixer el microbi abans de trobar-lo." },
  { q: "Per què no s'han de prendre antibiòtics que han sobrat a casa sense que t'ho digui el metge?", o: ["Poden no servir i els bacteris es poden tornar resistents", "Perquè caduquen en una setmana", "Perquè els antibiòtics només serveixen per als virus"], a: 0, e: "Mal usats, els antibiòtics creen bacteris resistents." },
];
R.obs = { types: [
  { n: 'Cos', list: ['virus', 'cel', 'leuco', 'bact'], title: 'El cos per dins', intro: 'Microbis i defenses.', enter: () => { resetCell(); resetLeu(); } },
  { n: 'Laboratori', cam: CAM_LAB, list: ['placaB', 'placaV', 'disc', 'vacuna'], title: 'Laboratori', intro: 'Plaques de Petri, antibiòtic i vacuna.' },
] };
R.start();
