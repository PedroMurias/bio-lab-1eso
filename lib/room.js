// Motor comú de sales guiades (Mira · Fes · Comprova · Observa).
// Cada sala defineix: escena 3D, INFO de parts, passos de Mira, reptes de Fes, preguntes i Observa.
import * as THREE from 'three';
import { scene3d, kit, animator, placeEl, V } from './bio3d.js';
import { salaSuperada } from './bio.js';
import { shuffle } from './ui.js';
export { V, THREE, shuffle };

const $ = id => document.getElementById(id);
const html = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content; };

export function room(o) {
  const U = o.unit, UN = U.toUpperCase();
  // ── DOM ──
  document.head.appendChild(html(`<style>

@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&display=swap');
#cover{position:fixed;inset:0;z-index:30;display:block;background:linear-gradient(90deg,#090c11 0%,#090c11 36%,rgba(9,12,17,.75) 50%,rgba(9,12,17,0) 70%)!important;transition:opacity .5s}
#cover .ed{position:absolute;left:clamp(24px,6vw,96px);top:50%;transform:translateY(-50%);width:min(520px,44vw)}
#cover .num{position:absolute;top:-128px;left:-10px;font-family:Fraunces,Georgia,serif;font-size:170px;line-height:1;color:rgba(255,255,255,.06);pointer-events:none}
#cover .kk{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#e9c46a;font-weight:700}
#cover h1{font-family:Fraunces,Georgia,serif;font-weight:500;font-size:clamp(44px,6.2vw,92px);line-height:1;margin:16px 0 22px;letter-spacing:-.01em}
#cover .rule{width:60px;height:3px;background:#e9c46a;margin-bottom:22px}
#cover .lead{font-size:clamp(16px,1.5vw,20px);line-height:1.55;color:#c9d2da;margin:0}
#cover .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:30px 0 34px;font-size:13px;color:#8a97a3}
#cover .stats b{display:block;color:#fff;font-size:26px;font-weight:700;margin-bottom:2px}
#cover .cta{display:flex;align-items:center;gap:18px}
#cover #go{background:#e9c46a;border-color:#e9c46a;color:#1b1406;font-size:17px;padding:14px 28px;border-radius:999px}
#cover .lnk{background:none;border:0;color:#c9d2da;font:inherit;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:4px}
@media(max-width:820px){#cover{background:linear-gradient(0deg,#090c11 0%,#090c11 48%,rgba(9,12,17,.6) 64%,rgba(9,12,17,0) 80%)!important}#cover .ed{left:22px;right:22px;width:auto;top:auto;bottom:max(26px,env(safe-area-inset-bottom));transform:none}#cover .num{font-size:110px;top:-60px}#cover h1{margin:10px 0 14px}#cover .rule{margin-bottom:14px}#cover .stats{margin:18px 0 20px}#cover .stats b{font-size:21px}}
#phases span i{font-variant-numeric:tabular-nums}

/* Avalua: estil editorial */
body:has(#quiz.on) #phases{z-index:13}
#quiz{align-items:center!important;justify-content:flex-start!important;padding:0!important;background:linear-gradient(90deg,#090c11 0%,#090c11 40%,rgba(9,12,17,.7) 58%,rgba(9,12,17,.1) 80%)!important}
#quiz .box{width:min(600px,92vw)!important;margin-left:clamp(20px,6vw,96px);background:none!important;border:0!important;backdrop-filter:none!important;padding:0!important}
#qk{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#e9c46a;font-weight:700}
#qbar{display:flex;gap:6px;margin:12px 0 22px}#qbar i{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,.15)}#qbar i.d{background:#e9c46a}#qbar i.c{background:#fff}
#qq{font-family:Fraunces,Georgia,serif;font-weight:500;font-size:clamp(24px,2.6vw,34px)!important;line-height:1.2!important;margin:0 0 24px!important}
#qo{gap:10px!important}#qo button{display:flex;gap:14px;align-items:center;background:rgba(255,255,255,.03)!important;border:1px solid rgba(255,255,255,.12)!important;border-radius:12px!important;font-size:16px!important;padding:14px 16px!important}
#qo button span.l{flex:none;width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#c9d2da}
#qo button:hover{border-color:#e9c46a!important}#qo button.ok{border-color:#3ddc97!important;background:rgba(61,220,151,.1)!important}#qo button.ok span.l{background:#3ddc97;border-color:#3ddc97;color:#05140d}
#qo button.no{border-color:#ff6b6b!important;background:rgba(255,107,107,.08)!important}#qo button.no span.l{background:#ff6b6b;border-color:#ff6b6b;color:#200}
#qe{font-size:15px!important;color:#c9d2da!important;border-left:3px solid #e9c46a;padding-left:12px}
#qn{background:#e9c46a!important;border-color:#e9c46a!important;color:#1b1406!important;border-radius:999px!important}
#qres .rp{color:#c9d2da;font-size:17px;margin:0 0 22px;max-width:420px}#qres .rb{display:flex;gap:10px;flex-wrap:wrap}#qres .rb .btn{border-radius:999px!important;padding:12px 20px!important}#qres .rb .btn.pri{background:#e9c46a!important;border-color:#e9c46a!important;color:#1b1406!important}#qres h2{font-family:Fraunces,Georgia,serif;font-weight:500;font-size:64px!important;margin:8px 0!important}
.seal{background:radial-gradient(circle,#f3d98c,#c99a2e)!important;box-shadow:0 0 50px rgba(233,196,106,.45)!important;color:#2a1c04!important;margin:0 0 10px!important}
@media(max-width:820px){#quiz{align-items:flex-end!important;background:linear-gradient(0deg,#090c11 0%,#090c11 58%,rgba(9,12,17,.5) 80%,rgba(9,12,17,.1))!important}#quiz .box{margin:0 auto 18px;width:calc(100vw - 32px)!important}#qq{margin-bottom:16px!important}#qo button{padding:11px 12px!important;font-size:15px!important}#qres h2{font-size:46px!important}}
/* Explora A: punts + fitxa */
.hs{position:fixed;z-index:5;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:2px solid #fff;background:rgba(255,255,255,.08);cursor:pointer;display:none;box-shadow:0 0 0 0 rgba(233,196,106,.6);animation:hsp 2.2s infinite}
.hs.seen{border-color:#e9c46a;background:rgba(233,196,106,.35);animation:none}.hs.cur{background:#e9c46a;border-color:#e9c46a}
@keyframes hsp{0%{box-shadow:0 0 0 0 rgba(255,255,255,.45)}70%{box-shadow:0 0 0 14px rgba(255,255,255,0)}100%{box-shadow:0 0 0 0 rgba(255,255,255,0)}}
#fx{position:fixed;z-index:9;right:16px;top:64px;bottom:16px;width:min(380px,calc(100vw - 32px));padding:24px;border-radius:18px;background:rgba(8,12,16,.9);border:1px solid rgba(255,255,255,.08);display:none;flex-direction:column;overflow:auto}
#fx.on{display:flex}#fx .kk{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#e9c46a;font-weight:700}
#fx h3{font-family:Fraunces,Georgia,serif;font-weight:500;font-size:36px;margin:8px 0 6px;line-height:1.05}#fx .g{color:#8a97a3;font-size:14px;margin-bottom:14px}
#fx .tx{font-size:16px;line-height:1.6;color:#dbe4ea}#fx .tx b{color:#fff}#fx .sp{flex:1}
#fx .nav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08);font-size:14px;color:#8a97a3}
#fx .nav b{color:#fff;font-size:20px}#fx .go{background:#e9c46a;color:#1b1406;border:0;border-radius:999px;padding:10px 18px;font:inherit;font-weight:700;cursor:pointer}
#fx .go[disabled]{opacity:.35;cursor:default}#fx .intro{font-size:16px;line-height:1.6;color:#c9d2da}
body.cov #card,body.cov #phases{visibility:hidden}
@media(max-width:820px){#dctl{top:54px;right:10px}#dctl button{padding:6px 11px;font-size:13px}#fx{left:10px;right:10px;width:auto;top:auto;bottom:10px;max-height:46vh;padding:16px}#fx h3{font-size:26px}#fx .tx{font-size:15px}}
/* Explora B: escàner */
#scan{position:fixed;top:0;bottom:0;width:3px;z-index:6;background:#9ad8ff;box-shadow:0 0 18px #9ad8ff;display:none;cursor:ew-resize;touch-action:none}
#scan i{position:absolute;top:50%;left:-21px;width:44px;height:44px;margin-top:-22px;border-radius:50%;background:#9ad8ff;color:#022;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800}
#ldr{position:fixed;inset:0;z-index:5;pointer-events:none}
.sl{position:fixed;z-index:6;display:none;font-size:15px;font-weight:700;color:#fff;text-shadow:0 1px 6px #000;cursor:pointer;white-space:nowrap}.sl small{display:block;font-weight:500;color:#9ab;font-size:12px}
.sl.cur{color:#9ad8ff}
/* Explora C: documental */
.lb{position:fixed;left:0;right:0;height:9vh;background:#000;z-index:4;display:none;transition:height .6s}.lb.t{top:0}.lb.b{bottom:0;height:14vh}
#sub{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14vh + 18px);z-index:7;width:min(900px,92vw);text-align:center;font-size:clamp(18px,2vw,25px);font-weight:600;line-height:1.4;text-shadow:0 2px 12px #000,0 0 2px #000;display:none}
#sub small{display:block;font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:#e9c46a;margin-bottom:6px;text-shadow:none}
#chap{position:fixed;left:5vw;right:5vw;bottom:4vh;z-index:7;display:none;gap:10px;font-size:13px;color:#8a97a3}
#chap div{flex:1;cursor:pointer}#chap div i{display:block;height:3px;border-radius:2px;background:rgba(255,255,255,.22);margin-bottom:8px;overflow:hidden}#chap div i u{display:block;height:100%;width:0;background:#e9c46a}
#chap div.on{color:#fff;font-weight:700}#chap div.dn i u{width:100%;background:#fff}
#dctl{position:fixed;right:18px;top:16px;z-index:10;display:none;gap:8px}@media(max-width:820px){#dctl{top:56px;right:10px}}#dctl button{background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.25);color:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer}
.tag{position:fixed;z-index:4;pointer-events:none;transform:translate(-50%,-50%);padding:3px 10px;border-radius:9px;font-weight:700;font-size:15px;background:rgba(4,16,14,.85);border:2px solid;white-space:nowrap;display:none}
#chips .ch{border:2px solid var(--bd);background:#0a1f22;color:var(--tx);border-radius:12px;padding:11px 16px;font-size:17px;font-weight:600;cursor:pointer}
#chips .ch:hover{border-color:var(--te)}#chips .ch.ok{border-color:var(--gr);background:rgba(61,220,151,.15)}#chips .ch.no{border-color:var(--rd);background:rgba(255,107,107,.12)}#chips .ch:disabled{cursor:default}
#chips .ch.sm{font-size:15px;padding:7px 11px;border-radius:10px}@media(max-width:600px){#chips .ch.sm{font-size:14px;padding:6px 9px}}
#chips .ch.pick{border-color:var(--am);background:rgba(255,198,92,.15)}
#sld{display:none;align-items:center;gap:12px;margin-top:10px}#sld.on{display:flex}#sld input{flex:1;accent-color:var(--am);height:30px}#sld b{min-width:84px;text-align:right;font-size:17px;color:var(--am)}
#cover{background:${o.cover || 'radial-gradient(circle at 60% 35%,rgba(61,220,151,.25),transparent 55%),linear-gradient(to top,rgba(3,12,12,.97) 22%,rgba(3,20,26,.6)),#06202a'}}
</style>`));
  const how = o.how || ['Explora la escena pas a pas.', 'Reptes per fer amb les mans.', 'Tres preguntes per guanyar el segell.', 'Mode lliure: mira-ho tot al teu ritme.'];
  document.body.appendChild(html(`<canvas id="c"></canvas>
<div id="cover"><div class="ed"><div class="num">${String(o.sala.replace(/\D/g, '')).padStart(2, '0')}</div><div class="kk">Unitat ${U.replace(/\D/g, '')} · ${o.unitName || ''}</div><h1>${o.title}</h1><div class="rule"></div><p class="lead" id="lead"></p><div class="stats" id="stats"></div><div class="cta"><button class="btn pri" id="go">Comença →</button><button class="lnk" id="free">Exploració lliure</button></div></div></div>
<a class="btn pn" id="back" href="index.html">← ${UN}</a>
<div id="phases" class="pn">${['Explora', 'Experimenta', 'Avalua', 'Lliure'].map((n, i) => `<span id="ph${i}"><i>0${i + 1}</i>${n}</span>`).join('')}</div>
<div id="pin" data-t="Toca"></div><div id="lbl"></div>
<div id="card" class="pn"><div class="tx"><div id="ck"></div><div id="ct"></div><div id="cd"></div><div id="chips"></div><div id="sld"><input type="range" id="sldi"><b id="sldv"></b></div></div><button class="btn pri" id="cb">Següent</button></div>
<div id="quiz"><div class="box pn"><div id="qbody"><div class="k" id="qk"></div><div id="qbar"></div><div id="qq"></div><div id="qo"></div><div id="qe"></div><button class="btn pri" id="qn">Següent</button></div><div id="qres"></div></div></div>
<div id="fx"></div><div id="scan"><i>⇆</i></div><svg id="ldr"></svg><div class="lb t"></div><div class="lb b"></div><div id="sub"></div><div id="chap"></div><div id="dctl"><button id="dpp">❚❚</button><button id="dnx">Següent ›</button><button id="dsk">Salta</button></div><div id="obs" class="pn min"><div class="oh" id="oh"></div><div id="oinfo"></div><button id="olh">Llista ▾</button><div id="olist"></div></div>`));

  // ── escena ──
  const ST = scene3d($('c'), Object.assign({ img: null, bloom: .25, exposure: .95 }, o.scene || {}));
  const { renderer, scene, camera, controls, composer, fitDist } = ST;
  controls.minPolarAngle = .2; controls.maxPolarAngle = o.maxPolar ?? 1.45; controls.autoRotateSpeed = .5;
  const K = kit(scene), { W, M, mesh } = K;
  const { tween, camTo, wait, run } = animator(camera, controls);
  const portrait = () => innerWidth < innerHeight;
  if (o.bg !== undefined) scene.background = new THREE.Color(o.bg);
  const R = Object.assign({}, ST, K, { tween, camTo, wait, V, THREE, portrait, info: o.info || {}, objs: {}, frames: [], resets: [], posts: [], view: o.view });

  // ── càmera ──
  const VIEW = o.view || { t: V(0, 1, 0), r: 4, dir: V(0, .5, 1) };
  R.cam = (c = VIEW, ms = 1000) => (R.followObj = null, camTo(c.t, fitDist(c.r), ms, c.dir || VIEW.dir));
  R.viewAll = (ms) => R.cam(VIEW, ms);
  R.focus = (k, r = 1.2, ms = 900, dir) => { const ob = R.objs[k]; R.followObj = null; const p = new THREE.Vector3(); (ob.userData.anchor || ob).getWorldPosition(p); return camTo(p, fitDist(r), ms, dir).then(() => { if (ob.userData.follow) R.followObj = ob; }); };
  R.on = fn => R.frames.push(fn); R.onReset = fn => R.resets.push(fn);

  // ── parts tocables ──
  R.part = (k, obj, inf) => { R.objs[k] = obj; obj.traverse(m => { if (m.isMesh) m.userData.part = k; }); if (inf) R.info[k] = inf; return obj; };
  const wpos = (ob, dy = 0) => { const p = new THREE.Vector3(); (ob.userData?.anchor || ob).getWorldPosition(p); p.y += dy; return p; };
  R.wpos = wpos;

  // ── etiquetes ──
  const pin = $('pin'), lbl = $('lbl'); let pinObj = null, lblObj = null, pinDy = .4, lblDy = .4;
  R.pin = (ob, t = 'Toca', dy) => { pinObj = ob; pinDy = dy ?? ob.userData.dy ?? .4; pin.dataset.t = t; pin.style.pointerEvents = t === 'Toca' ? '' : 'none'; pin.style.display = 'block'; };
  R.unpin = () => { pinObj = null; pin.style.display = 'none'; };
  R.label = (t, ob, dy) => { lblObj = ob; lblDy = dy ?? ob.userData.dy ?? .4; lbl.innerHTML = t; lbl.style.display = 'block'; };
  R.unlabel = () => { lblObj = null; lbl.style.display = 'none'; };
  pin.onclick = () => { if (pinObj) for (const k in R.objs) if (R.objs[k] === pinObj) tapped(k); };
  const TAGS = [];
  R.tag = (h, col, ob, dy = .5, tmp = true) => { const e = document.createElement('div'); e.className = 'tag'; e.innerHTML = h; e.style.color = col; e.style.borderColor = col; document.body.appendChild(e); const T = { e, ob, dy, tmp }; TAGS.push(T); return T; };
  R.untag = (all) => { for (let i = TAGS.length - 1; i >= 0; i--) if (all || TAGS[i].tmp) { TAGS[i].e.remove(); TAGS.splice(i, 1); } };

  // ── targeta ──
  const card = $('card'), ck = $('ck'), ct = $('ct'), cd = $('cd'), chips = $('chips'), cb = $('cb');
  R.say = (h, bad) => { cd.innerHTML = h || ''; cd.className = h ? 'on' + (bad ? ' bad' : '') : ''; };
  R.ok = h => R.say(`<b>✓</b> ${h}`); R.no = h => R.say(`<b style="color:var(--rd)">✗</b> ${h}`);
  const btn = (txt, fn) => { cb.hidden = false; cb.textContent = txt; cb.onclick = async () => { cb.hidden = true; await fn(); }; };
  R.btn = btn;

  // ── arrossegar ──
  const ray = new THREE.Raycaster(), ndc = e => new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1);
  const plane = new THREE.Plane(V(0, 1, 0), 0), hp = new THREE.Vector3();
  let drag = null, down = null, busy = false, D = null; // D = {items:[obj], y, drop(obj)}
  R.draggable = d => { D = d; }; R.undrag = () => { D = null; };
  const cvs = $('c');
  function hitDrag(e) { if (!D) return null; ray.setFromCamera(ndc(e), camera); let best = null; for (const ob of D.items()) { if (!ob.visible) continue; const d = ray.ray.distanceToPoint(wpos(ob)); const lim = ob.userData.grab ?? .5; if (d < lim && (!best || d < best.d)) best = { ob, d }; } return best && best.ob; }
  cvs.addEventListener('pointerdown', e => {
    down = { x: e.clientX, y: e.clientY }; controls.autoRotate = false; if (busy) return;
    const ob = hitDrag(e); if (!ob) return;
    e.stopImmediatePropagation(); e.preventDefault(); controls.enabled = false; cvs.setPointerCapture(e.pointerId);
    const y = D.y ?? ob.position.y; plane.constant = -y; drag = { ob, y, from: ob.position.clone() }; R.unpin(); D.start?.(ob);
  }, true);
  cvs.addEventListener('pointermove', e => {
    if (!drag) return; ray.setFromCamera(ndc(e), camera);
    if (ray.ray.intersectPlane(plane, hp)) { const p = drag.ob.parent.worldToLocal(hp.clone()); drag.ob.position.x = p.x; drag.ob.position.z = p.z; drag.ob.position.y = drag.y + (D.lift ?? .15); D.move?.(drag.ob); }
  });
  cvs.addEventListener('pointerup', async e => {
    if (drag) { e.stopImmediatePropagation(); controls.enabled = true; const { ob, from } = drag; drag = null; busy = true; try { const r = await D.drop(ob, from); if (r === false) await R.home(ob, from); } finally { busy = false; } return; }
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) { down = null; return; } down = null;
    ray.setFromCamera(ndc(e), camera); const h = ray.intersectObject(scene, true).find(h => h.object.userData.part && h.object.visible);
    if (h) tapped(R.resolvePart ? R.resolvePart(h) : h.object.userData.part); else R.tapVoid?.();
  }, true);
  R.home = (ob, to) => { const p0 = ob.position.clone(); return tween(450, k => ob.position.lerpVectors(p0, to, k)); };
  R.moveTo = (ob, to, ms = 600) => { const p0 = ob.position.clone(); return tween(ms, k => ob.position.lerpVectors(p0, to, k)); };
  R.near = (ob, target, r = 1) => { const a = wpos(ob), b = target.isVector3 ? target : wpos(target); return Math.hypot(a.x - b.x, a.z - b.z) < r; };
  R.isDragging = ob => drag?.ob === ob;

  // ── passos (Mira i Fes comparteixen motor) ──
  let phase = 0, si = 0, LIST = [], stepState = {};
  const done = new Set();
  const sld = $('sld'), sldi = $('sldi'), sldv = $('sldv');
  let pollFn = null;
  function clearStep() { pollFn = null; R.unpin(); R.unlabel(); R.untag(); cb.hidden = true; chips.innerHTML = ''; R.say(''); D = null; sld.classList.remove('on'); sldi.oninput = null; R.tapVoid = null; }
  async function runStep(i) {
    const prev = LIST[si]; if (prev && prev.leave && si !== i) { try { prev.leave(R); } catch (e) { console.error(e); } }
    si = i; const s = LIST[i]; clearStep(); stepState = {};
    const lab = phase === 0 ? (LIST.length > 1 ? `Demostració · ${i + 1} de ${LIST.length}` : 'Síntesi') : `Repte ${i + 1} de ${LIST.length}`;
    ck.textContent = lab; ct.innerHTML = s.t; if (s.d) R.say(s.d);
    if (s.cam) R.cam(s.cam); else if (s.focus) R.focus(s.focus, s.r ?? 1.2); else if (!s.keepCam) R.viewAll();
    if (s.enter) await s.enter(R);
    const next = () => { if (s.after) s.after(R); if (i < LIST.length - 1) runStep(i + 1); else if (LIST.__end) { const f = LIST.__end; LIST.__end = null; if (EX?.outro) { LIST = [EX.outro]; LIST.__end = f; runStep(0); } else f(); } else if (phase === 0) { done.add(0); goPhase(1); } else { done.add(1); goPhase(2); } };
    stepState.next = next;
    const nextTxt = s.nextTxt || (i === LIST.length - 1 ? (phase === 0 ? 'Als reptes →' : 'A l\'avaluació →') : 'Següent');
    stepState.finish = (msg, txt) => { if (msg) R.say(msg); btn(txt || nextTxt, next); };
    if (s.tap) { const ks = [].concat(s.tap); stepState.need = new Set(ks); R.pin(R.objs[ks[0]], 'Toca'); }
    else if (s.sort) setupSort(s);
    else if (s.choice) setupChoice(s);
    else if (s.order) setupOrder(s);
    else if (s.slider) setupSlider(s);
    else if (s.drag) setupDrag(s);
    else if (s.custom) s.custom(R, stepState);
    else btn(s.btn || nextTxt, async () => { if (s.act) await s.act(R); next(); });
  }
  R.step = () => stepState;

  async function tapped(k) {
    const I = R.info[k];
    if (phase === 3) return obsTap(k);
    const s = LIST[si];
    if ((phase === 0 || phase === 1) && s && stepState.need && stepState.need.has(k)) {
      stepState.need.delete(k); R.unpin();
      if (s.zoom !== false) await R.focus(k, s.r ?? I?.r ?? 1.2);
      R.label(I?.n || k, R.objs[k]);
      if (s.onTap) await s.onTap(R, k);
      const msg = (typeof s.ok === 'function' ? s.ok(k) : s.ok) || (I ? `<b>${I.n}.</b> ${I.d || ''}` : '');
      R.say(msg);
      if (stepState.need.size) { const nk = [...stepState.need][0]; setTimeout(() => { if (stepState.need?.has(nk)) R.pin(R.objs[nk], 'Toca'); }, 300); }
      else stepState.finish();
      return;
    }
    if (s?.onAnyTap) return s.onAnyTap(R, k);
    if (I && R.objs[k]) R.label(I.n, R.objs[k]);
  }
  R.tapped = tapped;

  // sort: arrossegar cada objecte a la seva safata
  function setupSort(s) {
    const S = s.sort, left = new Set(S.items.map(x => x.k)); let err = 0;
    const bins = S.bins; R.untag(); for (const b in bins) { if (bins[b].obj) { bins[b].obj.visible = true; R.tag(bins[b].label, bins[b].col, bins[b].obj, bins[b].dy ?? .9); } }
    S.items.forEach(x => { const ob = R.objs[x.k]; ob.visible = true; ob.userData.placed = false; });
    if (S.labels !== false) { /* noms només en tocar */ }
    R.draggable({
      y: S.y, lift: S.lift, items: () => S.items.filter(x => left.has(x.k)).map(x => R.objs[x.k]),
      start: ob => { const k = Object.keys(R.objs).find(k => R.objs[k] === ob); if (R.info[k]) R.label(R.info[k].n, ob); },
      drop: async (ob, from) => {
        const x = S.items.find(x => R.objs[x.k] === ob); let got = null;
        for (const b in bins) if (R.near(ob, bins[b].obj || bins[b].pos, bins[b].r ?? 1)) got = b;
        if (!got) { R.say(S.miss || 'Deixa-ho anar sobre una de les safates.'); return false; }
        const okb = [].concat(x.ans);
        if (!okb.includes(got)) { err++; R.no(x.why || S.why?.(x, got) || 'Aquí no.'); return false; }
        left.delete(x.k); ob.userData.placed = true;
        const B = bins[got]; B.n = (B.n || 0) + 1;
        const dest = S.place ? S.place(B, B.n - 1, ob) : wpos(B.obj || { getWorldPosition: v => v.copy(B.pos) }).add(V(((B.n - 1) % 3 - 1) * (S.gap ?? .45), S.dropY ?? .25, Math.floor((B.n - 1) / 3) * (S.gap ?? .45)));
        await R.moveTo(ob, ob.parent.worldToLocal(dest.clone()), 400);
        R.ok(x.okMsg || `${R.info[x.k]?.n || x.k}: ${B.label.replace(/<[^>]+>/g, '').toLowerCase()}.`);
        if (S.onPlace) await S.onPlace(R, x, got);
        if (!left.size) stepState.finish(S.done ? S.done(err) : `<b>✓ Tot al seu lloc${err ? '' : ' sense cap error'}!</b>`);
      }
    });
    if (S.hint !== false) { const f = S.items[0]; R.pin(R.objs[f.k], 'Arrossega'); }
  }
  // drag: un objecte (o diversos) cap a un destí
  function setupDrag(s) {
    const G = s.drag; const items = [].concat(G.items || G.item); const left = new Set(items);
    R.draggable({
      y: G.y, lift: G.lift, items: () => [...left].map(k => R.objs[k]),
      drop: async (ob, from) => {
        const k = Object.keys(R.objs).find(k => R.objs[k] === ob);
        const tgt = typeof G.to === 'function' ? G.to(k) : G.to;
        const target = typeof tgt === 'string' ? R.objs[tgt] : tgt;
        if (!R.near(ob, target, G.r ?? 1)) { if (G.wrong) { const w = G.wrong(R, k, ob); if (w) R.no(w); else R.say(G.miss || 'Porta-ho fins al lloc marcat.'); } else R.say(G.miss || 'Porta-ho fins al lloc marcat.'); return false; }
        left.delete(k); if (G.onDrop) await G.onDrop(R, k, ob);
        if (!left.size) stepState.finish(G.ok); else { R.pin(R.objs[[...left][0]], 'Arrossega'); }
      }
    });
    R.pin(R.objs[items[0]], 'Arrossega');
  }
  // choice: botons; opcionalment vàries preguntes seguides
  function setupChoice(s) {
    const Cs = Array.isArray(s.choice) ? s.choice : [s.choice]; let qi = 0, err = 0;
    const show = async () => {
      const C = Cs[qi]; if (C.enter) await C.enter(R); if (C.q) ct.innerHTML = C.q + (Cs.length > 1 ? ` <small style="color:var(--mu);font-weight:500">(${qi + 1} de ${Cs.length})</small>` : '');
      R.say(C.d || ''); const opts = C.shuffle === false ? C.o : shuffle(C.o);
      chips.innerHTML = opts.map(x => `<button class="ch" data-x="${x}">${x}</button>`).join('');
      chips.querySelectorAll('.ch').forEach(b => b.onclick = async () => {
        const ok = b.dataset.x === C.a; chips.querySelectorAll('.ch').forEach(x => { x.disabled = true; if (x.dataset.x === C.a) x.classList.add('ok'); }); if (!ok) { b.classList.add('no'); err++; }
        R.say(`<b style="color:${ok ? 'var(--gr)' : 'var(--rd)'}">${ok ? '✓ Correcte!' : '✗ No.'}</b> ${C.e || ''}`);
        if (C.after) await C.after(R, ok);
        if (qi < Cs.length - 1) btn('Següent →', () => { qi++; show(); }); else stepState.finish();
      });
    };
    show();
  }
  // order: tocar en l'ordre correcte
  function setupOrder(s) {
    const O = s.order, good = O.items; let pos = 0;
    chips.innerHTML = shuffle(good).map(x => `<button class="ch" data-x="${x}">${x}</button>`).join('');
    chips.querySelectorAll('.ch').forEach(b => b.onclick = async () => {
      if (b.dataset.x === good[pos]) { b.classList.add('ok'); b.disabled = true; b.textContent = `${pos + 1}. ${b.dataset.x}`; if (O.onStep) await O.onStep(R, pos, good[pos]); pos++; R.say(''); if (pos === good.length) stepState.finish(O.ok || '<b>✓ Ordre correcte!</b>'); }
      else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); R.no(O.why ? O.why(pos, b.dataset.x) : `Abans de «${b.dataset.x}» va una altra cosa.`); }
    });
  }
  // slider: moure un control fins a l'objectiu
  function setupSlider(s) {
    const L = s.slider; sld.classList.add('on'); sldi.min = L.min; sldi.max = L.max; sldi.step = L.step ?? 1; sldi.value = L.val ?? L.min;
    let won = false;
    const upd = () => { const v = +sldi.value; sldv.textContent = L.fmt ? L.fmt(v) : v; L.on(R, v); if (!won && L.goal && L.goal(v)) { won = true; stepState.finish(typeof L.ok === 'function' ? L.ok(v) : L.ok); } };
    sldi.oninput = upd; upd(); if (L.poll !== false) pollFn = () => { if (!won && L.goal && L.goal(+sldi.value)) { won = true; stepState.finish(typeof L.ok === 'function' ? L.ok(+sldi.value) : L.ok); } };
    if (!L.goal) btn(s.nextTxt || 'Següent', stepState.next);
  }



  // ── fons fotogràfic real (panorames CC0 de Poly Haven) ──
  const PANO = { t1: { sala5: 'studio2' }, t2: { sala2: 'hall', sala3: 'quarry', sala4: 'sunset', sala5: 'city' }, t3: { sala1: 'field', sala3: 'river', sala4: 'beach', sala5: 'city' },
    t5: { sala2: 'studio', sala4: 'studio2', sala5: 'field' }, t6: { sala1: 'studio2', sala2: 'lobe', sala3: 'field', sala4: 'studio', sala5: 'field' },
    t7: { sala1: 'beach', sala3: 'studio2', sala4: 'field', sala5: 'hall' }, t8: { sala1: 'studio', sala2: 'studio2', sala3: 'quarry', sala4: 'sunset', sala5: 'hall' } };
  const pano = o.pano ?? PANO[U]?.[o.sala];
  R.pano = pano; if (pano) scene.userData.pano = true;
  if (pano) new THREE.TextureLoader().load(`../../assets/pano/${pano}.jpg`, t => {
    t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; scene.background = t; scene.backgroundBlurriness = o.panoBlur ?? .06; scene.backgroundIntensity = o.panoInt ?? .85;
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; scene.environmentIntensity = .75; pm.dispose();
    // la boira agafa el color de l'horitzó perquè el terra es fongui amb la foto
    const im = t.image, cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 64, 32); const d = g.getImageData(0, 15, 64, 3).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4;
    const hc = new THREE.Color(r / n / 255, gg / n / 255, b / n / 255); hc.convertSRGBToLinear(); if (scene.fog) scene.fog.color.copy(hc); else scene.fog = new THREE.Fog(hc, 8, 30);
    R.panoColor = hc; });

  // ── Explora: tres maneres (A punts+fitxa · B escàner · C documental) ──
  const strip = h => String(h || '').replace(/^\s*<b>[^<]*<\/b>\s*/, '').trim();
  const okText = (st, k) => strip(typeof st.ok === 'function' ? st.ok(k) : st.ok);
  const plain = h => String(h || '').replace(/<[^>]+>/g, '');
  function exploreModel() {
    const L = R.mira || o.mira || []; const items = [], extra = []; let intro = null, outro = null;
    L.forEach((st, i) => { if (st.tap) [].concat(st.tap).forEach(k => items.push({ k, st, n: R.info[k]?.n || k, g: R.info[k]?.g || '', tx: okText(st, k) || R.info[k]?.d || '' }));
      else if (st.custom || st.drag || st.slider || st.sort || st.choice || st.order) extra.push(st);
      else if (!intro && i === 0) intro = st; else outro = st; });
    return { items, extra, intro, outro };
  }
  const MODE = o.explore || ['A', 'C', 'B'][(parseInt(U.replace(/\D/g, '')) + parseInt(o.sala.replace(/\D/g, ''))) % 3];
  R.exploreMode = MODE;
  let EX = null, exCur = null;
  const fx = $('fx'), scan = $('scan'), ldr = $('ldr'), sub = $('sub'), chap = $('chap'), dctl = $('dctl');
  function exClean() { if (exCur?.st?.leave) try { exCur.st.leave(R); } catch (e) { } exCur = null; fx.classList.remove('on'); document.querySelectorAll('.hs,.sl').forEach(e => e.remove()); scan.style.display = 'none'; ldr.innerHTML = ''; document.querySelectorAll('.lb').forEach(e => e.style.display = 'none'); sub.style.display = 'none'; chap.style.display = 'none'; dctl.style.display = 'none'; R.posts = R.posts.filter(f => !f.ex); docT = null; R.unlabel(); }
  R.exClean = exClean;
  async function openItem(it) { if (exCur && exCur !== it && exCur.st.leave && exCur.st !== it.st) try { exCur.st.leave(R); } catch (e) { } if (it.st.enter && exCur?.st !== it.st) await it.st.enter(R); exCur = it; it.seen = true;
    if (it.st.cam) R.cam(it.st.cam); else R.focus(it.k, it.st.r ?? R.info[it.k]?.r ?? 1.3); }
  function exFinish() { exClean(); const after = () => { done.add(0); goPhase(1); };
    if (EX.extra.length) { LIST = EX.extra; card.style.display = ''; phase = 0; si = 0; LIST.__end = after; runStep(0); } else if (EX.outro) { card.style.display = ''; LIST = [EX.outro]; si = 0; runStep(0); } else after(); }
  // A · punts + fitxa
  function startA() { const items = EX.items; const hs = items.map((it, i) => { const e = document.createElement('div'); e.className = 'hs'; e.onclick = () => showA(i); document.body.appendChild(e); it.el = e; return e; });
    const f = () => items.forEach(it => { const ob = R.objs[it.k]; if (!ob) return; placeEl(it.el, wpos(ob, (ob.userData.dy ?? .3) * .35), camera); it.el.style.display = 'block'; }); f.ex = true; R.posts.push(f);
    fx.classList.add('on'); fx.innerHTML = `<div class="kk">Exploració</div><h3>${o.title}</h3><div class="intro">${EX.intro ? `${EX.intro.t}${EX.intro.d ? '<br><br>' + EX.intro.d : ''}` : ''}<br><br><span style="color:#8a97a3">Hi ha <b style="color:#fff">${items.length}</b> punts marcats al model. Obre'ls en l'ordre que vulguis; pots girar i apropar el model.</span></div><div class="sp"></div>${navA()}`; bindNavA(); }
  const navA = () => { const n = EX.items.filter(x => x.seen).length, all = n === EX.items.length; return `<div class="nav"><span><b>${n}</b> / ${EX.items.length} explorats</span><button class="go" id="fxgo" ${all ? '' : 'disabled'}>${all ? 'Continua →' : 'Explora-ho tot'}</button></div>`; };
  const bindNavA = () => { const b = $('fxgo'); if (b && !b.disabled) b.onclick = exFinish; };
  async function showA(i) { const it = EX.items[i]; EX.items.forEach(x => x.el.classList.toggle('cur', x === it)); await openItem(it); it.el.classList.add('seen');
    fx.innerHTML = `<div class="kk">${it.g || 'Estructura'}</div><h3>${it.n}</h3><div class="tx">${it.tx}</div><div class="sp"></div>${navA()}`; bindNavA(); }
  // B · escàner amb etiquetes
  function startB() { const items = EX.items; let sx = innerWidth * .18;
    items.forEach((it, i) => { const e = document.createElement('div'); e.className = 'sl'; e.innerHTML = `${it.n}${it.g ? `<small>${it.g}</small>` : ''}`; e.onclick = () => showB(i); document.body.appendChild(e); it.el = e; });
    scan.style.display = 'block'; const setX = x => { sx = Math.max(10, Math.min(innerWidth - 10, x)); scan.style.left = sx + 'px'; }; setX(sx);
    scan.onpointerdown = e => { scan.setPointerCapture(e.pointerId); scan.onpointermove = ev => setX(ev.clientX); }; scan.onpointerup = () => scan.onpointermove = null;
    const f = () => { const c = new THREE.Vector3(); let svg = ''; const W2 = innerWidth / 2, H2 = innerHeight / 2;
      const P = []; items.forEach((it, i) => { const ob = R.objs[it.k]; if (!ob) return; c.copy(wpos(ob, (ob.userData.dy ?? .3) * .35)).project(camera); const px = (c.x + 1) * W2, py = (1 - c.y) * H2; const vis = px < sx && c.z < 1;
        if (vis && !it.seen) { it.seen = true; tickB(); } it.el.style.display = vis ? 'block' : 'none'; if (vis) P.push({ it, px, py, side: px < W2 * (innerWidth > 820 ? .8 : 1) ? -1 : 1 }); });
      const rightLim = innerWidth > 820 ? innerWidth - 420 : innerWidth - 12; const minY = 70, maxY = innerWidth > 820 ? innerHeight - 40 : innerHeight * .52;
      for (const sd of [-1, 1]) { const G = P.filter(q => q.side === sd).sort((a, b) => a.py - b.py); let y = minY; G.forEach(q => { q.ly = Math.max(y, Math.min(maxY, q.py - 20)); y = q.ly + 40; }); }
      P.forEach(q => { const w = q.it.el.offsetWidth || 110; const lx = q.side < 0 ? Math.max(10, q.px - 150 - w * .2) : Math.min(rightLim - w, q.px + 90); q.it.el.style.left = lx + 'px'; q.it.el.style.top = q.ly + 'px'; const ax = q.side < 0 ? lx + w + 4 : lx - 4;
        svg += `<circle cx="${q.px}" cy="${q.py}" r="4" fill="#9ad8ff"/><polyline points="${q.px},${q.py} ${ax},${q.ly + 10}" stroke="#9ad8ff" stroke-width="1.5" fill="none"/>`; });
      ldr.innerHTML = svg; }; f.ex = true; R.posts.push(f);
    fx.classList.add('on'); fx.innerHTML = `<div class="kk">Escàner</div><h3>${o.title}</h3><div class="intro">${EX.intro ? EX.intro.t : ''}<br><br><span style="color:#8a97a3">Arrossega la línia blava cap a la dreta: l'escàner identifica cada estructura. Toca una etiqueta per llegir-ne la fitxa.</span></div><div class="sp"></div>${navB()}`; bindNavA();
    if (o.layers) { const seg = document.createElement('div'); seg.className = 'sl'; }
  }
  const navB = () => { const n = EX.items.filter(x => x.seen).length, all = n === EX.items.length; return `<div class="nav"><span><b>${n}</b> / ${EX.items.length} identificats</span><button class="go" id="fxgo" ${all ? '' : 'disabled'}>${all ? 'Continua →' : 'Escaneja-ho tot'}</button></div>`; };
  function tickB() { const nv = fx.querySelector('.nav'); if (nv) { nv.outerHTML = navB(); bindNavA(); } }
  async function showB(i) { const it = EX.items[i]; EX.items.forEach(x => x.el.classList.toggle('cur', x === it)); await openItem(it); fx.innerHTML = `<div class="kk">${it.g || 'Estructura'}</div><h3>${it.n}</h3><div class="tx">${it.tx}</div><div class="sp"></div>${navB()}`; bindNavA(); }
  // C · documental amb capítols
  let docT = null, docPause = false, docI = 0, docSeq = [];
  function startC() { docSeq = []; (R.mira || o.mira || []).forEach(st => { if (st.tap) [].concat(st.tap).forEach(k => docSeq.push({ st, k, n: R.info[k]?.n || k, tx: okText(st, k) || R.info[k]?.d })); else if (!(st.custom || st.drag || st.slider || st.sort || st.choice || st.order)) docSeq.push({ st, n: null, tx: `${st.t}${st.d ? ' ' + st.d : ''}` }); });
    document.querySelectorAll('.lb').forEach(e => e.style.display = 'block'); sub.style.display = 'block'; chap.style.display = 'flex'; dctl.style.display = 'flex'; card.style.display = 'none';
    const chs = docSeq.filter(x => x.n); chap.innerHTML = chs.map((x, i) => `<div data-i="${docSeq.indexOf(x)}"><i><u></u></i>${String(i + 1).padStart(2, '0')} ${x.n}</div>`).join('');
    chap.querySelectorAll('div').forEach(d => d.onclick = () => docGo(+d.dataset.i));
    $('dpp').onclick = () => { docPause = !docPause; $('dpp').textContent = docPause ? '▶' : '❚❚'; }; $('dnx').onclick = () => docGo(docI + 1); $('dsk').onclick = () => { docI = docSeq.length; exFinish(); };
    const f = () => { if (!docT || docPause) return; const p = Math.min(1, (performance.now() - docT.t0) / docT.ms); const cur = chap.querySelector(`div[data-i="${docI}"] u`); if (cur) cur.style.width = (p * 100) + '%'; if (p >= 1) { docT = null; docGo(docI + 1); } };
    f.ex = true; R.posts.push(f); docGo(0); }
  async function docGo(i) { if (i >= docSeq.length) return exFinish(); docI = i; const it = docSeq[i]; docT = null;
    chap.querySelectorAll('div').forEach(d => { const j = +d.dataset.i; d.classList.toggle('on', j === i); d.classList.toggle('dn', j < i); });
    if (it.k) { await openItem({ k: it.k, st: it.st }); R.label(it.n, R.objs[it.k]); } else { R.unlabel(); if (it.st.cam) R.cam(it.st.cam); else R.viewAll(); if (it.st.enter) await it.st.enter(R); }
    sub.innerHTML = `${it.n ? `<small>${it.n}</small>` : ''}${it.tx}`; const ms = Math.max(4500, plain(it.tx).length * 65); docT = { t0: performance.now(), ms }; }
  // ruta de pauses: quan s'acaben les fitxes, demostracions (si n'hi ha) i síntesi
  function startExplore() { EX = exploreModel(); exClean(); card.style.display = 'none'; if (innerWidth > 820) { ST.S.shiftX = MODE === 'C' ? 0 : 190; ST.layout(); } R.viewAll(900); controls.autoRotate = false;
    if (!EX.items.length) { card.style.display = ''; LIST = R.mira || o.mira; si = 0; runStep(0); return; }
    if (MODE === 'A') startA(); else if (MODE === 'B') startB(); else startC(); }

  // ── Comprova ──
  let QS = []; let qi = 0, score = 0;
  function startQuiz() { QS = R.quiz || o.quiz || []; setPhase(2); if (innerWidth > 820) { ST.S.shiftX = -Math.round(innerWidth * .2); ST.layout(); } R.viewAll(800); controls.autoRotate = true; $('quiz').classList.add('on'); $('qbody').style.display = ''; $('qres').style.display = 'none'; qi = 0; score = 0; ask(); }
  function ask() {
    const Q = QS[qi]; $('qk').textContent = `Avaluació · ${qi + 1} de ${QS.length}`; $('qbar').innerHTML = QS.map((_, j) => `<i class="${j < qi ? 'd' : j === qi ? 'c' : ''}"></i>`).join(''); $('qq').textContent = Q.q; $('qe').style.display = 'none'; $('qn').style.display = 'none';
    const opts = Q.keep ? Q.o.map((t, i) => [t, i]) : shuffle(Q.o.map((t, i) => [t, i]));
    $('qo').innerHTML = opts.map(([t, i], j) => `<button data-i="${i}"><span class="l">${'ABCDE'[j]}</span><span>${t}</span></button>`).join('');
    $('qo').querySelectorAll('button').forEach(b => b.onclick = () => { const i = +b.dataset.i, ok = i === Q.a; if (ok) score++; $('qo').querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === Q.a) x.classList.add('ok'); }); if (!ok) b.classList.add('no'); $('qe').innerHTML = `<b style="color:${ok ? 'var(--gr)' : 'var(--rd)'}">${ok ? '✓ Correcte!' : '✗ No és ben bé així.'}</b> ${Q.e}`; $('qe').style.display = 'block'; $('qn').style.display = 'inline-block'; $('qn').textContent = qi < QS.length - 1 ? 'Següent' : 'Veure el resultat'; });
  }
  $('qn').onclick = () => { if (qi < QS.length - 1) { qi++; ask(); } else endQuiz(); };
  function endQuiz() {
    const ok = score >= Math.ceil(QS.length * 2 / 3); let extra = '';
    if (ok) { done.add(2); setPhase(2); const r = salaSuperada(U, o.sala); extra = r.nou ? `<p style="color:#e9c46a;font-weight:600;margin:-8px 0 20px">Has guanyat el segell Lab 3D del ${UN}!</p>` : ''; }
    $('qbody').style.display = 'none'; const q = $('qres'); q.style.display = 'block';
    q.innerHTML = `<div class="rs">${ok ? '<div class="seal">✓</div>' : ''}<div class="k" style="color:#e9c46a;letter-spacing:.24em">Resultat</div><h2>${score}<span style="opacity:.45"> / ${QS.length}</span></h2><p class="rp">${ok ? 'Repte superat. Has demostrat que ho entens.' : `Calen ${Math.ceil(QS.length * 2 / 3)} encerts per superar la sala. Revisa i torna-ho a provar.`}</p>${extra}<div class="rb"><a class="btn pri" style="text-decoration:none" href="index.html">Tornar al ${UN}</a><button class="btn" id="rq">Torna-ho a provar</button><button class="btn" id="ro">Exploració lliure</button></div></div>`;
    $('rq').onclick = () => goPhase(2); $('ro').onclick = () => goPhase(3);
  }

  // ── Observa ──
  const obs = $('obs'); let OB = {}, otype = 0;
  function startObs() {
    OB = R.obs || o.obs || {}; setPhase(3); obs.classList.add('on'); obs.classList.toggle('min', innerWidth <= 820);
    if (innerWidth > 820) { ST.S.shiftX = 170; ST.layout(); }
    const types = OB.types || [];
    $('oh').style.display = types.length > 1 ? '' : 'none';
    $('oh').innerHTML = `<div class="seg3">${types.map((t, i) => `<button data-i="${i}">${t.n}</button>`).join('')}</div>`;
    $('oh').querySelectorAll('button').forEach(b => b.onclick = () => obsType(+b.dataset.i));
    obsType(0);
  }
  async function obsType(i) {
    otype = i; const T = (OB.types || [])[i] || {}; R.unlabel(); R.untag();
    $('oh').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    if (T.enter) await T.enter(R); else if (OB.enter) await OB.enter(R);
    if (T.cam) R.cam(T.cam); else R.viewAll();
    const keys = T.list || OB.list || Object.keys(R.info).filter(k => R.objs[k]);
    $('olist').innerHTML = keys.map(k => `<button data-k="${k}"><span class="sw" style="background:${R.info[k]?.col || 'var(--te)'}"></span>${R.info[k]?.n || k}</button>`).join('');
    $('olist').querySelectorAll('button').forEach(b => b.onclick = () => obsTap(b.dataset.k));
    $('oinfo').innerHTML = `<h3>${T.title || OB.title || o.title}</h3><p>${T.intro || OB.intro || 'Toca una part o tria-la de la llista.'}</p>`;
  }
  async function obsTap(k) {
    const I = R.info[k]; if (!I || !R.objs[k]) return; if (OB.onTap) OB.onTap(R, k);
    R.focus(k, I.r ?? 1.4); R.label(I.n, R.objs[k]);
    $('oinfo').innerHTML = `<h3>${I.n}</h3>${I.g ? `<p><b>${I.g}</b></p>` : ''}<p>${I.d || ''}</p>`;
    $('olist').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); if (innerWidth <= 820) obs.classList.add('min');
  }
  $('olh').onclick = () => obs.classList.toggle('min');

  // ── navegació ──
  function setPhase(p) { phase = p; [0, 1, 2, 3].forEach(i => { $('ph' + i).className = (i === p ? 'on' : '') + (done.has(i) && i !== p ? ' ok' : ''); }); }
  function reset() { const prev = LIST[si]; if (prev?.leave) try { prev.leave(R); } catch (e) { } card.style.display = 'none'; $('quiz').classList.remove('on'); obs.classList.remove('on'); clearStep(); R.untag(true); controls.autoRotate = false; controls.enabled = true; busy = false; drag = null; if (ST.S.shiftX) { ST.S.shiftX = 0; ST.layout(); } R.resets.forEach(f => f(R)); LIST = []; }
  async function goPhase(p) {
    $('cover').classList.add('off'); coverOff(); reset(); exClean(); setPhase(p);
    if (p === 0 && R.exploreMode !== 'classic') { startExplore(); return; }
    if (p === 0 || p === 1) { LIST = p === 0 ? (R.mira || o.mira) : (R.fes || o.fes); card.style.display = ''; si = 0; runStep(0); }
    else if (p === 2) startQuiz(); else startObs();
  }
  [0, 1, 2, 3].forEach(i => $('ph' + i).onclick = () => goPhase(i));
  $('free').onclick = () => goPhase(3);
  $('go').onclick = () => goPhase(0);
  R.goPhase = goPhase; R.runStep = i => runStep(i);

  // ── bucle ──
  let S0 = null; function coverOff() { document.body.classList.remove('cov'); if (S0) { ST.S.shiftX = S0.x; ST.S.shiftY = S0.y; ST.layout(); S0 = null; } }
  R.start = () => {
    document.body.classList.add('cov'); S0 = { x: ST.S.shiftX, y: ST.S.shiftY }; if (innerWidth > 820) ST.S.shiftX = -Math.round(innerWidth * .22); else ST.S.shiftY = .3; ST.layout();
    { const M0 = (R.mira || o.mira || [])[0] || {}; const lead = o.lead || plain(M0.d || M0.t || ''); $('lead').textContent = lead; const nE = (R.mira || o.mira || []).reduce((a, st) => a + (st.tap ? [].concat(st.tap).length : 0), 0), nF = (R.fes || o.fes || []).length;
      $('stats').innerHTML = `<div><b>${nE}</b>${['punts per explorar', 'estructures a escanejar', 'capítols'][['A', 'B', 'C'].indexOf(MODE)] || 'punts'}</div><div><b>${nF}</b>reptes</div><div><b>${Math.round((nE * 1 + nF * 3 + 3) / 1)}′</b>durada aprox.</div>`; }
    setPhase(0); controls.target.copy(VIEW.t); camera.position.copy(VIEW.t).addScaledVector(VIEW.dir.clone().normalize(), fitDist(VIEW.r) * 1.1); controls.autoRotate = true;
    const clock = new THREE.Clock(); let tp = 0;
    renderer.setAnimationLoop(() => {
      const t = clock.getElapsedTime(), dt = Math.min(.05, t - tp); tp = t; run();
      for (const f of R.frames) f(dt, t);
      if (pollFn) pollFn();
      if (scene.fog && scene.fog.isFog) { const d = camera.position.distanceTo(controls.target); scene.fog.near = d * 1.3 + 4; scene.fog.far = d * 2.6 + 14; }
      if (R.followObj) { const p = wpos(R.followObj), d = p.sub(controls.target); controls.target.add(d); camera.position.add(d); }
      controls.update();
      if (pinObj) placeEl(pin, wpos(pinObj, pinDy), camera);
      if (lblObj) placeEl(lbl, wpos(lblObj, lblDy), camera);
      for (const T of TAGS) { T.e.style.display = 'block'; placeEl(T.e, wpos(T.ob, T.dy), camera); }
      composer.render();
      for (const f of R.posts) f();
    });
    window.lab = R;
  };
  return R;
}

/* ───────── utilitats de modelatge ───────── */
// textura de canvas
export function canvasTex(w, h, draw, srgb = true) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
// taula de laboratori senzilla
export function labTable(R, { w = 8, d = 5, y = 0, col = 0x2a3a3c } = {}) {
  const top = R.mesh(null, new THREE.BoxGeometry(w, .12, d), { color: col, roughness: .55, clearcoat: .3 }); top.position.y = y - .06; top.receiveShadow = true; return top;
}
// safata / plataforma etiquetada (per a sort)
export function tray(R, x, z, col, { w = 1.8, d = 1.4, y = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); R.W.add(g);
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, .08, d), new THREE.MeshPhysicalMaterial({ color: 0x0d2226, roughness: .5, clearcoat: .4 })); base.position.y = .04; base.receiveShadow = true; g.add(base);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(w + .08, .1, d + .08), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .55 })); rim.position.y = .02; g.add(rim);
  return g;
}
// pedestal rodó
export function pedestal(R, x, z, { r = .55, h = .5, col = 0x1c2d30 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); R.W.add(g);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 48), new THREE.MeshPhysicalMaterial({ color: col, roughness: .35, clearcoat: .6 })); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; g.add(m);
  g.userData.top = h; return g;
}
// grup amb punt d'ancoratge per a etiquetes
export function grp(R, parent) { const g = new THREE.Group(); (parent || R.W).add(g); return g; }
