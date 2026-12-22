// jeux/chaud-froid.js
// Jeu — Chaud ou froid ? (arts plastiques, après la leçon 259). Une tache de couleur apparaît sur le tableau :
// l'enfant la range dans le panier des couleurs chaudes (rouge, orange, jaune) ou des couleurs froides (bleu, vert,
// violet). La boule de couleur saute ensuite dans le bon panier. Paniers et boules dessinés en code.
import { scenePlanches, partiePlanches, PLACE } from '../planches.js';

const COULEURS = [
  { nom: 'rouge', hex: '#D7362B', chaude: true },
  { nom: 'orange', hex: '#F08A24', chaude: true },
  { nom: 'jaune', hex: '#F4C531', chaude: true },
  { nom: 'rose vif', hex: '#E8457A', chaude: true },
  { nom: 'bleu', hex: '#2D6FD6', chaude: false },
  { nom: 'vert', hex: '#2EA35B', chaude: false },
  { nom: 'violet', hex: '#8A4FC8', chaude: false },
  { nom: 'turquoise', hex: '#1FB3B3', chaude: false },
];
function tache(g, l, h, hex) {
  g.fillStyle = '#FFF8EC';
  g.fillRect(0, 0, l, h);
  g.fillStyle = hex;
  g.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2, r = 130 + (i % 3) * 14 + (i % 5) * 6;
    const x = l / 2 + Math.cos(a) * r * 1.2, y = h / 2 + Math.sin(a) * r * 0.9;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.fill();
}

export default {
  id: 'chaud-froid',
  async creer(api) {
    const { THREE, scene } = api;
    const decor = scenePlanches(api);
    // deux paniers : chaud (orange) à gauche de la place, froid (bleu) à droite
    const panier = (x, couleur) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.36, 20, 1, true), new THREE.MeshLambertMaterial({ color: couleur, side: THREE.DoubleSide }));
      p.position.set(x, PLACE[1] + 0.18, PLACE[2]);
      scene.add(p);
      const fond = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), new THREE.MeshLambertMaterial({ color: couleur }));
      fond.rotation.x = -Math.PI / 2;
      fond.position.set(x, PLACE[1] + 0.01, PLACE[2]);
      scene.add(fond);
      return p;
    };
    const paniers = [panier(PLACE[0] - 0.35, '#E8731A'), panier(PLACE[0] + 0.55, '#2864B7')];
    const comptes = [0, 0];
    const lancer = async (c) => {
      const k = c.chaude ? 0 : 1;
      const boule = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshLambertMaterial({ color: c.hex }));
      boule.position.set(0, 3.4, 1.6);
      scene.add(boule);
      const cible = paniers[k].position;
      const dx = (comptes[k] % 3 - 1) * 0.1;
      comptes[k]++;
      void api.tween(boule.position, { x: cible.x + dx, z: cible.z }, 0.7, 'sortie');
      await api.tween(boule.position, { y: cible.y + 0.05 + Math.floor(comptes[k] / 3) * 0.08 }, 0.7, 'rebond');
    };
    const manches = api.melanger(COULEURS).map((c) => ({
      question: `Le ${c.nom} : couleur chaude ou froide ?`,
      dire: `Regarde cette tache. Le ${c.nom}, c'est une couleur chaude ou une couleur froide ?`,
      choix: ['Couleur chaude', 'Couleur froide'],
      bon: c.chaude ? 0 : 1,
      garderOrdre: true,
      explication: c.chaude ? `Le ${c.nom} fait penser au feu et au soleil : c'est une couleur chaude.` : `Le ${c.nom} fait penser à l'eau, à la glace ou à la nuit : c'est une couleur froide.`,
      dessin(g, l, h) { tache(g, l, h, c.hex); },
      async apres() { await lancer(c); },
    }));
    partiePlanches(api, {
      id: 'chaud-froid', decor, manches,
      consigne: 'Couleur',
      idee: 'Les couleurs chaudes font penser au feu et au soleil ; les couleurs froides, à l\'eau et à la glace.',
      intro: 'Chaud ou froid ? Le rouge, l\'orange et le jaune sont des couleurs chaudes. Le bleu, le vert et le violet sont des couleurs froides. Range chaque tache !',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Chaudes comme le feu, froides comme l'eau.`,
        dire: `${j} sur ${t} ! Les couleurs chaudes font penser au feu et au soleil, les couleurs froides à l'eau et à la glace.`,
      }),
    });
    return () => {};
  },
};
