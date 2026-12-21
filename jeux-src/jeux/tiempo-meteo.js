// jeux/tiempo-meteo.js
// Jeu — ¿Qué tiempo hace? (espagnol, après la leçon 189). Le ciel du tableau change (soleil, nuages, pluie, neige,
// vent) : l'enfant touche la phrase espagnole de la météo. Ciel, nuages, gouttes et flocons dessinés en code.
import { scenePlanches, partiePlanches, ecrire } from '../planches.js';

const METEOS = [
  { es: 'Hace sol', dit: 'assé sol', fr: 'il fait soleil', ciel: '#8FD3FF', type: 'sol' },
  { es: 'Está nublado', dit: 'esta noublado', fr: 'il y a des nuages', ciel: '#B8C4D0', type: 'nuages' },
  { es: 'Llueve', dit: 'youbé', fr: 'il pleut', ciel: '#7D8CA0', type: 'pluie' },
  { es: 'Nieva', dit: 'niéba', fr: 'il neige', ciel: '#DCE6F0', type: 'neige' },
  { es: 'Hace viento', dit: 'assé biennto', fr: 'il y a du vent', ciel: '#A9D8F0', type: 'vent' },
];

function nuage(g, x, y, s, couleur = '#FFFFFF') {
  g.fillStyle = couleur;
  for (const [dx, dy, r] of [[-50, 10, 40], [0, -10, 55], [55, 8, 42], [20, 25, 40], [-25, 28, 36]]) {
    g.beginPath();
    g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    g.fill();
  }
}
function dessinerCiel(g, l, h, m) {
  g.fillStyle = m.ciel;
  g.fillRect(0, 0, l, h);
  g.fillStyle = '#7CC65A';
  g.fillRect(0, h - 70, l, 70);
  if (m.type === 'sol') {
    g.fillStyle = '#F4C531';
    g.beginPath();
    g.arc(l / 2, h / 2 - 20, 80, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#F4C531';
    g.lineWidth = 14;
    g.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(l / 2 + Math.cos(a) * 105, h / 2 - 20 + Math.sin(a) * 105);
      g.lineTo(l / 2 + Math.cos(a) * 140, h / 2 - 20 + Math.sin(a) * 140);
      g.stroke();
    }
  } else if (m.type === 'nuages') {
    nuage(g, 200, 120, 1.1, '#F2F5F8');
    nuage(g, 430, 170, 1.3, '#E3E8EE');
    nuage(g, 300, 250, 0.9, '#FFFFFF');
  } else if (m.type === 'pluie') {
    nuage(g, 320, 110, 1.6, '#9AA6B4');
    g.strokeStyle = '#2D6FD6';
    g.lineWidth = 8;
    g.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const x = 120 + (i * 97) % 400, y = 200 + (i * 53) % 110;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 10, y + 30);
      g.stroke();
    }
  } else if (m.type === 'neige') {
    nuage(g, 320, 110, 1.6, '#C9D3DE');
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, h - 70, l, 70);
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 5;
    for (let i = 0; i < 16; i++) {
      const x = 110 + (i * 113) % 420, y = 200 + (i * 61) % 110;
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI;
        g.beginPath();
        g.moveTo(x - Math.cos(a) * 12, y - Math.sin(a) * 12);
        g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12);
        g.stroke();
      }
    }
  } else {
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 12;
    g.lineCap = 'round';
    for (const [y, a] of [[110, 260], [190, 330], [270, 220]]) {
      g.beginPath();
      g.moveTo(140, y);
      g.lineTo(140 + a, y);
      g.arc(140 + a, y - 30, 30, Math.PI / 2, -Math.PI, true);
      g.stroke();
    }
    // un arbre qui penche, en formes simples
    g.fillStyle = '#8A5A33';
    g.fillRect(500, h - 160, 18, 100);
    g.fillStyle = '#2E8B57';
    g.beginPath();
    g.ellipse(530, h - 180, 70, 45, -0.4, 0, Math.PI * 2);
    g.fill();
  }
}

export default {
  id: 'tiempo-meteo',
  async creer(api) {
    const { THREE, scene } = api;
    const decor = scenePlanches(api);
    scene.background = new THREE.Color('#BFE6FF');
    let parapluie = null;
    try { parapluie = await api.objet('parapluie', { taille: 0.9, position: [0.9, 2.0, 3.0], tourne: -0.3 }); } catch { parapluie = null; }
    const tirage = [...api.melanger(METEOS.slice(0, 4)), ...api.melanger(METEOS)].slice(0, 8);
    const manches = tirage.map((m) => {
      const autres = api.melanger(METEOS.filter((x) => x !== m)).slice(0, 2);
      const choix = api.melanger([m, ...autres]);
      return {
        question: '¿Qué tiempo hace? Quel temps fait-il ?',
        dire: 'Ké tiempo assé ? Regarde le ciel, et touche la bonne phrase.',
        choix: choix.map((x) => x.es),
        bon: choix.indexOf(m),
        explication: `${m.fr.charAt(0).toUpperCase() + m.fr.slice(1)} : en espagnol, on dit ${m.dit}.`,
        dessin(g, l, h) { dessinerCiel(g, l, h, m); ecrire(g, '?', l - 50, 50, 80, 70, '#23324A'); },
        async avant() {
          void api.tween(scene.background, { r: new THREE.Color(m.ciel).r, g: new THREE.Color(m.ciel).g, b: new THREE.Color(m.ciel).b }, 0.6, 'sortie');
          await api.attendre(0.3);
        },
        async apres(ok) { parapluie?.reagir(ok); },
      };
    });
    partiePlanches(api, {
      id: 'tiempo-meteo', decor, manches,
      consigne: 'Ciel',
      idee: '¿Qué tiempo hace? veut dire : quel temps fait-il ? Hace sol : il fait soleil.',
      intro: 'Ké tiempo assé ? Ça veut dire : quel temps fait-il ? Regarde le ciel du tableau, et touche la bonne phrase en espagnol.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Hace sol, llueve, nieva : tu dis la météo en espagnol.`,
        dire: `${j} sur ${t} ! Assé sol, youbé, niéba : tu sais dire le temps qu'il fait en espagnol !`,
      }),
    });
    return () => {};
  },
};
