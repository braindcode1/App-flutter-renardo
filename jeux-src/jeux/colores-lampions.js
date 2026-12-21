// jeux/colores-lampions.js
// Jeu — Los colores (espagnol, après la leçon 181). Un lampion s'allume dans une couleur : l'enfant touche le mot
// espagnol de cette couleur (rojo, azul, verde, amarillo, naranja, morado). Lampion officiel ; lumière et halo en code.
import { scenePlanches, partiePlanches, arrondi, ecrire, PLACE } from '../planches.js';

const COULEURS = [
  { es: 'rojo', dit: 'roho', fr: 'rouge', hex: '#D7362B' },
  { es: 'azul', dit: 'assoul', fr: 'bleu', hex: '#2D6FD6' },
  { es: 'verde', dit: 'berdé', fr: 'vert', hex: '#2EA35B' },
  { es: 'amarillo', dit: 'amariyo', fr: 'jaune', hex: '#F4C531' },
  { es: 'naranja', dit: 'naranha', fr: 'orange', hex: '#F08A24' },
  { es: 'morado', dit: 'morado', fr: 'violet', hex: '#8A4FC8' },
];

export default {
  id: 'colores-lampions',
  async creer(api) {
    const { THREE, scene } = api;
    const decor = scenePlanches(api, { fond: '#20304F', herbe: '#5E9E4A' });
    // le soir : le ciel est sombre pour que les lampions brillent
    const lune = new THREE.HemisphereLight('#6f7fb8', '#1c2a3a', 0.6);
    scene.add(lune);
    let lampion = null;
    try {
      await api.chargerObjets(['lampion'], 0.9);
      lampion = api.copie('lampion');
      lampion.position.set(...PLACE);
      scene.add(lampion);
    } catch { lampion = null; }
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 24), new THREE.MeshLambertMaterial({ color: '#8A5A33' }));
    socle.position.set(PLACE[0], PLACE[1] + 0.06, PLACE[2]);
    scene.add(socle);
    if (lampion) lampion.position.y = PLACE[1] + 0.12;
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }));
    halo.position.set(PLACE[0], PLACE[1] + 0.55, PLACE[2]);
    scene.add(halo);
    const lumiere = new THREE.PointLight('#ffffff', 0, 6);
    lumiere.position.set(PLACE[0], PLACE[1] + 0.8, PLACE[2] + 0.6);
    scene.add(lumiere);

    const allumer = async (hex) => {
      halo.material.color.set(hex);
      lumiere.color.set(hex);
      halo.scale.setScalar(0.4);
      void api.tween(halo.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      void api.tween(halo.material, { opacity: 0.55 }, 0.4, 'sortie');
      await api.tween(lumiere, { intensity: 6 }, 0.4, 'sortie');
    };
    const eteindre = async () => {
      void api.tween(halo.material, { opacity: 0 }, 0.3, 'sortie');
      await api.tween(lumiere, { intensity: 0 }, 0.3, 'sortie');
    };

    const tirage = [...api.melanger(COULEURS), ...api.melanger(COULEURS)].slice(0, 8);
    const manches = tirage.map((c) => {
      const autres = api.melanger(COULEURS.filter((x) => x !== c)).slice(0, 3);
      const choix = api.melanger([c, ...autres]);
      return {
        question: 'Comment dit-on cette couleur en espagnol ?',
        dire: 'Le lampion s\'allume. Comment dit-on cette couleur en espagnol ?',
        choix: choix.map((x) => x.es),
        bon: choix.indexOf(c),
        explication: `${c.fr.charAt(0).toUpperCase() + c.fr.slice(1)}, en espagnol, c'est ${c.dit}.`,
        dessin(g, l, h) {
          g.fillStyle = '#20304F';
          g.fillRect(0, 0, l, h);
          g.fillStyle = c.hex;
          g.beginPath();
          g.ellipse(l / 2, h / 2 - 10, 120, 140, 0, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = 'rgba(255,255,255,0.35)';
          g.beginPath();
          g.ellipse(l / 2 - 40, h / 2 - 60, 30, 46, -0.4, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = '#8A5A33';
          arrondi(g, l / 2 - 50, 30, 100, 26, 8);
          g.fill();
          arrondi(g, l / 2 - 50, h - 78, 100, 26, 8);
          g.fill();
          ecrire(g, '?', l / 2, h / 2 - 10, 200, 120, '#FFF8EC');
        },
        async avant() { await allumer(c.hex); },
        async apres() {
          await api.attendre(1.2);
          await eteindre();
        },
      };
    });

    partiePlanches(api, {
      id: 'colores-lampions', decor, manches,
      consigne: 'Lampion',
      idee: 'En espagnol : rojo = rouge, azul = bleu, verde = vert, amarillo = jaune.',
      intro: 'Les lampions vont s\'allumer ! Pour chaque couleur, touche son nom en espagnol. Rouge se dit roho, bleu se dit assoul.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Rojo, azul, verde, amarillo : tu parles les couleurs en espagnol.`,
        dire: `${j} sur ${t} ! Roho, assoul, berdé, amariyo : bravo, tu connais les couleurs en espagnol !`,
      }),
    });
    let temps = 0;
    return (dt) => {
      temps += dt;
      if (lampion) lampion.rotation.y = Math.sin(temps * 0.8) * 0.25;
    };
  },
};
