import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { fish, jellyfish } from '../../lib/animals.js';
import { hud, retry, stars } from '../../lib/games.js';

const INFO = {
  aletes: { n: 'Aletes', d: "Per nedar i mantenir l'equilibri. La <b>cua</b> (aleta caudal) empeny el peix endavant.", col: '#9aa4ac', r: 1.6 },
  escates: { n: 'Escates', d: "Plaquetes d'os primes que cobreixen la pell com teules, amb una capa de mucositat que ajuda a lliscar.", col: '#b8c4cc', r: 1.4 },
  opercle: { n: 'Opercle', d: "Una tapa d'os que protegeix les <b>brànquies</b>. Els peixos ossis en tenen; els taurons (cartilaginosos), no.", col: '#a8b4bc', r: 1.1 },
  branquies: { n: 'Brànquies', d: "Làmines plenes de <b>vasos sanguinis</b> (per això són vermelles). L'aigua hi passa i la sang en capta l'<b>oxigen</b> dissolt.", col: '#d02030', r: 1 },
  linia: { n: 'Línia lateral', d: "Un sentit propi dels peixos: detecta els <b>moviments i vibracions</b> de l'aigua.", col: '#3a4a5a', r: 1.4 },
  bufeta: { n: 'Bufeta natatòria', d: "Una bossa de gas: si s'omple, el peix puja; si es buida, baixa. Així <b>regula la flotació</b> sense esforç.", col: '#f0f0e0', r: 1.4 },
};
const R = room({
  unit: 't8', sala: 'sala2', unitName: 'Els animals vertebrats', title: 'Els peixos',
  how: ['Un llobarro al laboratori, per fora i per dins.', "Aixeca l'opercle i fes pujar el peix a l'aquari.", 'Tres preguntes per guanyar el segell.', 'Mode lliure: el llobarro.'],
  bg: 0x0a1418, info: INFO, view: { t: V(0, .4, 0), r: 2.2, dir: V(.1, .4, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0a1418, 12, 26);
const tray = mesh(null, new THREE.BoxGeometry(2.6, .06, 1.3), { color: 0xd8dcdf, metalness: .6, roughness: .3 }); tray.position.y = .03;
const top = mesh(null, new THREE.BoxGeometry(7, .12, 3.4), { color: 0x2a3438, roughness: .6 }); top.position.y = -.06;
const F = fish({ s: 1.6 }); F.position.set(0, .06, 0); W.add(F);
const FP = F.userData.parts;
R.part('escates', FP.cos); FP.cos.userData.dy = .2; R.part('aletes', FP.aletes); FP.cua.userData.part = 'aletes'; FP.aletes.userData.anchor = FP.cua; FP.aletes.userData.dy = .25;
R.part('opercle', FP.opercle); R.part('branquies', FP.branquies); FP.branquies.visible = false; R.objs.linia = FP.linia; R.objs.bufeta = FP.bufeta; FP.bufeta.userData.dy = .15;
// aquari amb un segon peix (bufeta)
const AQ = new THREE.Group(); AQ.position.set(3.0, 0, 0); W.add(AQ);
const glassM = new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transmission: 1, thickness: .05, roughness: .03, transparent: true, side: THREE.DoubleSide });
const tank = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2, 1), glassM); tank.position.y = 1; AQ.add(tank);
const water = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.85, .96), new THREE.MeshPhysicalMaterial({ color: 0x3a8ac0, transparent: true, opacity: .25, roughness: .1, depthWrite: false })); water.position.y = .95; AQ.add(water);
const F2 = fish({ s: .7 }); AQ.add(F2); F2.position.set(0, .6, 0); const bl = F2.userData.parts.bufeta; bl.material = bl.material.clone(); bl.material.opacity = .85;
let gas = .3;
function setGas(k) { gas = k; bl.scale.setScalar(.5 + k * .9); }
setGas(.3);
let swimY = .6;
R.on((dt, t) => { const target = .25 + gas * 1.35; swimY += (target - swimY) * Math.min(1, dt * .8); F2.position.y = swimY + Math.sin(t * 1.2) * .02; F2.position.x = Math.sin(t * .4) * .2; F2.rotation.y = Math.cos(t * .4) > 0 ? 0 : Math.PI; F2.userData.parts.cua.rotation.y = Math.sin(t * 6) * .3; });
function opercle(k) { FP.opercle.rotation.y = -k * 1.2; FP.branquies.visible = k > .15; }
function inside(on) { FP.cos.material.transparent = on; FP.cos.material.opacity = on ? .35 : 1; FP.bufeta.material.opacity = on ? .9 : 0; FP.bufeta.material.transparent = true; }
R.onReset(() => { opercle(0); inside(false); setGas(.3); });

const CAM_AQ = { t: V(3.0, 1, 0), r: 2.2, dir: V(0, .15, 1) };
R.mira = [
  { t: "Un <b>llobarro</b> de la peixateria, a la safata de dissecció.", d: "Els peixos són vertebrats que viuen a l'aigua, respiren per <b>brànquies</b> i es mouen amb <b>aletes</b>.", btn: 'Comencem' },
  { tap: ['escates', 'aletes'], t: "Toca les escates del cos i les aletes.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'linia', t: "Fixa't en la ratlla fosca del costat. Toca-la.", ok: `<b>Línia lateral.</b> ${INFO.linia.d}` },
  { tap: 'opercle', t: "Toca la tapa que hi ha darrere de l'ull.", ok: `<b>Opercle.</b> ${INFO.opercle.d}` },
  { tap: 'bufeta', t: "Mirem per dins. Toca la bossa blanca.", enter: () => inside(true), leave: () => inside(false), ok: `<b>Bufeta natatòria.</b> ${INFO.bufeta.d}` },
  { t: "Peixos <b>ossis</b> (llobarro, sardina): esquelet d'os, opercle i bufeta. Peixos <b>cartilaginosos</b> (taurons, rajades): esquelet de cartílag, sense opercle ni bufeta.", btn: 'Anem als reptes →' },
];
/* ── JOC: PILOTA EL PEIX (bufeta) i EL TAURÓ (sense bufeta) ── */
const SX = 18, SW = 7, SH = 3;
const seaBack = mesh(null, new THREE.PlaneGeometry(SW + 2, SH + .6), { color: 0x0e4a6a, roughness: 1 }); seaBack.position.set(SX, SH / 2, -1.2); seaBack.material = new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5ab8e0'); gr.addColorStop(.5, '#1a6a9a'); gr.addColorStop(1, '#0a2a40'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) });
const seaBed = mesh(null, new THREE.BoxGeometry(SW + 2, .3, 1.6), { color: 0xb8a070, roughness: 1, bumpMap: grain, bumpScale: 3 }); seaBed.position.set(SX, -.15, -.4);
const surf = new THREE.Mesh(new THREE.PlaneGeometry(SW + 2, 1.6).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x9ad8f0, transparent: true, opacity: .35, roughness: .05, side: THREE.DoubleSide })); surf.position.set(SX, SH, -.4); W.add(surf);
{ const L = new THREE.DirectionalLight(0xffffff, 1.3); L.position.set(SX, 6, 4); L.target.position.set(SX, 1, 0); W.add(L, L.target); }
const PF = fish({ s: .9 }); PF.position.set(SX - 2, 1.5, 0); W.add(PF); PF.visible = false; const pBl = PF.userData.parts.bufeta; pBl.material = pBl.material.clone(); pBl.material.opacity = .9; PF.userData.parts.cos.material = PF.userData.parts.cos.material.clone(); PF.userData.parts.cos.material.transparent = true; PF.userData.parts.cos.material.opacity = .55;
const SHK = fish({ s: .95, col: 0x6a7a88 }); SHK.position.copy(PF.position); W.add(SHK); SHK.visible = false; SHK.userData.parts.bufeta.visible = false; { const sh = new THREE.Shape(); sh.moveTo(-.12, 0); sh.lineTo(.08, 0); sh.quadraticCurveTo(-.02, .12, -.16, .3); sh.quadraticCurveTo(-.12, .1, -.12, 0); const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .02, bevelEnabled: false }).translate(0, 0, -.01), new THREE.MeshPhysicalMaterial({ color: 0x5a6a78, roughness: .5 })); const bb = new THREE.Box3().setFromObject(SHK); fin.position.set((bb.min.x + bb.max.x) / 2 - SHK.position.x, bb.max.y - SHK.position.y - .03, 0); SHK.add(fin); }
const foodM = new THREE.MeshPhysicalMaterial({ color: 0xff8a4a, roughness: .4, clearcoat: .6, emissive: 0x6a2a0a, emissiveIntensity: .3 });
const netT = canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#e8e0c8'; g.lineWidth = 3; for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }); netT.wrapS = netT.wrapT = THREE.RepeatWrapping; netT.repeat.set(2, 2);
function mkItem(kind) { if (kind === 'food') { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(.04, .1, 3, 8), foodM); s.rotation.z = Math.PI / 2 + i * .25; s.position.set(i * .05 - .1, Math.sin(i) * .04, 0); g.add(s); } g.scale.setScalar(1.4); return g; }
  if (kind === 'net') { const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ map: netT, transparent: true, side: THREE.DoubleSide })); return m; }
  const j = jellyfish(); j.scale.setScalar(.65); return j; }
const PHd = hud();
const SW_ = { on: false, mode: 'peix', y: 1.5, vy: 0, gas: .5, gRate: 0, up: false, energy: 1, items: [], spawnT: 0, t: 0, food: 0, lives: 3, hitT: 0, goal: 8 };
let SW_STEP = null;
function swClean() { SW_.items.forEach(i => W.remove(i.o)); SW_.items = []; }
function swReset(mode) { swClean(); Object.assign(SW_, { on: false, mode, y: 1.5, vy: 0, gas: .5, gRate: 0, up: false, energy: 1, spawnT: 0, t: 45, food: 0, lives: 3, hitT: 0 }); PF.visible = mode === 'peix'; SHK.visible = mode === 'tauro'; }
function swHud() { const bar = (v, c) => `<span style="display:inline-block;width:70px;height:10px;border-radius:5px;background:#203034;vertical-align:middle"><span style="display:block;height:100%;width:${Math.round(v * 100)}%;background:${c};border-radius:5px"></span></span>`;
  PHd.set(`<span>🦐 ${SW_.food}/${SW_.goal}</span><span>${'❤'.repeat(SW_.lives)}${'♡'.repeat(3 - SW_.lives)}</span>${SW_.mode === 'peix' ? `<span>Gas ${bar(SW_.gas, '#9ad8ff')}</span>` : `<span>Energia ${bar(SW_.energy, SW_.energy < .25 ? '#ff7a6a' : '#ffc65c')}</span>`}<span>⏱ ${Math.max(0, Math.ceil(SW_.t))}</span>`); }
function spawn() { const r = Math.random(); const kind = r < .55 ? 'food' : r < .78 ? 'jelly' : 'net'; const o = mkItem(kind); const y = kind === 'net' ? SH - .45 : .35 + Math.random() * (SH - .9); o.position.set(SX + SW / 2 + .5, y, 0); W.add(o); SW_.items.push({ o, kind, hit: false }); }
R.on((dt, t) => { if (!SW_.on) return; dt = Math.min(dt, .05); SW_.t -= dt; SW_.hitT -= dt;
  const F_ = SW_.mode === 'peix' ? PF : SHK;
  if (SW_.mode === 'peix') { SW_.gas = Math.max(0, Math.min(1, SW_.gas + SW_.gRate * dt * .45)); pBl.scale.setScalar(.4 + SW_.gas * 1.1); const ty = .3 + SW_.gas * (SH - .6); SW_.vy += ((ty - SW_.y) * 1.8 - SW_.vy * 1.6) * dt; }
  else { if (SW_.up && SW_.energy > 0) { SW_.vy += 2.6 * dt; SW_.energy = Math.max(0, SW_.energy - dt * .09); } else { SW_.vy -= 1.1 * dt; SW_.energy = Math.min(1, SW_.energy + dt * .015); } SW_.vy *= (1 - dt * 1.2); }
  SW_.y += SW_.vy * dt; if (SW_.y < .25) { SW_.y = .25; SW_.vy = 0; } if (SW_.y > SH - .2) { SW_.y = SH - .2; SW_.vy = 0; }
  F_.position.set(SX - 2, SW_.y, 0); F_.rotation.z = Math.max(-.4, Math.min(.4, SW_.vy * .5)); F_.userData.parts.cua.rotation.y = Math.sin(t * (SW_.mode === 'tauro' && SW_.up ? 14 : 6)) * .3;
  F_.visible = SW_.hitT <= 0 || Math.floor(t * 10) % 2 === 0;
  SW_.spawnT -= dt; if (SW_.spawnT <= 0) { spawn(); SW_.spawnT = .9 + Math.random() * .6; }
  for (const it of [...SW_.items]) { it.o.position.x -= dt * 1.4; if (it.kind === 'jelly') it.o.position.y += Math.sin(t * 2 + it.o.id) * dt * .3;
    if (!it.hit && it.o.position.distanceTo(F_.position) < (it.kind === 'net' ? .55 : .38)) { it.hit = true;
      if (it.kind === 'food') { SW_.food++; W.remove(it.o); SW_.items.splice(SW_.items.indexOf(it), 1); if (SW_.food >= SW_.goal) return swEnd(true); continue; }
      else if (SW_.hitT <= 0) { SW_.lives--; SW_.hitT = 1.5; R.say(it.kind === 'net' ? '<b style="color:var(--rd)">La xarxa!</b> A prop de la superfície pesquen.' : '<b style="color:var(--rd)">Una medusa urticant!</b>'); if (SW_.lives <= 0) return swEnd(false); } }
    if (it.o.position.x < SX - SW / 2 - .6) { W.remove(it.o); SW_.items.splice(SW_.items.indexOf(it), 1); } }
  if (SW_.t <= 0) return swEnd(SW_.food >= SW_.goal); swHud(); });
function swEnd(win) { SW_.on = false; PHd.hide(); retry(R, SW_STEP); const st = win ? SW_.lives : SW_.food >= 4 ? 1 : 0;
  const L = SW_.mode === 'peix' ? "Amb la <b>bufeta natatòria</b> el peix puja (més gas) o baixa (menys gas) <b>sense gastar energia</b> nedant." : "El tauró és un peix <b>cartilaginós</b>: <b>no té bufeta</b>. Si para de nedar, s'enfonsa. Per això gasta tanta energia (i té un fetge ple d'oli que l'ajuda a surar una mica).";
  SW_STEP.st.finish(`${stars(st)} · ${SW_.food} gambetes · ${SW_.lives} vides<br>${L}`, 'Següent →'); }
const holdBtn = (id, down, up) => { const b = document.getElementById(id); if (!b) return; b.style.touchAction = 'none'; b.onpointerdown = e => { e.preventDefault(); down(); }; b.onpointerup = b.onpointerleave = b.onpointercancel = up; };
function swimStep(mode) { const step = { t: mode === 'peix' ? "Repte 1 · <b>Pilota el llobarro.</b> Omple o buida la <b>bufeta natatòria</b> per pujar i baixar. Menja <b>8 gambetes</b> i evita xarxes i meduses." : "Repte 2 · Ara ets un <b>tauró</b>. Mateixa missió... però <b>no tens bufeta</b>!", cam: { t: V(SX, .95, 0), r: 4.3, dir: V(0, .05, 1) },
  enter: () => swReset(mode), leave: () => { SW_.on = false; PHd.hide(); swClean(); PF.visible = SHK.visible = false; },
  custom: (R, St) => { step.st = St; SW_STEP = step; swReset(mode); const chips = document.getElementById('chips'); chips.innerHTML = '<button class="ch" id="swgo" style="border-color:var(--am)">▶ Comença</button>';
    document.getElementById('swgo').onclick = () => { SW_.on = true; PHd.show(); swHud();
      if (mode === 'peix') { chips.innerHTML = '<button class="ch" id="gUp" style="min-width:150px">＋ Omple la bufeta</button><button class="ch" id="gDn" style="min-width:150px">－ Buida la bufeta</button>'; holdBtn('gUp', () => SW_.gRate = 1, () => SW_.gRate = 0); holdBtn('gDn', () => SW_.gRate = -1, () => SW_.gRate = 0); R.say('Mantén premut el botó. El peix no ha de nedar amunt ni avall: només canvia el gas.'); }
      else { chips.innerHTML = '<button class="ch" id="sUp" style="min-width:200px">⬆ Neda amunt (mantén)</button>'; holdBtn('sUp', () => SW_.up = true, () => SW_.up = false); R.say("Si deixes de nedar, t'enfonses. Vigila l'energia!"); } }; } };
  return step; }
R.SW = SW_;
R.onReset(() => { SW_.on = false; PHd.hide(); swClean(); PF.visible = SHK.visible = false; });
R.fes = [ swimStep('peix'), swimStep('tauro'),
  { t: "Repte 3: aixeca l'opercle amb les pinces per veure què hi ha a sota.", cam: { t: V(.55, .5, .2), r: 1.2, dir: V(.3, .3, 1) }, slider: { min: 0, max: 100, step: 1, val: 0, fmt: v => `${v}%`, on: (R, v) => opercle(v / 100), goal: v => v >= 85, ok: "<b>Brànquies!</b> Són de color vermell intens perquè estan plenes de vasos sanguinis: aquí la sang agafa l'oxigen de l'aigua." } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Què li passa a un peix si queda fora de l'aigua?", o: ["Les brànquies s'enganxen i s'assequen, i no pot captar oxigen", 'Respira per la pell', 'No li passa res'], a: "Les brànquies s'enganxen i s'assequen, i no pot captar oxigen", e: "Per això s'ofega, encara que a l'aire hi hagi més oxigen." },
    { q: "La classe compara el llobarro amb un gat (petit tauró). Quina diferència trobaran?", o: ['El gat és cartilaginós i no té opercle; el llobarro és ossi', 'El gat té pulmons', 'Cap'], a: 'El gat és cartilaginós i no té opercle; el llobarro és ossi', e: "Els taurons tenen fenedures branquials a la vista." },
    { q: "Un pescador puja de cop un peix de molta fondària i té el ventre inflat. Per què?", o: ['El gas de la bufeta natatòria s\'expandeix en baixar la pressió', 'Ha menjat massa', 'Ha empassat aire'], a: 'El gas de la bufeta natatòria s\'expandeix en baixar la pressió', e: "A dalt hi ha menys pressió i el gas ocupa més." },
  ] },
];
R.quiz = [
  { q: "Quina funció té la bufeta natatòria dels peixos ossis?", o: ['Regular la flotació per pujar o baixar sense esforç', 'Respirar', 'Digerir'], a: 0, e: "És un flotador." },
  { q: "En aixecar l'opercle, l'Arnau veu làmines de color vermell intens. Per què són vermelles?", o: ['Perquè tenen molts vasos sanguinis plens de sang', 'Perquè el peix està malalt', 'Perquè són músculs'], a: 0, e: "Són les brànquies." },
  { q: "Aproximadament, quina part de les espècies de vertebrats són peixos?", o: ['Gairebé la meitat', 'Una desena part', 'Totes'], a: 0, e: "Prop del 48 %." },
];
R.obs = { types: [
  { n: 'Llobarro', title: 'El llobarro', intro: 'Toca cada part.', list: ['escates', 'aletes', 'linia', 'opercle', 'branquies', 'bufeta'], enter: () => { opercle(.9); } },
  { n: 'Aquari', cam: CAM_AQ, title: "L'aquari", intro: 'El peix regula la flotació amb la bufeta.', list: ['bufeta'] },
] };
R.start();
