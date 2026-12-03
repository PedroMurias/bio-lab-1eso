import { room, V, THREE, canvasTex } from '../../lib/room.js?v=6';
import { grain } from '../../lib/bio3d.js';
import { retry, stars } from '../../lib/games.js';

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
/* ── TALLER: MUNTA LA TEVA POTABILITZADORA ── */
const SLX = [-2.6, -.9, .9, 2.6];
const MODS = { reixa: ['Reixes', 'treu branques i plàstics'], decant: ['Bassa de decantació', 'el fang cau al fons'], filtre: ['Filtre de sorra', 'reté partícules petites'], clor: ['Clor', 'mata microbis'], sucre: ['Afegir sucre', ''], iman: ['Imant gegant', ''], colador: ['Colador de cuina', ''] };
const PT = { slots: [null, null, null, null], tries: 0 };
const ghost = []; SLX.forEach((x, i) => { const g = new THREE.Mesh(new THREE.BoxGeometry(1, .04, 1.2), new THREE.MeshBasicMaterial({ color: 0xffc65c, transparent: true, opacity: .25 })); g.position.set(x, .02, 0); g.visible = false; W.add(g); ghost.push(g); });
const homeX = { reixa: -2.6, decant: -.9, filtre: .9, clor: 2.6 };
const odd = {}; ['sucre', 'iman', 'colador'].forEach(k => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(.8, .5, .8), new THREE.MeshPhysicalMaterial({ color: k === 'sucre' ? 0xf0f0e8 : k === 'iman' ? 0xd03a2a : 0xb0b8c0, roughness: .5, metalness: k === 'colador' ? .7 : 0 })); b.position.y = .25; g.add(b); g.visible = false; W.add(g); odd[k] = g; });
const obj = k => S[k] || odd[k];
function ptShow() { ['reixa', 'decant', 'filtre', 'clor'].forEach(k => S[k].visible = false); Object.values(odd).forEach(o => o.visible = false); PT.slots.forEach((k, i) => { ghost[i].visible = !k; if (k) { const o = obj(k); o.visible = true; o.position.x = SLX[i]; } }); }
function ptReset() { PT.slots = [null, null, null, null]; ptShow(); }
function ptRestore() { ['reixa', 'decant', 'filtre', 'clor'].forEach(k => { S[k].visible = true; S[k].position.x = homeX[k]; }); Object.values(odd).forEach(o => o.visible = false); ghost.forEach(g => g.visible = false); }
function analyse() { let w = { branques: 1, fang: 1, fines: 1, microbis: 1 }; const log = [];
  for (const k of PT.slots) { if (!k) continue;
    if (k === 'reixa') { w.branques = 0; log.push('✓ Reixes: fora branques i plàstics.'); }
    else if (k === 'decant') { if (w.branques) { log.push("✗ Les branques i plàstics han embussat la bassa de decantació."); continue; } w.fang = 0; log.push('✓ Decantació: el fang ha caigut al fons.'); }
    else if (k === 'filtre') { if (w.branques || w.fang) { log.push(`✗ El filtre de sorra s'ha <b>embussat</b> de ${w.branques ? 'branques' : 'fang'}: abans s'han de treure les coses més grosses.`); continue; } w.fines = 0; log.push('✓ Filtre: l\'aigua ja és transparent.'); }
    else if (k === 'clor') { if (w.fang || w.fines) { log.push("✗ El clor no arriba als microbis amagats entre les partícules: l'aigua encara és tèrbola."); continue; } w.microbis = 0; log.push('✓ Clor: microbis eliminats.'); }
    else log.push(`✗ ${MODS[k][0]}: no serveix per netejar l'aigua.`); }
  return { w, log }; }
let PT_STEP = null;
function ptDraw() { const chips = document.getElementById('chips'); const full = PT.slots.every(Boolean);
  chips.innerHTML = `<div style="width:100%;font-size:13px;color:var(--mu)">Toca els mòduls en l'ordre que vulguis posar-los (riu → aixeta):</div>` + Object.keys(MODS).map(k => `<button class="ch sm" data-m="${k}" ${PT.slots.includes(k) ? 'disabled style="opacity:.4"' : ''}>${MODS[k][0]}</button>`).join('') + `<div style="width:100%;height:2px"></div><button class="ch sm" id="ptclr">↺ Buida</button><button class="ch" id="ptgo" style="border-color:var(--am)" ${full ? '' : 'disabled style="opacity:.5"'}>▶ Fes passar l'aigua</button>`;
  chips.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const i = PT.slots.indexOf(null); if (i < 0) return; PT.slots[i] = b.dataset.m; ptShow(); ptDraw(); R.say(PT.slots.map((k, j) => `${j + 1}. ${k ? MODS[k][0] : '—'}`).join(' → ')); });
  document.getElementById('ptclr').onclick = () => { ptReset(); ptDraw(); R.say('Planta buida.'); };
  const go = document.getElementById('ptgo'); if (!go.disabled) go.onclick = ptRun; }
async function ptRun() { PT.tries++; const { w, log } = analyse(); const ok = !w.branques && !w.fang && !w.fines && !w.microbis; await R.wait(300);
  if (ok) { const st = PT.tries === 1 ? 3 : PT.tries === 2 ? 2 : 1; retry(R, PT_STEP); PT_STEP.st.finish(`${stars(st)}<br>${log.join('<br>')}<br><b style="color:var(--gr)">🚰 Aigua potable!</b> L'ordre importa: primer el més gros, després el més petit i, al final, els microbis.`, 'Següent →'); return; }
  const left = Object.entries(w).filter(([, v]) => v).map(([k]) => ({ branques: 'branques', fang: 'fang', fines: 'partícules', microbis: 'microbis' }[k]));
  R.say(`${log.join('<br>')}<br><b style="color:var(--rd)">L'aigua encara té: ${left.join(', ')}.</b> Canvia la planta i torna-ho a provar.`); ptDraw(); }
function plantStep() { const step = { t: "Repte 1 · <b>Munta la potabilitzadora.</b> Tens 4 llocs entre el riu i el dipòsit. Tria quins mòduls hi poses i en quin <b>ordre</b>.", cam: { t: V(0, -.7, .4), r: 5.2, dir: V(0, .7, 1) },
  enter: () => { ptReset(); PT.tries = 0; bottle.visible = false; }, leave: () => { ptRestore(); bottle.visible = true; },
  custom: (R, St) => { step.st = St; PT_STEP = step; ptReset(); PT.tries = 0; ptDraw(); } };
  return step; }
R.PT = PT;
R.onReset(() => ptRestore());
R.fes = [ plantStep(),
  { t: "Repte 3: al dipòsit de desinfecció encara hi ha microbis (verds). Afegeix-hi el clor.", cam: { t: V(2.6, .4, .5), r: 2, dir: V(0, .7, 1) }, enter: () => { chlorine = false; bugLife = 1; },
    drag: { items: 'ampolla', to: 'clor', r: .6, y: 0, lift: 1.0, onDrop: async () => { await R.moveTo(bottle, V(2.6, 1.0, 0), 300); await tween(400, k => bottle.rotation.z = k * 1.8); await tween(1600, k => { bugLife = 1 - k; }); chlorine = true; bottle.rotation.z = 0; await R.moveTo(bottle, bottle.userData.home, 400); },
      ok: "<b>✓ Microbis eliminats.</b> L'aigua ja és <b>potable</b>: transparent, sense microbis i sense substàncies perilloses." } },
  { t: "Últim repte: casos de contaminació.", choice: [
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
