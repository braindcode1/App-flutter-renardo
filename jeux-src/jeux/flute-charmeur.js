// Jeu — La flûte enchantée des bois (musique, « Je découvre la flûte à bec »). L'enfant bouche les trous, souffle, et
// la note sort. Doigtés de la flûte à bec soprano à doigté allemand, le pouce toujours posé derrière (do, ré, mi, fa,
// sol, la, si : 7, 6, 5, 4, 3, 2 et 1 trous bouchés devant).
import { decorFlute } from '../decor-musique-studio.js';
import { creerMusique, nomNote } from '../musique.js';

const TROUS = { si5: 1, la5: 2, sol5: 3, fa5: 4, mi5: 5, re5: 6, do5: 7 };
const AMIS = ['lapin', 'herisson', 'ecureuil', 'faon'];

export default {
  id: 'flute-charmeur',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['animal', AMIS[api.hasard(AMIS.length)], 1], sol: '#2E8B57' });
    decorFlute(api);
    await m.charger(Object.keys(TROUS).map((n) => `instruments/flute-${n}`));
    const bouches = new Array(7).fill(false);
    let modele = 0;

    const dessiner = () => m.panneau(`<div class="rang" style="position:relative;align-items:center;background:#c98b4b;border-radius:40px;padding:0 2px;gap:2px;box-shadow:inset 0 -10px 0 rgba(0,0,0,.18)">
<span style="position:absolute;top:-25px;left:6px;color:#23324A;font-weight:bold">Bec →</span>
${bouches.map((b, i) => `<button class="mb" style="flex:1;aspect-ratio:1;border-radius:50%;padding:0;--c:${b ? '#E8731A' : '#4a2810'};${i < modele ? 'outline:4px dashed #fff;' : ''}" data-k="${i}" aria-label="trou ${i+1}" aria-pressed="${b}"></button>`).join('')}</div>
<div class="rang"><button class="mb grand" style="--c:#2864B7" data-k="souffle">Souffle !</button></div>`);
    const studio={note:null,bouches,justes:0,ouvert:false,erreurs:0};window.__fluteStudio=studio;
    m.toucher(k=>{if(studio.ouvert&&/^[0-6]$/.test(k)){bouches[+k]=!bouches[+k];dessiner();}});

    const partie = async () => {
      hud.consigne('Ton pouce bouche déjà le trou de derrière');
      hud.question('Touche les trous pour les boucher (orange), puis souffle.');
      await m.bouton1('Prendre la flûte');
      const manches = ['si5', 'la5', 'sol5', 'fa5', 'do5', ...api.melanger(['re5', 'mi5', 'sol5'])];
      let justes = 0;
      for (const [i, n] of manches.entries()) {
        const nb=TROUS[n],nom=nomNote(n),guide=i<5;studio.note=n;
        modele = guide ? nb : 0;
        hud.consigne(`Note ${i + 1} / ${manches.length}`);
        hud.question(guide ? `Joue ${nom} : bouche ${nb === 1 ? 'le premier trou' : `les ${nb} premiers trous`}.` : `De mémoire : joue ${nom} ! (do bouche les 7 trous, si un seul)`);
        dessiner();
        let premier = true;
        for (;;) {
          studio.ouvert=true;const attente=m.clic(['souffle']);
          m.aider(() => { const k = bouches.findIndex((b, j) => b !== (j < nb)); return k < 0 ? 'souffle' : `${k}`; });
          await attente;studio.ouvert=false;m.aider(null);
          const c = bouches.filter(Boolean).length, serre = bouches.every((b, j) => b === (j < c));
          const jouee = serre && Object.keys(TROUS).find((x) => TROUS[x] === c);
          if (jouee) m.jouer(`instruments/flute-${jouee}`);
          if (jouee === n) break;
          premier=false;studio.erreurs++;
          m.verdict(false, !c ? 'Tous les trous de devant sont ouverts. Bouche d’abord celui près du bec.' : !serre ? 'Il y a un trou ouvert au milieu : l’air s’échappe. Bouche les trous à la suite, depuis le bec.' : `C’est ${nomNote(jouee)}. Pour ${nom}, ${c < nb ? 'bouche plus de trous : le son sera plus grave' : 'ouvre des trous : le son sera plus aigu'}.`);
        }
        if(premier)hud.score(++justes);studio.justes=justes;
        hud.temps((i + 1) / manches.length);
        m.verdict(true, `« ${nom} » ! ${nb >= 5 ? 'Beaucoup de trous bouchés : le son est grave.' : 'Peu de trous bouchés : le son est aigu.'}`);
        await api.attendre(1.7);
      }
      modele = 0;
      hud.question('Écoute toutes tes notes, du grave à l’aigu.');
      await m.suite(['do5', 're5', 'mi5', 'fa5', 'sol5', 'la5', 'si5'].map((n) => `instruments/flute-${n}`), 0.45, { chaque: (i) => { bouches.fill(false).fill(true, 0, 7 - i); dessiner(); } });
      m.finir(justes >= 7 ? 3 : justes >= 4 ? 2 : 1, `Tu as trouvé ${justes} notes sur ${manches.length} du premier coup à la flûte.`, 'Plus on bouche de trous, plus la colonne d’air est longue, et plus le son est grave.');
    };
    return m.lancer(partie);
  },
};
