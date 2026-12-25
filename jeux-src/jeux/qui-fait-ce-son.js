// Jeu — Qui fait ce son ? (musique, « Le timbre »). L'enfant écoute un instrument et retrouve son nom.
import { decorTimbre } from '../decor-musique-studio.js';
import { creerMusique } from '../musique.js';

// nom, famille (expliquée après la réponse) ; les 3 listes vont du plus connu au plus rare
const CORDES_F = 'on frotte ses cordes avec un archet', CORDES_P = 'on pince ses cordes', VENT = 'on souffle dedans', PERC = 'on le frappe';
const SONS = [
  { piano: ['le piano', 'chaque touche lance un petit marteau sur les cordes'], guitare: ['la guitare', CORDES_P], violon: ['le violon', CORDES_F], trompette: ['la trompette', 'on souffle en faisant vibrer ses lèvres'], 'flute-traversiere': ['la flûte traversière', 'on souffle au bord d’un trou'], xylophone: ['le xylophone', 'on frappe ses lames avec des baguettes'] },
  { accordeon: ['l’accordéon', 'l’air du soufflet fait vibrer des lamelles'], harpe: ['la harpe', CORDES_P], saxophone: ['le saxophone', 'on souffle et une anche vibre'], violoncelle: ['le violoncelle', `${CORDES_F} ; il est plus grave que le violon`], orgue: ['l’orgue', 'l’air passe dans de grands tuyaux'], timbales: ['les timbales', 'on frappe leur peau tendue'] },
  { clarinette: ['la clarinette', 'on souffle et une anche vibre'], trombone: ['le trombone', 'on fait glisser une coulisse pour changer de note'], tuba: ['le tuba', `${VENT} ; c’est le plus grave des cuivres`], hautbois: ['le hautbois', 'on souffle entre deux petites anches'], banjo: ['le banjo', CORDES_P], cornemuse: ['la cornemuse', 'l’air vient d’une poche qu’on serre'] },
];

export default {
  id: 'qui-fait-ce-son',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['animal', 'chouette', 1], sol: '#0E7490' });
    decorTimbre(api);
    const manches = SONS.flatMap((o, i) => api.melanger(Object.keys(o)).slice(0, [4, 3, 2][i]).map((k) => ({ k, o })));
    await m.charger(manches.map((x) => `qui-joue/${x.k}`));
    const TEINTES = ['#C0392B', '#2864B7', '#2E8B57', '#7754BC'];

    const partie = async () => {
      hud.consigne('Ouvre grand tes oreilles');
      hud.question('Chaque instrument a sa voix à lui : c’est le timbre. Qui joue ?');
      await m.bouton1('Écouter');
      let justes=0,son=null;const studio={manche:0,justes:0,relectures:0};window.__timbreStudio=studio;
      for(const [i,{k,o}] of manches.entries()){studio.manche=i;
        const choix = api.melanger([k, ...api.melanger(Object.keys(o).filter((x) => x !== k)).slice(0, 3)]);
        hud.consigne(`Son ${i + 1} / ${manches.length}`);
        hud.question('Qui fait ce son ? Tu peux réécouter autant de fois que tu veux.');
        api.jouer('Listening_Gesture');
        m.panneau(`<div class="rang" style="flex:none;height:76px"><button class="mb" style="--c:#E8731A" data-k="encore">Écouter encore</button></div><div style="flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:10px">${choix.map((x, j) => `<button class="mb" style="--c:${TEINTES[j]}" data-k="${x}">${o[x][0]}</button>`).join('')}</div>`);
        son?.arreter();
        son = m.jouer(`qui-joue/${k}`);
        let premier = true;
        for (;;) {
          const x = await m.clic(null, k);
          if (x === k) break;
          if(x==='encore')studio.relectures++;
          if (x !== 'encore') { premier = false; m.bouton(x).disabled = true; m.verdict(false, `Ce n’est pas ${o[x][0]}. Réécoute bien !`); }
          son.arreter();
          son = m.jouer(`qui-joue/${k}`);
        }
        if(premier)hud.score(++justes);studio.justes=justes;
        hud.temps((i + 1) / manches.length);
        m.bouton(k).classList.add('juste');
        m.verdict(true, `C’est ${o[k][0]} : ${o[k][1]}.`);
        await api.attendre(3);
      }
      son?.arreter();
      m.finir(justes >= 7 ? 3 : justes >= 4 ? 2 : 1, `Tu as reconnu ${justes} instruments sur ${manches.length} du premier coup.`, 'On reconnaît un instrument à son timbre, comme on reconnaît une voix.');
    };
    return m.lancer(partie);
  },
};
