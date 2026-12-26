// Jeu — Le memory des sons (musique). Douze cartes, six sons (trois instruments, trois bruits) : on retrouve les paires à l'oreille.
import { decorMemorySons } from '../decor-musique-studio.js';
import { creerMusique } from '../musique.js';

const SONS = { piano: 'piano', violon: 'violon', trompette: 'trompette', guitare: 'guitare', xylophone: 'xylophone', harpe: 'harpe', timbales: 'timbales', accordeon: 'accordéon', 'flute-traversiere': 'flûte', orgue: 'orgue' };
const BRUITS = { chat: 'chat', chien: 'chien', vache: 'vache', coq: 'coq', cheval: 'cheval', abeille: 'abeille', pluie: 'pluie', vent: 'vent', porte: 'porte', sonnette: 'sonnette', train: 'train', velo: 'vélo' };
const NOMS = { ...SONS, ...BRUITS }, fichier = (k) => `${k in BRUITS ? 'effets' : 'qui-joue'}/${k}`;
const NOTE = '<svg viewBox="0 0 24 24" width="38" height="38" fill="currentColor" aria-hidden="true"><path d="M9 3v11.6A3.8 3.8 0 1 0 11 18V8h7V3z"/></svg>';

export default {
  id: 'memory-sons',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['animal', 'ecureuil', 1], sol: '#A97400' });
    decorMemorySons(api);
    const paires = [...api.melanger(Object.keys(SONS)).slice(0, 3), ...api.melanger(Object.keys(BRUITS)).slice(0, 3)];
    const cartes = api.melanger([...paires, ...paires]);
    await m.charger(paires.map(fichier));

    const partie = async () => {
      hud.consigne('Six paires à trouver');
      hud.question('Touche deux cartes. Si elles font le même son, tu les gagnes !');
      await m.bouton1('Commencer');
      m.panneau(`<div style="flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);gap:8px">${cartes.map((c, i) => `<button class="mb net" data-k="${i}" style="--c:#7754BC;font-size:15px" aria-label="carte ${i + 1}">${NOTE}</button>`).join('')}</div><div class="rang" style="flex:none;height:48px"><button class="mb" data-k="encore" disabled style="--c:#2864B7;font-size:18px">Réécouter la première</button></div>`);
      let essais=0,trouvees=0,son=null;const studio={essais:0,trouvees:0,premiere:null};window.__memorySonStudio=studio;
      const retourner = (i) => { const b = m.bouton(i); b.style.setProperty('--c', '#E8731A'); b.disabled = true; son?.arreter(); son = m.jouer(fichier(cartes[i])); api.jouer('Listening_Gesture'); };
      const cacher = (i) => { const b = m.bouton(i); b.style.setProperty('--c', '#7754BC'); b.disabled = false; };
      while (trouvees < 6) {
        const libre = cartes.findIndex((_, i) => !m.bouton(i).disabled);
        const a=+await m.clic(cartes.map((_,i)=>String(i)).filter(i=>!m.bouton(i).disabled),String(libre));
        retourner(a);studio.premiere=a;m.bouton('encore').disabled=false;let b;
        for(;;){const k=await m.clic([...cartes.map((_,i)=>String(i)).filter(i=>!m.bouton(i).disabled),'encore'],String(cartes.findIndex((c,i)=>c===cartes[a]&&i!==a)));if(k==='encore'){son?.arreter();son=m.jouer(fichier(cartes[a]));continue;}b=+k;break;}
        m.bouton('encore').disabled=true;
        await api.attendre(0.7);
        retourner(b);
        essais++;studio.essais=essais;studio.premiere=null;
        await api.attendre(1.9);
        son.arreter();
        if (cartes[a] === cartes[b]) {
          trouvees++;studio.trouvees=trouvees;
          for (const i of [a, b]) { const x = m.bouton(i); x.style.setProperty('--c', '#2E8B57'); x.innerHTML = NOMS[cartes[i]]; }
          hud.score(trouvees);
          hud.temps(trouvees / 6);
          m.verdict(true, `Une paire : ${NOMS[cartes[a]]} !`);
        } else {
          hud.question(`Deux sons différents. Déjà ${trouvees}/6 paires. Souviens-toi où ils sont !`);
          copainOups();
          cacher(a); cacher(b);
        }
      }
      await api.attendre(1);
      m.finir(essais <= 12 ? 3 : essais <= 18 ? 2 : 1, `Tu as trouvé les 6 paires en ${essais} essais.`, 'Pour retenir un son, on peut le chanter dans sa tête ou lui donner un nom.');
    };
    const copainOups = () => m.copain?.reagir(false);
    return m.lancer(partie);
  },
};
