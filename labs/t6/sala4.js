import { room, V, THREE, canvasTex } from '../../lib/room.js?v=11';
import { grain, organic, leafGeo, leafTex } from '../../lib/bio3d.js';
import { seedCut, pm, tube } from '../../lib/plants.js';
import { retry, stars } from '../../lib/games.js';

const INFO = {
  tegument: { n: 'Tegument (pell)', d: "La coberta dura que protegeix la llavor.", col: '#a05a3a', r: 1.4 },
  cotiledons: { n: 'Cotilèdons', d: "Les dues meitats grosses: són la <b>reserva d'aliment</b> que farà servir la plàntula fins que pugui fer la fotosíntesi.", col: '#f0e2b8', r: 1.4 },
  embrio: { n: 'Embrió', d: "La futura planta en miniatura: una arrel (<b>radícula</b>) i una <b>tija</b> amb les primeres fulletes.", col: '#c8e080', r: 1 },
  platA: { n: 'Plat A', col: '#8ad0ff' }, platB: { n: 'Plat B', col: '#8ad0ff' }, platC: { n: 'Plat C', col: '#8ad0ff' },
  gotaA: { n: 'Aigua', col: '#5ab8ff' }, gotaB: { n: 'Aigua', col: '#5ab8ff' }, caixa: { n: 'Caixa fosca', col: '#444' },
};
const R = room({
  unit: 't6', sala: 'sala4', unitName: 'Les plantes', title: 'De la llavor a la plàntula',
  how: ['Una llavor oberta i com germina.', 'Fes germinar llavors i prova què necessiten.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: la llavor i els plats.'],
  bg: 0x0e1513, info: INFO, view: { t: V(-1.6, .4, 0), r: 1.5, dir: V(0, .35, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0e1513, 12, 26);
const top = mesh(null, new THREE.BoxGeometry(7, .12, 3.4), { color: 0xe8e4dc, roughness: .7 }); top.position.y = -.06;
// llavor tallada gegant
const SD = seedCut({ s: 1.4 }); SD.position.set(-1.6, .45, 0); SD.rotation.y = .3; W.add(SD);
const SP = SD.userData.parts; R.part('tegument', SP.tegument); R.part('cotiledons', SP.cotiledons); R.part('embrio', SP.embrio); SP.embrio.userData.anchor = SP.embrio.children[0]; SP.embrio.userData.dy = .1;
const stand = new THREE.Mesh(new THREE.CylinderGeometry(.3, .35, .05, 32), pm(0x303438, { bumpMap: null })); stand.position.set(-1.6, .02, 0); W.add(stand);
// germinador: pot de vidre amb cotó i una mongeta que creix
const GX = .4;
const jarM = new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transmission: 1, thickness: .05, roughness: .03, transparent: true, side: THREE.DoubleSide });
const jar = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.3, 48, 1, true), jarM); jar.position.set(GX, .65, 0); W.add(jar);
const cotton = new THREE.Mesh(organic(new THREE.CylinderGeometry(.4, .4, .5, 32, 4), .03, 6), pm(0xf8f8f4, { roughness: 1, bumpScale: 4 })); cotton.position.set(GX, .25, 0); W.add(cotton);
const seedling = new THREE.Group(); seedling.position.set(GX, .55, .25); W.add(seedling);
const bean = new THREE.Mesh(new THREE.SphereGeometry(.08, 20, 14).scale(1.4, .9, .8), pm(0xa05a3a, { clearcoat: .6, roughness: .35 })); seedling.add(bean);
let rootM = null, stemM = null; const leaves = []; const cots = [];
const lm = new THREE.MeshPhysicalMaterial({ map: leafTex, color: 0x5ab040, roughness: .5, side: THREE.DoubleSide });
for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 10).scale(1.3, .6, .9), pm(0xd8c890)); c.visible = false; seedling.add(c); cots.push(c); const l = new THREE.Mesh(leafGeo(.18, .09, .04), lm); l.visible = false; seedling.add(l); leaves.push(l); }
function setDay(d, dark = false) { const k = Math.min(1, d / 12);
  if (rootM) { seedling.remove(rootM); rootM.geometry.dispose(); } if (stemM) { seedling.remove(stemM); stemM.geometry.dispose(); }
  const rl = Math.min(.45, Math.max(0, (d - 1) * .08)); if (rl > .01) { const pts = [V(0, 0, 0), V(.02, -rl * .5, 0), V(-.01, -rl, .01)]; rootM = tube(pts, .012, 0xf0e8c8, 16); seedling.add(rootM); } else rootM = null;
  const sh = Math.min(dark ? .9 : .7, Math.max(0, (d - 3) * .09)); if (sh > .01) { const pts = [V(0, 0, 0), V(.03, sh * .5, 0), V(0, sh, 0)]; stemM = tube(pts, .014, dark ? 0xe8e0a0 : 0x7ab84a, 16); seedling.add(stemM); } else stemM = null;
  bean.visible = d < 4; cots.forEach((c, i) => { c.visible = d >= 4 && d < 11; c.position.set((i ? 1 : -1) * .07, sh, 0); });
  leaves.forEach((l, i) => { l.visible = d >= 6; const s = Math.min(1, (d - 6) / 5); l.scale.setScalar(Math.max(.01, s)); l.position.set(0, sh + .02, 0); l.rotation.set(-.4, i ? Math.PI / 2 : -Math.PI / 2, 0); l.material = dark ? (l.userData.dm || (l.userData.dm = new THREE.MeshPhysicalMaterial({ color: 0xe8e090, roughness: .6, side: THREE.DoubleSide }))) : lm; }); }
setDay(0);
// experiment: 3 plats
const PL = {}; const plates = [['platA', 2.0, 'A'], ['platB', 2.9, 'B'], ['platC', 3.8, 'C']];
const lblTex = t => canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#123'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText(t, 32, 48); });
for (const [k, x, l] of plates) { const g = new THREE.Group(); g.position.set(x, 0, .3); W.add(g); const d = new THREE.Mesh(new THREE.CylinderGeometry(.36, .32, .06, 40), jarM); d.position.y = .03; g.add(d); const c = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .03, 32), pm(0xf8f8f4, { roughness: 1 })); c.position.y = .04; g.add(c); g.userData.cotton = c; const tag = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16), new THREE.MeshBasicMaterial({ map: lblTex(l) })); tag.position.set(0, .07, .42); tag.rotation.x = -.6; g.add(tag);
  g.userData.sprouts = []; for (let i = 0; i < 5; i++) { const s = new THREE.Group(); const a = i * 1.26, r = .15; s.position.set(Math.cos(a) * r, .06, Math.sin(a) * r); const b = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8).scale(1.4, .9, .8), pm(0x6a5a3a)); s.add(b); g.add(s); g.userData.sprouts.push(s); }
  g.userData.dy = .5; R.part(k, g); PL[k] = g; }
const wet = new Set(); let boxed = false;
const box = new THREE.Mesh(new THREE.BoxGeometry(.85, .5, .85), pm(0x2a2a2a, { roughness: .9 })); box.position.set(3.4, .25, 1.7); box.userData.home = box.position.clone(); box.userData.grab = .5; box.userData.dy = .4; W.add(box); R.part('caixa', box);
const drops = {}; for (const [k, x] of [['gotaA', 1.6], ['gotaB', 2.2]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 14).scale(1, 1.25, 1), new THREE.MeshPhysicalMaterial({ color: 0x6ac8ff, transmission: .7, roughness: .02, transparent: true, clearcoat: 1 })); d.position.set(x, .12, 1.6); d.userData.home = d.position.clone(); d.userData.grab = .35; d.userData.dy = .25; W.add(d); R.part(k, d); drops[k] = d; }
function grow(days) { for (const k in PL) { const g = PL[k], w = wet.has(k), dark = k === 'platB' && boxed; g.userData.sprouts.forEach(s => { while (s.children.length > 1) s.remove(s.children[1]); if (!w || days < 1) return; const h = Math.min(dark ? .35 : .25, days * .03); s.add(tube([V(0, 0, 0), V(.01, h * .6, 0), V(0, h, 0)], .007, dark ? 0xe8e0a0 : 0x6ab83a, 8)); if (days > 4) { const l = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6).scale(1.5, .4, 1), pm(dark ? 0xf0e080 : 0x4aa83a)); l.position.y = h; s.add(l); } }); g.userData.cotton.material.color.set(w ? 0xdfeaf4 : 0xf8f8f4); } }
R.onReset(() => { setDay(0); wet.clear(); boxed = false; box.position.copy(box.userData.home); for (const k in drops) { drops[k].visible = true; drops[k].position.copy(drops[k].userData.home); } grow(0); });

const CAM_G = { t: V(GX, .7, 0), r: 1.7, dir: V(0, .2, 1) };
const CAM_X = { t: V(2.8, .2, .9), r: 2.3, dir: V(0, .9, 1) };
R.mira = [
  { t: "Una llavor de mongeta oberta per la meitat.", d: "A dins hi ha una <b>planta adormida</b>, esperant les condicions bones.", btn: 'Comencem' },
  { tap: ['tegument', 'cotiledons', 'embrio'], t: "Toca les tres parts: la pell, les dues meitats i la planteta.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { cam: CAM_G, t: "Al germinador hi ha una mongeta amb cotó humit. Fes passar 12 dies.", custom: (R, S) => R.btn('▶ Germina', async () => { await tween(5000, k => setDay(k * 12), k => k); S.finish("Primer surt l'<b>arrel</b>, després la <b>tija</b> amb els cotilèdons, i finalment les primeres <b>fulles</b>. Ja és una <b>plàntula</b>.", 'Següent'); }) },
  { cam: CAM_G, t: "Mentre no té fulles, d'on treu l'aliment?", d: "Dels <b>cotilèdons</b>: fixa't que s'han anat arrugant fins a desaparèixer.", btn: 'Anem als reptes →' },
];
/* ── DISSENYA L'EXPERIMENT DE GERMINACIÓ ── */
const EX = 12;
const eTop = mesh(null, new THREE.BoxGeometry(5, .12, 3), { color: 0x9a948a, roughness: .7 }); eTop.position.set(EX, -.06, .3);
{ const L = new THREE.DirectionalLight(0xffffff, .8); L.position.set(EX + 1, 5, 3); L.target.position.set(EX, 0, 0); L.castShadow = true; W.add(L, L.target); }
const fridge = new THREE.Mesh(new THREE.BoxGeometry(4.4, .04, .95), new THREE.MeshPhysicalMaterial({ color: 0x6aa8c8, roughness: .3, transparent: true, opacity: .8 })); fridge.position.set(EX, .02, -1); W.add(fridge); { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .3), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, g => { g.fillStyle = '#6aa8c8'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#fff'; g.font = 'bold 32px sans-serif'; g.textAlign = 'center'; g.fillText('❄ NEVERA 5 °C', 128, 44); }) })); l.rotation.x = -Math.PI / 2; l.position.set(EX, .045, -1.33); W.add(l); }
const VARS = { aigua: [['sec', 'Sec'], ['humit', 'Humit'], ['negat', 'Negat']], llum: [['llum', 'Amb llum'], ['fosc', 'A les fosques']], temp: [['20', 'Taula 20 °C'], ['5', 'Nevera 5 °C']] };
const VN = { aigua: 'Aigua', llum: 'Llum', temp: 'Temperatura' };
const DISH = []; const DX0 = [-1.5, -.5, .5, 1.5];
const mkLbl = t => new THREE.Mesh(new THREE.PlaneGeometry(.22, .22), new THREE.MeshBasicMaterial({ map: lblTex(t) }));
const cottonM = pm(0xf8f8f4, { roughness: 1, bumpScale: 4 }), wetM = pm(0xd8e4ea, { roughness: .3, clearcoat: .6 }), floodM = new THREE.MeshPhysicalMaterial({ color: 0x8ac0e0, transparent: true, opacity: .55, roughness: .05 });
DX0.forEach((x, i) => { const g = new THREE.Group(); g.position.set(EX + x, 0, 0); W.add(g); const d = new THREE.Mesh(new THREE.CylinderGeometry(.36, .32, .07, 40), jarM); d.position.y = .035; g.add(d);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.32, .3, .03, 32), cottonM); c.position.y = .03; g.add(c); const fl = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .05, 32), floodM); fl.position.y = .07; g.add(fl); fl.visible = false;
  const lb = mkLbl('ABCD'[i]); lb.rotation.x = -Math.PI / 2; lb.position.set(0, .005, .5); g.add(lb);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(.8, .5, .8), pm(0x2a2a2a, { roughness: .9 })); cover.position.y = .26; cover.visible = false; g.add(cover);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.42, .02, 6, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc65c })); ring.position.y = .01; ring.visible = false; g.add(ring);
  const sprouts = []; for (let j = 0; j < 8; j++) { const sg = new THREE.Group(); const a = j * .785, r = .17; sg.position.set(Math.cos(a) * r, .06, Math.sin(a) * r); const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8).scale(1.4, .9, .8), pm(0xa05a3a, { clearcoat: .5 })); sg.add(b); g.add(sg); sprouts.push(sg); }
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .5, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .2; g.add(hit);
  DISH.push({ g, c, fl, cover, ring, sprouts, hit, cfg: { aigua: 'humit', llum: 'llum', temp: '20' }, lab: 'ABCD'[i] }); });
function showCfg(D) { D.c.material = D.cfg.aigua === 'sec' ? cottonM : wetM; D.fl.visible = D.cfg.aigua === 'negat'; D.cover.visible = D.cfg.llum === 'fosc'; D.g.position.z = D.cfg.temp === '5' ? -1 : 0; D.c.material.color && 0; }
function clearSprouts(D) { D.sprouts.forEach(s => { while (s.children.length > 1) s.remove(s.children[1]); s.children[0].visible = true; s.children[0].material = pm(0xa05a3a, { clearcoat: .5 }); }); }
function germRate(c) { if (c.aigua === 'sec' || c.temp === '5') return 0; if (c.aigua === 'negat') return .25; return 1; }
function growDish(D, k) { clearSprouts(D); const n = Math.round(germRate(D.cfg) * 8); const dark = D.cfg.llum === 'fosc'; const rotten = D.cfg.aigua === 'negat';
  D.sprouts.forEach((s, j) => { if (j >= n) { if (rotten && k > .5) s.children[0].material = pm(0x4a3a2a, { roughness: 1 }); return; } const h = (dark ? .42 : .3) * k; if (h < .01) return; s.add(tube([V(0, 0, 0), V(.01, h * .5, 0), V(0, h, 0)], .008, dark ? 0xe8e0a0 : 0x7ab84a, 8)); if (k > .6) { const l = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 6).scale(1.6, .4, 1), pm(dark ? 0xe0d890 : 0x5ab040)); l.position.y = h; s.add(l); } }); }
const EM = [
  { v: 'aigua', pair: ['sec', 'humit'], t: "Missió 1 · Demostra si les llavors <b>necessiten aigua</b> per germinar.", res: "Sense aigua <b>no germinen</b>: la llavor necessita aigua per despertar l'embrió." },
  { v: 'llum', pair: ['llum', 'fosc'], t: "Missió 2 · Les llavors <b>necessiten llum</b> per germinar? Dissenya l'experiment.", res: "Sorpresa: <b>germinen igual a les fosques!</b> Però les plàntules surten <b>grogues i allargades</b>: sense llum no fan clorofil·la ni fotosíntesi." },
  { v: 'temp', pair: ['20', '5'], t: "Missió 3 · Afecta la <b>temperatura</b>? Compara la taula i la nevera.", res: "A la <b>nevera no germinen</b>: necessiten una temperatura adequada." },
  { v: 'aigua', pair: ['humit', 'negat'], t: "Missió 4 · L'aigua, <b>com més millor</b>? Compara humit i negat.", res: "Negades gairebé <b>no germinen i es podreixen</b>: sota l'aigua els falta <b>oxigen</b>." },
];
const EXS = { sel: 0, tries: 0, ran: false };
function fair(M) { const keys = Object.keys(VARS); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (i === j) continue; const a = DISH[i].cfg, b = DISH[j].cfg; if (a[M.v] === M.pair[0] && b[M.v] === M.pair[1] && keys.every(k => k === M.v || a[k] === b[k])) return [DISH[i], DISH[j]]; } return null; }
function eReset() { EXS.ran = false; EXS.sel = 0; DISH.forEach(D => { D.cfg = { aigua: 'humit', llum: 'llum', temp: '20' }; showCfg(D); clearSprouts(D); D.ring.visible = false; }); }
const CAM_E = { t: V(EX, -.55, .35), r: 2.9, dir: V(0, 1.25, 1) };
function expStep(mi) { const M = EM[mi]; const step = { t: M.t + " <small style=\"color:var(--mu);font-weight:500\">Toca un plat i canvia'n les condicions.</small>", cam: CAM_E,
  enter: () => { eReset(); EXS.tries = 0; }, leave: () => { eReset(); tapSel = null; },
  custom: (R, St) => { eReset(); EXS.tries = 0; const chips = document.getElementById('chips');
    const draw = () => { const D = DISH[EXS.sel]; DISH.forEach((d, i) => d.ring.visible = i === EXS.sel && !EXS.ran);
      chips.innerHTML = EXS.ran ? '<button class="ch" id="erst">↻ Canvia l\'experiment</button>' : `<div style="width:100%;font-size:13px;color:var(--mu)">Plat <b style="color:var(--am)">${D.lab}</b> (toca un altre plat per canviar-lo)</div>` + Object.keys(VARS).map(v => VARS[v].map(([k, n]) => `<button class="ch sm ${D.cfg[v] === k ? 'pick' : ''}" data-v="${v}" data-k="${k}">${n}</button>`).join('') + '<span style="width:6px"></span>').join('') + '<div style="width:100%;height:2px"></div><button class="ch" id="erun" style="border-color:var(--am)">▶ Passa una setmana</button>';
      chips.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { D.cfg[b.dataset.v] = b.dataset.k; showCfg(D); draw(); });
      const r = document.getElementById('erun'); if (r) r.onclick = run; const rs = document.getElementById('erst'); if (rs) rs.onclick = () => { EXS.ran = false; DISH.forEach(d => { clearSprouts(d); showCfg(d); }); draw(); R.say(M.t); }; };
    const run = async () => { EXS.ran = true; EXS.tries++; draw(); DISH.forEach(D => D.cover.visible = D.cfg.llum === 'fosc'); await tween(2200, k => DISH.forEach(D => growDish(D, k))); DISH.forEach(D => D.cover.visible = false);
      const pr = fair(M); const sumr = DISH.map(D => `${D.lab}: ${Math.round(germRate(D.cfg) * 8)}/8`).join(' · ');
      if (pr) { const st = EXS.tries === 1 ? 3 : EXS.tries === 2 ? 2 : 1; retry(R, step); St.finish(`${stars(st)} · ${sumr}<br><b style="color:var(--gr)">Experiment just!</b> Els plats <b>${pr[0].lab}</b> i <b>${pr[1].lab}</b> només es diferencien en <b>${VN[M.v].toLowerCase()}</b>. ${M.res}`, mi < EM.length - 1 ? 'Missió següent →' : 'Següent →'); }
      else { const diffMany = DISH.some((a, i) => DISH.some((b, j) => i !== j && a.cfg[M.v] !== b.cfg[M.v])); R.say(`${sumr}<br><b style="color:var(--rd)">Amb aquest muntatge no ho pots saber.</b> ${diffMany ? `Necessites dos plats que només es diferenciïn en <b>${VN[M.v].toLowerCase()}</b> (${VARS[M.v].find(x => x[0] === M.pair[0])[1].toLowerCase()} i ${VARS[M.v].find(x => x[0] === M.pair[1])[1].toLowerCase()}); tota la resta igual.` : `Cap plat té una condició de <b>${VN[M.v].toLowerCase()}</b> diferent dels altres.`}`); } };
    tapSel = i => { if (EXS.ran) return; EXS.sel = i; draw(); };
    R.say(M.t); draw(); } };
  return step; }
let tapSel = null;
R.renderer.domElement.addEventListener('pointerdown', e => { if (!tapSel || !R.fes || !EM) return; const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), R.camera); const h = ray.intersectObjects(DISH.map(d => d.hit)); if (!h.length) return; const i = DISH.findIndex(d => d.hit === h[0].object); e.stopImmediatePropagation(); tapSel(i); }, true);
R.EXS = EXS; R.DISH = DISH;
R.onReset(() => { tapSel = null; eReset(); });
R.fes = [
  { t: "Fes créixer la plàntula fins que tingui les primeres fulles ben obertes.", cam: CAM_G, enter: () => setDay(0), slider: { min: 0, max: 12, step: .1, val: 0, fmt: v => `dia ${Math.floor(v)}`, on: (R, v) => setDay(v), goal: v => v >= 11, ok: "<b>✓ Plàntula amb fulles!</b> Ara ja pot fer la fotosíntesi pel seu compte." } },
  expStep(0), expStep(1), expStep(2), expStep(3),
  { t: "Últim repte: pensa-hi.", cam: CAM_E, choice: [
    { q: "Per què els plançons del plat B són groguencs?", o: ['Perquè sense llum no fabriquen clorofil·la', 'Perquè tenen fred', 'Perquè tenen massa aigua'], a: 'Perquè sense llum no fabriquen clorofil·la', e: "I s'allarguen buscant la llum." },
    { q: "Com pot créixer una plàntula uns dies sota terra, a les fosques?", o: ['Fa servir les reserves de la llavor (cotilèdons)', 'Fa la fotosíntesi igualment', 'Menja terra'], a: 'Fa servir les reserves de la llavor (cotilèdons)', e: "Per això la llum no és necessària per germinar, però sí per créixer després." },
  ] },
];
R.quiz = [
  { q: "Quines condicions necessita una llavor per germinar?", o: ['Aigua, oxigen i una temperatura adequada', 'Llum i adob', 'Només terra'], a: 0, e: "La llum no és imprescindible per germinar." },
  { q: "Què són els cotilèdons?", o: ["La reserva d'aliment de la llavor", 'Les arrels', 'Els pètals'], a: 0, e: "Alimenten la plàntula al principi." },
  { q: "En un experiment, per què els plats han de tenir les mateixes llavors i el mateix cotó?", o: ['Perquè qualsevol diferència només es pugui deure a la variable que estudiem', 'Per estalviar', 'Perquè quedi bonic'], a: 0, e: "Només ha de canviar una variable." },
];
R.obs = { title: 'Germinació', intro: 'Toca les parts de la llavor o els plats.', list: ['tegument', 'cotiledons', 'embrio', 'platA', 'platB', 'platC'] };
R.start();
