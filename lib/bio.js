// Bio·Lab 1r ESO · dades compartides i progrés
// Prototip: el progrés es guarda al navegador. Més endavant es connectarà al Firebase d'Explora.
export const UNITATS = [
  { id: 't1', n: 1, nom: "La Terra a l'Univers", curt: 'Univers', ala: 'planeta', fet: true, url: 'labs/t1/index.html' },
  { id: 't2', n: 2, nom: 'La geosfera', curt: 'Geosfera', ala: 'planeta', fet: true, url: 'labs/t2/index.html' },
  { id: 't3', n: 3, nom: "L'atmosfera i la hidrosfera", curt: 'Atmosfera i hidrosfera', ala: 'planeta', fet: true, url: 'labs/t3/index.html' },
  { id: 't4', n: 4, nom: 'La biosfera', curt: 'Biosfera', ala: 'vida', fet: true, url: 'labs/t4/index.html' },
  { id: 't5', n: 5, nom: 'Moneres, protoctists i fongs', curt: 'Microorganismes', ala: 'vida', fet: true, url: 'labs/t5/index.html' },
  { id: 't6', n: 6, nom: 'Les plantes', curt: 'Plantes', ala: 'vida', fet: true, url: 'labs/t6/index.html' },
  { id: 't7', n: 7, nom: 'Els animals invertebrats', curt: 'Invertebrats', ala: 'vida', fet: true, url: 'labs/t7/index.html' },
  { id: 't8', n: 8, nom: 'Els animals vertebrats', curt: 'Vertebrats', ala: 'vida', fet: true, url: 'labs/t8/index.html' },
];
export const PASSOS = [
  { id: 'esq', nom: 'Esquemes' },
  { id: 'jocs', nom: 'Jocs' },
  { id: 'lab', nom: 'Lab 3D' },
];
const K = 'biolab1eso';
function load() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
function save(d) { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }
export function usuari() { return load().usuari || null; }
// Esborra tot el progrés d'aquest navegador (ordinadors compartits: un altre alumne comença net)
export function esborraProgres() { try { localStorage.removeItem(K); } catch (e) {} }
export function setUsuari(u) { const d = load(); d.usuari = u; save(d); }
export function segells() { return load().segells || {}; }
export function teSegell(u, p) { return !!(segells()[u] || {})[p]; }
export function posaSegell(u, p) {
  const d = load(); d.segells = d.segells || {}; d.segells[u] = d.segells[u] || {};
  const nou = !d.segells[u][p]; d.segells[u][p] = true; save(d); return nou;
}
export function totalSegells() { let t = 0; const s = segells(); for (const u in s) for (const p in s[u]) if (s[u][p]) t++; return t; }

// progrés detallat (estacions de jocs, esquemes vistos, reptes de sales)
export function get(k, def) { const d = load(); return d[k] ?? def; }
export function put(k, v) { const d = load(); d[k] = v; save(d); }
// Repte d'una sala superat; amb `cal` sales superades es dona el segell Lab 3D
export function salaSuperada(u, sala, cal = 3) {
  const k = u + '_reptes', r = get(k, {}); r[sala] = true; put(k, r);
  const n = Object.values(r).filter(Boolean).length;
  const nou = n >= cal ? posaSegell(u, 'lab') : false;
  return { n, nou };
}
// Estació de jocs acabada amb un percentatge. El segell Jocs demana `cal` CATEGORIES
// diferents superades (>= 70 %), no `cal` estacions qualssevol: `categories` és la
// competència de cada estació (en el mateix ordre que els índexs guardats), de manera
// que el progrés antic també es compta bé. Retorna { n: categories, total: estacions, nou }.
export function estacioFeta(u, idx, pct, categories = [], cal = 3) {
  const k = u + '_jocs', r = get(k, {}); r[idx] = Math.max(r[idx] || 0, pct); put(k, r);
  const fetes = Object.keys(r).filter(i => r[i] >= 70);
  const cats = new Set(fetes.map(i => categories[i]).filter(Boolean));
  const n = cats.size;
  const nou = n >= cal ? posaSegell(u, 'jocs') : false;
  return { n, total: fetes.length, nou };
}
