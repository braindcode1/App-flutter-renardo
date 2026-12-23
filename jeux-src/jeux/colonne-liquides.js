// Jeu — La colonne des liquides (matière 6e). À volume égal, le liquide le plus lourd va au fond.
import { creerPanneau, dessin, boutons } from '../panneau.js';

// nom, masse de 100 mL (valeurs arrondies), couleur
const LIQ = { miel: ['le miel', 140, '#D98E04'], sirop: ['le sirop d’érable', 130, '#8A4B1F'], eau: ['l’eau colorée', 100, '#3D8BD9'], huile: ['l’huile', 92, '#F4D94E'] };
function tube(couches, n, objet) {
  const h = 150 / Math.max(n, 2);
  let s = '<rect x="0" y="0" width="360" height="184" fill="none"/>';
  couches.forEach((k, i) => { const y = 172 - (i + 1) * h; s += `<rect x="124" y="${y}" width="112" height="${h}" fill="${LIQ[k][2]}"/><text x="180" y="${y + h / 2 + 6}" font-size="17" font-weight="800" fill="${k === 'huile' ? '#23324A' : '#fff'}">${LIQ[k][0].replace(/^l[ea’] ?/, '')}</text>`; });
  s += '<path d="M118 6V166Q118 176 128 176H232Q242 176 242 166V6" fill="none" stroke="#23324A" stroke-width="5"/>';
  if (objet === 'fer') s += '<rect x="146" y="150" width="20" height="20" fill="#6B7480" stroke="#23324A" stroke-width="2"/>';
  if (objet === 'liege') s += `<rect x="190" y="${166 - couches.length * h - 6}" width="24" height="20" rx="3" fill="#C99A62" stroke="#23324A" stroke-width="2"/>`;
  return s;
}

export default {
  id: 'colonne-liquides',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'citron', 0.9], sol: '#0E7490' });
    const COLONNES = [['eau', 'huile'], ['miel', 'eau', 'huile'], ['miel', 'sirop', 'eau', 'huile']], TOTAL = 6;
    const vue = (c, n, o) => dessin('60 0 240 184', tube(c, n, o));
    return m.lancer(async () => {
      hud.consigne('La colonne des liquides');
      hud.question('Verse tout doucement, du plus lourd au plus léger, en comparant toujours 100 mL.');
      await m.bouton1('Commencer');
      for (const [i, ordre] of COLONNES.entries()) {
        const faits = [], melange = api.melanger(ordre);
        let bien = true;
        hud.consigne(`Expérience ${i + 1} / ${TOTAL}`);
        for (const k of ordre) {
          hud.question(faits.length ? 'Quel liquide verser ensuite ?' : 'Quel liquide va tout au fond ?');
          m.panneau(vue(faits, ordre.length) + boutons(melange.filter((x) => !faits.includes(x)).map((x) => [x, `${LIQ[x][0]}<small>100 mL : environ ${LIQ[x][1]} g</small>`]), { colonnes: ordre.length > 2 ? 2 : 1, hauteur: 62, taille: 18 }));
          bien = (await m.reponse(k, (x) => `100 mL de ce liquide pèsent ${LIQ[x][1]} g. Il y en a un plus lourd !`)) && bien;
          faits.push(k);
        }
        m.panneau(vue(faits, ordre.length));
        m.verdict(true, i === 0 ? 'L’huile reste au-dessus de l’eau : elles ne se mélangent pas.' : 'Bien versée, la colonne montre ses étages !');
        m.manche(bien, TOTAL);
        await api.attendre(2.6);
      }
      const questions = [
        ['Un grand verre d’huile (200 mL, 184 g) et un petit verre d’eau (100 mL, 100 g). Qui va au-dessus ?', [['huile', 'L’huile'], ['eau', 'L’eau']], 'huile', 'La quantité ne compte pas : à volume égal, l’huile est moins lourde que l’eau.', ['eau', 'huile'], null],
        ['Je lâche un cube de fer. Où s’arrête-t-il ?', [['haut', 'En haut'], ['milieu', 'Au milieu'], ['fond', 'Au fond']], 'fond', 'À volume égal, le fer est bien plus lourd que tous ces liquides : il coule au fond.', COLONNES[2], 'fer'],
        ['Et un bouchon de liège ?', [['haut', 'En haut'], ['milieu', 'Au milieu'], ['fond', 'Au fond']], 'haut', 'À volume égal, le liège est bien plus léger que l’huile : il flotte tout en haut.', COLONNES[2], 'liege'],
      ];
      for (const [i, [q, choix, bon, pourquoi, colonne, objet]] of questions.entries()) {
        hud.consigne(`Expérience ${i + 4} / ${TOTAL}`);
        hud.question(q);
        m.panneau(vue(i ? colonne : [], colonne.length) + boutons(choix, { hauteur: 74, taille: 22 }));
        const bien = await m.reponse(bon, () => 'Compare toujours le même volume. Lequel est le plus lourd ?');
        m.panneau(vue(colonne, colonne.length, objet));
        m.verdict(true, pourquoi);
        m.manche(bien, TOTAL);
        await api.attendre(3);
      }
      m.finir(m.etoiles(TOTAL), `${m.points()} expériences réussies sur ${TOTAL} du premier coup.`, 'À volume égal, le liquide le plus léger se place au-dessus.');
    });
  },
};
