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
<div id="cover"><div class="in"><div class="k">${UN.replace('T', 'T')} · ${o.unitName || ''}</div><h1>${o.title}</h1><div class="how">
${['Mira', 'Fes', 'Comprova', 'Observa'].map((n, i) => `<button data-p="${i}"><b><i>${i + 1}</i>${n}</b><small>${how[i]}</small></button>`).join('')}
</div><button class="btn pri" id="go">Comença</button></div></div>
<a class="btn pn" id="back" href="index.html">← ${UN}</a>
<div id="phases" class="pn">${['Mira', 'Fes', 'Comprova', 'Observa'].map((n, i) => `<span id="ph${i}"><i>${i + 1}</i>${n}</span>`).join('')}</div>
<div id="pin" data-t="Toca"></div><div id="lbl"></div>
<div id="card" class="pn"><div class="tx"><div id="ck"></div><div id="ct"></div><div id="cd"></div><div id="chips"></div><div id="sld"><input type="range" id="sldi"><b id="sldv"></b></div></div><button class="btn pri" id="cb">Següent</button></div>
<div id="quiz"><div class="box pn"><div id="qbody"><div class="k" id="qk"></div><div id="qq"></div><div id="qo"></div><div id="qe"></div><button class="btn pri" id="qn">Següent</button></div><div id="qres"></div></div></div>
<div id="obs" class="pn min"><div class="oh" id="oh"></div><div id="oinfo"></div><button id="olh">Llista ▾</button><div id="olist"></div></div>`));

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
    const lab = phase === 0 ? `Mira · pas ${i + 1} de ${LIST.length}` : `Fes · repte ${i + 1} de ${LIST.length}`;
    ck.textContent = lab; ct.innerHTML = s.t; if (s.d) R.say(s.d);
    if (s.cam) R.cam(s.cam); else if (s.focus) R.focus(s.focus, s.r ?? 1.2); else if (!s.keepCam) R.viewAll();
    if (s.enter) await s.enter(R);
    const next = () => { if (s.after) s.after(R); if (i < LIST.length - 1) runStep(i + 1); else if (phase === 0) { done.add(0); goPhase(1); } else { done.add(1); goPhase(2); } };
    stepState.next = next;
    const nextTxt = s.nextTxt || (i === LIST.length - 1 ? (phase === 0 ? 'Anem als reptes →' : 'Anem a comprovar →') : 'Següent');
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

  // ── Comprova ──
  let QS = []; let qi = 0, score = 0;
  function startQuiz() { QS = R.quiz || o.quiz || []; setPhase(2); R.viewAll(800); controls.autoRotate = true; $('quiz').classList.add('on'); $('qbody').style.display = ''; $('qres').style.display = 'none'; qi = 0; score = 0; ask(); }
  function ask() {
    const Q = QS[qi]; $('qk').textContent = `Comprova · pregunta ${qi + 1} de ${QS.length}`; $('qq').textContent = Q.q; $('qe').style.display = 'none'; $('qn').style.display = 'none';
    const opts = Q.keep ? Q.o.map((t, i) => [t, i]) : shuffle(Q.o.map((t, i) => [t, i]));
    $('qo').innerHTML = opts.map(([t, i]) => `<button data-i="${i}">${t}</button>`).join('');
    $('qo').querySelectorAll('button').forEach(b => b.onclick = () => { const i = +b.dataset.i, ok = i === Q.a; if (ok) score++; $('qo').querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === Q.a) x.classList.add('ok'); }); if (!ok) b.classList.add('no'); $('qe').innerHTML = `<b style="color:${ok ? 'var(--gr)' : 'var(--rd)'}">${ok ? '✓ Correcte!' : '✗ No és ben bé així.'}</b> ${Q.e}`; $('qe').style.display = 'block'; $('qn').style.display = 'inline-block'; $('qn').textContent = qi < QS.length - 1 ? 'Següent' : 'Veure el resultat'; });
  }
  $('qn').onclick = () => { if (qi < QS.length - 1) { qi++; ask(); } else endQuiz(); };
  function endQuiz() {
    const ok = score >= Math.ceil(QS.length * 2 / 3); let extra = '';
    if (ok) { done.add(2); setPhase(2); const r = salaSuperada(U, o.sala); extra = r.nou ? `<p style="color:var(--am);font-weight:700">Has guanyat el segell Lab 3D del ${UN}!</p>` : ''; }
    $('qbody').style.display = 'none'; const q = $('qres'); q.style.display = 'block';
    q.innerHTML = `<div style="text-align:center">${ok ? '<div class="seal">✓</div>' : ''}<div class="k">Resultat</div><h2 style="margin:6px 0;font-size:28px">${score} de ${QS.length} encerts</h2><p style="color:#d7eeea;font-size:17px;margin:0 0 14px">${ok ? 'Repte superat.' : `Necessites ${Math.ceil(QS.length * 2 / 3)} encerts. Torna-ho a provar!`}</p>${extra}<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn" id="rq">Torna-ho a provar</button><button class="btn" id="ro">Observa lliurement</button><a class="btn pri" style="text-decoration:none" href="index.html">Tornar al ${UN}</a></div></div>`;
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
    $('cover').classList.add('off'); reset(); setPhase(p);
    if (p === 0 || p === 1) { LIST = p === 0 ? (R.mira || o.mira) : (R.fes || o.fes); card.style.display = ''; si = 0; runStep(0); }
    else if (p === 2) startQuiz(); else startObs();
  }
  [0, 1, 2, 3].forEach(i => $('ph' + i).onclick = () => goPhase(i));
  document.querySelectorAll('#cover .how button').forEach(b => b.onclick = () => goPhase(+b.dataset.p));
  $('go').onclick = () => goPhase(0);
  R.goPhase = goPhase; R.runStep = i => runStep(i);

  // ── bucle ──
  R.start = () => {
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
