import { room, V, THREE } from '../../lib/room.js';
import { planet, sun, moon, starfield, orbit } from '../../lib/space.js';

const INFO = {
  lluna: { n: 'La Lluna', g: 'Satèl·lit de la Terra', d: "No té llum pròpia: <b>reflecteix la llum del Sol</b>. Fa una volta a la Terra cada 29,5 dies.", col: '#cccccc', r: 1.4 },
  terra: { n: 'La Terra', d: "Des d'aquí veiem la Lluna. Sempre en tenim la meitat il·luminada pel Sol, però no sempre la veiem tota.", col: '#4a8ad0', r: 2.4 },
  sol: { n: 'El Sol', d: "Il·lumina sempre la meitat de la Lluna que el mira.", col: '#ffc040', r: 3 },
};
const R = room({
  unit: 't1', sala: 'sala3', unitName: "La Terra a l'Univers", title: 'La Lluna',
  how: ['Fases de la Lluna i eclipsis, vistos des de fora i des de la Terra.', 'Busca la lluna plena, el quart creixent i un eclipsi.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: mou la Lluna al llarg del mes.'],
  bg: 0x01040a, info: INFO, scene: { ao: false, bloom: .35 }, maxPolar: 1.5,
  view: { t: V(0, 0, 0), r: 3.4, dir: V(-.25, 1.1, 1), pz: 1.5 },
});
const { W, scene, renderer, tween } = R;
scene.environment = null; R.hemi.intensity = .02; R.key.intensity = 0; R.rim.intensity = 0; scene.add(new THREE.AmbientLight(0x30384a, .2));
scene.add(starfield());
const S = sun(1.2); S.position.set(16, 0, 0); S.userData.light.visible = false; W.add(S); R.part('sol', S); S.userData.follow = false;
const dl = new THREE.DirectionalLight(0xfff4e0, 3.4); dl.position.set(16, 0, 0); dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048); Object.assign(dl.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 40 }); dl.shadow.camera.updateProjectionMatrix(); W.add(dl);
const E = planet('terra', { r: .55, seg: 96 }); E.userData.body.castShadow = true; W.add(E); R.part('terra', E);
const ORB = 2.6, oline = orbit(ORB, 0x8aa8c0, .35); W.add(oline);
const L = moon(.16); L.userData.body.receiveShadow = false; L.userData.body.castShadow = true; W.add(L); R.part('lluna', L); L.userData.follow = true;
// marques de fases a l'òrbita
const PH = [[0, 'Nova'], [7.4, 'Quart creixent'], [14.8, 'Plena'], [22.1, 'Quart minvant']];
let incl = 0, day = 0;
function eclShadow(on) { L.userData.body.receiveShadow = on; L.userData.body.material.emissive = new THREE.Color(on ? 0x3a1206 : 0); L.userData.body.material.needsUpdate = true; }
function setDay(d) { day = ((d % 29.5) + 29.5) % 29.5; const a = Math.PI * 2 * day / 29.5; // dia 0: Lluna entre la Terra i el Sol (+x)
  L.position.set(Math.cos(a) * ORB, Math.sin(a + Math.PI / 2) * incl * ORB, -Math.sin(a) * ORB); L.rotation.y = a + Math.PI; }
setDay(3);
const phaseName = d => { const k = ((d % 29.5) + 29.5) % 29.5; if (k < 1.2 || k > 28.3) return 'Lluna nova'; if (k < 6.5) return 'Lluna creixent'; if (k < 8.4) return 'Quart creixent'; if (k < 13.8) return 'Gibosa creixent'; if (k < 15.8) return 'Lluna plena'; if (k < 21.1) return 'Gibosa minvant'; if (k < 23.1) return 'Quart minvant'; return 'Lluna minvant'; };

/* finestra: «des de la Terra» */
const cam2 = new THREE.PerspectiveCamera(8, 1, .1, 100);
const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:14px;top:64px;z-index:8;border:2px solid var(--te);border-radius:14px;pointer-events:none;display:none';
box.innerHTML = '<div style="position:absolute;left:0;right:0;bottom:-26px;text-align:center;font-weight:700;font-size:15px;color:var(--te)" id="phn"></div><div style="position:absolute;left:8px;top:6px;font-size:12px;color:var(--mu);letter-spacing:.08em">DES DE LA TERRA</div>';
document.body.appendChild(box);
let showBox = false, lookSun = false;
R.posts.push(() => {
  if (!showBox) { box.style.display = 'none'; return; }
  const s = Math.min(220, innerWidth * .32); box.style.display = 'block'; box.style.width = box.style.height = s + 'px';
  document.getElementById('phn').textContent = lookSun ? (Math.abs(L.position.z) < .3 && L.position.x > 0 && Math.abs(L.position.y) < .25 ? 'Eclipsi de Sol!' : 'El Sol') : phaseName(day);
  const x = 14, y = innerHeight - 64 - s;
  cam2.position.set(0, 0, 0).add(E.position).addScaledVector((lookSun ? S.position : L.position).clone().normalize(), .56); cam2.lookAt(lookSun ? S.position : L.position); cam2.fov = lookSun ? 9 : 8; cam2.aspect = 1; cam2.updateProjectionMatrix();
  const hidden = [oline]; hidden.forEach(o => o.visible = false); const bg = scene.background;
  renderer.setScissorTest(true); renderer.setScissor(x, y, s, s); renderer.setViewport(x, y, s, s); renderer.autoClear = true; renderer.render(scene, cam2); renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
  hidden.forEach(o => o.visible = true); scene.background = bg;
});

let auto = false;
R.on((dt, t) => { if (auto) setDay(day + dt * 4); E.userData.body.rotation.y += dt * .2; });
R.onReset(() => { auto = false; showBox = false; lookSun = false; incl = 0; eclShadow(false); setDay(3); });

const CAM_TOP = { t: V(0, 0, 0), r: 3.6, dir: V(-.15, 1.3, .6), pz: 1.6 };
R.mira = [
  { t: "La Terra i la Lluna, il·luminades pel Sol (a la dreta, molt lluny).", d: "Fixa't: la meitat que mira al Sol sempre està il·luminada.", btn: 'Comencem' },
  { tap: 'lluna', t: "Toca la Lluna.", ok: `<b>La Lluna.</b> ${INFO.lluna.d}` },
  { cam: CAM_TOP, t: "Ara mira-la també des de la Terra (finestra de dalt) i fes passar un mes.", enter: () => { showBox = true; }, custom: (R, S) => R.btn('▶ Passa un mes', async () => { setDay(0); auto = true; await R.wait(7400); auto = false; S.finish("Des de la Terra veiem cada dia una part diferent de la meitat il·luminada: són les <b>fases</b>. Nova → quart creixent → plena → quart minvant.", 'Següent'); }) },
  { cam: CAM_TOP, enter: () => { showBox = true; }, t: "Has vist que sempre és la mateixa cara (la de les taques fosques)?", d: "La Lluna tarda el mateix a girar sobre si mateixa que a fer la volta a la Terra: per això <b>sempre ens mostra la mateixa cara</b>.", btn: 'Següent' },
  { cam: CAM_TOP, enter: () => { showBox = true; setDay(14.8); eclShadow(true); }, leave: () => eclShadow(false), t: "Lluna plena: la Terra és entre el Sol i la Lluna. Si queden ben alineats, l'ombra de la Terra la tapa: <b>eclipsi de Lluna</b>.", d: "I amb lluna nova, si la Lluna tapa el Sol: <b>eclipsi de Sol</b>.", btn: 'Següent' },
  { t: "La Lluna també estira l'aigua dels oceans: provoca les <b>marees</b>.", d: "Dues vegades al dia el mar puja (plenamar) i baixa (baixamar).", btn: 'Anem als reptes →' },
];
R.fes = [
  { t: "Repte 1: mou la Lluna fins que des de la Terra es vegi <b>lluna plena</b>.", cam: CAM_TOP, enter: () => { showBox = true; setDay(3); }, slider: { min: 0, max: 29.5, step: .1, val: 3, fmt: v => `dia ${Math.round(v)}`, on: (R, v) => setDay(v), goal: v => Math.abs(v - 14.8) < .9, ok: "<b>✓ Lluna plena!</b> La Lluna és a l'altra banda de la Terra, i en veiem tota la cara il·luminada." } },
  { t: "Repte 2: ara busca el <b>quart creixent</b> (mitja lluna amb forma de D).", cam: CAM_TOP, enter: () => { showBox = true; setDay(14.8); }, slider: { min: 0, max: 29.5, step: .1, val: 14.8, fmt: v => `dia ${Math.round(v)}`, on: (R, v) => setDay(v), goal: v => Math.abs(v - 7.4) < .9, ok: "<b>✓ Quart creixent</b>, una setmana després de la lluna nova. La Lluna fa angle recte amb el Sol." } },
  { t: "Repte 3: fes un <b>eclipsi de Sol</b>. Mou la Lluna perquè tapi el Sol vist des de la Terra.", cam: CAM_TOP, enter: () => { showBox = true; lookSun = true; setDay(8); }, leave: () => { lookSun = false; }, slider: { min: 0, max: 29.5, step: .1, val: 8, fmt: v => `dia ${Math.round(v)}`, on: (R, v) => setDay(v), goal: v => v < .5 || v > 29, ok: "<b>✓ Eclipsi de Sol!</b> Passa amb <b>lluna nova</b>: la Lluna es posa just entre el Sol i la Terra." } },
  { t: "Repte 4: ordena les fases, començant per la lluna nova.", order: { items: ['Lluna nova', 'Quart creixent', 'Lluna plena', 'Quart minvant'], onStep: (R, i) => { showBox = true; setDay([0, 7.4, 14.8, 22.1][i]); } } },
  { t: "Repte 5: pensa-hi.", cam: CAM_TOP, enter: () => { showBox = true; }, choice: [
    { q: "La Laia diu: «Ahir hi va haver lluna plena; d'aquí a una setmana hi haurà lluna nova.» Té raó?", o: ['No: d\'aquí a una setmana hi haurà quart minvant', 'Sí, sempre és així', 'No: hi haurà quart creixent'], a: 'No: d\'aquí a una setmana hi haurà quart minvant', e: "Entre plena i nova passen unes dues setmanes; a mig camí hi ha el quart minvant." },
    { q: "Cada mes hi ha lluna plena. Per què no hi ha un eclipsi de Lluna cada mes?", o: ["L'òrbita de la Lluna està una mica inclinada i sol passar per sobre o per sota de l'ombra", 'Perquè la Lluna s\'amaga', 'Perquè el Sol no sempre il·lumina'], a: "L'òrbita de la Lluna està una mica inclinada i sol passar per sobre o per sota de l'ombra", e: "Mira com, inclinant l'òrbita, la Lluna esquiva l'ombra.", after: async () => { eclShadow(true); incl = .3; setDay(14.8); } },
  ] },
];
R.quiz = [
  { q: "Per què des de la Terra veiem sempre la mateixa cara de la Lluna?", o: ['Perquè tarda el mateix a girar sobre si mateixa que a fer la volta a la Terra', 'Perquè la Lluna no gira', 'Perquè l\'altra cara és fosca'], a: 0, e: "Rotació i translació de la Lluna duren el mateix: 27-29 dies." },
  { q: "En quina fase de la Lluna es pot produir un eclipsi de Sol?", o: ['Lluna nova', 'Lluna plena', 'Quart creixent'], a: 0, e: "La Lluna ha d'estar entre el Sol i la Terra." },
  { q: "Què causa principalment les marees?", o: ["L'atracció gravitatòria de la Lluna", 'El vent', 'La rotació del Sol'], a: 0, e: "La Lluna (i una mica el Sol) estira l'aigua dels oceans." },
];
R.obs = { title: 'La Lluna', intro: 'Mira-la des de fora i des de la Terra.', list: ['lluna', 'terra', 'sol'], enter: () => { showBox = true; auto = true; } };
R.start();
