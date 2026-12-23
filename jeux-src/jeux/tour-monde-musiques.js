// Jeu — Le tour du monde des musiques (musique, « Musiques du monde »). On écoute un instrument et on trouve le
// continent d'où il vient.
import { creerMusique } from '../musique.js';

const CONTINENTS = { afrique: ['l’Afrique', '#A97400'], amerique: ['l’Amérique', '#C0392B'], asie: ['l’Asie', '#7754BC'], europe: ['l’Europe', '#2864B7'] };
const INSTRUMENTS = {
  kalimba: ['La kalimba', 'afrique', 'Au Zimbabwe et dans d’autres pays d’Afrique, on pince ses lamelles de métal avec les pouces.'],
  koto: ['Le koto', 'asie', 'Cette longue cithare vient du Japon. On pince ses cordes de soie ou de nylon.'],
  shamisen: ['Le shamisen', 'asie', 'Ce luth à trois cordes accompagne le théâtre au Japon.'],
  sitar: ['Le sitar', 'asie', 'On le joue assis, en Inde. Des cordes cachées vibrent toutes seules.'],
  'flute-de-pan': ['La flûte de Pan des Andes', 'amerique', 'Dans les montagnes des Andes, au Pérou et en Bolivie, on souffle dans des tuyaux de roseau.'],
  'steel-drum': ['Le steel drum', 'amerique', 'Il est né sur l’île de Trinidad, dans les Caraïbes, avec de vieux bidons de métal.'],
  banjo: ['Le banjo', 'amerique', 'Il a été créé en Amérique par des Africains réduits en esclavage, qui se souvenaient des luths de leur pays.'],
  cornemuse: ['La grande cornemuse', 'europe', 'On la joue en Écosse. Il existe aussi des cornemuses en Bretagne et dans d’autres pays.'],
  accordeon: ['L’accordéon', 'europe', 'Il est né en Europe au dix-neuvième siècle. En France, il fait danser les bals.'],
};

export default {
  id: 'tour-monde-musiques',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['objet', 'avion', 1], sol: '#2864B7' });
    await m.charger(Object.keys(INSTRUMENTS).map((k) => `qui-joue/${k}`));

    const partie = async () => {
      hud.consigne('En route !');
      hud.question('Écoute l’instrument et trouve son continent.');
      await m.bouton1('Décoller', '#2864B7');
      const ordre = api.melanger(Object.keys(INSTRUMENTS));
      let justes = 0, son = null;
      for (const [i, k] of ordre.entries()) {
        const [nom, ou, histoire] = INSTRUMENTS[k];
        hud.consigne(`Escale ${i + 1} / ${ordre.length}`);
        hud.question(`${nom}. D’où vient-${/^La/.test(nom) ? 'elle' : 'il'} ?`);
        m.panneau(`<div class="rang" style="flex:none;height:70px"><button class="mb" style="--c:#E8731A" data-k="encore">Écouter encore</button></div><div style="flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:10px">${Object.entries(CONTINENTS).map(([c, [n, t]]) => `<button class="mb grand" style="--c:${t}" data-k="${c}">${n}</button>`).join('')}</div>`);
        api.jouer('Listening_Gesture');
        son?.arreter();
        son = m.jouer(`qui-joue/${k}`);
        let premier = true;
        for (;;) {
          const x = await m.clic(null, ou);
          if (x === ou) break;
          if (x !== 'encore') { premier = false; m.bouton(x).disabled = true; m.verdict(false, `Pas ${CONTINENTS[x][0]}. Écoute encore et essaie ailleurs !`); }
          son.arreter();
          son = m.jouer(`qui-joue/${k}`);
        }
        if (premier) hud.score(++justes);
        hud.temps((i + 1) / ordre.length);
        m.verdict(true, histoire);
        await m.bouton1('Escale suivante', '#2864B7');
      }
      son?.arreter();
      m.finir(justes >= 7 ? 3 : justes >= 4 ? 2 : 1, `Tu as situé ${justes} instruments sur ${ordre.length} du premier coup.`, 'Les instruments voyagent avec les gens : on les joue aujourd’hui dans le monde entier.');
    };
    return m.lancer(partie);
  },
};
