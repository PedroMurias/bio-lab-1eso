import { room, V, THREE, canvasTex } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';

const ST = [
  ['captacio', 'Captació', -4.2, "Es pren l'aigua d'un riu, un embassament o un pou. Encara porta fang, fulles i microbis."],
  ['reixa', 'Desbast (reixes)', -2.6, "Unes reixes atrapen les coses grosses: branques, fulles, plàstics."],
  ['decant', 'Decantació', -.9, "L'aigua reposa en una bassa: el fang i les partícules pesants <b>cauen al fons</b>."],
  ['filtre', 'Filtració', .9, "L'aigua passa per capes de <b>sorra i grava</b> que retenen les partícules petites."],
  ['clor', 'Desinfecció', 2.6, "S'hi afegeix una mica de <b>clor</b> (o ozó) per matar els microbis que queden."],
  ['diposit', 'Dipòsit', 4.2, "Aigua <b>potable</b> guardada fins que arriba a les aixetes de casa."],
];
const INFO = {}; ST.forEach(([k, n, x, d]) => INFO[k] = { n, d, col: '#5ab8ff', r: 1.8 });
INFO.ampolla = { n: 'Clor', d: "Desinfectant. En dosis petites i controlades fa l'aigua segura.", col: '#ffe070', r: 1.2 };
const R = room({
  unit: 't3', sala: 'sala5', unitName: "L'atmosfera i la hidrosfera", title: "Potabilitzar i depurar",
  how: ["Una planta potabilitzadora: del riu a l'aixeta.", "Fes funcionar la planta i resol casos de contaminació.", 'Tres preguntes per guanyar el segell.', 'Mode lliure: segueix l\'aigua.'],
  bg: 0x0a1418, info: INFO, view: { t: V(0, .6, 0), r: 4.3, dir: V(0, .5, 1), pz: 1.7 },
});
const { W, scene, mesh, M, tween } = R;
scene.fog = new THREE.Fog(0x0a1418, 14, 30);
const concrete = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a8c88'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? 60 : 180},${Math.random() < .5 ? 60 : 180},${Math.random() < .5 ? 60 : 180},.08)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const ground = mesh(null, new THREE.BoxGeometry(11, .12, 4), { map: concrete, roughness: .9, bumpMap: concrete, bumpScale: 1 }); ground.position.y = -.06;
const wM = col => new THREE.MeshPhysicalMaterial({ color: col, roughness: .08, transmission: .25, transparent: true, opacity: .85, clearcoat: 1 });
const tankM = new THREE.MeshPhysicalMaterial({ map: concrete, roughness: .85, side: THREE.DoubleSide });
const glassM = new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transmission: 1, thickness: .05, roughness: .03, transparent: true, side: THREE.DoubleSide });
const S = {};
const station = (k, x, build) => { const g = new THREE.Group(); g.position.set(x, 0, 0); W.add(g); build(g); R.part(k, g); S[k] = g; return g; };
// riu de captació
station('captacio', -4.2, g => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, .3, 1.8), tankM); b.position.y = .15; g.add(b); const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, .05, 1.7), wM(0x7a6a3a)); w.position.y = .28; g.add(w); for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(.05, 6).scale(1.6, 1, 1), M(null, { color: 0x6a8a2a, side: THREE.DoubleSide })); l.rotation.x = -Math.PI / 2; l.position.set((Math.random() - .5) * .9, .31, (Math.random() - .5) * 1.4); g.add(l); } g.userData.dy = .6; });
// reixes
station('reixa', -2.6, g => { const b = new THREE.Mesh(new THREE.BoxGeometry(1, .6, 1.2), tankM); b.position.y = .3; g.add(b); const w = new THREE.Mesh(new THREE.BoxGeometry(.9, .05, 1.1), wM(0x7a6a3a)); w.position.y = .5; g.add(w); for (let i = 0; i < 9; i++) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .7, 6), M(null, { color: 0x9aa0a6, metalness: .9, roughness: .3 })); bar.position.set(0, .55, -.5 + i * .125); bar.rotation.z = .4; g.add(bar); } const pile = new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 1), M(null, { color: 0x4a3a1a, roughness: 1, flatShading: true })); pile.position.set(-.3, .62, .2); pile.scale.y = .5; g.add(pile); g.userData.dy = .9; });
// decantador
let mud = null;
station('decant', -.9, g => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .8, 40, 1, true), tankM); b.position.y = .4; g.add(b); const bot = new THREE.Mesh(new THREE.CircleGeometry(.7, 40), tankM); bot.rotation.x = -Math.PI / 2; bot.position.y = .01; g.add(bot); const w = new THREE.Mesh(new THREE.CylinderGeometry(.68, .68, .6, 40), wM(0x9a9a6a)); w.position.y = .38; g.add(w); g.userData.water = w; mud = new THREE.Mesh(new THREE.CylinderGeometry(.68, .68, .08, 40), M(null, { color: 0x4a3a20, roughness: 1 })); mud.position.y = .05; g.add(mud); g.userData.dy = 1.0; });
// filtre de sorra (tall visible)
station('filtre', .9, g => { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), glassM); b.position.y = .5; g.add(b); const lay = [[0x6a6a6a, .2, .1], [0xb8a070, .3, .35], [0xe0d0a0, .25, .62]]; lay.forEach(([c, h, y]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.96, h, .96), M(null, { color: c, roughness: 1, bumpMap: grain, bumpScale: 4 })); m.position.y = y; g.add(m); }); const w = new THREE.Mesh(new THREE.BoxGeometry(.96, .14, .96), wM(0xa0b8b8)); w.position.y = .83; g.add(w); g.userData.dy = 1.2; });
// desinfecció
station('clor', 2.6, g => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .7, 40, 1, true), tankM); b.position.y = .35; g.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(.53, .53, .55, 40), wM(0x8ac8e8)); w.position.y = .3; g.add(w); g.userData.water = w; g.userData.dy = .9; });
// dipòsit + aixeta
station('diposit', 4.2, g => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.3, 40), M(null, { color: 0xe8ecef, roughness: .4, metalness: .2 })); b.position.y = .65; g.add(b); const r = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), b.material); r.position.y = 1.3; r.scale.y = .3; g.add(r); const tap = new THREE.Mesh(new THREE.TorusGeometry(.12, .025, 8, 16, Math.PI), M(null, { color: 0xc8ccd0, metalness: .9, roughness: .2 })); tap.position.set(0, .4, .62); g.add(tap); g.userData.dy = 1.6; });
// canonades
const path = new THREE.CatmullRomCurve3([V(-4.2, .3, 0), V(-3.4, .35, 0), V(-2.6, .55, 0), V(-1.7, .6, 0), V(-.9, .6, 0), V(0, .9, 0), V(.9, .9, 0), V(1.8, .5, 0), V(2.6, .5, 0), V(3.4, .9, 0), V(4.2, 1.1, 0)]);
const pipe = new THREE.Mesh(new THREE.TubeGeometry(path, 200, .05, 10), new THREE.MeshPhysicalMaterial({ color: 0xbfe8ff, transmission: .9, roughness: .05, transparent: true, opacity: .35, depthWrite: false })); W.add(pipe);
const FLOW = new THREE.InstancedMesh(new THREE.SphereGeometry(.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 120); W.add(FLOW);
const cDirty = new THREE.Color(0x7a5a2a), cClean = new THREE.Color(0x6ad0ff);
let running = true, chlorine = false;
R.on((dt, t) => { const d = new THREE.Object3D(); for (let i = 0; i < 120; i++) { const u = (t * .05 + i / 120) % 1; d.position.copy(path.getPointAt(u)); d.updateMatrix(); FLOW.setMatrixAt(i, d.matrix); const k = Math.min(1, Math.max(0, (u - .2) / .55)); const c = cDirty.clone().lerp(cClean, chlorine || u < .75 ? k : k * .85); FLOW.setColorAt(i, c); } FLOW.instanceMatrix.needsUpdate = true; FLOW.instanceColor.needsUpdate = true; });
// ampolla de clor
const bottle = new THREE.Group(); bottle.position.set(2.6, 0, 1.4); W.add(bottle);
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, .4, 20), M(null, { color: 0xffe070, roughness: .4 })); b.position.y = .2; bottle.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .1, 12), M(null, { color: 0x2a6ad0 })); c.position.y = .45; bottle.add(c); }
bottle.userData.home = bottle.position.clone(); bottle.userData.grab = .4; bottle.userData.dy = .7; R.part('ampolla', bottle);
// microbis dins del dipòsit de desinfecció (desapareixen amb clor)
const BUGS = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.025, .06, 4, 8), M(null, { color: 0x3a8a2a }), 30); S.clor.add(BUGS);
const bugP = Array.from({ length: 30 }, () => [(Math.random() - .5) * .8, .1 + Math.random() * .45, (Math.random() - .5) * .8, Math.random() * 6]);
let bugLife = 1;
R.on((dt, t) => { const d = new THREE.Object3D(); bugP.forEach((p, i) => { d.position.set(p[0] + Math.sin(t + p[3]) * .05, p[1], p[2] + Math.cos(t + p[3]) * .05); d.rotation.set(p[3], t, 0); d.scale.setScalar(bugLife); d.updateMatrix(); BUGS.setMatrixAt(i, d.matrix); }); BUGS.instanceMatrix.needsUpdate = true; BUGS.visible = bugLife > .02; });
R.onReset(() => { chlorine = false; bugLife = 1; bottle.position.copy(bottle.userData.home); bottle.visible = true; mud.scale.y = 1; });

R.mira = [
  { t: "Una planta <b>potabilitzadora</b>: transforma l'aigua d'un riu en aigua que es pot beure.", d: "Segueix les boletes: entren marrons i surten blaves.", btn: 'Comencem' },
  ...ST.map(([k, n], i) => ({ tap: k, r: 2.2, t: i === 0 ? `Toca el primer pas: ${n.toLowerCase()}.` : `Ara: ${n.toLowerCase()}.`, ok: `<b>${INFO[k].n}.</b> ${INFO[k].d}` })),
  { t: "L'aigua bruta de les cases va a una altra planta: la <b>depuradora</b>, on els bacteris mengen la brutícia abans de tornar-la al riu.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: ordena els passos de la potabilitzadora.", order: { items: ST.map(s => s[1]), onStep: (R, i) => R.label(ST[i][1], S[ST[i][0]]) } },
  { t: "Repte 2: al dipòsit de desinfecció encara hi ha microbis (verds). Afegeix-hi el clor.", cam: { t: V(2.6, .4, .5), r: 2, dir: V(0, .7, 1) }, enter: () => { chlorine = false; bugLife = 1; },
    drag: { items: 'ampolla', to: 'clor', r: .6, y: 0, lift: 1.0, onDrop: async () => { await R.moveTo(bottle, V(2.6, 1.0, 0), 300); await tween(400, k => bottle.rotation.z = k * 1.8); await tween(1600, k => { bugLife = 1 - k; }); chlorine = true; bottle.rotation.z = 0; await R.moveTo(bottle, bottle.userData.home, 400); },
      ok: "<b>✓ Microbis eliminats.</b> L'aigua ja és <b>potable</b>: transparent, sense microbis i sense substàncies perilloses." } },
  { t: "Repte 3: casos de contaminació.", choice: [
    { q: "En el tractament d'una depuradora, quin paper fan els bacteris?", o: ["Descomponen la matèria orgànica de l'aigua bruta", 'Fan que l\'aigua sigui salada', 'Ho contaminen tot'], a: "Descomponen la matèria orgànica de l'aigua bruta", e: "Els microbis són els treballadors de la depuradora." },
    { q: "Un pagès aboca massa adobs nitrogenats. Què és més probable que passi a l'aqüífer de sota?", o: ['Contaminació de l\'aigua subterrània per nitrats', 'L\'aqüífer s\'asseca', 'L\'aigua es torna salada'], a: 'Contaminació de l\'aigua subterrània per nitrats', e: "Els nitrats s'infiltren amb l'aigua de reg." },
    { q: "Què és l'eutrofització d'un llac?", o: ["Un excés de nutrients fa créixer massa algues i, quan moren, s'acaba l'oxigen", 'Que el llac es congela', 'Que el llac es queda sense peixos per la pesca'], a: "Un excés de nutrients fa créixer massa algues i, quan moren, s'acaba l'oxigen", e: "L'aigua es torna verda i els peixos s'ofeguen." },
  ] },
];
R.quiz = [
  { q: "Quin pas de la potabilitzadora fa que el fang caigui al fons?", o: ['La decantació', 'La desinfecció', 'La captació'], a: 0, e: "L'aigua reposa i les partícules pesants es dipositen." },
  { q: "Per què s'afegeix clor a l'aigua de l'aixeta?", o: ['Per matar els microbis', 'Per donar-li gust', 'Per treure el fang'], a: 0, e: "És la desinfecció." },
  { q: "Quina acció serveix per estalviar aigua (no per evitar contaminar-la)?", o: ['Instal·lar reductors de cabal a les aixetes', "No llençar oli per l'aigüera", 'Fer servir detergents ecològics'], a: 0, e: "Les altres eviten contaminar." },
];
R.obs = { title: 'La potabilitzadora', intro: "Toca cada pas.", list: [...ST.map(s => s[0]), 'ampolla'] };
R.start();
