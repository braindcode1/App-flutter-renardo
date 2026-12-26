// Jeu — Les marques de voitures (sécurité, leçon 763). Reconnaître un logo, retrouver le logo d'une marque, puis dire à quelle marque
// appartient un modèle (« une Twingo, c'est une Renault »). Les logos appartiennent à leurs marques : aucun lien avec l'application.
import { creerEcole, MARQUES, marque, imageMarque } from '../auto-ecole.js';

const COURANTES = 'renault peugeot citroen dacia volkswagen audi bmw mercedes opel toyota nissan ford fiat tesla kia hyundai skoda seat mini suzuki honda volvo'.split(' ');
const REGLE = 'Regarde le logo. C’est quelle marque ?', TROUVE = 'Maintenant, trouve le bon logo.', MODELE = 'La marque, c’est le nom de famille. Le modèle, c’est le prénom !', FIN = 'Dans la rue, regarde l’avant des voitures : tu connais leurs signatures.';
const A = 5, B = 4, C = 4, TOTAL = A + B + C;
export default {
  id: 'marques-voitures',
  async creer(api) {
    const { hud } = api, m = await creerEcole(api, { sol: '#0E7490' }), sues = COURANTES.map(marque);
    const autres = (bon, n, L = sues) => api.melanger(L.filter((x) => x.id !== bon.id)).slice(0, n);
    return m.lancer(async () => {
      api.dire(REGLE);
      // les logos sans nom écrit d'abord : c'est le dessin qu'on apprend à reconnaître ; une marque plus rare pour finir
      const muets = api.melanger(sues.filter((x) => !x.ecrit)), rare = api.melanger(MARQUES.filter((x) => !x.ecrit && !COURANTES.includes(x.id)))[0], L = [...muets.slice(0, A - 1), rare];
      for (const [i, x] of L.entries()) {
        hud.consigne(`Voiture ${i + 1} / ${TOTAL}`); hud.question(i ? 'C’est quelle marque ?' : REGLE); window.__ecole = { phase: 'logo', i };
        m.panneau(m.logo(x.id) + m.choix(api.melanger([x, ...autres(x, 3)]).map((y) => [y.id, y.nom]), { deux: true }));
        const bien = await m.reponse(x.id, (k) => `Non, ${marque(k).nom}, c’est : ${marque(k).signe.toLowerCase()}`); m.manche(bien, TOTAL); m.verdict(true); hud.question(null); await api.attendre(0.5);
        api.dire(`${x.nom}. ${x.signe}`); await m.expliquer(m.logo(x.id) + m.fiche(`${x.nom} · ${x.terre}`, `${x.signe} ${x.savais}`));
      }
      api.dire(TROUVE);
      const vus = new Set(L.map((x) => x.id));
      for (const [i, x] of api.melanger(sues.filter((y) => !vus.has(y.id))).slice(0, B).entries()) {
        hud.consigne(`Voiture ${A + i + 1} / ${TOTAL}`); hud.question(`Trouve le logo : ${x.nom}`); window.__ecole = { phase: 'trouve', i };
        m.panneau(m.grille(api.melanger([x, ...autres(x, 3)]).map((y) => [y.id, imageMarque(y.id)])));
        const bien = await m.reponse(x.id, (k) => `Celui-là, c’est ${marque(k).nom}. Cherche ${x.nom} : ${x.signe.toLowerCase()}`); m.manche(bien, TOTAL); m.verdict(true); api.dire(`${x.nom}. ${x.signe}`); await api.attendre(2.2);
      }
      api.dire(MODELE);
      for (const [i, x] of [marque('renault'), ...api.melanger(sues.filter((y) => y.id !== 'renault')).slice(0, C - 1)].entries()) {
        const modele = i ? api.melanger(x.modeles.filter((q) => !q.startsWith(x.nom)))[0] || x.modeles[0] : 'Twingo';
        hud.consigne(`Voiture ${A + B + i + 1} / ${TOTAL}`); hud.question(`« ${modele} » : c’est le prénom d’une…`); window.__ecole = { phase: 'modele', i };
        m.panneau(m.grille(api.melanger([x, ...autres(x, 3)]).map((y) => [y.id, imageMarque(y.id)])));
        const bien = await m.reponse(x.id, (k) => `${marque(k).nom}, c’est plutôt : ${marque(k).modeles.slice(0, 2).join(', ')}. Essaie encore !`); m.manche(bien, TOTAL); m.verdict(true, `Oui ! Une ${x.nom} ${modele.replace(`${x.nom} `, '')}.`); await api.attendre(1.7);
      }
      m.finir(m.etoiles(TOTAL), `${m.points()} réponses sur ${TOTAL} du premier coup !`, FIN);
    });
  },
};
