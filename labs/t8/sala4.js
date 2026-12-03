import { room, V, THREE, canvasTex } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { bird, mammal, eggs, am } from '../../lib/animals.js';
import { realify } from '../../lib/real.js';
import { organic } from '../../lib/bio3d.js';
import { retry, stars } from '../../lib/games.js';

const INFO = {
  ocell: { n: 'Ocell', g: 'Aus', d: "Cos cobert de <b>plomes</b>, <b>bec</b> sense dents, potes amb escates i ales. Ponen ous amb closca i els coven. Són <b>homeoterms</b>: mantenen la temperatura constant.", col: '#8a6a4a', r: 1.4 },
  os: { n: 'Os pneumàtic', d: "Els ossos dels ocells són <b>buits i plens d'aire</b>, amb petits pilars per dins: lleugers però resistents. Ideals per volar.", col: '#f0e8d8', r: 1 },
  gat: { n: 'Gat', g: 'Mamífer', d: "Cos cobert de <b>pèl</b>. Les mares alimenten les cries amb <b>llet</b> de les glàndules mamàries. Gairebé tots són <b>vivípars</b> i homeoterms.", col: '#c88a4a', r: 1.6 },
  dents: { n: 'Dents', d: "Els mamífers tenen <b>dents diferenciades</b>: incisives (tallar), canines (esquinçar), premolars i molars (triturar).", col: '#f8f4e8', r: .9 },
  bGra: { n: 'Bec curt i gruixut', col: '#e8a030' }, bGanxo: { n: 'Bec en ganxo', col: '#3a3a3a' }, bLlarg: { n: 'Bec llarg i prim', col: '#2a2a2a' }, bPla: { n: 'Bec pla i ample', col: '#e8b030' },
};
const R = room({
  unit: 't8', sala: 'sala4', unitName: 'Els animals vertebrats', title: 'Ocells i mamífers',
  how: ['Plomes, becs, ossos buits, pèl i dents.', 'Relaciona becs i menjar i ajuda un ocell a passar el fred.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: ocell i mamífer.'],
  bg: 0x0e1416, info: INFO, view: { t: V(0, .7, 0), r: 2.8, dir: V(0, .3, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0e1416, 12, 26);
const top = mesh(null, new THREE.BoxGeometry(7, .12, 3.6), { color: 0x2a3438, roughness: .6 }); top.position.y = -.06;
// branca amb l'ocell
const branch = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 2, 12), am(0x5a3a22, { roughness: .9, bumpScale: 3 })); branch.rotation.z = Math.PI / 2 - .15; branch.position.set(-1.6, 1.0, 0); W.add(branch);
const post = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 1.1, 12), am(0x5a3a22, { roughness: .9 })); post.position.set(-2.4, .5, 0); W.add(post);
const BI = bird({ s: 1.4 }); BI.position.set(-1.4, 1.0, 0); W.add(BI); R.part('ocell', BI); realify(BI, 'pardal');
const NEST = eggs({ n: 3, r: .06, col: 0xbfe0f0, spread: .06 }); NEST.position.set(-2.4, 1.05, 0); W.add(NEST);
// os pneumàtic tallat
const BONE = new THREE.Group(); BONE.position.set(-.2, .3, .6); W.add(BONE);
{ const shell = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .6, 32, 1, true, 0, Math.PI * 1.5), am(0xf0e8d8, { side: THREE.DoubleSide, roughness: .6 })); shell.rotation.z = Math.PI / 2; BONE.add(shell); for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .26, 5), am(0xe8dcc8)); s.position.x = -.25 + i * .06; s.rotation.set(i * .7, 0, .5 + (i % 2) * .8); BONE.add(s); } for (const x of [-.3, .3]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.18, 20, 12), am(0xf0e8d8)); e.position.x = x * 1.15; e.scale.set(.7, 1, 1); BONE.add(e); } }
const stand = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, .14, 24), am(0x303438, { bumpMap: null })); stand.position.set(-.2, .07, .6); W.add(stand);
R.part('os', BONE);
// gat
const CAT = mammal({ s: 1.3 }); CAT.position.set(1.6, 0, -.2); CAT.rotation.y = -.4; W.add(CAT); R.part('gat', CAT); realify(CAT, 'gat');
// crani amb dents
const SK = new THREE.Group(); SK.position.set(1.0, .35, 1.0); SK.rotation.y = -.6; W.add(SK);
{ const bm = am(0xf0e8d8, { roughness: .5 }); const cr = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 16).scale(1.3, .8, .9), bm); cr.position.set(-.1, .12, 0); SK.add(cr); const sn = new THREE.Mesh(new THREE.BoxGeometry(.3, .1, .22), bm); sn.position.set(.15, 0, 0); SK.add(sn);
  const tm = am(0xfbf8ee, { roughness: .3, clearcoat: .6, bumpMap: null });
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.02, .04, .012), tm); t.position.set(.3, -.07, s * (.015 + i * .02)); SK.add(t); } const c = new THREE.Mesh(new THREE.ConeGeometry(.018, .1, 8), tm); c.rotation.x = Math.PI; c.position.set(.24, -.09, s * .085); SK.add(c); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.04, .035, .03), tm); m.position.set(.15 - i * .06, -.065, s * .09); SK.add(m); } } }
const skStand = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .3, 24), am(0x303438, { bumpMap: null })); skStand.position.set(1.0, .15, 1.0); W.add(skStand);
R.part('dents', SK);
// caps d'ocells amb becs diferents
const BK = {}; const heads = [['bGra', 'gra'], ['bGanxo', 'ganxo'], ['bLlarg', 'llarg'], ['bPla', 'pla']];
heads.forEach(([k, b], i) => { const g = new THREE.Group(); g.position.set(-2.2 + i * 1.2, .25, 1.4); W.add(g); const h = new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 14), am([0x8a6a4a, 0x5a4a3a, 0x2a4a6a, 0x3a6a3a][i], { roughness: .9 })); g.add(h);
  const bm = am([0xe8a030, 0x3a3a3a, 0x2a2a2a, 0xe8b030][i], { roughness: .4, bumpMap: null }); let bk;
  if (b === 'gra') bk = new THREE.Mesh(new THREE.ConeGeometry(.07, .14, 12).rotateZ(-Math.PI / 2), bm), bk.position.x = .2;
  else if (b === 'ganxo') { bk = new THREE.Mesh(new THREE.TorusGeometry(.08, .035, 8, 16, Math.PI * .8), bm); bk.position.set(.15, .02, 0); bk.rotation.z = -.4; }
  else if (b === 'llarg') bk = new THREE.Mesh(new THREE.ConeGeometry(.025, .4, 8).rotateZ(-Math.PI / 2), bm), bk.position.x = .33;
  else bk = new THREE.Mesh(new THREE.BoxGeometry(.24, .03, .12), bm), bk.position.set(.22, -.02, 0);
  g.add(bk); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.025, 10, 8), am(0x111111, { bumpMap: null })); e.position.set(.08, .05, s * .11); g.add(e); }
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .1, .25, 12), am(0x303438, { bumpMap: null })); st.position.y = -.2; g.add(st); g.userData.dy = .35; R.part(k, g); BK[k] = g; });
let puff = 0;
function setCold(v) { const k = Math.max(0, Math.min(1, (10 - v) / 15)); puff = k; BI.userData.parts.cos.scale.set(1 + k * .25, 1 + k * .25, 1 + k * .25); BI.userData.parts.ales.scale.setScalar(1 + k * .15); if (scene.background?.isColor) scene.background.setRGB(.055 + k * .05, .08 + k * .06, .09 + k * .1); else scene.backgroundIntensity = .85 - k * .3; }
R.on((dt, t) => { BI.rotation.y = Math.sin(t * .7) * .2; BI.position.y = 1.0 + Math.abs(Math.sin(t * 2.3)) * .01; });
R.onReset(() => setCold(15));

R.mira = [
  { t: "Un pardal, el seu niu, un os d'ocell tallat, un gat i un crani.", d: "Ocells i mamífers són els dos grups de vertebrats <b>homeoterms</b>: mantenen la temperatura del cos sempre igual.", btn: 'Comencem' },
  { tap: 'ocell', t: "Toca el pardal.", ok: `<b>Ocell.</b> ${INFO.ocell.d}` },
  { tap: 'os', t: "Toca l'os tallat.", ok: `<b>Os pneumàtic.</b> ${INFO.os.d}` },
  { tap: 'gat', t: "Toca el gat.", ok: `<b>Gat.</b> ${INFO.gat.d}` },
  { tap: 'dents', t: "Toca el crani.", ok: `<b>Dents.</b> ${INFO.dents.d}` },
  { t: "Ocells: <b>plomes, bec, ous</b>. Mamífers: <b>pèl, llet, dents diferenciades</b>.", btn: 'Anem als reptes →' },
];
/* ── DISSENYA UN OCELL PER A CADA HÀBITAT ── */
const HX = 16;
const hGround = mesh(null, organic(new THREE.CylinderGeometry(2.6, 2.7, .25, 64, 2), .02, 2), { color: 0x5a7a3a, roughness: 1, bumpMap: grain, bumpScale: 2 }); hGround.position.set(HX, -.125, 0);
{ const L = new THREE.DirectionalLight(0xfff4e0, 1.4); L.position.set(HX + 2, 5, 3); L.target.position.set(HX, 0, 0); L.castShadow = true; L.shadow.camera.left = L.shadow.camera.bottom = -3; L.shadow.camera.right = L.shadow.camera.top = 3; W.add(L, L.target); }
const HAB = {};
HAB.aiguamoll = (() => { const g = new THREE.Group(); const w = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x3a7a8a, roughness: .05, clearcoat: 1, transparent: true, opacity: .85 })); w.position.y = .01; g.add(w); const rm = am(0x8a9a4a, { bumpMap: null }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, r = 1.75 + Math.random() * .3; const c = new THREE.Mesh(new THREE.CylinderGeometry(.01, .015, .6 + Math.random() * .4, 5), rm); c.position.set(Math.cos(a) * r, .35, Math.sin(a) * r); c.rotation.z = (Math.random() - .5) * .3; g.add(c); } return g; })();
HAB.muntanya = (() => { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: 0x7a7468, roughness: .9, flatShading: true }); [[-1.2, -.8, .9], [1.1, -1, .7], [0, -1.6, 1.1]].forEach(([x, z, r], i) => { const k = new THREE.Mesh(organic(new THREE.DodecahedronGeometry(r, 1), .15, 60 + i), m); k.scale.y = 1.3; k.position.set(x, r * .5, z); k.castShadow = true; g.add(k); }); const rab = mammal({ s: .5, col: 0x9a8a7a }); rab.position.set(.8, 0, .9); g.add(rab); return g; })();
HAB.jardi = (() => { const g = new THREE.Group(); const cols = [0xe0405a, 0xf0a020, 0xc050d0, 0xff6a8a]; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .9 + (i % 4) * .35; const st = new THREE.Mesh(new THREE.CylinderGeometry(.01, .012, .5, 5), am(0x4a8a3a, { bumpMap: null })); st.position.set(Math.cos(a) * r, .25, Math.sin(a) * r); g.add(st); const fl = new THREE.Mesh(new THREE.ConeGeometry(.07, .16, 10, 1, true).rotateX(Math.PI), am(cols[i % 4], { side: THREE.DoubleSide, bumpMap: null })); fl.position.set(st.position.x, .55, st.position.z); g.add(fl); } return g; })();
for (const k in HAB) { HAB[k].position.set(HX, 0, 0); HAB[k].visible = false; W.add(HAB[k]); }
const DB = bird({ s: 1.5 }); DB.position.set(HX, 0, .6); W.add(DB); DB.visible = false; DB.userData.parts.bec.visible = false; DB.userData.parts.potes.visible = false;
const BM = am(0xe8a030, { roughness: .4, bumpMap: null }), BMd = am(0x3a3a3a, { roughness: .4, bumpMap: null }), FM = am(0xd09040, { bumpMap: null });
const BEAK = { gra: () => { const m = new THREE.Mesh(new THREE.ConeGeometry(.05, .11, 12).rotateZ(-Math.PI / 2), BM); m.position.set(.41, .46, 0); return m; },
  ganxo: () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.ConeGeometry(.045, .13, 10).rotateZ(-Math.PI / 2), BMd); a.position.set(.4, .47, 0); g.add(a); const h = new THREE.Mesh(new THREE.TorusGeometry(.04, .018, 6, 10, Math.PI * .7), BMd); h.position.set(.45, .44, 0); h.rotation.z = -.9; g.add(h); return g; },
  llarg: () => { const m = new THREE.Mesh(new THREE.ConeGeometry(.015, .36, 8).rotateZ(-Math.PI / 2), BMd); m.position.set(.53, .46, 0); return m; },
  pla: () => { const m = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, .1), BM); m.position.set(.44, .44, 0); return m; } };
const tb = (a, b, r) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), FM); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const FEET = { palmades: () => { const g = new THREE.Group(); for (const s of [-1, 1]) { g.add(tb(V(0, .18, s * .07), V(.02, 0, s * .07), .013)); const w = new THREE.Mesh(new THREE.CircleGeometry(.08, 3, -Math.PI / 3, Math.PI * 2 / 3 * 1.0).rotateX(-Math.PI / 2), am(0xe08a30, { side: THREE.DoubleSide, bumpMap: null })); w.position.set(.02, .006, s * .07); w.rotation.y = 0; w.scale.set(1.3, 1, 1); g.add(w); } return g; },
  urpes: () => { const g = new THREE.Group(); for (const s of [-1, 1]) { g.add(tb(V(0, .2, s * .08), V(.02, .02, s * .08), .02)); for (let k = -1; k <= 1; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.012, .08, 6), BMd); c.position.set(.06, .01, s * .08 + k * .03); c.rotation.z = -1.9; g.add(c); } } return g; },
  petites: () => { const g = new THREE.Group(); for (const s of [-1, 1]) { g.add(tb(V(0, .18, s * .06), V(.01, .05, s * .06), .006)); g.add(tb(V(.01, .05, s * .06), V(.06, .05, s * .06), .004)); } return g; },
  llargues: () => { const g = new THREE.Group(); for (const s of [-1, 1]) { g.add(tb(V(0, .2, s * .07), V(.02, -.5, s * .07), .012)); for (let k = -1; k <= 1; k++) g.add(tb(V(.02, -.5, s * .07), V(.14, -.5, s * .07 + k * .05), .006)); } return g; } };
const WINGS = { llargues: [2.1, 1, 1.1], curtes: [.9, 1, 1], petites: [.6, .8, .7] };
const OPTS = { bec: [['gra', 'Curt i gruixut'], ['ganxo', 'Corbat en ganxo'], ['llarg', 'Llarg i prim'], ['pla', 'Ample i pla']], potes: [['palmades', 'Palmades'], ['urpes', 'Amb urpes'], ['petites', 'Petites'], ['llargues', 'Molt llargues']], ales: [['llargues', 'Llargues (planar)'], ['curtes', 'Curtes i arrodonides'], ['petites', 'Petites i ràpides']], plomes: [['greix', 'Impermeables (amb greix)'], ['normals', 'Normals']] };
const CATN = { bec: 'Bec', potes: 'Potes', ales: 'Ales', plomes: 'Plomes' };
const WHY = { bec: { gra: 'trenca llavors', ganxo: 'esquinça carn', llarg: 'arriba al nèctar de dins les flors', pla: 'filtra plantes i animalets de l\'aigua' }, potes: { palmades: 'serveixen de rems per nedar', urpes: 'agafen i subjecten preses', petites: 'es posen a les branques', llargues: 'caminen per l\'aigua sense mullar-se el cos' }, ales: { llargues: 'permeten planar aprofitant el vent', curtes: 'permeten girar entre els arbres', petites: 'baten molt de pressa per quedar-se quiet a l\'aire' }, plomes: { greix: 'no es mullen', normals: 'es mullarien i pesarien' } };
const MISS = [
  { hab: 'aiguamoll', t: "Missió 1 · Dissenya un ocell que visqui a l'<b>aiguamoll</b>: neda i menja plantes i animalets que filtra de l'aigua.", need: { bec: 'pla', potes: 'palmades', plomes: 'greix' }, name: 'un ànec' },
  { hab: 'muntanya', t: "Missió 2 · Dissenya un ocell de <b>muntanya</b> que plani molt alt i caci conills.", need: { bec: 'ganxo', potes: 'urpes', ales: 'llargues' }, name: 'una àguila' },
  { hab: 'jardi', t: "Missió 3 · Dissenya un ocell que es quedi <b>quiet a l'aire</b> davant les flors i begui <b>nèctar</b>.", need: { bec: 'llarg', ales: 'petites', potes: 'petites' }, name: 'un colibrí' },
];
const DS = { pick: {}, tries: 0, anim: null, cur: null, beak: null, feet: null };
function applyBird() { if (DS.beak) DB.remove(DS.beak); if (DS.feet) DB.remove(DS.feet); DS.beak = DS.feet = null;
  if (DS.pick.bec) { DS.beak = BEAK[DS.pick.bec](); DB.add(DS.beak); } if (DS.pick.potes) { DS.feet = FEET[DS.pick.potes](); DB.add(DS.feet); }
  const w = WINGS[DS.pick.ales || 'curtes']; DB.userData.parts.ales.children.forEach(c => c.scale.set(w[0], w[1], w[2])); DB.position.y = DS.pick.potes === 'llargues' ? .75 : 0; DB.userData.parts.cos.material.sheen = DS.pick.plomes === 'greix' ? 0 : 1; DB.userData.parts.cos.material.clearcoat = DS.pick.plomes === 'greix' ? 1 : 0; }
function dsReset(M) { DS.pick = {}; DS.tries = 0; DS.anim = null; DS.cur = M; for (const k in HAB) HAB[k].visible = k === M.hab; DB.visible = true; DB.position.set(HX, 0, .6); DB.rotation.set(0, -.5, 0); applyBird(); }
R.on((dt, t) => { const a = DS.anim; if (!a) { if (DB.visible) DB.userData.parts.ales.children.forEach((w, i) => w.rotation.x = (i ? -1 : 1) * .2); return; } a.t += dt; const k = a.t;
  if (a.kind === 'nedar') { DB.position.set(HX + Math.cos(k * .8) * .9, a.ok ? -.12 : -.12 - Math.min(.35, k * .15), .2 + Math.sin(k * .8) * .7); DB.rotation.set(0, -k * .8 - Math.PI / 2, 0); }
  else if (a.kind === 'planar') { const h = a.ok ? 1.6 : Math.max(.2, 1.6 - k * .4); DB.position.set(HX + Math.cos(k * .7) * 1.3, h, Math.sin(k * .7) * 1.0); DB.rotation.set(-.3, -k * .7 - Math.PI / 2, 0); DB.userData.parts.ales.children.forEach((w, i) => w.rotation.x = (i ? -1 : 1) * (a.ok ? .1 : Math.sin(k * 14) * .6)); }
  else if (a.kind === 'aturar') { DB.position.set(HX + .55 + (a.ok ? 0 : Math.sin(k * 3) * .4), .7 + (a.ok ? Math.sin(k * 6) * .02 : Math.max(-.6, -k * .2)), .5); DB.rotation.set(0, Math.PI, 0); DB.userData.parts.ales.children.forEach((w, i) => w.rotation.x = (i ? -1 : 1) * Math.sin(k * (a.ok ? 60 : 12)) * .9); } });
function designStep(mi) { const M = MISS[mi]; const step = { t: M.t, cam: { t: V(HX, -.35, .3), r: 3.6, dir: V(.2, .75, 1) },
  enter: () => dsReset(M), leave: () => { DS.anim = null; DB.visible = false; for (const k in HAB) HAB[k].visible = false; },
  custom: (R, St) => { dsReset(M); const chips = document.getElementById('chips');
    let cat = 'bec';
    const draw = () => { const cats = Object.keys(OPTS); chips.innerHTML = cats.map(c => `<button class="ch sm" data-tab="${c}" style="${c === cat ? 'background:var(--te);color:#04100e' : ''}">${CATN[c]}${DS.pick[c] ? ' ✓' : ''}</button>`).join('') + '<div style="width:100%;height:2px"></div>' + OPTS[cat].map(([k, n]) => `<button class="ch sm ${DS.pick[cat] === k ? 'pick' : ''}" data-c="${cat}" data-v="${k}">${n}</button>`).join('') + `<div style="width:100%;height:2px"></div><button class="ch" id="dtest" style="border-color:var(--am)" ${cats.every(c => DS.pick[c]) ? '' : 'disabled style="opacity:.5"'}>▶ Prova'l a l'hàbitat</button>`;
      chips.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { cat = b.dataset.tab; draw(); });
      chips.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { DS.pick[b.dataset.c] = b.dataset.v; DS.anim = null; DB.position.set(HX, 0, .6); DB.rotation.set(0, -.5, 0); applyBird(); const nx = cats.find(c => !DS.pick[c]); if (nx) cat = nx; draw(); });
      const tb_ = document.getElementById('dtest'); if (tb_ && !tb_.disabled) tb_.onclick = test; };
    const test = () => { DS.tries++; const bad = Object.entries(M.need).filter(([c, v]) => DS.pick[c] !== v); const ok = !bad.length;
      DS.anim = { kind: M.hab === 'aiguamoll' ? 'nedar' : M.hab === 'muntanya' ? 'planar' : 'aturar', t: 0, ok };
      const lines = Object.entries(M.need).map(([c, v]) => DS.pick[c] === v ? `✓ ${CATN[c]}: ${WHY[c][v]}.` : `<b style="color:var(--rd)">✗ ${CATN[c]}:</b> «${OPTS[c].find(o => o[0] === DS.pick[c])[1].toLowerCase()}» ${WHY[c][DS.pick[c]]}, però aquí no serveix.`).join('<br>');
      if (ok) { const st = DS.tries === 1 ? 3 : DS.tries === 2 ? 2 : 1; retryD(); St.finish(`${stars(st)}<br><b style="color:var(--gr)">Sobreviu!</b> Has dissenyat ${M.name}.<br>${lines}`, mi < MISS.length - 1 ? 'Missió següent →' : 'Següent →'); }
      else { R.say(`<b style="color:var(--rd)">No se'n surt...</b><br>${lines}`); draw(); } };
    const retryD = () => { chips.innerHTML = '<button class="ch" id="again">↻ Torna a dissenyar</button>'; document.getElementById('again').onclick = () => R.runStep(R.fes.indexOf(step)); };
    R.say("Tria una opció de cada fila i prova'l."); draw(); } };
  return step; }
R.DS = DS;
R.onReset(() => { DS.anim = null; DB.visible = false; });
R.fes = [ designStep(0), designStep(1), designStep(2),
  { t: "Arriba l'hivern. Baixa la temperatura i mira com es protegeix el pardal.", cam: { t: V(-1.4, 1.1, 0), r: 1.4, dir: V(0, .3, 1) }, slider: { min: -10, max: 25, step: 1, val: 20, fmt: v => `${v} °C`, on: (R, v) => setCold(v), goal: v => v <= -5, ok: "<b>S'estufa!</b> Infla les plomes per atrapar aire, que aïlla com un abric. També menja més per fer més calor." } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Per què els mamífers tenen dents de diferents tipus?", o: ['Cada tipus fa una funció: tallar, esquinçar o triturar', 'Per fer bonic', 'Perquè els cauen'], a: 'Cada tipus fa una funció: tallar, esquinçar o triturar', e: "Incisives, canines, premolars i molars." },
    { q: "Quin és l'únic grup de mamífers capaç de volar activament?", o: ['Els ratpenats', 'Els esquirols voladors', 'Cap'], a: 'Els ratpenats', e: "Les seves ales són pell entre els dits." },
    { q: "Quina d'aquestes afirmacions és FALSA?", o: ['Tots els mamífers són vivípars', 'Tots els ocells ponen ous', 'Tots els mamífers tenen pèl'], a: 'Tots els mamífers són vivípars', e: "L'ornitorinc i l'equidna (monotremes) ponen ous." },
  ] },
];
R.quiz = [
  { q: "Quina característica fa més lleugers els ocells i els ajuda a volar?", o: ['Ossos pneumàtics, buits i plens d\'aire', 'Les potes curtes', 'El bec'], a: 0, e: "Ossos buits amb pilars interns." },
  { q: "El prefix homeo- vol dir «igual». Per què els ocells són homeoterms?", o: ['Perquè mantenen la temperatura del cos sempre igual', 'Perquè tots són iguals', 'Perquè viuen sempre al mateix lloc'], a: 0, e: "Com els mamífers." },
  { q: "Quina estructura alimenta l'embrió dins l'úter dels mamífers placentaris?", o: ['La placenta', 'La closca', 'El rovell'], a: 0, e: "Per això es diuen placentaris." },
];
R.obs = { title: 'Ocells i mamífers', intro: 'Toca un animal o una peça.', list: ['ocell', 'os', 'gat', 'dents', 'bGra', 'bGanxo', 'bLlarg', 'bPla'] };
R.start();
