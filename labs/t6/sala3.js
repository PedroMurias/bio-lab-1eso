import { room, V, THREE, canvasTex } from '../../lib/room.js?v=11';
import { realify } from '../../lib/real.js';
import { grain, organic } from '../../lib/bio3d.js';
import { flowerCut, flowerHead, pm } from '../../lib/plants.js';
import { hud, retry, stars } from '../../lib/games.js';

const INFO = {
  sepals: { n: 'Sèpals', d: "Fulletes verdes que protegeixen la flor quan encara és un botó. Tots junts formen el <b>calze</b>.", col: '#5aa83a', r: 1.6 },
  petals: { n: 'Pètals', d: "De colors i sovint amb perfum per <b>atreure els insectes</b>. Tots junts formen la <b>corol·la</b>.", col: '#f07aa8', r: 1.8 },
  estams: { n: 'Estams', g: 'Part masculina', d: "Un fil (filament) acabat en una bosseta (<b>antera</b>) plena de <b>grans de pol·len</b>, que contenen les cèl·lules sexuals masculines.", col: '#f0b020', r: 1.4 },
  estigma: { n: 'Estigma', g: 'Part femenina (pistil)', d: "La punta enganxosa del <b>pistil</b>, on s'enganxa el pol·len.", col: '#c8e04a', r: 1.2 },
  ovari: { n: 'Ovari', g: 'Part femenina (pistil)', d: "La base inflada del pistil. A dins hi ha els <b>òvuls</b> amb les cèl·lules sexuals femenines. L'ovari es convertirà en el <b>fruit</b>.", col: '#8ad06a', r: 1.2 },
  abella: { n: 'Abella', d: "Va de flor en flor a buscar nèctar i, sense voler, <b>transporta el pol·len</b>.", col: '#f0c020', r: 1.2 },
  pollen: { n: 'Gra de pol·len', col: '#ffd040' },
};
const R = room({
  unit: 't6', sala: 'sala3', unitName: 'Les plantes', title: 'La flor i el fruit',
  how: ['Una flor gegant tallada per la meitat.', 'Pol·linitza la flor i fes créixer el fruit.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: totes les parts de la flor.'],
  bg: 0x101614, info: INFO, view: { t: V(0, .8, 0), r: 1.9, dir: V(.2, .4, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x101614, 12, 26);
const ground = mesh(null, new THREE.CylinderGeometry(3, 3.2, .2, 64), { color: 0x3a5a2a, roughness: .95, bumpMap: grain, bumpScale: 3 }); ground.position.y = -1.6;
const FS = 2.2;
const F = flowerCut({ s: FS }); F.position.y = 0; W.add(F);
const FP = F.userData.parts;
R.part('sepals', FP.sepals); R.part('petals', FP.petals); R.part('estams', FP.estams); FP.antera.traverse(m => { if (m.isMesh) m.userData.part = 'estams'; });
R.part('estigma', FP.estigma); R.part('ovari', FP.ovari); FP.ovuls.traverse(m => { if (m.isMesh) m.userData.part = 'ovari'; }); FP.estil.traverse(m => { if (m.isMesh) m.userData.part = 'estigma'; });
FP.sepals.userData.anchor = FP.sepals.children[1]; FP.petals.userData.anchor = FP.petals.children[0]; FP.estams.userData.anchor = FP.antera.children[2]; FP.estigma.userData.dy = .15; FP.ovari.userData.dy = .1;
const lab = (k, dy) => { R.objs[k].userData.dy = dy; };
lab('sepals', .1); lab('petals', .15); lab('estams', .12);
// segona flor petita
const F2 = flowerHead({ petal: 0xf07aa8, s: 2.2 }); F2.position.set(-2.2, .4, -1); W.add(F2); const st2 = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 2, 10), pm(0x4a9a2a)); st2.position.set(-2.2, -.6, -1); W.add(st2);
// abella
const bee = new THREE.Group(); { const stripes = canvasTex(128, 64, (g, w, h) => { for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? '#1a1408' : '#f0b818'; g.fillRect(x, 0, 16, h); } });
  const body = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16).scale(1.6, 1, 1), new THREE.MeshPhysicalMaterial({ map: stripes, roughness: .6, sheen: 1, sheenColor: new THREE.Color(0xffe0a0) })); body.castShadow = true; bee.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 12), pm(0x1a1408)); head.position.x = .22; bee.add(head);
  const wm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .8, roughness: .1, transparent: true, opacity: .5, side: THREE.DoubleSide, iridescence: .8 });
  bee.userData.wings = []; for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.14, 20).scale(1.3, .6, 1), wm); w.position.set(0, .1, s * .08); w.rotation.x = -Math.PI / 2 + s * .4; bee.add(w); bee.userData.wings.push(w); }
  const pb = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), pm(0xffd040, { roughness: 1 })); pb.position.set(0, -.1, 0); pb.visible = false; bee.add(pb); bee.userData.pollen = pb; }
realify(bee, 'abella').then(h => { if (!h) return; const m = bee.userData.pollen.material; m.colorWrite = true; m.depthWrite = true; m.transparent = false; });
bee.position.set(1.6, 1.4, .6); W.add(bee); R.part('abella', bee);
// gra de pol·len arrossegable
const pol = new THREE.Mesh(organic(new THREE.IcosahedronGeometry(.07, 3), .015, 30), pm(0xffd040, { roughness: .9, bumpScale: 2 })); pol.castShadow = true; W.add(pol); R.part('pollen', pol); pol.visible = false; pol.userData.grab = .35; pol.userData.dy = .2;
const antPos = () => R.wpos(FP.antera.children[2]);
// tub pol·línic
const tubeM = new THREE.MeshBasicMaterial({ color: 0xfff080 }); let ptube = null;
function growTube(k) { if (ptube) { W.remove(ptube); ptube.geometry.dispose(); } const a = R.wpos(FP.estigma), b = R.wpos(FP.ovuls.children[2]); const pts = [a, a.clone().lerp(b, .5).add(V(.02, 0, .03)), b]; const c = new THREE.CatmullRomCurve3(pts); const n = Math.max(2, Math.floor(k * 40)); ptube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => c.getPoint(i / n * k))), 30, .006 * FS, 6), tubeM); W.add(ptube); }
// fruit (préssec) que creix
const fruit = new THREE.Group(); fruit.position.copy(FP.ovari.children[0].position).multiplyScalar(FS); W.add(fruit); fruit.visible = false;
const peachM = pm(0xf09a4a, { roughness: .6, sheen: 1, sheenColor: new THREE.Color(0xffc0a0), bumpMap: null });
const peach = new THREE.Mesh(new THREE.SphereGeometry(.4, 40, 24, Math.PI, Math.PI), peachM); fruit.add(peach); const pulp = new THREE.Mesh(new THREE.CircleGeometry(.39, 40), pm(0xf8c060, { roughness: .4 })); fruit.add(pulp);
const pit = new THREE.Mesh(organic(new THREE.SphereGeometry(.13, 24, 16).scale(.8, 1.1, .8), .02, 20), pm(0x8a4a2a, { roughness: .9, bumpScale: 4 })); pit.position.z = .02; fruit.add(pit);
let grow = 0;
function setGrow(k) { grow = k; FP.petals.children.forEach((p, i) => { p.visible = k < .25 + i * .05; }); FP.estams.visible = FP.antera.visible = k < .35; FP.estigma.visible = k < .4; FP.estil.visible = k < .4; FP.sepals.scale.setScalar(1 - k * .3); fruit.visible = k > .3; fruit.scale.setScalar(Math.max(.01, (k - .3) / .7)); FP.ovari.visible = FP.ovuls.visible = k <= .3; if (ptube) ptube.visible = k < .3; }
let beeMode = 'fly';
R.on((dt, t) => { bee.userData.wings.forEach((w, i) => w.rotation.z = Math.sin(t * 60) * .5 * (i ? 1 : -1)); if (beeMode === 'fly') { bee.position.set(Math.cos(t * .5) * 1.8, 1.3 + Math.sin(t * 1.3) * .15, Math.sin(t * .5) * 1.1 + .3); bee.rotation.y = -t * .5 - Math.PI / 2; } });
async function beeVisit() { beeMode = 'go'; const p0 = bee.position.clone(), a = R.wpos(FP.estams).add(V(.1, .2, 0)); await R.moveTo(bee, a, 1200); bee.userData.pollen.visible = true; R.say("L'abella busca nèctar i s'empolvora de <b>pol·len</b>..."); await R.wait(900); const b = F2.position.clone().add(V(0, .25, 0)); await R.moveTo(bee, b, 1500); R.say("...i el deixa a l'<b>estigma</b> d'una altra flor: <b>pol·linització</b>."); await R.wait(900); bee.userData.pollen.visible = false; beeMode = 'fly'; }
R.onReset(() => { setGrow(0); pol.visible = false; if (ptube) { W.remove(ptube); ptube = null; } beeMode = 'fly'; bee.userData.pollen.visible = false; });

R.mira = [
  { t: "Una flor gegant, tallada per la meitat.", d: "La flor és l'òrgan de la <b>reproducció sexual</b> de les plantes amb flor.", btn: 'Comencem' },
  { tap: ['sepals', 'petals'], t: "Toca els sèpals (verds) i els pètals (rosa).", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'estams', t: "Toca un estam: un fil amb una bosseta groga.", ok: `<b>Estams.</b> ${INFO.estams.d}` },
  { tap: ['estigma', 'ovari'], t: "Al centre hi ha el <b>pistil</b>. Toca'n la punta i la base.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "Com arriba el pol·len a una altra flor?", custom: (R, S) => R.btn('▶ Segueix l\'abella', async () => { await beeVisit(); S.finish("Insectes, vent o ocells porten el pol·len d'una flor a l'estigma d'una altra.", 'Següent'); }) },
  { t: "<b>Pol·linització</b>: el pol·len arriba a l'estigma. <b>Fecundació</b>: dins de l'òvul s'uneixen les cèl·lules sexuals.", d: "Després, l'òvul es fa <b>llavor</b> i l'ovari es fa <b>fruit</b>.", btn: 'Anem als reptes →' },
];
/* ── JOC: PILOTA L'ABELLA ── */
const MX = 16, MR = 3.2;
const meadow = mesh(null, organic(new THREE.CylinderGeometry(MR, MR + .1, .3, 72, 2), .02, 3), { color: 0x4a7a2a, roughness: 1, bumpMap: grain, bumpScale: 3 }); meadow.position.set(MX, -.15, 0);
{ const L = new THREE.DirectionalLight(0xfff4e0, 1.4); L.position.set(MX + 2, 6, 3); L.target.position.set(MX, 0, 0); L.castShadow = true; L.shadow.camera.left = L.shadow.camera.bottom = -4; L.shadow.camera.right = L.shadow.camera.top = 4; W.add(L, L.target); }
const SPC = { rosella: [0xe03030, 'Rosella'], romani: [0x8a7ae0, 'Romaní'], margarida: [0xf4f0e0, 'Margarida'] };
const MF = []; const sp = Object.keys(SPC);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + (i % 2) * .2, r = 1.0 + (i % 3) * .75; const k = sp[i % 3]; const g = new THREE.Group(); g.position.set(MX + Math.cos(a) * r, 0, Math.sin(a) * r * .85); W.add(g);
  const h = .35 + (i % 4) * .08; const st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, h, 6).translate(0, h / 2, 0), pm(0x4a8a3a)); g.add(st); const fh = flowerHead({ petal: SPC[k][0], s: .8 }); fh.position.y = h; g.add(fh);
  const fr = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), pm(k === 'rosella' ? 0x6a8a3a : k === 'romani' ? 0x5a4a3a : 0xb8a050)); fr.position.y = h + .02; fr.visible = false; g.add(fr);
  MF.push({ g, k, h, fh, fr, done: false, top: V(g.position.x, h + .05, g.position.z) }); }
const B2 = bee.clone(); B2.scale.setScalar(1.4); B2.userData.wings = B2.children.filter(c => c.geometry?.type === 'CircleGeometry'); B2.userData.pb = B2.children.find(c => c.geometry?.type === 'SphereGeometry' && c.position.y < -.05); B2.visible = false; W.add(B2);
const BH = hud();
const BZ = { on: false, t: 0, n: 0, goal: 6, en: 1, carry: null, tgt: null, land: null, landT: 0, wrong: 0 };
let BZ_STEP = null;
function bzReset() { Object.assign(BZ, { on: false, t: 60, n: 0, en: 1, carry: null, tgt: null, land: null, landT: 0, wrong: 0 }); MF.forEach(f => { f.done = false; f.fh.visible = true; f.fr.visible = false; f.fh.scale.setScalar(1); }); B2.position.set(MX, .9, 1.8); B2.visible = true; B2.userData.pb.visible = false; }
function bzHud() { const bar = v => `<span style="display:inline-block;width:60px;height:9px;border-radius:5px;background:#203034;vertical-align:middle"><span style="display:block;height:100%;width:${Math.round(v * 100)}%;background:${v < .25 ? '#ff7a6a' : '#ffc65c'};border-radius:5px"></span></span>`;
  BH.set(`<span>🌸 ${BZ.n}/${BZ.goal} pol·linitzades</span><span>Nèctar ${bar(BZ.en)}</span><span>${BZ.carry ? `Pol·len: <b style="color:#${SPC[BZ.carry][0].toString(16).padStart(6, '0')}">${SPC[BZ.carry][1]}</b>` : 'Sense pol·len'}</span><span>⏱ ${Math.max(0, Math.ceil(BZ.t))}</span>`); }
R.on((dt, t) => { if (!BZ.on) return; dt = Math.min(dt, .05); BZ.t -= dt; B2.userData.wings.forEach((w, i) => w.rotation.z = Math.sin(t * 60) * .5 * (i ? 1 : -1));
  const p = B2.position; let moving = false;
  if (BZ.tgt) { const d = V(BZ.tgt.x - p.x, 0, BZ.tgt.z - p.z); const L = d.length(); if (L > .05) { moving = true; const sp = BZ.en > 0 ? 1.6 : .5; d.multiplyScalar(Math.min(L, sp * dt) / L); p.add(d); B2.rotation.y = -Math.atan2(d.z, d.x); } }
  const near = MF.find(f => !f.done && Math.hypot(f.top.x - p.x, f.top.z - p.z) < .22);
  const ty = near ? near.top.y + .12 : .9; p.y += (ty + Math.sin(t * 5) * .03 - p.y) * Math.min(1, dt * 4);
  BZ.en = Math.max(0, BZ.en - dt * (moving ? .045 : .015));
  if (near && !moving) { if (BZ.land !== near) { BZ.land = near; BZ.landT = 0; } BZ.landT += dt; if (BZ.landT > .7) { BZ.landT = -99; visit(near); } } else if (!near) BZ.land = null;
  if (BZ.n >= BZ.goal || BZ.t <= 0) return bzEnd(); bzHud(); });
function visit(f) { BZ.en = Math.min(1, BZ.en + .35);
  if (BZ.carry === f.k) { f.done = true; BZ.n++; BZ.carry = null; B2.userData.pb.visible = false; tween(900, k => { f.fh.scale.setScalar(1 - k * .9); f.fr.visible = k > .4; f.fr.scale.setScalar(Math.max(.01, (k - .4) / .6)); }).then(() => f.fh.visible = false); R.say(`✓ <b>${SPC[f.k][1]} pol·linitzada!</b> El pol·len d'una flor de la <b>mateixa espècie</b> ha arribat a l'estigma: es formarà un fruit.`); return; }
  if (BZ.carry && BZ.carry !== f.k) { BZ.wrong++; R.say(`<b style="color:var(--rd)">Pol·len de ${SPC[BZ.carry][1].toLowerCase()} en una ${SPC[f.k][1].toLowerCase()}?</b> No serveix: ha de ser de la mateixa espècie. Ara l'abella s'empolvora de pol·len nou.`); }
  else R.say(`🍯 Nèctar! I l'abella s'ha empolvorat de pol·len de <b>${SPC[f.k][1].toLowerCase()}</b>. Porta'l a una altra flor <b>igual</b>.`);
  BZ.carry = f.k; B2.userData.pb.visible = true; B2.userData.pb.material = pm(SPC[f.k][0] === 0xf4f0e0 ? 0xf0d040 : 0xffd040, { roughness: 1 }); }
function bzEnd() { BZ.on = false; BH.hide(); R.controls.enabled = true; retry(R, BZ_STEP); const st = BZ.n >= BZ.goal ? (BZ.wrong <= 1 ? 3 : 2) : BZ.n >= 3 ? 1 : 0;
  BZ_STEP.st.finish(`${stars(st)} · ${BZ.n} flors pol·linitzades<br>L'abella hi va pel <b>nèctar</b> i, sense voler, transporta <b>pol·len</b> d'una flor a l'<b>estigma</b> d'una altra de la <b>mateixa espècie</b>. Així les plantes es poden reproduir i fer fruits.`, 'Següent →'); }
const ndc = e => { const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), R.camera); const q = V(); return ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -.5), q) ? q : null; };
let bzDown = false; const cv2 = R.renderer.domElement;
cv2.addEventListener('pointerdown', e => { if (!BZ.on) return; e.stopImmediatePropagation(); bzDown = true; BZ.tgt = ndc(e); }, true);
cv2.addEventListener('pointermove', e => { if (BZ.on && bzDown) BZ.tgt = ndc(e); }, true);
addEventListener('pointerup', () => { bzDown = false; });
function beeStep() { const step = { t: "<b>Pilota l'abella.</b> Arrossega el dit per volar i atura't sobre una flor per beure nèctar. Pol·linitza <b>6 flors</b>!", cam: { t: V(MX, -.3, .5), r: 3.7, dir: V(0, 1.5, 1) },
  enter: () => { bzReset(); bee.visible = false; }, leave: () => { BZ.on = false; BH.hide(); R.controls.enabled = true; B2.visible = false; bee.visible = true; },
  custom: (R, St) => { step.st = St; BZ_STEP = step; bzReset(); const chips = document.getElementById('chips'); chips.innerHTML = '<button class="ch" id="bzgo" style="border-color:var(--am)">▶ A volar!</button>';
    document.getElementById('bzgo').onclick = () => { BZ.on = true; R.controls.enabled = false; BH.show(); chips.innerHTML = ''; R.say("Hi ha tres espècies: <b>roselles</b> (vermelles), <b>romaní</b> (lila) i <b>margarides</b> (blanques)."); }; } };
  return step; }
R.BZ = BZ; R.MF = MF; R.B2 = B2;
R.onReset(() => { BZ.on = false; BH.hide(); B2.visible = false; bee.visible = true; });
R.fes = [ beeStep(),
  { t: "Pol·linitza tu la flor. Arrossega el gra de pol·len des de l'antera fins a l'estigma.", enter: () => { pol.visible = true; pol.position.copy(antPos()).add(V(0, .05, 0)); pol.userData.home = pol.position.clone(); },
    drag: { items: 'pollen', to: 'estigma', r: .25, y: 1.2, lift: .05,
      onDrop: async (R, k, ob) => { await R.moveTo(ob, R.wpos(FP.estigma).add(V(0, .06, 0)), 300); R.say("Pol·linització feta! Ara el pol·len fa créixer un <b>tub</b> cap a l'òvul..."); await tween(2200, k => growTube(k)); },
      ok: "<b>✓ Fecundació!</b> El tub pol·línic ha portat la cèl·lula masculina fins a l'òvul." } },
  { t: "Fes passar les setmanes i mira què passa amb la flor.", slider: { min: 0, max: 100, step: 1, val: 0, fmt: v => `${Math.round(v / 100 * 12)} setmanes`, on: (R, v) => setGrow(v / 100), goal: v => v >= 98, ok: "<b>✓ Un préssec!</b> Els pètals han caigut, l'<b>ovari</b> s'ha convertit en el <b>fruit</b> i l'<b>òvul</b> en la <b>llavor</b> (dins del pinyol)." } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Quina diferència hi ha entre la pol·linització i la fecundació?", o: ["La pol·linització porta el pol·len a l'estigma; la fecundació uneix les cèl·lules sexuals dins de l'òvul", 'Són el mateix', 'La fecundació passa abans'], a: "La pol·linització porta el pol·len a l'estigma; la fecundació uneix les cèl·lules sexuals dins de l'òvul", e: "Primer pol·linització, després fecundació." },
    { q: "Si un pesticida elimina les abelles d'una zona de fruiters, què passarà?", o: ['Hi haurà menys pol·linització i menys fruits', 'Hi haurà més fruits', 'No canviarà res'], a: 'Hi haurà menys pol·linització i menys fruits', e: "Sense pol·linitzadors, moltes flors no es fecunden." },
    { q: "La Martina talla un préssec: pell, polpa i pinyol. De quina part de la flor ve la polpa?", o: ["De l'ovari", 'Dels pètals', 'De l\'estigma'], a: "De l'ovari", e: "El fruit és l'ovari madur." },
  ] },
];
R.quiz = [
  { q: "Per què moltes flors pol·linitzades per insectes tenen pètals de colors i nèctar?", o: ['Per atreure els insectes que transporten el pol·len', 'Per fer la fotosíntesi', 'Per protegir-se del fred'], a: 0, e: "Colors, perfum i nèctar són un reclam." },
  { q: "Què vol dir la paraula «angiosperma»?", o: ['Llavor dins d\'un recipient (el fruit)', 'Planta sense flors', 'Llavor nua'], a: 0, e: "Angio = recipient; sperma = llavor." },
  { q: "Les llavors del pi tenen una ala prima i lleugera. Com es dispersen?", o: ['Pel vent', 'Pels animals', "Per l'aigua"], a: 0, e: "L'ala les fa planar." },
];
R.obs = { title: 'La flor', intro: 'Toca cada part.', list: ['sepals', 'petals', 'estams', 'estigma', 'ovari', 'abella'] };
R.start();
