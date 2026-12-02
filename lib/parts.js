// Icones (SVG) de les parts de la cèl·lula, per a les targetes
export const ICON = {
  paret: c => `<svg viewBox="0 0 40 40"><rect x="4" y="7" width="32" height="26" rx="6" fill="none" stroke="${c}" stroke-width="3.5"/><rect x="9" y="12" width="22" height="16" rx="3" fill="none" stroke="${c}" stroke-width="1.5" opacity=".5"/></svg>`,
  membrana: c => `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="16" ry="12" fill="none" stroke="${c}" stroke-width="2.5" stroke-dasharray="4 3"/></svg>`,
  citoplasma: c => `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="16" ry="12" fill="${c}" opacity=".35"/><circle cx="13" cy="17" r="2" fill="${c}"/><circle cx="24" cy="23" r="2" fill="${c}"/><circle cx="27" cy="15" r="1.6" fill="${c}"/></svg>`,
  nucli: c => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="${c}" opacity=".35" stroke="${c}" stroke-width="2.5"/><circle cx="23" cy="18" r="5" fill="${c}"/></svg>`,
  mitocondri: c => `<svg viewBox="0 0 40 40"><rect x="4" y="12" width="32" height="16" rx="8" fill="${c}" opacity=".35" stroke="${c}" stroke-width="2.5"/><path d="M9 20l4-5 4 10 4-10 4 10 4-10 3 5" fill="none" stroke="${c}" stroke-width="2"/></svg>`,
  cloroplast: c => `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="16" ry="10" fill="${c}" opacity=".3" stroke="${c}" stroke-width="2.5"/><rect x="11" y="15" width="5" height="10" rx="1.5" fill="${c}"/><rect x="18" y="15" width="5" height="10" rx="1.5" fill="${c}"/><rect x="25" y="15" width="5" height="10" rx="1.5" fill="${c}"/></svg>`,
  vacuol: c => `<svg viewBox="0 0 40 40"><path d="M8 22c0-9 8-14 15-12s11 7 9 13-9 10-15 8-9-3-9-9z" fill="${c}" opacity=".4" stroke="${c}" stroke-width="2.5"/></svg>`,
  ribosoma: c => `<svg viewBox="0 0 40 40">${[[10, 12], [20, 9], [30, 14], [13, 24], [24, 21], [31, 28], [18, 31]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${c}"/>`).join('')}</svg>`,
  adn: c => `<svg viewBox="0 0 40 40"><path d="M5 20c5-12 8 12 13 0s8 12 13 0 4 6 4 6" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M5 26c5-12 8 12 13 0s8 12 13 0" fill="none" stroke="${c}" stroke-width="2" opacity=".5" stroke-linecap="round"/></svg>`,
  flagel: c => `<svg viewBox="0 0 40 40"><rect x="3" y="15" width="14" height="10" rx="5" fill="${c}" opacity=".35" stroke="${c}" stroke-width="2"/><path d="M17 20c3-6 6 6 9 0s6 6 9 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`,
};
