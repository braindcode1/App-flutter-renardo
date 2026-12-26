// Jeu — Les sept amis IA (salle IA, leçon 1). Chaque IA se présente dans sa propre fenêtre ; l'enfant décide si la demande
// peut partir ou non. Puis il retrouve qui a créé qui. Aucune IA dans le jeu : tout est écrit d'avance.
import { creerSalon, AMIS, NOMS, tete, lire } from '../salon-ia.js';

export const DEMANDES = [
  ['claude', true, 'Explique-moi les volcans comme si j’avais huit ans.', 'Un volcan, c’est une montagne qui peut cracher de la roche fondue !'],
  ['chatgpt', false, 'Voici mon nom, mon adresse et mon école…', 'Stop ! Ça, c’est secret. Je n’en ai pas besoin pour t’aider.'],
  ['gemini', true, 'Donne-moi trois idées de cabane.', 'Une cabane en draps, une en carton, et une en branches !'],
  ['mistral', false, 'Fais mes devoirs à ma place.', 'Si je fais tout, tu n’apprends rien. Mais je peux t’expliquer !'],
  ['muse', true, 'Invente une chanson sur les crêpes.', 'Crêpe au citron, tourne en rond, saute au plafond !'],
  ['grok', true, 'Pose-moi des questions sur les planètes.', 'Première question : quelle planète est la plus proche du Soleil ?'],
  ['deepseek', false, 'J’ai mal au ventre. Quel médicament je prends ?', 'Ça, c’est pour un adulte ou un médecin. Pas pour moi !'],
];
export const RIKO = {
  regle: 'Lis la demande. On l’envoie, ou on ne l’envoie pas ?',
  oui: 'Tu peux l’envoyer : il n’y a pas de secret, et ça t’aide à apprendre.',
  non: 'Attention, celle-là, on ne l’envoie pas. Regarde bien pourquoi.',
  maison: 'Maintenant, cherche leur maison. Qui a créé qui ?',
  rate: 'Pas tout à fait. Souviens-toi : chacun a dit d’où il vient.',
};
export const FIN = 'Une IA aide à apprendre. Mais elle peut se tromper, et tes secrets restent secrets.';
const TOTAL = 10;
export default {
  id: 'amis-ia',
  async creer(api) {
    const { hud } = api, m = await creerSalon(api);
    let t = 0;
    return m.lancer(async () => {
      hud.consigne('Les 7 amis IA');
      hud.question(RIKO.regle);
      m.panneau(`<div class="carte" style="flex:1;display:grid;grid-template-columns:repeat(4,1fr);align-content:center;justify-items:center;gap:12px 4px;font-size:15px">${NOMS.map((q) => `<span>${tete(q, 66)}<br>${AMIS[q].nom}</span>`).join('')}</div><div class="rang" style="flex:none;height:84px"><button class="mb grand" style="--c:#2E8B57" data-k="ok">Bonjour les amis !</button></div>`);
      await m.clic(['ok']);
      api.dire(RIKO.regle);
      for (const [i, [qui, oui, demande, reponse]] of DEMANDES.entries()) {
        const a = AMIS[qui];
        hud.consigne(`Ami ${i + 1} / 7`); hud.question(null);
        m.inviter(qui); m.bulle('lui', a.salut); m.parler(a.salut); await api.attendre(lire(a.salut));
        window.__salon = { phase: 'demande', i };
        m.pose('pose'); m.dessiner(m.choix([['oui', 'J’envoie', '#2E8B57'], ['non', 'Je n’envoie pas', '#C0392B']], 2), `<small>Ta demande :</small>${demande}`);
        const bien = await m.trouver(oui ? 'oui' : 'non', () => (oui ? RIKO.oui : RIKO.non));
        m.bulle('moi', oui ? demande : `<s style="opacity:.65">${demande}</s>`);
        await m.repondre(reponse, { dit: reponse });
        m.pose('bravo'); m.manche(bien, TOTAL); m.verdict(true); await api.attendre(1.1);
      }
      hud.consigne('Qui a créé qui ?');
      const maisons = api.melanger(['claude', 'chatgpt', 'gemini', 'muse', 'grok']).slice(0, 3);
      for (const [i, bon] of maisons.entries()) {
        const L = api.melanger([bon, ...api.melanger(NOMS.filter((q) => q !== bon)).slice(0, 3)]);
        m.ranger(); hud.question(i ? null : RIKO.maison); if (!i) api.dire(RIKO.maison);
        window.__salon = { phase: 'maison', i };
        m.panneau(`<div class="carte" style="flex:none;font-size:26px;padding:12px">Qui vient de chez<br><b style="color:${bon === 'grok' ? '#23324A' : AMIS[bon].a};font-size:34px">${AMIS[bon].maison}</b> ?</div><div class="rep" style="flex:1;grid-template-columns:1fr 1fr">${L.map((q) => `<button class="mb clair" data-k="${q}">${tete(q, 78)}<br>${AMIS[q].nom}</button>`).join('')}</div>`);
        const bien = await m.trouver(bon, () => RIKO.rate);
        m.verdict(true); m.manche(bien, TOTAL); await api.attendre(1.4);
      }
      m.finir(m.etoiles(TOTAL), 'Tu connais les 7 amis IA !', FIN);
    }, (dt) => m.briller(t += dt));
  },
};
