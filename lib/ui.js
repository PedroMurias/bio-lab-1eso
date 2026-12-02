// Bio·Lab 1r ESO · peces d'interfície comunes
export const $ = id => document.getElementById(id);

const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

// Botó «Amaga els panells»: amaga tot el que tingui la classe .hide
export function eyeToggle(btn) {
  const set = on => { document.body.classList.toggle('clean', on); btn.innerHTML = on ? `${EYE}<span>Mostra els panells</span>` : `${EYE_OFF}<span>Amaga els panells</span>`; };
  btn.onclick = () => set(!document.body.classList.contains('clean'));
  addEventListener('keydown', e => { if ((e.key === 'h' || e.key === 'H') && !/input|textarea/i.test(e.target.tagName)) btn.click(); });
  set(false);
}

// Panell plegable: <div class="sheet"><div class="sh-h">…</div><div class="sh-b">…</div></div>
export function sheet(el, startMin = false) {
  const h = el.querySelector('.sh-h');
  h.onclick = () => el.classList.toggle('min');
  if (startMin) el.classList.add('min');
  return { open: () => el.classList.remove('min'), close: () => el.classList.add('min') };
}

export function toast(html, ms = 2600) {
  let e = $('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.className = 'pn'; document.body.appendChild(e); }
  e.innerHTML = html; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms);
}

export const isMobile = () => innerWidth <= 820;
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[·.]/g, '').replace(/\s+/g, ' ').trim();
