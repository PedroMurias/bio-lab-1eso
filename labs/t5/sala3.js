import { room, V, THREE, canvasTex } from '../../lib/room.js';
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
R.fes = [
  { t: "Repte 1: posa un disc d'antibiòtic al mig de la placa amb <b>bacteris</b>.", cam: CAM_LAB, drag: { items: 'disc', to: 'placaB', r: .75, y: .02, lift: .3,
    onDrop: async (R, k, ob) => { await R.moveTo(ob, V(ob.position.x, .085, ob.position.z), 250); const lp = pB.worldToLocal(ob.getWorldPosition(V())); haloAt = [256 + lp.x / .9 * 236, 256 + lp.z / .9 * 236]; R.say('Passen 24 hores...'); await tween(2200, k => { halo = k * 120; redrawB(); }, k => k); },
    ok: "<b>✓ Al voltant del disc s'ha fet un cercle net:</b> l'antibiòtic ha matat els bacteris. Això és un <b>halo d'inhibició</b>." } },
  { t: "Repte 2: i amb els <b>virus</b>? Posa l'altre disc a la placa de virus.", cam: CAM_LAB, drag: { items: 'disc2', to: 'placaV', r: .75, y: .02, lift: .3,
    onDrop: async (R, k, ob) => { await R.moveTo(ob, V(ob.position.x, .085, ob.position.z), 250); R.say('Passen 24 hores...'); await wait(1600); },
    ok: "<b>No ha canviat res!</b> Les cèl·lules continuen infectades (punts foscos). Els <b>antibiòtics no maten virus</b>: per això no serveixen per a la grip." } },
  { t: "Repte 3: quin és el millor remei?", cam: CAM_LAB, choice: [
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
