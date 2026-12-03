import { room, V, THREE, tray } from '../../lib/room.js?v=11';
import { planet, sun, moon, starfield, orbit, PLANETS } from '../../lib/space.js';
import { glowTex } from '../../lib/bio3d.js';
import { hud, retry, stars } from '../../lib/games.js';

const INFO = {
  terra: { n: 'La Terra', d: "El nostre planeta. La Lluna és a <b>384.000 km</b>: la llum hi arriba en poc més d'1 segon.", col: '#4a8ad0', r: 2 },
  lluna: { n: 'La Lluna', d: "El nostre satèl·lit, a 384.000 km.", col: '#cccccc', r: 1 },
  sol: { n: 'El Sol', g: 'Una estrella', d: "La llum del Sol tarda <b>8 minuts</b> a arribar a la Terra (150 milions de km).", col: '#ffc040', r: 4 },
  proxima: { n: 'Pròxima Centauri', g: 'Estrella més propera', d: "L'estrella més propera al Sol, a <b>4,2 anys llum</b>: la seva llum tarda 4 anys i 2 mesos a arribar-nos. <b>No</b> és del sistema solar.", col: '#ff7a5a', r: 3 },
  sirius: { n: 'Sírius', g: 'Estrella', d: "L'estrella més brillant del cel nocturn, a <b>8,6 anys llum</b>.", col: '#cfe0ff', r: 3 },
  galaxia: { n: 'La Via Làctia', g: 'La nostra galàxia', d: "Una <b>galàxia</b> espiral amb uns 200.000 milions d'estrelles. Fa 100.000 anys llum d'un extrem a l'altre. El Sol és en un dels braços.", col: '#cfd8ff', r: 12 },
  sol2: { n: 'El Sol', g: 'Una estrella més', d: "Vist de lluny, el Sol és <b>una estrella com les altres</b>.", col: '#ffc040', r: 3 },
  nosaltres: { n: 'Som aquí', d: "El Sol, en un braç de la <b>Via Làctia</b>, a uns 26.000 anys llum del centre.", col: '#ffc65c', r: 4 },
  andromeda: { n: 'Andròmeda', g: 'Galàxia veïna', d: "La galàxia gran més propera, a <b>2,5 milions d'anys llum</b>. Es pot veure a ull nu en una nit molt fosca.", col: '#ffd8b0', r: 8 },
  univers: { n: "L'Univers", d: "Milers de milions de galàxies. Tot plegat és l'<b>Univers</b>: tot l'espai, la matèria i l'energia.", col: '#b0a0ff', r: 30 },
};
const R = room({
  unit: 't1', sala: 'sala4', unitName: "La Terra a l'Univers", title: "L'Univers",
  how: ["Un viatge de la Terra fins a les galàxies.", "Ordena per mida i classifica astres.", "Tres preguntes per guanyar el segell.", "Mode lliure: salta entre escales."],
  bg: 0x01030a, info: INFO, scene: { ao: false, bloom: .25 }, maxPolar: 1.55,
  view: { t: V(0, 0, 0), r: 3, dir: V(.2, .5, 1) },
});
const { W, scene, tween } = R;
scene.environment = null; R.hemi.intensity = .02; R.key.intensity = 0; R.rim.intensity = 0; scene.add(new THREE.AmbientLight(0x30384a, .3));
scene.add(starfield(3000, 150));
const LV = [];
const lev = () => { const g = new THREE.Group(); g.visible = false; W.add(g); LV.push(g); return g; };
const glow = (col, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(s); return sp; };
const textSprite = (txt, col = '#d7eeea') => { const cv = document.createElement('canvas'), g0 = cv.getContext('2d'); g0.font = '600 40px Space Grotesk, sans-serif'; const w = Math.ceil(g0.measureText(txt).width) + 40; cv.width = w; cv.height = 64; const g = cv.getContext('2d'); g.font = '600 40px Space Grotesk, sans-serif'; g.fillStyle = col; g.textAlign = 'center'; g.fillText(txt, w / 2, 46); const t = new THREE.CanvasTexture(cv); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(w / 64 * .22, .22, 1); return sp; };
const dash = (a, b, col = 0x8ab0c0) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineDashedMaterial({ color: col, dashSize: .12, gapSize: .08, transparent: true, opacity: .7 })); l.computeLineDistances(); return l; };

// 0 · Terra i Lluna
const L0 = lev(); { const dl = new THREE.DirectionalLight(0xfff4e0, 3); dl.position.set(10, 2, 5); L0.add(dl); dl.target.position.set(0, 0, 0); L0.add(dl.target);
  const E = planet('terra', { r: .5, seg: 96 }); E.position.x = -1.1; L0.add(E); R.part('terra', E); const M = moon(.14); M.position.x = 1.6; L0.add(M); R.part('lluna', M);
  L0.add(dash(V(-.55, 0, 0), V(1.42, 0, 0))); const t = textSprite('384.000 km · 1,3 segons-llum'); t.position.set(.25, -.35, 0); L0.add(t); }
// 1 · sistema solar
const L1 = lev(); { const S = sun(.5); S.userData.light.intensity = 25; L1.add(S); R.part('sol', S); ['mercuri', 'venus', 'terra', 'mart', 'jupiter', 'saturn', 'ura', 'neptu'].forEach((k, i) => { const a = PLANETS[k].a * .38; L1.add(orbit(a, 0x6a9ab0, .3)); const p = planet(k, { r: PLANETS[k].r * .55, seg: 32 }); const th = i * 1.3 + .5; p.position.set(Math.cos(th) * a, 0, -Math.sin(th) * a); L1.add(p); });
  const t = textSprite('La llum del Sol tarda 8 minuts a arribar a la Terra'); t.scale.multiplyScalar(1.6); t.position.set(0, -.9, 2.2); L1.add(t); }
// 2 · estrelles veïnes
const L2 = lev(); { const s0 = new THREE.Group(); s0.add(glow(0xffd070, .9)); s0.add(new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }))); L2.add(s0); s0.position.set(-1.6, 0, 0); R.part('sol2', s0);
  const px = new THREE.Group(); px.add(glow(0xff6a4a, .6)); px.add(new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 8), new THREE.MeshBasicMaterial({ color: 0xff9a7a }))); px.position.set(1.4, .2, -.3); L2.add(px); R.part('proxima', px);
  const si = new THREE.Group(); si.add(glow(0xbfd8ff, 1.1)); si.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 8), new THREE.MeshBasicMaterial({ color: 0xeaf2ff }))); si.position.set(.6, -.4, -2.4); L2.add(si); R.part('sirius', si);
  L2.add(dash(V(-1.6, 0, 0), V(1.4, .2, -.3))); const t = textSprite('4,2 anys llum'); t.position.set(-.1, .4, -.15); L2.add(t);
  const t2 = textSprite('Sol'); t2.position.set(-1.6, -.35, 0); L2.add(t2); }
// 3 · Via Làctia
const L3 = lev(); const GAL = (n, R0, arms, cols, spin = .5) => { const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const core = Math.random() < .25; let r, a; if (core) { r = Math.pow(Math.random(), 2) * R0 * .25; a = Math.random() * 6.28; } else { r = Math.pow(Math.random(), .8) * R0; const arm = Math.floor(Math.random() * arms); a = arm / arms * Math.PI * 2 + r / R0 * 5 * spin + (Math.random() - .5) * .5; } const th = (Math.random() - .5) * .06 * R0 * (core ? 2 : 1) * (1 - r / R0 * .7); p.set([Math.cos(a) * r, th, Math.sin(a) * r], i * 3); const col = new THREE.Color(core ? cols[0] : Math.random() < .3 ? cols[2] : cols[1]); c.set([col.r, col.g, col.b], i * 3); } geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.8, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); const g = new THREE.Group(); g.add(pts); const gl = glow(cols[0], R0 * .7); gl.material.opacity = .5; g.add(gl); return g; };
const MW = GAL(14000, 2.4, 4, [0xffe0b0, 0xbcd0ff, 0xffffff]); L3.add(MW); MW.rotation.x = .25; R.part('galaxia', MW);
const here = new THREE.Group(); here.position.set(1.4, .02, .5); MW.add(here); { const ring = new THREE.Mesh(new THREE.TorusGeometry(.12, .012, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffc65c })); ring.rotation.x = Math.PI / 2; here.add(ring); } R.part('nosaltres', here); here.userData.dy = .25;
// 4 · galàxies
const L4 = lev(); { const A = GAL(5000, 1.1, 2, [0xffe8c8, 0xffd8b0, 0xffffff], .7); A.position.set(1.2, .3, -.5); A.rotation.set(1.1, .3, .2); L4.add(A); R.part('andromeda', A);
  const mw = GAL(3000, .9, 4, [0xffe0b0, 0xbcd0ff, 0xffffff]); mw.position.set(-1.4, -.2, .4); mw.rotation.x = .4; L4.add(mw); const t = textSprite('Via Làctia'); t.position.set(-1.4, -.8, .4); L4.add(t);
  L4.add(dash(V(-1.4, -.2, .4), V(1.2, .3, -.5))); const t2 = textSprite('2,5 milions d\'anys llum'); t2.position.set(-.1, .3, 0); L4.add(t2);
  const far = new THREE.Group(); for (let i = 0; i < 40; i++) { const g = glow(new THREE.Color().setHSL(.08 + Math.random() * .6, .4, .7), .15 + Math.random() * .35); const a = Math.random() * 6.28, r = 3 + Math.random() * 6; g.position.set(Math.cos(a) * r, (Math.random() - .5) * 5, Math.sin(a) * r - 3); far.add(g); } L4.add(far); R.part('univers', far); far.userData.anchor = new THREE.Object3D(); far.add(far.userData.anchor); far.userData.anchor.position.set(0, 1.5, -2); }

const LVN = ['La Terra i la Lluna', 'El sistema solar', 'Les estrelles veïnes', 'La nostra galàxia', 'Les galàxies'];
const LVR = [2.6, 4.2, 3.2, 5, 4.6];
let cur = -1;
const lvlTag = document.createElement('div'); lvlTag.style.cssText = 'position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:8;font-weight:700;font-size:15px;color:var(--te);letter-spacing:.06em;text-transform:uppercase;pointer-events:none'; document.body.appendChild(lvlTag);
async function go(i, ms = 1400) {
  if (i === cur) return; const prev = LV[cur], next = LV[i], out = i > cur; cur = i; lvlTag.textContent = `${i + 1} / 5 · ${LVN[i]}`;
  next.visible = true; next.scale.setScalar(out ? 8 : .12);
  R.cam({ t: V(0, 0, 0), r: LVR[i], dir: V(.2, .5, 1) }, ms);
  await tween(ms, k => { next.scale.setScalar(out ? 8 + (1 - 8) * k : .12 + .88 * k); if (prev) prev.scale.setScalar(out ? 1 - k * .95 : 1 + k * 7); });
  if (prev) prev.visible = false; next.scale.setScalar(1);
}
R.on((dt) => { MW.rotation.y += dt * .03; L1.children.forEach(c => { if (c.userData.body) c.userData.body.rotation.y += dt * .3; }); });

/* classificar: dins o fora del sistema solar */
const CL = {}; const SORT = new THREE.Group(); W.add(SORT); SORT.visible = false;
const cItem = (k, ob) => { ob.userData.grab = .45; ob.userData.dy = .4; SORT.add(ob); R.part(k, ob); CL[k] = ob; };
INFO.cLluna = { n: 'La Lluna', col: '#ccc' }; INFO.cMart = { n: 'Mart', col: '#d06a3a' }; INFO.cCometa = { n: 'Cometa Halley', col: '#bfe8ff' }; INFO.cProx = { n: 'Pròxima Centauri', col: '#ff7a5a' }; INFO.cAndr = { n: 'Andròmeda', col: '#ffd8b0' }; INFO.cSirius = { n: 'Sírius', col: '#cfe0ff' };
cItem('cLluna', moon(.15)); cItem('cMart', planet('mart', { r: .18, seg: 32 }));
cItem('cCometa', (() => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.08, 1), new THREE.MeshStandardMaterial({ color: 0x9aa0a8, flatShading: true }))); const tail = new THREE.Mesh(new THREE.ConeGeometry(.12, .9, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); tail.rotation.z = Math.PI / 2; tail.position.x = .5; g.add(tail); g.add(glow(0xbfe8ff, .5)); return g; })());
cItem('cProx', (() => { const g = new THREE.Group(); g.add(glow(0xff6a4a, .7)); g.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 8), new THREE.MeshBasicMaterial({ color: 0xff9a7a }))); return g; })());
cItem('cAndr', (() => { const g = GAL(1500, .35, 2, [0xffe8c8, 0xffd8b0, 0xffffff], .7); g.rotation.x = 1.1; return g; })());
cItem('cSirius', (() => { const g = new THREE.Group(); g.add(glow(0xbfd8ff, .8)); g.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 8), new THREE.MeshBasicMaterial({ color: 0xeaf2ff }))); return g; })());
const sortDl = new THREE.DirectionalLight(0xffffff, 2.5); sortDl.position.set(3, 5, 4); SORT.add(sortDl);
const BINS = {}; [['dins', -1.4, 'DINS DEL SISTEMA SOLAR', '#ffc65c'], ['fora', 1.4, 'FORA DEL SISTEMA SOLAR', '#a8b0ff']].forEach(([k, x, l, c]) => { const g = tray(R, x, 1.2, new THREE.Color(c).getHex(), { w: 2.3, d: 1.4, y: -.5 }); SORT.add(g); BINS[k] = { obj: g, label: l, col: c, r: 1.2, dy: .4 }; });
function showSort(on) { SORT.visible = on; LV.forEach(l => l.visible = !on && LV.indexOf(l) === cur); lvlTag.style.display = on ? 'none' : ''; if (on) { Object.keys(CL).forEach((k, i) => { CL[k].position.set(-2.5 + i, -.3, -.6); CL[k].userData.placed = false; }); for (const b in BINS) BINS[b].n = 0; } }

R.onReset(() => { showSort(false); });
const START = () => { LV.forEach(l => { l.visible = false; l.scale.setScalar(1); }); cur = -1; go(0, 10); };
START();
const hop = (i) => ({ enter: async () => { if (cur !== i) await go(i); }, keepCam: true });
R.mira = [
  { t: "Comencem a casa: la Terra i la Lluna.", d: "Farem un viatge cap enfora. Per mesurar distàncies tan grans farem servir la <b>velocitat de la llum</b>: 300.000 km cada segon.", ...hop(0), btn: 'Allunya\'t →' },
  { t: "El <b>sistema solar</b>.", d: "La Terra és el tercer planeta. La llum del Sol tarda <b>8 minuts</b> a arribar-nos.", ...hop(1), btn: 'Allunya\'t →' },
  { tap: 'proxima', zoom: false, t: "Fora del sistema solar hi ha altres estrelles. Toca l'estrella vermella.", ...hop(2), ok: `<b>Pròxima Centauri.</b> ${INFO.proxima.d}`, d: "Un <b>any llum</b> és la distància que recorre la llum en un any: 9,5 bilions de km." },
  { tap: 'nosaltres', zoom: false, t: "Totes aquestes estrelles formen part d'una galàxia. Troba on som nosaltres.", ...hop(3), ok: `<b>Som aquí.</b> ${INFO.galaxia.d}` },
  { tap: 'andromeda', zoom: false, t: "I la nostra galàxia és una entre milers de milions. Toca la galàxia veïna.", ...hop(4), ok: `<b>Andròmeda.</b> ${INFO.andromeda.d}` },
  { t: "Terra → sistema solar → galàxia → <b>Univers</b>.", d: "L'Univers és <b>tot el que existeix</b>. Té uns <b>13.800 milions d'anys</b>.", ...hop(4), btn: 'Anem als reptes →' },
];
/* ── CONTRARELLOTGE: QUIN ÉS MÉS GRAN / MÉS LLUNY? ── */
const DUEL = [
  ['gran', ['🌍 La Terra', '🌕 La Lluna'], 0, "La Terra és unes 4 vegades més ampla que la Lluna."],
  ['gran', ['☀ El Sol', '🪐 Júpiter'], 0, "Al Sol hi cabrien uns 1.000 Júpiters."],
  ['gran', ['🌀 La Via Làctia', '☀ El sistema solar'], 0, "El sistema solar és un puntet dins la Via Làctia."],
  ['gran', ['🔴 Mart', '🌍 La Terra'], 1, "Mart és la meitat d'ample que la Terra."],
  ['lluny', ['☀ El Sol', '🌕 La Lluna'], 0, "La Lluna és a 1 segon llum; el Sol, a 8 minuts llum."],
  ['lluny', ['⭐ Pròxima Centauri', '🔵 Neptú'], 0, "Neptú és a 4 hores llum; Pròxima Centauri, a 4 anys llum."],
  ['lluny', ['🌀 Andròmeda', '⭐ Pròxima Centauri'], 0, "Andròmeda és una altra galàxia: a 2,5 milions d'anys llum."],
  ['gran', ['⭐ Betelgeuse', '☀ El Sol'], 0, "Betelgeuse és una supergegant vermella: si fos al lloc del Sol, arribaria més enllà de Mart."],
  ['lluny', ['🔴 Mart', '🪐 Saturn'], 1, "Saturn és molt més lluny: la llum hi tarda més d'una hora."],
  ['gran', ['🌀 Una galàxia', '✨ Una estrella'], 0, "Una galàxia té milers de milions d'estrelles."],
  ['lluny', ['🛰 L\'Estació Espacial', '🌕 La Lluna'], 1, "L'Estació Espacial és a només 400 km; la Lluna, a 384.000 km."],
  ['gran', ['🪐 Júpiter', '🌍 La Terra'], 0, "A Júpiter hi cabrien 1.300 Terres."],
  ['lluny', ['☀ El Sol', '⭐ Sírius'], 1, "Sírius és a 8,6 anys llum; el Sol, a 8 minuts llum."],
  ['gran', ['☄ Un cometa', '🌕 La Lluna'], 1, "El nucli d'un cometa fa uns pocs quilòmetres."],
];
const DH2 = hud();
const DU = { on: false, i: 0, order: [], ok: 0, streak: 0, best: 0, t: 0, lim: 4.5, lock: false };
let DU_STEP = null;
function duHud() { DH2.set(`<span>${DU.i + 1}/${DU.order.length}</span><span>✓ ${DU.ok}</span><span>Ratxa ${DU.streak}${DU.streak >= 3 ? ' 🔥' : ''}</span><span style="color:${DU.t < 1.5 ? '#ff7a6a' : '#e8fff9'}">⏱ ${Math.max(0, DU.t).toFixed(1)}</span>`); }
function duNext() { if (DU.i >= DU.order.length) return duEnd(); const [q, o] = DU.order[DU.i]; DU.t = DU.lim; DU.lock = false; const chips = document.getElementById('chips');
  R.say(`<span style="font-size:20px">Quin és més <b style="color:var(--am)">${q === 'gran' ? 'GRAN' : 'LLUNY de la Terra'}</b>?</span>`);
  chips.innerHTML = o.map((x, j) => `<button class="ch" data-du="${j}" style="font-size:18px;min-width:150px;padding:14px 16px">${x}</button>`).join(''); chips.querySelectorAll('[data-du]').forEach(b => b.onclick = () => duAns(+b.dataset.du)); duHud(); }
function duAns(j) { if (DU.lock || !DU.on) return; DU.lock = true; const [q, o, a, f] = DU.order[DU.i]; const ok = j === a;
  if (ok) { DU.ok++; DU.streak++; DU.best = Math.max(DU.best, DU.streak); DU.lim = Math.max(2.6, DU.lim - .15); } else DU.streak = 0;
  R.say(`${ok ? '<b style="color:var(--gr)">✓</b>' : j < 0 ? '<b style="color:var(--rd)">⏱ Temps!</b>' : '<b style="color:var(--rd)">✗</b>'} <b>${o[a]}</b>. ${f}`); document.getElementById('chips').innerHTML = ''; DU.i++; setTimeout(duNext, 1700); }
R.on(dt => { if (!DU.on || DU.lock) return; DU.t -= dt; if (DU.t <= 0) duAns(-1); else duHud(); });
function duEnd() { DU.on = false; DH2.hide(); retry(R, DU_STEP); const n = DU.order.length; const st = DU.ok >= n - 1 ? 3 : DU.ok >= n * .7 ? 2 : DU.ok >= n * .4 ? 1 : 0;
  DU_STEP.st.finish(`${stars(st)} · ${DU.ok}/${n} encerts · millor ratxa ${DU.best}<br>A l'Univers les mides i les distàncies són <b>enormes</b>: per això les mesurem amb la <b>velocitat de la llum</b> (anys llum).`, 'Següent →'); }
function duelStep() { const step = { t: "<b>Contrarellotge còsmic!</b> Tria el més gran o el més llunyà abans que s'acabi el temps. Com més encertes, més de pressa!", ...hop(3),
  leave: () => { DU.on = false; DH2.hide(); lvlTag.style.visibility = ''; },
  custom: (R, St) => { step.st = St; DU_STEP = step; lvlTag.style.visibility = 'hidden'; const chips = document.getElementById('chips'); chips.innerHTML = '<button class="ch" id="dugo" style="border-color:var(--am)">▶ Comença</button>';
    document.getElementById('dugo').onclick = () => { Object.assign(DU, { on: true, i: 0, ok: 0, streak: 0, best: 0, lim: 4.5, order: [...DUEL].sort(() => Math.random() - .5).map(d => { if (Math.random() < .5) return d; return [d[0], [d[1][1], d[1][0]], 1 - d[2], d[3]]; }) }); DH2.show(); duNext(); }; } };
  return step; }
R.DU = DU; R.duAns = duAns;
R.fes = [ duelStep(),
  { t: "Ordena de més petit a més gran.", ...hop(0), order: { items: ['La Terra', 'El sistema solar', 'La Via Làctia', "L'Univers"], onStep: async (R, i) => { await go([0, 1, 3, 4][i], 900); } } },
  { t: "Arrossega cada astre: és <b>dins</b> o <b>fora</b> del sistema solar?", cam: { t: V(0, -.3, .3), r: 3.6, dir: V(0, .8, 1), pz: 1.6 }, enter: () => showSort(true), leave: () => showSort(false), sort: {
    y: -.3, items: [{ k: 'cLluna', ans: 'dins', why: 'La Lluna gira al voltant de la Terra: és del sistema solar.' }, { k: 'cMart', ans: 'dins', why: 'Mart és un planeta del sistema solar.' }, { k: 'cCometa', ans: 'dins', why: 'Els cometes giren al voltant del Sol.' }, { k: 'cProx', ans: 'fora', why: 'És una altra estrella, a 4,2 anys llum.' }, { k: 'cAndr', ans: 'fora', why: 'És una altra galàxia!' }, { k: 'cSirius', ans: 'fora', why: 'Sírius és una altra estrella.' }],
    bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - 1) * .7, .3, 0)) } },
  { t: "Últim repte: distàncies.", ...hop(2), choice: [
    { q: "Què és un any llum?", o: ['La distància que recorre la llum en un any', 'El temps que tarda la Terra a fer una volta al Sol', 'Un any amb molts dies de sol'], a: 'La distància que recorre la llum en un any', e: "És una unitat de <b>distància</b>, no de temps." },
    { q: "Si Pròxima Centauri explotés avui, quan ho veuríem?", o: ["D'aquí a uns 4 anys", 'Ara mateix', "D'aquí a 8 minuts"], a: "D'aquí a uns 4 anys", e: "La seva llum tarda 4,2 anys a arribar-nos: quan mirem el cel, veiem el passat." },
  ] },
];
R.quiz = [
  { q: "Què és un any llum?", o: ['La distància que recorre la llum en un any', 'Un any de 365 dies', 'La llum que fa el Sol en un any'], a: 0, e: "Uns 9,5 bilions de quilòmetres." },
  { q: "Quin d'aquests astres NO forma part del sistema solar?", o: ['Pròxima Centauri', 'Júpiter', 'La Lluna', 'Un cometa'], a: 0, e: "És una altra estrella." },
  { q: "Què vol dir que un model de l'Univers és «heliocèntric»?", o: ['Que el Sol és al centre', 'Que la Terra és al centre', 'Que no té centre'], a: 0, e: "«Helios» vol dir Sol. Ho va proposar Copèrnic." },
];
R.obs = { types: [0, 1, 2, 3, 4].map(i => ({ n: String(i + 1), title: LVN[i], intro: 'Toca un astre.', enter: async () => { showSort(false); await go(i, 900); }, cam: { t: V(0, 0, 0), r: LVR[i], dir: V(.2, .5, 1) }, list: [['terra', 'lluna'], ['sol'], ['sol2', 'proxima', 'sirius'], ['galaxia', 'nosaltres'], ['andromeda', 'univers']][i] })) };
R.start();
