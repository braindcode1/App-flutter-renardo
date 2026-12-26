// Jeu — Le piano magique (musique). Les notes descendent vers leur touche et attendent l'enfant : pas de chrono.
// Trois airs, de trois touches à une octave, puis piano libre.
import { decorPiano } from '../decor-musique-studio.js';
import { creerMusique, COULEUR_NOTE, nomNote } from '../musique.js';

const BLANCHES = ['do4', 're4', 'mi4', 'fa4', 'sol4', 'la4', 'si4', 'do5'];
const NOIRES = { 'do-diese4': 1, 're-diese4': 2, 'fa-diese4': 4, 'sol-diese4': 5, 'la-diese4': 6 };
const AIRS = [
  { titre: 'Au clair de la lune', touches: 3, notes: 'do4 do4 do4 re4 mi4 re4 do4 mi4 re4 re4 do4' },
  { titre: 'L’Ode à la joie', touches: 5, notes: 'mi4 mi4 fa4 sol4 sol4 fa4 mi4 re4 do4 do4 re4 mi4 re4 do4 do4' },
  { titre: 'Ah ! vous dirai-je, maman', touches: 8, notes: 'do4 do4 sol4 sol4 la4 la4 sol4 fa4 fa4 mi4 mi4 re4 re4 do4' },
];

export default {
  id: 'piano-magique',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['animal', 'chouette', 0.9], sol: '#23324A' });
    decorPiano(api);
    await m.charger([...BLANCHES, ...Object.keys(NOIRES)].map((n) => `instruments/piano-${n}`));

    const clavier = (nb, libre = false) => {
      const t = BLANCHES.slice(0, nb), l = 100 / nb;
      m.panneau(`<div id="pluie" style="position:relative;flex:${libre ? 0 : 0.8};border-radius:16px;overflow:hidden;background:rgba(35,50,74,.72)"></div>
<div style="position:relative;flex:1.5;min-height:0;display:flex;gap:4px">${t.map((n) => `<button class="mb clair" style="display:flex;align-items:flex-end;justify-content:center;padding-bottom:16px;font-size:${nb > 5 ? 18 : 24}px;color:${COULEUR_NOTE[nomNote(n)]};border-radius:6px 6px 16px 16px" data-k="${n}">${nomNote(n)}</button>`).join('')}
${nb === 8 && libre ? Object.entries(NOIRES).map(([n, i]) => `<button class="mb" style="position:absolute;top:0;height:52%;width:${l * 0.62}%;left:${l * i - l * 0.31}%;--c:#23324A;border-radius:0 0 10px 10px" data-k="${n}" aria-label="${n}"></button>`).join('') : ''}</div>
${libre ? '<div class="rang" style="flex:none;height:60px"><button class="mb" style="--c:#E8731A" data-k="fini">J’ai fini</button></div>' : ''}`);
    };
    /** Les quatre prochaines notes ; la plus basse est celle à jouer. */
    const pluie = (notes, i, nb) => {
      const l = 100 / nb;
      m.zone.querySelector('#pluie').innerHTML = notes.slice(i, i + 4).map((n, k) => `<div style="position:absolute;left:${BLANCHES.indexOf(n) * l + l * 0.12}%;width:${l * 0.76}%;height:21%;bottom:${3 + k * 24}%;border-radius:10px;background:${COULEUR_NOTE[nomNote(n)]};opacity:${1-k*.2};display:grid;place-items:center;font-size:16px;color:#fff;${k?'':'outline:3px solid #fff'}">${nomNote(n)}</div>`).join('');
    };

    const partie = async () => {
      hud.consigne('Le piano magique');
      hud.question('Suis les notes : celle du bas est la prochaine à jouer.');
      await m.bouton1('Ouvrir le piano');
      let erreurs=0,jouees=0;window.__pianoStudio=()=>({erreurs,jouees});
      const total = AIRS.reduce((s, a) => s + a.notes.split(' ').length, 0);
      for (const [a, air] of AIRS.entries()) {
        const notes = air.notes.split(' ');
        hud.consigne(`Air ${a + 1} / 3 — ${air.touches} touches`);
        hud.question(air.titre);
        clavier(air.touches);
        api.jouer('Listening_Gesture');
        for (let i = 0; i < notes.length; i++) {
          pluie(notes, i, air.touches);
          for (;;) {
            const k = await m.clic(null, notes[i]);
            m.jouer(`instruments/piano-${k}`);
            if (k === notes[i]) break;
            erreurs++;
            hud.question(k in NOIRES ? 'Les touches noires serviront dans le piano libre.' : `Tu as joué ${nomNote(k)}. Cherche ${nomNote(notes[i])}, de la même couleur.`);
          }
          hud.score(++jouees);
          hud.temps(jouees / total);
          hud.question(`${air.titre} · ${i+1}/${notes.length} notes`);
        }
        m.verdict(true, 'Écoute ce que tu viens de jouer.');
        await api.attendre(0.8);
        await m.suite(notes.map((n) => `instruments/piano-${n}`), 0.4, { chaque: (i) => m.allumer(notes[i], 0.25) });
        await api.attendre(0.6);
      }
      hud.consigne('Piano libre');
      hud.question('Joue ce que tu veux ! Essaie aussi les touches noires.');
      clavier(8, true);
      let libres=0;m.toucher(k=>{if(k!=='fini'&&[...BLANCHES,...Object.keys(NOIRES)].includes(k)){m.jouer(`instruments/piano-${k}`);libres++;hud.question(`Piano libre · ${libres} notes jouées`);}});
      api.jouer('Bubble_Dance');
      await m.clic(['fini']);
      m.finir(erreurs <= 3 ? 3 : erreurs <= 12 ? 2 : 1, `Tu as joué trois airs, ${total} notes en tout, au piano !`, 'Sur un piano, plus on va vers la droite, plus le son est aigu.');
    };
    return m.lancer(partie);
  },
};
