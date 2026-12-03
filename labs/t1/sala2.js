import { room, V, THREE } from '../../lib/room.js?v=11';
import { planet, sun, starfield, orbit } from '../../lib/space.js';
import { stars } from '../../lib/games.js';

const INFO = {
  terra: { n: 'La Terra', d: "Gira sobre si mateixa una volta cada 24 hores: és el moviment de <b>rotació</b>. La meitat que mira al Sol té <b>dia</b>; l'altra, <b>nit</b>.", col: '#4a8ad0', r: 3.2 },
  bcn: { n: 'Barcelona', d: "Aquí som nosaltres. Segons cap on miri, hi és de <b>dia o de nit</b>.", col: '#ffc65c', r: 3 },
  eix: { n: 'Eix de rotació', d: "Una línia imaginària de pol a pol. Està <b>inclinat 23,4°</b> i sempre apunta cap a la mateixa estrella (la Polar).", col: '#ff6b6b', r: 3.4 },
  sol: { n: 'El Sol', d: "Ens dona llum i calor. La Terra hi fa una volta en 365 dies: moviment de <b>translació</b>.", col: '#ffc040', r: 4 },
};
const R = room({
  unit: 't1', sala: 'sala2', unitName: "La Terra a l'Univers", title: 'Dia, nit i estacions',
  how: ['Rotació, translació i l\'eix inclinat.', 'Fes que sigui de nit i porta la Terra a l\'estiu.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: dia i nit o estacions.'],
  bg: 0x01040a, info: INFO, scene: { ao: false, bloom: .35, exposure: 1.0 }, maxPolar: 1.6,
  view: { t: V(0, 0, 0), r: 3.4, dir: V(.35, .25, 1) },
});
const { W, scene, tween } = R;
scene.environment = null; R.hemi.intensity = .03; R.key.intensity = 0; R.rim.intensity = 0; scene.add(new THREE.AmbientLight(0x30384a, .25));
scene.add(starfield());
const S = sun(1.2); W.add(S); R.part('sol', S);
// Terra gran amb eix
const TILT = 23.4 * Math.PI / 180;
const pivot = new THREE.Group(); W.add(pivot); pivot.rotation.z = -TILT;
const E = planet('terra', { r: 1.2, seg: 96 }); pivot.add(E); R.part('terra', pivot); pivot.userData.dy = 1.5;
const axis = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 3.4, 8), new THREE.MeshBasicMaterial({ color: 0xff6b6b })); pivot.add(axis);
const npole = new THREE.Mesh(new THREE.ConeGeometry(.06, .16, 12), new THREE.MeshBasicMaterial({ color: 0xff6b6b })); npole.position.y = 1.78; pivot.add(npole);
const axA = new THREE.Object3D(); axA.position.y = 1.6; pivot.add(axA); R.objs.eix = axA; axis.userData.part = 'eix'; npole.userData.part = 'eix'; axA.userData.dy = .25;
// equador
const eq = new THREE.Mesh(new THREE.TorusGeometry(1.215, .006, 6, 128), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35 })); eq.rotation.x = Math.PI / 2; pivot.add(eq);
// Barcelona
const LAT = 41.4 * Math.PI / 180, PHI0 = .6;
const bcn = new THREE.Group(); E.userData.body.add(bcn);
const bp = V(Math.cos(LAT) * Math.cos(PHI0), Math.sin(LAT), -Math.cos(LAT) * Math.sin(PHI0)).multiplyScalar(1.2);
bcn.position.copy(bp); bcn.quaternion.setFromUnitVectors(V(0, 1, 0), bp.clone().normalize());
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .22, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); st.position.y = .11; bcn.add(st); const f = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffc65c })); f.position.y = .23; bcn.add(f); }
bcn.userData.dy = .35; R.part('bcn', bcn);
let bTag = null;

/* modes */
let mode = 'dia', hour = 12, month = 6, spin = 0, orbitA = 0;
const ORB = 6.5; const orb = orbit(ORB, 0x8aa8c0, .4); orb.visible = false; W.add(orb);
const SEAS = new THREE.Group(); W.add(SEAS); SEAS.visible = false;
const dl = new THREE.DirectionalLight(0xfff4e0, 3.2); dl.target = pivot; W.add(dl);
function setMode(m) {
  mode = m; dl.visible = m === 'dia'; S.userData.light.visible = m !== 'dia';
  if (m === 'dia') { S.position.set(-10, 0, -2); dl.position.copy(S.position); pivot.position.set(0, 0, 0); pivot.scale.setScalar(1); orb.visible = false; }
  else { S.position.set(0, 0, 0); pivot.scale.setScalar(.6); orb.visible = true; }
}
const sunAng = () => { const d = S.position.clone().sub(pivot.position); return Math.atan2(-d.z, d.x); };
function setHour(h) { hour = h; E.userData.body.rotation.y = sunAng() - PHI0 + (h - 12) / 24 * Math.PI * 2; }
function setMonth(mo) { month = mo; const th = Math.PI + (mo - 5.7) / 12 * Math.PI * 2; pivot.position.set(Math.cos(th) * ORB, 0, -Math.sin(th) * ORB); setHour(12); }
const MES = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
const season = mo => { const m = ((mo % 12) + 12) % 12; return m >= 2.7 && m < 5.7 ? 'primavera' : m >= 5.7 && m < 8.7 ? 'estiu' : m >= 8.7 && m < 11.7 ? 'tardor' : 'hivern'; };
const isDay = () => { const p = new THREE.Vector3(); bcn.getWorldPosition(p); const n = p.clone().sub(pivot.position).normalize(), s = S.position.clone().sub(pivot.position).normalize(); return n.dot(s); };
setMode('dia'); setHour(12);

let auto = null;
R.on((dt, t) => {
  if (auto === 'day') { hour = (hour + dt * 4) % 24; setHour(hour); }
  if (auto === 'year') { month = (month + dt * 1.6) % 12; setMonth(month); }
  E.userData.clouds.rotation.y += dt * .01;
  if (bTag && bTag.e.isConnected) { const d = isDay(); bTag.e.innerHTML = mode === 'dia' ? `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')} · ${d > .05 ? '☀ dia' : d < -.05 ? '☾ nit' : 'posta'}` : `${MES[Math.floor(((month % 12) + 12) % 12)]} · ${season(month)} al nord`; }
});
R.onReset(() => { auto = null; setMode('dia'); setHour(12); bTag = null; });
const showTag = () => { if (!bTag || !bTag.e.isConnected) bTag = R.tag('', '#ffc65c', bcn, .4, false); };
const CAM_Y = { t: V(0, 0, 0), r: 8, dir: V(0, .55, 1), pz: 1.5 };
const yearMode = () => { setMode('any'); setMonth(6); showTag(); };

R.mira = [
  { t: "La Terra, il·luminada pel Sol. La part fosca és on és de nit.", d: "Tot el que passa al cel es deu a dos moviments: <b>rotació</b> i <b>translació</b>.", btn: 'Comencem' },
  { tap: 'terra', zoom: false, t: "Toca la Terra.", ok: `<b>Rotació.</b> ${INFO.terra.d}` },
  { t: "Busca Barcelona (la bandereta groga) i fes passar un dia.", enter: showTag, custom: (R, S) => R.btn('▶ Gira 24 hores', async () => { auto = 'day'; await R.wait(6000); auto = null; S.finish("Barcelona passa del costat il·luminat al costat fosc: per això hi ha <b>dia i nit</b>. El Sol no es mou: som nosaltres que girem.", 'Següent'); }) },
  { tap: 'eix', zoom: false, t: "Toca la línia vermella que travessa la Terra.", ok: `<b>Eix inclinat.</b> ${INFO.eix.d}` },
  { cam: CAM_Y, t: "Ara mirem-ho de lluny: la Terra fa una volta al Sol cada any.", enter: yearMode, custom: (R, S) => R.btn('▶ Passa un any', async () => { auto = 'year'; await R.wait(7600); auto = null; S.finish("Fixa't en l'eix: sempre apunta cap al mateix lloc. Al juny, el nord s'<b>inclina cap al Sol</b> (estiu); al desembre, en sentit contrari (hivern).", 'Següent'); }) },
  { t: "<b>Rotació</b> (24 h) → dia i nit. <b>Translació</b> (365 dies) + <b>eix inclinat</b> → estacions.", d: "A l'estiu els raigs arriben <b>més drets</b> i escalfen més, i els dies són <b>més llargs</b>.", cam: CAM_Y, enter: yearMode, btn: 'Anem als reptes →' },
];
/* ── PREDIU I COMPROVA ── */
async function spinTo(h1, ms) { const h0 = hour; await tween(ms, k => setHour(h0 + (h1 - h0) * k)); hour = h1; }
async function monthTo(m1, ms) { const m0 = month; await tween(ms, k => setMonth(m0 + (m1 - m0) * k)); month = m1; }
const PD = [
  { q: "A Barcelona és <b>migdia</b>. Si la Terra gira <b>6 hores</b> més, què veurem?", o: ['La posta de sol (vespre)', 'Mitjanit', 'La sortida del sol'], a: 'La posta de sol (vespre)', cam: null,
    set: () => { setMode('dia'); setHour(12); showTag(); }, run: () => spinTo(18, 2500), e: "La Terra gira de <b>oest a est</b>: Barcelona es va allunyant de la llum fins que el Sol es pon. 24 h fan una volta: 6 h són un quart de volta." },
  { q: "Al <b>juliol</b> és estiu a Barcelona. I a <b>Austràlia</b> (hemisferi sud), quina estació és?", o: ['Hivern', 'Estiu', 'Primavera'], a: 'Hivern', cam: 'Y',
    set: () => { setMode('any'); setMonth(1); showTag(); }, run: () => monthTo(6.5, 2500), e: "Al juliol l'hemisferi <b>nord</b> està inclinat cap al Sol (estiu) i el <b>sud</b>, en contra (hivern). Les estacions són <b>al revés</b> als dos hemisferis." },
  { q: "Si l'eix de la Terra <b>no estigués inclinat</b>, hi hauria estacions?", o: ['No, tot l\'any seria igual', 'Sí, igual que ara', 'Només hi hauria estiu'], a: 'No, tot l\'any seria igual', cam: 'Y',
    set: () => { setMode('any'); setMonth(0); pivot.rotation.z = -TILT; showTag(); }, run: async () => { await tween(800, k => pivot.rotation.z = -TILT * (1 - k)); await monthTo(11.9, 3000); }, after: () => { pivot.rotation.z = -TILT; },
    e: "Sense inclinació, els raigs arribarien <b>sempre igual</b> a cada lloc i els dies durarien sempre 12 h: <b>no hi hauria estacions</b>. La causa de les estacions és la <b>inclinació de l'eix</b>." },
  { q: "Al <b>desembre</b> fa fred a Barcelona. És perquè la Terra és <b>més lluny</b> del Sol?", o: ['No: és per la inclinació dels raigs', 'Sí: al desembre és més lluny', 'Sí: el Sol escalfa menys al desembre'], a: 'No: és per la inclinació dels raigs', cam: 'Y',
    set: () => { setMode('any'); setMonth(6); showTag(); }, run: () => monthTo(11.85, 2500), e: "Al desembre la Terra és fins i tot una mica <b>més a prop</b> del Sol! Fa fred perquè l'hemisferi nord està inclinat <b>en contra</b>: els raigs hi arriben <b>inclinats</b> i els dies són <b>curts</b>." },
];
function pdStep(i) { const P = PD[i]; const step = { t: `Repte ${i + 1} · <b>Prediu i comprova.</b> ${P.q}`, cam: P.cam === 'Y' ? { t: V(0, -2.3, 0), r: 8, dir: V(0, .55, 1), pz: 1.5 } : { t: V(-.8, -.9, 0), r: 3.6, dir: V(.35, .25, 1) }, enter: () => { auto = null; P.set(); }, leave: () => { P.after?.(); auto = null; },
  custom: (R, St) => { P.set(); const chips = document.getElementById('chips'); R.say('Primer <b>prediu</b>: què creus que passarà?');
    chips.innerHTML = P.o.map(o => `<button class="ch" data-o="${o}">${o}</button>`).join('');
    chips.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => { const ok = b.dataset.o === P.a; chips.innerHTML = ''; R.say(`La teva predicció: <b>${b.dataset.o}</b>. Mirem-ho al model...`); await P.run(); P.after?.();
      St.finish(`${stars(ok ? 3 : 1)}<br>${ok ? '<b style="color:var(--gr)">Encertat!</b>' : `<b style="color:var(--am)">Era: ${P.a.toLowerCase()}.</b>`} ${P.e}`, 'Següent →'); }); } };
  return step; }
R.fes = [ pdStep(0), pdStep(1), pdStep(2), pdStep(3),
  { t: "Gira la Terra fins que a Barcelona sigui <b>plena nit</b>.", enter: () => { setMode('dia'); setHour(12); showTag(); }, slider: { min: 0, max: 24, step: .1, val: 12, fmt: v => `${String(Math.floor(v)).padStart(2, '0')}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`,
    on: (R, v) => setHour(v), goal: () => isDay() < -.55, ok: "<b>✓ Nit a Barcelona!</b> Barcelona mira cap a l'altre costat del Sol. Mentrestant, a l'altra banda del món, és de dia." } },
  { t: "Porta la Terra al moment de l'any en què és <b>estiu</b> a l'hemisferi nord.", cam: CAM_Y, enter: () => { setMode('any'); setMonth(0); showTag(); }, slider: { min: 0, max: 11.9, step: .1, val: 0, fmt: v => MES[Math.floor(v)],
    on: (R, v) => setMonth(v), goal: v => v >= 5.6 && v <= 7.4, ok: "<b>✓ Juny-juliol:</b> el pol nord s'inclina cap al Sol. Els raigs arriben més perpendiculars i els dies són més llargs." } },
  { t: "Últim repte: raona-ho.", cam: CAM_Y, enter: yearMode, choice: [
    { q: "Què passaria si l'eix de la Terra no estigués gens inclinat?", o: ['Pràcticament no hi hauria estacions', 'No hi hauria dia i nit', 'Faria més calor tot l\'any'], a: 'Pràcticament no hi hauria estacions', e: "Les estacions es deuen a la inclinació de l'eix." },
    { q: "Per què diem que un any té 365 dies?", o: ['És el temps que tarda la Terra a fer una volta al Sol', 'És el temps que tarda la Terra a girar sobre si mateixa', 'És el temps d\'una volta de la Lluna'], a: 'És el temps que tarda la Terra a fer una volta al Sol', e: "La translació dura 365 dies i 6 hores (per això hi ha anys de traspàs)." },
    { q: "Quan és estiu a Barcelona, què és a Austràlia (hemisferi sud)?", o: ['Hivern', 'També estiu', 'Primavera'], a: 'Hivern', e: "Mentre un hemisferi s'inclina cap al Sol, l'altre se n'allunya." },
  ] },
];
R.quiz = [
  { q: "Per què hi ha dia i nit?", o: ['Perquè la Terra gira sobre el seu eix', 'Perquè la Terra fa voltes al Sol', 'Perquè el Sol s\'apaga de nit'], a: 0, e: "És la rotació: una volta cada 24 hores." },
  { q: "Per què hi ha estacions?", o: ["Perquè l'eix està inclinat i els raigs arriben més o menys drets", 'Perquè a l\'estiu som més a prop del Sol', 'Perquè el Sol escalfa més a l\'estiu'], a: 0, e: "No és per la distància: és per la inclinació de l'eix." },
  { q: "Per què a l'estiu els dies són més llargs a l'hemisferi nord?", o: ['Perquè està inclinat cap al Sol i passa més hores il·luminat', 'Perquè la Terra gira més a poc a poc', 'Perquè la Lluna fa llum'], a: 0, e: "Barcelona passa més hores al costat il·luminat." },
];
R.obs = { types: [
  { n: 'Dia i nit', list: ['terra', 'bcn', 'eix', 'sol'], title: 'Rotació', intro: 'Arrossega per girar al voltant de la Terra.', enter: () => { auto = 'day'; setMode('dia'); showTag(); } },
  { n: 'Estacions', cam: CAM_Y, list: ['terra', 'eix', 'sol'], title: 'Translació', intro: 'La Terra fa la volta al Sol en un any.', enter: () => { setMode('any'); auto = 'year'; showTag(); } },
] };
R.start();
