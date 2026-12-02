import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { bird, mammal, eggs, am } from '../../lib/animals.js';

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
const BI = bird({ s: 1.4 }); BI.position.set(-1.4, 1.0, 0); W.add(BI); R.part('ocell', BI);
const NEST = eggs({ n: 3, r: .06, col: 0xbfe0f0, spread: .06 }); NEST.position.set(-2.4, 1.05, 0); W.add(NEST);
// os pneumàtic tallat
const BONE = new THREE.Group(); BONE.position.set(-.2, .3, .6); W.add(BONE);
{ const shell = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .6, 32, 1, true, 0, Math.PI * 1.5), am(0xf0e8d8, { side: THREE.DoubleSide, roughness: .6 })); shell.rotation.z = Math.PI / 2; BONE.add(shell); for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .26, 5), am(0xe8dcc8)); s.position.x = -.25 + i * .06; s.rotation.set(i * .7, 0, .5 + (i % 2) * .8); BONE.add(s); } for (const x of [-.3, .3]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.18, 20, 12), am(0xf0e8d8)); e.position.x = x * 1.15; e.scale.set(.7, 1, 1); BONE.add(e); } }
const stand = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, .14, 24), am(0x303438, { bumpMap: null })); stand.position.set(-.2, .07, .6); W.add(stand);
R.part('os', BONE);
// gat
const CAT = mammal({ s: 1.3 }); CAT.position.set(1.6, 0, -.2); CAT.rotation.y = -.4; W.add(CAT); R.part('gat', CAT);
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
function setCold(v) { const k = Math.max(0, Math.min(1, (10 - v) / 15)); puff = k; BI.userData.parts.cos.scale.set(1 + k * .25, 1 + k * .25, 1 + k * .25); BI.userData.parts.ales.scale.setScalar(1 + k * .15); scene.background.setRGB(.055 + k * .05, .08 + k * .06, .09 + k * .1); }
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
R.fes = [
  { t: "Repte 1: cada bec, per a un menjar diferent.", cam: { t: V(-.4, .3, 1.4), r: 2.4, dir: V(0, .5, 1) }, choice: [
    { enter: () => R.focus('bGanxo', 1), q: "Bec en ganxo, molt fort.", o: ['Carn (rapinyaires)', 'Llavors', 'Nèctar', 'Filtrar l\'aigua'], a: 'Carn (rapinyaires)', e: "Com l'àguila: esquinça la carn." },
    { enter: () => R.focus('bGra', 1), q: "Bec curt, gruixut i cònic.", o: ['Carn (rapinyaires)', 'Llavors', 'Nèctar', 'Filtrar l\'aigua'], a: 'Llavors', e: "Com el pardal o la cadernera: trenca les llavors." },
    { enter: () => R.focus('bLlarg', 1), q: "Bec llarg i prim.", o: ['Carn (rapinyaires)', 'Llavors', 'Nèctar o insectes amagats', 'Filtrar l\'aigua'], a: 'Nèctar o insectes amagats', e: "Com el colibrí o la puput." },
    { enter: () => R.focus('bPla', 1), q: "Bec pla i ample.", o: ['Carn (rapinyaires)', 'Llavors', 'Nèctar', 'Filtrar l\'aigua'], a: 'Filtrar l\'aigua', e: "Com l'ànec: filtra petits animals i plantes de l'aigua." },
  ] },
  { t: "Repte 2: arriba l'hivern. Baixa la temperatura i mira com es protegeix el pardal.", cam: { t: V(-1.4, 1.1, 0), r: 1.4, dir: V(0, .3, 1) }, slider: { min: -10, max: 25, step: 1, val: 20, fmt: v => `${v} °C`, on: (R, v) => setCold(v), goal: v => v <= -5, ok: "<b>S'estufa!</b> Infla les plomes per atrapar aire, que aïlla com un abric. També menja més per fer més calor." } },
  { t: "Repte 3: pensa-hi.", choice: [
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
