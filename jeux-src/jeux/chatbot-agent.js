// Jeu — Chatbot ou agent ? (salle IA, leçon 2). Un chatbot répond avec des mots ; un agent agit, étape par étape, avec des outils.
// La même IA peut faire les deux : c'est le travail demandé qui change. Ensuite l'enfant remet les cinq étapes de l'agent en ordre.
import { creerSalon, lire } from '../salon-ia.js';

export const TRAVAUX = [
  ['claude', 'chat', 'Raconte-moi une blague.', 'Que fait une fraise sur un cheval ? Tagada, tagada !'],
  ['grok', 'agent', 'Range mes cent photos de vacances dans des dossiers.', 'J’ouvre les photos, je crée les dossiers, et je range tout !'],
  ['gemini', 'chat', 'Que veut dire le mot « gigantesque » ?', 'Gigantesque, ça veut dire très, très grand. Comme une baleine !'],
  ['deepseek', 'agent', 'Prépare un exposé : cherche, écris, et mets des images.', 'Je cherche, j’écris, j’ajoute les images, et je relis !'],
  ['muse', 'agent', 'Fabrique un petit épisode de dessin animé.', 'Je choisis le décor, les héros et la musique, puis j’assemble !'],
];
export const ETAPES = [
  ['but', 'Je comprends le but', 'D’accord : une BD de quatre cases avec Riko !'],
  ['plan', 'Je fais un plan', 'Mon plan : une idée pour chaque case.'],
  ['outils', 'Je prends mes outils', 'Je prends un outil pour les textes, et un pour les images.'],
  ['etapes', 'J’avance case par case', 'Case un, case deux, case trois, case quatre !'],
  ['verifie', 'Je vérifie et je te montre', 'Je relis tout. Tu veux changer quelque chose ?'],
];
export const RIKO = {
  regle: 'Le chatbot répond avec des mots. L’agent, lui, il agit. Qui faut-il ?',
  chat: 'Ici, il faut juste une réponse avec des mots. Un chatbot suffit.',
  agent: 'Ici, il y a plusieurs choses à faire, avec des outils. Il faut un agent.',
  ordre: 'L’agent fabrique une BD. Aide-le à avancer dans l’ordre.',
  avant: 'Pas encore ! Il doit faire autre chose avant.',
};
export const FIN = 'Un chatbot répond. Un agent agit, étape par étape. Et toi, tu vérifies toujours !';
const TOTAL = 10;
const outils = '<svg viewBox="0 0 330 66" style="width:100%"><rect width="330" height="66" rx="12" fill="#2E2A5E"/>' + [['M8 24h16l4 6h24v22H8z', '#F2B33D', 24], ['M10 10h34v44H10zM17 20h20M17 29h20M17 38h13', '#EDEBFF', 104], ['M8 14h42v36H8zM12 44l12-14 8 8 6-6 8 12', '#8FD3F4', 184], ['M16 12l26 20-26 20z', '#7BD88F', 264]].map(([d, c, x]) => `<g transform="translate(${x} 0)"><path d="${d}" fill="${c}" stroke="#16143A" stroke-width="3" stroke-linejoin="round"/></g>`).join('') + '</svg>';
const bd = (n) => `<svg viewBox="0 0 336 90" style="width:100%">${[0, 1, 2, 3].map((i) => `<g transform="translate(${i * 84} 0)"><rect x="2" y="2" width="78" height="86" rx="6" fill="${n < 2 ? 'none' : '#fff'}" stroke="currentColor" stroke-width="3" ${n < 2 ? 'stroke-dasharray="6 5" opacity=".6"' : ''}/>${n >= 4 ? [`<circle cx="58" cy="20" r="9" fill="#FFC93C"/><path d="M2 88V62q20-14 39 0t39-4v30z" fill="#7BD88F"/><path d="M34 62h16v-16l-8-8-8 8z" fill="#E8512F"/>`, `<path d="M2 88V20l24 30 18-26 36 40v24z" fill="#8E7BE8"/><circle cx="26" cy="68" r="8" fill="#F2792B"/>`, `<rect x="18" y="38" width="46" height="34" rx="5" fill="#B07A46"/><path d="M18 50h46" stroke="#F2B33D" stroke-width="6"/><circle cx="41" cy="53" r="5" fill="#F2B33D"/>`, `<path d="M41 14l8 18 20 2-15 14 5 20-18-11-18 11 5-20-15-14 20-2z" fill="#FFC93C" stroke="#E39A21" stroke-width="2"/>`][i] : n >= 2 ? `<path d="M14 26h54M14 40h40M14 54h48" stroke="#9AA3B5" stroke-width="5"/>` : ''}</g>`).join('')}${n >= 5 ? '<path d="M292 66l10 11 22-26" fill="none" stroke="#2E8B57" stroke-width="9" stroke-linecap="round"/>' : ''}</svg>`;
export default {
  id: 'chatbot-agent',
  async creer(api) {
    const { hud } = api, m = await creerSalon(api, { haut: 58, sol: '#0E7490' });
    let t = 0;
    return m.lancer(async () => {
      hud.consigne('Chatbot ou agent ?'); hud.question(RIKO.regle);
      m.panneau('<div class="carte" style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:center"><div><svg viewBox="0 0 120 90" style="width:78%"><path d="M10 8h100q6 0 6 6v46q0 6-6 6H52L30 86V66H10q-6 0-6-6V14q0-6 6-6z" fill="#2864B7"/><path d="M24 28h72M24 44h48" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg><br><b>Chatbot</b><br><small>Il répond</small></div><div><svg viewBox="0 0 120 90" style="width:78%"><path d="M18 74l44-44" stroke="#8A5A34" stroke-width="13" stroke-linecap="round"/><path d="M52 14l22-8 34 34-10 20-16-2-30-30z" fill="#C2410C"/><path d="M8 20l8 8 16-18M8 46l8 8" fill="none" stroke="#2E8B57" stroke-width="8" stroke-linecap="round"/></svg><br><b>Agent</b><br><small>Il agit</small></div></div><div class="rang" style="flex:none;height:84px"><button class="mb grand" style="--c:#2E8B57" data-k="ok">C’est parti !</button></div>');
      await m.clic(['ok']); api.dire(RIKO.regle);
      for (const [i, [qui, bon, demande, reponse]] of TRAVAUX.entries()) {
        hud.consigne(`Travail ${i + 1} / 5`); if (i) hud.question(null);
        m.inviter(qui, 'Prêt'); window.__salon = { phase: 'travail', i };
        m.bulle('moi', demande, m.choix([['chat', 'Chatbot<small>il répond</small>', '#2864B7'], ['agent', 'Agent<small>il agit</small>', '#C2410C']], 2));
        const bien = await m.trouver(bon, () => RIKO[bon]);
        m.mode(bon === 'chat' ? 'Chatbot' : 'Agent au travail');
        if (bon === 'agent') m.bulle('lui libre', outils);
        await m.repondre(reponse, { dit: reponse });
        m.pose('bravo'); m.manche(bien, TOTAL); m.verdict(true); await api.attendre(1.1);
      }
      hud.consigne('Les 5 étapes de l’agent');
      m.inviter('mistral', 'Agent'); const melange = api.melanger(ETAPES), faits = [];
      for (const [i, [cle, , dit]] of ETAPES.entries()) {
        const reste = melange.filter(([k]) => !faits.includes(k)), teintes = ['#2864B7', '#2E8B57', '#7754BC', '#C2410C', '#0E7490'];
        m.vider(); m.bulle('lui libre', bd(i)); if (i) m.bulle('lui', ETAPES[i - 1][2]);
        window.__salon = { phase: 'etape', i };
        const boutons = m.choix(reste.map(([k, x]) => [k, x, teintes[melange.findIndex(([q]) => q === k)]]), reste.length > 3 ? 2 : 1);
        m.pose('pose'); m.dessiner(boutons); if (!i) await m.riko(RIKO.ordre, false);
        const bien = await m.trouver(cle, () => RIKO.avant);
        faits.push(cle); m.vider(); m.bulle('lui libre', bd(i + 1)); m.bulle('lui', dit); m.parler(dit); m.manche(bien, TOTAL); await api.attendre(lire(dit));
      }
      m.pose('bravo'); m.verdict(true); await api.attendre(1.4);
      m.ranger(); m.finir(m.etoiles(TOTAL), 'Tu sais qui répond et qui agit !', FIN);
    }, (dt) => m.briller(t += dt));
  },
};
