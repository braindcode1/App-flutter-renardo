import { niveau, nbChoix } from '../langues.js';
import { matiere, solPrairie, eclairage, pastille } from './decor-studio-store.js';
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
    const decor = scenePlanches(api,{fond:'#263A61',herbe:'#608B63'});
    solPrairie(api,'#607B5F');eclairage(api,{ciel:'#718AC8',sol:'#546A63',soleil:'#F0D8B3',amb:.65,key:1.04});
    decor.cadre.children[0].material=matiere(THREE,'#785335','bois',[5,3],.8);
    const colline=scene.children.find(o=>o.isMesh&&o.geometry?.parameters?.radiusTop===3&&o.geometry?.parameters?.height===2);
    if(colline){const terre=matiere(THREE,'#A27755','pierre',[8,3],.94);colline.material=[terre,matiere(THREE,'#62825E','herbe',[5,5],.96),terre];}
    // Place de fête au crépuscule : petits points lumineux, lune, dais du lampion.
    const luneDisque=new THREE.Mesh(new THREE.SphereGeometry(.42,20,12),new THREE.MeshBasicMaterial({color:'#E8E3CD'}));luneDisque.position.set(-5.1,7.8,-14);scene.add(luneDisque);
    const pts=[];for(let i=0;i<38;i++)pts.push(-12+(i*7.37)%24,3.8+(i*2.37)%8,-22);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));scene.add(new THREE.Points(geo,new THREE.PointsMaterial({color:'#E7DAB2',size:.058,transparent:true,opacity:.85})));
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
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 24), matiere(THREE,'#8A5A33','bois',[3,1],.76));
    socle.position.set(PLACE[0], PLACE[1] + 0.06, PLACE[2]);
    scene.add(socle);
    if (lampion) lampion.position.y = PLACE[1] + 0.12;
    const ourlet=new THREE.Mesh(new THREE.TorusGeometry(.48,.025,8,24),new THREE.MeshStandardMaterial({color:'#D2AE6B',metalness:.6,roughness:.48}));ourlet.rotation.x=Math.PI/2;ourlet.position.set(PLACE[0],PLACE[1]+.125,PLACE[2]);scene.add(ourlet);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), new THREE.MeshBasicMaterial({ color:'#ffffff',transparent:true,opacity:0,depthWrite:false }));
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
      void api.tween(halo.material, { opacity: 0.28 }, 0.4, 'sortie');
      await api.tween(lumiere, { intensity: 6 }, 0.4, 'sortie');
    };
    const eteindre = async () => {
      void api.tween(halo.material, { opacity: 0 }, 0.3, 'sortie');
      await api.tween(lumiere, { intensity: 0 }, 0.3, 'sortie');
    };

    const tirage = [...api.melanger(COULEURS), ...api.melanger(COULEURS)].slice(0, 8);
    // CP et CE1 : on entend le mot avant de le chercher ; CM2 et 6e : on mélange deux couleurs dites en espagnol
    const niv = niveau(api), MELANGES = { naranja: ['rojo', 'amarillo'], verde: ['azul', 'amarillo'], morado: ['rojo', 'azul'] };
    const manches = tirage.map((c, i) => {
      const melange = (niv === 6 || (niv === 5 && i % 2 === 0)) && MELANGES[c.es];
      const autres = api.melanger(COULEURS.filter((x) => x !== c && !(melange && melange.includes(x.es)))).slice(0, nbChoix(niv, 4) - 1);
      const choix = api.melanger([c, ...autres]);
      return {
        question: melange ? `${melange[0]} + ${melange[1]} = ?` : niv === 1 || niv === 2 ? `Écoute « ${c.es} » : c'est ${c.fr}. Touche ce mot\u00a0!` : niv >= 4 ? '¿Qué color es?' : 'Couleur : '+c.fr+'. Comment dit-on en espagnol ?',
        son: niv === 1 || niv === 2 ? c.es : null, sonApres: c.es,
        dire: 'Le lampion est '+c.fr+'. Comment dit-on cette couleur en espagnol ?',
        choix: choix.map((x) => x.es),
        bon: choix.indexOf(c),
        explication: `${c.fr.charAt(0).toUpperCase() + c.fr.slice(1)}, en espagnol, c'est ${c.dit}.`,
        dessin(g, l, h) {
          if (melange) {
            g.fillStyle = '#20304F'; g.fillRect(0, 0, l, h);
            melange.forEach((es, k) => { g.fillStyle = COULEURS.find((x) => x.es === es).hex; g.beginPath(); g.arc(l * (k ? 0.68 : 0.32), h / 2, 74, 0, Math.PI * 2); g.fill(); });
            ecrire(g, '+', l / 2, h / 2, 80, 90, '#FFF8EC');
            return;
          }
          g.fillStyle = '#20304F';
          g.fillRect(0, 0, l, h);
          const lumiere=g.createRadialGradient(l/2-36,h/2-60,5,l/2,h/2-15,150);lumiere.addColorStop(0,'#FFF8EC');lumiere.addColorStop(.24,c.hex);lumiere.addColorStop(1,c.hex);g.fillStyle=lumiere;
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
          // Un libellé français évite de pénaliser les enfants daltoniens : l'objectif est le vocabulaire.
          if (niv < 4) {g.fillStyle='#FFF8EC';arrondi(g,l/2-105,h-54,210,42,12);g.fill();ecrire(g,c.fr,l/2,h-32,190,42,'#23324A');}
        },
        async avant() { if (!melange) await allumer(c.hex); },
        async apres(ok) {
          if (melange) await allumer(c.hex);
          api.hud.question(c.fr+' = '+c.es);
          await api.attendre(ok?1.2:1.8);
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
