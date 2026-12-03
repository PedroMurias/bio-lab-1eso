import { room, V, THREE, canvasTex } from '../../lib/room.js?v=7';
import { grain } from '../../lib/bio3d.js';
import { fish, jellyfish } from '../../lib/animals.js';
import { hud, retry, stars } from '../../lib/games.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const INFO = {
  aletes: { n: 'Aletes', d: "Per nedar i mantenir l'equilibri. La <b>cua</b> (aleta caudal) empeny el peix endavant.", col: '#9aa4ac', r: 1.6 },
  escates: { n: 'Escates', d: "Plaquetes d'os primes que cobreixen la pell com teules, amb una capa de mucositat que ajuda a lliscar.", col: '#b8c4cc', r: 1.4 },
  opercle: { n: 'Opercle', d: "Una tapa d'os que protegeix les <b>brànquies</b>. Els peixos ossis en tenen; els taurons (cartilaginosos), no.", col: '#a8b4bc', r: 1.1 },
  branquies: { n: 'Brànquies', d: "Làmines plenes de <b>vasos sanguinis</b> (per això són vermelles). L'aigua hi passa i la sang en capta l'<b>oxigen</b> dissolt.", col: '#d02030', r: 1 },
  linia: { n: 'Línia lateral', d: "Un sentit propi dels peixos: detecta els <b>moviments i vibracions</b> de l'aigua.", col: '#3a4a5a', r: 1.4 },
  bufeta: { n: 'Bufeta natatòria', d: "Una bossa de gas: si s'omple, el peix puja; si es buida, baixa. Així <b>regula la flotació</b> sense esforç.", col: '#f0f0e0', r: 1.4 },
};
const R = room({
  unit: 't8', sala: 'sala2', explore: 'B', unitName: 'Els animals vertebrats', title: 'Els peixos',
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
/* ── PEIX REALISTA (CC0, Khronos BarramundiFish) + RAIGS X ── */
const REAL = new THREE.Group(); W.add(REAL); let realMesh = null, xrMesh = null; const BONES = new THREE.Group(); W.add(BONES); BONES.visible = false;
const boneM = new THREE.MeshBasicMaterial({ color: 0xb8d4f0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const airM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false });
const xrSkin = new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
  fragmentShader: 'uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.-abs(dot(normalize(vN), normalize(vV))); float a = (pow(f, 2.2)*.75 + .05)*k; gl_FragColor = vec4(vec3(.55,.75,1.)*a, a); }' });
const hideProc = () => { const keep = new Set(); [FP.branquies, FP.bufeta].forEach(p => p && p.traverse(m => keep.add(m))); F.traverse(m => { if (m.isMesh && !keep.has(m)) { m.material = m.material.clone(); m.material.colorWrite = false; m.material.depthWrite = false; m.castShadow = false; } }); };
function buildBones() { // esquelet ajustat al perfil real del peix
  const pos = realMesh.geometry.attributes.position, mw = realMesh.matrixWorld, v = V(); const N = 40, bb = new THREE.Box3().setFromObject(realMesh); const x0 = bb.min.x, x1 = bb.max.x, L = x1 - x0;
  const top = Array(N).fill(-1e9), bot = Array(N).fill(1e9), wid = Array(N).fill(0);
  for (let i = 0; i < pos.count; i += 2) { v.fromBufferAttribute(pos, i).applyMatrix4(mw); const j = Math.min(N - 1, Math.max(0, Math.floor((v.x - x0) / L * N))); top[j] = Math.max(top[j], v.y); bot[j] = Math.min(bot[j], v.y); wid[j] = Math.max(wid[j], Math.abs(v.z - bb.getCenter(V()).z)); }
  const zc = bb.getCenter(V()).z; const sm = a => a.map((_, i) => { let s = 0, n = 0; for (let k = -2; k <= 2; k++) if (a[i + k] !== undefined && isFinite(a[i + k])) { s += a[i + k]; n++; } return s / n; }); const T = sm(top), B = sm(bot), Wd = sm(wid);
  const at = (arr, u) => { const f = Math.max(0, Math.min(N - 1.001, u * (N - 1))); const i = Math.floor(f); return arr[i] + (arr[i + 1] - arr[i]) * (f - i); };
  const head = realMesh.userData.headPlus ? 1 : 0; const U = t => head ? t : 1 - t; // t: 0 cua → 1 cap
  const X = t => x0 + U(t) * L, spY = t => { const u = U(t); return at(B, u) + (at(T, u) - at(B, u)) * .5; };
  const tube = (pts, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, r, 6), boneM);
  const r0 = L * .006;
  const spine = []; for (let t = .06; t <= .78; t += .034) spine.push(V(X(t), spY(t), zc));
  BONES.add(tube(spine, r0 * 1.2));
  spine.forEach((p, i) => { const t = .06 + i * .034, u = U(t); const vb = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 2.1, r0 * 2.1, L * .018, 10).rotateZ(Math.PI / 2), boneM); vb.position.copy(p); BONES.add(vb);
    const hT = at(T, u), hB = at(B, u), back = (head ? -1 : 1) * L * .03;
    BONES.add(tube([p, V(p.x + back * .5, p.y + (hT - p.y) * .5, zc), V(p.x + back, hT - (hT - p.y) * .12, zc)], r0 * .5)); // apòfisi neural
    if (t < .4) BONES.add(tube([p, V(p.x + back * .5, p.y - (p.y - hB) * .5, zc), V(p.x + back, hB + (p.y - hB) * .14, zc)], r0 * .5)); // apòfisi hemal
    else if (t < .68) for (const sz of [-1, 1]) { const w = at(Wd, u); BONES.add(tube([p, V(p.x + back * .3, p.y - (p.y - hB) * .25, zc + sz * w * .8), V(p.x + back * .6, p.y - (p.y - hB) * .65, zc + sz * w * .75), V(p.x + back * .8, hB + (p.y - hB) * .2, zc + sz * w * .3)], r0 * .45)); } }); // costelles
  // crani i mandíbules
  const th = .86, hp = V(X(th), spY(th) + (at(T, U(th)) - spY(th)) * .15, zc), hl = L * .16; const hh = (at(T, U(th)) - at(B, U(th)));
  const sk = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), boneM); sk.scale.set(hl * .55, hh * .26, at(Wd, U(th)) * .7); sk.position.copy(hp); BONES.add(sk);
  const nose = X(.995), jawY = spY(.95) - hh * .12; BONES.add(tube([V(X(.8), jawY - hh * .05, zc), V(X(.9), jawY - hh * .08, zc), V(nose, jawY, zc)], r0 * .9)); BONES.add(tube([V(X(.82), spY(.82) + hh * .25, zc), V(X(.93), spY(.93) + hh * .2, zc), V(nose, jawY + hh * .1, zc)], r0 * .8));
  for (const sz of [-1, 1]) { const op = new THREE.Mesh(new THREE.CircleGeometry(hh * .32, 20, -Math.PI / 2, Math.PI), new THREE.MeshBasicMaterial({ color: 0x8ab8e8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); op.position.set(X(.76), spY(.76), zc + sz * at(Wd, U(.76)) * .9); op.rotation.y = head ? Math.PI : 0; op.userData.plate = true; BONES.add(op); }
  // radis de les aletes: cua, dorsal i anal
  const tail = V(X(.05), spY(.05), zc); const hT0 = at(T, U(.0)) - at(B, U(.0)); for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 1.5; const tip = V(X(0), tail.y + Math.sin(a) * hT0 * .55, zc); BONES.add(tube([tail, V((tail.x + tip.x) / 2, (tail.y + tip.y) / 2, zc), tip], r0 * .35)); }
  for (let t = .3; t <= .7; t += .03) { const u = U(t); const y0 = at(T, u) - (at(T, u) - spY(t)) * .1; BONES.add(tube([V(X(t), y0, zc), V(X(t) + (head ? -1 : 1) * L * .02, y0 + hh * .18, zc)], r0 * .3)); }
  // bufeta natatòria (aire: es veu fosca a la radiografia)
  const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), airM); bl.scale.set(L * .17, hh * .12, at(Wd, U(.5)) * .45); bl.position.set(X(.5), spY(.5) - hh * .1, zc); BONES.add(bl);
}
let XR = 0, xrTarget = 0;
const bgN = new THREE.Color(0x0b1517), bgX = new THREE.Color(0x01040a); const L0 = { h: R.hemi.intensity, k: R.key.intensity, e: scene.environmentIntensity ?? 1 };
R.on((dt) => { if (Math.abs(XR - xrTarget) < .001) return; XR += Math.sign(xrTarget - XR) * Math.min(Math.abs(xrTarget - XR), dt * 1.4);
  xrSkin.uniforms.k.value = XR; boneM.opacity = XR * .95; airM.opacity = XR * .55; BONES.children.forEach(c => { if (c.userData.plate) c.material.opacity = XR * .35; }); BONES.visible = XR > .01; if (xrMesh) xrMesh.visible = XR > .01;
  if (realMesh) { const mt = realMesh.material; if (!mt.transparent) { mt.transparent = true; mt.needsUpdate = true; } mt.opacity = 1 - XR * .97; mt.depthWrite = XR < .5; }
  if (scene.background?.isColor) scene.background.copy(bgN).lerp(bgX, XR); else { scene.backgroundIntensity = .85 * (1 - XR * .97); } R.hemi.intensity = L0.h * (1 - XR * .95); R.key.intensity = L0.k * (1 - XR * .95); scene.environmentIntensity = L0.e * (1 - XR * .92); });
function xray(on) { xrTarget = on ? 1 : 0; xBtn.classList.toggle('on', on); xBtn.innerHTML = on ? '☢ Raigs X: ON' : '☢ Raigs X'; }
const xBtn = document.createElement('button'); xBtn.className = 'ch'; xBtn.style.cssText = 'position:fixed;left:12px;top:60px;z-index:9;background:rgba(4,16,14,.88);border-color:#8ac8ff;color:#cfe6ff;display:none'; xBtn.innerHTML = '☢ Raigs X'; document.body.appendChild(xBtn); xBtn.onclick = () => xray(xrTarget < .5);
new GLTFLoader().load('../../assets/models/barramundi.glb', g => { const m = g.scene.getObjectByProperty('isMesh', true); if (!m) return;
  REAL.add(g.scene); g.scene.updateMatrixWorld(true); let bb = new THREE.Box3().setFromObject(g.scene); const sz = bb.getSize(V());
  // el model és llarg en z: el girem perquè quedi en x, amb el cap a +x com el llobarro procedural
  REAL.rotation.y = Math.PI / 2; REAL.updateMatrixWorld(true); const fb = new THREE.Box3().setFromObject(F); const fl = fb.getSize(V()).x;
  const s = fl / sz.z * 1.05; REAL.scale.setScalar(s); REAL.updateMatrixWorld(true); bb = new THREE.Box3().setFromObject(REAL); const c = bb.getCenter(V()), fc = fb.getCenter(V());
  REAL.position.add(V(fc.x - c.x, .06 - bb.min.y + .005, fc.z - c.z)); REAL.updateMatrixWorld(true);
  realMesh = m; m.castShadow = true; m.material = m.material.clone(); m.userData.part = 'escates';
  xrMesh = new THREE.Mesh(m.geometry, xrSkin); xrMesh.visible = false; m.parent.add(xrMesh); xrMesh.position.copy(m.position); xrMesh.quaternion.copy(m.quaternion); xrMesh.scale.copy(m.scale);
  m.userData.headPlus = true;
  buildBones(); hideProc(); xBtn.style.display = ''; R.REAL = REAL; });
R.onReset(() => { xray(false); });
R.xray = xray; R.xBtn = xBtn;


const CAM_AQ = { t: V(3.0, 1, 0), r: 2.2, dir: V(0, .15, 1) };
R.mira = [
  { t: "Un <b>llobarro</b> de la peixateria, a la safata de dissecció.", d: "Els peixos són vertebrats que viuen a l'aigua, respiren per <b>brànquies</b> i es mouen amb <b>aletes</b>.", btn: 'Comencem' },
  { tap: ['escates', 'aletes'], t: "Toca les escates del cos i les aletes.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'linia', t: "Fixa't en la ratlla fosca del costat. Toca-la.", ok: `<b>Línia lateral.</b> ${INFO.linia.d}` },
  { tap: 'opercle', t: "Toca la tapa que hi ha darrere de l'ull.", ok: `<b>Opercle.</b> ${INFO.opercle.d}` },
  { tap: 'bufeta', t: "Mirem per dins. Toca la bossa blanca.", enter: () => inside(true), leave: () => inside(false), ok: `<b>Bufeta natatòria.</b> ${INFO.bufeta.d}` },
  { cam: { t: V(0, .3, 0), r: 1.9, dir: V(0, .15, 1) }, t: "Fes-li una <b>radiografia</b>: toca el botó <b>☢ Raigs X</b> de dalt a la dreta.", d: "Els raigs X travessen la carn però no els ossos: així veiem l'<b>esquelet</b>. La <b>columna vertebral</b> el fa vertebrat. La taca fosca és la <b>bufeta natatòria</b>: és plena d'aire.", custom: (R, S) => { const chk = setInterval(() => { if (XR > .9) { clearInterval(chk); S.finish('<b>Això és un esquelet d\'os:</b> crani, columna amb vèrtebres, costelles i els radis de les aletes.', 'Següent'); } }, 200); }, leave: () => xray(false) },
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
