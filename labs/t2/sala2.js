import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { mineral, MINERALS } from '../../lib/geo.js';

const INFO = {}; for (const k in MINERALS) INFO[k] = { n: MINERALS[k].n, g: `Duresa ${String(MINERALS[k].dur).replace('.', ',')} · brillantor ${MINERALS[k].brill} · ratlla ${MINERALS[k].ratlla}`, d: MINERALS[k].d, col: MINERALS[k].col, r: 1 };
INFO.placa = { n: 'Placa de porcellana', d: "En fregar-hi un mineral, deixa una ratlla de pols. El <b>color de la ratlla</b> és sempre el mateix per a cada mineral, encara que el color del tros canviï.", col: '#ffffff', r: 1.2 };
INFO.clau = { n: "Clau d'acer", d: "Té una duresa d'uns 5,5. Ratlla els minerals més tous que ell.", col: '#b0b8c0', r: 1 };
INFO.mohs = { n: 'Escala de Mohs', d: "Ordena 10 minerals del més tou (talc, 1) al més dur (diamant, 10). Cada mineral <b>ratlla</b> els que té a l'esquerra.", col: '#ffc65c', r: 3 };
const MOHS = ['talc', 'guix', 'calcita', 'fluorita', 'apatit', 'ortosa', 'quars', 'topazi', 'corindo', 'diamant'];
const R = room({
  unit: 't2', sala: 'sala2', unitName: 'La geosfera', title: 'Els minerals',
  how: ['Cristalls, duresa, brillantor i ratlla.', 'Fes les proves de la ratlla i de la duresa.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: la col·lecció de minerals.'],
  bg: 0x0c1216, info: INFO, view: { t: V(0, .3, .1), r: 2.5, dir: V(0, .65, 1) },
});
const { W, scene, mesh, M, tween } = R;
scene.fog = new THREE.Fog(0x0c1216, 12, 26);
const felt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#20302e'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .04})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); } });
const top = mesh(null, new THREE.BoxGeometry(7, .12, 4), { map: felt, roughness: .95 }); top.position.y = -.06;
// prestatge de l'escala de Mohs (al fons)
const shelf = new THREE.Group(); shelf.position.set(0, 0, -1.3); W.add(shelf);
{ const b = new THREE.Mesh(new THREE.BoxGeometry(6.2, .1, .7), M(null, { color: 0x5a3e2a, roughness: .6, bumpMap: grain })); b.position.y = .05; b.castShadow = b.receiveShadow = true; shelf.add(b); }
const plateTxt = (txt) => canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#e8e0c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2018'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText(txt, w / 2, 46); });
MOHS.forEach((k, i) => { const m = mineral(k, { s: .25 }); m.position.set(-2.8 + i * .62, .1, 0); shelf.add(m); R.part(k, m); const pl = new THREE.Mesh(new THREE.PlaneGeometry(.3, .15), new THREE.MeshBasicMaterial({ map: plateTxt(String(i + 1)) })); pl.position.set(-2.8 + i * .62, .11, .3); pl.rotation.x = -Math.PI / 2 + .3; shelf.add(pl); });
const mohsA = new THREE.Object3D(); mohsA.position.set(0, .4, 0); shelf.add(mohsA); R.objs.mohs = mohsA; shelf.children[0].userData.part = 'mohs';
// mostres grans per fer proves
const SAMPLES = { pirita: [-1.6, .9], galena: [-.6, 1.2], halita: [.5, 1.2], quars2: [1.6, .9] };
const S = {};
for (const k of ['pirita', 'galena', 'halita']) { const m = mineral(k, { s: .4 }); m.position.set(SAMPLES[k][0], 0, SAMPLES[k][1]); m.userData.home = m.position.clone(); m.userData.grab = .5; W.add(m); S[k] = m; }
R.part('pirita', S.pirita); R.part('galena', S.galena); R.part('halita', S.halita);
// placa de ratlla
const streakCv = document.createElement('canvas'); streakCv.width = 256; streakCv.height = 160; const streakTex = new THREE.CanvasTexture(streakCv); streakTex.colorSpace = THREE.SRGBColorSpace;
const clearStreak = () => { const g = streakCv.getContext('2d'); g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, 256, 160); streakTex.needsUpdate = true; }; clearStreak();
const STREAK = { pirita: '#2a3a2a', galena: '#3a3a40', halita: '#f8f8f8', quars: '#ffffff', coure: '#b05030' };
function drawStreak(k) { const g = streakCv.getContext('2d'); g.strokeStyle = STREAK[k] || '#888'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.globalAlpha = .25; g.lineWidth = 10 + Math.random() * 6; g.beginPath(); g.moveTo(40, 60 + i * 4); g.lineTo(210, 70 + i * 4 + Math.random() * 6); g.stroke(); } g.globalAlpha = 1; streakTex.needsUpdate = true; }
const plate = new THREE.Mesh(new THREE.BoxGeometry(.9, .04, .56), [M(null, { color: 0xf4f2ee, roughness: .4 }), M(null, { color: 0xf4f2ee }), new THREE.MeshPhysicalMaterial({ map: streakTex, roughness: .35, clearcoat: .5 }), M(null, { color: 0xf4f2ee }), M(null, { color: 0xf4f2ee }), M(null, { color: 0xf4f2ee })]);
plate.position.set(2.4, .02, .2); plate.castShadow = plate.receiveShadow = true; W.add(plate); R.part('placa', plate); plate.userData.dy = .3;
// clau d'acer
const nail = new THREE.Group(); nail.position.set(-2.6, .05, .4); W.add(nail);
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .8, 12), M(null, { color: 0xb0b8c0, metalness: .9, roughness: .3 })); st.rotation.z = Math.PI / 2; nail.add(st); const hd = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .02, 20), M(null, { color: 0xb0b8c0, metalness: .9, roughness: .3 })); hd.rotation.z = Math.PI / 2; hd.position.x = -.4; nail.add(hd); const tip = new THREE.Mesh(new THREE.ConeGeometry(.025, .08, 12), M(null, { color: 0xb0b8c0, metalness: .9, roughness: .3 })); tip.rotation.z = -Math.PI / 2; tip.position.x = .44; nail.add(tip); }
nail.userData.grab = .5; nail.userData.dy = .25; nail.userData.home = nail.position.clone(); R.part('clau', nail);
// minerals per a la prova de duresa (al davant)
const HT = {};
const HTK = ['guix', 'calcita', 'quars'];
HTK.forEach((k, i) => { const m = mineral(k, { s: .28 }); m.position.set(-1.2 + i * 1.2, 0, 1.9); W.add(m); HT[k] = m; m.visible = false; m.userData.dy = .7; });
const scr = {}; // ratllades visibles
function scratch(k) { if (scr[k]) return; const l = new THREE.Mesh(new THREE.BoxGeometry(.25, .006, .012), new THREE.MeshBasicMaterial({ color: 0xffffff })); const m = HT[k]; l.position.set(0, .45, .12); l.rotation.y = .3; m.add(l); scr[k] = l; }
R.onReset(() => { clearStreak(); for (const k in S) S[k].position.copy(S[k].userData.home); nail.position.copy(nail.userData.home); HTK.forEach(k => { HT[k].visible = false; if (scr[k]) { HT[k].remove(scr[k]); delete scr[k]; } }); });

const CAM_FRONT = { t: V(0, .3, 1.3), r: 2.2, dir: V(0, .8, 1) };
R.mira = [
  { t: "Una col·lecció de <b>minerals</b>.", d: "Un mineral és una substància <b>natural, sòlida i inorgànica</b>, amb una composició química fixa. Moltes vegades formen <b>cristalls</b> amb cares planes.", btn: 'Comencem' },
  { tap: 'quars', r: 1.4, t: "Toca el quars (el número 7 de la fila).", ok: `<b>Quars.</b> Cristalls de 6 cares acabats en punta. ${MINERALS.quars.d}` },
  { tap: 'mohs', zoom: false, t: "Aquesta fila és l'escala de duresa. Toca la fusta.", ok: `<b>Escala de Mohs.</b> ${INFO.mohs.d}` },
  { tap: ['talc', 'diamant'], r: 1.2, t: "Toca el més tou i el més dur.", ok: k => `<b>${MINERALS[k].n}.</b> ${MINERALS[k].d}` },
  { tap: ['pirita', 'galena'], r: 1.4, t: "Toca els dos minerals que brillen com un metall.", ok: k => `<b>${MINERALS[k].n}.</b> Brillantor <b>metàl·lica</b>. ${MINERALS[k].d}` },
  { tap: 'placa', r: 1.4, t: "Toca la placa blanca.", ok: `<b>Placa de ratlla.</b> ${INFO.placa.d}` },
  { t: "Per identificar un mineral mirem: <b>forma</b> del cristall, <b>duresa</b>, <b>brillantor</b>, <b>color de la ratlla</b> i <b>densitat</b>.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: frega la pirita contra la placa blanca. Arrossega-la a sobre.", cam: CAM_FRONT, drag: { items: 'pirita', to: 'placa', r: .6, y: .02, lift: .15,
    onDrop: async (R, k, ob) => { const p0 = ob.position.clone(); for (let i = 0; i < 3; i++) { await R.moveTo(ob, p0.clone().add(V(.3, 0, 0)), 150); await R.moveTo(ob, p0.clone().add(V(-.3, 0, 0)), 150); } drawStreak('pirita'); await R.moveTo(ob, S.pirita.userData.home, 500); },
    ok: "<b>Ratlla negra verdosa!</b> Tot i que la pirita és daurada, la seva pols és fosca. L'or deixaria una ratlla daurada." } },
  { t: "Repte 2: ara la galena i la halita. Quin color de ratlla deixa cada una?", cam: CAM_FRONT, enter: clearStreak, drag: { items: ['galena', 'halita'], to: 'placa', r: .6, y: .02, lift: .15,
    onDrop: async (R, k, ob) => { const p0 = ob.position.clone(); for (let i = 0; i < 2; i++) { await R.moveTo(ob, p0.clone().add(V(.3, 0, 0)), 150); await R.moveTo(ob, p0.clone().add(V(-.3, 0, 0)), 150); } clearStreak(); drawStreak(k); R.say(k === 'galena' ? '<b>Galena:</b> ratlla <b>gris fosca</b>. I fixa\'t com pesa: és molt densa.' : '<b>Halita:</b> ratlla <b>blanca</b> (com la majoria de minerals no metàl·lics).'); await R.moveTo(ob, S[k].userData.home, 500); },
    ok: "<b>✓ Ratlles fetes.</b> El color de la ratlla ajuda a distingir minerals que s'assemblen." } },
  { t: "Repte 3: prova de duresa. Arrossega la clau d'acer sobre cada mineral.", cam: CAM_FRONT, enter: () => HTK.forEach(k => HT[k].visible = true),
    custom: (R, St) => { const tested = new Set(); R.pin(nail, 'Arrossega'); R.draggable({ y: .05, lift: .5, items: () => [nail], drop: async (ob) => { const k = HTK.find(k => R.near(ob, HT[k], .55)); if (!k) { R.say("Deixa la clau just a sobre d'un mineral."); return false; } await R.moveTo(ob, R.wpos(HT[k]).add(V(-.1, .55, 0)), 200); await R.moveTo(ob, R.wpos(HT[k]).add(V(.15, .5, 0)), 300); tested.add(k);
      if (k === 'quars') R.say("<b>Quars:</b> la clau <b>no</b> el ratlla; al contrari, el quars ratlla l'acer! Duresa 7 > 5,5."); else { scratch(k); R.say(`<b>${MINERALS[k].n}:</b> la clau el <b>ratlla</b>. Duresa ${MINERALS[k].dur} < 5,5.`); }
      await R.moveTo(ob, nail.userData.home, 400); if (tested.size === 3) St.finish("<b>✓ Prova feta:</b> guix (2) i calcita (3) són més tous que l'acer; el quars (7) és més dur.", 'Següent repte →'); return true; } }); } },
  { t: "Repte 4: fes de geòleg.", choice: [
    { q: "Un mineral ratlla la calcita però no ratlla el quars. Què en podem dir?", o: ['Té una duresa entre 3 i 7', 'És més dur que el quars', 'És més tou que el talc'], a: 'Té una duresa entre 3 i 7', e: "Calcita = 3, quars = 7." },
    { q: "Quin mineral ratlla el topazi però no ratlla el diamant?", o: ['El corindó', 'El quars', 'El talc'], a: 'El corindó', e: "Topazi 8 < corindó 9 < diamant 10." },
    { q: "Un mineral s'exfolia en cubs, es dissol en aigua i té brillantor no metàl·lica. Quin és?", o: ['La halita', 'La pirita', 'La galena'], a: 'La halita', e: "És la sal comuna." },
  ] },
];
R.quiz = [
  { q: "Quin d'aquests materials és un mineral?", o: ['El quars', 'El granit', 'El plàstic', 'La fusta'], a: 0, e: "El granit és una roca (una barreja de minerals); el plàstic i la fusta no són naturals inorgànics." },
  { q: "Quin mineral té duresa 10 a l'escala de Mohs?", o: ['El diamant', 'El quars', 'El talc'], a: 0, e: "El més dur de tots." },
  { q: "Per què la ratlla és més útil que el color per identificar un mineral?", o: ['El color de la pols és constant; el del tros pot variar', 'Perquè la ratlla brilla', 'Perquè el color no existeix'], a: 0, e: "Un mateix mineral pot tenir colors diferents per impureses." },
];
R.obs = { title: 'La col·lecció', intro: 'Toca un mineral.', list: [...MOHS, 'pirita', 'galena', 'halita', 'placa', 'clau'] };
R.start();
