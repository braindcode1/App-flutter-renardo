// Jeu — La guitare du feu de camp (musique, « Les accords »). À chaque mesure, l'enfant choisit l'accord écrit, puis
// gratte les cordes ; la mélodie répond. On avance à son rythme.
import { decorGuitare } from '../decor-musique-studio.js';
import { creerMusique } from '../musique.js';

const ACCORDS = { do: ['Do', '#C0392B', 'do, mi, sol'], fa: ['Fa', '#2E8B57', 'fa, la, do'], sol: ['Sol', '#0E7490', 'sol, si, ré'] };
const CHANSONS = [
  { titre: 'Au clair de la lune', accords: ['do', 'sol'], mesures: ['do:do4 do4 do4 re4', 'do:mi4', 'sol:re4', 'do:do4 mi4', 'sol:re4 re4', 'do:do4'] },
  { titre: 'Ah ! vous dirai-je, maman', accords: ['do', 'fa', 'sol'], mesures: ['do:do4 do4 sol4 sol4', 'fa:la4 la4', 'do:sol4', 'fa:fa4 fa4', 'do:mi4 mi4', 'sol:re4 re4', 'do:do4'] },
  { titre: 'L’Ode à la joie', accords: ['do', 'fa', 'sol'], mesures: ['do:mi4 mi4 fa4 sol4', 'sol:sol4 fa4 mi4 re4', 'do:do4 do4 re4 mi4', 'sol:re4', 'do:do4 do4'] },
];

export default {
  id: 'guitare-feu-camp',
  async creer(api) {
    const { hud, THREE, scene } = api;
    const m = await creerMusique(api, { ami: ['animal', 'ours', 1.3], sol: '#8a5a33' });
    decorGuitare(api);
    // le feu de camp : bûches et flammes simples
    const feu = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 10), new THREE.MeshLambertMaterial({ color: '#6b4226' }));
      b.rotation.set(Math.PI / 2, 0, (i * Math.PI) / 3); b.position.y = 0.08; feu.add(b);
    }
    const flammes = ['#E8731A', '#F2B33D', '#ffe08a'].map((c, i) => {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.2 - i * 0.055, 0.55 - i * 0.13, 12), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92 }));
      f.position.set(0, 0.36 - i * 0.05, i * 0.07); feu.add(f); return f;
    });
    feu.position.set(0.12, 0.05, 1.15); feu.scale.setScalar(0.8); scene.add(feu);
    const notes = [...new Set(CHANSONS.flatMap((c) => c.mesures.flatMap((x) => x.split(':')[1].split(' '))))];
    await m.charger([...Object.keys(ACCORDS).map((a) => `instruments/guitare-accord-${a}`), ...notes.map((n) => `instruments/piano-${n}`)]);

    let choisi=null;const studio={mesure:0,choisi:null,attendu:null,justes:0};window.__guitareStudio=studio;
    const dessiner = (c, attendu) => m.panneau(`<div class="rang">${c.accords.map((a) => `<button class="mb grand${choisi === a ? ' choisi' : ''}" style="--c:${ACCORDS[a][1]}" data-k="${a}">${ACCORDS[a][0]}<small>${ACCORDS[a][2]}</small></button>`).join('')}</div>
<button class="mb" data-k="cordes" style="flex:1.3;--c:#8a5a33;position:relative" aria-label="les cordes">${[0, 1, 2, 3, 4, 5].map((i) => `<i style="position:absolute;left:0;right:0;top:${12 + i * 14}%;height:${6 - i * 0.8}px;background:#ffe9c2;border-radius:3px"></i>`).join('')}<span style="position:relative;background:rgba(74,40,16,.85);border-radius:14px;padding:4px 14px">${choisi ? 'Gratte les cordes' : `D’abord : ${ACCORDS[attendu][0]}`}</span></button>`);

    const partie = async () => {
      hud.consigne('Autour du feu');
      hud.question('Un accord, c’est plusieurs notes jouées ensemble. Choisis l’accord, puis gratte !');
      await m.bouton1('Prendre la guitare', '#8a5a33');
      let justes = 0, faits = 0;
      const total = CHANSONS.reduce((s, c) => s + c.mesures.length, 0);
      for (const [i, c] of CHANSONS.entries()) {
        hud.consigne(`Chanson ${i + 1} / 3 — ${c.titre}`);
        choisi = null;
        api.jouer('Listening_Gesture');
        for (const mesure of c.mesures) {
          const [accord,air]=mesure.split(':');studio.attendu=accord;studio.choisi=choisi;studio.mesure=faits;
          let premier = true;
          hud.question(`Accord ${ACCORDS[accord][0]} · mesure ${faits+1}/${total}`);
          for (;;) {
            dessiner(c, accord);
            const k = await m.clic(null, choisi === accord ? 'cordes' : accord);
            if(k!=='cordes'){choisi=k;studio.choisi=k;continue;}
            if (!choisi) continue;
            m.jouer(`instruments/guitare-accord-${choisi}`);
            if (choisi === accord) break;
            premier = false;
            hud.question(`Tu as joué ${ACCORDS[choisi][0]}. La mélodie attend ${ACCORDS[accord][0]} : ${ACCORDS[accord][2]}.`);
          }
          if(premier)hud.score(++justes);studio.justes=justes;
          hud.temps(++faits / total);
          await m.suite(air.split(' ').map((n) => `instruments/piano-${n}`), 0.42, { gain: 0.8 });
        }
        m.verdict(true, `Tu as accompagné « ${c.titre} » !`);
        await api.attendre(1.8);
      }
      m.finir(justes >= total - 2 ? 3 : justes >= total / 2 ? 2 : 1, `Tu as joué trois chansons avec ${justes} accords justes du premier coup.`, 'Avec trois accords, do, fa et sol, on accompagne déjà beaucoup de chansons.');
    };
    let t = 0;
    return m.lancer(partie, (dt) => { t += dt; flammes.forEach((f, i) => f.scale.set(1 + Math.sin(t * 9 + i) * 0.08, 1 + Math.sin(t * 13 + i * 2) * 0.16, 1)); });
  },
};
