// Jeu — La cuisine de Renardeau (anglais, activités 85 et 93) : comprendre une consigne en anglais, c'est savoir quoi faire.
// Une étape de recette est jouée en anglais (« Add the milk. ») ; l'enfant touche le bon ingrédient ou ustensile parmi
// quatre panneaux. Il glisse dans le saladier. Erreur : Renardeau dit l'étape en français et la consigne est rejouée.
// Recette des pancakes (activité 85), puis celle du shortbread si l'activité 93 est faite ; « Bake for 20 minutes » :
// Renardeau fait cuire lui-même, la plaque de biscuits apparaît. Jamais de micro.
import { niveau } from '../langues.js';
import { outils, partie } from '../anglais.js';
import { decorCuisine } from '../decor-langues-studio.js';

const OBJETS = {
  'en-a-bowl': ['a bowl', 'le saladier'], 'en-flour': ['flour', 'la farine'], 'en-eggs': ['eggs', 'les œufs'],
  'en-milk': ['milk', 'le lait'], 'en-butter': ['butter', 'le beurre'], 'en-sugar': ['sugar', 'le sucre'],
  'en-a-spoon': ['a spoon', 'la cuillère'], 'en-apple': ['apple', 'la pomme'], 'en-banana': ['banana', 'la banane'],
};
const PANCAKES = [
  ['Take a bowl.', 'Prends un saladier.', ['en-a-bowl']],
  ['Put the flour in.', 'Mets la farine dedans.', ['en-flour']],
  ['Crack two eggs.', 'Casse deux œufs.', ['en-eggs']],
  ['Add the milk.', 'Ajoute le lait.', ['en-milk']],
  ['Mix them all.', 'Mélange tout, avec la cuillère !', ['en-a-spoon']],
];
const SHORTBREAD = [
  ['Take a bowl.', 'Prends un saladier.', ['en-a-bowl']],
  ['Mix the butter and the sugar.', 'Mélange le beurre et le sucre.', ['en-butter', 'en-sugar']],
  ['Add the flour.', 'Ajoute la farine.', ['en-flour']],
  ['Mix them all.', 'Mélange tout, avec la cuillère !', ['en-a-spoon']],
];
const PLACES = [[-1.3, 4.9], [1.3, 4.9], [-1.3, 3.2], [1.3, 3.2]];
const COULEURS = ['#2864B7', '#E8731A', '#7754BC', '#2E8B57'];
const et = (noms) => noms.map((n) => OBJETS[n][1]).join(' et ');

export default {
  id: 'cuisine-anglais',
  async creer(api) {
    const { THREE, scene, renard } = api;
    const k = await outils(api);
    await api.chargerObjets(['crepe'], 0.7);

    api.cadrer({ debout: [[0, 3.2, 8.5], [0, 3.0, 0]], couche: [[0, 3, 8.5], [0, 2.8, 0]] });

    // ---------- la cuisine : un mur, deux étagères, le plan de travail et le saladier
    const mur = k.boite(9, 7, 0.2, '#FFF1DC');
    mur.position.set(0, 3.5, -1.4);
    scene.add(mur);
    for (const y of [PLACES[0][1], PLACES[2][1]]) {
      for (const x of [-1.3, 1.3]) {
        const planche = k.boite(1.8, 0.1, 0.5, '#B07A3E');
        planche.position.set(x, y - 0.86, -1.05);
        scene.add(planche);
      }
    }
    const plan = k.boite(5.6, 0.8, 1.1, '#C99A5B');
    plan.position.set(0, 0.4, 0.9);
    const dessus = k.boite(5.8, 0.1, 1.2, '#F2E3C6');
    dessus.position.set(0, 0.85, 0.9);
    scene.add(plan, dessus);
    decorCuisine(api,mur,plan,dessus);
    const saladier = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#5DA9E9', side: THREE.DoubleSide }));
    saladier.position.set(1.0, 1.4, 1.0); // la demi-sphère du bas : un saladier ouvert vers le haut
    scene.add(saladier);
    const rebord=new THREE.Mesh(new THREE.TorusGeometry(.5,.026,8,36),k.mat('#cae5ec'));
    rebord.rotation.x=Math.PI/2;saladier.add(rebord);
    saladier.visible=false;
    const pate=new THREE.Mesh(new THREE.CircleGeometry(.33,32),new THREE.MeshLambertMaterial({color:'#E8C994',side:THREE.DoubleSide}));
    pate.rotation.x=-Math.PI/2;pate.position.set(1.0,1.0,1.0);pate.visible=false;scene.add(pate);
    let ajouts=0;
    const recetteBadge=k.etiquette(['Pancakes'],2.05,.43,{fond:'#F8E8CE'});
    recetteBadge.position.set(1.05,.31,1.60);scene.add(recetteBadge);
    renard.groupe.position.set(-0.1, 0, -0.3);
    renard.groupe.scale.setScalar(1.3);
    api.jouer('Wave_One_Hand');

    // ---------- quatre panneaux-images sur les étagères
    const panneaux = PLACES.map(([x, y], i) => {
      const g = k.tableau(1.4, COULEURS[i]);
      g.position.set(x, y, -0.95);
      scene.add(g);
      return { g, nom: null, libre: false };
    });

    const recettes = [PANCAKES];
    if (!Array.isArray(api.config.faites) || api.config.faites.includes(93)) recettes.push(SHORTBREAD);
    const etapes = recettes.flatMap((r, ri) => r.map(([en, fr, noms], i) => ({ en, fr, noms, recette: ri, derniere: i === r.length - 1 })));
    let etape = null, reste = [];

    // les résultats : une pile de crêpes (objet officiel) et une plaque de biscuits dessinée en code
    const pile = new THREE.Group();
    for (let i = 0; i < 4; i++) { const c = api.copie('crepe'); c.position.y = i * 0.07; c.rotation.y = i; pile.add(c); }
    pile.position.set(-1.5, 0.9, 1.1);
    pile.visible = false;
    const plaque = new THREE.Group();
    const tole = k.boite(1.3, 0.05, 0.8, '#9aa3ad');
    plaque.add(tole);
    for (let i = 0; i < 8; i++) {
      const biscuit = k.boite(0.24, 0.06, 0.32, '#E9C27A');
      biscuit.position.set(-0.45 + (i % 4) * 0.3, 0.05, i < 4 ? -0.18 : 0.18);
      plaque.add(biscuit);
    }
    plaque.position.set(-0.1, 0.93, 1.3);
    plaque.visible = false;
    scene.add(pile, plaque);

    const jeu = partie(api, {
      total: etapes.length,
      titre: 'Étape',
      idee: 'Écoute la recette en anglais et donne-moi le bon ingrédient à chaque étape !',
      fin: (j, t) => `${j} étape${j > 1 ? 's' : ''} sur ${t} comprise${j > 1 ? 's' : ''} du premier coup. Comprendre une consigne en anglais, c'est savoir quoi faire !`,
      async manche(m) {
        etape = etapes[m];
        reste = [...etape.noms];
        recetteBadge.userData.ecrire([etape.recette===0?'Pancakes':'Shortbread']);
        if(etape.noms[0]==='en-a-bowl'){saladier.visible=false;pate.visible=false;ajouts=0;}
        window.__cuisineRecette={restants:reste.length,recette:etape.recette,etape:m};
        const autres = api.melanger(Object.keys(OBJETS).filter((n) => !etape.noms.includes(n))).slice(0, 4 - etape.noms.length);
        const quatre = api.melanger([...etape.noms, ...autres]);
        // les panneaux se retournent : la nouvelle image arrive de profil
        await Promise.all(panneaux.map(async (p, i) => {
          await api.tween(p.g.rotation, { y: Math.PI / 2 }, 0.2, 'entreeSortie');
          p.nom = quatre[i];
          p.libre = true;
          p.g.userData.cadre.material.color.set(COULEURS[i]);
          api.touchable(p.g, () => jeu.toucher(i));
          p.g.userData.montrer(p.nom, OBJETS[p.nom][0]);
          p.g.scale.setScalar(1);
          p.g.rotation.y = -Math.PI / 2;
          await api.tween(p.g.rotation, { y: 0 }, 0.25, 'sortie');
        }));
        // CP et CE1 : la traduction ; CM1 et plus : on écoute sans lire
        const niv = niveau(api);
        return { consigne: niv >= 4 ? 'Écoute la recette : que faut-il ?' : niv && niv < 3 ? `${etape.en} ${etape.fr}` : etape.en, ecoute: () => k.ecouter(etape.en) };
      },
      verifier(i) {
        const nom = panneaux[i].nom;
        if (reste.includes(nom)) {
          reste = reste.filter((n) => n !== nom);
          window.__cuisineRecette.restants=reste.length;
          return { juste: true, fini: reste.length === 0 };
        }
        return { juste: false, explication: `${etape.en.replace(/\.$/, '')} : ${etape.fr[0].toLowerCase()}${etape.fr.slice(1)} Ça, c'est ${OBJETS[nom][1]} ; il faut ${et(reste)}.` };
      },
      async bien(i) {
        // une copie de l'image glisse dans le saladier ; Renardeau mélange
        const p = panneaux[i];
        p.libre = false;
        p.g.userData.cadre.material.color.set('#2E8B57');
        api.intouchable(p.g);
        const copie = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), p.g.userData.vue.material);
        copie.position.copy(p.g.position).add(new THREE.Vector3(0, 0, 0.1));
        scene.add(copie);
        api.tween(p.g.scale, { x: 0.8, y: 0.8, z: 0.8 }, 0.3);
        api.tween(copie.scale, { x: 0.25, y: 0.25, z: 0.25 }, 0.7);
        await api.tween(copie.position, { x: saladier.position.x, y: saladier.position.y + 0.3, z: saladier.position.z }, 0.7, 'entreeSortie');
        scene.remove(copie);
        if(p.nom==='en-a-bowl'){
          saladier.visible=true;saladier.scale.setScalar(.05);
          await api.tween(saladier.scale,{x:1,y:1,z:1},.4,'rebond');
        }else if(p.nom!=='en-a-spoon'){
          ajouts++;pate.visible=true;pate.position.y=Math.min(1.34,1.0+.085*ajouts);
          pate.scale.setScalar(.80+.06*Math.min(ajouts,4));
        }
        if(reste.length)api.hud.question(`${etape.en} (${etape.noms.length-reste.length}/${etape.noms.length})`);
        api.etinceler(saladier.position.clone().add(new THREE.Vector3(0, 0.4, 0)));
        api.tween(saladier.rotation, { z: 0.15 }, 0.15).then(() => api.tween(saladier.rotation, { z: 0 }, 0.3, 'elastique'));
      },
      async mal(i) {
        const p = panneaux[i];
        await api.tween(p.g.position, { x: p.g.position.x + 0.12 }, 0.08);
        await api.tween(p.g.position, { x: PLACES[i][0] }, 0.4, 'elastique');
      },
      async reussie() {
        if (!etape.derniere) return;
        api.jouer('Bubble_Dance', { boucle: false, puis: 'Idle_11' });
        if (etape.recette === 0) {
          // la pile de crêpes apparaît
          pile.visible = true;
          pile.scale.setScalar(0.01);
          await api.tween(pile.scale, { x: 1, y: 1, z: 1 }, 0.6, 'rebond');
          api.etinceler(pile.position.clone().add(new THREE.Vector3(0, 0.5, 0)));
        } else {
          // « Bake for 20 minutes » : Renardeau fait cuire, la plaque de biscuits apparaît
          k.ecouter('Bake for 20 minutes.');
          api.hud.question('Bake for 20 minutes.');
          await api.attendre(1.6);
          plaque.visible = true;
          plaque.scale.setScalar(0.01);
          await api.tween(plaque.scale, { x: 1, y: 1, z: 1 }, 0.6, 'rebond');
          api.etinceler(plaque.position.clone().add(new THREE.Vector3(0, 0.5, 0)));
        }
        await api.attendre(1.2);
      },
      points: () => panneaux.map((p) => (p.libre ? k.centre(p.g) : null)),
      bonne: () => panneaux.findIndex((p) => p.libre && reste.includes(p.nom)),
    });

    let t = 0;
    return (dt) => {
      t += dt;
      pile.rotation.y = Math.sin(t) * 0.1;
    };
  },
};
