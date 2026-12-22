// jeux/grotte-peinte.js
// Jeu — La grotte peinte (histoire des arts, après la leçon 272 « L'art des cavernes : Lascaux »). La grotte est sombre : la lampe de Renardeau
// éclaire la paroi (le tableau) et fait apparaître des peintures préhistoriques — mains, points, traits, signes —
// dessinées en code. Après chaque découverte, une question sur l'art des premiers hommes.
import { scenePlanches, partiePlanches, ecrire, PLACE } from '../planches.js';

function paroi(g, l, h) {
  g.fillStyle = '#C79A6B';
  g.fillRect(0, 0, l, h);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = i % 2 ? 'rgba(120,80,40,0.18)' : 'rgba(255,230,190,0.18)';
    g.beginPath();
    g.ellipse((i * 137) % l, (i * 89) % h, 40 + (i % 4) * 15, 20 + (i % 3) * 10, i, 0, 7);
    g.fill();
  }
}
function main(g, x, y, s, couleur) {
  // main négative : la couleur soufflée autour de la main laisse sa forme claire
  g.fillStyle = couleur;
  g.beginPath(); g.arc(x, y, 95 * s, 0, 7); g.fill();
  g.fillStyle = '#E3C49C';
  g.beginPath(); g.ellipse(x, y + 20 * s, 34 * s, 40 * s, 0, 0, 7); g.fill();
  for (const [dx, dy, a] of [[-38, -10, -0.7], [-20, -50, -0.2], [0, -58, 0], [20, -52, 0.15], [38, -38, 0.35]]) {
    g.save(); g.translate(x + dx * s, y + dy * s); g.rotate(a);
    g.beginPath(); g.ellipse(0, 0, 9 * s, 30 * s, 0, 0, 7); g.fill();
    g.restore();
  }
}
const PEINTURES = [
  (g) => { main(g, 220, 200, 1.1, '#A3341E'); main(g, 430, 210, 0.9, '#2B1D14'); },
  (g) => { g.fillStyle = '#A3341E'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(150 + (i % 6) * 70, 130 + Math.floor(i / 6) * 70, 16, 0, 7); g.fill(); } },
  (g) => { g.strokeStyle = '#2B1D14'; g.lineWidth = 14; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(140 + i * 55, 110); g.lineTo(170 + i * 55, 300); g.stroke(); } },
  (g) => { g.strokeStyle = '#A3341E'; g.lineWidth = 12; g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(130 + i * 90, 140); g.lineTo(175 + i * 90, 260); g.lineTo(220 + i * 90, 140); } g.stroke(); g.fillStyle = '#2B1D14'; g.fillRect(150, 300, 340, 18); },
];
const QUESTIONS = [
  { q: 'Avec quoi peignaient-ils ?', choix: ['Du charbon et de la terre', 'Des feutres', 'De la peinture en tube'], ex: 'Ils peignaient avec du charbon de bois et des terres colorées, mélangés à de l\'eau.' },
  { q: 'Comment éclairaient-ils la grotte ?', choix: ['Une lampe à graisse', 'Une ampoule', 'Une lampe de poche'], ex: 'Ils s\'éclairaient avec des torches et des lampes en pierre où brûlait de la graisse.' },
  { q: 'Comment faire une main négative ?', choix: ['Souffler la couleur autour', 'Prendre une photo', 'Coller une feuille'], ex: 'On pose la main sur la paroi et on souffle la couleur autour : la forme de la main reste claire.' },
  { q: 'Quelle grotte peinte est célèbre en France ?', choix: ['Lascaux', 'Versailles', 'La tour Eiffel'], ex: 'La grotte de Lascaux, en Dordogne, est célèbre pour ses peintures.' },
  { q: 'Qu\'ont-ils peint le plus souvent ?', choix: ['Des animaux', 'Des voitures', 'Des maisons'], ex: 'Ils ont surtout peint des animaux : chevaux, bisons, cerfs, aurochs.' },
  { q: 'C\'était il y a combien de temps ?', choix: ['Il y a très longtemps', 'L\'année dernière', 'Il y a cent ans'], ex: 'Ces peintures ont environ vingt mille ans : c\'est la Préhistoire.' },
];

export default {
  id: 'grotte-peinte',
  async creer(api) {
    const { THREE, scene } = api;
    const decor = scenePlanches(api, { fond: '#1A120C', herbe: '#5A4636' });
    scene.fog = null;
    // la grotte : l'ambiance s'assombrit, la lampe de Renardeau éclaire la paroi
    const ombre = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ color: '#1A120C' }));
    ombre.position.set(0, 4, -3);
    scene.add(ombre);
    const voile = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.4), new THREE.MeshBasicMaterial({ color: '#0D0905', transparent: true, opacity: 0.92 }));
    voile.position.set(decor.cadre.position.x, decor.cadre.position.y, decor.cadre.position.z + 0.12);
    scene.add(voile);
    let lampe = null;
    try { lampe = await api.objet('lampe', { taille: 0.6, position: PLACE, tourne: -0.4 }); } catch { lampe = null; }
    const lueur = new THREE.PointLight('#FFB45A', 4, 5);
    lueur.position.set(PLACE[0], PLACE[1] + 0.9, PLACE[2] + 0.4);
    scene.add(lueur);
    const eclairer = async () => {
      voile.material.opacity = 0.92;
      await api.tween(voile.material, { opacity: 0 }, 1.0, 'entreeSortie');
    };
    const peintures = api.melanger(PEINTURES);
    const manches = api.melanger(QUESTIONS).map((q, i) => ({
      question: q.q, choix: q.choix, bon: 0, explication: q.ex,
      dessin(g, l, h) { paroi(g, l, h); peintures[i % peintures.length](g); },
      async avant() { lampe?.jouer('Coucou'); await eclairer(); },
      async apres(ok) { lampe?.reagir(ok); },
    }));
    partiePlanches(api, {
      id: 'grotte-peinte', decor, manches,
      consigne: 'Peinture',
      idee: 'Les premiers artistes ont peint dans les grottes il y a très longtemps, avec du charbon et de la terre.',
      intro: 'Chut… on entre dans une grotte. Ma lampe va éclairer la paroi : regarde les peintures des hommes de la Préhistoire, puis réponds à mes questions.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! L'art des grottes a environ vingt mille ans.`,
        dire: `${j} sur ${t} ! Les premiers artistes peignaient dans les grottes, avec du charbon et de la terre, il y a très longtemps.`,
      }),
    });
    let temps = 0;
    return (dt) => { temps += dt; lueur.intensity = 3.6 + Math.sin(temps * 9) * 0.3 + Math.sin(temps * 23) * 0.2; };
  },
};
