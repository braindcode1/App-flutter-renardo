// Les six pouvoirs servent à retrouver un secret dans un AUTRE monde.
// Les cristaux sont la clef ; les cartes gagnées en apprenant donnent une aide,
// jamais un prix à payer. Les IDs historiques vent/air demeurent inchangés.
export const POUVOIRS = Object.freeze({
  terre: { nom: 'Terre', action: 'Faire pousser', titre: 'Le pont de racines', lieu: 'feu', conseil: 'Fais pousser un pont au-dessus de la lave.' },
  feu: { nom: 'Feu', action: 'Allumer', titre: 'Les lanternes perdues', lieu: 'vent', conseil: 'Rallume trois lanternes en suivant le chemin.' },
  eau: { nom: 'Eau', action: 'Faire voguer', titre: 'Le courant secret', lieu: 'terre', conseil: 'Traverse le courant pour retrouver un îlot secret.' },
  vent: { nom: 'Air', action: 'Planer', titre: 'Le vol au-dessus des eaux', lieu: 'eau', conseil: 'Prends le vent pour planer jusqu’au secret.' },
  air: { nom: 'Éther', action: 'Révéler', titre: 'La constellation cachée', lieu: 'harmonie', conseil: 'Suis les étoiles et relie-les dans l’ordre.' },
  harmonie: { nom: 'Amour', action: 'Réunir', titre: 'Les amis séparés', lieu: 'air', conseil: 'Écoute deux amis et aide-les à se retrouver.' },
});
const NOM_MONDE = { terre: 'la Terre', feu: 'le Feu', eau: 'l’Eau', vent: 'l’Air', air: 'l’Éther', harmonie: 'le jardin de l’Amour' };
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const point = (angle, rayon) => ({ x: Math.sin(angle) * rayon, z: Math.cos(angle) * rayon });
export const pouvoirDuMonde = (id) => Object.keys(POUVOIRS).find((p) => POUVOIRS[p].lieu === id);
export const secretDuPouvoir = (id) => 'pouvoir-' + POUVOIRS[id].lieu;
export function niveauPouvoir(donnees, id) {
  const rang = donnees?.cartesAventure?.affinites?.[id]?.rang;
  return { ouvert: !!donnees?.cristaux?.includes(id), rang: Number.isInteger(rang) ? Math.min(3, Math.max(0, rang)) : 0 };
}
export function aidePouvoir(id, rang) {
  if (rang <= 0) return 'Pouvoir de base';
  return id === 'terre' ? 'Pont plus large' : id === 'eau' || id === 'vent' ? 'Trajet plus rapide' : id === 'air' ? (rang >= 2 ? 'Deux étoiles révélées à la fois' : 'Étoiles plus faciles à toucher') : 'Portée agrandie';
}
const estLibre = (p, objets, murs, r = 2.4) => objets.every((o) => distance(p, o) >= r) && murs.every(([x, z, rayon]) => distance(p, { x, z }) >= rayon + 1.1);

// Les quais secrets sont en dehors des deux îlots du plan d'origine. Le départ
// est sur l'anneau des karts (sol plat) ; le petit îlot ajouté est toujours au sec.
export function siteMaritime(plan, objets = [], murs = []) {
  if (!plan.anneau) return null;
  for (const a of [2.28, -2.28, 1.03, -1.03, 2.72, -2.72, 0.5, -0.5]) {
    const depart = point(a, plan.anneau - 1.4);
    const arrivee = point(a, plan.rayon + 12);
    const y = plan.hauteur(depart.x, depart.z);
    const voisin = point(a, plan.anneau - 2.1);
    if (y <= plan.mer + 0.5 || Math.abs(y - plan.hauteur(voisin.x, voisin.z)) > 0.35 || !estLibre(depart, objets, murs, 3.5)) continue;
    if (plan.ilots.some((i) => distance(i, arrivee) < i.rayon + 7)) continue;
    return { depart, arrivee, y, angle: a };
  }
  return null;
}
export function pasDuPont(site, rang) {
  const l = distance(site.depart, site.arrivee), r = 1.45 + 0.2 * rang, n = Math.ceil(l / 1.65);
  return Array.from({ length: n + 1 }, (_, i) => ({ x: site.depart.x + (site.arrivee.x - site.depart.x) * i / n, z: site.depart.z + (site.arrivee.z - site.depart.z) * i / n, y: site.y, r }));
}
// Le chemin est déjà plat, y compris les îles de l'Éther. Les points sont
// testés contre les bâtiments, les pierres de cours et leurs zones d'action.
export function siteTerrestre(plan, objets = [], murs = []) {
  const candidats = [];
  for (const [a, b] of plan.chemins) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 4) continue;
    for (let d = 2; d < l - 1; d += 2.5) for (const cote of [1.1, -1.1, 0]) {
      const p = { x: a[0] + (b[0] - a[0]) * d / l - (b[1] - a[1]) * cote / l, z: a[1] + (b[1] - a[1]) * d / l + (b[0] - a[0]) * cote / l };
      if (plan.hauteur(p.x, p.z) <= plan.mer + 0.5 || plan.auChemin(p.x, p.z) > 1.8 || !estLibre(p, objets, murs) || candidats.some((c) => distance(c, p) < 1.8)) continue;
      candidats.push(p);
    }
  }
  const depart = { x: plan.depart[0], z: plan.depart[1] };
  candidats.sort((a, b) => distance(a, depart) - distance(b, depart));
  for (const debut of candidats) {
    const suivants = [debut];
    for (let i = 1; i < 4; i++) {
      const dernier = suivants.at(-1), libre = candidats.filter((p) => suivants.every((s) => distance(s, p) > 4.5));
      libre.sort((a, b) => distance(a, dernier) - distance(b, dernier));
      if (!libre.length) break;
      suivants.push(libre[0]);
    }
    if (suivants.length === 4) return suivants;
  }
  return null;
}
export function dureeTraversee(id, rang) {
  return Math.max(2.4, (id === 'vent' ? 5.2 : 5.8) - rang * 0.65);
}
export function prochaineEtoile(faites, i) {
  return i === faites.length;
}

/**
 * S est le petit adaptateur de la scène d'aventure. Les épreuves utilisent
 * les actions et collisions existantes, et les anciens décors/animaux.
 * Pas de score d'épreuve temporaire, ni de carte consommée.
 */
export function creerEpreuvesPouvoirs(S) {
  const D = S.D, joueur = S.joueur;
  const rang = (id) => niveauPouvoir(S.donnees, id).rang;
  const trouve = (id) => S.donnees.eclats.includes(secretDuPouvoir(id));
  const actif = (id) => niveauPouvoir(S.donnees, id).ouvert;
  const couleur = (id) => D.COULEURS[id];
  const icone = (id) => id === 'harmonie' ? 'coeur' : id;
  const enCours = () => S.occupe() || S.jeu.enCourse() || S.tuto.actif() || S.cinema.actif() || !!joueur.vehicule || !!joueur.saut;
  function lieuObjet(p, id, textes, action, r = 2.4) {
    return S.objet(p.x, p.z, r, textes, () => { if (!enCours()) { S.quitterKart(); return action(); } }, { type: 'pouvoir', icone: icone(id) });
  }
  function marque(p, id, titre, sous, h = 2.8) {
    const o = S.texte(titre, sous, couleur(id));
    o.position.set(p.x, S.sol(p.x, p.z) + h, p.z); S.monde.groupe.add(S.horsFilm(o)); return o;
  }
  function poser(p, o) {
    return S.poser(S.horsFilm(o), p.x, p.z);
  }
  async function autoriser(id) {
    const p = POUVOIRS[id], n = niveauPouvoir(S.donnees, id);
    if (!n.ouvert) {
      await S.dialogue(p.titre, `Le cristal de ${p.nom} doit d’abord briller. Rallume son temple pour revenir essayer ce pouvoir !`, ['Je reviendrai']);
      return false;
    }
    const a = await S.dialogue(p.titre, `${p.conseil}\n${n.rang ? 'Tes cartes : rang ' + n.rang + ' — ' + aidePouvoir(id, n.rang) + '.' : 'Tu peux déjà utiliser ce pouvoir, même sans carte.'}`, [p.action, 'Plus tard']);
    return a === 0;
  }
  function recompense(id, p) {
    if (trouve(id)) return;
    S.gagnerEclat(secretDuPouvoir(id)); S.sons.fanfare();
    S.eclabousser(p.x, S.sol(p.x, p.z) + 1.3, p.z, couleur(id), 36); S.bandeau('Un secret retrouvé !', 'Un éclat de lumière rejoint ton Arbre-Livre.');
    S.geste('Victory_Cheer');
  }
  function platforme(p, y, r, id) {
    const o = D.forme('tube', couleur(id), [p.x, y - 0.2, p.z], [r, 0.4, r]);
    S.monde.groupe.add(S.horsFilm(o)); S.monde.passerelles.push({ x: p.x, z: p.z, r, y, o }); return o;
  }
  async function maritime(plan, id) {
    const monde = S.monde, site = siteMaritime(plan, monde.objets, monde.murs);
    if (!site) return;
    const { depart, arrivee, y, angle } = site;
    // Le point d'arrivée existe dès le départ. On ne peut l'atteindre qu'avec
    // un pont ou le trajet magique (distance > saut normal).
    platforme(arrivee, y, 2.7, id);
    const cristal = D.cristal(couleur(id), 1.4); cristal.position.set(arrivee.x, y + 1.4, arrivee.z); monde.groupe.add(S.horsFilm(cristal));
    cristal.visible = !trouve(id);
    monde.majs.push((t) => { cristal.rotation.y = t * 1.4; cristal.position.y = y + 1.4 + Math.sin(t * 2) * 0.12; });
    const modele = D.ENIGMES[id].objet(); poser(depart, modele); marque(depart, id, POUVOIRS[id].titre, 'Secret de ' + POUVOIRS[id].nom);
    let ouvert = false, actifTrajet = false;
    const initial = lieuObjet(depart, id, [POUVOIRS[id].action, POUVOIRS[id].titre], async () => {
      if (!(await autoriser(id)) || S.monde !== monde) return;
      if (id === 'terre') {
        if (ouvert) return;
        ouvert = true; modele.userData.eveil(1);
        for (const p of pasDuPont(site, rang(id))) {
          // L'allée a une véritable collision de surface, pas une téléportation.
          const o = D.ENIGMES.terre.pas(); o.scale.setScalar(p.r / 1.25);
          o.position.set(p.x, p.y, p.z); o.rotation.y = angle; monde.groupe.add(S.horsFilm(o)); monde.passerelles.push({ ...p, o });
        }
        S.retirer(initial); S.bandeau('Le pont pousse !', 'Traverse les racines, puis touche le cristal secret.'); S.sons.eclat(); return;
      }
      await trajet(depart, arrivee);
    });
    let gain;
    if (!trouve(id)) gain = S.objet(arrivee.x, arrivee.z, 1.8, ['Retrouver', 'Le cristal secret'], () => {
      if (!actif(id) || (id === 'terre' && !ouvert) || actifTrajet || !arrive) return;
      S.retirer(gain); cristal.visible = false; recompense(id, arrivee);
    }, { type: 'pouvoir', icone: icone(id) });
    let arrive = id === 'terre';
    // Point de retour séparé du cristal, pour qu'il reste toujours possible de revenir.
    if (id !== 'terre') {
      const retour = { x: arrivee.x + Math.cos(angle) * 1.65, z: arrivee.z - Math.sin(angle) * 1.65 };
      lieuObjet(retour, id, ['Rentrer', 'Revenir sur le chemin'], async () => { if (actif(id)) await trajet(arrivee, depart); }, 1.4);
    }
    async function trajet(de, vers) {
      if (actifTrajet || S.monde !== monde) return;
      actifTrajet = true; joueur.vitesse = 0; joueur.cap = Math.atan2(vers.x - de.x, vers.z - de.z);
      // Le courant et le vol empruntent un véhicule d'origine (aucun modèle
      // supplémentaire). Le retour s'effectue sans coût.
      const support = D.VEHICULES[id](); support.rotation.y = joueur.cap;
      monde.groupe.add(S.horsFilm(support)); joueur.vehicule = support; S.parle(true); S.sons.turbo();
      const duree = dureeTraversee(id, rang(id)), depuis = { x: joueur.x, z: joueur.z };
      try {
        await S.animer(duree, (k) => {
          const t = k * k * (3 - 2 * k), courbe = Math.sin(k * Math.PI);
          const x = depuis.x + (vers.x - depuis.x) * t;
          const z = depuis.z + (vers.z - depuis.z) * t;
          const h = id === 'eau' ? y - (y - plan.mer - 0.18) * courbe + Math.sin(k * 18) * 0.07 : y + courbe * 4.8;
          support.position.set(x, h, z); joueur.x = x; joueur.z = z; joueur.y = h + 0.55;
        });
      } finally {
        monde.groupe.remove(support); joueur.vehicule = null; S.parle(false); actifTrajet = false;
      }
      if (S.monde !== monde) return;
      joueur.x = vers.x; joueur.z = vers.z; joueur.y = S.sol(vers.x, vers.z); joueur.vitesse = 0;
      arrive = vers === arrivee; if (arrive) S.bandeau('Te voilà !', 'Touche le secret, puis utilise le retour.');
      for (const a of S.equipe()) { a.x = joueur.x; a.z = joueur.z; }
    }
  }
  async function terrestre(plan, id) {
    const monde = S.monde, site = siteTerrestre(plan, monde.objets, monde.murs);
    if (!site) return;
    const [debut, ...points] = site;
    const p = POUVOIRS[id], fini = trouve(id);
    marque(debut, id, p.titre, 'Secret de ' + p.nom);
    if (fini) { const o = D.cristal(couleur(id), 1); poser(debut, o); return; }
    const station = D.cristal(couleur(id), 1.6); poser(debut, station);
    let commence = false, visites = [], markers = [];
    const ouvrir = lieuObjet(debut, id, [p.action, p.titre], async () => {
      if (commence || !(await autoriser(id)) || S.monde !== monde) return;
      commence = true; S.retirer(ouvrir); S.sons.eclat();
      const c = 2.35 + rang(id) * 0.25;
      if (id === 'feu' || id === 'air') {
        const revele = () => {
          for (const [i, m] of markers.entries()) {
            const visible = id === 'feu' || i <= visites.length + (rang(id) >= 2 ? 1 : 0);
            m.o.visible = visible; m.pan.visible = visible;
            if (m.action) { m.action.r = visible ? c : 0; m.action.cacheCarte = !visible; }
          }
        };
        for (const [i, point] of points.entries()) {
          const o = poser(point, D.ENIGMES[id].objet());
          const pan = marque(point, id, id === 'feu' ? 'Lanterne ' + (i + 1) : 'Étoile ' + (i + 1), id === 'air' ? 'Constellation' : 'Le chemin des lumières');
          const interact = lieuObjet(point, id, [id === 'feu' ? 'Allumer' : 'Relier', id === 'feu' ? 'La lanterne ' + (i + 1) : 'L’étoile ' + (i + 1)], () => {
            if (visites.includes(i)) return;
            if (id === 'air' && !prochaineEtoile(visites, i)) { S.bandeau('Une étoile à la fois', 'Cherche d’abord l’étoile ' + (visites.length + 1)); return; }
            if (id === 'air' && i > 0) {
              const avant = points[i - 1], dx = point.x - avant.x, dz = point.z - avant.z;
              const y0 = S.sol(avant.x, avant.z) + 1.7, y1 = S.sol(point.x, point.z) + 1.7;
              const lien = D.forme('cube', '#ffe28a', [(point.x + avant.x) / 2, (y0 + y1) / 2, (point.z + avant.z) / 2], [0.09, 0.09, Math.hypot(dx, dz, y1 - y0)], { lueur: 0.8, r: [-Math.atan2(y1 - y0, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0] });
              monde.groupe.add(S.horsFilm(lien));
            }
            visites.push(i); o.userData.eveil(1); S.retirer(interact); markers[i].action = null;
            S.sons.eclat(); S.eclabousser(point.x, S.sol(point.x, point.z) + 1.5, point.z, couleur(id), 16);
            if (visites.length === points.length) recompense(id, point);
            else { revele(); S.bandeau(id === 'feu' ? 'Une lanterne rallumée !' : 'Une étoile reliée !', visites.length + ' sur ' + points.length); }
          }, c);
          markers.push({ o, pan, action: interact });
        }
        revele(); S.bandeau(p.titre, id === 'feu' ? 'Va vers les lanternes et allume-les.' : 'Suis les étoiles dans l’ordre.'); 
      } else {
        const noms = ['lapin', 'chouette'], amis = [];
        for (const [i, point] of points.slice(0, 2).entries()) {
          let modele = null;
          try { modele = await S.modele('animaux/' + noms[i], 1.4); } catch (_) { /* un repère reste utilisable */ }
          if (S.monde !== monde) return;
          const o = poser(point, modele?.objet || D.cristal(couleur(id), 1.1));
          if (modele?.anim) monde.mixers.push(modele.anim.mixer);
          const pan = marque(point, id, i === 0 ? 'Le lapin' : 'La chouette', 'Écouter');
          const ami = { o, anim: modele?.anim, point, pan }; amis.push(ami);
          const interact = lieuObjet(point, id, ['Écouter', i === 0 ? 'Le lapin' : 'La chouette'], async () => {
            if (visites.includes(i)) return;
            ami.anim?.jouer('Coucou');
            if (await S.dialogue(i === 0 ? 'Le lapin' : 'La chouette', 'Mon ami me manque. Veux-tu m’aider à le retrouver ?', ['Oui, je t’écoute', 'Plus tard']) !== 0 || S.monde !== monde) return;
            visites.push(i); S.retirer(interact); ami.anim?.jouer('Bravo');
            if (visites.length < 2) S.bandeau('Merci de ton écoute !', 'Va maintenant écouter l’autre ami.');
            else rendezVous();
          }, c);
        }
        function rendezVous() {
          const rencontre = points[2];
          marque(rencontre, id, 'Le rendez-vous', 'Les deux amis');
          const action = lieuObjet(rencontre, id, ['Réunir', 'Le lapin et la chouette'], async () => {
            S.retirer(action); S.parle(true);
            try {
              await S.animer(2.6, (t) => amis.forEach((a, i) => {
                const x = a.point.x + (rencontre.x + (i ? 1 : -1) - a.point.x) * t, z = a.point.z + (rencontre.z - a.point.z) * t;
                a.o.position.set(x, Math.max(plan.base, S.sol(x, z)) + Math.sin(t * Math.PI) * 0.2, z);
              }));
            } finally { S.parle(false); }
            if (S.monde !== monde) return;
            for (const a of amis) { monde.groupe.remove(a.pan); a.anim?.jouer('Danse'); }
            recompense(id, rencontre);
          }, c);
          S.bandeau('Les deux amis t’attendent', 'Rejoins le rendez-vous pour les réunir.');
        }
        S.bandeau(p.titre, 'Écoute les deux amis, puis retrouve-les.');
      }
    });
  }
  return {
    poser(plan) { const id = pouvoirDuMonde(S.monde.id); if (!id || plan.grand || plan.ile || plan.famille) return; return ['terre', 'eau', 'vent'].includes(id) ? maritime(plan, id) : terrestre(plan, id); },
    async carnet() {
      if (enCours()) return;
      const id = pouvoirDuMonde(S.monde.id), p = POUVOIRS[id];
      let phrase = '';
      if (p) phrase = `${p.titre} : ${trouve(id) ? 'secret retrouvé !' : actif(id) ? p.conseil + ' Suis le repère coloré sur la carte.' : 'Il te faut le cristal de ' + p.nom + '.'}\n\n`;
      phrase += Object.entries(POUVOIRS).map(([id, p]) => `${actif(id) ? '✓' : '○'} ${p.nom} · ${NOM_MONDE[p.lieu]}${actif(id) && rang(id) ? ' · rang ' + rang(id) : ''}`).join('\n');
      await S.dialogue('Les six pouvoirs', phrase, ['Continuer']);
    }
  };
}
