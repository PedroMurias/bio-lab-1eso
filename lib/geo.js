// Roques i minerals procedimentals (T2)
import * as THREE from 'three';
import { organic, grain } from './bio3d.js';

const tex = (draw, w = 512, h = 512) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const rnd = Math.random;
const speck = (g, w, h, n, cols, s0, s1, shape = 'r') => { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; const x = rnd() * w, y = rnd() * h, s = s0 + rnd() * (s1 - s0); g.beginPath(); if (shape === 'p') { g.moveTo(x, y); for (let k = 1; k < 5 + rnd() * 3; k++) g.lineTo(x + Math.cos(k * 1.2 + rnd()) * s, y + Math.sin(k * 1.2 + rnd()) * s); } else g.arc(x, y, s, 0, 7); g.fill(); } };
const T = {};
const ROCKTEX = {
  granit: () => tex((g, w, h) => { g.fillStyle = '#c8b8b0'; g.fillRect(0, 0, w, h); speck(g, w, h, 900, ['#e8a8a0', '#f0d8d0', '#d89890'], 6, 14, 'p'); speck(g, w, h, 700, ['#ece8e4', '#c8c8cc', '#b0b0b8'], 5, 12, 'p'); speck(g, w, h, 600, ['#1a1a1a', '#2a2a2a'], 2, 6, 'p'); }),
  basalt: () => tex((g, w, h) => { g.fillStyle = '#3a3a3c'; g.fillRect(0, 0, w, h); speck(g, w, h, 6000, ['#2a2a2c', '#4a4a4c', '#333335'], .5, 2); speck(g, w, h, 60, ['#18181a'], 2, 6); }),
  calcaria: () => tex((g, w, h) => { g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, w, h); speck(g, w, h, 3000, ['#cfc2a4', '#e2d8c0', '#c8b898'], .5, 2.5); g.strokeStyle = 'rgba(140,120,90,.7)'; g.lineWidth = 2.5; for (let i = 0; i < 7; i++) { const x = rnd() * w, y = rnd() * h, s = 10 + rnd() * 14; g.beginPath(); for (let a = 0; a < 3.2; a += .4) { g.moveTo(x, y); g.lineTo(x + Math.cos(a) * s, y - Math.sin(a) * s); } g.stroke(); g.beginPath(); g.arc(x, y, s, Math.PI, 0); g.stroke(); } }),
  gres: () => tex((g, w, h) => { g.fillStyle = '#c88a52'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, ['#d89a62', '#b87a42', '#e0aa72', '#a86a3a'], .8, 2.2); for (let y = 0; y < h; y += 30 + rnd() * 20) { g.fillStyle = `rgba(120,70,30,${.1 + rnd() * .15})`; g.fillRect(0, y, w, 3 + rnd() * 5); } }),
  conglomerat: () => tex((g, w, h) => { g.fillStyle = '#a89070'; g.fillRect(0, 0, w, h); speck(g, w, h, 3000, ['#988060', '#b8a080'], .5, 2); for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h, rx = 8 + rnd() * 22, ry = rx * (.6 + rnd() * .4); const c = ['#d8d0c8', '#8a8a90', '#c8a888', '#5a5a60', '#e8e0d0'][Math.floor(rnd() * 5)]; const gr = g.createRadialGradient(x - rx * .3, y - ry * .3, 1, x, y, rx); gr.addColorStop(0, '#fff8'); gr.addColorStop(.3, c); gr.addColorStop(1, '#3a302888'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, rnd() * 3, 0, 7); g.fill(); } }),
  marbre: () => tex((g, w, h) => { g.fillStyle = '#f2f0ec'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(120,120,130,${.15 + rnd() * .35})`; g.lineWidth = .8 + rnd() * 2.5; g.beginPath(); let x = rnd() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (rnd() - .5) * 40; y += 10 + rnd() * 20; g.lineTo(x, y); } g.stroke(); } speck(g, w, h, 1500, ['#ffffff', '#e8e6e2'], .5, 2); }),
  pissarra: () => tex((g, w, h) => { g.fillStyle = '#3c4148'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(${rnd() < .5 ? '20,24,30' : '90,96,104'},${rnd() * .25})`; g.fillRect(0, y, w, 1 + rnd() * 2); } }),
  pumita: () => tex((g, w, h) => { g.fillStyle = '#d8d4cc'; g.fillRect(0, 0, w, h); speck(g, w, h, 1400, ['#8a867e', '#a8a49c'], 1, 5); }),
  sal: () => tex((g, w, h) => { g.fillStyle = '#eae4dc'; g.fillRect(0, 0, w, h); speck(g, w, h, 800, ['#f8f4f0', '#d8c8c0', '#e8b8a8'], 3, 10, 'p'); }),
  argila: () => tex((g, w, h) => { g.fillStyle = '#a86a48'; g.fillRect(0, 0, w, h); speck(g, w, h, 4000, ['#9a5a3a', '#b87a58'], .5, 1.5); }),
  carbo: () => tex((g, w, h) => { g.fillStyle = '#141414'; g.fillRect(0, 0, w, h); speck(g, w, h, 600, ['#2a2a2a', '#3a3a3a'], 1, 6, 'p'); }),
};
const ROUGH = { granit: .55, basalt: .8, calcaria: .85, gres: .9, conglomerat: .7, marbre: .25, pissarra: .5, pumita: .95, sal: .4, argila: .95, carbo: .35 };
export function rock(kind, { s = .32, seed = 1 } = {}) {
  const t = T[kind] || (T[kind] = ROCKTEX[kind]());
  let geo;
  if (kind === 'pissarra') { geo = new THREE.BoxGeometry(s * 2.4, s * .35, s * 1.6, 12, 3, 8); geo = organic(geo, s * .03, 3, seed); }
  else { geo = new THREE.IcosahedronGeometry(s, 4); geo = organic(geo, s * .32, 1.6 / s, seed); geo = organic(geo, s * .05, 7 / s, seed + 7); geo.scale(1.25, .72, 1); }
  // UV esfèriques per a la textura
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv[i * 2] = (Math.atan2(z, x) / Math.PI + 1) * 1.5; uv[i * 2 + 1] = (y / s + 1) * .75 + x / s * .2; } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: t, roughness: ROUGH[kind] ?? .7, bumpMap: kind === 'pumita' || kind === 'basalt' ? grain : t, bumpScale: kind === 'pumita' ? 4 : 1.5, clearcoat: kind === 'marbre' ? .4 : 0 }));
  m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.userData.dy = s + .25; g.userData.body = m; m.position.y = s * .7; return g;
}
/* minerals */
const glassy = (col, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: col, roughness: .08, transmission: .55, thickness: .3, ior: 1.55, clearcoat: 1, transparent: true }, o));
const metal = (col, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: col, metalness: 1, roughness: .22, clearcoat: .3 }, o));
const dull = (col, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: col, roughness: .7, sheen: .3 }, o));
function hexPrism(r, h, tip) { const g = new THREE.CylinderGeometry(r, r, h, 6, 1); g.translate(0, h / 2, 0); const c = new THREE.ConeGeometry(r, tip, 6); c.translate(0, h + tip / 2, 0); const m = new THREE.Group(); return [g, c]; }
export const MINERALS = {
  quars: { n: 'Quars', dur: 7, brill: 'vítria', ratlla: 'blanca', col: '#f4f4f8', d: "Mineral molt dur (7). Amb la seva sorra es fa el <b>vidre</b>." },
  calcita: { n: 'Calcita', dur: 3, brill: 'vítria', ratlla: 'blanca', col: '#f0e8d8', d: "Es trenca en romboedres i fa bombolles amb àcid. Forma la calcària i el marbre." },
  guix: { n: 'Guix', dur: 2, brill: 'vítria/sedosa', ratlla: 'blanca', col: '#f4f0ec', d: "Tan tou que es ratlla amb l'ungla (2). S'usa per fer guix de construcció." },
  talc: { n: 'Talc', dur: 1, brill: 'nacrada', ratlla: 'blanca', col: '#d8e8d8', d: "El mineral més tou (1): es desfà entre els dits. Pols de talc." },
  pirita: { n: 'Pirita', dur: 6, brill: 'metàl·lica', ratlla: 'negra verdosa', col: '#d8b848', d: "«L'or dels ximples»: daurada i metàl·lica, però la ratlla és <b>negra</b> (la de l'or és daurada)." },
  galena: { n: 'Galena', dur: 2.5, brill: 'metàl·lica', ratlla: 'gris fosca', col: '#8a8e96', d: "Cubs grisos molt <b>densos</b> (pesa molt). D'ella se n'extreu el plom." },
  halita: { n: 'Halita', dur: 2.5, brill: 'vítria', ratlla: 'blanca', col: '#f4e4e0', d: "La <b>sal comuna</b>. S'exfolia en cubs i es dissol en aigua." },
  fluorita: { n: 'Fluorita', dur: 4, brill: 'vítria', ratlla: 'blanca', col: '#a070d0', d: "Cristalls cúbics de colors (lila, verd). Duresa 4." },
  ortosa: { n: 'Ortosa', dur: 6, brill: 'vítria', ratlla: 'blanca', col: '#e8b8a0', d: "Un feldspat rosat, un dels minerals del granit. Duresa 6." },
  corindo: { n: 'Corindó', dur: 9, brill: 'adamantina', ratlla: 'blanca', col: '#c04050', d: "Duresa 9. Les seves varietats vermelles són els robins." },
  diamant: { n: 'Diamant', dur: 10, brill: 'adamantina', ratlla: 'blanca', col: '#f8fcff', d: "El mineral més dur (10): només el ratlla un altre diamant." },
  topazi: { n: 'Topazi', dur: 8, brill: 'vítria', ratlla: 'blanca', col: '#e8c070', d: "Duresa 8." },
  apatit: { n: 'Apatita', dur: 5, brill: 'vítria', ratlla: 'blanca', col: '#6aa88a', d: "Duresa 5: com l'esmalt de les dents." },
  mica: { n: 'Mica', dur: 2.5, brill: 'nacrada', ratlla: 'blanca', col: '#3a3028', d: "Es separa en làmines primes com fulls. Forma part del granit." },
  coure: { n: 'Coure natiu', dur: 3, brill: 'metàl·lica', ratlla: 'vermellosa', col: '#c87040', d: "Metall que condueix molt bé l'electricitat: cables." },
  grafit: { n: 'Grafit', dur: 1.5, brill: 'metàl·lica', ratlla: 'negra', col: '#3a3a3e', d: "Molt tou i taca: és la mina dels llapis." },
};
export function mineral(k, { s = .3 } = {}) {
  const g = new THREE.Group(); let mat;
  const add = (geo, m, p = [0, 0, 0], r = [0, 0, 0], sc = 1) => { const me = new THREE.Mesh(geo, m); me.position.set(...p); me.rotation.set(...r); me.scale.setScalar(sc); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
  const base = new THREE.Mesh(organic(new THREE.IcosahedronGeometry(s * .7, 3), s * .1, 2, 3).scale(1.3, .45, 1.1), dull(0x8a8078, { roughness: .9 })); base.position.y = s * .15; base.castShadow = true; base.receiveShadow = true;
  switch (k) {
    case 'quars': g.add(base); mat = glassy(0xf4f6ff); [[0, 0, 0, 0], [.35, -.05, .2, .35], [-.3, .05, -.15, -.3], [.12, .02, -.3, .2]].forEach(([x, rz, z, rx], i) => { const sc = i ? .7 : 1; for (const geo of hexPrism(s * .22 * sc, s * 1.4 * sc, s * .5 * sc)) add(geo, mat, [x * s, s * .25, z * s], [rx, 0, rz]); }); break;
    case 'pirita': mat = metal(0xd8b848); add(new THREE.BoxGeometry(s, s, s), mat, [0, s / 2, 0], [0, .3, 0]); add(new THREE.BoxGeometry(s * .6, s * .6, s * .6), mat, [s * .55, s * .7, s * .2], [.4, .8, .2]); add(new THREE.BoxGeometry(s * .5, s * .5, s * .5), mat, [-s * .5, s * .25, s * .3], [.1, 1.1, 0]); break;
    case 'galena': mat = metal(0x9a9ca0, { roughness: .5, metalness: .85, envMapIntensity: .4 }); add(new THREE.BoxGeometry(s * 1.1, s * .9, s), mat, [0, s * .45, 0], [0, .2, 0]); add(new THREE.BoxGeometry(s * .6, s * .6, s * .6), mat, [s * .5, s * .9, s * .1], [0, .6, 0]); break;
    case 'halita': mat = glassy(0xf8eee8, { transmission: .4, roughness: .25 }); add(new THREE.BoxGeometry(s, s, s), mat, [0, s / 2, 0], [0, .4, 0]); add(new THREE.BoxGeometry(s * .55, s * .55, s * .55), mat, [-s * .55, s * .3, s * .3], [0, .1, 0]); break;
    case 'fluorita': mat = glassy(0xa070d0, { transmission: .5 }); add(new THREE.BoxGeometry(s * .9, s * .9, s * .9), mat, [0, s * .45, 0], [0, .5, 0]); add(new THREE.OctahedronGeometry(s * .4), glassy(0x60c090), [s * .6, s * .4, 0]); break;
    case 'calcita': mat = glassy(0xf4ecdc, { transmission: .45 }); { const geo = new THREE.BoxGeometry(s, s * .8, s * .9); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + p.getY(i) * .45); geo.computeVertexNormals(); add(geo, mat, [0, s * .4, 0], [0, .3, 0]); } break;
    case 'guix': mat = glassy(0xf6f2ec, { transmission: .3, roughness: .35, sheen: .5 }); for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(s * .25, s * 1.3, s * .1), mat, [(i - 1.5) * s * .22, s * .6, (i % 2) * .05], [0, .2 * i, (i - 1.5) * .12]); break;
    case 'talc': mat = dull(0xd8e8d8, { roughness: .5, sheen: 1, sheenColor: new THREE.Color(0xffffff) }); add(organic(new THREE.IcosahedronGeometry(s * .6, 4), s * .12, 3, 2).scale(1.3, .7, 1), mat, [0, s * .4, 0]); break;
    case 'mica': mat = new THREE.MeshPhysicalMaterial({ color: 0x3a3028, roughness: .15, metalness: .3, clearcoat: 1, iridescence: .6 }); for (let i = 0; i < 8; i++) add(new THREE.CylinderGeometry(s * .6, s * .6, s * .04, 6), mat, [0, s * .05 + i * s * .05, 0], [0, i * .05, 0]); break;
    case 'diamant': mat = glassy(0xffffff, { transmission: .95, ior: 2.4, roughness: 0, iridescence: .3 }); add(new THREE.OctahedronGeometry(s * .55), mat, [0, s * .55, 0], [0, .4, 0]); break;
    case 'corindo': mat = glassy(0xc04050, { transmission: .4 }); for (const geo of hexPrism(s * .32, s * .9, s * .12)) add(geo, mat, [0, 0, 0]); break;
    case 'topazi': mat = glassy(0xe8c070, { transmission: .6 }); { const geo = new THREE.CylinderGeometry(s * .3, s * .3, s * 1.1, 8); geo.translate(0, s * .55, 0); add(geo, mat); add(new THREE.ConeGeometry(s * .3, s * .25, 8), mat, [0, s * 1.22, 0]); } break;
    case 'apatit': mat = glassy(0x6aa88a, { transmission: .4 }); for (const geo of hexPrism(s * .25, s, s * .15)) add(geo, mat, [0, 0, 0], [0, 0, .2]); break;
    case 'ortosa': mat = dull(0xe8b8a0, { roughness: .4, clearcoat: .4 }); { const geo = new THREE.BoxGeometry(s * 1.1, s * .7, s * .6); add(geo, mat, [0, s * .35, 0], [0, .3, 0]); } break;
    case 'coure': mat = metal(0xc87040, { roughness: .35 }); { const geo = organic(new THREE.IcosahedronGeometry(s * .55, 4), s * .2, 3.5, 4).scale(1.4, .6, 1); add(geo, mat, [0, s * .3, 0]); } break;
    case 'grafit': mat = metal(0x3a3a3e, { roughness: .45, metalness: .6 }); { const geo = organic(new THREE.IcosahedronGeometry(s * .55, 4), s * .1, 3, 6).scale(1.3, .6, 1); add(geo, mat, [0, s * .3, 0]); } break;
    default: add(new THREE.SphereGeometry(s * .5), dull(0x888888), [0, s * .5, 0]);
  }
  g.userData.dy = s * 1.6 + .2; g.userData.mat = mat; return g;
}
export { tex as geoTex };

// Material de relleu realista per a maquetes: parteix dels colors de vèrtex (zones) i hi afegeix
// variació de soroll (herba de diferents verds, terra), roca als pendents, neu als cims i arena a la costa.
export function terrainMat({ bump, snow = 1.25, shore = -.2 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .95, bumpMap: bump || null, bumpScale: 2.5, envMapIntensity: .35 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uSnow: { value: snow }, uShore: { value: shore } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvTP = transformed; vTN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vTP; varying vec3 vTN; uniform float uSnow, uShore;
float th3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float tn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(th3(i), th3(i + vec3(1,0,0)), f.x), mix(th3(i + vec3(0,1,0)), th3(i + vec3(1,1,0)), f.x), f.y), mix(mix(th3(i + vec3(0,0,1)), th3(i + vec3(1,0,1)), f.x), mix(th3(i + vec3(0,1,1)), th3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float tfbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * tn3(p); p *= 2.07; a *= .5; } return s; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 P = vTP; float h = P.y; float slope = 1. - clamp(normalize(vTN).y, 0., 1.);
    float n1 = tfbm(P * 3.), n2 = tfbm(P * 14. + 3.), n3 = tfbm(P * 40.);
    vec3 base = diffuseColor.rgb;
    bool green = base.g > base.r * 1.1 && base.g > base.b * 1.2;
    vec3 C = base;
    if (green) { vec3 g1 = vec3(.10,.22,.06), g2 = vec3(.24,.34,.10), dry = vec3(.40,.36,.18); C = mix(g1, g2, smoothstep(.3, .7, n1)); C = mix(C, dry, smoothstep(.55, .8, n2) * .6); }
    C *= .8 + .4 * n3;
    vec3 rockC = mix(vec3(.16,.14,.12), vec3(.34,.30,.26), tn3(vec3(P.x * 6., h * 40., P.z * 6.))) * (.8 + .4 * n2);
    if (!green) C = mix(C, rockC, .75);
    C = mix(C, rockC, smoothstep(.35, .6, slope + (n2 - .5) * .3));
    float sn = smoothstep(uSnow - .05, uSnow + .1, h + (n1 - .5) * .35) * (1. - smoothstep(.55, .8, slope));
    C = mix(C, vec3(.93,.95,.98) * (.9 + .1 * n3), sn);
    float sd = 1. - smoothstep(uShore, uShore + .18, h + (n2 - .5) * .1);
    if (!(base.r > .7 && base.g > .65)) C = mix(C, vec3(.78,.70,.52) * (.85 + .3 * n3), sd * .9);
    diffuseColor.rgb = C * .62; }`);
  };
  return m;
}
