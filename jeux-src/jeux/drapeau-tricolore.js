// jeux/drapeau-tricolore.js
// Jeu — Le drapeau (EMC, après la leçon 243). L'enfant peint le drapeau français bande par bande (bleu près du mât,
// blanc, rouge), puis répond à des questions sur les symboles : Marianne, le 14 Juillet, La Marseillaise.
// Le mât et le drapeau 3D sont dessinés en code ; le drapeau se peint au fil des réponses.
import { reprisePlanches } from '../reprise-planches.js';
import { scenePlanches, partiePlanches, ecrire, PLACE } from '../planches.js';

const BANDES = [
  { nom: 'bleu', hex: '#1F4FA8' },
  { nom: 'blanc', hex: '#FFFFFF' },
  { nom: 'rouge', hex: '#D7362B' },
];
function peindre(g, l, h, n) {
  g.fillStyle = '#BFE6FF';
  g.fillRect(0, 0, l, h);
  g.fillStyle = '#8A5A33';
  g.fillRect(60, 30, 16, h - 40);
  for (let i = 0; i < 3; i++) {
    const x = 76 + i * 165;
    if (i < n) { g.fillStyle = BANDES[i].hex; g.fillRect(x, 50, 165, 250); } else {
      g.strokeStyle = '#7A8899';
      g.setLineDash([12, 10]);
      g.lineWidth = 5;
      g.strokeRect(x + 4, 54, 157, 242);
      g.setLineDash([]);
      ecrire(g, '?', x + 82, 175, 100, 80, '#7A8899');
    }
  }
  g.strokeStyle = '#23324A';
  g.lineWidth = 4;
  g.strokeRect(76, 50, 495, 250);
}

export default {
  id: 'drapeau-tricolore',
  async creer(api) {
    const { THREE, scene } = api;
    const decor = scenePlanches(api);
    const socle=new THREE.Mesh(new THREE.CylinderGeometry(.20,.29,.10,18),new THREE.MeshLambertMaterial({color:'#b8b2a1'}));socle.position.set(PLACE[0]-.45,PLACE[1]+.05,PLACE[2]);scene.add(socle);
    const pommeau=new THREE.Mesh(new THREE.SphereGeometry(.055,12,8),new THREE.MeshLambertMaterial({color:'#e3b65b'}));pommeau.position.set(PLACE[0]-.45,PLACE[1]+1.36,PLACE[2]);scene.add(pommeau);
    // le mât et le drapeau 3D, à droite de Renardeau
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.35, 10), new THREE.MeshLambertMaterial({ color: '#D0D4DA' }));
    mat.position.set(PLACE[0] - 0.45, PLACE[1] + 0.675, PLACE[2]);
    scene.add(mat);
    const bandes3d = BANDES.map((b, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.5, 10, 2), new THREE.MeshLambertMaterial({ color: '#B8BEC8', side: THREE.DoubleSide }));
      m.position.set(PLACE[0] - 0.28 + i * 0.3, PLACE[1] + 1.08, PLACE[2]);
      scene.add(m);
      return m;
    });
    let peintes = 0;
    const manches = [
      { q: 'Quelle couleur près du mât ?', choix: ['bleu', 'blanc', 'rouge'], bon: 0, ex: 'Près du mât, la bande est bleue.' },
      { q: 'Quelle couleur au milieu ?', choix: ['bleu', 'blanc', 'rouge'], bon: 1, ex: 'Au milieu, la bande est blanche.' },
      { q: 'Et la dernière bande ?', choix: ['bleu', 'blanc', 'rouge'], bon: 2, ex: 'La dernière bande est rouge : bleu, blanc, rouge !' },
    ].map((m) => ({
      question: m.q, choix: m.choix, bon: m.bon, garderOrdre: true, explication: m.ex,
      dessin(g, l, h) { peindre(g, l, h, peintes); },
      async apres() {
        bandes3d[peintes].material.color.set(BANDES[peintes].hex);
        bandes3d[peintes].scale.set(0.2, 1, 1);
        void api.tween(bandes3d[peintes].scale, { x: 1 }, 0.4, 'rebond');
        peintes++;
        decor.effacer(); peindre(decor.g, 640, 400, peintes); decor.maj();
        await api.attendre(0.2);
      },
    }));
    const QUESTIONS = [
      { q: 'Quelle femme représente la République ?', choix: ['Marianne', 'Cendrillon', 'La reine'], ex: 'Marianne représente la République. On voit son buste dans les mairies.' },
      { q: 'Quel jour est la fête nationale ?', choix: ['Le 14 juillet', 'Le 25 décembre', 'Le 1er avril'], ex: 'La fête nationale, c\'est le 14 juillet, avec des défilés et des feux d\'artifice.' },
      { q: 'Comment s\'appelle l\'hymne national ?', choix: ['La Marseillaise', 'Frère Jacques', 'Au clair de la lune'], ex: 'L\'hymne national, c\'est La Marseillaise.' },
      { q: 'Où voit-on souvent le drapeau ?', choix: ['Sur la mairie et l\'école', 'Dans la boîte aux lettres', 'Sur les arbres'], ex: 'Le drapeau flotte sur les mairies, les écoles et les bâtiments publics.' },
    ];
    for (const m of api.melanger(QUESTIONS)) {
      manches.push({ question: m.q, choix: m.choix, bon: 0, explication: m.ex, dessin(g, l, h) { peindre(g, l, h, 3); } });
    }
    reprisePlanches(api, 'drapeau-tricolore', manches, { decor:'pied-drapeau', consigne:(m,i)=>i<3?"Choisis la couleur à peindre sur la bande.":"Réessaie : quel est le symbole de la République ?" });
    partiePlanches(api, {
      id: 'drapeau-tricolore', decor, manches,
      consigne: 'Question',
      idee: 'Le drapeau français est bleu, blanc, rouge : c\'est un symbole de la République.',
      intro: 'Peignons ensemble le drapeau français, bande par bande, en partant du mât. Ensuite, je te poserai des questions sur les symboles de la République.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Bleu, blanc, rouge, Marianne et La Marseillaise.`,
        dire: `${j} sur ${t} ! Le drapeau bleu, blanc, rouge, Marianne, le 14 juillet et La Marseillaise sont les symboles de la République.`,
      }),
    });
    let temps = 0;
    return (dt) => {
      temps += dt;
      bandes3d.forEach((b,i)=>{const p=b.geometry.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k)+.3*i+.15;p.setZ(k,.10*(x/.9)*Math.sin(temps*3-x*5));}p.needsUpdate=true;b.geometry.computeVertexNormals();});
    };
  },
};
