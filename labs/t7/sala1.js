import { room, V, THREE, canvasTex, tray } from '../../lib/room.js';
import { grain } from '../../lib/bio3d.js';
import { sponge, jellyfish, starfish, butterfly, earthworm, snail } from '../../lib/animals.js';

const INFO = {
  esponja: { n: 'Esponja', g: 'Porífers', d: "L'animal més senzill: un sac ple de porus per on entra l'aigua amb l'aliment. Viu <b>fixada</b> a les roques (sèssil) i no té simetria.", col: '#e0a040', r: 1.6 },
  medusa: { n: 'Medusa', g: 'Cnidaris', d: "Té <b>simetria radial</b>: com un pastís, la pots tallar per molts plans. Els tentacles tenen <b>cnidòcits</b>, cèl·lules urticants que piquen.", col: '#c8a8ff', r: 1.8 },
  estrella: { n: 'Estrella de mar', g: 'Equinoderms', d: "Simetria radial de <b>cinc parts</b>. Camina amb centenars de peus petits (peus ambulacrals).", col: '#e0703a', r: 1.4 },
  papallona: { n: 'Papallona', g: 'Artròpodes', d: "<b>Simetria bilateral</b>: només un pla la divideix en dues meitats iguals, dreta i esquerra.", col: '#f08a20', r: 1.4 },
  cuc: { n: 'Cuc de terra', g: 'Anèl·lids', d: "Cos dividit en <b>anells</b>. També té simetria bilateral: cap, cua, costat dret i esquerre.", col: '#c87870', r: 1.4 },
  sMed: { n: 'Medusa', col: '#c8a8ff' }, sEst: { n: 'Estrella', col: '#e0703a' }, sPap: { n: 'Papallona', col: '#f08a20' }, sCuc: { n: 'Cuc', col: '#c87870' }, sEsp: { n: 'Esponja', col: '#e0a040' }, sCar: { n: 'Cargol', col: '#b8a080' },
};
const R = room({
  unit: 't7', sala: 'sala1', unitName: 'Els animals invertebrats', title: 'Què és un animal?',
  how: ['Esponges, meduses, estrelles i cucs: com són els animals.', 'Busca la simetria amb un mirall i classifica.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: el fons de la bassa.'],
  bg: 0x08141a, info: INFO, view: { t: V(0, .5, 0), r: 3.4, dir: V(0, .55, 1) },
});
const { W, scene, mesh, tween } = R;
scene.fog = new THREE.Fog(0x08141a, 12, 26);
const sand = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c8b088'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8000; i++) { g.fillStyle = `rgba(${120 + Math.random() * 80},${100 + Math.random() * 60},${60 + Math.random() * 40},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const floor = mesh(null, new THREE.CylinderGeometry(3.4, 3.6, .2, 72), { map: sand, roughness: 1, bumpMap: sand, bumpScale: 2 }); floor.position.y = -.1;
const add = (k, ob, x, z, y = 0) => { ob.position.set(x, y, z); W.add(ob); R.part(k, ob); return ob; };
const SP = add('esponja', sponge(), -2.0, -.8);
const JF = add('medusa', jellyfish(), -.6, -1.0, .4);
const SF = add('estrella', starfish({ s: 1.2 }), 1.0, -.6);
const BF = add('papallona', butterfly({ s: 1.8 }), .4, .7, .1);
const EW = add('cuc', earthworm({ L: 1.2 }), -1.4, .8); EW.rotation.y = .4;
// mirall (pla de simetria) sobre la papallona
const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .8), new THREE.MeshPhysicalMaterial({ color: 0x9ad8ff, transparent: true, opacity: .28, roughness: .05, metalness: .3, side: THREE.DoubleSide, depthWrite: false })); mirror.position.set(.4, .45, .7); mirror.visible = false; W.add(mirror);
const edge = new THREE.LineSegments(new THREE.EdgesGeometry(mirror.geometry), new THREE.LineBasicMaterial({ color: 0x9ad8ff })); mirror.add(edge);
let mAng = 60;
function setMirror(a) { mAng = a; mirror.rotation.y = a * Math.PI / 180; }
R.on((dt, t) => { JF.position.y = .4 + Math.sin(t * 1.2) * .1; JF.userData.tent.forEach((tn, i) => tn.rotation.y = Math.sin(t + i) * .05); BF.userData.wings.forEach(w => w.rotation.x = w.userData.s * Math.sin(t * 3) * .25); });
// classificar per simetria
const SG = new THREE.Group(); SG.visible = false; W.add(SG); const SM = {};
const sAdd = (k, ob, i, sc) => { ob.scale.multiplyScalar(sc); ob.position.set(-2.2 + i * .9, 0, 2.0); ob.userData.home = ob.position.clone(); ob.userData.grab = .45; ob.userData.dy = .5; SG.add(ob); R.part(k, ob); SM[k] = ob; };
sAdd('sMed', jellyfish(), 0, .5); sAdd('sEst', starfish(), 1, .8); sAdd('sPap', butterfly(), 2, 1.2); sAdd('sCuc', earthworm({ L: .6 }), 3, 1); sAdd('sEsp', sponge(), 4, .55); sAdd('sCar', snail(), 5, 1);
const BINS = {}; [['rad', -1.9, 'RADIAL', '#c8a8ff'], ['bil', 0, 'BILATERAL', '#f0b020'], ['cap', 1.9, 'SENSE SIMETRIA', '#8a9aa0']].forEach(([k, x, l, c]) => { const g = tray(R, x, 3.3, new THREE.Color(c).getHex(), { w: 1.7, d: 1.0 }); SG.add(g); BINS[k] = { obj: g, label: l, col: c, r: .9 }; });
R.onReset(() => { mirror.visible = false; SG.visible = false; for (const k in SM) { SM[k].position.copy(SM[k].userData.home); SM[k].userData.placed = false; } for (const b in BINS) BINS[b].n = 0; });

R.mira = [
  { t: "El fons d'una bassa de mar. Tots aquests éssers són <b>animals</b>.", d: "Els animals són <b>pluricel·lulars</b>, <b>eucariotes</b> i <b>heteròtrofs</b>: s'alimenten d'altres éssers vius. El 95 % són <b>invertebrats</b>: no tenen ossos.", btn: 'Comencem' },
  { tap: 'esponja', t: "Sembla una planta, però no ho és. Toca l'esponja.", ok: `<b>Esponja.</b> ${INFO.esponja.d}` },
  { tap: 'medusa', t: "Toca la medusa.", ok: `<b>Medusa.</b> ${INFO.medusa.d}` },
  { tap: 'estrella', t: "Toca l'estrella de mar.", ok: `<b>Estrella de mar.</b> ${INFO.estrella.d}` },
  { tap: ['papallona', 'cuc'], t: "Toca la papallona i el cuc.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "Simetria <b>radial</b> (medusa, estrella) o <b>bilateral</b> (papallona, cuc, nosaltres). Les esponges no en tenen.", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: gira el mirall fins que divideixi la papallona en dues meitats iguals.", cam: { t: V(.4, .3, .7), r: 1.8, dir: V(0, 1.2, 1) }, enter: () => { mirror.visible = true; setMirror(60); }, leave: () => { mirror.visible = false; },
    slider: { min: -90, max: 90, step: 1, val: 60, fmt: v => `${v}°`, on: (R, v) => setMirror(v), goal: v => Math.abs(v) <= 4, ok: "<b>✓ Simetria bilateral!</b> Només hi ha un pla que la divideix en dues meitats iguals: el que va del cap a la cua." } },
  { t: "Repte 2: arrossega cada animal segons la seva simetria.", cam: { t: V(0, .2, 2.6), r: 3.2, dir: V(0, .9, 1), pz: 1.6 }, enter: () => { SG.visible = true; }, leave: () => { SG.visible = false; },
    sort: { y: 0, items: [{ k: 'sMed', ans: 'rad', why: 'La medusa és com un paraigua: simetria radial.' }, { k: 'sEst', ans: 'rad', why: "L'estrella té cinc braços al voltant d'un centre." }, { k: 'sPap', ans: 'bil', why: 'La papallona té costat dret i esquerre iguals.' }, { k: 'sCuc', ans: 'bil', why: 'El cuc té cap i cua: bilateral.' }, { k: 'sCar', ans: 'bil', why: 'El cargol té cap, cua i costats: bilateral (encara que la closca es cargoli).' }, { k: 'sEsp', ans: 'cap', why: "L'esponja creix sense forma fixa." }], bins: BINS, place: (b, n) => R.wpos(b.obj).add(V((n - .5) * .7, .02, 0)) } },
  { t: "Repte 3: pensa-hi.", choice: [
    { q: "Quina característica tenen TOTS els animals?", o: ["Són heteròtrofs: s'alimenten d'altres éssers vius", 'Tenen esquelet', 'Es desplacen'], a: "Són heteròtrofs: s'alimenten d'altres éssers vius", e: "Les esponges no es desplacen i molts no tenen esquelet." },
    { q: "Què vol dir que un animal és «sèssil»?", o: ['Que viu fixat i no es desplaça', 'Que no menja', 'Que viu sol'], a: 'Que viu fixat i no es desplaça', e: "Com les esponges, els coralls o els musclos." },
    { q: "Un petit crustaci frega els tentacles d'una anemone de mar. Què passa?", o: ['Els cnidòcits disparen verí i el paralitzen', "L'anemone s'amaga", 'No passa res'], a: 'Els cnidòcits disparen verí i el paralitzen', e: "Les anemones són cnidaris, com les meduses." },
  ] },
];
R.quiz = [
  { q: "Aproximadament, quin percentatge de les espècies animals són invertebrats?", o: ['Un 95 %', 'Un 50 %', 'Un 10 %'], a: 0, e: "Gairebé tots!" },
  { q: "Una papallona té la meitat dreta i la meitat esquerra iguals. Quin tipus de simetria té?", o: ['Bilateral', 'Radial', 'Cap'], a: 0, e: "Un sol pla de simetria." },
  { q: "Quin d'aquests animals té simetria radial?", o: ['La medusa', 'El cuc de terra', 'La formiga'], a: 0, e: "Com un paraigua." },
];
R.obs = { title: 'La bassa', intro: 'Toca un animal.', list: ['esponja', 'medusa', 'estrella', 'papallona', 'cuc'] };
R.start();
