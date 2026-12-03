// T1 · Sala 3 · El diari de la Lluna (format únic: observació nocturna + model a l'espai)
import * as THREE from 'three';
import { salaSuperada } from '../../lib/bio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const $ = id => document.getElementById(id);
const css = document.createElement('style'); css.textContent = `
#c{position:fixed;inset:0;width:100%;height:100%;touch-action:none}
.pn{background:var(--pa);border:1px solid var(--bd);border-radius:18px;backdrop-filter:blur(8px)}
#back{position:fixed;left:12px;top:12px;z-index:10}
#diary{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:9;display:flex;gap:6px;padding:6px 8px}
#diary .pg{width:44px;display:flex;flex-direction:column;align-items:center;font-size:10px;color:var(--mu);gap:2px}
#diary .pg canvas,#diary .pg .em{width:36px;height:36px;border-radius:8px;background:#0b1424;border:1px dashed rgba(255,255,255,.18)}
#diary .pg.cur .em,#diary .pg.cur canvas{border:2px solid var(--am)}
#diary .pg.ok canvas{border:1px solid var(--gr)}
#card{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9;width:min(700px,calc(100vw - 20px));padding:14px 16px}
#card .k{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--te);font-weight:600}
#card h2{margin:4px 0 6px;font-size:19px;line-height:1.3}
#card p{margin:4px 0;color:var(--tx);font-size:15px;line-height:1.45}
#opts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.ch{font:inherit;font-weight:600;font-size:15px;color:var(--tx);background:rgba(255,255,255,.04);border:1.5px solid var(--bd);border-radius:12px;padding:9px 13px;cursor:pointer}
.ch:hover{border-color:var(--te)} .ch.pri{background:var(--te);color:#032a26;border-color:var(--te)} .ch.pic{padding:5px}
.ch.pic canvas{display:block;width:54px;height:54px;border-radius:9px}
#hint{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:8;pointer-events:none;color:#fff;font-weight:700;font-size:15px;opacity:.75;text-shadow:0 2px 8px #000;display:none}
#inset{position:fixed;right:12px;top:72px;z-index:8;border:2px solid var(--te);border-radius:14px;display:none;pointer-events:none}
#inset b{position:absolute;left:0;right:0;bottom:-24px;text-align:center;color:var(--te);font-size:14px}
#tool{position:fixed;right:12px;top:12px;z-index:10;display:flex;gap:6px}
@media (max-width:640px){#inset{top:112px}#card{padding:12px}#card h2{font-size:17px}#card p{font-size:14px}.ch{font-size:14px;padding:8px 11px}#diary{top:58px}#diary .pg{width:38px}}

@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&display=swap');
#cover{position:fixed;inset:0;z-index:30;background:linear-gradient(90deg,#090c11 0%,#090c11 34%,rgba(9,12,17,.7) 50%,rgba(9,12,17,0) 72%);transition:opacity .5s}
#cover.off{opacity:0;pointer-events:none}
#cover .ed{position:absolute;left:clamp(24px,6vw,96px);top:50%;transform:translateY(-50%);width:min(520px,44vw)}
#cover .num{position:absolute;top:-128px;left:-10px;font-family:Fraunces,Georgia,serif;font-size:170px;line-height:1;color:rgba(255,255,255,.06)}
#cover .kk{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#e9c46a;font-weight:700}
#cover h1{font-family:Fraunces,Georgia,serif;font-weight:500;font-size:clamp(44px,6.2vw,92px);line-height:1;margin:16px 0 22px}
#cover .rule{width:60px;height:3px;background:#e9c46a;margin-bottom:22px}
#cover .lead{font-size:clamp(16px,1.5vw,20px);line-height:1.55;color:#c9d2da;margin:0}
#cover .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:30px 0 34px;font-size:13px;color:#8a97a3}#cover .stats b{display:block;color:#fff;font-size:26px}
#cover .go{background:#e9c46a;border:0;color:#1b1406;font:inherit;font-weight:700;font-size:17px;padding:14px 28px;border-radius:999px;cursor:pointer}
@media(max-width:820px){#cover{background:linear-gradient(0deg,#090c11 0%,#090c11 48%,rgba(9,12,17,.6) 64%,rgba(9,12,17,0) 80%)}#cover .ed{left:22px;right:22px;width:auto;top:auto;bottom:max(26px,env(safe-area-inset-bottom));transform:none}#cover .num{font-size:110px;top:-80px}#cover h1{margin:10px 0 14px}#cover .stats{margin:18px 0 20px}}
`; document.head.appendChild(css);
document.body.insertAdjacentHTML('beforeend', `<canvas id="c"></canvas><a class="btn pn" id="back" href="index.html">← T1</a>
<div id="diary" class="pn" style="display:none"></div><div id="tool"></div><div id="hint"></div><div id="inset"><b id="insetL"></b></div>
<div id="cover"><div class="ed"><div class="num">03</div><div class="kk">Unitat 1 · La Terra a l'Univers</div><h1>La Lluna</h1><div class="rule"></div><p class="lead">Cada nit té una forma diferent. Durant un mes la vigilaràs des del camp i després pujaràs a l'espai a descobrir per què.</p><div class="stats"><div><b>7</b>nits d'observació</div><div><b>4</b>reptes al model</div><div><b>15′</b>durada aprox.</div></div><button class="go" id="cgo">Obre el diari →</button></div></div><div id="card" class="pn"><div class="k" id="ck"></div><h2 id="ct"></h2><p id="cd"></p><div id="opts"></div></div>`);

/* ── renderer i dues escenes: el camp de nit i l'espai ── */
const cv = $('c'); const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const TL = new THREE.TextureLoader(); const tex = (f, srgb = true) => { const t = TL.load('../../assets/tex/' + f); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const sky = new THREE.Scene(); const space = new THREE.Scene(); let active = sky;
const cam = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, .05, 4000); const cam2 = new THREE.PerspectiveCamera(10, 1, .01, 500);
function resize() { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); } addEventListener('resize', () => { resize(); if (active === space) spaceView(); }); resize();

// cel nocturn real (panorama CC0 de Poly Haven)
{ const t = tex('sky_night.jpg'); t.mapping = THREE.EquirectangularReflectionMapping; sky.background = t; sky.backgroundIntensity = 1.35; sky.backgroundRotation.set(0, Math.PI * .55, 0); }
sky.add(new THREE.AmbientLight(0x9ab0d0, .06));
const moonTex = tex('moon.jpg');
const MOON = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), new THREE.MeshStandardMaterial({ map: moonTex, bumpMap: moonTex, bumpScale: .02, roughness: 1, metalness: 0 })); sky.add(MOON);
const sunL = new THREE.DirectionalLight(0xfff4e8, 3.2); sky.add(sunL, sunL.target); sunL.target = MOON;
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,240,.35)'); gr.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sky.add(glow);

// direccions: -z = sud, -x = est, +x = oest
const dirAz = (az, alt) => { const a = THREE.MathUtils.degToRad(az), h = THREE.MathUtils.degToRad(alt); return V(-Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)); };
const SUN21 = dirAz(292, -16); // el Sol a les 21 h, una mica sota l'horitzó de l'oest
const DIST = 60, MR = 1.55; // la Lluna, uns 3° (l'hem fet ~6 vegades més gran per veure-la bé)
const moonHA = d => 9 - .8 * d; // hores des del pas pel sud: surt ~50 min més tard cada dia
function moonAt(d) { const H = moonHA(d); if (Math.abs(H) > 5.9) return null; return { az: 180 + H * 15, alt: 54 * Math.cos(H * 15 * Math.PI / 180) - 1 }; }
function setSkyMoon(d) { const p = moonAt(d); MOON.visible = glow.visible = !!p; if (!p) return; const dir = dirAz(p.az, p.alt); MOON.position.copy(dir).multiplyScalar(DIST); MOON.scale.setScalar(MR); MOON.lookAt(0, 0, 0); glow.position.copy(MOON.position); glow.scale.setScalar(MR * 9);
  sunL.position.copy(MOON.position).addScaledVector(SUN21, 80); const lit = .5 + .5 * -dir.dot(SUN21); glow.userData.base = .15 + lit * .85; }
const PHASE = d => { const k = ((d % 29.5) + 29.5) % 29.5; return k < 1.5 || k > 28 ? 'nova' : k < 6 ? 'creixent' : k < 9.2 ? 'qcreixent' : k < 13.4 ? 'gcreixent' : k < 16.4 ? 'plena' : k < 20.8 ? 'gminvant' : k < 24 ? 'qminvant' : 'minvant'; };
const PN = { nova: 'Lluna nova', creixent: 'Lluna creixent', qcreixent: 'Quart creixent', gcreixent: 'Gibosa creixent', plena: 'Lluna plena', gminvant: 'Gibosa minvant', qminvant: 'Quart minvant', minvant: 'Lluna minvant' };
const PD = { nova: 0, creixent: 4, qcreixent: 7.4, gcreixent: 11, plena: 14.8, gminvant: 18.5, qminvant: 22.1, minvant: 26 };
function moonPic(d, sz = 108) { const c = document.createElement('canvas'); c.width = c.height = sz; const g = c.getContext('2d'); const r = sz * .4, cx = sz / 2, cy = sz / 2; g.fillStyle = '#0b1424'; g.fillRect(0, 0, sz, sz);
  g.fillStyle = '#262a33'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); const k = ((d % 29.5) + 29.5) % 29.5 / 29.5, a = k * Math.PI * 2, wax = k < .5, cs = Math.cos(a);
  g.fillStyle = '#efe8d4'; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, !wax); g.closePath(); g.fill(); g.fillStyle = cs > 0 ? '#262a33' : '#efe8d4'; g.beginPath(); g.ellipse(cx, cy, Math.abs(cs) * r + .01, r, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(240,232,212,.25)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); return c; }

/* ── mirar al voltant (arrossegar) i prismàtics ── */
let yaw = THREE.MathUtils.degToRad(205), pitch = THREE.MathUtils.degToRad(14), fovT = 58, look = null;
function applyLook() { cam.position.set(0, 0, 0); const d = V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); cam.lookAt(d); }
let drag = null; cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!drag || active !== sky) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; const s = cam.fov / 58 * .005; yaw -= dx * s; pitch = Math.max(-.15, Math.min(1.35, pitch + dy * s)); look = null; });
cv.addEventListener('pointerup', e => { if (drag && drag.moved < 8) onTap(e); drag = null; });
function aimAt(p, fov) { const d = p.clone().normalize(); look = { yaw: Math.atan2(-d.x, d.z), pitch: Math.asin(d.y) }; fovT = fov; }

/* ── l'espai: Terra (textures de la NASA), Lluna i Sol ── */
space.background = new THREE.Color(0x01030a);
{ const n = 3000, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = V().randomDirection().multiplyScalar(300 + Math.random() * 100); p.set([v.x, v.y, v.z], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); space.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: false }))); }
const sunS = new THREE.DirectionalLight(0xffffff, 3.4); sunS.position.set(100, 0, 0); space.add(sunS); space.add(new THREE.AmbientLight(0x6080a0, .05));
const EARTH = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 48), new THREE.MeshStandardMaterial({ map: tex('earth_day.jpg'), normalMap: tex('earth_normal.jpg', false), normalScale: new THREE.Vector2(.8, .8), roughness: .75, emissiveMap: tex('earth_night.jpg'), emissive: new THREE.Color(0xffd9a0), emissiveIntensity: .9 })); EARTH.rotation.z = -.41; space.add(EARTH);
EARTH.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float dayL = clamp(dot(normal, normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz))*3.+.2, 0., 1.); totalEmissiveRadiance *= (1.-dayL);'); };
const CLOUDS = new THREE.Mesh(new THREE.SphereGeometry(1.012, 96, 48), new THREE.MeshStandardMaterial({ color: 0xffffff, alphaMap: (() => { const t = tex('earth_clouds.png'); t.colorSpace = THREE.NoColorSpace; return t; })(), transparent: true, opacity: .9, depthWrite: false })); space.add(CLOUDS);
const ATM = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 32), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false, vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vN; void main(){ float i = pow(.75 - dot(vN, vec3(0,0,1.)), 3.); gl_FragColor = vec4(.3,.6,1.,1.)*i; }' })); space.add(ATM);
const ORB = 7; const SM = new THREE.Mesh(new THREE.SphereGeometry(.27, 64, 32), new THREE.MeshStandardMaterial({ map: moonTex, roughness: 1 })); space.add(SM);
{ const pts = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; pts.push(V(Math.cos(a) * ORB, 0, -Math.sin(a) * ORB)); } space.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: 0x8ab0d0, dashSize: .3, gapSize: .2, transparent: true, opacity: .5 })).computeLineDistances()); }
const sunArrow = new THREE.Group(); for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 3.5, 6), new THREE.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: .6 })); r.rotation.z = Math.PI / 2; r.position.set(11, 0, (i - 2) * 1.4); sunArrow.add(r); const h = new THREE.Mesh(new THREE.ConeGeometry(.12, .3, 10), r.material); h.rotation.z = Math.PI / 2; h.position.set(9.1, 0, (i - 2) * 1.4); sunArrow.add(h); } space.add(sunArrow);
let mA = 0; function setOrbit(a) { mA = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); SM.position.set(Math.cos(mA) * ORB, 0, -Math.sin(mA) * ORB); SM.lookAt(EARTH.position); }
const dayOfA = a => a / (Math.PI * 2) * 29.5; setOrbit(.6);
const spaceView = () => { const a = Math.min(1, innerWidth / innerHeight); const d = (ORB + 1.5) / Math.tan(THREE.MathUtils.degToRad(25)) / a; cam.position.set(0, d * .82, d * .57); cam.lookAt(0, -d * .12, 0); };

/* ── interfície ── */
const card = (k, t, d) => { $('ck').innerHTML = k; $('ct').innerHTML = t; $('cd').innerHTML = d || ''; $('opts').innerHTML = ''; };
const btn = (html, cls = '', fn) => { const b = document.createElement('button'); b.className = 'ch ' + cls; b.innerHTML = html; b.onclick = fn; $('opts').appendChild(b); return b; };
const DAYS = [[1, 'dl. 3'], [5, 'dv. 7'], [8, 'dl. 10'], [11, 'dj. 13'], [15, 'dl. 17'], [18, 'dj. 20'], [22, 'dl. 24']];
const LOG = []; let di = -1, errs = 0, zoomed = false, phaseNow = 'sky';
function drawDiary() { $('diary').style.display = 'flex'; $('diary').innerHTML = DAYS.map(([d, l], i) => `<div class="pg ${i === di ? 'cur' : ''} ${LOG[i] ? 'ok' : ''}" data-i="${i}">${LOG[i] ? '' : '<div class="em"></div>'}<span>${l}</span></div>`).join('');
  DAYS.forEach((_, i) => { if (LOG[i]) $('diary').children[i].prepend(LOG[i] === 'no' ? Object.assign(document.createElement('div'), { className: 'em', innerHTML: '<div style="font-size:18px;text-align:center;line-height:34px">∅</div>' }) : moonPic(PD[LOG[i]], 72)); }); }
const tool = (on) => { $('tool').innerHTML = on ? '<button class="ch" id="bino">🔭 Prismàtics</button>' : ''; if (on) $('bino').onclick = () => { if (zoomed) { fovT = 58; zoomed = false; } else if (MOON.visible) { aimAt(MOON.position, 8); zoomed = true; } else { R_hint('Primer busca la Lluna al cel.'); } }; };
const R_hint = t => { $('hint').textContent = t; $('hint').style.display = 'block'; clearTimeout(R_hint.t); R_hint.t = setTimeout(() => $('hint').style.display = 'none', 1800); };

function intro() { $('card').style.visibility = 'hidden'; $('cgo').onclick = () => { $('cover').classList.add('off'); $('card').style.visibility = ''; night(0); }; }
function night(i) { di = i; zoomed = false; fovT = 58; const [d, l] = DAYS[i]; setSkyMoon(d); drawDiary(); tool(true);
  card(`Diari · ${l} de març · 21:00`, i === 0 ? 'On és la Lluna?' : 'Una altra nit', `${d} ${d === 1 ? 'dia' : 'dies'} des de la lluna nova. Arrossega per recórrer el cel; quan la localitzis, selecciona-la per observar-la amb els prismàtics.`);
  btn("No la trobo enlloc", '', () => noMoon()); }
function onTap(e) { if (active !== sky || di < 0 || !MOON.visible) return; const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), cam); if (ray.ray.distanceToPoint(MOON.position) < MR * 2.5) found(); }
function found() { if (zoomed && $('opts').querySelector('.pic')) return; aimAt(MOON.position, 9); zoomed = true; const d = DAYS[di][0]; const p = moonAt(d);
  const where = p.az > 200 ? "cap a l'<b>oest</b>" : p.az < 160 ? "cap a l'<b>est</b>" : 'al <b>sud</b>';
  card(`Diari · ${DAYS[di][1]} de març · 21:00`, 'Dibuixa-la al diari', `L'has trobada ${where}, ${p.alt < 20 ? 'molt baixa' : p.alt > 40 ? 'ben alta' : 'a mitja altura'}. Quin dibuix s'hi assembla més?`);
  ['creixent', 'qcreixent', 'gcreixent', 'plena', 'gminvant', 'qminvant'].forEach(k => { const b = btn('', 'pic', () => answer(k)); b.appendChild(moonPic(PD[k])); b.title = PN[k]; }); }
function noMoon() { const d = DAYS[di][0]; if (moonAt(d)) { errs++; R_hint('És al cel! Mira cap a una altra banda.'); return; }
  LOG[di] = 'no'; const why = d < 3 ? "És <b>lluna nova</b>: la Lluna és al costat del Sol, i ja s'ha post amb ell. A més, la cara il·luminada mira cap al Sol, no cap a nosaltres." : "<b>Encara no ha sortit!</b> Cada dia la Lluna surt uns <b>50 minuts més tard</b>. Si esperessis fins a la matinada, la veuries sortir per l'est.";
  card(`Diari · ${DAYS[di][1]} de març`, 'Avui no hi és', why); btn('Apunta-ho i continua →', 'pri', next); drawDiary(); }
function answer(k) { const d = DAYS[di][0], real = PHASE(d); if (k !== real && !(real === 'creixent' && k === 'creixent')) { errs++; R_hint('Mira-la bé: on és la part il·luminada?'); return; }
  LOG[di] = k; drawDiary(); const extra = { creixent: "Il·luminada per la <b>dreta</b> i prima: està <b>creixent</b>.", qcreixent: "Mitja lluna amb forma de <b>D</b>: <b>quart creixent</b>.", gcreixent: "Gairebé plena però encara creix.", plena: "Rodona del tot: <b>lluna plena</b>. Surt quan es pon el Sol.", gminvant: "Ja comença a minvar per la dreta.", qminvant: "Forma de <b>C</b>: quart minvant." }[k];
  card(`Diari · ${DAYS[di][1]} de març`, `✓ ${PN[k]}`, extra + (di > 0 && LOG[di - 1] && LOG[di - 1] !== 'no' ? ' Fixa\'t que cada dia és <b>més cap a l\'est</b> a la mateixa hora.' : '')); btn('Apunta-ho i continua →', 'pri', next); }
function next() { if (di < DAYS.length - 1) night(di + 1); else toSpace(); }

/* ── part 2: per què canvia? (a l'espai) ── */
const GOALS = [['qcreixent', 2], ['plena', 4], ['nova', 0], ['qminvant', 6]]; let gi = 0, gErr = 0, dragMoon = false;
function toSpace() { tool(false); $('hint').style.display = 'none'; card("Per què canvia de forma?", "Viatja a l'espai", "Has omplert el diari. Ara mirem-ho des de fora: la Terra, la Lluna i la llum del Sol (que ve de la dreta). Arrossega la Lluna per la seva òrbita.");
  btn("🚀 Puja a l'espai", 'pri', () => { active = space; phaseNow = 'space'; spaceView(); $('inset').style.display = 'block'; goal(); }); }
function goal() { const [k, i] = GOALS[gi]; const dot = LOG[i]; card(`Repte ${gi + 1} de ${GOALS.length}`, `Posa la Lluna perquè des de la Terra es vegi com el dibuix del ${DAYS[i][1]}`, `Mira la finestra petita (és el que veuria la Laia). Quan coincideixi, prem <b>Comprova</b>.`);
  const b = btn('', 'pic', () => {}); b.style.pointerEvents = 'none'; if (dot === 'no' || k === 'nova') b.appendChild(moonPic(0)); else b.appendChild(moonPic(PD[k])); btn('Comprova', 'pri', check); }
function check() { const [k] = GOALS[gi]; const ph = PHASE(dayOfA(mA)); const ok = ph === k || (k === 'nova' && (dayOfA(mA) < 2 || dayOfA(mA) > 27.5));
  if (!ok) { gErr++; R_hint(`Ara es veu: ${PN[ph].toLowerCase()}`); return; }
  const why = { qcreixent: "La Lluna forma un <b>angle recte</b> amb el Sol: en veiem mitja cara il·luminada.", plena: "La Terra és <b>entre el Sol i la Lluna</b>: en veiem tota la cara il·luminada.", nova: "La Lluna és <b>entre la Terra i el Sol</b>: la cara il·luminada mira cap al Sol i no la veiem.", qminvant: "A l'altre costat: tornem a veure mitja lluna, ara il·luminada per l'esquerra." }[k];
  card(`✓ ${PN[k]}`, 'Exacte!', why + ' <b>El Sol sempre il·lumina la meitat de la Lluna</b>; el que canvia és quina part en veiem des de la Terra.'); btn(gi < GOALS.length - 1 ? 'Següent repte →' : 'Al final →', 'pri', () => { gi++; if (gi < GOALS.length) goal(); else finale(); }); }
cv.addEventListener('pointerdown', e => { if (active !== space) return; const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), cam); if (ray.ray.distanceToPoint(SM.position) < 1.2) dragMoon = true; });
cv.addEventListener('pointermove', e => { if (!dragMoon) return; const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), cam); const q = V(); if (ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), q)) setOrbit(Math.atan2(-q.z, q.x)); });
addEventListener('pointerup', () => dragMoon = false);

/* ── final: la nota de la profe ── */
const FQ = [{ q: "La profe et pregunta: <b>per què el dia 24 no vas veure la Lluna a les 21 h?</b>", o: ['Encara no havia sortit: cada dia surt uns 50 minuts més tard', 'Perquè era lluna nova', 'Perquè els núvols la tapaven'], a: 0 },
  { q: "I l'última: <b>quanta part de la Lluna il·lumina el Sol?</b>", o: ['Sempre la meitat; nosaltres en veiem més o menys segons on és', 'Només la part que veiem', "Depèn de l'ombra de la Terra"], a: 0 }];
let fi = 0, fErr = 0;
function finale() { $('inset').style.display = 'none'; active = sky; phaseNow = 'end'; setSkyMoon(15); aimAt(MOON.position, 30); drawDiary(); ask(); }
function ask() { const Q = FQ[fi]; card('La nota de la profe', Q.q, ''); [...Q.o.map((o, i) => [o, i])].sort(() => Math.random() - .5).forEach(([o, i]) => btn(o, '', () => { if (i !== Q.a) { fErr++; R_hint('Torna-hi: pensa en el que has vist al diari.'); return; } fi++; if (fi < FQ.length) ask(); else end(); })); }
function end() { const tot = errs + gErr + fErr; const st = tot <= 1 ? 3 : tot <= 4 ? 2 : 1; const r = salaSuperada('t1', 'sala3');
  card('Diari complet', `<span style="color:var(--am)">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span> Excel·lent feina, Laia!`, `Has descobert les <b>fases de la Lluna</b> observant el cel de debò i les has explicat amb el model.${r.nou ? ' <b style="color:var(--am)">Has guanyat el segell Lab 3D del T1!</b>' : ''}`);
  btn('🔭 Mira el cel lliurement', '', () => { card('Mode lliure', 'El cel de nit', 'Arrossega per mirar i fes servir els prismàtics.'); tool(true); di = -1; }); btn('← Torna al T1', 'pri', () => location.href = 'index.html'); }

/* ── bucle ── */
let last = performance.now();
renderer.setAnimationLoop(t => { const dt = Math.min(.05, (t - last) / 1000); last = t;
  if (active === sky) { if (look) { yaw += (look.yaw - yaw) * Math.min(1, dt * 3); pitch += (look.pitch - pitch) * Math.min(1, dt * 3); } cam.fov += (fovT - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix(); sky.backgroundIntensity = .25 + 1.1 * Math.min(1, (cam.fov - 8) / 30); glow.material.opacity = (glow.userData.base ?? .5) * Math.max(0, Math.min(1, (cam.fov - 12) / 30)); applyLook(); renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.render(sky, cam); return; }
  EARTH.rotation.y += dt * .05; CLOUDS.rotation.y += dt * .06; renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight); if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); } renderer.render(space, cam);
  const s = Math.min(190, innerWidth * .3), x = innerWidth - 14 - s, y = innerHeight - (innerWidth <= 640 ? 114 : 74) - s; $('inset').style.width = $('inset').style.height = s + 'px';
  cam2.position.copy(SM.position).normalize().multiplyScalar(1.02); cam2.lookAt(SM.position); cam2.up.set(0, 1, 0); cam2.fov = 6; cam2.aspect = 1; cam2.updateProjectionMatrix();
  renderer.setScissorTest(true); renderer.setScissor(x, y, s, s); renderer.setViewport(x, y, s, s); const vis = [EARTH.visible, CLOUDS.visible, ATM.visible]; EARTH.visible = CLOUDS.visible = ATM.visible = false; renderer.render(space, cam2); EARTH.visible = vis[0]; CLOUDS.visible = vis[1]; ATM.visible = vis[2]; renderer.setScissorTest(false);
  $('insetL').textContent = 'Des de la Terra: ' + PN[PHASE(dayOfA(mA))].toLowerCase(); });
window.lab = { DAYS, LOG, night, found, answer, noMoon, toSpace, setOrbit, check, finale, get gi() { return gi; }, MOON, cam, get di() { return di; } };
intro();
