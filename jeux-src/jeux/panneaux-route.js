// Jeu — Les panneaux de la route (sécurité, leçon 751). 1) la famille, d'après la forme et la couleur ; 2) le sens du panneau ;
// 3) retrouver le panneau demandé. Après chaque réponse, une phrase explique le panneau. Panneaux officiels, jamais redessinés.
import { creerEcole, PANNEAUX, imagePanneau, leurres } from '../auto-ecole.js';

const FAM = [['danger', 'Attention, danger', '#C0392B'], ['interdiction', 'C’est interdit', '#8E1B1B'], ['obligation', 'C’est obligatoire', '#1F4FA3'], ['indication', 'Bon à savoir', '#2E8B57']];
const POURQUOI = { danger: 'Un triangle au bord rouge annonce un danger.', interdiction: 'Un rond avec du rouge interdit.', obligation: 'Un rond bleu oblige.', indication: 'Un carré ou un rectangle donne un renseignement.' };
const REGLE = 'Regarde la forme et la couleur. Que veut dire ce panneau ?', CHERCHE = 'Maintenant, retrouve le bon panneau.', FIN = 'Triangle, danger. Rond rouge, interdit. Rond bleu, obligatoire. Carré, bon à savoir.';
const A = 4, B = 6, C = 3, TOTAL = A + B + C;
export default {
  id: 'panneaux-route',
  async creer(api) {
    const { hud } = api, m = await creerEcole(api), route = PANNEAUX.filter((p) => p.route);
    return m.lancer(async () => {
      api.dire(REGLE);
      for (const [i, [fam]] of api.melanger(FAM).entries()) {
        const p = api.melanger(route.filter((x) => x.famille === fam && !['b6a', 'b6d'].includes(x.id)))[0];
        hud.consigne(`Panneau ${i + 1} / ${TOTAL}`); hud.question(i ? 'De quelle famille est-il ?' : REGLE); window.__ecole = { phase: 'famille', i };
        m.panneau(m.signe(p.id) + m.choix(FAM.map(([k, t, c]) => [k, t, c]), { deux: true }));
        const bien = await m.reponse(fam, () => `${POURQUOI[fam]} Essaie encore !`); m.manche(bien, TOTAL); m.verdict(true); hud.question(null); await api.attendre(0.5);
        api.dire(`${p.nom}. ${p.sens}`); await m.expliquer(m.signe(p.id) + m.fiche(p.nom, `${POURQUOI[fam]} ${p.sens}`));
      }
      const L = api.melanger(route.filter((p) => p.famille !== 'plaque')).slice(0, B + C);
      for (const [i, p] of L.slice(0, B).entries()) {
        hud.consigne(`Panneau ${A + i + 1} / ${TOTAL}`); hud.question('Que veut dire ce panneau ?'); if (!i) api.dire('Que veut dire ce panneau ?'); window.__ecole = { phase: 'sens', i };
        m.panneau(m.signe(p.id) + m.choix(api.melanger([p, ...leurres(api, p, 2, route)]).map((x) => [x.id, x.nom])));
        const bien = await m.reponse(p.id, (k) => `Ça, ce serait un autre panneau. Regarde bien le dessin.`); m.manche(bien, TOTAL); m.verdict(true); hud.question(null); await api.attendre(0.5);
        api.dire(`${p.nom}. ${p.sens}`); await m.expliquer(m.signe(p.id) + m.fiche(p.nom, p.sens));
      }
      api.dire(CHERCHE);
      for (const [i, p] of L.slice(B).entries()) {
        hud.consigne(`Panneau ${A + B + i + 1} / ${TOTAL}`); hud.question(`Trouve : ${p.nom}`); window.__ecole = { phase: 'cherche', i };
        m.panneau(m.grille(api.melanger([p, ...leurres(api, p, 3, route)]).map((x) => [x.id, imagePanneau(x.id)])));
        const bien = await m.reponse(p.id, (k) => `Celui-là veut dire : ${PANNEAUX.find((x) => x.id === k).nom}. Cherche : ${p.nom}.`); m.manche(bien, TOTAL); m.verdict(true); api.dire(`${p.nom}. ${p.sens}`); await api.attendre(2.6);
      }
      m.finir(m.etoiles(TOTAL), `${m.points()} panneaux sur ${TOTAL} du premier coup !`, FIN);
    });
  },
};
