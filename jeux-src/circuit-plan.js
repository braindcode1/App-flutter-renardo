// Plan du circuit des jeux (sans three.js, testé par circuit-plan.test.mjs) : la piste serpente en rangées sur une
// grille de cases de COTE mètres ; chaque case droite porte jusqu'à deux stands (un de chaque côté). Les îles se suivent
// dans l'ordre reçu, séparées par un pont. Rien n'est codé en dur : la carte s'allonge toute seule avec les jeux.
//
// Repère : x vers la droite, z vers l'enfant (la piste monte vers -z), y vers le haut.
// Sens des modèles de piste (assets/3d/circuit/piste-*.glb) : on roule vers +z dans le repère du modèle ; le virage
// entre par le bord -z et sort par le bord +x (il est retourné en miroir pour tourner de l'autre côté).

export const COTE = 4; // taille d'une case (m)
export const PAR_RANGEE = 3; // cases droites par rangée (2 stands chacune)
export const ECART_RANGEES = 3; // rangée suivante, en cases (place pour deux lignes de stands)
export const RECUL_STAND = 0.95; // distance stand ↔ milieu de la piste, en cases
export const BOSSE = 0.9; // hauteur de la colline (montée + descente)

const angle = ([dx, dz]) => Math.atan2(dx, dz); // rotation y qui amène +z sur la direction (dx, dz)

/**
 * stands : [{ id, ile, … }] déjà rangés par île. Renvoie { cases, stands, chemin, iles, bornes } :
 * - cases : [{ i, type, x, z, rot, miroir, ile, debut, fin }] (type : depart | droite | pont | virage | montee | descente
 *   | tunnel | arrivee ; debut/fin : morceau du chemin qui traverse la case) ;
 * - stands : les stands reçus avec x, z, cote (-1 : derrière la piste, +1 : devant), s (abscisse sur le chemin), ile ;
 * - chemin : [{ x, y, z, s }] (s : distance parcourue depuis le départ) ;
 * - iles : [{ ile, disques: [{ x, z, r }], debut, fin, centre }] (sol de chaque île) ;
 * - bornes : { minX, maxX, minZ, maxZ }.
 */
export function planifier(standsRecus) {
  // 1. suite des cases « utiles » : départ, cases à stands, ponts entre les îles, arrivée
  const suite = [{ type: 'depart', stands: [], ile: standsRecus[0]?.ile ?? 'libre' }];
  let i = 0;
  while (i < standsRecus.length) {
    const ile = standsRecus[i].ile;
    const groupe = [];
    while (i < standsRecus.length && standsRecus[i].ile === ile) groupe.push(standsRecus[i++]);
    for (let k = 0; k < groupe.length; k += 2) suite.push({ type: 'droite', stands: groupe.slice(k, k + 2), ile });
    if (i < standsRecus.length) suite.push({ type: 'pont', stands: [], ile: null });
  }
  suite.push({ type: 'arrivee', stands: [], ile: suite[suite.length - 1].ile ?? 'libre' });

  // 2. placement en serpentin : rangée paire de gauche à droite, impaire de droite à gauche, reliées par un virage,
  //    deux cases de liaison (colline ou tunnel, une rangée sur deux) et un second virage
  const colX = (c) => (c - (PAR_RANGEE + 1) / 2) * COTE;
  const rangeeZ = (r) => -r * ECART_RANGEES * COTE;
  const cases = [];
  const ajouter = (c) => { c.i = cases.length; cases.push(c); return c; };
  let rangee = 0, col = 0, dir = 1, derniereIle = suite[0].ile;
  for (let k = 0; k < suite.length; k++) {
    const u = suite[k];
    if (k > 0 && (col < 1 || col > PAR_RANGEE)) {
      // bout de rangée : on monte à la rangée suivante
      const bout = dir > 0 ? PAR_RANGEE + 1 : 0;
      const z0 = rangeeZ(rangee);
      ajouter({ type: 'virage', x: colX(bout), z: z0, entree: [dir, 0], sortie: [0, -1], ile: derniereIle });
      const colline = rangee % 2 === 0;
      for (let j = 1; j < ECART_RANGEES; j++) {
        const type = colline ? (j === 1 ? 'montee' : 'descente') : (j === 1 ? 'droite' : 'tunnel');
        ajouter({ type, liaison: true, x: colX(bout), z: z0 - j * COTE, entree: [0, -1], sortie: [0, -1], ile: derniereIle });
      }
      rangee++;
      dir = -dir;
      ajouter({ type: 'virage', x: colX(bout), z: rangeeZ(rangee), entree: [0, -1], sortie: [dir, 0], ile: derniereIle });
      col = dir > 0 ? 1 : PAR_RANGEE;
    }
    ajouter({ type: u.type, x: colX(col), z: rangeeZ(rangee), entree: [dir, 0], sortie: [dir, 0], ile: u.ile, stands: u.stands });
    if (u.ile) derniereIle = u.ile;
    col += dir;
  }

  // 3. chemin : le milieu de chaque case droite, un quart de cercle dans les virages, une bosse sur la colline
  const chemin = [];
  const point = (x, z, y = 0) => {
    const p = chemin[chemin.length - 1];
    const s = p ? p.s + Math.hypot(x - p.x, z - p.z, y - p.y) : 0;
    chemin.push({ x, y, z, s });
  };
  for (const c of cases) {
    const [ex, ez] = c.entree, [sx, sz] = c.sortie;
    c.debut = chemin.length;
    if (c.type === 'virage') {
      // centre du cercle : coin commun au bord d'entrée et au bord de sortie
      const cx = c.x - (ex * COTE) / 2 + (sx * COTE) / 2, cz = c.z - (ez * COTE) / 2 + (sz * COTE) / 2;
      const a0 = Math.atan2(c.z - (ez * COTE) / 2 - cz, c.x - (ex * COTE) / 2 - cx);
      const a1 = Math.atan2(c.z + (sz * COTE) / 2 - cz, c.x + (sx * COTE) / 2 - cx);
      let da = a1 - a0;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      for (let n = 1; n <= 6; n++) {
        const a = a0 + (da * n) / 7;
        point(cx + Math.cos(a) * (COTE / 2), cz + Math.sin(a) * (COTE / 2));
      }
      // miroir : le modèle tourne vers +x (à droite quand on roule vers +z)
      const croix = ex * sz - ez * sx;
      c.rot = angle(c.entree);
      c.miroir = croix > 0;
    } else {
      const bosse = c.type === 'montee' ? [0.5, 1] : c.type === 'descente' ? [1, 0.5] : null;
      if (bosse) {
        for (let n = 0; n < 4; n++) {
          const t = (n + 0.5) / 4;
          const y = BOSSE * Math.sin(Math.PI * ((c.type === 'montee' ? 0 : 0.5) + t / 2));
          point(c.x + ex * COTE * (t - 0.5), c.z + ez * COTE * (t - 0.5), y);
        }
      } else {
        point(c.x, c.z);
      }
      c.rot = angle(c.entree);
      c.miroir = false;
    }
    c.fin = chemin.length - 1;
  }
  // le chemin commence au bord d'entrée de la ligne de départ et finit après l'arrivée
  const d0 = cases[0], dn = cases[cases.length - 1];
  chemin.unshift({ x: d0.x - (d0.entree[0] * COTE) / 2, y: 0, z: d0.z - (d0.entree[1] * COTE) / 2, s: 0 });
  chemin.push({ x: dn.x + (dn.sortie[0] * COTE) / 2, y: 0, z: dn.z + (dn.sortie[1] * COTE) / 2, s: 0 });
  for (const c of cases) { c.debut += 1; c.fin += 1; }
  cases[0].debut = 0;
  dn.fin = chemin.length - 1;
  for (let n = 1; n < chemin.length; n++) {
    const a = chemin[n - 1], b = chemin[n];
    b.s = a.s + Math.hypot(b.x - a.x, b.z - a.z, b.y - a.y);
  }

  // 4. stands : de part et d'autre des cases droites (le premier derrière la piste, le second devant)
  const stands = [];
  for (const c of cases) {
    (c.stands || []).forEach((st, k) => {
      const cote = k === 0 ? -1 : 1;
      const milieu = chemin[Math.round((c.debut + c.fin) / 2)];
      stands.push({ ...st, x: c.x, z: c.z + cote * RECUL_STAND * COTE, cote, s: milieu.s, ile: c.ile, cas: c.i });
    });
    delete c.stands;
  }

  // 5. sol des îles : des disques sous les cases (sauf les ponts) et sous les stands
  const parIle = new Map();
  const disque = (ile, x, z, r) => {
    if (!ile) return;
    if (!parIle.has(ile)) parIle.set(ile, { ile, disques: [], cases: [] });
    parIle.get(ile).disques.push({ x, z, r });
  };
  for (const c of cases) {
    if (c.type === 'pont') continue;
    disque(c.ile, c.x, c.z, COTE * 0.78);
    parIle.get(c.ile)?.cases.push(c.i);
  }
  for (const st of stands) disque(st.ile, st.x, st.z, COTE * 0.62);
  const iles = [...parIle.values()].map((il) => {
    const xs = il.disques.map((d) => d.x), zs = il.disques.map((d) => d.z);
    return { ...il, centre: { x: (Math.min(...xs) + Math.max(...xs)) / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2 }, debut: Math.min(...il.cases), fin: Math.max(...il.cases) };
  });

  const xs = cases.map((c) => c.x), zs = [...cases.map((c) => c.z), ...stands.map((s) => s.z)];
  const bornes = { minX: Math.min(...xs) - COTE, maxX: Math.max(...xs) + COTE, minZ: Math.min(...zs) - COTE, maxZ: Math.max(...zs) + COTE };
  return { cases, stands, chemin, iles, bornes };
}

/** Position sur le chemin à la distance s (interpolée) : { x, y, z, dx, dz } (dx, dz : direction de la marche). */
export function surChemin(chemin, s) {
  const fin = chemin[chemin.length - 1].s;
  const v = Math.max(0, Math.min(fin, s));
  let a = 0, b = chemin.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (chemin[m].s <= v) a = m; else b = m;
  }
  const p = chemin[a], q = chemin[b];
  const t = q.s > p.s ? (v - p.s) / (q.s - p.s) : 0;
  const l = Math.hypot(q.x - p.x, q.z - p.z) || 1;
  return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, z: p.z + (q.z - p.z) * t, dx: (q.x - p.x) / l, dz: (q.z - p.z) / l };
}

/** Animation de Renardeau devant un stand : celle reçue si le modèle l'a, sinon la valeur par défaut. */
export const ANIMATION_DEFAUT = 'Hop_with_Arms_Raised';
export const animationDuStand = (stand, connues) => (stand && connues.includes(stand.animation) ? stand.animation : ANIMATION_DEFAUT);
