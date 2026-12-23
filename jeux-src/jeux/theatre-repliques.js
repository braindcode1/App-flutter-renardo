// Jeu — Le théâtre des répliques (français 6e). Petite pièce originale, écrite pour ce jeu.
import { creerPanneau, boutons } from '../panneau.js';

const ROLES = { ours: ['L’OURS', '#7754BC'], souris: ['LA SOURIS', '#C0392B'], chouette: ['LA CHOUETTE', '#2864B7'] };
// type 'qui' : qui parle ? ; type 'dire' : l'acteur le dit ou le fait ?
const SCENE = [
  ['qui', 'souris', 'Je suis toute petite, personne ne m’a vue prendre le fromage !', 'Elle se dit toute petite et elle aime le fromage : c’est la souris.'],
  ['dire', 'fait', '(Elle se cache derrière l’arbre.)', 'C’est une didascalie : l’actrice le fait, elle ne le dit pas.'],
  ['qui', 'ours', 'Grrr… Qui m’a réveillé ? Je dormais pour tout l’hiver !', 'Il dormait pour l’hiver : c’est l’ours.'],
  ['qui', 'chouette', 'Moi, je vole la nuit, et de ma branche, j’ai tout vu.', 'Elle vole la nuit : c’est la chouette.'],
  ['dire', 'dit', 'Quelqu’un a laissé des miettes !', 'C’est une réplique : l’acteur la dit à voix haute.'],
  ['dire', 'fait', '(à voix basse)', 'C’est une didascalie : elle indique le ton. On ne la lit pas au public.'],
  ['qui', 'souris', 'Ours, ne me gronde pas ! Tiens, je partage mon fromage.', 'Elle parle à l’ours et partage son fromage : c’est la souris.'],
  ['dire', 'fait', '(L’ours sourit et s’assied.)', 'Cette didascalie donne deux gestes à l’acteur : sourire et s’asseoir.'],
];

export default {
  id: 'theatre-repliques',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['animal', 'chouette', 1], sol: '#C0392B', haut: 42 });
    const texte = (haut, t, italique) => `<div class="carte" style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:6px"><b style="color:#C0392B">${haut}</b><span style="font-size:23px${italique ? ';font-style:italic' : ''}">${t}</span></div>`;
    return m.lancer(async () => {
      hud.consigne('Le théâtre des répliques');
      hud.question('Une réplique se dit. Une didascalie, entre parenthèses, indique un geste, un ton ou un décor.');
      await m.bouton1('Lever le rideau');
      for (const [i, [type, bon, t, pourquoi]] of SCENE.entries()) {
        hud.consigne(`Scène 1 · ${i + 1} / ${SCENE.length}`);
        let bien;
        if (type === 'qui') {
          hud.question('Qui dit cette réplique ?');
          m.panneau(texte('… ?', `— ${t}`) + boutons(Object.entries(ROLES).map(([k, [nom, c]]) => [k, nom, c]), { hauteur: 88, taille: 19 }));
          bien = await m.reponse(bon, () => 'Relis bien : un indice dit qui parle.');
          m.zone.querySelector('b').textContent = ROLES[bon][0];
        } else {
          hud.question('Que fait l’acteur avec ce texte ?');
          m.panneau(texte('Dans le livre', t, bon === 'fait') + boutons([['dit', 'Il le dit<small>réplique</small>', '#2864B7'], ['fait', 'Il le fait<small>didascalie</small>', '#2E8B57']], { hauteur: 88, taille: 24 }));
          bien = await m.reponse(bon, () => (bon === 'fait' ? 'Regarde les parenthèses : c’est l’auteur qui parle à l’acteur.' : 'Il n’y a pas de parenthèses : le personnage parle.'));
        }
        m.verdict(true, pourquoi);
        m.manche(bien, SCENE.length);
        await api.attendre(3);
      }
      m.finir(m.etoiles(SCENE.length), `Rideau ! ${m.points()} bonnes réponses sur ${SCENE.length} du premier coup.`, 'Au théâtre, on dit les répliques et on fait les didascalies. Rejoue la scène avec un adulte !');
    });
  },
};
