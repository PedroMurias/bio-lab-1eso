import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain, glowTex } from '../../lib/bio3d.js';
import { frog, tadpole, lizard, eggs, am } from '../../lib/animals.js';
import { rock } from '../../lib/geo.js';

const INFO = {
  granota: { n: 'Granota', g: 'Amfibi', d: "Pell <b>nua i humida</b>. Respira amb <b>pulmons i a través de la pell</b>: per això ha de viure a prop de l'aigua.", col: '#4a8a3a', r: 1.2 },
  ousG: { n: 'Ous de granota', d: "Ous <b>sense closca</b>, dins d'una gelatina. S'han de pondre a l'aigua o s'assecarien.", col: '#2a2a1a', r: .9 },
  capgros: { n: 'Capgròs', d: "La larva de la granota: viu a l'aigua, té <b>cua</b> i respira per <b>brànquies</b>, com un peix.", col: '#2a2a1a', r: .9 },
  sargantana: { n: 'Sargantana', g: 'Rèptil', d: "Pell seca coberta d'<b>escates</b>. Respira per pulmons tota la vida. Per escalfar-se necessita el <b>sol</b>.", col: '#6a8a4a', r: 1.2 },
  ousR: { n: 'Ous de rèptil', d: "Ous amb <b>closca</b> i membranes que no deixen que s'assequin: es poden pondre <b>a terra</b>, lluny de l'aigua.", col: '#f0ece0', r: .9 },
};
const R = room({
  unit: 't8', sala: 'sala3', unitName: 'Els animals vertebrats', title: 'Amfibis i rèptils',
  how: ["Una bassa: granotes, capgrossos i una sargantana al sol.", 'Fes créixer un capgròs i escalfa la sargantana.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: la bassa.'],
  bg: 0x0d1612, info: INFO, view: { t: V(0, .3, 0), r: 3.2, dir: V(0, .55, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0d1612, 12, 26);
const grassT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a6a2a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${50 + Math.random() * 50},${80 + Math.random() * 60},${30 + Math.random() * 30},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 4); } });
const ground = mesh(null, new THREE.CylinderGeometry(3.6, 3.8, .3, 72), { map: grassT, roughness: 1, bumpMap: grassT, bumpScale: 2 }); ground.position.y = -.15;
const pond = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x2a5a4a, roughness: .05, clearcoat: 1, transparent: true, opacity: .85 })); pond.position.set(-1, .01, .2); W.add(pond);
// nenúfar + granota
const pad = new THREE.Mesh(new THREE.CircleGeometry(.4, 32, .3, Math.PI * 1.85).rotateX(-Math.PI / 2), am(0x3a8a3a, { side: THREE.DoubleSide })); pad.position.set(-1.2, .02, -.1); W.add(pad);
const FR = frog({ s: 1.3 }); FR.position.set(-1.2, .02, -.1); FR.rotation.y = .5; W.add(FR); R.part('granota', FR);
const SPAWN = eggs({ n: 30, r: .035, col: 0x2a2a1a, spread: .2 }); SPAWN.position.set(-.5, .0, .7); W.add(SPAWN); SPAWN.children.forEach(e => { const j = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .9, roughness: .05, transparent: true, opacity: .4 })); j.position.copy(e.position); SPAWN.add(j); }); R.part('ousG', SPAWN);
const TADS = []; for (let i = 0; i < 4; i++) { const t = tadpole({ s: 1.4 }); t.position.set(-1.6 + i * .3, .0, .5 + (i % 2) * .3); W.add(t); TADS.push(t); } R.part('capgros', TADS[0]); TADS.forEach(t => t.traverse(m => { if (m.isMesh) m.userData.part = 'capgros'; }));
// roca amb sargantana i ous
const RK = rock('granit', { s: .55, seed: 3 }); RK.position.set(1.5, 0, -.3); W.add(RK);
const LZ = lizard({ s: 1.5 }); LZ.position.set(1.4, .62, -.3); W.add(LZ); R.part('sargantana', LZ);
const REG = eggs({ n: 5, r: .06, col: 0xf0ece0, spread: .1 }); REG.position.set(1.8, 0, .6); REG.children.forEach(e => e.scale.set(1, 1.3, 1)); W.add(REG); R.part('ousR', REG);
// sol
const sunG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sunG.position.set(2.8, 2.4, -1.6); sunG.scale.setScalar(1.6); W.add(sunG);
const sunL = new THREE.PointLight(0xffe0a0, 0, 6, 1.2); sunL.position.copy(sunG.position); W.add(sunL);
let temp = 25, lzT = 0;
// metamorfosi (un individu)
const MET = new THREE.Group(); MET.position.set(-.6, .02, .3); W.add(MET); MET.visible = false;
const mE = eggs({ n: 1, r: .05, col: 0x2a2a1a }); const mT = tadpole({ s: 2 }); const mF = frog({ s: .9 }); [mE, mT, mF].forEach(o => MET.add(o));
const legs = new THREE.Group(); mT.add(legs); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.008, .006, .08, 6), am(0x2a2a1a)); l.position.set(-.06, .05, s * .05); l.rotation.x = s * .9; legs.add(l); }
const fTail = new THREE.Mesh(new THREE.ConeGeometry(.05, .3, 8).rotateZ(Math.PI / 2), am(0x4a8a3a)); fTail.position.set(-.35, .15, 0); mF.add(fTail);
function morph(d) { const s = d < 6 ? 0 : d < 40 ? 1 : 2; mE.visible = s === 0; mT.visible = s === 1; mF.visible = s === 2; legs.visible = d > 22; legs.scale.setScalar(Math.min(1, (d - 22) / 10)); mT.scale.setScalar(.6 + Math.min(1, (d - 6) / 30) * .8); fTail.scale.setScalar(Math.max(.01, 1 - (d - 40) / 15)); fTail.visible = d < 55; mF.scale.setScalar(.5 + Math.min(1, (d - 40) / 30) * .5); return s === 0 ? 'Ou' : d < 22 ? 'Capgròs (brànquies i cua)' : d < 40 ? 'Capgròs amb potes' : d < 55 ? 'Granoteta amb cua' : 'Granota (pulmons)'; }
R.on((dt, t) => { TADS.forEach((tp, i) => { tp.position.x = -1.6 + i * .3 + Math.sin(t * .8 + i) * .15; tp.rotation.y = Math.cos(t * .8 + i) > 0 ? 0 : Math.PI; tp.userData.tail.rotation.y = Math.sin(t * 8 + i) * .4; }); mT.userData.tail.rotation.y = Math.sin(t * 8) * .4;
  const act = Math.max(0, Math.min(1, (temp - 14) / 18)); lzT += dt * act * 2.5; LZ.position.x = 1.4 + Math.sin(lzT * .7) * .25 * act; LZ.rotation.y = Math.cos(lzT * .7) * .5 * act; LZ.userData.parts.potes.position.y = Math.abs(Math.sin(lzT * 6)) * .01 * act; });
function setTemp(v) { temp = v; sunL.intensity = Math.max(0, (v - 10) / 25) * 6; sunG.material.opacity = Math.max(.1, (v - 8) / 30); scene.environmentIntensity = .25 + (v - 5) / 35 * .35; }
setTemp(25);
R.onReset(() => { MET.visible = false; setTemp(25); });

R.mira = [
  { t: "Una bassa a la primavera.", d: "Hi viuen <b>amfibis</b> (granotes) i, a les roques del costat, <b>rèptils</b> (sargantanes).", btn: 'Comencem' },
  { tap: 'granota', t: "Toca la granota del nenúfar.", ok: `<b>Granota.</b> ${INFO.granota.d}` },
  { tap: ['ousG', 'capgros'], t: "Toca els ous de dins l'aigua i un capgròs.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'sargantana', t: "Toca la sargantana de la roca.", ok: `<b>Sargantana.</b> ${INFO.sargantana.d}` },
  { tap: 'ousR', t: "Toca els ous blancs de terra.", ok: `<b>Ous de rèptil.</b> ${INFO.ousR.d}` },
  { t: "<b>Amfibis</b>: «doble vida», a l'aigua i a terra, amb metamorfosi. <b>Rèptils</b>: escates i ous amb closca, independents de l'aigua.", d: "Tots dos són <b>ectoterms</b>: la seva temperatura depèn de la de l'ambient.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: segueix un ou de granota durant 3 mesos.", cam: { t: V(-.6, .2, .3), r: 1.3, dir: V(0, .5, 1) }, enter: () => { MET.visible = true; morph(0); }, leave: () => { MET.visible = false; },
    slider: { min: 0, max: 80, step: .5, val: 0, fmt: v => `dia ${Math.floor(v)}`, on: (R, v) => R.say(`<b>${morph(v)}</b>`), goal: v => v >= 78, ok: "<b>✓ Metamorfosi completa!</b> De capgròs amb brànquies a granota amb pulmons: la cua s'ha reabsorbit." } },
  { t: "Repte 2: és un matí fred i la sargantana gairebé no es mou. Fes sortir el sol.", cam: { t: V(1.4, .6, -.2), r: 1.6, dir: V(-.2, .5, 1) }, enter: () => setTemp(8), slider: { min: 5, max: 35, step: 1, val: 8, fmt: v => `${v} °C`, on: (R, v) => setTemp(v), goal: v => v >= 30, ok: "<b>✓ Ara corre!</b> Els rèptils són <b>ectoterms</b>: s'escalfen amb el sol. Amb fred es tornen lents. Per això hi ha més rèptils als llocs càlids." } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Per què els amfibis han de viure en llocs humits?", o: ['Respiren en part per la pell, que ha d\'estar humida', 'Perquè no saben caminar', 'Perquè només mengen peixos'], a: 'Respiren en part per la pell, que ha d\'estar humida', e: "Si la pell s'asseca, no poden respirar bé." },
    { q: "Per què els ous dels rèptils es poden desenvolupar a terra i els de granota no?", o: ['Tenen closca i membranes que eviten que s\'assequin', 'Són més grans', 'Els rèptils els tapen amb sorra'], a: 'Tenen closca i membranes que eviten que s\'assequin', e: "Va ser un gran avenç: poder reproduir-se lluny de l'aigua." },
    { q: "Què és la muda en les serps i les sargantanes?", o: ['Desprendre\'s de la capa externa de la pell', 'Canviar de color', 'Perdre la cua'], a: 'Desprendre\'s de la capa externa de la pell', e: "Les escates velles es renoven." },
  ] },
];
R.quiz = [
  { q: "Com respira una granota adulta?", o: ['Amb pulmons i a través de la pell', 'Amb brànquies', 'Només amb la pell'], a: 0, e: "El capgròs, en canvi, té brànquies." },
  { q: "Què vol dir la paraula «amfibi»?", o: ["Doble vida: a l'aigua i a la terra", 'Pell humida', 'Que salta'], a: 0, e: "Amphi = doble; bios = vida." },
  { q: "Quin avantatge va suposar l'ou amb closca per als rèptils?", o: ['Poder reproduir-se lluny de l\'aigua', 'Fer més ous', 'Nedar millor'], a: 0, e: "La closca evita que l'ou s'assequi." },
];
R.obs = { title: 'La bassa', intro: 'Toca un animal.', list: ['granota', 'ousG', 'capgros', 'sargantana', 'ousR'] };
R.start();
