// Jeu — L'examen du code (sécurité, leçon 765). Comme à l'auto-école : vingt questions, une image, trois réponses A, B, C, et la
// correction seulement à la fin. 17 bonnes réponses : le permis de Riko (trois étoiles : l'application donne le diplôme).
import { creerEcole, PANNEAUX, QUESTIONS, panneau, imagePanneau, feu, leurres } from '../auto-ecole.js';

const TOTAL = 20, REUSSI = 17, THEMES = ['feux', 'priorite', 'pieton', 'velo', 'voiture', 'vitesse', 'secours'];
const REGLE = 'Vingt questions, comme au vrai code. Prends ton temps : la correction arrive à la fin.', FIN = 'Bravo ! Continue à regarder les panneaux : tu te prépares déjà au vrai code.', ENCORE = 'Tu progresses ! Relis tes erreurs, puis recommence quand tu veux.';
export function tirage(api) {
  const regles = THEMES.flatMap((t) => api.melanger(QUESTIONS.filter((q) => q.theme === t)).slice(0, t === 'secours' || t === 'vitesse' ? 1 : 2)).map((q) => ({ ...q, bon: q.choix[0] }));
  const vus = new Set(regles.map((q) => q.panneau)), L = api.melanger(PANNEAUX.filter((p) => p.route && p.famille !== 'plaque' && !vus.has(p.id))).slice(0, TOTAL - regles.length);
  const signes = L.map((p) => ({ q: 'Que veut dire ce panneau ?', panneau: p.id, bon: p.nom, choix: [p.nom, ...leurres(api, p, 2, PANNEAUX.filter((x) => x.route)).map((x) => x.nom)], explication: p.sens, voix: `${p.nom}. ${p.sens}` }));
  return api.melanger([...regles, ...signes]).map((q) => ({ ...q, choix: api.melanger(q.choix) }));
}
export default {
  id: 'permis-riko',
  async creer(api) {
    const { hud } = api, m = await creerEcole(api), vue = (q) => q.panneau ? m.signe(q.panneau) : q.feu ? `<div class="vue">${feu(q.feu)}</div>` : `<div class="vue photo"><img src="/images/${q.image}.webp" alt=""></div>`;
    return m.lancer(async () => {
      hud.consigne('L’examen du code'); hud.question(REGLE); hud.score(0); api.dire(REGLE); m.panneau(`<div class="vue"><img class="signe" src="${imagePanneau('ab25')}" alt=""></div>${m.choix([['ok', 'Je commence !', '#2E8B57']])}`); await m.clic(['ok']);
      const L = tirage(api), faux = []; let juste = 0;
      for (const [i, q] of L.entries()) {
        hud.consigne(`Question ${i + 1} / ${TOTAL}`); hud.question(q.q); hud.temps(i / TOTAL); window.__ecole = { phase: q.panneau ? 'panneau' : 'regle', i };
        m.panneau(vue(q) + m.choix(q.choix.map((t, k) => [`r${k}`, t, '#2864B7']), { lettres: true })); api.dire(q.q);
        const bon = `r${q.choix.indexOf(q.bon)}`, k = await m.clic(['r0', 'r1', 'r2'], bon); m.bouton(k)?.classList.add('choisi'); if (k === bon) juste++; else faux.push({ ...q, dit: q.choix[+k[1]] }); q.ok = k === bon; await api.attendre(0.45);
      }
      hud.temps(1); hud.score(juste); hud.consigne('La correction'); hud.question(juste >= REUSSI ? `${juste} bonnes réponses sur ${TOTAL} : examen réussi !` : `${juste} bonnes réponses sur ${TOTAL}. Il en faut ${REUSSI}.`); window.__ecole = { phase: 'bilan' };
      api.jouer(juste >= REUSSI ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      m.panneau(`<div class="vue" style="display:block"><div class="bilan" style="height:100%">${L.map((q, i) => `<i style="background:${q.ok ? '#2E8B57' : '#C0392B'}">${i + 1}</i>`).join('')}</div></div>${m.choix([['voir', faux.length ? `Voir mes ${faux.length > 1 ? `${faux.length} erreurs` : 'erreur'}` : 'Continuer', '#2864B7']])}`); await m.clic(['voir']);
      for (const [i, q] of faux.entries()) { hud.consigne(`Erreur ${i + 1} / ${faux.length}`); hud.question(q.q); window.__ecole = { phase: 'correction', i }; api.dire(q.voix || q.explication); await m.expliquer(vue(q) + m.fiche(q.bon, q.explication)); }
      if (juste >= REUSSI) { hud.consigne('Ton permis'); hud.question(null); window.__ecole = { phase: 'permis' }; api.dire('Félicitations ! Tu as réussi : voici ton permis de Riko et ta carte magique !'); m.panneau(`<div class="carte-permis"><img src="/renardeau/renardeau-eleve-trophee.webp" alt=""><div><strong>Permis de Riko</strong>Code de la route des enfants<br>${juste} / ${TOTAL}<br><small>Valable à pied, à vélo et comme copilote. Pas pour conduire !</small></div></div>${m.choix([['ok', 'Youpi !', '#2E8B57']])}`); await m.clic(['ok']); }
      m.finir(juste >= REUSSI ? 3 : juste >= 11 ? 2 : 1, juste >= REUSSI ? 'Tu as ton permis de Riko !' : `${juste} bonnes réponses sur ${TOTAL}`, juste >= REUSSI ? FIN : ENCORE);
    });
  },
};
