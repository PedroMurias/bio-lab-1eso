import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain, glowTex } from '../../lib/bio3d.js';
import { starfield } from '../../lib/space.js';

// altitud (km) → alçada a l'escena
const KM = [0, 12, 50, 85, 600, 10000], YS = [0, 1.3, 2.6, 3.5, 5.0, 6.0];
const ky = km => { for (let i = 0; i < KM.length - 1; i++) if (km <= KM[i + 1]) return YS[i] + (km - KM[i]) / (KM[i + 1] - KM[i]) * (YS[i + 1] - YS[i]); return 6; };
const TEMP = km => km <= 12 ? 15 - km * 5.9 : km <= 20 ? -56 : km <= 50 ? -56 + (km - 20) / 30 * 56 : km <= 85 ? 0 - (km - 50) / 35 * 90 : km <= 600 ? -90 + (km - 85) / 515 * 1100 : 1000;
const LAY = [
  ['tropo', 'Troposfera', 0, 12, '#5ab8ff', "Fins a uns 12 km. Hi ha el <b>75 % de l'aire</b>, hi vivim i s'hi formen els <b>núvols i la pluja</b>. Com més amunt, més fred."],
  ['estrato', 'Estratosfera', 12, 50, '#7a9aff', "Fins a 50 km. Hi ha la <b>capa d'ozó</b>, que ens protegeix dels raigs ultraviolats del Sol. Aquí la temperatura <b>puja</b> amb l'altura."],
  ['meso', 'Mesosfera', 50, 85, '#9a7aff', "Fins a 85 km. La més freda (−90 °C). Aquí es cremen els <b>meteorits</b>: són les estrelles fugaces."],
  ['termo', 'Termosfera', 85, 600, '#c07aff', "Fins a 600 km. L'aire és molt prim. Hi ha les <b>aurores boreals</b> i hi volta l'Estació Espacial Internacional."],
  ['exo', 'Exosfera', 600, 10000, '#5a5a8a', "L'última capa: l'aire es va perdent cap a l'espai. Hi volten molts <b>satèl·lits</b>."],
];
const INFO = {}; LAY.forEach(([k, n, a, b, col, d]) => INFO[k] = { n, g: `${a}–${b.toLocaleString('ca')} km`, d, col, r: 2.4 });
INFO.ozo = { n: "Capa d'ozó", d: "Gas ozó (O₃) que absorbeix els raigs <b>ultraviolats</b>. Sense ella, la vida a terra seria impossible.", col: '#60d0ff', r: 2 };
const R = room({
  unit: 't3', sala: 'sala1', unitName: "L'atmosfera i la hidrosfera", title: "Les capes de l'atmosfera",
  how: ["Una columna d'aire des de terra fins a l'espai.", 'Puja un globus sonda i ordena les capes.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: puja i baixa per l\'atmosfera.'],
  bg: 0x02040a, info: INFO, view: { t: V(.3, 3, 0), r: 4.6, dir: V(0, .15, 1), pz: 1.25 }, maxPolar: 1.9,
});
const { W, scene, tween } = R;
scene.add(starfield(1800));
R.key.position.set(6, 12, 8);
// terra
const groundT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a7a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${60 + Math.random() * 60},${90 + Math.random() * 60},${40 + Math.random() * 30},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.fillStyle = '#2a6aa0'; g.beginPath(); g.ellipse(380, 360, 140, 110, .3, 0, 7); g.fill(); });
const ground = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, .3, 64), new THREE.MeshPhysicalMaterial({ map: groundT, roughness: .9, bumpMap: grain, bumpScale: 2 })); ground.position.y = -.15; ground.receiveShadow = true; W.add(ground);
// muntanya
const mt = new THREE.Mesh(new THREE.ConeGeometry(.6, .7, 7), new THREE.MeshPhysicalMaterial({ color: 0x7a7068, roughness: .9, flatShading: true })); mt.position.set(-1.0, .35, -.6); mt.castShadow = true; W.add(mt);
const snow = new THREE.Mesh(new THREE.ConeGeometry(.21, .25, 7), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .6, flatShading: true })); snow.position.set(-1.0, .58, -.6); W.add(snow);
// capes: columna semitransparent oberta pel davant
const colR = 1.8;
LAY.forEach(([k, n, a, b, col]) => { const y0 = ky(a), y1 = ky(b); const m = new THREE.Mesh(new THREE.CylinderGeometry(colR, colR, y1 - y0, 64, 1, true, Math.PI * .55, Math.PI * 1.9), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: k === 'exo' ? .08 : .13, side: THREE.DoubleSide, depthWrite: false })); m.position.y = (y0 + y1) / 2; m.userData.part = k; W.add(m);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(colR, .012, 6, 96), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .6 })); ring.rotation.x = Math.PI / 2; ring.position.y = y1; W.add(ring);
  const back = new THREE.Mesh(new THREE.CircleGeometry(colR, 64), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .05, side: THREE.DoubleSide, depthWrite: false })); back.rotation.x = -Math.PI / 2; back.position.y = y1; W.add(back);
  const a2 = new THREE.Object3D(); a2.position.set(-1.25, (y0 + y1) / 2, .5); W.add(a2); R.objs[k] = a2; a2.userData.dy = 0;
  // etiqueta de text fixa
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 80; const g = cv.getContext('2d'); g.font = '700 40px Space Grotesk, sans-serif'; g.fillStyle = col; g.fillText(n.toUpperCase(), 10, 52); const tx = new THREE.CanvasTexture(cv); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.scale.set(1.6, .25, 1); sp.position.set(-colR - 1.0, (y0 + y1) / 2, 0); W.add(sp); });
// núvols
const cloudM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .92 });
for (let c = 0; c < 6; c++) { const cl = new THREE.Group(); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.1 + Math.random() * .08, 12, 8), cloudM); s.position.set((i - 2.5) * .1, Math.random() * .05, Math.random() * .1); cl.add(s); } cl.position.set(-1.2 + c * .45, .4 + Math.random() * .5, -.5 + Math.random() * 1); W.add(cl); }
// avió
const plane = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .22, 4, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .3, roughness: .4 })); b.rotation.z = Math.PI / 2; plane.add(b); const w = new THREE.Mesh(new THREE.BoxGeometry(.06, .01, .3), b.material); plane.add(w); const t = new THREE.Mesh(new THREE.BoxGeometry(.04, .07, .01), b.material); t.position.set(-.12, .04, 0); plane.add(t); } plane.position.set(.6, ky(10), .3); W.add(plane);
// capa d'ozó
const ozo = new THREE.Mesh(new THREE.CylinderGeometry(colR * .98, colR * .98, .18, 64, 1, true), new THREE.MeshBasicMaterial({ color: 0x60d0ff, transparent: true, opacity: .25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); ozo.position.y = ky(25); W.add(ozo); const ozA = new THREE.Object3D(); ozA.position.set(1.2, ky(25), .6); W.add(ozA); R.objs.ozo = ozA; ozo.userData.part = 'ozo';
// meteors
const MET = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.004, .012, .5, 6), new THREE.MeshBasicMaterial({ color: 0xffd080, transparent: true, blending: THREE.AdditiveBlending })); m.rotation.z = .8; W.add(m); MET.push({ m, t: Math.random() * 3 }); }
// aurora
const aur = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .7, 40, 1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(80,255,160,.9)'); gr.addColorStop(.6, 'rgba(80,200,255,.3)'); gr.addColorStop(1, 'rgba(160,80,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); aur.position.set(0, ky(150), -.8); W.add(aur);
// ISS
const iss = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: .6, roughness: .4 }); iss.add(new THREE.Mesh(new THREE.BoxGeometry(.25, .03, .03), m)); const pm = new THREE.MeshStandardMaterial({ color: 0x2a3a8a, metalness: .5, roughness: .3 }); for (const x of [-.14, .14]) for (const z of [-.08, .08]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, .005, .12), pm); p.position.set(x, 0, z); iss.add(p); } } iss.position.set(.8, ky(400), .2); W.add(iss);
// satèl·lit
const sat = iss.clone(); sat.scale.setScalar(.6); sat.position.set(-.5, ky(2000), .4); W.add(sat);
// perfil de temperatura
const pts = []; for (let km = 0; km <= 700; km += km < 100 ? 1 : 10) pts.push(V(colR + .5 + Math.max(-100, Math.min(400, TEMP(km))) / 100 * .5, ky(km), 0));
const prof = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xff6b6b })); W.add(prof);
const zero = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(colR + .5, 0, 0), V(colR + .5, 5.2, 0)]), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: .08, gapSize: .06, transparent: true, opacity: .4 })); zero.computeLineDistances(); W.add(zero);
{ const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d'); g.font = '600 30px Space Grotesk, sans-serif'; g.fillStyle = '#ff8a8a'; g.fillText('temperatura', 4, 40); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); sp.scale.set(.9, .22, 1); sp.position.set(colR + .7, -.25, 0); W.add(sp); }
// globus sonda
const bal = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xf0f0f0, roughness: .3, clearcoat: .8, transparent: true, opacity: .9 })); b.position.y = .15; bal.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .15, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.y = .03; bal.add(s); const box = new THREE.Mesh(new THREE.BoxGeometry(.05, .04, .05), new THREE.MeshStandardMaterial({ color: 0xff8a3a })); box.position.y = -.05; bal.add(box); }
bal.position.set(.3, 0, .9); W.add(bal); bal.visible = false;
let balTag = null, alt = 0;
function setAlt(km) { alt = km; bal.position.y = ky(km) + .05; const s = 1 + Math.min(4, km / 12); bal.children[0].scale.setScalar(Math.min(2.4, s)); const L = LAY.find(l => km >= l[2] && km <= l[3]) || LAY[4];
  if (balTag) balTag.e.innerHTML = `${km < 100 ? km.toFixed(0) : Math.round(km)} km · ${L[1]} · ${Math.round(TEMP(km))} °C · aire ${km < 1 ? '100' : Math.max(0, 100 * Math.exp(-km / 7.5)).toFixed(km > 20 ? 1 : 0)} %`; }
R.on((dt, t) => {
  plane.position.x = .6 + Math.sin(t * .3) * .9; plane.position.z = .3 + Math.cos(t * .3) * .4; plane.rotation.y = -t * .3 + Math.PI / 2;
  MET.forEach(M => { M.t -= dt; if (M.t < 0) { M.t = 1.5 + Math.random() * 2; M.m.position.set(-1 + Math.random() * 2, ky(80) + Math.random() * .3, -.6 + Math.random()); } M.m.position.x += dt * .6; M.m.position.y -= dt * .6; M.m.material.opacity = Math.max(0, Math.min(1, M.t - .8)); });
  const p = aur.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2 + t) * .15); p.needsUpdate = true; aur.material.opacity = .6 + Math.sin(t * .7) * .3;
  iss.rotation.y += dt * .3; sat.rotation.y -= dt * .2;
});
R.onReset(() => { bal.visible = false; balTag = null; });
const CAM_LOW = { t: V(.3, 1.3, 0), r: 2.8, dir: V(0, .2, 1) };
R.mira = [
  { t: "L'<b>atmosfera</b>: la capa d'aire que envolta la Terra.", d: "Les distàncies no són a escala: les capes de dalt són molt més gruixudes del que es veu.", btn: 'Comencem' },
  { tap: 'tropo', cam: CAM_LOW, zoom: false, t: "Toca la capa on volen els avions i hi ha els núvols.", ok: `<b>Troposfera.</b> ${LAY[0][5]}` },
  { tap: 'estrato', zoom: false, t: "Toca la capa següent.", ok: `<b>Estratosfera.</b> ${LAY[1][5]}` },
  { tap: 'meso', zoom: false, t: "Toca la capa de les estrelles fugaces.", ok: `<b>Mesosfera.</b> ${LAY[2][5]}` },
  { tap: ['termo', 'exo'], zoom: false, t: "Toca les dues capes de dalt de tot.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "La línia vermella és la <b>temperatura</b>: baixa, puja, baixa i torna a pujar.", d: "I com més amunt, menys aire: a 5.500 m ja només hi ha la meitat.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: deixa anar el globus sonda i puja'l fins a la <b>capa d'ozó</b>.", cam: { t: V(.3, 1.6, .5), r: 3.4, dir: V(0, .15, 1) }, enter: () => { bal.visible = true; balTag = R.tag('', '#ffc65c', bal, .45); setAlt(0); }, leave: () => { bal.visible = false; balTag = null; },
    slider: { min: 0, max: 60, step: .5, val: 0, fmt: v => `${v} km`, on: (R, v) => setAlt(v), goal: v => v >= 20 && v <= 32, ok: "<b>✓ Capa d'ozó, uns 25 km, a l'estratosfera.</b> Fixa't: aquí la temperatura torna a pujar perquè l'ozó absorbeix els raigs ultraviolats. I gairebé no queda aire: el globus s'ha inflat molt." } },
  { t: "Repte 2: toca les capes de baix a dalt.", order: { items: LAY.map(l => l[1]), onStep: (R, i) => R.label(LAY[i][1], R.objs[LAY[i][0]]) } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Per què a dalt d'una muntanya molt alta costa més respirar?", o: ["L'aire és menys dens i cada inspiració porta menys oxigen", "A dalt no hi ha oxigen", 'Perquè fa fred'], a: "L'aire és menys dens i cada inspiració porta menys oxigen", e: "Hi ha oxigen (21 %), però l'aire està més «estirat»." },
    { q: "Una ampolla tancada a dalt d'una muntanya es baixa a la platja i queda aixafada. Per què?", o: ['A baix la pressió atmosfèrica és més gran i la comprimeix', "L'aire de dins s'escalfa", 'El plàstic es fon'], a: 'A baix la pressió atmosfèrica és més gran i la comprimeix', e: "A baix tenim més aire a sobre que ens empeny." },
    { q: "Quina afirmació sobre les capes és correcta?", o: ["A l'estratosfera la temperatura augmenta amb l'altura", 'A la troposfera fa més calor com més amunt', 'Els núvols es formen a la mesosfera'], a: "A l'estratosfera la temperatura augmenta amb l'altura", e: "Per culpa (o gràcies) a l'ozó." },
  ] },
];
R.quiz = [
  { q: "A quina capa de l'atmosfera vivim i es formen els núvols i la pluja?", o: ['La troposfera', "L'estratosfera", 'La termosfera'], a: 0, e: "La troposfera, fins a uns 12 km." },
  { q: "Què ens protegeix dels raigs ultraviolats del Sol?", o: ["La capa d'ozó de l'estratosfera", 'Els núvols', "L'exosfera"], a: 0, e: "L'ozó absorbeix els UV." },
  { q: "Com s'anomena l'estat de l'atmosfera en un lloc i un moment concrets (avui plou i fa 12 °C)?", o: ['Temps meteorològic', 'Clima', 'Estació'], a: 0, e: "El clima és la mitjana de molts anys." },
];
R.obs = { title: "L'atmosfera", intro: 'Toca una capa.', list: [...LAY.map(l => l[0]), 'ozo'] };
R.start();
