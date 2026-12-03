import { room, V, THREE } from '../../lib/room.js?v=11';
import { grain } from '../../lib/bio3d.js';
import { planet, starfield } from '../../lib/space.js';
import { hud, retry, stars } from '../../lib/games.js';

const RE = 2;
const LAY = [
  ['escorca', 'Escorça', .955, 1, '#8a7a6a', "La capa més prima i externa, de roca sòlida: <b>5-70 km</b>. Hi vivim nosaltres. Sota els oceans és de basalt; als continents, de granit."],
  ['mantell', 'Mantell', .546, .955, '#d0502a', "La capa més <b>gruixuda</b>: gairebé 2.900 km. Roca molt calenta que, en milions d'anys, es mou com una pasta."],
  ['nextern', 'Nucli extern', .19, .546, '#f0a020', "Ferro i níquel <b>fosos (líquids)</b>, a uns 4.000-5.000 °C. El seu moviment crea el camp magnètic de la Terra."],
  ['nintern', 'Nucli intern', 0, .19, '#fff0a0', "Una bola de ferro i níquel <b>sòlida</b>, a més de 5.000 °C (tan calenta com la superfície del Sol), però comprimida per la pressió."],
];
const INFO = {}; LAY.forEach(([k, n, , , col, d]) => INFO[k] = { n, d, col, r: 3.4 });
INFO.superficie = { n: 'Superfície', d: "<b>Oceans i continents</b>: només en veiem <b>la pell</b>.", col: '#4a8ad0', r: 4 };
const R = room({
  unit: 't2', sala: 'sala1', unitName: 'La geosfera', title: 'La Terra per dins',
  how: ['La Terra tallada com una poma: les seves capes.', 'Viatja fins al centre i ordena les capes.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: gira la Terra tallada.'],
  bg: 0x050a10, info: INFO, view: { t: V(0, 0, 0), r: 2.6, dir: V(.9, .5, 1) }, maxPolar: 2.2,
});
const { W, scene, tween } = R;
scene.add(starfield(1500));
R.key.position.set(5, 6, 8); R.key.intensity = 2.6;
// superfície amb un tall de 90°
const E = planet('terra', { r: RE, seg: 128 }); const body = E.userData.body;
body.geometry = new THREE.SphereGeometry(RE, 128, 64, Math.PI, Math.PI * 1.5); body.material.side = THREE.DoubleSide;
E.children.slice(1).forEach(c => { c.geometry = new THREE.SphereGeometry(c.geometry.parameters.radius, 96, 48, Math.PI, Math.PI * 1.5); });
W.add(E); R.part('superficie', E); E.userData.anchor = new THREE.Object3D(); E.userData.anchor.position.set(-1.4, 1.2, -.8); E.add(E.userData.anchor);
// cares del tall: dos semicercles amb anells de colors (plans x=0 i z=0)
const LM = {};
// Cada capa amb un material procedural (soroll 3D en coordenades del món): roca estratificada, mantell en convecció, ferro fos en moviment, nucli sòlid incandescent
const LT = { value: 0 }; R.on((dt, t) => { LT.value = t; });
const GLSL_NOISE = `
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = .5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n3(p); p *= 2.03; a *= .5; } return s; }`;
const KIND = { escorca: 0, mantell: 1, nextern: 2, nintern: 3 };
LAY.forEach(([k, n, r0, r1, col]) => {
  const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: k === 'nextern' ? .3 : k === 'nintern' ? .35 : .85, metalness: k === 'nintern' ? .4 : 0, bumpMap: grain, bumpScale: k === 'escorca' ? 3 : 1, emissive: 0xffffff, side: THREE.DoubleSide, clearcoat: k === 'nextern' ? .6 : 0 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uT: LT, uK: { value: KIND[k] }, uR0: { value: r0 * RE }, uR1: { value: r1 * RE } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float uT, uK, uR0, uR1;' + GLSL_NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 P = vWP; float r = length(P); float d = clamp((uR1 - r) / max(uR1 - uR0, .001), 0., 1.); vec3 C; vec3 Em = vec3(0.);
        if (uK < .5) { float st = fbm(vec3(P.x * 3., r * 60., P.z * 3.)); float g = fbm(P * 14.); C = mix(vec3(.36,.30,.25), vec3(.58,.52,.44), st) * (.75 + .5 * g); if (d < .35) C = mix(C, vec3(.25,.27,.29), .5); }
        else if (uK < 1.5) { vec3 q = P * 1.6; vec3 w = vec3(fbm(q + vec3(0., uT * .02, 0.)), fbm(q + 4.1), fbm(q - 2.7)); float f = fbm(q + 2.2 * w); vec3 hot = vec3(.85,.22,.06), cool = vec3(.30,.08,.04);
          C = mix(cool, hot, smoothstep(.25, .85, f * .7 + d * .55)); C *= .7; Em = C * (.05 + .35 * d * d) * smoothstep(.35, .9, f); }
        else if (uK < 2.5) { vec3 q = P * 2.4; float f = fbm(q + vec3(uT * .12, -uT * .08, uT * .05) + fbm(q * 1.7 - uT * .1)); C = mix(vec3(.95,.32,.04), vec3(1.,.72,.2), smoothstep(.4, .85, f)); Em = C * (.25 + .35 * f); C *= .6; }
        else { float f = fbm(P * 9.); float cr = smoothstep(.62, .7, n3(P * 22.)); C = mix(vec3(1.,.93,.7), vec3(1.,1.,.92), f) - cr * .12; Em = vec3(1.,.86,.55) * (.75 + .3 * (1. - r / max(uR1, .001))) * (.85 + .3 * f); C *= .6; }
        diffuseColor.rgb = C;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = Em;');
  };
  LM[k] = m; });
const anchors = {};
for (const face of [0, 1]) {
  LAY.forEach(([k, n, r0, r1]) => { const geo = r0 === 0 ? new THREE.CircleGeometry(r1 * RE, 64, -Math.PI / 2, Math.PI) : new THREE.RingGeometry(r0 * RE, r1 * RE, 64, 1, -Math.PI / 2, Math.PI); const m = new THREE.Mesh(geo, LM[k]); m.userData.part = k; m.receiveShadow = true;
    if (face === 0) { m.rotation.y = -Math.PI / 2; } // pla x=0, mirant +x... semidisc cap a +z
    else { m.rotation.y = 0; } // pla z=0, semidisc cap a +x
    W.add(m); });
}
// esferes interiors (per veure el volum)
LAY.slice(1).forEach(([k, n, r0, r1]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r1 * RE * .999, 64, 32, Math.PI, Math.PI * 1.5), LM[k]); s.userData.part = k; W.add(s); });
LAY.forEach(([k, n, r0, r1]) => { const a = new THREE.Object3D(); const rm = (r0 + r1) / 2 * RE; a.position.set(rm * .8, rm * .55, .02); a.userData.dy = .05; W.add(a); R.objs[k] = a; anchors[k] = a; });
R.objs.nintern.position.set(.08, .06, .02);
// sonda per al viatge
const probe = new THREE.Group(); W.add(probe); probe.visible = false;
{ const b = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .14, 6, 12), new THREE.MeshPhysicalMaterial({ color: 0xe8eef2, metalness: .6, roughness: .25 })); probe.add(b); const tip = new THREE.Mesh(new THREE.ConeGeometry(.05, .1, 12), new THREE.MeshPhysicalMaterial({ color: 0xff6b6b, metalness: .4, roughness: .3 })); tip.position.y = -.12; tip.rotation.x = Math.PI; probe.add(tip); }
const rayDir = V(1, 1.1, 1).normalize(); // baixa pel tall
let pTag = null;
let depth = 0;
function layerAt(km) { const r = 1 - km / 6371; return LAY.find(([, , r0, r1]) => r >= r0 - 1e-6 && r <= r1 + 1e-6) || LAY[3]; }
function setDepth(km) { depth = km; const r = (1 - km / 6371) * RE; const dir = V(.8, .6, 0).normalize(); probe.position.copy(dir.clone().multiplyScalar(r)).add(V(0, 0, .08)); probe.lookAt(0, 0, 0); probe.rotateX(Math.PI / 2);
  const L = layerAt(km); const T = km < 100 ? 15 + km * .3 : km < 2900 ? 500 + (km - 100) / 2800 * 3200 : km < 5150 ? 4000 + (km - 2900) / 2250 * 1000 : 5000 + (km - 5150) / 1221 * 400;
  if (!pTag) return; pTag.e.innerHTML = `${Math.round(km).toLocaleString('ca')} km · ${L[1]} · ~${Math.round(T / 50) * 50} °C`; }
R.on((dt) => { if (!probe.visible) return; });
R.onReset(() => { probe.visible = false; });

R.mira = [
  { t: "Si poguéssim tallar la Terra com una poma, veuríem això.", d: "No hi ha pogut arribar ningú: el forat més profund fa només 12 km. Les capes es coneixen estudiant com viatgen les <b>ones dels terratrèmols</b>.", btn: 'Comencem' },
  { tap: 'escorca', zoom: false, t: "Toca la capa de fora, la més prima.", ok: `<b>Escorça.</b> ${LAY[0][5]}` },
  { tap: 'mantell', zoom: false, t: "Toca la capa vermella, la més gruixuda.", ok: `<b>Mantell.</b> ${LAY[1][5]}` },
  { tap: 'nextern', zoom: false, t: "Toca la capa groga taronja.", ok: `<b>Nucli extern.</b> ${LAY[2][5]}` },
  { tap: 'nintern', zoom: false, t: "Toca el centre.", ok: `<b>Nucli intern.</b> ${LAY[3][5]}` },
  { t: "Escorça → mantell → <b>nucli</b> (extern i intern).", d: "Les capes es diferencien pels <b>materials</b> que les formen: com més endins, més <b>denses</b> i més calentes.", btn: 'Anem als reptes →' },
];
/* ── JOC: PILOTA LA SONDA PERFORADORA ── */
const DH = hud();
const DR = { on: false, km: 0, v: 0, down: 0, heat: 0, cool: 6, got: {}, t: 0, broken: false };
const TEMPK = km => km < 100 ? 15 + km * .3 : km < 2900 ? 500 + (km - 100) / 2800 * 3200 : km < 5150 ? 4000 + (km - 2900) / 2250 * 1000 : 5000 + (km - 5150) / 1221 * 400;
const SAMP = { escorca: ['🪨 Granit i basalt', 'roca sòlida i lleugera'], mantell: ['🔴 Peridotita', 'roca molt calenta que flueix a poc a poc'], nextern: ['🟠 Ferro i níquel líquids', 'metall fos'], nintern: ['🟡 Ferro i níquel sòlids', 'metall sòlid per la pressió enorme'] };
function drReset() { Object.assign(DR, { on: false, km: 0, v: 0, down: 0, heat: 0, cool: 6, got: {}, t: 150, broken: false }); probe.visible = true; probe.scale.setScalar(1.7); pTag = null; setDepth(0); }
function drHud() { const L = layerAt(DR.km); const bar = `<span style="display:inline-block;width:70px;height:9px;border-radius:5px;background:#203034;vertical-align:middle"><span style="display:block;height:100%;width:${Math.round(DR.heat * 100)}%;background:${DR.heat > .75 ? '#ff4a3a' : '#ffa040'};border-radius:5px"></span></span>`;
  DH.set(`<span>${Math.round(DR.km).toLocaleString('ca')} km</span><span style="color:${L[4]}">${L[1]}</span><span>🌡 ${Math.round(TEMPK(DR.km) / 50) * 50} °C</span><span>Escalfament ${bar}</span><span>Mostres ${Object.keys(DR.got).length}/4</span>`); }
R.on((dt, t) => { if (!DR.on) return; dt = Math.min(dt, .05); DR.t -= dt;
  DR.v += (DR.down * 1.0 - DR.v * 1.2) * dt; const sp = DR.v * (DR.v > 0 ? (DR.km < 70 ? 220 : 900) : 900); DR.km = Math.max(0, Math.min(6371, DR.km + sp * dt)); if (DR.km === 0 && DR.v < 0) DR.v = 0;
  setDepth(DR.km); probe.rotation.y += DR.v * dt * 20;
  DR.heat = Math.max(0, DR.heat + dt * (Math.abs(DR.v) > .1 ? TEMPK(DR.km) / 5400 * .24 : -.02));
  if (DR.heat >= 1) { DR.broken = true; R.say("💥 <b>La sonda s'ha sobreescalfat i s'ha espatllat!</b> Com més endins, més calor: cal refredar-la a temps."); return drEnd(); }
  if (DR.t <= 0) return drEnd(); drHud(); });
function sample() { if (!DR.on) return; if (Math.abs(DR.v) > .15) return R.say("Atura la sonda per prendre la mostra."); const L = layerAt(DR.km); const k = L[0];
  if (DR.got[k]) return R.say(`Ja tens mostra de ${L[1].toLowerCase()}. Busca una altra capa!`); DR.got[k] = true; R.say(`🧪 <b>Mostra de ${L[1].toLowerCase()}:</b> ${SAMP[k][0]} — ${SAMP[k][1]}.`); drHud(); if (Object.keys(DR.got).length === 4) setTimeout(drEnd, 900); }
let DR_STEP = null;
function drEnd() { if (!DR.on && !DR.broken) return; DR.on = false; DH.hide(); retry(R, DR_STEP); const n = Object.keys(DR.got).length; const st = n === 4 ? (DR.cool >= 2 ? 3 : 2) : n >= 2 ? 1 : 0;
  DR_STEP.st.finish(`${stars(st)} · ${n}/4 mostres${DR.broken ? ' · sonda espatllada' : ''}<br>Has comprovat que com més endins, més <b>calor</b> i més <b>densos</b> els materials: roques lleugeres a l'escorça, roca calenta al mantell i <b>ferro i níquel</b> al nucli. (En realitat, el forat més profund només fa 12 km!)`, 'Següent →'); }
const holdB = (id, d, u) => { const b = document.getElementById(id); if (!b) return; b.style.touchAction = 'none'; b.onpointerdown = e => { e.preventDefault(); d(); }; b.onpointerup = b.onpointerleave = b.onpointercancel = u; };
function drillStep() { const step = { t: "<b>Pilota la sonda perforadora</b> fins al centre de la Terra i porta <b>una mostra de cada capa</b>. Vigila que no s'escalfi massa!", cam: { t: V(.6, -.3, .6), r: 3, dir: V(.9, .45, 1) },
  enter: () => drReset(), leave: () => { DR.on = false; DH.hide(); probe.visible = false; },
  custom: (R, St) => { step.st = St; DR_STEP = step; drReset(); const chips = document.getElementById('chips'); chips.innerHTML = '<button class="ch" id="drgo" style="border-color:var(--am)">▶ Engega la sonda</button>';
    const draw = () => { chips.innerHTML = `<button class="ch" id="drD">▼ Perfora</button><button class="ch" id="drU">▲ Puja</button><button class="ch" id="drC">❄ Refreda (${DR.cool})</button><button class="ch" id="drS" style="border-color:var(--am)">🧪 Pren mostra</button>`;
      holdB('drD', () => DR.down = 1, () => DR.down = 0); holdB('drU', () => DR.down = -1, () => DR.down = 0);
      document.getElementById('drC').onclick = () => { if (DR.cool <= 0) return R.say("No queda refrigerant."); DR.cool--; DR.heat = Math.max(0, DR.heat - .55); draw(); }; document.getElementById('drS').onclick = sample; };
    document.getElementById('drgo').onclick = () => { DR.on = true; DH.show(); drHud(); R.say("Mantén premut <b>Perfora</b>. L'escorça és dura i costa més de perforar."); draw(); }; } };
  return step; }
R.DR = DR; R.sample = sample;
R.onReset(() => { DR.on = false; DH.hide(); });
R.fes = [ drillStep(),
  { t: "Toca les capes de fora cap a dins.", order: { items: ['Escorça', 'Mantell', 'Nucli extern', 'Nucli intern'], onStep: (R, i) => { const k = LAY[i][0]; R.label(LAY[i][1], R.objs[k]); } } },
  { t: "Últim repte: pensa-hi.", choice: [
    { q: "Quina capa és la més gruixuda?", o: ['El mantell', "L'escorça", 'El nucli intern'], a: 'El mantell', e: "Uns 2.900 km de gruix." },
    { q: "Quina capa és líquida?", o: ['El nucli extern', 'El nucli intern', "L'escorça"], a: 'El nucli extern', e: "Ferro i níquel fosos. El nucli intern, tot i ser més calent, és sòlid per la pressió enorme." },
    { q: "Què passa amb la temperatura a mesura que baixem?", o: ['Augmenta', 'Disminueix', 'Es manté igual'], a: 'Augmenta', e: "A les mines profundes ja fa molta calor; al centre, més de 5.000 °C." },
  ] },
];
R.quiz = [
  { q: "Què anomenem geosfera?", o: ["La part sòlida i rocosa de la Terra, des de l'escorça fins al nucli", "L'aire que envolta la Terra", "L'aigua dels oceans"], a: 0, e: "Geo = Terra. La hidrosfera és l'aigua; l'atmosfera, l'aire." },
  { q: "Quina és la capa més externa de la geosfera?", o: ["L'escorça", 'El mantell', 'El nucli'], a: 0, e: "És on vivim." },
  { q: "Quina sèrie ordena les capes de la més densa a la menys densa?", o: ['Nucli, mantell, escorça', 'Escorça, mantell, nucli', 'Mantell, nucli, escorça'], a: 0, e: "Els materials més pesants (ferro) es van enfonsar cap al centre." },
];
R.obs = { title: 'La Terra per dins', intro: 'Gira-la i toca cada capa.', list: ['superficie', 'escorca', 'mantell', 'nextern', 'nintern'] };
R.start();
