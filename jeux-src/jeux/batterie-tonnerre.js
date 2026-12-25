// Jeu — La batterie du tonnerre (musique, « Je découvre la batterie »). La batterie montre un rythme, l'enfant refait
// les coups dans l'ordre, à sa vitesse ; puis solo libre.
import { decorBatterie } from '../decor-musique-studio.js';
import { creerMusique } from '../musique.js';

const FUTS = {
  'grosse-caisse': ['Grosse caisse', 'boum', '#C0392B'], 'caisse-claire': ['Caisse claire', 'tac', '#2864B7'], charleston: ['Charleston', 'tchi', '#A97400'],
  'tom-grave': ['Tom grave', 'doum', '#2E8B57'], 'tom-aigu': ['Tom aigu', 'dom', '#0E7490'], cymbale: ['Cymbale', 'tchh', '#7754BC'],
};
const g = 'grosse-caisse', c = 'caisse-claire', h = 'charleston', G = 'tom-grave', A = 'tom-aigu', y = 'cymbale';
const RYTHMES = [[g, c, g], [g, h, c, h], [g, g, c, y], [g, h, c, h, g], [A, A, G, G, y], [g, g, c, g, g, c]];

export default {
  id: 'batterie-tonnerre',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['objet', 'tambour', 1], sol: '#C0392B' });
    decorBatterie(api);
    await m.charger(Object.keys(FUTS).map((f) => `instruments/batterie-${f}`));
    const dessiner = (libre = false) => m.panneau(`<div style="flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${Object.entries(FUTS).map(([k, [n, son, coul]]) => `<button class="mb" style="--c:${coul};font-size:18px;border-radius:32px" data-k="${k}">${n}<small>${son}</small></button>`).join('')}</div>${libre ? '<div class="rang" style="flex:none;height:60px"><button class="mb" style="--c:#E8731A" data-k="fini">J’ai fini</button></div>' : ''}`);
    const taper = (k) => { m.jouer(`instruments/batterie-${k}`); m.allumer(k, 0.22); };

    const partie = async () => {
      hud.consigne('La batterie');
      hud.question('Écoute les coups, regarde les lumières, puis refais-les.');
      await m.bouton1('Prendre les baguettes', '#C0392B');
      dessiner();
      let justes=0;const studio={rythme:0,essais:0,coup:0,justes:0};window.__batterieStudio=studio;
      for (const [i, r] of RYTHMES.entries()) {
        let essais = 0;
        for(let ok=false;!ok;){
          essais++;studio.rythme=i;studio.essais=essais;studio.coup=0;
          hud.consigne(`Rythme ${i + 1} / ${RYTHMES.length} — ${r.length} coups`);
          hud.question('Écoute…');
          api.jouer('Listening_Gesture');
          await api.attendre(0.7);
          for (const k of r) { taper(k); await api.attendre(0.5); }
          hud.question('À toi !');
          ok = true;
          for(const [j,k] of r.entries()){
            studio.coup=j;hud.consigne(`Rythme ${i+1}/${RYTHMES.length} · coup ${j+1}/${r.length}`);
            const x = await m.clic(null, k);
            taper(x);
            if (x === k) continue;
            ok = false;
            m.verdict(false, `Le coup ${j + 1} était « ${FUTS[k][1]} », la ${FUTS[k][0].toLowerCase()}.`.replace('la tom', 'le tom').replace('la charleston', 'le charleston'));
            break;
          }
          if (!ok) await api.attendre(2.4);
        }
        if(essais===1)hud.score(++justes);studio.justes=justes;
        hud.temps((i + 1) / RYTHMES.length);
        await api.attendre(0.3);
        m.verdict(true, r.map((k) => FUTS[k][1]).join(' – '));
        await api.attendre(1.6);
      }
      hud.consigne('Solo');
      hud.question('Solo de batterie ! Tape comme tu veux.');
      dessiner(true);
      m.toucher((k) => { if (k !== 'fini') taper(k); });
      api.jouer('Bubble_Dance');
      await m.clic(['fini']);
      m.finir(justes >= 5 ? 3 : justes >= 3 ? 2 : 1, `Tu as refait ${justes} rythmes sur ${RYTHMES.length} du premier coup.`, 'La grosse caisse donne les sons graves, la caisse claire répond, les cymbales font briller.');
    };
    return m.lancer(partie);
  },
};
