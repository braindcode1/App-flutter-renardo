// Le chemin jusqu'au but, par les routes : un réseau de points tirés du plan, la distance au but en chacun, et le fil à suivre devant l'enfant.
// Aucune image ici : testé par aventure-chemin.test.mjs. Dessiné par aventure-guide.js.
const long = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), TAU = Math.PI * 2;
/** Rouler dans l'herbe coûte plus cher que suivre la route. */
const HERBE = 1.7;

/** Les lignes d'un plan : les routes du Grand Monde, les chemins des autres mondes, l'anneau et la piste. */
function lignes(plan) {
  const l = [], couper = (a, b, pas) => { const n = Math.max(1, Math.round(long(a, b) / pas)); return Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
  for (const r of plan.routes || []) l.push({ P: r.P, ferme: r.ferme });
  for (const [a, b] of plan.entrees || []) l.push({ P: couper(a, b, 5), ferme: false });
  for (const [a, b] of plan.chemins || []) if (long(a, b) > 1) l.push({ P: couper(a, b, 2.5), ferme: false });
  if (plan.anneau) l.push({ P: Array.from({ length: 64 }, (_, i) => [Math.sin(i / 64 * TAU) * plan.anneau, Math.cos(i / 64 * TAU) * plan.anneau]), ferme: true });
  if (plan.piste) l.push({ P: Array.from({ length: Math.round(plan.piste.L / 3) }, (_, i) => { const q = plan.piste.sur(i * 3); return [q.x, q.z]; }), ferme: true });
  return l;
}

/** Tous les points des routes, reliés entre eux ; là où deux routes se touchent, on peut passer de l'une à l'autre. */
export function reseau(plan) {
  const P = [], V = [], ligne = [], joindre = plan.grand ? 7 : 3.2, cases = new Map(), num = (x, z) => Math.floor(x / 8) * 4096 + Math.floor(z / 8);
  const lier = (a, b) => { const d = long(P[a], P[b]); V[a].push(b, d); V[b].push(a, d); };
  lignes(plan).forEach((l, k) => { const d = P.length; for (const p of l.P) { const n = P.push(p) - 1; V.push([]); ligne.push(k); if (n > d) lier(n - 1, n); } if (l.ferme) lier(P.length - 1, d); });
  P.forEach((p, i) => { const c = num(...p); (cases.get(c) || cases.set(c, []).get(c)).push(i); });
  const autour = (x, z, r, f) => { const n = Math.ceil(r / 8); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const k of cases.get(num(x + i * 8, z + j * 8)) || []) { const d = Math.hypot(P[k][0] - x, P[k][1] - z); if (d <= r) f(k, d); } };
  P.forEach((p, i) => autour(p[0], p[1], joindre, (k) => { if (k > i && ligne[k] !== ligne[i]) lier(i, k); }));
  return { P, V, autour, ronds: plan.ronds || [], grand: !!plan.grand };
}

/** De chaque point des routes jusqu'au but : la distance, et le point suivant (Dijkstra, une seule fois par but). */
export function versLeBut(R, but) {
  const { P, V } = R, D = new Float64Array(P.length).fill(Infinity), suite = new Int32Array(P.length).fill(-1), tas = [];
  const monter = (d, n) => { let i = tas.push([d, n]) - 1; while (i) { const p = (i - 1) >> 1; if (tas[p][0] <= d) break; tas[i] = tas[p]; i = p; } tas[i] = [d, n]; };
  const prendre = () => { const t = tas[0], f = tas.pop(); if (tas.length) { let i = 0; for (;;) { let e = 2 * i + 1; if (e >= tas.length) break; if (e + 1 < tas.length && tas[e + 1][0] < tas[e][0]) e++; if (tas[e][0] >= f[0]) break; tas[i] = tas[e]; i = e; } tas[i] = f; } return t; };
  let m = Infinity; for (const p of P) m = Math.min(m, Math.hypot(p[0] - but.x, p[1] - but.z));
  P.forEach((p, i) => { const d = Math.hypot(p[0] - but.x, p[1] - but.z); if (d < m + 12) { D[i] = d * HERBE; monter(D[i], i); } });
  while (tas.length) { const [d, n] = prendre(); if (d > D[n]) continue; const v = V[n]; for (let i = 0; i < v.length; i += 2) { const e = d + v[i + 1]; if (e < D[v[i]] - 1e-9) { D[v[i]] = e; suite[v[i]] = n; monter(e, v[i]); } } }
  return { R, but: { x: but.x, z: but.z }, D, suite };
}

/** Autour d'un rond-point, on tourne en laissant l'île à sa gauche. */
function contourner(fil, ronds, r = 9.2) {
  for (const o of ronds) {
    const dans = (p) => Math.hypot(p[0] - o.x, p[1] - o.z) < r, a = fil.findIndex(dans); if (a < 0) continue; let b = a; while (b + 1 < fil.length && dans(fil[b + 1])) b++;
    if (b + 1 >= fil.length) continue; // le but est dans le rond-point
    const angle = (p) => Math.atan2(p[0] - o.x, p[1] - o.z), de = angle(a ? fil[a - 1] : fil[a]), t = ((angle(fil[b + 1]) - de) % TAU + TAU) % TAU, n = Math.max(1, Math.round(t * r / 3));
    fil.splice(a, b - a + 1, ...Array.from({ length: n + 1 }, (_, i) => [o.x + Math.sin(de + t * i / n) * r, o.z + Math.cos(de + t * i / n) * r]));
  }
  return fil;
}

/** Le fil devant l'enfant : { points, loin }. `portee` : combien de mètres dessiner ; `droite` : l'écart vers la droite de la route. */
export function filDevant(C, x, z, portee = 40, droite = 0) {
  const { R, D, suite, but } = C, { P } = R, direct = Math.hypot(but.x - x, but.z - z), tout = () => couper(contourner(couper([[x, z], [but.x, but.z]], portee + 30), R.ronds), portee);
  if (direct < 14 || !P.length) return { points: tout(), loin: direct };
  let n = -1, m = Infinity; const voir = (k, d) => { if (D[k] + d * HERBE < m) { m = D[k] + d * HERBE; n = k; } };
  R.autour(x, z, 40, voir); if (n < 0) P.forEach((p, k) => voir(k, Math.hypot(p[0] - x, p[1] - z)));
  if (n < 0 || !Number.isFinite(m) || direct * HERBE < m) return { points: tout(), loin: direct }; // couper à travers est plus court
  const l = [P[n]]; let s = 0; while (suite[n] >= 0 && s < portee + 30) { const p = P[n]; n = suite[n]; s += long(p, P[n]); l.push(P[n]); }
  // ce qui est déjà derrière ne se dessine plus
  while (l.length > 1) { const [a, b] = l, dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz || 1, t = ((x - a[0]) * dx + (z - a[1]) * dz) / q; if (t >= 1) { l.shift(); continue; } if (t > 0) l[0] = [a[0] + dx * t, a[1] + dz * t]; break; }
  let f = contourner(l, R.ronds);
  if (droite) f = f.map((p, i) => { const a = f[Math.max(0, i - 1)], b = f[Math.min(f.length - 1, i + 1)], d = long(a, b) || 1; return R.ronds.some((o) => Math.hypot(o.x - p[0], o.z - p[1]) < 12) ? p : [p[0] - (b[1] - a[1]) / d * droite, p[1] + (b[0] - a[0]) / d * droite]; });
  if (suite[n] < 0) f.push([but.x, but.z]);
  return { points: couper([[x, z], ...f], portee), loin: Math.max(direct, m) };
}

/** Une ligne adoucie, un point tous les deux mètres, pas plus loin que `portee`. */
function couper(l, portee) {
  for (let k = 0; k < 2 && l.length > 2; k++) l = [l[0], ...l.slice(1).flatMap((b, i) => { const a = l[i]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), l.at(-1)];
  const f = [l[0]]; let reste = 2, total = 0;
  for (let i = 1; i < l.length; i++) { let a = l[i - 1]; const b = l[i]; for (let d = long(a, b); d >= reste; d = long(a, b)) { a = [a[0] + (b[0] - a[0]) * reste / d, a[1] + (b[1] - a[1]) * reste / d]; f.push(a); reste = 2; total += 2; if (total >= portee) return f; } reste -= long(a, b); }
  if (long(f.at(-1), l.at(-1)) > 0.3) f.push(l.at(-1)); return f;
}
