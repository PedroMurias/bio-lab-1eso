import { room, V, THREE } from '../../lib/room.js?v=11';
import { planet, sun, starfield, orbit, PLANETS } from '../../lib/space.js';
import { hud, retry, stars } from '../../lib/games.js';

const KEYS = Object.keys(PLANETS);
const INFO = { sol: { n: 'El Sol', g: 'Estrella', d: "Una <b>estrella</b>: una bola de gas que fa <b>llum i calor pròpies</b>. Té el 99,8 % de la massa del sistema solar i tot gira al seu voltant.", col: '#ffc040', r: 3 },
  cinturo: { n: "Cinturó d'asteroides", d: "Milions de roques sense llum pròpia, entre <b>Mart i Júpiter</b>.", col: '#a09080', r: 4 } };
for (const k of KEYS) INFO[k] = { n: PLANETS[k].n, g: `Planeta ${PLANETS[k].tipus} · una volta al Sol: ${PLANETS[k].T < 1 ? Math.round(PLANETS[k].T * 365) + ' dies' : PLANETS[k].T === 1 ? '365 dies' : PLANETS[k].T + ' anys'}`, d: PLANETS[k].d, col: PLANETS[k].col, r: PLANETS[k].r * 7 };

const R = room({
  unit: 't1', sala: 'sala1', unitName: "La Terra a l'Univers", title: 'El sistema solar',
  how: ['El Sol, els vuit planetes i el cinturó d\'asteroides.', 'Torna cada planeta a la seva òrbita.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: visita cada planeta.'],
  bg: 0x01040a, info: INFO, scene: { ao: false, bloom: .35, exposure: 1.0 }, maxPolar: 1.5,
  view: { t: V(0, 0, 0), r: 11.5, dir: V(0, .7, 1), pz: 1.6 },
});
const { W, scene } = R;
scene.environment = null; R.hemi.intensity = .06; R.key.intensity = 0; R.rim.intensity = 0; scene.add(new THREE.AmbientLight(0x404858, .35));
scene.add(starfield());
const S = sun(1); W.add(S); R.part('sol', S);
const P = {}, ang = {};
KEYS.forEach((k, i) => { W.add(orbit(PLANETS[k].a)); const p = planet(k); p.userData.follow = true; p.userData.grab = Math.max(.5, PLANETS[k].r * 1.6); W.add(p); R.part(k, p); P[k] = p; ang[k] = i * 1.7; });
// cinturó d'asteroides
const AST = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.03, 0), new THREE.MeshStandardMaterial({ color: 0x8a8070, roughness: 1, flatShading: true }), 700);
{ const d = new THREE.Object3D(); for (let i = 0; i < 700; i++) { const a = Math.random() * 6.28, r = 4.85 + (Math.random() - .5) * .5; d.position.set(Math.cos(a) * r, (Math.random() - .5) * .12, Math.sin(a) * r); d.rotation.set(Math.random() * 6, Math.random() * 6, 0); d.scale.setScalar(.5 + Math.random() * 1.5); d.updateMatrix(); AST.setMatrixAt(i, d.matrix); } }
W.add(AST);
const astA = new THREE.Object3D(); astA.position.set(4.85, 0, 0); AST.add(astA); R.objs.cinturo = astA; AST.userData.part = 'cinturo'; astA.userData.dy = .3;
// lluna de la Terra
const moonM = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 8), new THREE.MeshStandardMaterial({ color: 0xbbbbbb, roughness: 1 })); P.terra.add(moonM);

let speed = 1, frozen = false, years = 0, yearsMode = false;
R.on((dt, t) => {
  S.userData.body.rotation.y += dt * .05;
  if (!frozen) { const k0 = yearsMode ? 0 : dt * speed * .25; for (const k of KEYS) { ang[k] += k0 / PLANETS[k].T; } }
  for (const k of KEYS) { const p = P[k]; if (p.userData.slot || R.isDragging(p) || p.userData.loose) { p.userData.body.rotation.y += dt * .5; continue; } const a = yearsMode ? ang[k] + years * Math.PI * 2 / PLANETS[k].T : ang[k]; p.position.set(Math.cos(a) * PLANETS[k].a, 0, -Math.sin(a) * PLANETS[k].a); p.userData.body.rotation.y += dt * .6; if (p.userData.clouds) p.userData.clouds.rotation.y += dt * .1; }
  moonM.position.set(Math.cos(t * 1.5) * .38, 0, Math.sin(t * 1.5) * .38);
  AST.rotation.y += dt * .01;
});

/* repte: tornar els planetes a l'òrbita */
const SORTK = ['mercuri', 'venus', 'mart', 'jupiter', 'saturn', 'neptu'];
const SLOTS = {};
SORTK.forEach(k => { const g = new THREE.Group(); const a = .35; g.position.set(Math.cos(a) * PLANETS[k].a, 0, -Math.sin(a) * PLANETS[k].a); const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.max(.25, PLANETS[k].r * 1.4), .025, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffc65c, transparent: true, opacity: .8 })); ring.rotation.x = Math.PI / 2; g.add(ring); g.visible = false; W.add(g); SLOTS['s_' + k] = { obj: g, label: '?', col: '#ffc65c', r: .9, dy: .5 }; });
function scatter() { SORTK.forEach((k, i) => { const p = P[k]; p.userData.loose = true; p.position.set(-5 + i * 2, 0, 6.2); p.userData.home = p.position.clone(); }); }
R.onReset(() => { frozen = false; yearsMode = false; years = 0; for (const k of KEYS) { P[k].userData.loose = false; P[k].userData.slot = false; P[k].userData.placed = false; } for (const s in SLOTS) { SLOTS[s].obj.visible = false; SLOTS[s].n = 0; } });

const CAM_IN = { t: V(0, 0, 0), r: 5.2, dir: V(0, .6, 1) };
const CAM_SORT = { t: V(1.5, 0, 1.6), r: 10, dir: V(0, 1.3, 1), pz: 1.7 };
R.mira = [
  { t: "El <b>sistema solar</b>: el Sol i tot el que gira al seu voltant.", d: "Les mides dels planetes estan <b>augmentades</b> perquè es puguin veure; les distàncies, <b>reduïdes</b>.", btn: 'Comencem' },
  { tap: 'sol', t: "Toca el Sol.", ok: `<b>El Sol.</b> ${INFO.sol.d}` },
  { tap: 'terra', cam: CAM_IN, t: "Busca la Terra, el tercer planeta, i toca-la.", ok: `<b>La Terra.</b> ${PLANETS.terra.d}` },
  { tap: ['mercuri', 'venus', 'mart'], cam: CAM_IN, t: "Toca els altres tres planetes interiors: Mercuri, Venus i Mart.", ok: k => `<b>${PLANETS[k].n}.</b> ${PLANETS[k].d}`, d: '<b>Planetes rocosos:</b> petits i fets de roca.' },
  { tap: 'cinturo', t: "Entre Mart i Júpiter hi ha una frontera de roques. Toca-la.", ok: `<b>Cinturó d'asteroides.</b> ${INFO.cinturo.d}` },
  { tap: ['jupiter', 'saturn'], t: "Ara els gegants: toca Júpiter i Saturn.", ok: k => `<b>${PLANETS[k].n}.</b> ${PLANETS[k].d}`, d: '<b>Planetes gasosos:</b> enormes, fets de gas, amb anells i moltes llunes.' },
  { t: "Els 8 planetes: <b>4 rocosos</b> (a prop del Sol) i <b>4 gasosos</b> (lluny). Tots fan voltes al Sol: <b>translació</b>.", d: "<b>Com més lluny, més tarden</b>: Mercuri fa una volta en 88 dies; Neptú, en 165 anys.", btn: 'Anem als reptes →' },
];
/* ── JOC: PILOTA LA SONDA ESPACIAL ── */
const PRB = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .14, 12), new THREE.MeshStandardMaterial({ color: 0xd8c070, metalness: .7, roughness: .3, emissive: 0x332200 })); PRB.add(b); const d = new THREE.Mesh(new THREE.SphereGeometry(.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x444444, side: THREE.DoubleSide })); d.rotation.x = Math.PI / 2; d.position.z = .1; PRB.add(d);
  for (const sx of [-1, 1]) { const pnl = new THREE.Mesh(new THREE.BoxGeometry(.3, .01, .1), new THREE.MeshStandardMaterial({ color: 0x2a4aa0, emissive: 0x101a40, metalness: .5 })); pnl.position.x = sx * .22; PRB.add(pnl); } }
PRB.scale.setScalar(3.2); PRB.visible = false; W.add(PRB);
const FLAME = new THREE.Mesh(new THREE.ConeGeometry(.06, .3, 10), new THREE.MeshBasicMaterial({ color: 0x8ad0ff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending })); FLAME.visible = false; W.add(FLAME);
const TRAIL = []; for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .6 })); m.visible = false; W.add(m); TRAIL.push(m); }
const PJH = hud();
const PJ = { on: false, p: V(), v: V(), thr: null, fuel: 1, mi: 0, t: 0, ti: 0, burnt: false };
const PMIS = [['venus', 'Fes una foto de <b>Venus</b>, el veí més proper al Sol. Compte amb la calor!', "El més calent (460 °C): la seva atmosfera de CO₂ atrapa la calor."], ['mart', 'Ara fotografia <b>Mart</b>, el planeta vermell.', "Sòl d'òxid de ferro i el volcà més alt del sistema solar."], ['jupiter', 'Ara la missió més llarga: fotografia <b>Júpiter</b>.', "Un gegant de gas: hi cabrien 1.300 Terres."]];
function pjReset() { frozen = true; Object.assign(ang, { mercuri: .6, venus: 2.4, terra: Math.PI, mart: 3.9, jupiter: 4.6, saturn: 5.6, ura: 1.2, neptu: .2 }); Object.assign(PJ, { on: false, fuel: 1, mi: 0, t: 150, ti: 0, burnt: false, thr: null }); const e = P.terra.position; PJ.p.copy(e).add(V(.4, 0, 0)); const tan = V(-e.z, 0, e.x).normalize(); PJ.v.copy(tan).multiplyScalar(Math.sqrt(1.0 / PJ.p.length())); PRB.visible = true; PRB.position.copy(PJ.p); TRAIL.forEach(m => m.visible = false); }
function pjHud() { const r = PJ.p.length(); const T = Math.round(278 / Math.sqrt(r / 3.5) - 273); PJH.set(`<span>📸 ${PJ.mi}/3</span><span>Combustible ${'▮'.repeat(Math.ceil(PJ.fuel * 8))}${'▯'.repeat(8 - Math.ceil(PJ.fuel * 8))}</span><span style="color:${T > 100 ? '#ff7a6a' : T < -100 ? '#7ab8ff' : '#e8fff9'}">🌡 ${T} °C</span><span>⏱ ${Math.max(0, Math.ceil(PJ.t))}</span>`); }
R.on((dt, t) => { if (!PJ.on) return; dt = Math.min(dt, .05); PJ.t -= dt;
  const r = PJ.p.length(); const g = PJ.p.clone().multiplyScalar(-1.0 / (r * r * r)); if (r < 1.9 && Math.floor(t * 2) % 4 === 0) R.say('🔥 <b>Massa a prop del Sol!</b> Allunya\'t!'); PJ.v.addScaledVector(g, dt);
  let thrusting = false; if (PJ.thr && PJ.fuel > 0) { const d = PJ.thr.clone().sub(PJ.p).setY(0); if (d.length() > .1) { d.normalize(); PJ.v.addScaledVector(d, 1.5 * dt); PJ.fuel = Math.max(0, PJ.fuel - dt * .045); thrusting = true; FLAME.position.copy(PJ.p).addScaledVector(d, -.28); FLAME.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().negate()); } }
  FLAME.visible = thrusting; const sp = PJ.v.length(); if (sp > 2.6) PJ.v.multiplyScalar(2.6 / sp);
  PJ.p.addScaledVector(PJ.v, dt); PRB.position.copy(PJ.p); PRB.rotation.y += dt;
  PJ.ti = (PJ.ti + 1) % 60; if (Math.floor(t * 20) % 2 === 0) { const m = TRAIL[PJ.ti]; m.visible = true; m.position.copy(PJ.p); }
  if (r < 1.25) { PJ.burnt = true; R.say("☀🔥 <b>La sonda s'ha acostat massa al Sol i s'ha fos!</b>"); return pjEnd(); }
  if (r > 12) { R.say("La sonda s'ha perdut cap a l'espai profund..."); return pjEnd(); }
  const [k, , fact] = PMIS[PJ.mi]; if (PJ.p.distanceTo(P[k].position) < PLANETS[k].r * 1.6 + .45) { PJ.mi++; R.untag(true); if (PJ.mi < 3) R.tag(`📸 ${PLANETS[PMIS[PJ.mi][0]].n}`, '#ffc65c', P[PMIS[PJ.mi][0]], .6, false); R.say(`📸 <b>Foto de ${PLANETS[k].n}!</b> ${fact}${PJ.mi < 3 ? `<br>Següent: ${PMIS[PJ.mi][1]}` : ''}`); if (PJ.mi >= 3) return pjEnd(); }
  if (PJ.t <= 0) return pjEnd(); pjHud(); });
let PJ_STEP = null;
function pjEnd() { PJ.on = false; PJH.hide(); FLAME.visible = false; R.controls.enabled = true; retry(R, PJ_STEP); const st = PJ.mi >= 3 ? (PJ.fuel > .3 ? 3 : 2) : PJ.mi >= 1 ? 1 : 0;
  PJ_STEP.st.finish(`${stars(st)} · ${PJ.mi}/3 fotos · combustible ${Math.round(PJ.fuel * 100)} %<br>El <b>Sol</b> ho atrau tot amb la seva <b>gravetat</b>: per això els planetes giren al seu voltant. Fixa't en el termòmetre: com més a prop del Sol, més calor; com més lluny, més fred.`, 'Següent →'); }
const pjPt = e => { const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), R.camera); const q = V(); return ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), q) ? q : null; };
let pjDown = false; const cvs1 = R.renderer.domElement;
cvs1.addEventListener('pointerdown', e => { if (!PJ.on) return; e.stopImmediatePropagation(); pjDown = true; PJ.thr = pjPt(e); }, true);
cvs1.addEventListener('pointermove', e => { if (PJ.on && pjDown) PJ.thr = pjPt(e); }, true);
addEventListener('pointerup', () => { pjDown = false; PJ.thr = null; });
function probeStep() { const step = { t: "<b>Pilota la sonda.</b> Mantén el dit on vols que vagi (els motors l'empenyen cap allà). El <b>Sol l'atrau</b>! Tens 3 fotos per fer i poc combustible.", cam: { t: V(0, 0, 2.4), r: 11.5, dir: V(0, 2.4, 1) },
  enter: () => pjReset(), leave: () => { PJ.on = false; PJH.hide(); R.untag(true); PRB.visible = false; FLAME.visible = false; TRAIL.forEach(m => m.visible = false); R.controls.enabled = true; frozen = false; },
  custom: (R, St) => { step.st = St; PJ_STEP = step; pjReset(); const chips = document.getElementById('chips'); chips.innerHTML = '<button class="ch" id="pjgo" style="border-color:var(--am)">🚀 Enlaira</button>';
    document.getElementById('pjgo').onclick = () => { PJ.on = true; R.controls.enabled = false; PJH.show(); chips.innerHTML = ''; R.untag(true); R.tag(`📸 ${PLANETS[PMIS[0][0]].n}`, '#ffc65c', P[PMIS[0][0]], .6, false); R.say(`Missió 1: ${PMIS[0][1]}`); }; } };
  return step; }
R.PJ = PJ; R.P = P;
R.onReset(() => { PJ.on = false; PJH.hide(); PRB.visible = false; FLAME.visible = false; TRAIL.forEach(m => m.visible = false); });
R.fes = [ probeStep(),
  { t: "Els planetes s'han escapat! Arrossega cada un fins a l'anell de la seva òrbita.", cam: CAM_SORT, enter: () => { frozen = true; scatter(); for (const s in SLOTS) SLOTS[s].obj.visible = true; },
    sort: { y: 0, lift: .2, items: SORTK.map(k => ({ k, ans: 's_' + k })), bins: SLOTS, hint: true,
      why: (x, got) => { const g = got.slice(2), a = PLANETS[x.k].a, b = PLANETS[g].a; return `${PLANETS[x.k].n} ${a < b ? 'és més a prop' : 'és més lluny'} del Sol que aquesta òrbita.`; },
      place: (b) => R.wpos(b.obj), onPlace: (R, x) => { P[x.k].userData.slot = true; SLOTS['s_' + x.k].obj.visible = false; R.ok(`${PLANETS[x.k].n}: ${KEYS.indexOf(x.k) + 1}r planeta.`); },
      done: e => `<b>✓ Sistema solar complet${e ? '' : ' a la primera'}!</b> Mercuri, Venus, Terra, Mart · Júpiter, Saturn, Urà, Neptú.` } },
  { t: "Últim repte: dades dels planetes.", choice: [
    { q: "Quin planeta tarda més de 600 dies a fer una volta al Sol, però menys de dos anys terrestres?", o: ['Mart', 'Venus', 'Júpiter'], a: 'Mart', e: "Mart tarda 687 dies (1,88 anys)." },
    { q: "Quin planeta té una mida semblant a la de la Terra?", o: ['Venus', 'Mercuri', 'Neptú'], a: 'Venus', e: "Venus és gairebé tan gran com la Terra, però molt més calent." },
    { q: "Un cos petit i rocós, sense llum pròpia, que gira al voltant del Sol entre Mart i Júpiter és...", o: ['Un asteroide', 'Un cometa', 'Una estrella'], a: 'Un asteroide', e: "Forma part del cinturó d'asteroides." },
  ] },
];
R.quiz = [
  { q: "Quin és el planeta més gran del sistema solar?", o: ['Júpiter', 'Saturn', 'La Terra', 'Neptú'], a: 0, e: "Hi cabrien unes 1.300 Terres." },
  { q: "On és el cinturó principal d'asteroides?", o: ['Entre Mart i Júpiter', 'Entre la Terra i Mart', 'Després de Neptú'], a: 0, e: "Separa els planetes rocosos dels gasosos." },
  { q: "Quins són els planetes rocosos?", o: ['Mercuri, Venus, Terra i Mart', 'Júpiter, Saturn, Urà i Neptú', 'Només la Terra'], a: 0, e: "Són els quatre més propers al Sol." },
];
R.obs = { list: ['sol', ...KEYS, 'cinturo'], title: 'El sistema solar', intro: 'Tria un astre per apropar-t\'hi.' };
R.start();
