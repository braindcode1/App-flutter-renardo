// Jeu — L'abeille au travail (vivant 6e, « De la fleur au fruit »). L'enfant joue le rôle de l'abeille.
import { creerPanneau, dessin, boutons } from '../panneau.js';

const SORTES = {
  cerisier: ['cerisier', '#FFFFFF', '#C0392B', '<circle r="13" fill="#C0392B"/><path d="M0 -12Q4 -26 12 -30" stroke="#2E8B57" stroke-width="3" fill="none"/>'],
  pecher: ['pêcher', '#F4A6C0', '#E8731A', '<circle r="16" fill="#F0905A"/><path d="M0 -16Q-7 0 0 16" stroke="#C0603A" stroke-width="2" fill="none"/>'],
  colza: ['colza', '#F7D233', '#2E8B57', '<path d="M-22 8Q0 -14 22 -8Q2 14 -22 8Z" fill="#2E8B57"/>'],
};
function fleur(f, i, choisie) {
  const x = 62 + (i % 3) * 118, y = 48 + Math.floor(i / 3) * 96, [nom, petales, , fruit] = SORTES[f.sorte];
  let corps = `<g transform="translate(0 0)">${fruit}</g>`;
  if (!f.fruit) {
    const n = f.sorte === 'colza' ? 4 : 5;
    corps = '';
    for (let p = 0; p < n; p++) corps += `<ellipse cx="0" cy="-19" rx="12" ry="16" fill="${petales}" stroke="#23324A" stroke-width="1.2" transform="rotate(${(360 / n) * p})"/>`;
    corps += '<circle r="8" fill="#8BBF5A"/>';
    for (let p = 0; p < 6; p++) corps += `<circle cx="0" cy="-13" r="3" fill="${f.vide ? '#C9B98A' : '#F2A900'}" transform="rotate(${60 * p + 30})"/>`;
  }
  return `<g transform="translate(${x} ${y})"><rect x="-55" y="-46" width="110" height="92" rx="14" fill="${choisie ? '#FCE3A8' : '#EAF4E2'}" stroke="${choisie ? '#E8731A' : '#B9D6A8'}" stroke-width="3" data-k="f${i}"/><g pointer-events="none">${corps}<text y="42" font-size="13" font-weight="700" fill="#23324A">${nom}</text></g></g>`;
}
const ETAPES = [['pistil', 'Le pollen arrive sur le pistil'], ['ovule', 'Un ovule est fécondé'], ['petales', 'Les pétales tombent'], ['fruit', 'L’ovaire devient le fruit']];

export default {
  id: 'abeille-pollen',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'fleur', 1], sol: '#2E8B57', haut: 45 });
    const TOTAL = 7;
    return m.lancer(async () => {
      hud.consigne('L’abeille au travail');
      hud.question('Tu es l’abeille ! Prends du pollen, puis dépose-le sur une autre fleur de la même sorte.');
      await m.bouton1('S’envoler');
      const fleurs = api.melanger(['cerisier', 'cerisier', 'pecher', 'pecher', 'colza', 'colza']).map((sorte) => ({ sorte, vide: false, fruit: false }));
      const montrer = (choisie = -1) => m.panneau(dessin('0 0 360 196', fleurs.map((f, i) => fleur(f, i, i === choisie)).join('')));
      const libre = (i) => !fleurs[i].fruit;
      for (let tour = 1; tour <= 3; tour++) {
        let bien = true;
        hud.consigne(`Fruit ${tour} / 3`);
        hud.question('Touche une fleur pour prendre son pollen.');
        montrer();
        let de;
        do { de = Number((await m.clic(null, `f${fleurs.findIndex((f) => !f.fruit && !f.vide)}`)).slice(1)); if (fleurs[de].fruit) hud.question('Ici, le fruit a déjà poussé. Choisis une fleur.'); else if (fleurs[de].vide) hud.question('Cette fleur a déjà donné son pollen. Choisis-en une autre.'); } while (!libre(de) || fleurs[de].vide);
        const sorte = fleurs[de].sorte, nom = SORTES[sorte][0], vers = fleurs.findIndex((f, i) => i !== de && f.sorte === sorte);
        hud.question(`Du pollen de ${nom} colle à tes poils. Où le déposer ?`);
        montrer(de);
        for (;;) {
          const i = Number((await m.clic(null, `f${vers}`)).slice(1));
          if (i === vers) break;
          bien = false;
          const autre = fleurs[i].fruit ? 'Ici, il y a déjà un fruit.' : `C’est une fleur de ${SORTES[fleurs[i].sorte][0]} : le pollen de ${nom} ne lui sert pas.`;
          m.verdict(false, i === de ? 'C’est la même fleur ! Vole vers une autre.' : autre);
        }
        fleurs[vers].fruit = true; fleurs[de].vide = true;
        montrer();
        m.verdict(true, 'Pollinisation réussie ! Après plusieurs semaines, un fruit se forme.');
        m.manche(bien, TOTAL);
        await api.attendre(2.8);
      }
      const faites = [], melange = api.melanger(ETAPES);
      for (const [i, [k]] of ETAPES.entries()) {
        hud.consigne('De la fleur au fruit');
        hud.question(i ? 'Et ensuite ?' : 'Remets l’histoire dans l’ordre. Que se passe-t-il en premier ?');
        m.panneau(`<div class="carte" style="flex:1;font-size:17px;text-align:left;overflow:hidden">${faites.map((t, n) => `${n + 1}. ${t}`).join('<br>') || '…'}</div>${boutons(melange.filter(([x]) => !faites.includes(ETAPES.find(([y]) => y === x)[1])), { colonnes: 1, hauteur: 58, taille: 19 })}`);
        const bien = await m.reponse(k, () => 'Pas encore. Pense au voyage du pollen.');
        faites.push(ETAPES[i][1]);
        m.manche(bien, TOTAL);
        m.verdict(true, `${ETAPES[i][1]}.`);
        await api.attendre(1.2);
      }
      m.finir(m.etoiles(TOTAL), `${m.points()} étapes réussies sur ${TOTAL} du premier coup.`, 'En cherchant le nectar, l’abeille transporte le pollen. Le vent en transporte aussi !');
    });
  },
};
