import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { grain, organic } from '../../lib/bio3d.js';
import { moss, fern, pine, pineCone, bloomTree, pm, tube } from '../../lib/plants.js';
import { rock } from '../../lib/geo.js';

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
R.fes = [
  { t: "Repte 1: clau dicotòmica. Respon per a cada planta.", choice: [
    { enter: () => R.focus('falguera', 2.2), q: "Falguera · 1. Té vasos conductors?", o: ['Sí', 'No'], shuffle: false, a: 'Sí', e: "Té arrels, tija i fulles amb vasos. Passa a la 2." },
    { enter: () => R.focus('falguera', 2.2), q: "Falguera · 2. Fa llavors?", o: ['Sí', 'No'], shuffle: false, a: 'No', e: "No: espores. → <b>Falguera</b> (pteridòfit)." },
    { enter: () => R.focus('pi', 3), q: "Pi · 2. Fa llavors? 3. Les llavors són dins d'un fruit?", o: ['Sí fa llavors, però no dins d\'un fruit', 'Sí, dins d\'un fruit', 'No fa llavors'], a: 'Sí fa llavors, però no dins d\'un fruit', e: "Llavors nues a la pinya → <b>Gimnosperma</b>." },
    { enter: () => R.focus('molsa', 1.6), q: "Molsa · 1. Té vasos conductors?", o: ['Sí', 'No'], shuffle: false, a: 'No', e: "→ <b>Molsa</b> (briòfit)." },
  ] },
  { t: "Repte 2: arrossega cada mostra al grup de la planta d'on ve.", cam: { t: V(0, .2, 3.1), r: 3.6, dir: V(0, .9, 1), pz: 1.6 }, enter: () => { SG.visible = true; }, leave: () => { SG.visible = false; },
    sort: { y: .1, items: [{ k: 'sMolsa', ans: 'bri', why: 'Les molses no tenen vasos.' }, { k: 'sFalg', ans: 'pte', why: 'La falguera fa espores al revers de les fulles.' }, { k: 'sPinya', ans: 'gim', why: 'La pinya és de les gimnospermes: llavors nues.' }, { k: 'sPoma', ans: 'ang', why: 'La poma és un fruit: angiosperma.' }, { k: 'sBlat', ans: 'ang', why: "El blat fa flors (petites) i el gra és un fruit: angiosperma." }], bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - .5) * .5, .1, 0)) } },
  { t: "Repte 3: pensa-hi.", choice: [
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
