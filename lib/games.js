// Mecàniques de joc reutilitzables per a les sales (room.js)
import * as THREE from 'three';
const V = (...a) => new THREE.Vector3(...a);
export const stars = n => `<b style="font-size:22px;color:var(--am)">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</b>`;

/* DETECTIU: identifica la mostra fent poques proves.
   opts: { cases:[{ id, story, opts:[...], ans, key:[testIds], R:{test:text}, win, bad?:{test:text} }], tests:[[id,label]], max:3,
           cam, enter(c), leave(), anim(test, c) (async), sample(c) → Object3D per a l'etiqueta '?', forbidden:{test:msg} } */
export function detectiveSteps(R, o) {
  const max = o.max ?? 3;
  return o.cases.map((c, ci) => ({
    t: `${c.story} <small style="color:var(--mu);font-weight:500">Tens <b>${max} proves</b>.</small>`, cam: o.cam,
    enter: () => o.enter?.(c), leave: () => o.leave?.(c),
    custom: (R, St) => {
      const chips = document.getElementById('chips'); let left = max, keys = 0, pen = 0, busy = false; const log = [];
      if (o.sample) R.tag('?', '#ffc65c', o.sample(c), o.sampleDy ?? .9);
      const draw = () => {
        chips.innerHTML = `<div style="width:100%;font-size:14px;color:var(--mu);margin-bottom:2px">Proves que et queden: <b style="color:var(--am)">${left}</b></div>` + o.tests.map(([k, n]) => `<button class="ch sm" data-k="${k}" ${log.find(l => l[0] === k) || left <= 0 ? 'disabled style="opacity:.45"' : ''}>${n}</button>`).join('') + `<div style="width:100%;font-size:14px;color:var(--mu);margin:8px 0 2px">Quan ho sàpigues, digues què és:</div>` + c.opts.map(x => `<button class="ch sm" data-a="${x}" style="border-color:var(--am)">${x}</button>`).join('');
        chips.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => {
          if (busy || left <= 0) return; const k = b.dataset.k;
          if (o.forbidden?.[k]) { pen++; log.push([k, `<b style="color:var(--rd)">${o.forbidden[k]}</b>`]); R.say(log.map(l => `<div>• ${l[1]}</div>`).join('')); draw(); return; }
          busy = true; left--; if (c.key.includes(k)) keys++; R.say('Fent la prova...'); await o.anim?.(k, c);
          log.push([k, (c.R[k] || '—') + (c.key.includes(k) ? ' <b style="color:var(--gr)">pista clau</b>' : '')]); R.say(log.map(l => `<div>• ${l[1]}</div>`).join('')); busy = false; draw(); });
        chips.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
          if (busy) return; const ok = b.dataset.a === c.ans; o.onSolve?.(c, ok); let st = ok ? (keys >= 2 ? 3 : keys === 1 ? 2 : 1) : 0; st = Math.max(0, st - pen);
          chips.innerHTML = ok ? '' : '<button class="ch" id="detRetry">↻ Torna a investigar</button>';
          if (!ok) document.getElementById('detRetry').onclick = () => R.runStep(R.fes.indexOf(R.fes.find(s => s._case === c)));
          St.finish(`${stars(st)}<br>${ok ? '<b style="color:var(--gr)">Cas resolt!</b> ' + c.win + (keys < 2 && !pen ? ' <i>Amb proves més ben triades hauries tingut més estrelles.</i>' : '') : `<b style="color:var(--rd)">No és ${b.dataset.a.toLowerCase()}.</b> ${c.bad?.[b.dataset.a] || 'Torna a mirar les pistes.'}`}`, ci < o.cases.length - 1 ? 'Cas següent →' : 'Següent →'); });
      };
      draw();
    }, _case: c }));
}

/* Finestra circular de microscopi (2D) per mostrar el que es veu a les proves */
export function microView() {
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;right:16px;top:70px;z-index:8;width:min(240px,42vw);aspect-ratio:1;border-radius:50%;border:4px solid #2a3438;box-shadow:0 0 0 2px var(--te);overflow:hidden;display:none;background:#e8efe0';
  const cv = document.createElement('canvas'); cv.width = cv.height = 320; cv.style.cssText = 'width:100%;height:100%'; box.appendChild(cv);
  const lab = document.createElement('div'); lab.style.cssText = 'position:fixed;right:16px;top:calc(70px + min(240px,42vw) + 6px);width:min(240px,42vw);text-align:center;z-index:8;font-weight:700;font-size:14px;color:var(--te);display:none'; document.body.appendChild(box); document.body.appendChild(lab);
  const g = cv.getContext('2d');
  return { g, show(draw, label) { g.clearRect(0, 0, 320, 320); const gr = g.createRadialGradient(160, 160, 20, 160, 160, 170); gr.addColorStop(0, '#f6f4e8'); gr.addColorStop(1, '#c8d0c0'); g.fillStyle = gr; g.fillRect(0, 0, 320, 320); draw(g); box.style.display = 'block'; lab.style.display = 'block'; lab.textContent = label || ''; }, hide() { box.style.display = 'none'; lab.style.display = 'none'; } };
}

/* HUD superior per a jocs amb temps/marcadors */
export function hud() {
  const el = document.createElement('div'); el.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:9;display:none;gap:16px;padding:8px 16px;border-radius:14px;background:rgba(4,16,14,.88);border:2px solid var(--te);font-weight:700;font-size:16px;color:#e8fff9;pointer-events:none;white-space:nowrap'; document.body.appendChild(el);
  return { el, set(h) { el.innerHTML = h; }, show() { el.style.display = 'flex'; }, hide() { el.style.display = 'none'; } };
}
/* Tocar objectes 3D concrets (sense interferir amb el gir de càmera si no toques res).
   targets(): array d'Object3D; onHit(obj, point). Només actiu si isOn() */
export function tapPick(R, targets, onHit, isOn) {
  R.renderer.domElement.addEventListener('pointerdown', e => {
    if (!isOn()) return; const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), R.camera);
    const T = targets(); const h = ray.intersectObjects(T, true); if (!h.length) return;
    let o = h[0].object; while (o && !T.includes(o)) o = o.parent; if (!o) return; e.stopImmediatePropagation(); onHit(o, h[0].point);
  }, true);
}
export const retry = (R, step) => { const c = document.getElementById('chips'); c.innerHTML = '<button class="ch" id="again">↻ Torna-ho a provar</button>'; document.getElementById('again').onclick = () => R.runStep(R.fes.indexOf(step)); };
