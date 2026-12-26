// Les moyens de transport du Grand Monde : trottinette, vélo, moto, voiture et camion. Des formes rondes et des couleurs de jouet ;
// l'avant regarde vers +z, comme les karts. `vit(dt, vitesse, braque)` fait tourner les roues, le guidon et les pédales.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** `v` × 2,5 = mètres par seconde dans le Grand Monde (25, 29, 80, 80 et 60 km/h). `assise` : où se tient Riko. `recul` : la caméra. */
export const VEHICULES = [
  { id: 'trottinette', nom: 'La trottinette', v: 2.8, t: 2.6, ch: 0, casque: true, pose: 'debout', assise: { x: 0, y: 0.2, z: 0.2 }, recul: -1.6, roues: '2 petites roues', force: 'Tes jambes poussent', ou: 'Sur le trottoir, au pas', age: 'Dès que tu tiens l’équilibre', dit: 'On se tient debout et on pousse avec le pied.' },
  { id: 'velo', nom: 'Le vélo', v: 3.2, t: 2.4, ch: 0, casque: true, pose: 'velo', assise: { x: 0, y: 0.3, z: 0.34 }, recul: -1.2, roues: '2 grandes roues', force: 'Tes jambes pédalent', ou: 'Piste cyclable, ou trottoir avant 8 ans', age: 'Casque obligatoire avant 12 ans', dit: 'On pédale : la chaîne fait tourner la roue arrière.' },
  { id: 'moto', nom: 'La moto', v: 8.9, t: 2.2, ch: 95, casque: true, pose: 'moto', assise: { x: 0, y: 0.27, z: 0.3 }, recul: -0.4, roues: '2 grosses roues', force: 'Un moteur', ou: 'Sur la route', age: 'À partir de 16 ans, avec un permis', dit: 'Elle a un moteur, mais pas de carrosserie : il faut un casque et des gants.' },
  { id: 'voiture', nom: 'La voiture', v: 8.9, t: 2.1, ch: 100, pose: 'assis', assise: { x: 0.4, y: 0.3, z: 0.12 }, recul: 0.6, roues: '4 roues', force: 'Un moteur', ou: 'Sur la route', age: 'À partir de 17 ans, avec le permis B', dit: 'Quatre roues, une carrosserie et une ceinture pour chacun.' },
  { id: 'camion', nom: 'Le camion', v: 6.7, t: 1.6, ch: 400, pose: 'assis', assise: { x: 0.5, y: 1.02, z: -1.55 }, recul: 4.6, haut: 2.6, roues: '6 roues', force: 'Un très gros moteur', ou: 'Sur la route, jamais où c’est interdit', age: 'À partir de 21 ans, avec le permis C', dit: 'Il est long et lourd : il freine et il tourne plus lentement, et il ne voit pas ce qui est tout près de lui.' },
];
export const vehicule = (id) => VEHICULES.find((x) => x.id === id);

const mats = new Map(), M = (c, r = 0.42, m = 0.05, plus) => { const k = `${c}${r}${m}`; if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: 0.8, ...plus })); return mats.get(k); };
const pose = (g, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const boite = (g, l, h, p, mat, x, y, z, r = 0.08) => pose(g, new RoundedBoxGeometry(l, h, p, 4, Math.min(r, l / 2.01, h / 2.01, p / 2.01)), mat, x, y, z);
/** Un tube qui relie des points. */
const tube = (g, points, r, mat) => pose(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)), false, 'catmullrom', 0.08), points.length * 8, r, 10), mat);
/** Une roue debout, qui roule vers +z. */
function roue(g, R, l, x, y, z, { rayons = 0, jante = '#e9eef4' } = {}) {
  const o = new THREE.Group(), pneu = M('#262b36', 0.85, 0), e = Math.min(l / 2, R * 0.36), tore = new THREE.Mesh(new THREE.TorusGeometry(R - e, e, 14, 36), pneu); tore.rotation.y = Math.PI / 2; tore.scale.z = l / 2 / e; tore.castShadow = true; o.add(tore);
  const cyl = (r, h, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mat); m.rotation.z = Math.PI / 2; o.add(m); return m; };
  if (rayons) { const jr = new THREE.Mesh(new THREE.TorusGeometry(R - e * 2, 0.014, 8, 36), M(jante, 0.3, 0.6)); jr.rotation.y = Math.PI / 2; o.add(jr); for (let i = 0; i < rayons; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, (R - e * 2) * 2, 5), M(jante, 0.3, 0.6)); m.rotation.x = i / rayons * Math.PI; o.add(m); } cyl(0.045, l * 1.2, M('#aab2bc', 0.35, 0.6)); }
  else { cyl(R - e * 1.7, l * 0.82, M(jante, 0.35, 0.4)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, b = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.09, R * 0.09, l * 0.9, 10), M('#7d8794', 0.5, 0.3)); b.rotation.z = Math.PI / 2; b.position.set(0, Math.sin(a) * R * 0.36, Math.cos(a) * R * 0.36); o.add(b); } cyl(R * 0.17, l * 0.98, M('#ffc53d', 0.35, 0.3)); }
  o.position.set(x, y, z); g.add(o); o.R = R; return o;
}
const phare = (g, r, x, y, z, c = '#fff6cf', e = '#ffe9a0', ry = 0) => { const o = pose(g, new THREE.SphereGeometry(r, 20, 14).scale(1, 1, 0.45), new THREE.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: 0.55, roughness: 0.2 }), x, y, z); o.rotation.y = ry; return o; };

const FABRIQUE = {
  trottinette(g) {
    const roues = [roue(g, 0.13, 0.07, 0, 0.13, -0.5, { jante: '#ffc53d' })], av = new THREE.Group(); av.position.set(0, 0, 0.62); g.add(av);
    boite(g, 0.26, 0.055, 1.02, M('#2f7fe0'), 0, 0.17, 0, 0.026); boite(g, 0.2, 0.02, 0.76, M('#1d2433', 0.95), 0, 0.203, -0.04, 0.009); boite(g, 0.1, 0.05, 0.24, M('#2f7fe0'), 0, 0.27, -0.5, 0.02).rotation.x = -0.25; // le garde-boue sert de frein
    tube(g, [[0, 0.18, 0.46], [0, 0.24, 0.57], [0, 0.36, 0.6]], 0.034, M('#2f7fe0'));
    roues.push(roue(av, 0.13, 0.07, 0, 0.13, 0.05, { jante: '#ffc53d' })); tube(av, [[0, 0.3, 0.02], [0, 0.75, -0.05], [0, 1.12, -0.11]], 0.03, M('#cfd6de', 0.3, 0.6)); for (const x of [-1, 1]) tube(av, [[x * 0.055, 0.13, 0.05], [x * 0.055, 0.3, 0.02], [0, 0.34, 0.01]], 0.016, M('#cfd6de', 0.3, 0.6));
    tube(av, [[-0.34, 1.13, -0.17], [0, 1.13, -0.11], [0.34, 1.13, -0.17]], 0.024, M('#cfd6de', 0.3, 0.6)); for (const x of [-1, 1]) { const p = pose(av, new THREE.CylinderGeometry(0.034, 0.034, 0.15, 14), M('#e5432f', 0.8), x * 0.31, 1.13, -0.163); p.rotation.z = Math.PI / 2; p.rotation.y = x * -0.17; } phare(av, 0.055, 0, 1.0, -0.03);
    return { roues, guidon: av };
  },
  velo(g) {
    const R = 0.4, C = M('#e5432f', 0.3, 0.2), acier = M('#cfd6de', 0.3, 0.65), roues = [roue(g, R, 0.075, 0, R, -0.62, { rayons: 9 })], av = new THREE.Group(); av.position.set(0, 0, 0.5); g.add(av);
    const selle = [0, 0.86, -0.3], pedalier = [0, 0.36, -0.08], tete = [0, 0.86, 0.42];
    tube(g, [selle, pedalier], 0.03, C); tube(g, [pedalier, tete], 0.034, C); tube(g, [[0, 0.76, -0.25], tete], 0.03, C); for (const x of [-1, 1]) { tube(g, [[x * 0.055, R, -0.62], pedalier], 0.016, C); tube(g, [[x * 0.055, R, -0.62], [0, 0.74, -0.25]], 0.014, C); }
    boite(g, 0.2, 0.07, 0.3, M('#1d2433', 0.7), 0, 0.92, -0.32, 0.034);
    roues.push(roue(av, R, 0.075, 0, R, 0.2, { rayons: 9 })); for (const x of [-1, 1]) tube(av, [[x * 0.06, R, 0.2], [x * 0.055, 0.8, 0.0], [0, 0.86, -0.06]], 0.018, C); tube(av, [[0, 0.8, -0.06], [0, 1.06, -0.12]], 0.022, acier); tube(av, [[-0.33, 1.1, -0.26], [-0.2, 1.1, -0.12], [0, 1.06, -0.12], [0.2, 1.1, -0.12], [0.33, 1.1, -0.26]], 0.019, acier); for (const x of [-1, 1]) { const p = pose(av, new THREE.CylinderGeometry(0.03, 0.03, 0.13, 12), M('#1d2433', 0.9), x * 0.315, 1.1, -0.235); p.rotation.set(Math.PI / 2, 0, x * 0.75); } pose(av, new THREE.SphereGeometry(0.035, 14, 10), M('#ffc53d', 0.25, 0.7), 0.14, 1.14, -0.12); phare(av, 0.06, 0, 0.92, 0.03);
    for (const z of [-0.62]) { const b = pose(g, new THREE.TorusGeometry(R + 0.05, 0.03, 8, 24, Math.PI * 0.75), M('#ffffff', 0.4), 0, R, z); b.rotation.y = Math.PI / 2; b.rotation.x = 0; b.scale.z = 1; } phare(g, 0.045, 0, 0.72, -0.98, '#ff5a4a', '#ff2d1a');
    const ped = new THREE.Group(); ped.position.set(...pedalier); g.add(ped); const pl = pose(ped, new THREE.TorusGeometry(0.1, 0.014, 8, 24), acier, 0.07, 0, 0); pl.rotation.y = Math.PI / 2; for (const x of [-1, 1]) { boite(ped, 0.025, 0.2, 0.035, acier, x * 0.1, x * 0.09, 0, 0.01); boite(ped, 0.13, 0.03, 0.1, M('#1d2433', 0.8), x * 0.17, x * 0.18, 0, 0.012); }
    return { roues, guidon: av, pedales: ped };
  },
  moto(g) {
    const R = 0.37, C = M('#2E8B57', 0.25, 0.25), noir = M('#1d2433', 0.6), acier = M('#cfd6de', 0.25, 0.75), roues = [roue(g, R, 0.24, 0, R, -0.76, { jante: '#dfe5ec' })], av = new THREE.Group(); av.position.set(0, 0, 0.56); g.add(av);
    const res = pose(g, new THREE.SphereGeometry(0.27, 28, 20).scale(0.8, 0.72, 1.25), C, 0, 0.83, 0.28); res.rotation.x = 0.14; boite(g, 0.34, 0.13, 0.72, noir, 0, 0.78, -0.3, 0.06); const cul = boite(g, 0.26, 0.15, 0.42, C, 0, 0.83, -0.76, 0.07); cul.rotation.x = 0.28;
    boite(g, 0.36, 0.32, 0.5, M('#79828f', 0.4, 0.5), 0, 0.42, 0.1, 0.09); for (let i = 0; i < 4; i++) boite(g, 0.44, 0.025, 0.36, acier, 0, 0.52 + i * 0.05, 0.12, 0.01); tube(g, [[0.17, 0.42, 0.3], [0.24, 0.26, 0.1], [0.26, 0.3, -0.5], [0.27, 0.38, -0.98]], 0.055, acier); for (const x of [-1, 1]) { tube(g, [[x * 0.13, R, -0.76], [x * 0.14, 0.4, -0.2]], 0.034, noir); boite(g, 0.16, 0.035, 0.07, noir, x * 0.28, 0.3, -0.02, 0.015); }
    roues.push(roue(av, R, 0.19, 0, R, 0.28, { jante: '#dfe5ec' })); for (const x of [-1, 1]) tube(av, [[x * 0.12, R, 0.28], [x * 0.12, 0.92, 0.02]], 0.034, acier); const gb = pose(av, new THREE.TorusGeometry(R + 0.06, 0.07, 10, 24, Math.PI * 0.62).scale(1, 1, 1.5), C, 0, R, 0.28); gb.rotation.y = Math.PI / 2; gb.rotation.x = 0; gb.rotation.z = 0.35;
    tube(av, [[-0.42, 1.08, -0.24], [-0.16, 1.02, -0.02], [0.16, 1.02, -0.02], [0.42, 1.08, -0.24]], 0.024, noir); phare(av, 0.15, 0, 0.9, 0.12); boite(av, 0.34, 0.24, 0.02, new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.45, roughness: 0.1 }), 0, 1.16, 0.08, 0.009).rotation.x = -0.5; for (const x of [-1, 1]) { const m = pose(av, new THREE.SphereGeometry(0.07, 14, 10).scale(1.2, 0.8, 0.4), noir, x * 0.36, 1.24, -0.08); tube(av, [[x * 0.33, 1.07, -0.16], [x * 0.36, 1.22, -0.08]], 0.011, noir); m.castShadow = false; }
    phare(g, 0.07, 0, 0.86, -0.98, '#ff5a4a', '#ff2d1a'); return { roues, guidon: av };
  },
  voiture(g, teinte = '#F39C12') {
    const C = M(teinte, 0.25, 0.2), noir = M('#1d2433', 0.7), creme = M('#fff3dc', 0.6), R = 0.36, roues = [], av = [];
    // la caisse : une coque découpée de profil, avec les passages de roues
    const s = new THREE.Shape(); s.moveTo(-1.72, 0.34); s.lineTo(-1.72, 0.7); s.quadraticCurveTo(-1.7, 0.92, -1.42, 0.94); s.lineTo(-0.72, 0.95); s.lineTo(-0.66, 0.62); s.lineTo(0.5, 0.62); s.lineTo(0.56, 0.95); s.quadraticCurveTo(1.3, 0.92, 1.62, 0.72); s.quadraticCurveTo(1.8, 0.6, 1.76, 0.34); s.lineTo(1.52, 0.34); s.absarc(1.1, 0.36, 0.42, 0, Math.PI, false); s.lineTo(-0.66, 0.34); s.absarc(-1.08, 0.36, 0.42, 0, Math.PI, false); s.lineTo(-1.72, 0.34);
    const caisse = pose(g, new THREE.ExtrudeGeometry(s, { depth: 1.36, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 18 }).translate(0, 0, -0.68), C); caisse.rotation.y = -Math.PI / 2;
    for (const x of [-1, 1]) { boite(g, 0.1, 0.36, 1.3, C, x * 0.76, 0.76, -0.08, 0.05); boite(g, 0.03, 0.03, 0.17, M('#e9eef4', 0.25, 0.7), x * 0.82, 0.8, -0.3, 0.012); boite(g, 0.42, 0.16, 0.46, creme, x * 0.36, 0.72, -0.34, 0.07); const d = boite(g, 0.42, 0.62, 0.15, creme, x * 0.36, 0.98, -0.62, 0.07); d.rotation.x = -0.16; phare(g, 0.13, x * 0.52, 0.66, 1.79); phare(g, 0.08, x * 0.56, 0.72, -1.8, '#ff5a4a', '#ff2d1a'); const r = pose(g, new THREE.SphereGeometry(0.09, 14, 10).scale(1.2, 0.85, 0.6), C, x * 0.92, 1.05, 0.5); r.castShadow = false; }
    boite(g, 1.44, 0.1, 0.16, creme, 0, 0.98, 0.5, 0.045); const pb = new THREE.MeshStandardMaterial({ color: '#cdeeff', transparent: true, opacity: 0.32, roughness: 0.05, envMapIntensity: 1.6 }), vitre = boite(g, 1.32, 0.42, 0.03, pb, 0, 1.2, 0.56, 0.014); vitre.rotation.x = -0.42; vitre.castShadow = false; tube(g, [[-0.7, 1.0, 0.63], [-0.67, 1.4, 0.46], [0.67, 1.4, 0.46], [0.7, 1.0, 0.63]], 0.026, M('#e9eef4', 0.3, 0.6));
    for (const [z, h] of [[1.83, 0.4], [-1.8, 0.42]]) boite(g, 1.4, 0.13, 0.12, M('#e9eef4', 0.3, 0.6), 0, h, z, 0.05); boite(g, 0.42, 0.13, 0.03, M('#ffffff', 0.6), 0, 0.58, -1.84, 0.01); boite(g, 0.62, 0.1, 0.05, noir, 0, 0.56, 1.84, 0.02);
    const vol = new THREE.Group(); vol.position.set(0.4, 1.0, 0.34); vol.rotation.x = -0.45; g.add(vol); pose(vol, new THREE.TorusGeometry(0.17, 0.022, 10, 28), noir); boite(vol, 0.3, 0.035, 0.02, noir, 0, 0, 0, 0.009); pose(vol, new THREE.SphereGeometry(0.045, 14, 10), C);
    for (const [z, l] of [[1.1, av], [-1.08, roues]]) for (const x of [-1, 1]) { const p = new THREE.Group(); p.position.set(x * 0.72, 0, z); g.add(p); const r = roue(p, R, 0.24, 0, R, 0); roues.includes(r) || roues.push(r); if (l === av) av.push(p); }
    return { roues, braquent: av, volant: vol };
  },
  camion(g) {
    const C = M('#2864B7', 0.28, 0.2), noir = M('#1d2433', 0.7), blanc = M('#f7f3e6', 0.55), acier = M('#cfd6de', 0.3, 0.65), R = 0.46, roues = [], av = [];
    // la cabine est ouverte aux fenêtres : on voit Riko au volant
    boite(g, 1.9, 0.95, 1.36, C, 0, 1.08, 1.95, 0.16); boite(g, 1.9, 0.18, 1.36, C, 0, 2.72, 1.92, 0.09); for (const x of [-1, 1]) { boite(g, 0.13, 1.2, 0.13, C, x * 0.88, 2.1, 1.36, 0.06); const m = boite(g, 0.1, 1.24, 0.1, C, x * 0.88, 2.1, 2.5, 0.05); m.rotation.x = -0.09; } boite(g, 1.9, 1.3, 0.1, C, 0, 2.05, 1.3, 0.05);
    const pb = boite(g, 1.7, 1.0, 0.03, new THREE.MeshStandardMaterial({ color: '#cdeeff', transparent: true, opacity: 0.25, roughness: 0.05, envMapIntensity: 1.6 }), 0, 2.12, 2.54, 0.014); pb.rotation.x = -0.09; pb.castShadow = false; boite(g, 1.7, 0.1, 0.2, noir, 0, 1.6, 2.42, 0.04);
    boite(g, 1.5, 0.36, 0.06, noir, 0, 1.2, 2.64, 0.03); for (let i = 0; i < 3; i++) boite(g, 1.4, 0.035, 0.05, acier, 0, 1.09 + i * 0.11, 2.68, 0.015); boite(g, 1.96, 0.26, 0.22, acier, 0, 0.62, 2.6, 0.09); for (const x of [-1, 1]) { phare(g, 0.15, x * 0.72, 0.9, 2.65); const r = boite(g, 0.07, 0.42, 0.22, noir, x * 1.12, 2.05, 2.5, 0.03); r.rotation.y = x * -0.25; tube(g, [[x * 0.92, 2.25, 2.46], [x * 1.12, 2.24, 2.5]], 0.02, noir); phare(g, 0.1, x * 0.75, 0.86, -3.13, '#ff5a4a', '#ff2d1a'); tube(g, [[x * 0.72, 2.8, 1.36], [x * 0.72, 3.02, 1.32]], 0.05, acier); }
    boite(g, 1.0, 0.24, 5.6, noir, 0, 0.68, -0.3, 0.06); boite(g, 2.04, 2.1, 4.1, blanc, 0, 1.98, -1.04, 0.12); boite(g, 2.07, 0.34, 4.12, M('#F39C12', 0.4), 0, 1.36, -1.04, 0.06); boite(g, 1.96, 0.16, 0.14, acier, 0, 0.66, -3.08, 0.05); boite(g, 0.05, 1.9, 0.03, acier, 0, 1.98, -3.1, 0.01);
    for (let i = 0; i < 6; i++) boite(g, 0.24, 0.12, 0.02, M(i % 2 ? '#ffffff' : '#e5432f', 0.5), -0.75 + i * 0.3, 1.12, -3.12, 0.008);
    const vol = new THREE.Group(); vol.position.set(0.5, 1.74, 2.16); vol.rotation.x = -0.75; g.add(vol); pose(vol, new THREE.TorusGeometry(0.22, 0.025, 10, 28), noir); boite(vol, 0.4, 0.04, 0.02, noir, 0, 0, 0, 0.009);
    for (const [z, d] of [[1.95, true], [-1.6, false], [-2.6, false]]) for (const x of [-1, 1]) { const p = new THREE.Group(); p.position.set(x * 0.86, 0, z); g.add(p); roues.push(roue(p, R, 0.32, 0, R, 0)); if (d) av.push(p); }
    return { roues, braquent: av, volant: vol };
  },
};
/** Une seule forme par matière : cent morceaux deviennent une dizaine de dessins. `sauf` : les groupes qui bougent gardent leur place. */
function fusionner(g, sauf = new Set()) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), lots = new Map(), voir = (o) => { for (const c of [...o.children]) { if (sauf.has(c)) continue; if (c.isMesh) { const q = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld)); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); q.morphAttributes = {}; const m = c.material; (lots.get(m) || lots.set(m, { l: [], ombre: false }).get(m)).l.push(q); lots.get(m).ombre ||= c.castShadow; c.geometry.dispose(); c.removeFromParent(); } else { voir(c); if (!c.children.length) c.removeFromParent(); } } };
  voir(g); for (const [m, { l, ombre }] of lots) { const x = new THREE.Mesh(mergeGeometries(l), m); x.castShadow = ombre; x.receiveShadow = true; g.add(x); } return g;
}
/** Un véhicule garé : une seule pièce, sans mouvement. */
export function garerVehicule(id, teinte) { const g = new THREE.Group(); FABRIQUE[id](g, teinte); return fusionner(g); }
/** Fabrique un véhicule ; `vit` l'anime. */
export function creerVehicule(id) {
  const g = new THREE.Group(), corps = new THREE.Group(); g.add(corps); const o = FABRIQUE[id](corps); let br = 0, tour = 0;
  const vifs = new Set([...o.roues, o.guidon, o.pedales, o.volant, ...(o.braquent || [])].filter(Boolean)); for (const v of vifs) fusionner(v, vifs); fusionner(corps, new Set([...vifs, ...o.roues.map((r) => r.parent).filter((p) => p !== corps)]));
  g.userData.vit = (dt, vitesse, braque) => {
    for (const r of o.roues) r.rotation.x += vitesse / r.R * dt; br += (THREE.MathUtils.clamp(braque, -1, 1) - br) * Math.min(1, dt * 8); if (o.guidon) { o.guidon.rotation.y = br * 0.42; corps.rotation.z = -br * (id === 'moto' ? 0.24 : 0.14) * Math.min(1, vitesse / 5); } for (const p of o.braquent || []) p.rotation.y = br * 0.5; if (o.volant) o.volant.rotation.z = -br * 1.6;
    if (o.pedales) { tour += Math.min(9, vitesse * 1.05) * dt; o.pedales.rotation.x = tour; } g.userData.tour = tour; g.userData.pente = corps.rotation.z;
  };
  return g;
}
/** Le casque de Riko : une coque ronde, une bande et une jugulaire. `r` : le rayon de sa tête. */
export function casque(r = 0.3, c = '#e5432f') {
  const g = new THREE.Group(), coque = pose(g, new THREE.SphereGeometry(r, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), M(c, 0.25, 0.1, { side: THREE.DoubleSide })); coque.scale.set(1, 0.92, 1.08); for (const x of [-0.42, 0, 0.42]) { const b = pose(g, new THREE.TorusGeometry(r * 1.03 * Math.cos(x * 0.9), r * 0.045, 8, 28, Math.PI), M('#ffffff', 0.4), x * r, 0, 0); b.rotation.y = Math.PI / 2; b.scale.set(1.08, 0.95, 1); } return g;
}
