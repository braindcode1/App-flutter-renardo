// Jeu — Le xylophone des couleurs (musique). Une mélodie s'allonge d'une note à chaque tour ; l'enfant la répète.
import { creerMusique, COULEUR_NOTE, nomNote } from '../musique.js';

const LAMES = ['do5', 're5', 'mi5', 'fa5', 'sol5', 'la5', 'si5', 'do6'];
// des débuts d'airs du domaine public, qui restent agréables quand on les allonge
const AIRS = ['do5 re5 mi5 do5 do5 re5 mi5 do5', 'mi5 mi5 fa5 sol5 sol5 fa5 mi5 re5', 'do5 do5 sol5 sol5 la5 la5 sol5 fa5'];

export default {
  id: 'xylophone-couleurs',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['animal', 'souris', 0.8], sol: '#D2600F' });
    await m.charger(LAMES.map((n) => `instruments/xylophone-${n}`));
    const frapper = (n) => { m.jouer(`instruments/xylophone-${n}`); m.allumer(n, 0.3); };
    const air = AIRS[api.hasard(AIRS.length)].split(' ');

    const partie = async () => {
      hud.consigne('La mélodie qui grandit');
      hud.question('Écoute la mélodie et répète-la. À chaque tour, une note de plus !');
      await m.bouton1('Commencer');
      m.panneau(`<div class="rang" style="align-items:center;gap:6px">${LAMES.map((n, i) => `<button class="mb" style="height:${100 - i * 6}%;font-size:19px;border-radius:14px;--c:${COULEUR_NOTE[nomNote(n)]}" data-k="${n}">${nomNote(n)}</button>`).join('')}</div>`);
      let erreurs = 0, justes = 0;
      for (let long = 2; long <= air.length; long++) {
        for (let ok = false; !ok;) {
          hud.consigne(`Mélodie de ${long} notes`);
          hud.question('Écoute…');
          api.jouer('Listening_Gesture');
          await api.attendre(0.8);
          for (const n of air.slice(0, long)) { frapper(n); await api.attendre(0.55); }
          hud.question('À toi !');
          ok = true;
          for (let i = 0; i < long; i++) {
            const k = await m.clic(null, air[i]);
            frapper(k);
            if (k === air[i]) continue;
            ok = false;
            erreurs++;
            m.verdict(false, `La note ${i + 1} était ${nomNote(air[i])}. On réécoute.`);
            await api.attendre(1.8);
            break;
          }
        }
        justes++;
        hud.score(justes);
        hud.temps(justes / (air.length - 1));
        await api.attendre(0.35);
        if (long === air.length) break;
        hud.bandeau('Bravo !');
        api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
        await api.attendre(1.1);
      }
      m.verdict(true, 'Quelle mémoire ! Tu connais le début d’un vrai air.');
      await api.attendre(1.4);
      m.finir(erreurs <= 1 ? 3 : erreurs <= 4 ? 2 : 1, `Tu as joué une mélodie de ${air.length} notes, avec ${erreurs} erreur${erreurs > 1 ? 's' : ''}.`, 'Pour retenir une mélodie, écoute si elle monte, descend ou répète la même note.');
    };
    return m.lancer(partie);
  },
};
