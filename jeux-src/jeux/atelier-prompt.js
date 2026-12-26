// Jeu — L'atelier du prompt (salle IA, leçon 7). Un prompt, c'est ta demande. L'enfant le construit en trois morceaux :
// qui je suis, ce que je veux, comment je le veux. Puis il voit la réponse.
import { creerSalon, lire } from '../salon-ia.js';

export const PARTIES = [['qui', 'Qui je suis', '#2864B7'], ['quoi', 'Ce que je veux', '#C2410C'], ['comment', 'Comment je le veux', '#2E8B57']];
export const RATES = {
  secret: 'Ton nom et ton adresse, c’est secret. Dis plutôt ta classe ou ton âge.',
  vague: 'C’est trop vague. L’IA va deviner au hasard.',
  mot: 'Un seul mot, ce n’est pas assez. Fais une vraie demande.',
  libre: 'Dis-lui comment tu le veux : long ou court, drôle ou sérieux.',
  salut: 'C’est poli ! Mais l’IA ne sait toujours pas pour qui elle travaille.',
};
const case4 = (i, corps) => `<g transform="translate(${i * 84} 0)"><rect x="2" y="2" width="78" height="86" rx="6" fill="#fff" stroke="#23324A" stroke-width="3"/>${corps}</g>`;
export const MISSIONS = [
  { ami: 'chatgpt', court: 'Fais une histoire !', quoi: 'Une histoire de quoi ? Et pour qui ?', parties: [
    ['Je suis en CE2.', ['Je m’appelle Noé Petit, 3 rue du Lac.', 'secret'], ['Salut !', 'salut']],
    ['Écris une histoire de dragon.', ['Dragon.', 'mot'], ['Fais un truc bien.', 'vague']],
    ['En cinq phrases, et très drôle !', ['Comme tu veux.', 'libre'], ['Bien.', 'mot']]],
    reponse: 'Il était une fois un dragon qui avait le hoquet. Hic ! Il grillait toutes ses tartines !',
    dessin: '<svg viewBox="0 0 340 92" style="width:100%"><rect width="340" height="92" rx="12" fill="#CDEBFF"/><path d="M40 78Q46 30 96 34Q104 12 128 20Q150 28 142 46L122 50Q130 78 104 80Z" fill="#4CB36B"/><path d="M70 40l8-14 8 12 8-14 8 14" fill="#2E8B57"/><circle cx="126" cy="31" r="4" fill="#23324A"/><path d="M144 42q34-14 62 0q-28 14-62 4z" fill="#F2792B"/><path d="M146 43q22-7 40 0q-18 7-40 2z" fill="#FFD84D"/><rect x="222" y="26" width="46" height="42" rx="10" fill="#8A5A34"/><rect x="228" y="32" width="34" height="30" rx="7" fill="#4A2F1C"/><text x="276" y="52" font-size="24" fill="#23324A">Hic !</text></svg>' },
  { ami: 'gemini', court: 'Les fractions.', quoi: 'Tu veux une leçon, un jeu, ou un exercice ?', parties: [
    ['J’ai neuf ans.', ['Bonjour !', 'salut'], ['Mon adresse est 8 place du Port.', 'secret']],
    ['Explique-moi les fractions.', ['Fractions.', 'mot'], ['Parle-moi d’école.', 'vague']],
    ['Avec une pizza, puis trois questions.', ['Comme d’habitude.', 'libre'], ['Vite.', 'mot']]],
    reponse: 'Coupe la pizza en quatre parts égales. Une part, c’est un quart ! Et deux parts ?',
    dessin: '<svg viewBox="0 0 340 92" style="width:100%"><rect width="340" height="92" rx="12" fill="#FFF1D6"/><g transform="translate(92 46)"><circle r="40" fill="#D98A3D"/><circle r="34" fill="#FFD36B"/><path d="M0-40V40M-40 0H40" stroke="#9A5A1E" stroke-width="4"/><path d="M4-4V-38A38 38 0 0 1 38-4Z" fill="#E8512F" opacity=".55"/><circle cx="-16" cy="-14" r="6" fill="#C0392B"/><circle cx="-14" cy="16" r="6" fill="#C0392B"/><circle cx="16" cy="15" r="6" fill="#C0392B"/><circle cx="15" cy="-16" r="6" fill="#C0392B"/></g><text x="196" y="40" font-size="34" text-anchor="middle" fill="#23324A">1</text><path d="M180 48h32" stroke="#23324A" stroke-width="5"/><text x="196" y="80" font-size="34" text-anchor="middle" fill="#23324A">4</text><text x="272" y="56" font-size="21" text-anchor="middle" fill="#23324A">un quart</text></svg>' },
  { ami: 'claude', court: 'Une BD.', quoi: 'Avec quel héros ? Et combien de cases ?', parties: [
    ['Je suis en CM1, avec ma maman.', ['Je suis moi.', 'vague'], ['Coucou !', 'salut']],
    ['Aide-moi à inventer une BD sur Riko.', ['Une BD.', 'mot'], ['Fais quelque chose.', 'vague']],
    ['En quatre cases, une phrase par case.', ['Je ne sais pas.', 'libre'], ['Beau.', 'mot']]],
    reponse: 'Case un : Riko trouve une carte. Case deux : il creuse. À toi d’imaginer la suite !',
    dessin: `<svg viewBox="0 0 336 90" style="width:100%">${case4(0, '<rect x="16" y="26" width="48" height="34" rx="3" fill="#F3DFA8"/><path d="M22 52q10-22 20-8t16-12" fill="none" stroke="#C0392B" stroke-width="3" stroke-dasharray="5 4"/>')}${case4(1, '<path d="M8 84q32-34 66 0z" fill="#B07A46"/><path d="M50 18L34 58" stroke="#8A5A34" stroke-width="6"/><path d="M28 54l14 6-10 14q-10-6-4-20z" fill="#8B95A3"/>')}${case4(2, '<text x="41" y="60" font-size="46" text-anchor="middle" fill="#7754BC">?</text>')}${case4(3, '<text x="41" y="60" font-size="46" text-anchor="middle" fill="#7754BC">?</text>')}</svg>` },
];
export const RIKO = { debut: 'Un prompt, c’est ta demande. Construis-le en trois morceaux.', qui: 'D’abord, dis qui tu es. Mais pas ton nom !', quoi: 'Ensuite, dis ce que tu veux.', comment: 'Et enfin, dis comment tu le veux.' };
export const FIN = 'Un bon prompt dit qui tu es, ce que tu veux, et comment tu le veux.';
const TOTAL = 9;
export default {
  id: 'atelier-prompt',
  async creer(api) {
    const { hud } = api, m = await creerSalon(api, { haut: 58, sol: '#C2410C' });
    let t = 0;
    return m.lancer(async () => {
      hud.consigne('L’atelier du prompt'); hud.question(RIKO.debut);
      m.panneau(`<div class="carte" style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:12px">${PARTIES.map(([, nom, c], i) => `<div style="background:${c};color:#fff;border-radius:16px;padding:12px;font-size:22px">${i + 1}. ${nom}</div>`).join('<div style="line-height:.4;font-size:26px">+</div>')}</div><div class="rang" style="flex:none;height:84px"><button class="mb grand" style="--c:#2E8B57" data-k="ok">Au travail !</button></div>`);
      await m.clic(['ok']);
      api.dire(RIKO.debut);
      for (const [n, M] of MISSIONS.entries()) {
        hud.consigne(`Prompt ${n + 1} / 3`); hud.question(null);
        m.inviter(M.ami); await api.attendre(0.7);
        m.bulle('moi', M.court); await m.repondre(M.quoi, { dit: M.quoi });
        m.vider(); const faits = [];
        const montrer = () => PARTIES.map(([, nom, c], i) => `<em style="background:${faits[i] ? c : 'transparent'};color:${faits[i] ? '#fff' : 'inherit'};${faits[i] ? '' : 'opacity:.6;'}">${faits[i] || `… ${nom.toLowerCase()} …`}</em>`).join(' ');
        for (const [i, [cle, nom, couleur]] of PARTIES.entries()) {
          const [bon, ...autres] = M.parties[i], L = api.melanger([['bon', bon], ...autres.map(([x, r], q) => [`${r}-${q}`, x])]);
          window.__salon = { phase: cle, n };
          m.pose('pose'); m.dessiner(m.choix(L.map(([k, x]) => [k, x, couleur])), `<small>${i + 1}. ${nom}</small><span style="line-height:1.5">${montrer()}</span>`);
          if (!n) await m.riko(RIKO[cle], false);
          const bien = await m.trouver('bon', (k) => RATES[k.replace(/-\d$/, '')]);
          faits.push(bon); m.manche(bien, TOTAL); await api.attendre(0.45);
        }
        m.bulle('moi', faits.join(' ')); await m.repondre(M.reponse, { dit: M.reponse, attendre: false });
        await api.attendre(1.1); m.vider(); m.bulle('lui', M.reponse); m.bulle('lui libre', M.dessin); await api.attendre(lire(M.reponse) - 0.4);
        m.pose('bravo'); m.verdict(true); await api.attendre(1.3);
      }
      m.ranger(); m.finir(m.etoiles(TOTAL), 'Tu sais écrire un prompt !', FIN);
    }, (dt) => m.briller(t += dt));
  },
};
