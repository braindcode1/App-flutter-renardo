// Les costumes de Noël de la troupe : les couleurs du sweat changent dans l'image du personnage (jamais le modèle), et un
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

/** Habille un personnage qui vient d'être chargé, encore dans sa pose de départ. */
export function costumer(racine, p) {
  const c = COSTUMES[p.id] || ELEVE;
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
