import { room, V, THREE, canvasTex, tray } from '../../lib/room.js?v=7';
import { grain, organic } from '../../lib/bio3d.js';
import { moss, fern, pine, pineCone, bloomTree, pm, tube } from '../../lib/plants.js';
import { rock } from '../../lib/geo.js';
import { hud, tapPick, retry, stars } from '../../lib/games.js';
import { bolet } from '../../lib/microbes.js';

const INFO = {
  molsa: { n: 'Molsa', g: 'Briòfit · sense vasos', d: "Petita, sense arrels ni vasos conductors de veritat: l'aigua passa de cèl·lula a cèl·lula. Per això viu en llocs <b>humits</b>. Es reprodueix per <b>espores</b> (les capsuletes dels pèls marrons).", col: '#5a8a2a', r: 1.3 },
  falguera: { n: 'Falguera', g: 'Pteridòfit · amb vasos, sense llavors', d: "Té arrels, tija i fulles amb <b>vasos conductors</b>, però no fa flors ni llavors: es reprodueix per <b>espores</b> (els puntets marrons del revers de les fulles).", col: '#4a9a3a', r: 1.8 },
  pi: { n: 'Pi', g: 'Gimnosperma', d: "Fa <b>llavors</b>, però no fruits: les llavors queden <b>nues</b> entre les escates de les <b>pinyes</b>. Fulles en forma d'agulla.", col: '#2a5a2a', r: 2.6 },
  presseguer: { n: 'Presseguer', g: 'Angiosperma', d: "Té <b>flors</b> vistoses i les llavors creixen protegides dins d'un <b>fruit</b> (el préssec).", col: '#f8c8d8', r: 2.4 },
  sMolsa: { n: 'Tros de molsa', col: '#5a8a2a' }, sFalg: { n: 'Fulla de falguera', col: '#4a9a3a' }, sPinya: { n: 'Pinya', col: '#8a5a2a' }, sPoma: { n: 'Poma', col: '#d03a2a' }, sBlat: { n: 'Espiga de blat', col: '#e0c070' },
};
const R = room({
  unit: 't6', sala: 'sala5', unitName: 'Les plantes', title: 'Classifiquem plantes',
  how: ['Un jardí amb els quatre grans grups de plantes.', 'Fes servir la clau dicotòmica i classifica mostres.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: passeja pel jardí.'],
  bg: 0x0e1612, info: INFO, view: { t: V(0, .8, 0), r: 3.8, dir: V(0, .42, 1), pz: 1.5 },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x0e1612, 14, 30);
const grass = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3a5a2a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${40 + Math.random() * 50},${80 + Math.random() * 60},${30 + Math.random() * 30},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 4); } });
const ground = mesh(null, new THREE.CylinderGeometry(4.2, 4.4, .2, 72), { map: grass, roughness: 1, bumpMap: grass, bumpScale: 2 }); ground.position.y = -.1;
// exemplars
const ex = (k, ob, x, z) => { ob.position.set(x, 0, z); W.add(ob); R.part(k, ob); return ob; };
const mR = rock('granit', { s: .4, seed: 9 }); mR.position.set(-2.6, 0, .4); W.add(mR);
const M = moss({ R: .45 }); M.position.set(-2.6, .42, .4); W.add(M); R.part('molsa', M); M.userData.dy = .4;
ex('falguera', fern({ n: 8, L: 1 }), -1.0, -.2).userData.dy = 1.0;
const PI = ex('pi', pine({ h: 2.2 }), .9, -.6); PI.userData.dy = 2.6;
const PT = ex('presseguer', bloomTree({ h: 1.8 }), 2.7, .2); PT.userData.dy = 2.3;
// mostres per classificar
const SG = new THREE.Group(); SG.visible = false; W.add(SG); const SM = {};
const sAdd = (k, ob, i) => { ob.position.set(-2 + i * 1.0, .1, 2.5); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .4; SG.add(ob); R.part(k, ob); SM[k] = ob; };
sAdd('sMolsa', (() => { const m = moss({ R: .2, n: 120 }); return m; })(), 0);
sAdd('sFalg', (() => { const f = fern({ n: 1, L: .6 }); f.rotation.x = -.6; return f; })(), 1);
sAdd('sPinya', (() => { const g = new THREE.Group(); const c = pineCone(.14); c.position.y = .15; c.rotation.z = Math.PI / 2; g.add(c); return g; })(), 2);
sAdd('sPoma', (() => { const g = new THREE.Group(); const a = new THREE.Mesh(organic(new THREE.SphereGeometry(.16, 32, 20).scale(1, .9, 1), .01, 10), pm(0xd03a2a, { clearcoat: .8, roughness: .3, bumpMap: null })); a.position.y = .14; g.add(a); g.add(Object.assign(tube([V(0, .26, 0), V(.02, .34, 0)], .01, 0x5a3a20, 6))); return g; })(), 3);
sAdd('sBlat', (() => { const g = new THREE.Group(); g.add(tube([V(0, 0, 0), V(0, .5, 0)], .008, 0xc8b060, 8)); for (let i = 0; i < 14; i++) { const gr = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6).scale(.7, 1.3, .7), pm(0xe0c070)); gr.position.set((i % 2 ? .025 : -.025), .32 + i * .018, 0); gr.rotation.z = (i % 2 ? -.4 : .4); g.add(gr); } g.rotation.z = .9; g.position.y = .05; return g; })(), 4);
const BINS = {}; [['bri', -2.7, 'MOLSES', '#5a8a2a'], ['pte', -.9, 'FALGUERES', '#4a9a3a'], ['gim', .9, 'GIMNOSPERMES', '#2a7a5a'], ['ang', 2.7, 'ANGIOSPERMES', '#f08ab0']].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.9, new THREE.Color(c).getHex(), { w: 1.6, d: 1.0 }); SG.add(g); BINS[k] = { obj: g, label: l, col: c, r: .9 }; });
R.on((dt, t) => { PT.rotation.y = Math.sin(t * .3) * .05; });
R.onReset(() => { SG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; });

const KEY = (k, ans) => [
  { enter: () => R.focus(k, INFO[k].r + .6), q: `${INFO[k].n} · Té vasos conductors (arrels, tija i fulles de veritat)?`, o: ['Sí', 'No'], shuffle: false, a: ans[0], e: ans[0] === 'No' ? "No: és una <b>molsa</b>." : "Sí." },
];
R.mira = [
  { t: "Un jardí botànic amb els quatre grans grups de plantes.", d: "Les classifiquem segons si tenen <b>vasos conductors</b>, <b>llavors</b> i <b>flors i fruits</b>.", btn: 'Comencem' },
  { tap: 'molsa', t: "Toca la catifa verda de sobre la roca.", ok: `<b>Molsa.</b> ${INFO.molsa.d}` },
  { tap: 'falguera', t: "Toca la falguera.", ok: `<b>Falguera.</b> ${INFO.falguera.d}` },
  { tap: 'pi', t: "Toca el pi.", ok: `<b>Pi.</b> ${INFO.pi.d}` },
  { tap: 'presseguer', t: "Toca l'arbre florit.", ok: `<b>Presseguer.</b> ${INFO.presseguer.d}` },
  { t: "<b>Sense llavors</b>: molses i falgueres (espores). <b>Amb llavors</b>: gimnospermes (llavor nua) i angiospermes (llavor dins d'un fruit).", btn: 'Anem als reptes →' },
];
/* ── EXCURSIÓ BOTÀNICA: OMPLE L'HERBARI ── */
const TX = 16;
const trail = mesh(null, organic(new THREE.CylinderGeometry(3.6, 3.8, .3, 72, 2), .02, 4), { map: grass, color: 0xa0a088, roughness: 1, bumpMap: grass, bumpScale: 2 }); trail.position.set(TX, -.15, 0);
const pathM = new THREE.MeshPhysicalMaterial({ color: 0xb89a70, roughness: 1 }); { const pth = new THREE.Mesh(new THREE.PlaneGeometry(.6, 6.6).rotateX(-Math.PI / 2), pathM); pth.position.set(TX, .035, 0); pth.rotation.y = .5; W.add(pth); }
const stream = new THREE.Mesh(new THREE.PlaneGeometry(.5, 5.4).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x3a7a8a, roughness: .05, clearcoat: 1, transparent: true, opacity: .85 })); stream.position.set(TX - 1.9, .04, 0); stream.rotation.y = -.2; W.add(stream);
{ const L = new THREE.DirectionalLight(0xfff4e0, 1.2); L.position.set(TX + 2, 6, 3); L.target.position.set(TX, 0, 0); L.castShadow = true; L.shadow.camera.left = L.shadow.camera.bottom = -4; L.shadow.camera.right = L.shadow.camera.top = 4; W.add(L, L.target); }
const GRP = { bri: ['Molses (briòfits)', '#5a8a2a', 'sense vasos ni llavors; espores; llocs humits'], pte: ['Falgueres (pteridòfits)', '#4a9a3a', 'amb vasos, sense llavors; espores sota les fulles'], gim: ['Gimnospermes', '#2a7a5a', 'llavors nues en pinyes'], ang: ['Angiospermes', '#f08ab0', 'flors i llavors dins d\'un fruit'], no: ['No és una planta', '#c8a060', ''] };
const SPOTS = [
  ['molsa', 'bri', -2.4, -1.2, () => { const g = new THREE.Group(); const r = rock('granit', { s: .35, seed: 21 }); g.add(r); const m = moss({ R: .3, n: 160 }); m.position.y = .36; g.add(m); return g; }, 'Catifa verda i tova sobre una roca humida, a la vora del rierol.'],
  ['falguera', 'pte', -1.4, .9, () => fern({ n: 7, L: .8 }), 'Fulles grans i dividides. Al revers hi ha puntets marrons.'],
  ['pi', 'gim', 1.6, -1.6, () => pine({ h: 1.8 }), 'Arbre amb fulles en forma d\'agulla i pinyes.'],
  ['presseguer', 'ang', 2.2, 1.0, () => bloomTree({ h: 1.4 }), 'Arbre ple de flors rosades.'],
  ['bolet', 'no', -.6, -1.7, () => { const b = bolet({ s: .6 }); return b; }, 'Té barret i peu, no és verd i surt de terra després de ploure.'],
  ['rosella', 'ang', .6, 1.8, () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const st = tube([V(i * .1, 0, 0), V(i * .1 + .02, .35, 0)], .008, 0x5a9a3a, 6); g.add(st); const f = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), pm(0xe02a2a, { side: THREE.DoubleSide, bumpMap: null })); f.position.set(i * .1 + .02, .35, 0); g.add(f); } return g; }, 'Flors vermelles petites a la vora del camí.'],
  ['molsa2', 'bri', -2.1, .1, () => { const m = moss({ R: .22, n: 90 }); m.position.y = .02; return m; }, 'Petites plantetes verdes enganxades a terra, ben arran de l\'aigua.'],
  ['ginebre', 'gim', 2.8, -.3, () => { const p = pine({ h: 1.0 }); return p; }, 'Arbust d\'agulles punxegudes amb boletes (petites pinyes carnoses).'],
];
const TP = SPOTS.map(([k, g, x, z, mk, d]) => { const o = mk(); o.position.set(TX + x, 0, z); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); W.add(o); const bb = new THREE.Box3().setFromObject(o); const sz = bb.getSize(V()); const hit = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(.25, Math.max(sz.x, sz.z) * .45), Math.max(.25, Math.max(sz.x, sz.z) * .45), Math.max(.4, sz.y), 10), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(TX + x, Math.max(.4, sz.y) / 2, z); W.add(hit); return { k, g, o, hit, d, found: false }; });
const nameOf = { molsa: 'Molsa', falguera: 'Falguera', pi: 'Pi', presseguer: 'Presseguer', bolet: 'Bolet', rosella: 'Rosella', molsa2: 'Molsa', ginebre: 'Ginebre' };
const TH = hud();
const T = { on: false, cur: null, err: 0, got: {} };
let T_STEP = null;
function tReset() { T.on = false; T.cur = null; T.err = 0; T.got = {}; TP.forEach(p => p.found = false); R.untag(true); }
function tHud() { TH.set(['bri', 'pte', 'gim', 'ang'].map(k => `<span style="color:${GRP[k][1]}">${T.got[k] ? '✓' : '○'} ${GRP[k][0].split(' ')[0]}</span>`).join('') + `<span>Errors ${T.err}</span>`); }
tapPick(R, () => TP.filter(p => !p.found).map(p => p.hit), o => { const p = TP.find(x => x.hit === o); T.cur = p; R.focusObj?.(o);
  const chips = document.getElementById('chips'); R.say(`<b>Has trobat una mostra.</b> ${p.d}<br>De quin grup és?`);
  chips.innerHTML = Object.keys(GRP).map(k => `<button class="ch sm" data-g="${k}" style="border-color:${GRP[k][1]}">${GRP[k][0]}</button>`).join('');
  chips.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g; if (g === p.g) { p.found = true; R.tag(`✓ ${nameOf[p.k]}`, GRP[p.g][1], p.o, p.k === 'pi' ? 2 : p.k === 'presseguer' ? 1.6 : .6, false);
      if (p.g === 'no') R.say(`✓ Ben vist! El <b>bolet</b> és un <b>fong</b>, no una planta: no té clorofil·la.`); else { const nw = !T.got[p.g]; T.got[p.g] = true; R.say(`✓ <b>${nameOf[p.k]}</b> → ${GRP[p.g][0]}: ${GRP[p.g][2]}.${nw ? ' Afegida a l\'herbari!' : ' (Ja en tenies una d\'aquest grup.)'}`); }
      chips.innerHTML = ''; tHud(); if (['bri', 'pte', 'gim', 'ang'].every(k => T.got[k])) tEnd(); }
    else { T.err++; R.say(`<b style="color:var(--rd)">No és ${GRP[g][0].toLowerCase()}.</b> Torna a mirar la pista: ${p.d}`); tHud(); } }); }, () => T.on);
function tEnd() { T.on = false; TH.hide(); retry(R, T_STEP); const st = T.err === 0 ? 3 : T.err <= 2 ? 2 : 1;
  T_STEP.st.finish(`${stars(st)} · herbari complet · ${T.err} errors<br>Per classificar mira: té <b>vasos</b>? fa <b>llavors</b>? les llavors són dins d'un <b>fruit</b>?`, 'Següent →'); }
function tripStep() { const step = { t: "Repte 1 · <b>Excursió botànica.</b> Busca pel camí i toca les plantes. Omple l'herbari amb <b>un exemplar de cada grup</b>. Compte: no tot el que creix al bosc és una planta!", cam: { t: V(TX, -.3, .4), r: 4.6, dir: V(0, 1.1, 1) },
  enter: () => tReset(), leave: () => { T.on = false; TH.hide(); R.untag(true); },
  custom: (R, St) => { step.st = St; T_STEP = step; tReset(); const chips = document.getElementById('chips'); chips.innerHTML = '<button class="ch" id="tgo" style="border-color:var(--am)">▶ Comença l\'excursió</button>';
    document.getElementById('tgo').onclick = () => { T.on = true; TH.show(); tHud(); chips.innerHTML = ''; R.say("Pots girar la càmera per mirar per tot arreu."); }; } };
  return step; }
R.T = T; R.TP = TP;
R.onReset(() => { T.on = false; TH.hide(); });
R.fes = [ tripStep(),
  { t: "Repte 2: clau dicotòmica. Respon per a cada planta.", choice: [
    { enter: () => R.focus('falguera', 2.2), q: "Falguera · 1. Té vasos conductors?", o: ['Sí', 'No'], shuffle: false, a: 'Sí', e: "Té arrels, tija i fulles amb vasos. Passa a la 2." },
    { enter: () => R.focus('falguera', 2.2), q: "Falguera · 2. Fa llavors?", o: ['Sí', 'No'], shuffle: false, a: 'No', e: "No: espores. → <b>Falguera</b> (pteridòfit)." },
    { enter: () => R.focus('pi', 3), q: "Pi · 2. Fa llavors? 3. Les llavors són dins d'un fruit?", o: ['Sí fa llavors, però no dins d\'un fruit', 'Sí, dins d\'un fruit', 'No fa llavors'], a: 'Sí fa llavors, però no dins d\'un fruit', e: "Llavors nues a la pinya → <b>Gimnosperma</b>." },
    { enter: () => R.focus('molsa', 1.6), q: "Molsa · 1. Té vasos conductors?", o: ['Sí', 'No'], shuffle: false, a: 'No', e: "→ <b>Molsa</b> (briòfit)." },
  ] },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Per què les molses són petites i viuen en llocs humits?", o: ["No tenen vasos conductors i l'aigua passa de cèl·lula a cèl·lula", 'Perquè no els agrada el sol', 'Perquè són molt joves'], a: "No tenen vasos conductors i l'aigua passa de cèl·lula a cèl·lula", e: "Sense vasos, no poden fer-se altes." },
    { q: "Quina és la principal diferència entre gimnospermes i angiospermes?", o: ['Les angiospermes tenen les llavors protegides dins d\'un fruit', 'Les gimnospermes no tenen fulles', 'Les angiospermes no fan llavors'], a: 'Les angiospermes tenen les llavors protegides dins d\'un fruit', e: "Angio = recipient." },
    { q: "Fulles amb nervis paral·lels, arrel fasciculada i flors amb peces de tres en tres. És...", o: ['Una monocotiledònia', 'Una dicotiledònia', 'Una gimnosperma'], a: 'Una monocotiledònia', e: "Com el blat, l'arròs o les palmeres." },
  ] },
];
R.quiz = [
  { q: "Què tenen en comú les molses i les falgueres?", o: ['Es reprodueixen per espores i no fan flors ni llavors', 'Tenen fruits', 'Són arbres'], a: 0, e: "Són plantes sense llavors." },
  { q: "Un arbre té fulles en forma d'agulla, fa pinyes i és verd tot l'any. És...", o: ['Una gimnosperma', 'Una angiosperma', 'Una falguera'], a: 0, e: "Com el pi o l'avet." },
  { q: "En una roca humida i ombrívola hi ha una planta petita que forma una catifa tova. Què és?", o: ['Una molsa', 'Un fong', 'Una falguera'], a: 0, e: "Les molses fan catifes en llocs humits." },
];
R.obs = { title: 'El jardí', intro: 'Toca cada planta.', list: ['molsa', 'falguera', 'pi', 'presseguer'] };
R.start();
