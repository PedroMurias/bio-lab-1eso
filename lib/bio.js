// Bio·Lab 1r ESO · dades compartides i progrés
// Prototip: el progrés es guarda al navegador. Més endavant es connectarà al Firebase d'Explora.
export const UNITATS = [
  { id: 't1', n: 1, nom: "La Terra a l'Univers", curt: 'Univers', ala: 'planeta', fet: false },
  { id: 't2', n: 2, nom: 'La geosfera', curt: 'Geosfera', ala: 'planeta', fet: false },
  { id: 't3', n: 3, nom: "L'atmosfera i la hidrosfera", curt: 'Atmosfera i hidrosfera', ala: 'planeta', fet: false },
  { id: 't4', n: 4, nom: 'La biosfera', curt: 'Biosfera', ala: 'vida', fet: true, url: 'labs/biosfera.html' },
  { id: 't5', n: 5, nom: 'Moneres, protoctists i fongs', curt: 'Microorganismes', ala: 'vida', fet: false },
  { id: 't6', n: 6, nom: 'Les plantes', curt: 'Plantes', ala: 'vida', fet: false },
  { id: 't7', n: 7, nom: 'Els animals invertebrats', curt: 'Invertebrats', ala: 'vida', fet: false },
  { id: 't8', n: 8, nom: 'Els animals vertebrats', curt: 'Vertebrats', ala: 'vida', fet: false },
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
export function setUsuari(u) { const d = load(); d.usuari = u; save(d); }
export function segells() { return load().segells || {}; }
export function teSegell(u, p) { return !!(segells()[u] || {})[p]; }
export function posaSegell(u, p) {
  const d = load(); d.segells = d.segells || {}; d.segells[u] = d.segells[u] || {};
  const nou = !d.segells[u][p]; d.segells[u][p] = true; save(d); return nou;
}
export function totalSegells() { let t = 0; const s = segells(); for (const u in s) for (const p in s[u]) if (s[u][p]) t++; return t; }
