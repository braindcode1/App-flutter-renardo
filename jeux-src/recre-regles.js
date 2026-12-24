// Les règles des jeux de la récré, sans image : tout est calculé pareil sur les deux téléphones d'une partie à deux.
export const BUT = { large: 2.4, haut: 1.95, z: -6 };
export const MANCHES = 5, POINTS = 5;

/** Un tir au but : le gardien, qui plonge vers `g`, arrête-t-il le ballon envoyé en (x, y) ? */
export const arrete = (x, y, g) => Math.abs(x - g) < (y > 1.5 ? 0.55 : 0.95);

/** Un lancer au panier : la force `p` (0 à 1) est bonne près du milieu de la jauge. */
export const dedans = (p) => Math.abs(p - 0.5) < 0.09;

/** Le cercle des billes : `R` du cercle, `r` des billes, `C` du calot. */
export const CERCLE = { R: 1.45, r: 0.085, C: 0.115, vmax: 5.2, frein: 1.55, depart: 2.05 };
export function billesDepart() {
  const l = [{ x: 0, z: 0 }];
  for (let i = 0; i < 6; i++) { const [x, z] = [[1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0], [-0.5, -0.866], [0.5, -0.866]][i]; l.push({ x: x * 0.52, z: z * 0.52 }); }
  return l.map((b) => ({ ...b, vx: 0, vz: 0, r: CERCLE.r, m: 1, la: true }));
}
/** Un pas de 1/240 s : ça roule, ça freine, ça se cogne. Vrai tant que quelque chose bouge. */
export function rouler(billes, dt = 1 / 240) {
  let bouge = false;
  for (const b of billes) {
    if (!b.la) continue;
    const v = Math.sqrt(b.vx * b.vx + b.vz * b.vz);
    if (v < 0.02) { b.vx = b.vz = 0; continue; }
    bouge = true;
    const f = Math.max(0, v - CERCLE.frein * dt) / v;
    b.vx *= f; b.vz *= f; b.x += b.vx * dt; b.z += b.vz * dt;
  }
  for (let i = 0; i < billes.length; i++) for (let j = i + 1; j < billes.length; j++) {
    const a = billes[i], b = billes[j];
    if (!a.la || !b.la) continue;
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.sqrt(dx * dx + dz * dz), s = a.r + b.r;
    if (d >= s || d === 0) continue;
    const nx = dx / d, nz = dz / d, t = a.m + b.m, trop = s - d;
    a.x -= nx * trop * b.m / t; a.z -= nz * trop * b.m / t; b.x += nx * trop * a.m / t; b.z += nz * trop * a.m / t;
    const u = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
    if (u <= 0) continue;
    const q = 1.92 * u / t;
    a.vx -= q * b.m * nx; a.vz -= q * b.m * nz; b.vx += q * a.m * nx; b.vz += q * a.m * nz;
  }
  return bouge;
}
export const sortie = (b) => b.x * b.x + b.z * b.z > CERCLE.R * CERCLE.R;

/** Les échanges : la table de ping-pong et le court de tennis. `Z` : où se tient le joueur ; `portee` : jusqu'où il attrape. */
export const TERRAINS = {
  pingpong: { L: 1.45, l: 0.85, y: 0.8, Z: 1.95, filet: 0.17, balle: 0.045, portee: 0.42, temps: [1.75, 1.05], marge: 1.25, haut: 0.42, frappe: 1.05 },
  tennis: { L: 6, l: 2.6, y: 0, Z: 6.6, filet: 0.85, balle: 0.09, portee: 0.85, temps: [2.2, 1.35], marge: 3.1, haut: 1.9, frappe: 0.95 },
};
/** Une frappe : de `xa` (joueur `i`) vers le rebond `xb`, en `T` secondes jusqu'à la raquette d'en face. */
export function trajet(t, i, xa, xb) {
  const s = i ? -1 : 1, za = t.Z * s * 0.96, zb = -t.L * s * 0.62, zc = -za, k = (za - zb) / (za - zc);
  return { za, zb, zc, k, xc: xa + (xb - xa) / k };
}
export function balle(t, i, xa, xb, u) {
  const { za, zb, zc, k, xc } = trajet(t, i, xa, xb), arc = (a, b, h, v) => a + (b - a) * v + 4 * h * v * (1 - v);
  if (u < k) { const v = u / k; return { x: xa + (xb - xa) * v, y: arc(t.frappe, t.y + t.balle, t.haut, v), z: za + (zb - za) * v }; }
  const v = (u - k) / (1 - k);
  return { x: xb + (xc - xb) * v, y: arc(t.y + t.balle, t.frappe, t.haut * 0.35, v), z: zb + (zc - zb) * v };
}
