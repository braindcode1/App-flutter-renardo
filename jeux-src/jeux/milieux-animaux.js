// jeux/milieux-animaux.js
// Jeu — Chacun chez soi (biologie, après la leçon 206). Un animal officiel arrive sur la colline : l'enfant touche le
// milieu où il vit (le pré, la mare, la forêt, la savane). Les quatre milieux sont dessinés en code sur le tableau.
import { scenePlanches, partiePlanches, ecrire, vitrine } from '../planches.js';

const MILIEUX = ['le pré', 'la mare', 'la forêt', 'la savane'];
export const ANIMAUX = [
  { id: 'canard', nom: 'Le canard', m: 1, ex: 'Le canard vit près de la mare : il nage et cherche à manger dans l\'eau.', t: 0.75 },
  { id: 'vache', nom: 'La vache', m: 0, ex: 'La vache vit dans le pré : elle mange de l\'herbe toute la journée.', t: 1.0 },
  { id: 'loup', nom: 'Le loup', m: 2, ex: 'Le loup vit dans la forêt : il s\'y cache et y chasse.', t: 0.95 },
  { id: 'lion', nom: 'Le lion', m: 3, ex: 'Le lion vit dans la savane, en Afrique, où l\'herbe est haute et sèche.', t: 1.0 },
  { id: 'mouton', nom: 'Le mouton', m: 0, ex: 'Le mouton broute l\'herbe du pré.', t: 0.85 },
  { id: 'tortue', nom: 'La tortue d\'eau', m: 1, ex: 'La tortue d\'eau aime la mare : elle nage et se chauffe au soleil sur une pierre.', t: 0.55 },
  { id: 'souris', nom: 'La souris des bois', m: 2, ex: 'La souris des bois vit dans la forêt, sous les feuilles et les racines.', t: 0.5 },
];

export function choisirMilieux(melanger) {
  const tous=melanger(ANIMAUX), premiers=[0,1,2,3].map(m=>tous.find(a=>a.m===m));
  return melanger([...premiers, ...tous.filter(a=>!premiers.includes(a)).slice(0,2)]);
}
function carte(g, l, h, eclaire = -1) {
  const cases = [
    { x: 0, y: 0, fond: '#9ADB6E' },
    { x: 1, y: 0, fond: '#6FB7E8' },
    { x: 0, y: 1, fond: '#2E7D4F' },
    { x: 1, y: 1, fond: '#E9C46A' },
  ];
  cases.forEach((c, i) => {
    const x = c.x * l / 2, y = c.y * h / 2;
    g.globalAlpha = eclaire < 0 || eclaire === i ? 1 : 0.35;
    const ciel=g.createLinearGradient(0,y,0,y+h/2);ciel.addColorStop(0,'#D6EDFA');ciel.addColorStop(.40,c.fond);ciel.addColorStop(1,c.fond);g.fillStyle=ciel;g.fillRect(x,y,l/2,h/2);
    // Chaque habitat possède deux couches de relief et une texture lisible.
    g.fillStyle=['#7ABD57','#8ED0BB','#246744','#D6AA53'][i];g.beginPath();g.moveTo(x,y+128);
    for(let j=0;j<=8;j++)g.lineTo(x+j*l/16,y+115+18*Math.sin(j*1.6+i));g.lineTo(x+l/2,y+h/2);g.lineTo(x,y+h/2);g.fill();
    g.strokeStyle=['#477C36','#D6F1F4','#56945D','#B58B3B'][i];g.lineWidth=2;
    for(let j=0;j<20;j++){const xx=x+8+(j*37)%(l/2-16),yy=y+137+(j*19)%54;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+6,yy+(i===1?0:-7));g.stroke();}
    if (i === 0) { g.fillStyle = '#F4C531'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(x + 40 + k * 32, y + 140 - (k % 2) * 20, 8, 0, 7); g.fill(); } }
    if (i === 1) { g.fillStyle = '#2D6FD6'; g.beginPath(); g.ellipse(x + l / 4, y + 120, 110, 45, 0, 0, 7); g.fill(); }
    if (i === 2) { for (let k = 0; k < 5; k++) { g.fillStyle = '#1F5B45'; g.beginPath(); g.moveTo(x + 35 + k * 60, y + 170); g.lineTo(x + 65 + k * 60, y + 80); g.lineTo(x + 95 + k * 60, y + 170); g.fill(); } }
    if (i === 3) { g.fillStyle = '#8A5A33'; g.fillRect(x + 210, y + 100, 12, 70); g.fillStyle = '#5E8C31'; g.beginPath(); g.ellipse(x + 216, y + 95, 70, 22, 0, 0, 7); g.fill(); }
    ecrire(g, MILIEUX[i], x + l / 4, y + 36, l / 2 - 30, 40, '#23324A');
  });
  g.globalAlpha = 1;
  g.strokeStyle = '#FFF8EC';
  g.lineWidth = 8;
  g.beginPath(); g.moveTo(l / 2, 0); g.lineTo(l / 2, h); g.moveTo(0, h / 2); g.lineTo(l, h / 2); g.stroke();
}

export default {
  id: 'milieux-animaux',
  async creer(api) {
    const decor = scenePlanches(api,{fond:'#CDEBD9',herbe:'#B4D77A'});
    const {THREE,scene}=api;const tige=new THREE.MeshLambertMaterial({color:'#80613E'}),feuille=new THREE.MeshLambertMaterial({color:'#36794A'});
    for(const sg of [-1,1]){for(let i=0;i<3;i++){const x=sg*(2.45+i*.27),z=-.8-i*.3;const a=new THREE.Mesh(new THREE.CylinderGeometry(.055,.085,1.55,7),tige);a.position.set(x,2.45,z);scene.add(a);
      const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.47,1),feuille);b.position.set(x,3.17,z);b.scale.set(1,1.28,1);scene.add(b);}}

    const v = vitrine(api);
    const manches = choisirMilieux(api.melanger).map((a) => ({
      question: `${a.nom} : où vit-il ?`,
      dire: `${a.nom} cherche sa maison. Où vit-il ?`,
      choix: MILIEUX,
      bon: a.m, reessayer:true,
      explication: a.ex,
      dessin(g, l, h) { carte(g, l, h); },
      async avant() { await v.montrer('animal', a.id, { taille: a.t }); },
      async apresErreur(){v.ami?.reagir(false);decor.effacer();carte(decor.g,640,400,a.m);decor.maj();},
      async apres(ok) {
        v.ami?.reagir(ok);
        decor.effacer();
        carte(decor.g, 640, 400, a.m);
        decor.maj();
      },
    }));
    partiePlanches(api, {
      id: 'milieux-animaux', decor, manches,
      consigne: 'Animal',
      idee: 'Chaque animal vit dans le milieu où il trouve à manger et à s\'abriter.',
      intro: 'Chacun chez soi ! Chaque animal vit là où il trouve à manger et un abri. Aide-les à retrouver leur milieu.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Chaque animal vit là où il trouve à manger.`,
        dire: `${j} sur ${t} ! Le pré, la mare, la forêt, la savane : chaque animal vit là où il trouve à manger et à s'abriter.`,
      }),
    });
    return () => {};
  },
};
