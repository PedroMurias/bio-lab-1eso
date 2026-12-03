import { room, V, THREE, canvasTex } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { retry, stars } from '../../lib/games.js';

const INFO = {
  telescopi: { n: 'Telescopi', d: "Fa que els astres llunyans es vegin més grans i brillants. <b>Tele</b> = lluny, <b>scopi</b> = mirar. Galileu el va apuntar al cel el 1609 i va descobrir les llunes de Júpiter.", col: '#8ab0d0' },
  vas: { n: 'Vas de precipitats', d: "Per <b>escalfar, barrejar i mesurar volums</b> de manera aproximada.", col: '#bfe8ff' },
  erlen: { n: 'Matràs Erlenmeyer', d: "Forma de con amb el <b>coll estret</b>: es pot remenar sense que el líquid vessi.", col: '#bfe8ff' },
  proveta: { n: 'Proveta', d: "Tub alt i graduat per <b>mesurar volums</b> amb precisió.", col: '#bfe8ff' },
  pipeta: { n: 'Pipeta', d: "Tub prim que s'omple xuclant (amb una pera, mai amb la boca) per mesurar <b>volums petits amb precisió</b>.", col: '#bfe8ff' },
  lupa: { n: 'Lupa', d: "Una lent que augmenta uns 5-10 vegades.", col: '#d8c8a0' },
  termometre: { n: 'Termòmetre', d: "Mesura la <b>temperatura</b>.", col: '#ff6b6b' },
  llanterna: { n: 'Llanterna', d: "La Lucía i el Pau volen saber si <b>l'angle</b> amb què arriba la llum fa que una superfície s'escalfi més o menys.", col: '#ffc65c' },
  cartolina: { n: 'Cartolina negra', d: "A sota hi ha el <b>termòmetre</b>: mesura com s'escalfa.", col: '#444' },
};
const R = room({
  unit: 't1', sala: 'sala5', unitName: "La Terra a l'Univers", title: 'Investiga com un científic',
  how: ['El material del laboratori i el mètode científic.', 'Fes un experiment amb una llanterna.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: tot el material.'],
  bg: 0x0c1418, info: INFO, view: { t: V(0, .5, 0), r: 4.2, dir: V(0, .55, 1) },
});
const { W, scene, mesh, M, tween } = R;
scene.fog = new THREE.Fog(0x0c1418, 14, 30);
// taula
const wood = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#2e3a3c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .03})`; g.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 80, 1); } });
const top = mesh(null, new THREE.BoxGeometry(7.5, .12, 3.4), { map: wood, roughness: .5, clearcoat: .4 }); top.position.y = -.06;
const glass = () => new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transmission: 1, thickness: .05, roughness: .04, ior: 1.5, transparent: true, side: THREE.DoubleSide });
const liquid = col => new THREE.MeshPhysicalMaterial({ color: col, transmission: .6, roughness: .1, transparent: true, opacity: .85 });
const add = (k, g, x, z) => { g.position.set(x, 0, z); W.add(g); R.part(k, g); return g; };
// vas de precipitats
add('vas', (() => { const g = new THREE.Group(); const p = [V(0, 0, 0), V(.3, 0, 0), V(.3, .55, 0), V(.32, .58, 0)].map(v => new THREE.Vector2(v.x, v.y)); const m = new THREE.Mesh(new THREE.LatheGeometry(p, 48), glass()); g.add(m); const l = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .3, 40), liquid(0x5ab8ff)); l.position.y = .16; g.add(l); g.userData.dy = .8; return g; })(), -2.8, .3);
add('erlen', (() => { const g = new THREE.Group(); const p = [[0, 0], [.32, 0], [.33, .03], [.1, .5], [.09, .75], [.1, .76]].map(([x, y]) => new THREE.Vector2(x, y)); g.add(new THREE.Mesh(new THREE.LatheGeometry(p, 48), glass())); const l = new THREE.Mesh(new THREE.CylinderGeometry(.22, .31, .2, 40), liquid(0xff8a5a)); l.position.y = .11; g.add(l); g.userData.dy = 1; return g; })(), -1.9, -.4);
add('proveta', (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, .04, 6), glass()); b.position.y = .02; g.add(b); const t = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 1.1, 32, 1, true), glass()); t.position.y = .6; g.add(t); const l = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .6, 24), liquid(0x6ad08a)); l.position.y = .35; g.add(l); for (let i = 0; i < 10; i++) { const tick = new THREE.Mesh(new THREE.BoxGeometry(.04, .006, .006), new THREE.MeshBasicMaterial({ color: 0xffffff })); tick.position.set(.06, .15 + i * .09, .05); g.add(tick); } g.userData.dy = 1.3; return g; })(), -1.1, .4);
add('pipeta', (() => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(.02, .012, 1.1, 12), glass()); t.rotation.z = Math.PI / 2 - .08; t.position.y = .06; g.add(t); const pear = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12).scale(1.4, 1, 1), M(null, { color: 0xd04040, roughness: .6 })); pear.position.set(.62, .1, 0); g.add(pear); g.userData.dy = .3; return g; })(), -2.3, 1.1);
add('lupa', (() => { const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(.18, .025, 12, 40), M(null, { color: 0x222222, roughness: .3 })); r.rotation.x = Math.PI / 2; r.position.y = .03; g.add(r); const lens = new THREE.Mesh(new THREE.SphereGeometry(.18, 32, 8).scale(1, .12, 1), glass()); lens.position.y = .03; g.add(lens); const h = new THREE.Mesh(new THREE.CylinderGeometry(.03, .035, .4, 12), M(null, { color: 0x8a5a2a, roughness: .5, bumpMap: grain })); h.rotation.z = Math.PI / 2; h.position.set(.38, .03, 0); g.add(h); g.userData.dy = .3; return g; })(), -.5, 1.1);
// telescopi
add('telescopi', (() => { const g = new THREE.Group(); const legM = M(null, { color: 0x2a2a2e, metalness: .6, roughness: .35 }); for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.02, .025, 1.3, 8), legM); const a = i * 2.09; l.position.set(Math.cos(a) * .22, .6, Math.sin(a) * .22); l.rotation.set(Math.sin(a) * .3, 0, -Math.cos(a) * .3); g.add(l); }
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, 1.2, 32), M(null, { color: 0xeef2f6, roughness: .25, clearcoat: .8 })); tube.rotation.z = Math.PI / 2 - .6; tube.position.set(.1, 1.35, 0); g.add(tube); const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .02, 10, 32), legM); ring.position.copy(tube.position).add(V(.47, .34, 0)); ring.rotation.y = Math.PI / 2; ring.rotation.x = .6; g.add(ring); const eye = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .15, 12), legM); eye.position.set(-.38, 1.0, 0); eye.rotation.z = .5; g.add(eye); g.userData.dy = 1.8; return g; })(), -3.3, -1.1);
// experiment: cartolina + termòmetre + llanterna
const EX = new THREE.Group(); EX.position.set(1.9, 0, 0); W.add(EX);
const card = new THREE.Mesh(new THREE.BoxGeometry(1.3, .02, 1.0), M(null, { color: 0x151515, roughness: .9 })); card.position.y = .05; card.receiveShadow = true; EX.add(card); R.part('cartolina', card); card.userData.dy = .2;
const therm = new THREE.Group(); therm.position.set(.95, .05, .35); EX.add(therm);
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .9, 12), glass()); rod.rotation.z = Math.PI / 2; rod.position.x = -.3; therm.add(rod); const bulb = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 8), M(null, { color: 0xd02020 })); bulb.position.x = -.75; therm.add(bulb); }
const merc = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, 1, 8), new THREE.MeshBasicMaterial({ color: 0xe02020 })); merc.rotation.z = Math.PI / 2; therm.add(merc);
R.part('termometre', therm); therm.userData.dy = .25;
const tCv = document.createElement('canvas'); tCv.width = 256; tCv.height = 96; const tTex = new THREE.CanvasTexture(tCv);
const disp = new THREE.Mesh(new THREE.PlaneGeometry(.5, .19), new THREE.MeshBasicMaterial({ map: tTex })); disp.position.set(.95, .32, .6); EX.add(disp);
// llanterna sobre un braç que gira
const arm = new THREE.Group(); arm.position.set(0, .06, 0); EX.add(arm);
const lamp = new THREE.Group(); lamp.position.set(0, 0, 0); arm.add(lamp);
const body = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, .5, 24), M(null, { color: 0xf0b030, roughness: .35, clearcoat: .6 })); body.position.y = 1.45; lamp.add(body);
const lensL = new THREE.Mesh(new THREE.CircleGeometry(.11, 24), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); lensL.rotation.x = Math.PI / 2; lensL.position.y = 1.199; lamp.add(lensL);
const spot = new THREE.SpotLight(0xfff2c8, 40, 4, .28, .4, 1); spot.position.y = 1.2; spot.castShadow = true; lamp.add(spot); const sT = new THREE.Object3D(); sT.position.y = 0; lamp.add(sT); spot.target = sT;
const beam = new THREE.Mesh(new THREE.ConeGeometry(.34, 1.15, 32, 1, true).translate(0, -.575, 0), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); beam.position.y = 1.2; lamp.add(beam);
R.part('llanterna', lamp); lamp.userData.anchor = body; body.userData.dy = .3;
let angle = 90, temp = 22;
function setAngle(a) { angle = a; arm.rotation.z = (90 - a) * Math.PI / 180; }
function drawT() { const g = tCv.getContext('2d'); g.fillStyle = '#062018'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#5effb0'; g.font = 'bold 60px monospace'; g.textAlign = 'center'; g.fillText(`${temp.toFixed(1)}°C`, 128, 70); tTex.needsUpdate = true; merc.scale.y = .2 + (temp - 20) / 14; merc.position.x = -.75 + merc.scale.y / 2; }
setAngle(90); drawT();
let heat = false;
R.on((dt) => { const target = heat ? 22 + 9 * Math.sin(angle * Math.PI / 180) : 22; temp += (target - temp) * Math.min(1, dt * 1.5); drawT(); });
R.onReset(() => { heat = false; setAngle(90); temp = 22; });

const CAM_EX = { t: V(1.9, .6, 0), r: 2.2, dir: V(-.1, .55, 1) };
R.mira = [
  { t: "El laboratori de ciències.", d: "Els científics observen, es fan preguntes i les comproven amb <b>experiments</b>. Per això necessiten instruments.", btn: 'Comencem' },
  { tap: 'telescopi', r: 2.2, t: "Toca el telescopi.", ok: `<b>Telescopi.</b> ${INFO.telescopi.d}` },
  { tap: ['vas', 'erlen', 'proveta'], r: 1.6, t: "Toca els tres recipients de vidre.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: ['pipeta', 'lupa'], r: 1.4, t: "Toca la pipeta i la lupa.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { tap: 'llanterna', cam: CAM_EX, zoom: false, t: "Ara, un experiment. Toca la llanterna.", ok: `<b>L'experiment.</b> ${INFO.llanterna.d}` },
  { tap: 'termometre', cam: CAM_EX, zoom: false, t: "Què mesuraran? Toca el termòmetre.", ok: `<b>Termòmetre.</b> Mesura la temperatura de la cartolina. Ara fa ${temp.toFixed(0)} °C.` },
  { t: "Observació → pregunta → <b>hipòtesi</b> → experiment → conclusió.", d: "Una <b>hipòtesi</b> és una possible explicació que es pot comprovar amb experiments.", btn: 'Anem als reptes →' },
];
/* ── DISSENYA L'EXPERIMENT ── */
const DX = 11;
const dTop = mesh(null, new THREE.BoxGeometry(4.6, .12, 2.6), { map: wood, roughness: .5, clearcoat: .4 }); dTop.position.set(DX, -.06, 0);
const DVAR = { angle: [['90', 'Raigs drets (90°)'], ['30', 'Raigs inclinats (30°)']], color: [['negre', 'Cartolina negra'], ['blanc', 'Cartolina blanca']], dist: [['a prop', 'Llanterna a prop'], ['lluny', 'Llanterna lluny']] };
const DVN = { angle: 'Angle', color: 'Color', dist: 'Distància' };
const ST2 = ['A', 'B'].map((L, i) => { const g = new THREE.Group(); g.position.set(DX + (i ? 1.1 : -1.1), 0, 0); W.add(g);
  const cd = new THREE.Mesh(new THREE.BoxGeometry(1.1, .02, .9), M(null, { color: 0x151515, roughness: .9 })); cd.position.y = .05; cd.receiveShadow = true; g.add(cd);
  const armG = new THREE.Group(); armG.position.y = .06; g.add(armG); const lp = new THREE.Group(); armG.add(lp);
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, .4, 20), M(null, { color: 0xf0b030, roughness: .35, clearcoat: .6 })); lp.add(bd);
  const sp = new THREE.SpotLight(0xfff2c8, 0, 4, .3, .4, 1); lp.add(sp); const tg = new THREE.Object3D(); armG.add(tg); sp.target = tg;
  const bm = new THREE.Mesh(new THREE.ConeGeometry(.3, 1, 24, 1, true).translate(0, -.5, 0), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); lp.add(bm);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, g2 => { g2.fillStyle = '#fff'; g2.fillRect(0, 0, 64, 64); g2.fillStyle = '#123'; g2.font = 'bold 48px sans-serif'; g2.textAlign = 'center'; g2.fillText(L, 32, 50); }) })); lab.rotation.x = -Math.PI / 2; lab.position.set(0, .07, .62); g.add(lab);
  return { L, g, cd, armG, lp, sp, bm, cfg: { angle: '90', color: 'negre', dist: 'a prop' }, T: 22 }; });
function dShow(S) { const a = +S.cfg.angle, h = S.cfg.dist === 'a prop' ? .9 : 1.7; S.armG.rotation.z = (90 - a) * Math.PI / 180; S.lp.position.y = h; S.bm.scale.set(1, h, 1); S.bm.position.y = 0; S.cd.material.color.set(S.cfg.color === 'negre' ? 0x151515 : 0xf2f2ee); }
const dTemp = c => 22 + 12 * Math.sin(+c.angle * Math.PI / 180) * (c.color === 'negre' ? 1 : .4) * (c.dist === 'a prop' ? 1 : .45);
const DMIS = [
  { v: 'angle', t: "Hipòtesi 1 · «Com més <b>drets</b> arriben els raigs de llum, <b>més escalfen</b>.» Dissenya un experiment just per comprovar-la.", res: "Els raigs drets concentren la llum en menys superfície i escalfen més. Per això fa més calor a l'<b>estiu</b>, quan el Sol és més alt." },
  { v: 'color', t: "Hipòtesi 2 · «Les superfícies <b>fosques</b> s'escalfen més que les <b>clares</b>.» Comprova-ho.", res: "Les superfícies fosques <b>absorbeixen</b> més llum; les clares la <b>reflecteixen</b>. Per això el gel i la neu ajuden a mantenir la Terra freda." },
  { v: 'dist', t: "Hipòtesi 3 · «Si la llanterna és <b>més lluny</b>, escalfa <b>menys</b>.» Comprova-ho.", res: "Com més lluny, menys llum arriba a cada tros de cartolina. (Però compte: les estacions <b>no</b> es deuen a la distància al Sol!)" },
];
const DS2 = { sel: 0, tries: 0, ran: false };
function dReset() { DS2.sel = 0; DS2.ran = false; ST2.forEach(S => { S.cfg = { angle: '90', color: 'negre', dist: 'a prop' }; S.sp.intensity = 0; S.bm.material.opacity = 0; dShow(S); }); R.untag(true); }
function dFair(M) { const [a, b] = ST2.map(S => S.cfg); return a[M.v] !== b[M.v] && Object.keys(DVAR).every(k => k === M.v || a[k] === b[k]); }
function expStep2(mi) { const M = DMIS[mi]; const step = { t: M.t, cam: { t: V(DX, -.6, .3), r: 3.4, dir: V(0, .6, 1) },
  enter: () => { dReset(); DS2.tries = 0; }, leave: () => dReset(),
  custom: (R, St) => { dReset(); DS2.tries = 0; const chips = document.getElementById('chips');
    const draw = () => { const S = ST2[DS2.sel]; chips.innerHTML = DS2.ran ? '<button class="ch" id="dre">↻ Canvia el muntatge</button>' : ST2.map((x, i) => `<button class="ch sm" data-st="${i}" style="${i === DS2.sel ? 'background:var(--te);color:#04100e' : ''}">Muntatge ${x.L}</button>`).join('') + '<div style="width:100%;height:2px"></div>' + Object.keys(DVAR).map(v => DVAR[v].map(([k, n]) => `<button class="ch sm ${S.cfg[v] === k ? 'pick' : ''}" data-v="${v}" data-k="${k}">${n}</button>`).join('')).join('<span style="width:6px"></span>') + '<div style="width:100%;height:2px"></div><button class="ch" id="drun" style="border-color:var(--am)">💡 Encén 5 minuts</button>';
      chips.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { DS2.sel = +b.dataset.st; draw(); });
      chips.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { S.cfg[b.dataset.v] = b.dataset.k; dShow(S); draw(); });
      const r = document.getElementById('drun'); if (r) r.onclick = run; const re = document.getElementById('dre'); if (re) re.onclick = () => { DS2.ran = false; ST2.forEach(S => { S.sp.intensity = 0; S.bm.material.opacity = 0; }); R.untag(true); draw(); R.say(M.t); }; };
    const run = async () => { DS2.ran = true; DS2.tries++; draw(); ST2.forEach(S => { S.sp.intensity = 30; S.bm.material.opacity = .08; }); const T = ST2.map(S => R.tag('22 °C', '#ffc65c', S.cd, .35));
      await tween(2000, k => ST2.forEach((S, i) => T[i].e.innerHTML = `${S.L}: ${(22 + (dTemp(S.cfg) - 22) * k).toFixed(1)} °C`));
      const sum = ST2.map(S => `${S.L}: ${dTemp(S.cfg).toFixed(1)} °C`).join(' · ');
      if (dFair(M)) { const st = DS2.tries === 1 ? 3 : DS2.tries === 2 ? 2 : 1; retry(R, step); St.finish(`${stars(st)} · ${sum}<br><b style="color:var(--gr)">Experiment just!</b> Només has canviat <b>${DVN[M.v].toLowerCase()}</b> (la <b>variable</b>); la resta era igual. ${M.res}`, mi < 2 ? 'Hipòtesi següent →' : 'Següent →'); }
      else { const diff = Object.keys(DVAR).filter(k => ST2[0].cfg[k] !== ST2[1].cfg[k]); R.say(`${sum}<br><b style="color:var(--rd)">Així no ho pots saber.</b> ${diff.length === 0 ? 'Els dos muntatges són iguals: no has canviat res!' : diff.includes(M.v) ? `Has canviat ${diff.length} coses alhora (${diff.map(k => DVN[k].toLowerCase()).join(', ')}): no saps quina ha causat la diferència.` : `Has canviat ${diff.map(k => DVN[k].toLowerCase()).join(', ')}, però la hipòtesi parla de <b>${DVN[M.v].toLowerCase()}</b>.`}`); } };
    R.say("Prepara els dos muntatges (A i B). En un experiment just només es canvia <b>una cosa</b>."); draw(); } };
  return step; }
R.fes = [ expStep2(0), expStep2(1), expStep2(2),
  { t: "Ordena els passos del mètode científic.", order: { items: ['Observar un fenomen', 'Fer-se una pregunta', 'Proposar una hipòtesi', 'Fer un experiment', 'Treure conclusions'] } },
  { t: "Últim repte: astronomia o astrologia?", choice: [
    { q: "«Mart té dues llunes: Fobos i Deimos.»", o: ['Astronomia', 'Astrologia'], a: 'Astronomia', shuffle: false, e: "Es pot comprovar amb un telescopi." },
    { q: "«Els nascuts sota el signe d'Àries són valents.»", o: ['Astronomia', 'Astrologia'], a: 'Astrologia', shuffle: false, e: "No es pot comprovar amb experiments: no té base científica." },
    { q: "«La pròxima lluna plena serà d'aquí a 29,5 dies.»", o: ['Astronomia', 'Astrologia'], a: 'Astronomia', shuffle: false, e: "Es pot predir i comprovar." },
  ] },
];
R.quiz = [
  { q: "Què és una hipòtesi?", o: ['Una possible explicació que es pot comprovar amb experiments', 'Una conclusió segura', 'Una pregunta qualsevol'], a: 0, e: "Si l'experiment no la confirma, cal canviar-la." },
  { q: "Què vol dir l'element -scopi de telescopi i microscopi?", o: ['Mirar, observar', 'Lluny', 'Petit'], a: 0, e: "Tele = lluny; micro = petit; scopi = mirar." },
  { q: "Quina diferència hi ha entre l'astronomia i l'astrologia?", o: ["L'astronomia és una ciència; l'astrologia no té base científica", 'Són el mateix', "L'astrologia fa servir telescopis i l'astronomia no"], a: 0, e: "L'astronomia es basa en observacions comprovables." },
];
R.obs = { title: 'El laboratori', intro: 'Toca un instrument.', list: ['telescopi', 'vas', 'erlen', 'proveta', 'pipeta', 'lupa', 'termometre', 'llanterna'], enter: () => { heat = true; } };
R.start();
