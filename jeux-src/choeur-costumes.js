// Les costumes de la troupe, pour Noël et pour chaque thème (jour de l'an, saisons, anniversaire : costumer(racine, p, fete)).
// À Noël : les couleurs du sweat changent dans l'image du personnage (jamais le modèle), et un
// bonnet est posé sur sa tête. Riko est le Père Noël, les profs sont les lutins, les copains portent un petit bonnet.
import * as THREE from 'three';

/** Pour chacun : la part de sa taille où commence le bonnet, sa largeur, et ses teintes à changer
 *  ([teinte de départ, écart, saturation minimale, nouvelle teinte, éclat], en tours de roue). */
const COSTUMES = {
  riko: { haut: 0.735, large: 0.145, teintes: [[0.4, 0.13, 0.35, 0.985, 0.95], [0.6, 0.09, 0.18, 0.985, 0.8]] },
  ours: { haut: 0.945, large: 0.14, teintes: [[0.6, 0.09, 0.18, 0.38, 0.8]] },
  loup: { haut: 0.83, large: 0.145, teintes: [[0.74, 0.09, 0.2, 0.38, 0.85], [0.6, 0.05, 0.3, 0.985, 0.8]] },
  petitpois: { haut: 0.875, large: 0.145, teintes: [[0.93, 0.07, 0.3, 0.985, 0.85], [0.6, 0.09, 0.18, 0.985, 0.7]] },
  orange: { haut: 0.885, large: 0.145, teintes: [[0.6, 0.1, 0.45, 0.38, 0.8], [0.6, 0.1, 0.15, 0.985, 0.7]] },
};
const ELEVE = { haut: 0.955, large: 0.14, teintes: [] };

function repeindre(matiere, teintes) {
  const m = matiere.clone(), regles = teintes.map(([d, e, s, v, l]) => `{ float ec = abs(fract(hsv.x - ${d.toFixed(3)} + .5) - .5); float q = smoothstep(${(e + 0.02).toFixed(3)}, ${e.toFixed(3)}, ec) * smoothstep(${(s - 0.08).toFixed(3)}, ${(s + 0.04).toFixed(3)}, hsv.y); if (q > fait) { fait = q; neuf = hsv2rgb(vec3(${v.toFixed(3)}, max(hsv.y, .82), hsv.z * ${l.toFixed(2)} + .04)); } }`).join('\n');
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
vec3 rgb2hsv(vec3 c) { vec4 K = vec4(0., -1. / 3., 2. / 3., -1.); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r)); float d = q.x - min(q.w, q.y); return vec3(abs(q.z + (q.w - q.y) / (6. * d + 1e-5)), d / (q.x + 1e-5), q.x); }
vec3 hsv2rgb(vec3 c) { vec3 p = abs(fract(c.xxx + vec3(1., 2. / 3., 1. / 3.)) * 6. - 3.); return c.z * mix(vec3(1.), clamp(p - 1., 0., 1.), c.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 s = pow(diffuseColor.rgb, vec3(1. / 2.2)), hsv = rgb2hsv(s), neuf = s; float fait = 0.;
${regles}
diffuseColor.rgb = pow(mix(s, neuf, fait), vec3(2.2)); }`);
  };
  m.customProgramCacheKey = () => JSON.stringify(teintes);
  return m;
}

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });

/** Un bonnet qui retombe : rouge à pompon pour le Père Noël et les copains, vert à grelot pour les lutins. */
function bonnet(l, lutin) {
  const g = new THREE.Group(), tissu = mat(lutin ? '#1f8a4c' : '#c81e2b'), blanc = mat(lutin ? '#d3202c' : '#ffffff', { roughness: 1 });
  let y = 0, x = 0, r = l; // des anneaux de plus en plus petits, qui penchent
  for (let i = 0; i < 9; i++) { const h = l * 0.24, m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.84, r, h * 1.25, 24), tissu); m.position.set(x, y + h / 2, 0); m.rotation.z = -i * (lutin ? 0.03 : 0.14); g.add(m); y += h * Math.cos(i * 0.14); x += h * Math.sin(i * (lutin ? 0.03 : 0.16)); r *= 0.84; }
  const bord = new THREE.Mesh(new THREE.TorusGeometry(l * 0.98, l * 0.2, 12, 32), blanc); bord.rotation.x = Math.PI / 2; g.add(bord);
  const bout = new THREE.Mesh(new THREE.SphereGeometry(l * 0.27, 18, 14), lutin ? mat('#ffcf4a', { metalness: 0.7, roughness: 0.25 }) : blanc); bout.position.set(x + l * 0.05, y, 0); g.add(bout);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}

const VIVES = ['#ff5a7e', '#ffc62e', '#4fb8ff', '#6cc24a', '#b06cff', '#ff8a3c'];
const maille = (geo, m, x, y, z, g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };

/** Un chapeau pointu de fête, à rayures et à pompon. */
function pointu(l, c, d, or) {
  const g = new THREE.Group(), o = or ? { metalness: 0.75, roughness: 0.25 } : {}, r = l * 0.72, h = l * 2;
  for (let i = 0; i < 6; i++) maille(new THREE.CylinderGeometry(r * (1 - (i + 1) / 6.2), r * (1 - i / 6.2), h / 6, 28), mat(i % 2 ? d : c, o), 0, h / 12 + i * h / 6, 0, g);
  maille(new THREE.SphereGeometry(l * 0.24, 18, 14), mat(d, o), 0, h, 0, g); return g;
}
/** Un bonnet de laine à revers et à pompon. */
function laine(l, c, d) {
  const g = new THREE.Group(), dome = maille(new THREE.SphereGeometry(l * 1.02, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, { roughness: 1 }), 0, l * 0.12, 0, g); dome.scale.y = 1.05;
  const b = maille(new THREE.TorusGeometry(l * 0.98, l * 0.2, 12, 32), mat(d, { roughness: 1 }), 0, l * 0.08, 0, g); b.rotation.x = Math.PI / 2;
  maille(new THREE.SphereGeometry(l * 0.34, 18, 14), mat(d, { roughness: 1 }), 0, l * 1.4, 0, g); return g;
}
/** Un chapeau de paille et son ruban. */
function paille(l, ruban) {
  const g = new THREE.Group(), p = mat('#efcf86', { roughness: 1 });
  maille(new THREE.CylinderGeometry(l * 1.9, l * 1.95, l * 0.09, 40), p, 0, l * 0.1, 0, g); const d = maille(new THREE.SphereGeometry(l * 1.02, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), p, 0, l * 0.12, 0, g); d.scale.y = 0.95;
  maille(new THREE.CylinderGeometry(l * 1.03, l * 1.05, l * 0.26, 32), mat(ruban), 0, l * 0.25, 0, g); return g;
}
/** Une couronne de fleurs, ou de feuilles d'automne. */
function couronne(l, feuilles) {
  const g = new THREE.Group(), C = feuilles ? ['#d9772b', '#e8a23a', '#b9502a', '#c98f2f'] : ['#ff8fb8', '#ffffff', '#ffd84a', '#c79bff'], t = maille(new THREE.TorusGeometry(l, l * 0.1, 10, 36), mat(feuilles ? '#8f5a2a' : '#4f9a4a'), 0, l * 0.1, 0, g); t.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, x = Math.cos(a) * l, z = Math.sin(a) * l, c = mat(C[i % 4]);
    if (feuilles) { const f = maille(new THREE.OctahedronGeometry(l * 0.36), c, x, l * 0.24, z, g); f.scale.set(0.9, 1, 0.28); f.rotation.set(0.3, -a + Math.PI / 2, i % 2 ? 0.7 : -0.7); }
    else { for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2; maille(new THREE.SphereGeometry(l * 0.13, 10, 8), c, x + Math.cos(b) * l * 0.16 * Math.sin(a), l * 0.2 + Math.sin(b) * l * 0.16, z - Math.cos(b) * l * 0.16 * Math.cos(a), g); } maille(new THREE.SphereGeometry(l * 0.1, 10, 8), mat(i % 4 === 2 ? '#ff8a3c' : '#ffc62e'), x * 1.08, l * 0.2, z * 1.08, g); }
  }
  return g;
}
/** Une casquette neuve, la visière devant. */
function casquette(l, c, d) {
  const g = new THREE.Group(), dome = maille(new THREE.SphereGeometry(l * 1.06, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(c), 0, l * 0.1, 0, g); dome.scale.y = 0.9;
  const v = maille(new THREE.CylinderGeometry(l * 0.98, l * 1.02, l * 0.09, 30, 1, false, -Math.PI / 2, Math.PI), mat(d), 0, l * 0.14, l * 0.55, g); v.scale.z = 1.05; v.rotation.x = 0.14;
  maille(new THREE.SphereGeometry(l * 0.13, 12, 10), mat(d), 0, l * 1.06, 0, g); return g;
}
const CHAPEAUX = {
  rentree: (l, i) => casquette(l, VIVES[i % 6], i % 2 ? '#ffffff' : '#fff3c4'),
  anniversaire: (l, i) => pointu(l, VIVES[i % 6], i % 2 ? '#ffffff' : '#fff3c4'),
  nouvelAn: (l, i) => pointu(l, i % 2 ? '#dfe7f0' : '#f3b52f', i % 2 ? '#f3b52f' : '#2748c9', true),
  hiver: (l, i) => laine(l, ['#2a6fd0', '#d3405a', '#2f9a8a', '#e0a02c', '#7a56c8', '#4aa3d8'][i % 6], '#ffffff'),
  printemps: (l) => couronne(l, false),
  ete: (l, i) => paille(l, VIVES[i % 6]),
  automne: (l) => couronne(l, true),
};

/** Habille un personnage qui vient d'être chargé, encore dans sa pose de départ. rang : sa place dans la troupe. */
export function costumer(racine, p, fete = 'noel', rang = 0) {
  const c = COSTUMES[p.id] || ELEVE;
  if (fete !== 'noel') {
    racine.updateWorldMatrix(true, true); const tete = racine.getObjectByName('mixamorigHead') || racine.getObjectByName('Head'); if (!tete || !CHAPEAUX[fete]) return;
    const ou = tete.getWorldPosition(new THREE.Vector3()), b = CHAPEAUX[fete](c.large * p.h, rang); b.position.set(ou.x, c.haut * p.h, ou.z); b.rotation.set(-0.08, 0, 0); b.updateMatrixWorld(true); tete.attach(b); return;
  }
  if (c.teintes.length) racine.traverse((m) => { if (m.isMesh && m.material?.map) m.material = repeindre(m.material, c.teintes); });
  racine.updateWorldMatrix(true, true);
  const tete = racine.getObjectByName('mixamorigHead') || racine.getObjectByName('Head'); if (!tete) return;
  const ou = tete.getWorldPosition(new THREE.Vector3()), b = bonnet(c.large * p.h, p.role === 'p');
  b.position.set(ou.x, c.haut * p.h, ou.z); b.rotation.set(-0.08, 0, 0); b.updateMatrixWorld(true); tete.attach(b);
  if (p.id !== 'riko') return;
  // le col de fourrure et la ceinture à boucle dorée du Père Noël
  const os = (n) => racine.getObjectByName(`mixamorig${n}`) || racine.getObjectByName(n), h = p.h;
  const poser = (geo, m, x, y, z, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.updateMatrixWorld(true); (parent || tete).attach(o); return o; };
  const anneau = (r, e, m, y, nom, ovale) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, e, 12, 40), m); o.rotation.x = Math.PI / 2; o.scale.y = ovale; o.position.set(ou.x, y, ou.z); o.castShadow = true; o.updateMatrixWorld(true); os(nom)?.attach(o); };
  anneau(h * 0.1, h * 0.032, mat('#ffffff', { roughness: 1 }), h * 0.445, 'Spine2', 0.9);
  anneau(h * 0.133, h * 0.017, mat('#1d1b20', { roughness: 0.5 }), h * 0.285, 'Spine', 0.86);
  poser(new THREE.BoxGeometry(h * 0.062, h * 0.05, h * 0.02), mat('#f3b52f', { metalness: 0.8, roughness: 0.25 }), ou.x, h * 0.285, ou.z + h * 0.128, os('Spine'));
}
