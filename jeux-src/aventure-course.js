// Une course de karts contre l'ordinateur : trois amis pilotent, lancent des objets, et s'adaptent au niveau choisi.
// Tout se passe en mètres le long de la piste (`d`) et en travers (`cote`). Aucun dessin ici. Testé par aventure-course.test.mjs.
export const NIVEAUX = {
  doux: { nom: 'Tout doux', mot: 'Tes amis roulent tranquillement.', v: 0.84, lance: [16, 26], prix: 1 },
  vif: { nom: 'Vif', mot: 'Ils prennent les turbos et lancent des objets.', v: 0.95, lance: [9, 16], prix: 1.5 },
  champion: { nom: 'Champion', mot: 'Accroche-toi !', v: 1.04, lance: [6, 11], prix: 2 },
};
/** Les objets des boîtes surprises. Personne n'est jamais éliminé : on fait un tour sur soi-même, et on repart. */
export const OBJETS = {
  pomme: { nom: 'La pomme de pin', mot: 'Lance-la devant toi !' },
  miel: { nom: 'Le pot de miel', mot: 'Pose-le derrière toi : ça colle !' },
  bulle: { nom: 'La bulle', mot: 'Elle te protège une fois.' },
  turbo: { nom: 'Le turbo', mot: 'Fonce !' },
  etoile: { nom: "L'étoile arc-en-ciel", mot: 'Rien ne peut t\'arrêter !' },
  renardeau: { nom: 'Le petit Renardeau', mot: 'Ton porte-bonheur : invincible, et les pièces viennent à toi !' },
};
/** Un objet tiré au sort : plus on est loin derrière, plus il est puissant. */
export function tirage(place, hasard = Math.random) {
  const sac = { 1: ['miel', 'miel', 'bulle', 'bulle', 'pomme'], 2: ['pomme', 'pomme', 'miel', 'bulle', 'turbo'], 3: ['pomme', 'pomme', 'turbo', 'turbo', 'bulle', 'etoile'], 4: ['pomme', 'turbo', 'etoile', 'renardeau', 'renardeau'] }[place] || ['pomme', 'miel', 'bulle', 'turbo', 'etoile', 'renardeau'];
  return sac[Math.floor(hasard() * sac.length)];
}
export const POINTS = [10, 7, 5, 3];
const ETOURDI = 1.5;

export function creerCourse(L, vitesse, { tours = 2, niveau = 'vif', hasard = Math.random } = {}) {
  const N = NIVEAUX[niveau] || NIVEAUX.vif, but = L * tours, entre = ([a, b]) => a + (b - a) * hasard();
  const amis = [[-1.3, 0.9], [1.3, 0.965], [0, 1.02]].map(([cote, k], i) => ({ d: 3.5 + i * 2.6, cote, k, base: cote, phase: hasard() * 6, fini: false, etourdi: 0, lance: 4 + entre(N.lance) * 0.6 }));
  const pommes = [], miels = []; let t = 0, evenements = [];
  const tours_ = (d) => ((d % L) + L) % L, ecartSur = (a, b) => { let e = tours_(a) - tours_(b); if (e > L / 2) e -= L; if (e < -L / 2) e += L; return e; };
  const lancer = (objet, de, d, cote) => { if (objet === 'pomme') pommes.push({ de, d: d + 2.2, cote, vie: 3.2 }); else if (objet === 'miel') miels.push({ de, d: d - 2.6, cote, vie: 45, libre: 0.8 }); evenements.push({ type: 'lance', de, objet }); };
  return {
    L, but, tours, amis, pommes, miels,
    /** Le joueur lance ou pose un objet. */
    lancer: (objet, joueur) => lancer(objet, 'toi', joueur.d, joueur.cote),
    /** `joueur` : { d, cote, protege } ; renvoie la place, le tour, et ce qui vient d'arriver. */
    avancer(dt, joueur) {
      t += dt; evenements = [];
      amis.forEach((a, i) => {
        if (a.fini) return;
        a.etourdi = Math.max(0, a.etourdi - dt);
        // ils attendent un peu les retardataires, et accélèrent si l'enfant est loin devant : la course reste serrée
        const ecart = a.d - joueur.d, k = ecart > 9 ? 0.82 : ecart < -14 ? 1.12 : 1;
        a.v = Math.min(1, t / 1.6) * vitesse * N.v * a.k * k * (1 + Math.sin(t * 0.7 + a.phase) * 0.06) * (a.etourdi > 0 ? 0.12 : 1);
        a.d += a.v * dt; let vise = a.base + Math.sin(t * 0.5 + a.phase) * 0.45;
        for (const m of miels) { const e = ecartSur(m.d, a.d); if (niveau !== 'doux' && e > 0 && e < 6 && Math.abs(m.cote - a.cote) < 1.3) vise = m.cote > 0 ? -1.6 : 1.6; } // il évite le miel
        a.cote += (vise - a.cote) * Math.min(1, dt * 1.6);
        if ((a.lance -= dt) < 0) {
          a.lance = entre(N.lance); const devant = [joueur.d, ...amis.filter((b) => b !== a).map((b) => b.d)].some((d) => d - a.d > 3 && d - a.d < 26);
          lancer(devant ? 'pomme' : 'miel', i, a.d, a.cote);
        }
        if (a.d >= but) a.fini = true;
      });
      const pilotes = [{ id: 'toi', d: joueur.d, cote: joueur.cote, protege: joueur.protege }, ...amis.map((a, i) => ({ id: i, d: a.d, cote: a.cote, a, protege: a.etourdi > 0 || a.fini }))];
      const toucher = (p, objet, de) => { if (p.a && !p.protege) p.a.etourdi = ETOURDI; evenements.push({ type: 'touche', qui: p.id, objet, de, protege: !!p.protege }); };
      for (let i = pommes.length - 1; i >= 0; i--) {
        const o = pommes[i]; o.vie -= dt; const cible = pilotes.filter((p) => p.id !== o.de && ecartSur(p.d, o.d) > -0.5 && ecartSur(p.d, o.d) < 30).sort((a, b) => ecartSur(a.d, o.d) - ecartSur(b.d, o.d))[0];
        o.d += vitesse * 2.1 * dt; if (cible) o.cote += (cible.cote - o.cote) * Math.min(1, dt * 2.4);
        const p = pilotes.find((q) => q.id !== o.de && Math.abs(ecartSur(q.d, o.d)) < 1.3 && Math.abs(q.cote - o.cote) < 1.1);
        if (p) toucher(p, 'pomme', o.de); if (p || o.vie < 0) pommes.splice(i, 1);
      }
      for (let i = miels.length - 1; i >= 0; i--) {
        const o = miels[i]; o.vie -= dt; o.libre -= dt; const p = pilotes.find((q) => (q.id !== o.de || o.libre < -2) && o.libre < 0 && Math.abs(ecartSur(q.d, o.d)) < 1.1 && Math.abs(q.cote - o.cote) < 1);
        if (p) toucher(p, 'miel', o.de); if (p || o.vie < 0) miels.splice(i, 1);
      }
      return { place: 1 + amis.filter((a) => a.fini || a.d > joueur.d).length, tour: Math.min(tours, 1 + Math.floor(Math.max(0, joueur.d) / L)), fini: joueur.d >= but, evenements };
    },
  };
}

/** La coupe : cinq courses, des points à chaque arrivée. `places` : la place du joueur à chaque course. */
export function classementCoupe(resultats) {
  const total = {}; for (const r of resultats) r.forEach((nom, i) => { total[nom] = (total[nom] || 0) + POINTS[i]; });
  return Object.entries(total).sort((a, b) => b[1] - a[1] || (a[0] === 'Renardeau' ? -1 : b[0] === 'Renardeau' ? 1 : 0)).map(([nom, points]) => ({ nom, points }));
}
