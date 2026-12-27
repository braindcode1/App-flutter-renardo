// Jeu — Le train des phrases (anglais, activité 92) : en anglais, les mots ne sont pas toujours dans le même ordre
// qu'en français ; on construit la phrase dans le bon ordre. La phrase française s'affiche (Renardeau la lit) ; les
// wagons portent des morceaux de la phrase anglaise, mélangés sur la voie de garage. L'enfant les touche dans l'ordre :
// chacun s'accroche derrière la locomotive. Phrase complète : le train part et la phrase anglaise est jouée.
// Un wagon mal placé revient doucement sur la voie de garage, avec un indice. 6 phrases. Jamais de micro.
import { niveau } from '../langues.js';
import { outils, partie, prefererFaites } from '../anglais.js';
import { decorGare } from '../decor-langues-studio.js';

// activités 81, 82, 87, 91, 92, 95, 96, 97, 99
const PHRASES = [
  ["My name's Charlie.", ['My', "name's", 'Charlie'], "Je m'appelle Charlie.", 82, "En anglais, on dit « mon nom est Charlie » : my name's Charlie."],
  ['I live in Lyon.', ['I', 'live', 'in Lyon'], "J'habite à Lyon.", 82, "On commence par qui : I, puis ce qu'on fait : live, puis où : in Lyon."],
  ['I like apples.', ['I', 'like', 'apples'], "J'aime les pommes.", 81, "D'abord qui aime : I, puis like, puis ce qu'on aime : apples."],
  ["I'm seven years old.", ["I'm", 'seven', 'years old'], "J'ai sept ans.", 82, "En anglais, on dit « je suis sept ans » : I'm seven years old."],
  ['I go to school.', ['I', 'go', 'to school'], "Je vais à l'école.", 87, "D'abord qui : I, puis l'action : go, puis où : to school."],
  ["I wake up at 7 o'clock.", ['I', 'wake up', "at 7 o'clock"], 'Je me réveille à 7 heures.', 92, "Dans notre phrase modèle : I, puis wake up, puis l'heure à la fin."],
  ["He wakes up at 8 o'clock.", ['He', 'wakes up', "at 8 o'clock"], 'Il se réveille à 8 heures.', 92, "Dans notre phrase modèle, He vient en premier, puis wakes up et l'heure."],
  ['She goes to school.', ['She', 'goes', 'to school'], "Elle va à l'école.", 92, "She, c'est elle : elle vient en premier, puis goes, puis to school."],
  ['I play basketball.', ['I', 'play', 'basketball'], 'Je joue au basket.', 92, "D'abord qui : I, puis l'action : play, puis le jeu : basketball."],
  ['A dog is bigger than a cat.', ['A dog', 'is bigger', 'than', 'a cat'], "Un chien est plus grand qu'un chat.", 95, "Comme en français : un chien, est plus grand, que, un chat."],
  ['I love swimming.', ['I', 'love', 'swimming'], "J'adore nager.", 97, "D'abord qui : I, puis love, puis ce qu'on adore : swimming."],
  ["It's next to the park.", ["It's", 'next to', 'the park'], "C'est à côté du parc.", 96, "Comme en français : c'est, à côté de, le parc."],
  ["You can't push your friends.", ['You', "can't push", 'your friends'], 'Tu ne peux pas pousser tes camarades.', 91, "D'abord qui : you, puis can't push, puis qui on ne pousse pas : your friends."],
  ['Can you help me?', ['Can', 'you', 'help me?'], "Peux-tu m'aider ?", 99, 'Pour poser une question en anglais, can vient en premier, avant you.'],
].map(([en, morceaux, fr, act, indice]) => ({ en, morceaux, fr, act, indice }));
const MANCHES = 6, XT = -1.25, XG = 1.2, LOCO = -4.1;
const PLACES = [-2.3, -0.6, 1.1, 2.8]; // rangs des wagons, le long des voies
const TEINTES = ['#C0392B', '#2864B7', '#2E8B57', '#7754BC'];

export default {
  id: 'wagons-anglais',
  async creer(api) {
    const { THREE, scene, renard } = api;
    const k = await outils(api);
    decorGare(api,k);
    api.cadrer({ debout: [[0, 8.4, 7.4], [0, 0, -0.2]], couche: [[0, 8, 9.5], [0, 0, -0.8]] });

    // ---------- deux voies : la voie principale (à gauche) et la voie de garage (à droite), et un quai
    for (const x of [XT, XG]) {
      for (const dx of [-0.42, 0.42]) {
        const rail = k.boite(0.07, 0.07, 30, '#6d6f75');
        rail.position.set(x + dx, 0.06, -6);
        scene.add(rail);
      }
      for (let i = 0; i < 26; i++) {
        const traverse = k.boite(1.2, 0.05, 0.16, '#8a5a33');
        traverse.position.set(x, 0.03, 3 - i * 0.6);
        scene.add(traverse);
      }
    }
    const quai = k.boite(0.5, 0.25, 30, '#c9b38a');
    quai.position.set((XT + XG) / 2 + 0.05, 0.12, -6);
    scene.add(quai);

    // ---------- la locomotive, dessinée en code, avec Renardeau au poste de conduite
    const train = new THREE.Group();
    const loco = new THREE.Group();
    const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.3, 16), k.mat('#C0392B'));
    corps.rotation.x = Math.PI / 2;
    corps.position.set(0, 0.75, -0.35);
    const chassis = k.boite(1.1, 0.3, 1.9, '#23324A');
    chassis.position.y = 0.3;
    const cabine = k.boite(1.1, 0.25, 0.7, '#C0392B');
    cabine.position.set(0, 0.55, 0.55);
    const cheminee = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.5, 10), k.mat('#23324A'));
    cheminee.position.set(0, 1.35, -0.75);
    loco.add(corps, chassis, cabine, cheminee);
    const roues=(g,positions,rayon=.23)=>{
      for(const x of [-.54,.54])for(const z of positions){
        const roue=new THREE.Mesh(new THREE.CylinderGeometry(rayon,rayon,.13,20),k.mat('#344351'));
        roue.rotation.z=Math.PI/2;roue.position.set(x,rayon,z);g.add(roue);
        const moyeu=new THREE.Mesh(new THREE.CylinderGeometry(rayon*.42,rayon*.42,.16,12),k.mat('#b3b0a7'));
        moyeu.rotation.z=Math.PI/2;moyeu.position.copy(roue.position);g.add(moyeu);
      }
    };
    roues(loco,[-.62,.02,.65],.25);
    for(const z of [-.60,.05]){const bague=new THREE.Mesh(new THREE.TorusGeometry(.455,.036,7,32),k.mat('#d6ae5e'));bague.position.set(0,.75,z);loco.add(bague);}
    const tampon=k.boite(.66,.16,.12,'#23324A');tampon.position.set(0,.28,-1.03);loco.add(tampon);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.position.set(0, 0.45, 0.55);
    renard.groupe.rotation.y = 0;
    loco.add(renard.groupe);
    loco.position.set(XT, 0, LOCO);
    train.add(loco);
    scene.add(train);
    const avancement=k.etiquette(['0 / 3 mots'],1.6,.65,{fond:'#FFF8EC'});
    avancement.rotation.x=-1;avancement.position.set(XT,1.95,LOCO-.95);train.add(avancement);
    api.jouer('Wave_One_Hand');
    // un petit train jouet, compagnon de Renardeau, attend au bout du quai (on peut le toucher)
    const ami = await api.objet('train', { taille: 0.85, position: [0.05, 0.25, 4.1], tourne: 0, toucher: true });

    // ---------- les wagons : une caisse de couleur et, dessus, un grand panneau avec le morceau de phrase anglaise
    let wagons = [], phrase = null, pose = 0;
    const fabriquer = (texte, i, rang, teinte) => {
      const g = new THREE.Group();
      const caisse = k.boite(1.15, 0.6, 1.2, TEINTES[teinte % 4]);
      caisse.position.y = 0.45;
      const panneau = k.etiquette(texte, 2.2, 0.95, { fond: '#FFF8EC' });
      panneau.rotation.x = -1.0;
      panneau.position.set(0, 1.05, 0);
      const chassis=k.boite(1.25,.16,1.26,'#334452');chassis.position.y=.19;g.add(chassis);
      roues(g,[-.42,.42],.18);
      const attache=k.boite(.25,.11,.21,'#455462');attache.position.set(0,.24,-.69);g.add(attache);
      g.add(caisse, panneau);
      g.position.set(XG, 0, PLACES[rang]);
      scene.add(g);
      // deux zones à toucher (la caisse et son panneau) : celles des wagons voisins ne se chevauchent pas
      for (const o of [caisse, panneau]) api.touchable(o, () => jeu.toucher(i));
      return { g, caisse, panneau, texte, rang, garage: true };
    };

    // CP et CE1 : les phrases les plus courtes, avec le modèle à écouter ; CM2 et 6e : les plus longues
    const niv = niveau(api), parTaille = [...PHRASES].sort((a, b) => a.en.length - b.en.length);
    const cibles = prefererFaites(api, niv && niv < 3 ? parTaille.slice(0, 8) : niv >= 5 ? parTaille.slice(-8) : PHRASES, MANCHES);
    const jeu = partie(api, {
      total: MANCHES,
      titre: 'Phrase',
      idee: 'Lis la phrase en français. Assemble notre phrase modèle anglaise du début à la fin !',
      fin: (j, t) => `${j} phrase${j > 1 ? 's' : ''} sur ${t} construite${j > 1 ? 's' : ''} du premier coup. En anglais, l'ordre des mots compte !`,
      async manche(m) {
        phrase = cibles[m];
        pose = 0;
        avancement.userData.ecrire([`0 / ${phrase.morceaux.length} mots`]);
        // les wagons de la phrase, mélangés (jamais déjà dans le bon ordre)
        let ordre = api.melanger(phrase.morceaux.map((_, i) => i));
        if (ordre.every((v, i) => v === i)) ordre = [...ordre.slice(1), ordre[0]];
        wagons = phrase.morceaux.map((texte, i) => fabriquer(texte, i, ordre[i], i + m));
        // le train revient en gare
        train.position.z = 9;
        await api.tween(train.position, { z: 0 }, 1.4, 'sortie');
        return { consigne: phrase.fr, ecoute: () => (niv && niv < 3 ? k.ecouter(phrase.en) : api.dire(phrase.fr)) };
      },
      verifier: (i) => (wagons[i].texte === phrase.morceaux[pose]
        ? { juste: true, fini: pose + 1 === phrase.morceaux.length }
        : { juste: false, explication: `Le wagon « ${wagons[i].texte} » ne vient pas ici. ${phrase.indice}` }),
      async bien(i) {
        const w = wagons[i];
        w.garage = false;
        api.intouchable(w.caisse);
        api.intouchable(w.panneau);
        api.etinceler(w.g.position.clone().add(new THREE.Vector3(0, 1, 0)));
        await api.tween(w.g.position, { x: XT, z: PLACES[pose] }, 0.6, 'entreeSortie');
        train.attach(w.g);
        pose++;
        avancement.userData.ecrire([`${pose} / ${phrase.morceaux.length} mots`]);
      },
      async mal(i) {
        // le wagon s'avance, puis revient doucement sur la voie de garage
        const w = wagons[i];
        ami?.reagir(false);
        await api.tween(w.g.position, { x: XT, z: PLACES[pose] }, 0.6, 'entreeSortie');
        await api.attendre(0.4);
        await api.tween(w.g.position, { x: XG, z: PLACES[w.rang] }, 0.9, 'entreeSortie');
      },
      async reussie() {
        // le train part en sifflant : on entend la phrase anglaise complète
        k.ecouter(phrase.en);
        api.hud.question(phrase.en);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.etinceler(new THREE.Vector3(XT, 2.2, LOCO - 0.6), '#FFFFFF');
        await api.attendre(0.8);
        await api.tween(train.position, { z: -14 }, 2.2, 'entreeSortie');
        for (const w of wagons) { train.remove(w.g); scene.remove(w.g); }
        wagons = [];
      },
      points: () => wagons.map((w) => (w.garage ? k.centre(w.panneau) : null)),
      bonne: () => wagons.findIndex((w) => w.garage && w.texte === phrase.morceaux[pose]),
    });

    let t = 0;
    return (dt) => {
      t += dt;
      // la cheminée fume un peu : elle se dandine
      cheminee.scale.y = 1 + Math.sin(t * 6) * 0.05;
    };
  },
};
