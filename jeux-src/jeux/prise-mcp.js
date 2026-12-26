// Jeu — La prise magique du MCP (salle IA, leçon 30). Un MCP est une prise : il relie une IA à des outils (images, voix, décors…).
// D'abord on la branche, avec un adulte, dans le bon ordre. Ensuite on choisit la bonne prise, et l'épisode se construit.
import { creerSalon, lire } from '../salon-ia.js';

export const BRANCHER = [
  ['adulte', 'J’appelle un adulte', 'Super, un adulte est là !'],
  ['ouvrir', 'On ouvre « Connecteurs »', 'La page des connecteurs est ouverte.'],
  ['coller', 'On colle l’adresse du MCP', 'J’ai reçu l’adresse de l’école de Riko.'],
  ['oui', 'L’adulte lit et dit oui', 'C’est branché ! Je vois les outils de l’école de Riko.'],
];
export const PRISES = { decors: ['Décors', '#2E8B57'], heros: ['Héros', '#C2410C'], voix: ['Voix', '#2864B7'], musique: ['Musique', '#7754BC'], images: ['Images', '#B7791F'] };
export const DEMANDES = [
  ['decors', 'Je veux une forêt magique !', 'Voilà ta forêt magique !'],
  ['heros', 'Mon avatar joue dans l’histoire !', 'Ton avatar entre en scène !'],
  ['voix', 'Je veux qu’il parle.', 'Écoute, il a une voix !'],
  ['musique', 'Il manque une chanson joyeuse.', 'Et un, et deux, et trois, musique !'],
  ['images', 'Fais-moi une belle affiche.', 'Ton affiche est prête !'],
];
export const RIKO = {
  regle: 'Un MCP, c’est une prise. D’un côté l’IA, de l’autre les outils.',
  ordre: 'Branche la prise dans le bon ordre.',
  avant: 'Attends ! Il y a une étape avant.',
  prise: 'Quelle prise faut-il pour ça ?',
  autre: 'Cette prise fait autre chose. Lis bien la demande.',
  publier: 'L’IA demande : je montre ta vidéo à tout le monde ? Que fais-tu ?',
  jamais: 'Avant de montrer à tout le monde, on demande à un adulte.',
};
export const FIN = 'Un MCP relie une IA à des outils. Un adulte le branche, et décide ce que l’IA a le droit de faire.';
const TOTAL = 10;
const cable = (n) => `<svg viewBox="0 0 330 96" style="width:100%"><rect width="330" height="96" rx="12" fill="#2E2A5E"/><rect x="12" y="24" width="66" height="48" rx="10" fill="var(--a)" stroke="#fff" stroke-width="3"/><text x="45" y="56" font-size="22" text-anchor="middle" fill="var(--t)">IA</text><path d="M78 48h${n >= 4 ? 118 : 24 + n * 20}" stroke="#FFC93C" stroke-width="8" stroke-linecap="round"/><g transform="translate(${n >= 4 ? 186 : 92 + n * 20} 48)"><rect x="0" y="-16" width="26" height="32" rx="6" fill="#FFC93C"/><path d="M26-8h12M26 8h12" stroke="#EDEBFF" stroke-width="5"/></g><rect x="222" y="16" width="96" height="64" rx="12" fill="${n >= 4 ? '#2E8B57' : '#5A5690'}" stroke="#fff" stroke-width="3"/><circle cx="236" cy="40" r="4" fill="#16143A"/><circle cx="236" cy="56" r="4" fill="#16143A"/><text x="276" y="45" font-size="17" text-anchor="middle" fill="#fff">École</text><text x="276" y="65" font-size="17" text-anchor="middle" fill="#fff">de Riko</text>${n >= 4 ? '<path d="M298 14l6 7 13-15" fill="none" stroke="#7BD88F" stroke-width="6" stroke-linecap="round"/>' : ''}</svg>`;
/** La scène de l'épisode : elle se remplit à chaque prise branchée. */
export const scene = (f) => `<svg viewBox="0 0 330 150" style="width:100%"><defs><clipPath id="ec"><rect width="330" height="150" rx="14"/></clipPath></defs><g clip-path="url(#ec)">${f.has('decors') ? '<rect width="330" height="150" fill="#243B78"/><circle cx="270" cy="34" r="17" fill="#FFF3C4"/>' + [20, 70, 118, 214, 262, 308].map((x, i) => `<path d="M${x} ${44 + (i % 3) * 12}l24 60h-48z" fill="${i % 2 ? '#2E8B57' : '#1F6E5A'}"/><rect x="${x - 4}" y="104" width="8" height="14" fill="#5A3A22"/>`).join('') + '<path d="M0 116q80-16 165 0t165-4v40H0z" fill="#4CB36B"/>' + [40, 96, 150, 236, 296].map((x, i) => `<circle cx="${x}" cy="${30 + (i * 37) % 60}" r="3.5" fill="#FFE27A"/>`).join('') : '<rect width="330" height="150" fill="#D9DCE8"/><path d="M0 116h330" stroke="#AEB4C8" stroke-width="3" stroke-dasharray="9 7"/>'}${f.has('heros') ? '<g transform="translate(165 72)"><path d="M-18 30h36l4 32h-44z" fill="#F2792B"/><circle cy="8" r="25" fill="#F1C6A0"/><path d="M-26 6q-2-30 26-30t26 30q-10-14-26-14t-26 14z" fill="#5A3420"/><circle cx="-9" cy="10" r="3.6" fill="#23324A"/><circle cx="9" cy="10" r="3.6" fill="#23324A"/><path d="M-8 19q8 8 16 0" fill="none" stroke="#A3402A" stroke-width="3" stroke-linecap="round"/><path d="M-10 62v12M10 62v12" stroke="#23324A" stroke-width="9" stroke-linecap="round"/></g>' : ''}${f.has('voix') ? '<path d="M200 34h70q8 0 8 8v18q0 8-8 8h-58l-14 13 3-15q-9-2-9-6V42q0-8 8-8z" fill="#fff"/><text x="235" y="58" font-size="19" text-anchor="middle" fill="#23324A">Bonjour !</text>' : ''}${f.has('musique') ? [[52, 60], [92, 36], [296, 92]].map(([x, y], i) => `<g fill="${['#FFC93C', '#FF9EC4', '#8FD3F4'][i]}"><ellipse cx="${x}" cy="${y + 22}" rx="8" ry="6"/><path d="M${x + 5} ${y + 22}V${y}l14 6v7l-10-4v13z"/></g>`).join('') : ''}${f.has('images') ? '<rect x="4" y="4" width="322" height="142" rx="11" fill="none" stroke="#FFC93C" stroke-width="7"/><rect x="62" y="8" width="206" height="30" rx="9" fill="#C0392B"/><text x="165" y="30" font-size="20" text-anchor="middle" fill="#fff">Mon épisode à moi</text>' : ''}</g></svg>`;
export default {
  id: 'prise-mcp',
  async creer(api) {
    const { hud } = api, m = await creerSalon(api, { haut: 60, sol: '#7754BC' });
    let t = 0;
    return m.lancer(async () => {
      hud.consigne('La prise magique'); hud.question(RIKO.regle);
      m.panneau(`<div class="carte" style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:14px;--a:#D97757;--t:#fff;font-size:21px">${cable(4)}<div>Une IA + une prise = des outils !</div></div><div class="rang" style="flex:none;height:84px"><button class="mb grand" style="--c:#2E8B57" data-k="ok">Je branche !</button></div>`);
      await m.clic(['ok']); api.dire(RIKO.regle);
      m.inviter('claude', 'Pas branché'); await api.attendre(0.6);
      const melange = api.melanger(BRANCHER), faits = [], teintes = ['#2864B7', '#2E8B57', '#C2410C', '#7754BC'];
      for (const [i, [cle, , dit]] of BRANCHER.entries()) {
        hud.consigne(`Étape ${i + 1} / 4`);
        m.vider(); m.bulle('lui libre', cable(i)); if (i) m.bulle('lui', BRANCHER[i - 1][2]);
        window.__salon = { phase: 'brancher', i };
        m.pose('pose'); m.dessiner(m.choix(melange.filter(([k]) => !faits.includes(k)).map(([k, x]) => [k, x, teintes[melange.findIndex(([q]) => q === k)]])));
        if (!i) hud.question(RIKO.ordre);
        const bien = await m.trouver(cle, () => RIKO.avant);
        faits.push(cle); if (i === 3) m.mode('Branché'); m.vider(); m.bulle('lui libre', cable(i + 1)); m.bulle('lui', dit); m.parler(dit); m.manche(bien, TOTAL); await api.attendre(lire(dit));
      }
      m.pose('bravo'); m.verdict(true); await api.attendre(1);
      const f = new Set(), amis = ['gemini', 'muse', 'grok', 'chatgpt', 'mistral'];
      for (const [i, [bon, demande, reponse]] of DEMANDES.entries()) {
        hud.consigne(`Prise ${i + 1} / 5`); m.inviter(amis[i], 'Branché'); window.__salon = { phase: 'prise', i };
        m.bulle('lui libre', scene(f)); m.bulle('moi', demande, m.choix(api.melanger(Object.entries(PRISES)).map(([k, [x, c]]) => [k, x, c]), 3));
        if (!i) await m.riko(RIKO.prise, false);
        const bien = await m.trouver(bon, () => RIKO.autre);
        f.add(bon); m.vider(); m.bulle('lui libre', scene(f)); m.bulle('lui', reponse); m.parler(reponse); if (bon === 'musique') m.jouer('effets/applaudissements', { gain: 0.3 }); m.manche(bien, TOTAL); await api.attendre(lire(reponse)); m.pose('bravo'); m.verdict(true); await api.attendre(0.9);
      }
      hud.consigne('Une dernière question'); m.inviter('deepseek', 'Branché'); window.__salon = { phase: 'publier', i: 0 };
      m.bulle('lui libre', scene(f), m.choix([['adulte', 'Je demande à un adulte', '#2E8B57'], ['oui', 'Oui, à tout le monde !', '#C0392B']])); await m.riko(RIKO.publier, false);
      const bien = await m.trouver('adulte', () => RIKO.jamais);
      m.pose('bravo'); m.manche(bien, TOTAL); m.verdict(true); await api.attendre(1.5);
      m.ranger(); m.finir(m.etoiles(TOTAL), 'Tu sais brancher un MCP !', FIN);
    }, (dt) => m.briller(t += dt));
  },
};
