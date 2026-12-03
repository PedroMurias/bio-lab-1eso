import { room, V, THREE, canvasTex } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { mineral, MINERALS } from '../../lib/geo.js';

const INFO = {}; for (const k in MINERALS) INFO[k] = { n: MINERALS[k].n, g: `Duresa ${String(MINERALS[k].dur).replace('.', ',')} · brillantor ${MINERALS[k].brill} · ratlla ${MINERALS[k].ratlla}`, d: MINERALS[k].d, col: MINERALS[k].col, r: 1 };
INFO.placa = { n: 'Placa de porcellana', d: "En fregar-hi un mineral, deixa una ratlla de pols. El <b>color de la ratlla</b> és sempre el mateix per a cada mineral, encara que el color del tros canviï.", col: '#ffffff', r: 1.2 };
INFO.clau = { n: "Clau d'acer", d: "Té una duresa d'uns <b>5,5</b>. Ratlla els minerals més tous que ell.", col: '#b0b8c0', r: 1 };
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
/* ── DETECTIU: identifica el mineral amb poques proves ── */
const CASES = [
  { k: 'pirita', story: "Cas 1 · Un pagès ha trobat aquesta pedra daurada al camp. Diu que és <b>or</b> i que serà ric.", opts: ['Or', 'Pirita', 'Galena', 'Quars'], ans: 'Pirita', key: ['ratlla', 'duresa', 'densitat'],
    R: { lupa: 'Cubs daurats, molt brillants.', ratlla: 'Ratlla <b>negra verdosa</b>. (La de l\'or seria daurada.)', duresa: "La clau <b>no</b> la ratlla: duresa ~6. (L'or és tou: 2,5.)", densitat: 'Pesa 5 g/cm³. L\'or en pesaria <b>19</b>!', acid: 'No fa bombolles.', aigua: 'No es dissol.' },
    win: "És <b>pirita</b>, «l'or dels ximples». La ratlla negra i la duresa la delaten." },
  { k: 'halita', story: "Cas 2 · Al laboratori algú ha deixat un cristall blanc sense etiqueta. Pot ser quars, calcita, halita o guix.", opts: ['Quars', 'Calcita', 'Halita', 'Guix'], ans: 'Halita', key: ['aigua', 'duresa', 'acid'],
    R: { lupa: 'Cristall blanc, transparent, en forma de cubs.', ratlla: 'Ratlla <b>blanca</b>, com quasi tots els no metàl·lics.', duresa: "La clau la ratlla, l'ungla no: duresa ~2,5. <b>No és quars.</b>", densitat: 'Lleugera: 2,2 g/cm³.', acid: 'No fa bombolles: <b>no és calcita</b>.', aigua: "<b>Es dissol a l'aigua!</b> I té gust salat." },
    win: "És <b>halita</b>, la sal comuna: es dissol a l'aigua i s'exfolia en cubs." },
  { k: 'calcita', story: "Cas 3 · Una excursionista porta un mineral blanc d'una cova plena d'estalactites.", opts: ['Quars', 'Calcita', 'Halita', 'Guix'], ans: 'Calcita', key: ['acid', 'duresa', 'aigua'],
    R: { lupa: 'Blanc, una mica transparent, es trenca en romboedres.', ratlla: 'Ratlla <b>blanca</b>.', duresa: "La clau la ratlla, l'ungla no: duresa 3. <b>No és quars ni guix.</b>", densitat: '2,7 g/cm³.', acid: '<b>Fa bombolles!</b> Té carbonat de calci.', aigua: 'No es dissol: <b>no és halita</b>.' },
    win: "És <b>calcita</b>: fa bombolles amb àcid. De calcita estan fetes les estalactites." },
];
const TESTS = [['lupa', 'Mirar amb la lupa'], ['ratlla', 'Ratlla a la porcellana'], ['duresa', "Ratllar amb la clau"], ['densitat', 'Pesar (densitat)'], ['acid', "Gota d'àcid"], ['aigua', "Posar-lo a l'aigua"]];
const UNK = {}; for (const c of CASES) { const m = mineral(c.k, { s: .42 }); m.position.set(0, 0, 1.0); m.visible = false; m.userData.dy = .9; W.add(m); UNK[c.k] = m; R.part('unk_' + c.k, m); INFO['unk_' + c.k] = { n: 'Mineral desconegut', col: '#ffc65c' }; }
STREAK.calcita = '#ffffff';
const DROP = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0xffe070, transmission: .5, roughness: .05, transparent: true })); DROP.visible = false; W.add(DROP);
const FIZZ = new THREE.InstancedMesh(new THREE.SphereGeometry(.015, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .8, roughness: 0, transparent: true }), 60); FIZZ.visible = false; W.add(FIZZ);
const BEAKER = new THREE.Group(); BEAKER.visible = false; W.add(BEAKER);
{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .7, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transmission: 1, thickness: .05, roughness: .03, transparent: true, side: THREE.DoubleSide })); gl.position.y = .35; BEAKER.add(gl); const wa = new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, .5, 40), new THREE.MeshPhysicalMaterial({ color: 0x8ad0ff, transmission: .7, roughness: .05, transparent: true, opacity: .45, depthWrite: false })); wa.position.y = .25; BEAKER.add(wa); }
let fizzT = 0;
R.on((dt, t) => { if (fizzT > 0) { fizzT -= dt; const d = new THREE.Object3D(), c = R.wpos(UNK.calcita); for (let i = 0; i < 60; i++) { const ph = (t * .9 + i * .37) % 1; d.position.set(c.x + Math.cos(i * 2.4) * .18 * Math.sqrt(i / 60), c.y + .3 + ph * .25, c.z + Math.sin(i * 2.4) * .18 * Math.sqrt(i / 60)); d.scale.setScalar(.5 + ph); d.updateMatrix(); FIZZ.setMatrixAt(i, d.matrix); } FIZZ.instanceMatrix.needsUpdate = true; if (fizzT <= 0) FIZZ.visible = false; } });
async function animTest(test, c) {
  const m = UNK[c.k], home = V(0, 0, 1.0);
  if (test === 'lupa') { await R.focus('unk_' + c.k, .9); return; }
  if (test === 'ratlla') { clearStreak(); const p0 = plate.position.clone().add(V(0, .03, 0)); await R.moveTo(m, p0, 500); for (let i = 0; i < 3; i++) { await R.moveTo(m, p0.clone().add(V(.25, 0, 0)), 140); await R.moveTo(m, p0.clone().add(V(-.25, 0, 0)), 140); } drawStreak(c.k); await R.moveTo(m, home, 500); return; }
  if (test === 'duresa') { const n0 = nail.position.clone(), top = home.clone().add(V(-.25, .55, .1)); await R.moveTo(nail, top, 500); await R.moveTo(nail, top.clone().add(V(.4, -.05, 0)), 400); if (c.k !== 'pirita') { const l = new THREE.Mesh(new THREE.BoxGeometry(.3, .006, .015), new THREE.MeshBasicMaterial({ color: 0xffffff })); l.position.set(0, .5, .2); l.rotation.y = .2; m.add(l); m.userData.scr = l; } await R.moveTo(nail, n0, 500); return; }
  if (test === 'densitat') { await tween(500, k => m.position.y = Math.sin(k * Math.PI) * .25); return; }
  if (test === 'acid') { DROP.visible = true; const a = home.clone().add(V(0, 1.4, 0)); await tween(600, k => DROP.position.lerpVectors(a, home.clone().add(V(0, .45, 0)), k * k)); DROP.visible = false; if (c.k === 'calcita') { FIZZ.visible = true; fizzT = 3; } return; }
  if (test === 'aigua') { BEAKER.visible = true; BEAKER.position.copy(home).add(V(1.1, 0, 0)); await R.moveTo(m, BEAKER.position.clone().add(V(0, .9, 0)), 400); await R.moveTo(m, BEAKER.position.clone().add(V(0, .1, 0)), 400); if (c.k === 'halita') await tween(1400, k => m.scale.setScalar(1 - k * .8)); await R.wait(400); await R.moveTo(m, home, 500); m.scale.setScalar(c.k === 'halita' ? .2 : 1); BEAKER.visible = false; }
}
function caseStep(ci) {
  const c = CASES[ci];
  return { t: `${c.story} <small style="color:var(--mu);font-weight:500">Tens <b>3 proves</b>.</small>`, cam: { t: V(.5, .4, .9), r: 2.2, dir: V(0, .7, 1) },
    enter: () => { for (const k in UNK) { UNK[k].visible = k === c.k; UNK[k].position.set(0, 0, 1.0); UNK[k].scale.setScalar(1); if (UNK[k].userData.scr) { UNK[k].remove(UNK[k].userData.scr); UNK[k].userData.scr = null; } } clearStreak(); for (const k in S) S[k].visible = false; },
    leave: () => { for (const k in UNK) UNK[k].visible = false; for (const k in S) S[k].visible = true; BEAKER.visible = false; FIZZ.visible = false; },
    custom: (R, St) => {
      const chips = document.getElementById('chips'); let left = 3, keys = 0, busy = false; const log = [];
      R.tag('?', '#ffc65c', UNK[c.k], .9);
      const draw = () => {
        chips.innerHTML = `<div style="width:100%;font-size:14px;color:var(--mu);margin-bottom:2px">Proves que et queden: <b style="color:var(--am)">${left}</b></div>` + TESTS.map(([k, n]) => `<button class="ch sm" data-k="${k}" ${log.find(l => l[0] === k) || left <= 0 ? 'disabled style="opacity:.45"' : ''}>${n}</button>`).join('') + `<div style="width:100%;font-size:14px;color:var(--mu);margin:8px 0 2px">Quan ho sàpigues, acusa:</div>` + c.opts.map(o => `<button class="ch sm" data-a="${o}" style="border-color:var(--am)">${o}</button>`).join('');
        chips.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => { if (busy || left <= 0) return; busy = true; const k = b.dataset.k; left--; if (c.key.includes(k)) keys++; R.say('Fent la prova...'); await animTest(k, c); log.push([k, c.R[k]]); R.say(log.map(([k, r]) => `<div>• ${r}${c.key.includes(k) ? ' <b style="color:var(--gr)">pista clau</b>' : ''}</div>`).join('')); busy = false; draw(); });
        chips.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (busy) return; const ok = b.dataset.a === c.ans; const st = ok ? (keys >= 2 ? 3 : keys === 1 ? 2 : 1) : 0; STARS[ci] = Math.max(STARS[ci] || 0, st);
          chips.innerHTML = ok ? '' : '<button class="ch" id="retry">↻ Torna a investigar</button>';
          if (!ok) document.getElementById('retry').onclick = () => { R.runStep(ci); };
          St.finish(`<b style="font-size:22px;color:var(--am)">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</b><br>${ok ? '<b style="color:var(--gr)">Cas resolt!</b> ' + c.win + (keys < 2 ? ' <i>Amb proves més ben triades hauries tingut més estrelles.</i>' : '') : `<b style="color:var(--rd)">No és ${b.dataset.a.toLowerCase()}.</b> Torna a mirar les pistes.`}`, ci < CASES.length - 1 ? 'Cas següent →' : 'Últim repte →'); });
      };
      draw();
    } };
}
const STARS = [];
R.fes = [
  caseStep(0), caseStep(1), caseStep(2),
  { t: "Ara, fes de geòleg sense laboratori.", choice: [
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
