import { room, V, THREE } from '../../lib/room.js';
import { grain, glowTex } from '../../lib/bio3d.js';
import { rock } from '../../lib/geo.js';

const INFO = {
  cambra: { n: 'Cambra magmàtica', g: 'Roques magmàtiques plutòniques', d: "<b>Magma</b>: roca fosa i molt calenta. Si es refreda <b>a poc a poc, sota terra</b>, es formen roques com el <b>granit</b>.", col: '#ff7a3a', r: 3 },
  volca: { n: 'Volcà', g: 'Roques magmàtiques volcàniques', d: "El magma que surt a fora es diu <b>lava</b>. Es refreda de pressa i forma roques com el <b>basalt</b>.", col: '#ff5a2a', r: 3 },
  muntanya: { n: 'Muntanya', g: 'Meteorització i erosió', d: "La pluja, el gel, el vent i els éssers vius <b>trenquen</b> les roques (meteorització). L'aigua i el vent n'arrenquen els trossos (erosió).", col: '#a8a8a8', r: 3.2 },
  riu: { n: 'Riu', g: 'Transport', d: "El riu <b>transporta</b> còdols, sorra i fang. Pel camí els arrodoneix.", col: '#5ab8ff', r: 3 },
  mar: { n: 'Fons del mar', g: 'Sedimentació i compactació', d: "Quan l'aigua perd força, els materials es dipositen en <b>capes</b> (sedimentació). Amb el pes i milions d'anys es premsen i es <b>cimenten</b>: roques sedimentàries.", col: '#e0c070', r: 3 },
  fons: { n: 'Zona profunda', g: 'Metamorfisme', d: "Molt endins, la <b>pressió i la temperatura</b> transformen les roques sense fondre-les: roques metamòrfiques com el <b>marbre</b> o la pissarra.", col: '#a890ff', r: 3 },
};
const R = room({
  unit: 't2', sala: 'sala4', unitName: 'La geosfera', title: 'El cicle de les roques',
  how: ['Un tros de paisatge tallat: on neix cada roca.', 'Porta cada roca on es forma i ordena el cicle.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: segueix el cicle.'],
  bg: 0x0d1418, info: INFO, view: { t: V(0, 0, 0), r: 5.2, dir: V(.15, .55, 1), pz: 1.5 },
});
const { W, scene, tween } = R;
scene.fog = new THREE.Fog(0x0d1418, 16, 34);
R.key.position.set(4, 10, 6);
// relleu
const BW = 8, BD = 4, BASE = -2.2;
const g2 = (x, z, cx, cz, sx, sz) => Math.exp(-((x - cx) ** 2) / (2 * sx * sx) - ((z - cz) ** 2) / (2 * sz * sz));
const H = (x, z) => { let h = .25 + 1.7 * g2(x, z, -2.6, -.3, .9, .9) + .5 * g2(x, z, -1.4, .6, .7, .6); const dv = Math.hypot(x - .9, z + .1); h += Math.max(0, 1.45 - dv * 1.25) - (dv < .3 ? (.3 - dv) * 1.2 : 0); const sea = 1 / (1 + Math.exp(-(x - 2.6) * 4)); h = h * (1 - sea) + (-.55) * sea; h -= .18 * g2(x, z, -.6, .9 - (x + 2) * .05, 2.5, .12) * (x < 2.4 ? 1 : 0); return h; };
const top = new THREE.PlaneGeometry(BW, BD, 160, 80); top.rotateX(-Math.PI / 2);
{ const p = top.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = H(x, z); p.setY(i, h); let col; if (h < -.3) col = [.82, .74, .55]; else if (h < .35) col = [.36, .52, .25]; else if (h < 1.1) col = [.42, .48, .3]; else col = [.55, .53, .5]; if (Math.hypot(x - .9, z + .1) < .55) col = [.25, .22, .22]; c.set(col, i * 3); } top.setAttribute('color', new THREE.BufferAttribute(c, 3)); top.computeVertexNormals(); }
const topM = new THREE.Mesh(top, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .9, bumpMap: grain, bumpScale: 2 })); topM.receiveShadow = topM.castShadow = true; W.add(topM);
// cara frontal tallada amb capes
const FW = 1024, FH = 512; const fcv = document.createElement('canvas'); fcv.width = FW; fcv.height = FH; const fg = fcv.getContext('2d');
const yMax = 2.2, toPx = (x, y) => [(x + BW / 2) / BW * FW, (yMax - y) / (yMax - BASE) * FH];
{ fg.fillStyle = '#6a5a4a'; fg.fillRect(0, 0, FW, FH);
  for (let i = 0; i < 2500; i++) { fg.fillStyle = `rgba(${40 + Math.random() * 50},${30 + Math.random() * 40},${25 + Math.random() * 30},.35)`; fg.fillRect(Math.random() * FW, Math.random() * FH, 2 + Math.random() * 5, 2 + Math.random() * 4); }
  // capes sedimentàries sota el mar
  const cols = ['#d8c08a', '#b89a6a', '#e0d0a0', '#a88a5a', '#c8b080', '#9a7a50'];
  for (let k = 0; k < 6; k++) { fg.fillStyle = cols[k]; fg.beginPath(); const y0 = -.6 - k * .22; for (let x = 1.4; x <= 4.01; x += .05) { const [px, py] = toPx(x, y0 - Math.max(0, 2.3 - x) * .25 + Math.sin(x * 3 + k) * .02); x === 1.4 ? fg.moveTo(px, py) : fg.lineTo(px, py); } for (let x = 4; x >= 1.4; x -= .05) { const [px, py] = toPx(x, y0 - .22 - Math.max(0, 2.3 - x) * .25); fg.lineTo(px, py); } fg.fill(); }
  // zona metamòrfica profunda
  const mg = fg.createLinearGradient(0, toPx(0, -1.3)[1], 0, FH); mg.addColorStop(0, 'rgba(140,110,220,0)'); mg.addColorStop(1, 'rgba(140,110,220,.75)'); fg.fillStyle = mg; fg.fillRect(0, toPx(0, -1.3)[1], toPx(1.2, 0)[0], FH);
  for (let i = 0; i < 40; i++) { fg.strokeStyle = 'rgba(200,190,255,.25)'; fg.lineWidth = 2; fg.beginPath(); const y = toPx(0, -1.5 - Math.random() * .6)[1]; fg.moveTo(0, y); for (let x = 0; x < toPx(1.2, 0)[0]; x += 20) fg.lineTo(x, y + Math.sin(x * .03 + i) * 4); fg.stroke(); }
  // granit (plutó) sota la muntanya
  fg.fillStyle = '#c8a8a0'; fg.beginPath(); fg.ellipse(...toPx(-2.6, -.6), 110, 70, 0, 0, 7); fg.fill(); for (let i = 0; i < 300; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()); const [cx, cy] = toPx(-2.6, -.6); fg.fillStyle = ['#e8a8a0', '#1a1a1a', '#eeeeee'][i % 3]; fg.fillRect(cx + Math.cos(a) * r * 105, cy + Math.sin(a) * r * 65, 4, 4); }
  // cambra magmàtica i xemeneia
  const [mx, my] = toPx(.9, -1.2); const gr = fg.createRadialGradient(mx, my, 10, mx, my, 120); gr.addColorStop(0, '#fff0a0'); gr.addColorStop(.35, '#ff8a20'); gr.addColorStop(1, '#a02a10'); fg.fillStyle = gr; fg.beginPath(); fg.ellipse(mx, my, 125, 62, 0, 0, 7); fg.fill();
  fg.fillStyle = '#ff7a20'; fg.beginPath(); const [a1] = toPx(.82, 0), [a2] = toPx(.98, 0); fg.moveTo(a1, my - 50); fg.lineTo(a1 + 4, toPx(0, 1.55)[1]); fg.lineTo(a2 - 4, toPx(0, 1.55)[1]); fg.lineTo(a2, my - 50); fg.fill(); }
const ftex = new THREE.CanvasTexture(fcv); ftex.colorSpace = THREE.SRGBColorSpace;
const sh = new THREE.Shape(); sh.moveTo(-BW / 2, BASE); sh.lineTo(BW / 2, BASE); for (let x = BW / 2; x >= -BW / 2 - 1e-6; x -= BW / 160) sh.lineTo(x, H(x, BD / 2)); sh.closePath();
const fgeo = new THREE.ShapeGeometry(sh, 1); { const p = fgeo.attributes.position, uv = fgeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + BW / 2) / BW, (p.getY(i) - BASE) / (yMax - BASE)); }
const front = new THREE.Mesh(fgeo, new THREE.MeshPhysicalMaterial({ map: ftex, roughness: .85, bumpMap: grain, bumpScale: 1.5, emissive: 0xffffff, emissiveMap: ftex, emissiveIntensity: .12 })); front.position.z = BD / 2; W.add(front);
// laterals i base (fosc)
const sideM = new THREE.MeshPhysicalMaterial({ color: 0x4a3c30, roughness: .9 });
for (const sx of [-1, 1]) { const s2 = new THREE.Shape(); s2.moveTo(-BD / 2, BASE); s2.lineTo(BD / 2, BASE); for (let z = BD / 2; z >= -BD / 2 - 1e-6; z -= BD / 80) s2.lineTo(z, H(sx * BW / 2, z)); s2.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s2), sideM); m.rotation.y = sx * Math.PI / 2; m.position.x = sx * BW / 2; if (sx < 0) m.scale.x = -1; W.add(m); }
// mar
const sea = new THREE.Mesh(new THREE.BoxGeometry(BW / 2 - 2.6 + 1.4, .62, BD), new THREE.MeshPhysicalMaterial({ color: 0x1a6aa0, transmission: .3, roughness: .05, transparent: true, opacity: .75, clearcoat: 1 })); sea.position.set(2.6 - .7 + (BW / 2 - 2.6 + 1.4) / 2 - .0, -.55 + .31 + .02, 0); W.add(sea);
// lava
const lava = new THREE.Mesh(new THREE.CircleGeometry(.28, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff7a20 })); lava.position.set(.9, H(.9, -.1) + .02, -.1); W.add(lava);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff6a20, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(1.6); glow.position.copy(lava.position).add(V(0, .2, 0)); W.add(glow);
const SMOKE = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8a8480, transparent: true, opacity: .35, depthWrite: false }), 24); W.add(SMOKE);
// riu (partícules d'aigua)
const RIV = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0x8ad0ff }), 90); W.add(RIV);
const riverPt = u => { const x = -1.9 + u * 4.6, z = .9 - (x + 2) * .05; return V(x, H(x, z) + .03, z); };
// sediments que cauen al mar
const SED = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.025, 0), new THREE.MeshStandardMaterial({ color: 0xc8a878 }), 40); W.add(SED);
// àncores
const anc = (k, x, y, z) => { const a = new THREE.Object3D(); a.position.set(x, y, z); W.add(a); R.objs[k] = a; a.userData.dy = .1; return a; };
anc('cambra', .9, -1.2, BD / 2 + .02); anc('volca', .9, 1.4, -.1); anc('muntanya', -2.6, 1.9, -.3); anc('riu', -.4, .3, .85); anc('mar', 3.1, -.9, BD / 2 + .02); anc('fons', -.8, -1.75, BD / 2 + .02);
front.userData.part = 'front'; topM.userData.part = 'top';
// toc sobre el relleu o la cara: tria la zona més propera
const pick = (p) => { let best = null, bd = 1e9; for (const k of ['cambra', 'volca', 'muntanya', 'riu', 'mar', 'fons']) { const d = R.wpos(R.objs[k]).distanceTo(p); if (d < bd) { bd = d; best = k; } } return best; };
R.resolvePart = h => (h.object === topM || h.object === front) ? pick(h.point) : h.object.userData.part;
// destins i roques per arrossegar
const ROCKS = {};
const RIN = { granit: { n: 'Granit', to: 'cambra' }, basalt: { n: 'Basalt', to: 'volca' }, gres: { n: 'Gres', to: 'mar' }, marbre: { n: 'Marbre', to: 'fons' } };
Object.keys(RIN).forEach((k, i) => { const r = rock(k, { s: .17, seed: i + 3 }); r.position.set(-1.8 + i * 1.2, -2.0, BD / 2 + 1.1); r.userData.home = r.position.clone(); r.userData.grab = .4; r.visible = false; W.add(r); ROCKS['r' + k] = r; R.part('r' + k, r); INFO['r' + k] = { n: RIN[k].n, col: '#ddd' }; });
const shelf = new THREE.Mesh(new THREE.BoxGeometry(5.6, .08, .7), new THREE.MeshPhysicalMaterial({ color: 0x2a3438, roughness: .6 })); shelf.position.set(0, -2.04, BD / 2 + 1.1); shelf.visible = false; W.add(shelf);

R.on((dt, t) => {
  const d = new THREE.Object3D();
  for (let i = 0; i < 24; i++) { const ph = (t * .15 + i / 24) % 1; d.position.copy(lava.position).add(V(Math.sin(i * 3) * .2 * ph, .2 + ph * 1.8, Math.cos(i * 2) * .2 * ph + ph * .3)); d.scale.setScalar(.5 + ph * 2.2); d.updateMatrix(); SMOKE.setMatrixAt(i, d.matrix); } SMOKE.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 90; i++) { const u = (t * .08 + i / 90) % 1; const p = riverPt(u); d.position.copy(p).add(V(0, 0, Math.sin(i * 7) * .05)); d.scale.setScalar(1); d.updateMatrix(); RIV.setMatrixAt(i, d.matrix); } RIV.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 40; i++) { const ph = (t * .1 + i / 40) % 1; d.position.set(2.75 + ph * 1.2 + Math.sin(i) * .1, -.05 - ph * .45, .2 + Math.cos(i * 3) * 1.4); d.updateMatrix(); SED.setMatrixAt(i, d.matrix); } SED.instanceMatrix.needsUpdate = true;
  glow.material.opacity = .7 + Math.sin(t * 3) * .2;
});
const showRocks = on => { shelf.visible = on; for (const k in ROCKS) { ROCKS[k].visible = on; ROCKS[k].position.copy(ROCKS[k].userData.home); ROCKS[k].scale.setScalar(1); } };
R.onReset(() => showRocks(false));

const CAM_F = { t: V(0, -.6, 1.4), r: 5.4, dir: V(0, .35, 1), pz: 1.6 };
R.mira = [
  { t: "Un tros de paisatge tallat: muntanya, volcà, riu i mar.", d: "Les roques no són eternes: es formen, es destrueixen i es transformen en un <b>cicle</b> que dura milions d'anys.", btn: 'Comencem' },
  { tap: 'cambra', cam: CAM_F, zoom: false, t: "Toca la bossa taronja de sota el volcà.", ok: `<b>Cambra magmàtica.</b> ${INFO.cambra.d}` },
  { tap: 'volca', zoom: false, t: "Toca el cràter del volcà.", ok: `<b>Volcà.</b> ${INFO.volca.d}` },
  { tap: 'muntanya', zoom: false, t: "Toca el cim de la muntanya.", ok: `<b>Muntanya.</b> ${INFO.muntanya.d} Fixa't que el seu nucli és de granit que ha quedat al descobert.` },
  { tap: 'riu', zoom: false, t: "Toca el riu.", ok: `<b>Riu.</b> ${INFO.riu.d}` },
  { tap: 'mar', cam: CAM_F, zoom: false, t: "Toca les capes de sota el mar.", ok: `<b>Fons del mar.</b> ${INFO.mar.d}` },
  { tap: 'fons', cam: CAM_F, zoom: false, t: "Toca la zona lila, la més profunda.", ok: `<b>Metamorfisme.</b> ${INFO.fons.d}` },
  { t: "<b>Magma</b> → roca magmàtica → <b>erosió</b> → sediments → roca sedimentària → <b>calor i pressió</b> → metamòrfica → es fon → magma...", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: porta cada roca al lloc on es forma.", cam: { t: V(0, -1, 1.6), r: 5.6, dir: V(0, .45, 1), pz: 1.7 }, enter: () => showRocks(true), leave: () => showRocks(false),
    drag: { items: ['rgranit', 'rbasalt', 'rgres', 'rmarbre'], y: -2.0, to: k => R.objs[RIN[k.slice(1)].to], r: 1.0,
      wrong: (R, k) => { const p = R.wpos(R.objs[k]); let best = null, bd = 9; for (const z of ['cambra', 'volca', 'mar', 'fons']) { const q = R.wpos(R.objs[z]); const dd = Math.hypot(p.x - q.x, p.z - q.z); if (dd < bd) { bd = dd; best = z; } } return bd < 1.2 ? `El ${RIN[k.slice(1)].n.toLowerCase()} no es forma aquí (${INFO[best].n.toLowerCase()}).` : null; },
      onDrop: async (R, k, ob) => { const z = RIN[k.slice(1)].to; await R.moveTo(ob, R.wpos(R.objs[z]).add(V(0, .15, .25)), 400); R.ok(`<b>${RIN[k.slice(1)].n}</b> → ${INFO[z].n.toLowerCase()}. ${INFO[z].d}`); },
      ok: "<b>✓ Totes al seu lloc!</b> Cada tipus de roca neix en un lloc diferent del cicle." } },
  { t: "Repte 2: un basalt es converteix en roca sedimentària. Ordena els processos.", order: { items: ['Meteorització', 'Erosió', 'Transport', 'Sedimentació', 'Compactació'], onStep: (R, i) => { const z = ['muntanya', 'muntanya', 'riu', 'mar', 'mar'][i]; R.label(['Meteorització', 'Erosió', 'Transport', 'Sedimentació', 'Compactació'][i], R.objs[z]); } } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Què ha de passar perquè una roca metamòrfica es converteixi en magmàtica?", o: ["Ha de fondre's i després refredar-se", 'Ha de patir erosió', 'Ha de ser transportada pel riu'], a: "Ha de fondre's i després refredar-se", e: "Primer es torna magma." },
    { q: "Quin procés passa quan l'agent que transporta els materials perd energia?", o: ['La sedimentació', 'La meteorització', 'El metamorfisme'], a: 'La sedimentació', e: "Quan el riu arriba al mar va més lent i deixa caure la càrrega." },
    { q: "El granit es forma en profunditat. Per què el trobem a la superfície, com al Montseny?", o: ["L'erosió ha desgastat durant milions d'anys les roques de sobre", "Perquè un volcà l'ha llançat", 'Perquè hi ha caigut del cel'], a: "L'erosió ha desgastat durant milions d'anys les roques de sobre", e: "Com la muntanya d'aquesta escena." },
  ] },
];
R.quiz = [
  { q: "Què és el magma?", o: ["Roca fosa i molt calenta de l'interior de la Terra", 'Aigua calenta', 'Sorra molt fina'], a: 0, e: "Quan surt per un volcà, es diu lava." },
  { q: "Com s'anomena el magma quan surt a la superfície per un volcà?", o: ['Lava', 'Sediment', 'Marbre'], a: 0, e: "Lava." },
  { q: "Què passa amb els sediments que un riu porta fins al mar?", o: ["S'acumulen en capes que, amb el temps, es compacten i formen roca", 'Es dissolen i desapareixen', 'Es tornen magma immediatament'], a: 0, e: "Així es formen les roques sedimentàries." },
];
R.obs = { title: 'El cicle de les roques', intro: 'Toca un lloc del paisatge.', list: ['muntanya', 'riu', 'mar', 'fons', 'cambra', 'volca'] };
R.start();
