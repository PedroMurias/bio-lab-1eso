import { room, V, THREE, tray } from '../../lib/room.js?v=6';
import { molecule, ATOM, glowTex } from '../../lib/bio3d.js';
import { planet, sun, starfield } from '../../lib/space.js';
import { retry, stars } from '../../lib/games.js';

const atomM = {}; const am = e => atomM[e] || (atomM[e] = new THREE.MeshPhysicalMaterial({ color: ATOM[e][0], roughness: .3, clearcoat: .8 }));
function diatomic(e, s = 1) { const g = new THREE.Group(); const r = ATOM[e][1] * 1.4 * s; for (const x of [-1, 1]) { const a = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), am(e)); a.position.x = x * r * .8; a.castShadow = true; g.add(a); } return g; }
function argon(s = 1) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.13 * s, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0x9aa0b0, roughness: .2, clearcoat: 1 }))); return g; }
function methane(s = 1) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(ATOM.C[1] * 1.4 * s, 16, 12), am('C'))); const dirs = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]]; for (const d of dirs) { const h = new THREE.Mesh(new THREE.SphereGeometry(ATOM.H[1] * 1.4 * s, 12, 8), am('H')); h.position.set(...d).normalize().multiplyScalar(.15 * s); g.add(h); } return g; }
const INFO = {
  n2: { n: 'Nitrogen (N₂)', g: '78 % de l\'aire', d: "El gas més <b>abundant</b>. Dues boles blaves unides. No el respirem, però les plantes el necessiten (a través dels bacteris del sòl).", col: '#3a62d8', r: 1 },
  o2: { n: 'Oxigen (O₂)', g: '21 % de l\'aire', d: "El gas que necessitem per <b>respirar</b> i perquè el foc cremi. El fabriquen les plantes i les algues.", col: '#e0352b', r: 1 },
  ar: { n: 'Argó (Ar)', g: '0,9 %', d: "Un gas que no reacciona amb res. S'usa dins de les bombetes.", col: '#9aa0b0', r: 1 },
  co2: { n: 'Diòxid de carboni (CO₂)', g: '0,04 %', d: "Molt poc, però importantíssim: les plantes el fan servir per a la fotosíntesi i <b>reté calor</b> (efecte hivernacle).", col: '#555', r: 1 },
  h2o: { n: "Vapor d'aigua (H₂O)", g: 'Variable', d: "Fa els núvols i la pluja. També reté calor.", col: '#f4f4f4', r: 1 },
  atm: { n: 'Efecte hivernacle', d: "Alguns gasos (CO₂, vapor d'aigua, metà) <b>retenen part de la calor</b> que la Terra desprèn. Sense ells, la Terra estaria a −18 °C. Si n'hi ha massa, s'escalfa massa.", col: '#ff8a5a', r: 2.6 },
  // classificar
  sN2: { n: 'Nitrogen (N₂)', col: '#3a62d8' }, sO2: { n: 'Oxigen (O₂)', col: '#e0352b' }, sCO2: { n: 'Diòxid de carboni (CO₂)', col: '#555' }, sH2O: { n: "Vapor d'aigua (H₂O)", col: '#ddd' }, sAr: { n: 'Argó (Ar)', col: '#9aa0b0' }, sCH4: { n: 'Metà (CH₄)', col: '#555' },
};
const R = room({
  unit: 't3', sala: 'sala2', unitName: "L'atmosfera i la hidrosfera", title: "L'aire i l'efecte hivernacle",
  how: ["De què està fet l'aire, molècula a molècula.", "Classifica gasos i escalfa (o no) el planeta.", 'Tres preguntes per guanyar el segell.', "Mode lliure: l'aire i el planeta."],
  bg: 0x071016, info: INFO, view: { t: V(-1.6, 1, 0), r: 2.6, dir: V(0, .3, 1) },
});
const { W, scene, tween } = R;
scene.fog = new THREE.Fog(0x071016, 14, 30);
// bombolla d'aire augmentada
const bub = new THREE.Mesh(new THREE.SphereGeometry(1.25, 64, 32), new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, transmission: .95, thickness: .05, roughness: .02, ior: 1.2, transparent: true, opacity: .25, depthWrite: false, side: THREE.DoubleSide, iridescence: .6 }));
bub.position.set(-1.6, 1.1, 0); W.add(bub);
const base = new THREE.Mesh(new THREE.CylinderGeometry(.6, .75, .2, 48), new THREE.MeshPhysicalMaterial({ color: 0x2a3a40, metalness: .5, roughness: .35 })); base.position.set(-1.6, -.25, 0); W.add(base);
const MOL = [];
const addMol = (k, ob, n) => { for (let i = 0; i < n; i++) { const m = ob(); const u = Math.random() * 2 - 1, a = Math.random() * 6.28, r = Math.cbrt(Math.random()) * 1.05; m.position.set(Math.sqrt(1 - u * u) * Math.cos(a) * r, u * r, Math.sqrt(1 - u * u) * Math.sin(a) * r).add(bub.position); m.userData = { k, v: V(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(.4), spin: V(Math.random(), Math.random(), Math.random()) }; m.traverse(c => { if (c.isMesh) c.userData.part = k; }); W.add(m); MOL.push(m); if (i === 0) { R.objs[k] = m; m.userData.dy = .25; } } };
addMol('n2', () => diatomic('N', .55), 78); addMol('o2', () => diatomic('O', .55), 21); addMol('ar', () => argon(.55), 1); addMol('co2', () => molecule('co2', .6), 1); addMol('h2o', () => molecule('h2o', .6), 2);
R.on((dt) => { for (const m of MOL) { if (!m.visible) continue; m.position.addScaledVector(m.userData.v, dt); const d = m.position.clone().sub(bub.position); if (d.length() > 1.1) { m.userData.v.reflect(d.normalize()); m.position.copy(bub.position).add(d.multiplyScalar(1.09)); } m.rotation.x += m.userData.spin.x * dt; m.rotation.y += m.userData.spin.y * dt; } });
// planeta amb efecte hivernacle (dreta)
const PX = 3.4;
const E = planet('terra', { r: .7, seg: 64 }); E.position.set(PX, 1, 0); W.add(E);
const shell = new THREE.Mesh(new THREE.SphereGeometry(1.1, 48, 24), new THREE.MeshPhysicalMaterial({ color: 0xff9a6a, transparent: true, opacity: .1, roughness: 1, depthWrite: false, side: THREE.DoubleSide })); shell.position.copy(E.position); W.add(shell); shell.userData.part = 'atm'; R.objs.atm = shell; shell.userData.dy = 1.3;
const S = sun(.4); S.position.set(PX + 2.6, 2.6, -1); S.userData.light.intensity = 8; W.add(S);
// raigs: llum (groga) entra; calor (vermella) surt o rebota
const RAYS = [];
for (let i = 0; i < 14; i++) { const heat = i >= 6; const m = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .35, 6), new THREE.MeshBasicMaterial({ color: heat ? 0xff5a3a : 0xffe070, transparent: true, blending: THREE.AdditiveBlending })); W.add(m); RAYS.push({ m, heat, t: Math.random(), trapped: false, dir: V() }); }
let co2 = 280, Tglob = 14;
R.on((dt) => {
  const sp = S.position, ep = E.position;
  for (const r of RAYS) { r.t += dt * .35; if (r.t > 1) { r.t = 0; r.trapped = Math.random() < (co2 - 180) / 900; r.dir.set(Math.random() - .5, Math.random() * .6, Math.random() - .5).normalize(); r.off = V((Math.random() - .5) * .5, (Math.random() - .5) * .5, (Math.random() - .5) * .3); }
    let p; if (!r.heat) { p = sp.clone().lerp(ep.clone().add(r.off || V()), r.t); r.m.lookAt(ep); }
    else { const out = ep.clone().addScaledVector(r.dir, .72 + r.t * 1.4); if (r.trapped && r.t > .3) { const k = (r.t - .3) / .7; p = ep.clone().addScaledVector(r.dir, .72 + .3 * 1.4 * (1 - k)); } else p = out; }
    r.m.position.copy(p); r.m.quaternion.setFromUnitVectors(V(0, 1, 0), r.heat ? r.dir : sp.clone().sub(ep).normalize()); r.m.material.opacity = Math.sin(r.t * Math.PI); }
  E.userData.body.rotation.y += dt * .1;
});
const thermo = document.createElement('div'); thermo.style.cssText = 'position:fixed;z-index:6;pointer-events:none;transform:translate(-50%,-50%);font-weight:700;font-size:16px;padding:4px 10px;border-radius:10px;background:rgba(4,16,14,.85);border:2px solid #ff8a5a;color:#ffb08a;display:none'; document.body.appendChild(thermo);
function setCO2(v) { co2 = v; Tglob = 14 + (v - 280) / 280 * 3.1; shell.material.opacity = .03 + (v - 280) / 520 * .2; thermo.innerHTML = `CO₂: ${v} ppm · ${Tglob.toFixed(1)} °C`; }
setCO2(420);
let showT = false;
R.posts.push(() => { if (!showT) { thermo.style.display = 'none'; return; } thermo.style.display = 'block'; const v = E.position.clone().add(V(0, 1.35, 0)).project(R.camera); thermo.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; thermo.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; });
// classificar gasos
const SM = {}; const SORTG = new THREE.Group(); W.add(SORTG); SORTG.visible = false;
[['sN2', () => diatomic('N', 1.4)], ['sO2', () => diatomic('O', 1.4)], ['sCO2', () => molecule('co2', 1.3)], ['sH2O', () => molecule('h2o', 1.3)], ['sAr', () => argon(1.2)], ['sCH4', () => methane(1.3)]].forEach(([k, f], i) => { const m = f(); m.position.set(-1.9 + i * .8, .3, 2.0); m.userData.home = m.position.clone(); m.userData.grab = .4; m.userData.dy = .35; SORTG.add(m); R.part(k, m); SM[k] = m; });
const BINS = {}; [['resp', -2, 'PER RESPIRAR', '#e0352b'], ['hiv', 0, 'EFECTE HIVERNACLE', '#ff8a5a'], ['cap', 2, 'NI L\'UN NI L\'ALTRE', '#8a9ab0']].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.4, new THREE.Color(c).getHex(), { w: 1.8, d: 1.1 }); SORTG.add(g); BINS[k] = { obj: g, label: l, col: c, r: 1 }; });
R.onReset(() => { SORTG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) { BINS[b].n = 0; } showT = false; setCO2(420); });

const CAM_P = { t: V(PX + .4, 1.2, 0), r: 2.7, dir: V(0, .25, 1) };
R.mira = [
  { t: "Una bombolla d'aire augmentada milions de vegades: <b>100 molècules</b>.", d: "L'aire és una <b>barreja de gasos</b>. Les molècules es mouen sense parar.", btn: 'Comencem' },
  { tap: 'n2', t: "Toca una molècula blava (la majoria!).", ok: `<b>Nitrogen.</b> ${INFO.n2.d}` },
  { tap: 'o2', t: "Toca una molècula vermella.", ok: `<b>Oxigen.</b> ${INFO.o2.d}` },
  { tap: 'co2', t: "N'hi ha una de diferent: negra amb dues boles vermelles. Toca-la.", ok: `<b>CO₂.</b> ${INFO.co2.d}` },
  { tap: 'atm', cam: CAM_P, zoom: false, t: "La llum del Sol (groga) escalfa la Terra, que desprèn calor (vermell). Toca l'atmosfera.", enter: () => { showT = true; }, ok: `<b>Efecte hivernacle.</b> ${INFO.atm.d}` },
  { enter: () => { showT = false; }, t: "<b>78 % nitrogen, 21 % oxigen</b>, 1 % altres (argó, CO₂, vapor d'aigua...).", btn: 'Anem als reptes →' },
];
/* ── SIMULACIÓ: GOVERNA EL PLANETA (objectiu +1,5 °C) ── */
const NEED = [3, 3, 4, 4, 5];
const SRC = { carbo: ['🏭 Carbó', [2, 2, 2, 2, 2], 3], gas: ['🔥 Gas', [3, 3, 3, 3, 3], 2], solar: ['☀ Solar', [5, 4, 3, 2, 2], 0], eolica: ['🌬 Eòlica', [4, 3, 3, 2, 2], 0] };
const POL = { bosc: ['🌳 Planta boscos', 3], aill: ['🏠 Aïlla edificis', 3] };
const GV = { dec: 0, ppm: 420, pick: {}, aill: 0, bosc: 0, hist: [] };
const warm = ppm => 1.2 + (ppm - 420) * .01;
function gvReset() { Object.assign(GV, { dec: 0, ppm: 420, pick: {}, aill: 0, bosc: 0, hist: [] }); setCO2(420); gvThermo(); }
function gvThermo() { thermo.innerHTML = `${2025 + GV.dec * 10} · CO₂ ${Math.round(GV.ppm)} ppm · <span style="color:${warm(GV.ppm) > 1.5 ? '#ff7a6a' : '#9ad8a0'}">+${warm(GV.ppm).toFixed(1)} °C</span>`; }
const need = () => Math.max(1, NEED[GV.dec] - GV.aill - (GV.pick.aill || 0));
const energy = () => ['carbo', 'gas', 'solar', 'eolica'].reduce((a, k) => a + (GV.pick[k] || 0), 0);
const cost = () => Object.entries(GV.pick).reduce((a, [k, n]) => a + n * (SRC[k] ? SRC[k][1][GV.dec] : POL[k][1]), 0);
let GV_STEP = null;
function gvDraw() { const chips = document.getElementById('chips'); const left = 10 - cost(), en = energy(), nd = need();
  chips.innerHTML = `<div style="width:100%;font-size:14px">Energia <b style="color:${en >= nd ? 'var(--gr)' : 'var(--am)'}">${en}/${nd}</b> · Pressupost <b style="color:${left < 0 ? 'var(--rd)' : 'var(--am)'}">${left} 💰</b></div>`
    + Object.entries(SRC).map(([k, [n, c]]) => `<button class="ch sm" data-s="${k}">${n} ${c[GV.dec]}💰${GV.pick[k] ? ` ×${GV.pick[k]}` : ''}</button>`).join('')
    + Object.entries(POL).map(([k, [n, c]]) => `<button class="ch sm" data-s="${k}">${n} ${c}💰${GV.pick[k] ? ' ✓' : ''}</button>`).join('')
    + `<div style="width:100%;height:2px"></div><button class="ch sm" id="gvclr">↺ Esborra</button><button class="ch" id="gvgo" style="border-color:var(--am)" ${en >= nd && left >= 0 ? '' : 'disabled style="opacity:.5"'}>▶ Passen 10 anys</button>`;
  chips.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const k = b.dataset.s; if (POL[k]) GV.pick[k] = GV.pick[k] ? 0 : 1; else { if (energy() >= need()) { R.say("Ja tens prou energia per a aquesta dècada."); return; } GV.pick[k] = (GV.pick[k] || 0) + 1; } gvDraw(); });
  document.getElementById('gvclr').onclick = () => { GV.pick = {}; gvDraw(); };
  const go = document.getElementById('gvgo'); if (!go.disabled) go.onclick = gvNext; }
async function gvNext() { const em = ['carbo', 'gas'].reduce((a, k) => a + (GV.pick[k] || 0) * SRC[k][2], 0); GV.bosc += GV.pick.bosc || 0; GV.aill += GV.pick.aill || 0;
  const d = em * 3 - GV.bosc * 3; const p0 = GV.ppm; const p1 = Math.max(400, p0 + d); GV.hist.push(em);
  await tween(1500, k => { GV.ppm = p0 + (p1 - p0) * k; setCO2(Math.round(GV.ppm)); gvThermo(); }); GV.dec++; GV.pick = {}; gvThermo();
  const msg = d > 15 ? "📈 El CO₂ ha pujat molt: més calor atrapada." : d > 0 ? "El CO₂ continua pujant, però més a poc a poc." : "📉 El CO₂ s'ha aturat o ha baixat!";
  if (GV.dec >= 5) return gvEnd(); R.say(`${msg} Ara la ${['', 'solar i l\'eòlica són més barates', 'demanda d\'energia creix', 'tecnologia renovable és encara més barata', 'població necessita encara més energia'][GV.dec]}. Dècada ${2025 + GV.dec * 10}–${2035 + GV.dec * 10}.`); gvDraw(); }
function gvEnd() { const w = warm(GV.ppm); const st = w <= 1.5 ? 3 : w <= 2 ? 2 : 1; retry(R, GV_STEP);
  GV_STEP.st.finish(`${stars(st)} · el 2075: <b>+${w.toFixed(1)} °C</b> (${Math.round(GV.ppm)} ppm)<br>${w <= 1.5 ? "<b style=\"color:var(--gr)\">Objectiu complert!</b> " : w <= 2 ? "Per poc! " : "<b style=\"color:var(--rd)\">Massa escalfament.</b> "}Cremar carbó i gas allibera <b>CO₂</b>, que reforça l'<b>efecte hivernacle</b>. Les renovables, estalviar energia i els boscos (que absorbeixen CO₂) frenen l'escalfament.`, 'Següent →'); }
function govStep() { const step = { t: "Repte 1 · <b>Governa el planeta.</b> Cada dècada has de donar <b>prou energia</b> a la població amb <b>10 💰</b>. Objectiu: arribar al 2075 sense passar de <b>+1,5 °C</b>.", cam: { t: V(PX + .3, .1, 0), r: 3.3, dir: V(0, .25, 1) },
  enter: () => { showT = true; gvReset(); }, leave: () => { showT = false; setCO2(420); },
  custom: (R, St) => { step.st = St; GV_STEP = step; gvReset(); R.say("Dècada 2025–2035. Tria fonts d'energia i, si vols, alguna mesura."); gvDraw(); } };
  return step; }
R.GV = GV;
R.fes = [ govStep(),
  { t: "Repte 2: arrossega cada gas on toca.", cam: { t: V(0, .2, 2.6), r: 3.2, dir: V(0, .9, 1), pz: 1.6 }, enter: () => { SORTG.visible = true; showT = false; }, leave: () => { SORTG.visible = false; },
    sort: { y: .3, items: [{ k: 'sO2', ans: 'resp', why: "L'oxigen és el que respirem." }, { k: 'sCO2', ans: 'hiv', why: 'El CO₂ reté calor: és un gas hivernacle.' }, { k: 'sH2O', ans: 'hiv', why: "El vapor d'aigua també reté calor." }, { k: 'sCH4', ans: 'hiv', why: 'El metà (vaques, abocadors) és un gas hivernacle molt potent.' }, { k: 'sN2', ans: 'cap', why: "El nitrogen ni el respirem ni reté calor." }, { k: 'sAr', ans: 'cap', why: "L'argó no reacciona amb res." }], bins: BINS,
      place: (b, n) => R.wpos(b.obj).add(V((n - 1) * .5, .3, 0)) } },
  { t: "Últim repte: pensa-hi.", cam: CAM_P, choice: [
    { q: "Quina és la causa principal del canvi climàtic actual?", o: ['L\'augment de gasos hivernacle per la crema de combustibles fòssils', 'Que el Sol fa més llum', 'Els volcans'], a: 'L\'augment de gasos hivernacle per la crema de combustibles fòssils', e: "Carbó, petroli i gas alliberen CO₂." },
    { q: "Quina mesura redueix alhora la contaminació i les emissions de CO₂?", o: ['Canviar centrals de carbó per energia solar i eòlica', 'Fer xemeneies més altes', 'Tallar boscos'], a: 'Canviar centrals de carbó per energia solar i eòlica', e: "Les renovables no cremen res." },
    { q: "Quina parella contaminant → conseqüència és correcta?", o: ['Diòxid de sofre → pluja àcida', 'Oxigen → pluja àcida', 'Nitrogen → forat de l\'ozó'], a: 'Diòxid de sofre → pluja àcida', e: "El SO₂ de fàbriques i cotxes es dissol a la pluja i la torna àcida." },
  ] },
];
R.quiz = [
  { q: "Quin és el gas més abundant de l'aire?", o: ['El nitrogen', "L'oxigen", 'El diòxid de carboni'], a: 0, e: "Un 78 %." },
  { q: "Quin percentatge aproximat d'oxigen té l'aire?", o: ['Un 21 %', 'Un 78 %', 'Un 50 %'], a: 0, e: "Gairebé una cinquena part." },
  { q: "Quin d'aquests gasos NO és un gas d'efecte hivernacle?", o: ['El nitrogen (N₂)', 'El diòxid de carboni', 'El metà', "El vapor d'aigua"], a: 0, e: "El nitrogen no reté calor." },
];
R.obs = { types: [
  { n: "L'aire", title: "L'aire", intro: 'Toca una molècula.', list: ['n2', 'o2', 'ar', 'co2', 'h2o'] },
  { n: 'Hivernacle', cam: CAM_P, title: 'Efecte hivernacle', intro: 'La calor (vermell) que queda atrapada.', list: ['atm'], enter: () => { showT = true; } },
] };
R.start();
