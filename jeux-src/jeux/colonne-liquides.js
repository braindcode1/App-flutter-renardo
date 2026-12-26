// Jeu — La colonne des liquides (matière 6e). À volume égal, le liquide le plus lourd va au fond.
import { creerPanneau, dessin, boutons } from '../panneau.js';

// nom, masse de 100 mL (valeurs arrondies), couleur
const LIQ = { miel: ['le miel', 140, '#D98E04'], sirop: ['le sirop d’érable', 130, '#8A4B1F'], eau: ['l’eau colorée', 100, '#3D8BD9'], huile: ['l’huile', 92, '#F4D94E'] };
function tube(couches, n, objet) {
  const h = 150 / Math.max(n, 2);
  let s = '<defs><linearGradient id="verre"><stop stop-color="#E7F5FF"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient></defs><rect x="90" y="2" width="180" height="180" rx="17" fill="url(#verre)"/><rect x="108" y="18" width="8" height="146" rx="4" fill="#A2C0D1"/>';
  for(let i=0;i<6;i++) s+=`<path d="M245 ${20+i*28}h${i%2?7:13}" stroke="#618599" stroke-width="2"/>`;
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
    const {THREE,scene}=api;
    // Petits flacons gradués sur une étagère de laboratoire, en retrait du panneau.
    const mat=(color)=>new THREE.MeshLambertMaterial({color});
    const poser=(geo,ma,x,y,z)=>{const o=new THREE.Mesh(geo,ma);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o;};
    poser(new THREE.BoxGeometry(1.0,0.07,0.35),mat('#D0D9DF'),-1.6,0.56,-0.75);
    ['#D98E04','#3D8BD9','#F4D94E'].forEach((col,i)=>{const x=-1.92+i*0.32;poser(new THREE.CylinderGeometry(.11,.12,.48,16),mat(col),x,.84,-.75);poser(new THREE.CylinderGeometry(.08,.08,.08,12),mat('#E3E8EB'),x,1.10,-.75);});
    const COLONNES = [['eau', 'huile'], ['miel', 'eau', 'huile'], ['miel', 'sirop', 'eau', 'huile']], TOTAL = 6;
    const vue = (c, n, o) => dessin('60 0 240 184', tube(c, n, o));
    const comparer = async (bon) => {
      let premier=true;
      for(;;) {
        const x=await m.clic(null,bon);
        if(x===bon) return premier;
        if(x==='comparaison') {
          hud.question('Compare : 100 mL de chaque liquide. Du plus lourd au plus léger.');
          m.bouton(x).disabled=true;
          continue;
        }
        premier=false;m.bouton(x).disabled=true;
        m.verdict(false,`100 mL de ce liquide pèsent ${LIQ[x][1]} g. Il y en a un plus lourd !`);
      }
    };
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
          m.panneau(vue(faits, ordre.length) + boutons(melange.filter((x) => !faits.includes(x)).map((x) => [x, `${LIQ[x][0]}<small>100 mL : environ ${LIQ[x][1]} g</small>`]), { colonnes: 2, hauteur: 54, taille: 16 }) + boutons([['comparaison','Comparer 100 mL','#0E7490']],{hauteur:40,taille:15}));
          bien = (await comparer(k)) && bien;
          faits.push(k);
        }
        m.panneau(vue(faits, ordre.length));
        m.verdict(true, i === 0 ? 'L’huile reste au-dessus de l’eau : elles ne se mélangent pas.' : 'Bien versés, les liquides peuvent former des étages temporaires : le miel et le sirop se mélangent à l’eau avec le temps.');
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
