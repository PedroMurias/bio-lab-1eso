// Models 3D realistes (Sketchfab, llicències CC) que substitueixen visualment els animals procedurals.
// L'animal procedural continua existint (invisible) per als tocs, les etiquetes i les animacions de joc.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';

const CFG = {
  gat: { f: 'gat.glb', ry: Math.PI / 2, k: .9 },
  pardal: { f: 'pardal.glb', ry: .5, k: 1.0 },
  sargantana: { f: 'sargantana.glb', ry: Math.PI / 2, k: 1.0 },
  tortuga: { f: 'tortuga.glb', ry: -Math.PI / 2, k: 1.0 },
  granota: { f: 'granota.glb', ry: Math.PI / 2, k: .7 },
  cargol: { f: 'cargol.glb', ry: Math.PI / 2, k: 1.0 },
  cranc: { f: 'cranc.glb', ry: 0, k: .55 },
  pop: { f: 'pop.glb', ry: 0, k: 1.0 },
  estrella: { f: 'estrella.glb', rx: -Math.PI / 2, ry: 0, k: 1.0 },
  aranya: { f: 'aranya.glb', ry: Math.PI / 2, k: 1.4 },
  esponja: { f: 'esponja.glb', ry: 0, k: 1.0, fit: 'y' },
  musclo: { f: 'musclo.glb', rz: Math.PI / 2, ry: 0, k: 1.0 },
  papallona: { f: 'papallona.glb', ry: -Math.PI / 2, k: 1.0, anim: true, drop: 'created_1' },
  abella: { f: 'abella.glb', ry: Math.PI / 2, k: 1.0, anim: true, clip: 'hover' },
  escarabat: { f: 'escarabat.glb', ry: Math.PI / 2, k: 1.0 },
  ratpenat: { f: 'ratpenat.glb', ry: 0, k: .45, anim: true },
};
const BASE = new URL('../assets/models/', import.meta.url).href;
const loader = new GLTFLoader(), cache = {};
const load = f => cache[f] || (cache[f] = new Promise((ok, ko) => loader.load(BASE + f, ok, undefined, ko)));
const mixers = new Set(); let clock = null;
function tick() { const dt = Math.min(.05, clock.getDelta()); mixers.forEach(m => m.update(dt)); requestAnimationFrame(tick); }

export function hideProc(g) {
  g.traverse(o => { if (!o.isMesh || o.userData.real) return; o.userData.proc = true; const hide = m => { m = m.clone(); m.colorWrite = false; m.depthWrite = false; m.transparent = true; return m; };
    o.material = Array.isArray(o.material) ? o.material.map(hide) : hide(o.material); o.castShadow = false; o.receiveShadow = false; });
}

// realify(grup procedural, 'gat' | 'pardal' | 'sargantana' | 'tortuga') → Promise del model real
export function realify(g, key, opt = {}) {
  const c = Object.assign({}, CFG[key], opt);
  return load(c.f).then(gl => {
    const holder = new THREE.Group(), src = skClone(gl.scene); holder.add(src); holder.userData.real = true;
    if (c.drop) { const under = o => { for (let p = o; p; p = p.parent) if (p.name && p.name.includes(c.drop)) return true; return false; }; const rm = [];
      src.traverse(o => { if (under(o) || (o.isSkinnedMesh && o.skeleton.bones.some(under))) rm.push(o); }); rm.forEach(o => o.parent && o.parent.remove(o)); }
    src.traverse(o => { if (o.isMesh) { if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); o.userData.real = true; o.castShadow = true; o.receiveShadow = true; if (o.material) { o.material = o.material.clone(); o.material.envMapIntensity = .9; if (!o.material.metalnessMap) o.material.metalness = 0; } } });
    // mida del procedural en coordenades locals del grup
    const inv = new THREE.Matrix4(); g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert();
    const pb = new THREE.Box3(), tmp = new THREE.Box3();
    g.traverse(o => { if (o.isMesh && !o.userData.real && o.visible) { o.geometry.computeBoundingBox(); tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv); pb.union(tmp); } });
    src.rotation.set(c.rx || 0, c.ry || 0, c.rz || 0, 'YXZ'); const upd = () => { src.updateMatrixWorld(true); src.traverse(o => o.isSkinnedMesh && o.skeleton.update()); }; upd();
    let rb = new THREE.Box3().setFromObject(src, true); const rs = rb.getSize(new THREE.Vector3()), ps = pb.getSize(new THREE.Vector3());
    src.scale.setScalar((c.fit === 'y' ? ps.y / rs.y : Math.max(ps.x / rs.x, 0) ) * c.k); upd(); rb = new THREE.Box3().setFromObject(src, true);
    const rc = rb.getCenter(new THREE.Vector3()), pc = pb.getCenter(new THREE.Vector3());
    src.position.set(pc.x - rc.x, pb.min.y - rb.min.y, pc.z - rc.z);
    g.add(holder); hideProc(g); g.userData.realModel = holder;
    if (c.anim && gl.animations.length) { const mx = new THREE.AnimationMixer(src); const clips = c.clip ? [gl.animations.find(a => a.name.includes(c.clip)) || gl.animations[0]] : gl.animations; clips.forEach(cl => { const a = mx.clipAction(cl); a.play(); a.timeScale = .6; }); mixers.add(mx); if (!clock) { clock = new THREE.Clock(); tick(); } }
    return holder;
  }).catch(e => { console.warn('realify', key, e); });
}

// Escenari complet (p. ex. la bassa). Retorna el gltf.scene clonat.
export const loadScene = f => load(f).then(gl => skClone(gl.scene));
// Elimina triangles d'un escenari segons la posició (coordenades de l'escenari): keep(v) → true per mantenir
export function crop(root, keep, only) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), m = new THREE.Matrix4(), v = new THREE.Vector3();
  root.traverse(o => { if (!o.isMesh || !o.geometry.index || (only && !only.includes(o.material.name))) return; m.multiplyMatrices(inv, o.matrixWorld);
    const g = o.geometry, p = g.attributes.position, ix = g.index.array, keepT = [], ok = i => keep(v.fromBufferAttribute(p, i).applyMatrix4(m));
    for (let i = 0; i < ix.length; i += 3) if (ok(ix[i]) && ok(ix[i + 1]) && ok(ix[i + 2])) keepT.push(ix[i], ix[i + 1], ix[i + 2]);
    g.setIndex(keepT); g.computeBoundingBox(); g.computeBoundingSphere(); });
}
