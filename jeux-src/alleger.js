// Un objet de dessin animé est fait de dizaines de petites pièces : bien pour un film, trop pour un téléphone.
// On le fait vivre quelques instants, on note ce qui bouge, et on soude ensemble tout ce qui bouge d'un seul bloc.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const TEMPS = [0, 0.21, 0.47, 0.83, 1.4, 2.3, 3.9, 6.1, 9.7];

export function alleger(racine, vit = racine.userData.vit) {
  const avant = new Map(), vivant = new Set(); // la photo de chaque pièce, puis celles qui changent
  const photo = (o) => { o.updateMatrix(); const m = o.material && !Array.isArray(o.material) ? o.material : null, g = o.geometry, r = (a) => a.map((v) => Math.round(v * 1e4)).join(); return `${r(o.matrix.elements)}|${o.visible}|${m ? `${m.uuid}${m.color?.getHex()}${m.emissive?.getHex()}${m.emissiveIntensity}${m.opacity}${m.visible}` : ''}|${g ? `${g.uuid}${g.attributes.position?.version}${g.drawRange.start}${g.drawRange.count}` : ''}${o.morphTargetInfluences ? r(o.morphTargetInfluences) : ''}`; };
  for (const t of vit ? TEMPS : [0]) { vit?.(t); racine.traverse((o) => { const p = photo(o); if (!avant.has(o)) avant.set(o, p); else if (avant.get(o) !== p) vivant.add(o); }); }
  vit?.(0); racine.updateMatrixWorld(true); const blocs = new Map(), inverse = new THREE.Matrix4();
  racine.traverse((o) => {
    const m = o.material, g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || vivant.has(o) || !o.visible || Array.isArray(m) || !m.isMeshStandardMaterial || m.map || m.normalMap || m.alphaMap || m.transparent || m.transmission || Object.keys(g.morphAttributes).length || !g.attributes.normal || g.groups.length > 1 || m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey || Object.hasOwn(m, 'onBeforeCompile')) return;
    let a = o.parent; while (a && a !== racine && !vivant.has(a)) { if (!a.visible) return; a = a.parent; } if (!a) return;
    const cle = [a.uuid, m.emissive.getHex(), m.emissiveIntensity, m.side, m.flatShading, m.metalness > 0.4].join(); (blocs.get(cle) || blocs.set(cle, { a, l: [] }).get(cle)).l.push(o);
  });
  for (const { a, l } of blocs.values()) {
    if (l.length < 2) continue; inverse.copy(a.matrixWorld).invert();
    const morceaux = l.map((o) => {
      const s = o.geometry, g = new THREE.BufferGeometry(), n = s.attributes.position.count, c = new Float32Array(n * 3), k = o.material.color, v = o.material.vertexColors && s.attributes.color, m4 = new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld);
      for (const q of ['position', 'normal']) { const f = new Float32Array(n * 3), b = s.attributes[q]; for (let i = 0; i < n; i++) { f[i * 3] = b.getX(i); f[i * 3 + 1] = b.getY(i); f[i * 3 + 2] = b.getZ(i); } g.setAttribute(q, new THREE.BufferAttribute(f, 3)); }
      for (let i = 0; i < n; i++) { c[i * 3] = k.r * (v ? v.getX(i) : 1); c[i * 3 + 1] = k.g * (v ? v.getY(i) : 1); c[i * 3 + 2] = k.b * (v ? v.getZ(i) : 1); } g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      const ix = s.index ? Array.from(s.index.array) : Array.from({ length: n }, (_, i) => i); if (m4.determinant() < 0) for (let i = 0; i + 2 < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); return g.applyMatrix4(m4);
    });
    const u = mergeGeometries(morceaux); for (const g of morceaux) g.dispose(); if (!u) continue;
    const m = l[0].material.clone(); m.color.set('#fff'); m.vertexColors = true; m.roughness = l.reduce((t, o) => t + o.material.roughness, 0) / l.length; const bloc = new THREE.Mesh(u, m); bloc.castShadow = l.some((o) => o.castShadow); bloc.receiveShadow = true; a.add(bloc);
    for (const o of l) { if (o.children.length) o.layers.disableAll(); else o.parent.remove(o); }
  }
  return racine;
}
