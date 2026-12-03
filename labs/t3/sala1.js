import { room, V, THREE, canvasTex } from '../../lib/room.js?v=11';
import { grain, glowTex } from '../../lib/bio3d.js';
import { starfield } from '../../lib/space.js';
import { hud, retry, stars } from '../../lib/games.js';
import { terrainMat } from '../../lib/geo.js';

// altitud (km) → alçada a l'escena
const KM = [0, 12, 50, 85, 600, 10000], YS = [0, 1.3, 2.6, 3.5, 5.0, 6.0];
const ky = km => { for (let i = 0; i < KM.length - 1; i++) if (km <= KM[i + 1]) return YS[i] + (km - KM[i]) / (KM[i + 1] - KM[i]) * (YS[i + 1] - YS[i]); return 6; };
const TEMP = km => km <= 12 ? 15 - km * 5.9 : km <= 20 ? -56 : km <= 50 ? -56 + (km - 20) / 30 * 56 : km <= 85 ? 0 - (km - 50) / 35 * 90 : km <= 600 ? -90 + (km - 85) / 515 * 1100 : 1000;
const LAY = [
  ['tropo', 'Troposfera', 0, 12, '#5ab8ff', "Fins a uns 12 km. Hi ha el <b>75 % de l'aire</b>, hi vivim i s'hi formen els <b>núvols i la pluja</b>. Com més amunt, més fred."],
  ['estrato', 'Estratosfera', 12, 50, '#7a9aff', "Fins a 50 km. Hi ha la <b>capa d'ozó</b>, que ens protegeix dels raigs ultraviolats del Sol. Aquí la temperatura <b>puja</b> amb l'altura."],
  ['meso', 'Mesosfera', 50, 85, '#9a7aff', "Fins a 85 km. La més freda (−90 °C). Aquí es cremen els <b>meteorits</b>: són les estrelles fugaces."],
  ['termo', 'Termosfera', 85, 600, '#c07aff', "Fins a 600 km. L'aire és molt prim. Hi ha les <b>aurores boreals</b> i hi volta l'Estació Espacial Internacional."],
  ['exo', 'Exosfera', 600, 10000, '#5a5a8a', "L'última capa: l'aire es va perdent cap a l'espai. Hi volten molts <b>satèl·lits</b>."],
];
const INFO = {}; LAY.forEach(([k, n, a, b, col, d]) => INFO[k] = { n, g: `${a}–${b.toLocaleString('ca')} km`, d, col, r: 2.4 });
INFO.ozo = { n: "Capa d'ozó", d: "Gas ozó (O₃) que absorbeix els raigs <b>ultraviolats</b>. Sense ella, la vida a terra seria impossible.", col: '#60d0ff', r: 2 };
const R = room({
  unit: 't3', sala: 'sala1', unitName: "L'atmosfera i la hidrosfera", title: "Les capes de l'atmosfera",
  how: ["Una columna d'aire des de terra fins a l'espai.", 'Puja un globus sonda i ordena les capes.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: puja i baixa per l\'atmosfera.'],
  bg: 0x02040a, info: INFO, view: { t: V(.3, 3, 0), r: 4.6, dir: V(0, .15, 1), pz: 1.25 }, maxPolar: 1.9,
});
const { W, scene, tween } = R;
scene.add(starfield(1800));
R.key.position.set(6, 12, 8);
// terra
const groundT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a7a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${60 + Math.random() * 60},${90 + Math.random() * 60},${40 + Math.random() * 30},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.fillStyle = '#2a6aa0'; g.beginPath(); g.ellipse(380, 360, 140, 110, .3, 0, 7); g.fill(); });
const ground = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, .3, 64), new THREE.MeshPhysicalMaterial({ map: groundT, roughness: .9, bumpMap: grain, bumpScale: 2 })); ground.position.y = -.15; ground.receiveShadow = true; W.add(ground);
// muntanya
const mtG = new THREE.ConeGeometry(.75, .8, 96, 24); { const p = mtG.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = (y + .4) / .8;
  const n = Math.sin(a * 5 + y * 9) * .06 + Math.sin(a * 11 - y * 5) * .035 + Math.sin(a * 23) * .015; const rr = Math.hypot(x, z); if (rr > 1e-4) { const f = 1 + n * (1 - k * .5); p.setX(i, x * f); p.setZ(i, z * f); } p.setY(i, y + (k < .02 ? 0 : Math.sin(a * 7) * .02)); c.set([.5, .48, .45], i * 3); }
  mtG.setAttribute('color', new THREE.BufferAttribute(c, 3)); mtG.computeVertexNormals(); }
const mt = new THREE.Mesh(mtG, terrainMat({ bump: grain, snow: .18, shore: -9 })); mt.position.set(-1.0, .4, -.6); mt.castShadow = true; W.add(mt);
// capes: columna semitransparent oberta pel davant
const colR = 1.8;
LAY.forEach(([k, n, a, b, col]) => { const y0 = ky(a), y1 = ky(b); const m = new THREE.Mesh(new THREE.CylinderGeometry(colR, colR, y1 - y0, 64, 1, true, Math.PI * .55, Math.PI * 1.9), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .02, side: THREE.DoubleSide, depthWrite: false })); m.position.y = (y0 + y1) / 2; m.userData.part = k; W.add(m);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(colR, .012, 6, 96), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .6 })); ring.rotation.x = Math.PI / 2; ring.position.y = y1; W.add(ring);
  const back = new THREE.Mesh(new THREE.CircleGeometry(colR, 64), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .05, side: THREE.DoubleSide, depthWrite: false })); back.rotation.x = -Math.PI / 2; back.position.y = y1; W.add(back);
  const a2 = new THREE.Object3D(); a2.position.set(-1.25, (y0 + y1) / 2, .5); W.add(a2); R.objs[k] = a2; a2.userData.dy = 0;
  // etiqueta de text fixa
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 80; const g = cv.getContext('2d'); g.font = '700 40px Space Grotesk, sans-serif'; g.fillStyle = col; g.fillText(n.toUpperCase(), 10, 52); const tx = new THREE.CanvasTexture(cv); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.scale.set(1.6, .25, 1); sp.position.set(-colR - 1.0, (y0 + y1) / 2, 0); W.add(sp); });
// columna de cel realista: el color canvia amb l'altura (cel blau, blau fosc, violeta, negre amb estrelles)
{ const H6 = 6.05, geo = new THREE.CylinderGeometry(colR * .995, colR * .995, H6, 96, 64, true, Math.PI * .55, Math.PI * 1.9); geo.translate(0, H6 / 2, 0);
  const sky = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float uT;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec3 sky(float y){ vec3 c0 = vec3(.66,.82,.95), c1 = vec3(.27,.55,.88), c2 = vec3(.08,.22,.55), c3 = vec3(.06,.07,.24), c4 = vec3(.015,.02,.05);
        if (y < 1.3) return mix(c0, c1, smoothstep(0., 1.3, y)); if (y < 2.6) return mix(c1, c2, smoothstep(1.3, 2.6, y)); if (y < 3.5) return mix(c2, c3, smoothstep(2.6, 3.5, y)); return mix(c3, c4, smoothstep(3.5, 5.2, y)); }
      void main(){ float y = vP.y; vec3 c = sky(y); float a = mix(.5, .4, smoothstep(0., 5., y)); if (gl_FrontFacing) a *= .22;
        float rim = pow(1. - abs(dot(vN, vV)), 2.); c += vec3(.35,.55,.8) * rim * (1. - smoothstep(0., 3., y)) * .35;
        float oz = exp(-pow((y - 2.05) / .12, 2.)); c += vec3(.25,.6,.75) * oz * .35;
        vec2 st = vec2(atan(vP.z, vP.x) * 120., y * 120.); vec2 id = floor(st); float s = step(.985, hs(id)) * smoothstep(3.2, 4.5, y); float tw = .6 + .4 * sin(uT * 2. + hs(id + 3.) * 30.);
        c += vec3(1.) * s * tw * (1. - length(fract(st) - .5) * 2.); a = max(a, s * (gl_FrontFacing ? .3 : .9));
        gl_FragColor = vec4(c, a); }` }));
  sky.renderOrder = -1; W.add(sky); R.on((dt, t) => { sky.material.uniforms.uT.value = t; }); }
// núvols
const cloudM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .92 });
const puff = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(250,252,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
for (let c = 0; c < 6; c++) { const cl = new THREE.Group(); for (let i = 0; i < 14; i++) { const lo = Math.random(); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: new THREE.Color().setScalar(.82 + .18 * lo), transparent: true, opacity: .85, depthWrite: false })); const r = .14 + Math.random() * .14; sp.scale.set(r * 1.6, r, 1); sp.position.set((Math.random() - .5) * .55, lo * .1, (Math.random() - .5) * .18); cl.add(sp); } cl.position.set(-1.2 + c * .45, .55 + Math.random() * .5, -.5 + Math.random() * 1); W.add(cl); }
// avió
const plane = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .22, 4, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .3, roughness: .4 })); b.rotation.z = Math.PI / 2; plane.add(b); const w = new THREE.Mesh(new THREE.BoxGeometry(.06, .01, .3), b.material); plane.add(w); const t = new THREE.Mesh(new THREE.BoxGeometry(.04, .07, .01), b.material); t.position.set(-.12, .04, 0); plane.add(t); } plane.position.set(.6, ky(10), .3); W.add(plane);
// capa d'ozó
const ozo = new THREE.Mesh(new THREE.CylinderGeometry(colR * .98, colR * .98, .18, 64, 1, true), new THREE.MeshBasicMaterial({ color: 0x60d0ff, transparent: true, opacity: .25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); ozo.position.y = ky(25); W.add(ozo); const ozA = new THREE.Object3D(); ozA.position.set(1.2, ky(25), .6); W.add(ozA); R.objs.ozo = ozA; ozo.userData.part = 'ozo';
// meteors
const MET = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.004, .012, .5, 6), new THREE.MeshBasicMaterial({ color: 0xffd080, transparent: true, blending: THREE.AdditiveBlending })); m.rotation.z = .8; W.add(m); MET.push({ m, t: Math.random() * 3 }); }
// aurora
const aur = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .7, 40, 1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(80,255,160,.9)'); gr.addColorStop(.6, 'rgba(80,200,255,.3)'); gr.addColorStop(1, 'rgba(160,80,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); aur.position.set(0, ky(150), 0); W.add(aur);
// aurora: cortina corbada amb raigs verticals que ondula
{ const tex = canvasTex(512, 128, (g, w, h) => { for (let x = 0; x < w; x++) { const k = .35 + .65 * Math.abs(Math.sin(x * .07) * Math.sin(x * .013 + 1)) * (.6 + .4 * Math.random()); const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, `rgba(90,255,170,${.95 * k})`); gr.addColorStop(.45, `rgba(70,230,190,${.55 * k})`); gr.addColorStop(.8, `rgba(150,90,255,${.25 * k})`); gr.addColorStop(1, 'rgba(160,80,255,0)'); g.fillStyle = gr; g.fillRect(x, 0, 1, h); } });
  aur.material.map = tex; aur.material.needsUpdate = true; aur.geometry = new THREE.PlaneGeometry(1, .75, 120, 1);
  const P = aur.geometry.attributes.position, X0 = Float32Array.from({ length: P.count }, (_, i) => P.getX(i));
  R.on((dt, t) => { for (let i = 0; i < P.count; i++) { const u = X0[i] + .5, ang = Math.PI * (1.15 + u * .75), rr = 1.45 + Math.sin(u * 9 + t * .8) * .08 + Math.sin(u * 23 - t * 1.3) * .03; P.setX(i, Math.cos(ang) * rr); P.setZ(i, Math.sin(ang) * rr); } P.needsUpdate = true; }); }
// ISS
const iss = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: .6, roughness: .4 }); iss.add(new THREE.Mesh(new THREE.BoxGeometry(.25, .03, .03), m)); const pm = new THREE.MeshStandardMaterial({ color: 0x2a3a8a, metalness: .5, roughness: .3 }); for (const x of [-.14, .14]) for (const z of [-.08, .08]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, .005, .12), pm); p.position.set(x, 0, z); iss.add(p); } } iss.position.set(.8, ky(400), .2); W.add(iss);
// satèl·lit
const sat = iss.clone(); sat.scale.setScalar(.6); sat.position.set(-.5, ky(2000), .4); W.add(sat);
// perfil de temperatura
const pts = []; for (let km = 0; km <= 700; km += km < 100 ? 1 : 10) pts.push(V(colR + .5 + Math.max(-100, Math.min(400, TEMP(km))) / 100 * .5, ky(km), 0));
const prof = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xff6b6b })); W.add(prof);
const zero = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(colR + .5, 0, 0), V(colR + .5, 5.2, 0)]), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: .08, gapSize: .06, transparent: true, opacity: .4 })); zero.computeLineDistances(); W.add(zero);
{ const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d'); g.font = '600 30px Space Grotesk, sans-serif'; g.fillStyle = '#ff8a8a'; g.fillText('temperatura', 4, 40); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); sp.scale.set(.9, .22, 1); sp.position.set(colR + .7, -.25, 0); W.add(sp); }
// globus sonda
const bal = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xf0f0f0, roughness: .3, clearcoat: .8, transparent: true, opacity: .9 })); b.position.y = .15; bal.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .15, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.y = .03; bal.add(s); const box = new THREE.Mesh(new THREE.BoxGeometry(.05, .04, .05), new THREE.MeshStandardMaterial({ color: 0xff8a3a })); box.position.y = -.05; bal.add(box); }
bal.position.set(.3, 0, .9); W.add(bal); bal.visible = false;
let balTag = null, alt = 0;
function setAlt(km) { alt = km; bal.position.y = ky(km) + .05; const s = 1 + Math.min(4, km / 12); bal.children[0].scale.setScalar(Math.min(2.4, s)); const L = LAY.find(l => km >= l[2] && km <= l[3]) || LAY[4];
  if (balTag) balTag.e.innerHTML = `${km < 100 ? km.toFixed(0) : Math.round(km)} km · ${L[1]} · ${Math.round(TEMP(km))} °C · aire ${km < 1 ? '100' : Math.max(0, 100 * Math.exp(-km / 7.5)).toFixed(km > 20 ? 1 : 0)} %`; }
R.on((dt, t) => {
  plane.position.x = .6 + Math.sin(t * .3) * .9; plane.position.z = .3 + Math.cos(t * .3) * .4; plane.rotation.y = -t * .3 + Math.PI / 2;
  MET.forEach(M => { M.t -= dt; if (M.t < 0) { M.t = 1.5 + Math.random() * 2; M.m.position.set(-1 + Math.random() * 2, ky(80) + Math.random() * .3, -.6 + Math.random()); } M.m.position.x += dt * .6; M.m.position.y -= dt * .6; M.m.material.opacity = Math.max(0, Math.min(1, M.t - .8)); });
  const p = aur.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2 + t) * .15); p.needsUpdate = true; aur.material.opacity = .6 + Math.sin(t * .7) * .3;
  iss.rotation.y += dt * .3; sat.rotation.y -= dt * .2;
});
R.onReset(() => { bal.visible = false; balTag = null; });
const CAM_LOW = { t: V(.3, 1.3, 0), r: 2.8, dir: V(0, .2, 1) };
R.mira = [
  { t: "L'<b>atmosfera</b>: la capa d'aire que envolta la Terra.", d: "Les distàncies <b>no són a escala</b>: les capes de dalt són molt més gruixudes del que es veu.", btn: 'Comencem' },
  { tap: 'tropo', cam: CAM_LOW, zoom: false, t: "Toca la capa on volen els avions i hi ha els núvols.", ok: `<b>Troposfera.</b> ${LAY[0][5]}` },
  { tap: 'estrato', zoom: false, t: "Toca la capa següent.", ok: `<b>Estratosfera.</b> ${LAY[1][5]}` },
  { tap: 'meso', zoom: false, t: "Toca la capa de les estrelles fugaces.", ok: `<b>Mesosfera.</b> ${LAY[2][5]}` },
  { tap: ['termo', 'exo'], zoom: false, t: "Toca les dues capes de dalt de tot.", ok: k => `<b>${INFO[k].n}.</b> ${INFO[k].d}` },
  { t: "La línia vermella és la <b>temperatura</b>: baixa, puja, baixa i torna a pujar.", d: "I com més amunt, <b>menys aire</b>: a 5.500 m ja només hi ha la meitat.", btn: 'Anem als reptes →' },
];
/* ── JOC: PILOTA EL GLOBUS SONDA ── */
const GH = hud();
const GB = { on: false, km: 0, v: 0, up: 0, mi: 0, err: 0, t: 0, popped: false };
const GMIS = [
  { a: 1, b: 7, t: "Missió 1 · Puja <b>dins dels núvols</b> i pren una mesura.", ok: "☁ <b>Troposfera.</b> Aquí hi ha el vapor d'aigua, els núvols i la pluja: és on passa el <b>temps meteorològic</b>." },
  { a: 10, b: 15, t: "Missió 2 · Busca on fa <b>més fred</b> de la troposfera (mira el termòmetre!) i mesura.", ok: "🥶 <b>−56 °C</b> al límit de la troposfera (uns 12 km). Fins aquí, com més amunt, més fred." },
  { a: 20, b: 32, t: "Missió 3 · Troba la <b>capa d'ozó</b> i mesura.", ok: "🛡 <b>Capa d'ozó</b>, a l'estratosfera (~25 km). Absorbeix els raigs <b>ultraviolats</b> i per això aquí la temperatura <b>torna a pujar</b>." },
  { a: 34, b: 999, t: "Missió 4 · Puja tan amunt com puguis!", ok: "" },
];
const camOff = V();
function gbReset() { Object.assign(GB, { on: false, km: 0, v: 0, up: 0, mi: 0, err: 0, t: 120, popped: false }); bal.visible = true; bal.children[0].visible = true; setAlt(0); }
function gbHud() { const L = LAY.find(l => GB.km >= l[2] && GB.km <= l[3]) || LAY[4]; const T = Math.round(TEMP(GB.km)); GH.set(`<span>${GB.km.toFixed(1)} km</span><span style="color:${L[4]}">${L[1]}</span><span style="color:${T < -30 ? '#7ab8ff' : '#ffc65c'}">🌡 ${T} °C</span><span>Missió ${Math.min(GB.mi + 1, 4)}/4</span><span>⏱ ${Math.max(0, Math.ceil(GB.t))}</span>`); }
R.on((dt, t) => { if (!GB.on) return; dt = Math.min(dt, .05); GB.t -= dt;
  const acc = GB.up * 2.2 - GB.v * .9 + Math.sin(t * .7) * .15; GB.v += acc * dt; GB.km = Math.max(0, GB.km + GB.v * dt * 2.2); if (GB.km === 0 && GB.v < 0) GB.v = 0;
  bal.position.x = .3 + Math.sin(t * .4 + GB.km * .1) * .4; const y0 = bal.position.y; setAlt(GB.km); const dy = bal.position.y - y0; R.camera.position.y += dy; R.controls.target.y += dy;
  if (GB.km >= 35 && !GB.popped) { GB.popped = true; bal.children[0].visible = false; R.say("💥 <b>El globus ha esclatat!</b> Cap als 35 km l'aire és tan prim (menys de l'1 %) que el globus s'infla fins a rebentar. Per anar més amunt caldria un <b>coet</b>."); setTimeout(() => gbEnd(), 1800); GB.on = false; return; }
  if (GB.t <= 0) return gbEnd(); gbHud(); });
function measure() { if (!GB.on) return; const M = GMIS[GB.mi]; if (Math.abs(GB.v) > .35) { R.say("El globus es mou massa: <b>atura'l</b> (deixa anar els botons) abans de mesurar."); return; }
  if (GB.km >= M.a && GB.km <= M.b) { GB.mi++; R.say(`<b style="color:var(--gr)">✓ Mesura correcta!</b> ${M.ok}<br><br>${GMIS[GB.mi].t}`); }
  else { GB.err++; const L = LAY.find(l => GB.km >= l[2] && GB.km <= l[3]); R.say(`<b style="color:var(--rd)">Aquí no és.</b> Ets a ${GB.km.toFixed(0)} km (${L ? L[1].toLowerCase() : ''}, ${Math.round(TEMP(GB.km))} °C). ${M.t}`); } gbHud(); }
let GB_STEP = null;
function gbEnd() { GB.on = false; GH.hide(); retry(R, GB_STEP); const done = GB.mi >= 3 && GB.popped; const st = done ? (GB.err === 0 ? 3 : GB.err <= 2 ? 2 : 1) : GB.mi >= 2 ? 1 : 0;
  GB_STEP.st.finish(`${stars(st)} · ${GB.mi}/3 mesures · ${GB.err} errors<br>Has vist que la temperatura <b>baixa</b> a la troposfera, <b>puja</b> a l'estratosfera per l'ozó, i que com més amunt, <b>menys aire</b> hi ha.`, 'Següent →'); }
const hold = (id, d, u) => { const b = document.getElementById(id); if (!b) return; b.style.touchAction = 'none'; b.onpointerdown = e => { e.preventDefault(); d(); }; b.onpointerup = b.onpointerleave = b.onpointercancel = u; };
function balStep() { const step = { t: "<b>Pilota el globus sonda.</b> Puja i baixa amb els botons i <b>pren mesures</b> on et demani la missió.", cam: { t: V(.3, -.5, .5), r: 3.2, dir: V(0, .15, 1) },
  enter: () => { gbReset(); balTag = null; }, leave: () => { GB.on = false; GH.hide(); bal.visible = false; },
  custom: (R, St) => { step.st = St; GB_STEP = step; gbReset(); const chips = document.getElementById('chips'); chips.innerHTML = '<button class="ch" id="gbgo" style="border-color:var(--am)">▶ Deixa anar el globus</button>';
    document.getElementById('gbgo').onclick = () => { GB.on = true; GH.show(); R.say(GMIS[0].t);
      chips.innerHTML = '<button class="ch" id="gbU">▲ Llença llast (puja)</button><button class="ch" id="gbD">▼ Treu heli (baixa)</button><button class="ch" id="gbM" style="border-color:var(--am)">📏 Pren mesura</button>';
      hold('gbU', () => GB.up = 1, () => GB.up = 0); hold('gbD', () => GB.up = -1, () => GB.up = 0); document.getElementById('gbM').onclick = measure; }; } };
  return step; }
R.GB = GB; R.measure = measure;
R.onReset(() => { GB.on = false; GH.hide(); });
R.fes = [ balStep(),
  { t: "Toca les capes de baix a dalt.", order: { items: LAY.map(l => l[1]), onStep: (R, i) => R.label(LAY[i][1], R.objs[LAY[i][0]]) } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Per què a dalt d'una muntanya molt alta costa més respirar?", o: ["L'aire és menys dens i cada inspiració porta menys oxigen", "A dalt no hi ha oxigen", 'Perquè fa fred'], a: "L'aire és menys dens i cada inspiració porta menys oxigen", e: "Hi ha oxigen (21 %), però l'aire està més «estirat»." },
    { q: "Una ampolla tancada a dalt d'una muntanya es baixa a la platja i queda aixafada. Per què?", o: ['A baix la pressió atmosfèrica és més gran i la comprimeix', "L'aire de dins s'escalfa", 'El plàstic es fon'], a: 'A baix la pressió atmosfèrica és més gran i la comprimeix', e: "A baix tenim més aire a sobre que ens empeny." },
    { q: "Quina afirmació sobre les capes és correcta?", o: ["A l'estratosfera la temperatura augmenta amb l'altura", 'A la troposfera fa més calor com més amunt', 'Els núvols es formen a la mesosfera'], a: "A l'estratosfera la temperatura augmenta amb l'altura", e: "Per culpa (o gràcies) a l'ozó." },
  ] },
];
R.quiz = [
  { q: "A quina capa de l'atmosfera vivim i es formen els núvols i la pluja?", o: ['La troposfera', "L'estratosfera", 'La termosfera'], a: 0, e: "La troposfera, fins a uns 12 km." },
  { q: "Què ens protegeix dels raigs ultraviolats del Sol?", o: ["La capa d'ozó de l'estratosfera", 'Els núvols', "L'exosfera"], a: 0, e: "L'ozó absorbeix els UV." },
  { q: "Com s'anomena l'estat de l'atmosfera en un lloc i un moment concrets (avui plou i fa 12 °C)?", o: ['Temps meteorològic', 'Clima', 'Estació'], a: 0, e: "El clima és la mitjana de molts anys." },
];
R.obs = { title: "L'atmosfera", intro: 'Toca una capa.', list: [...LAY.map(l => l[0]), 'ozo'] };
R.start();
