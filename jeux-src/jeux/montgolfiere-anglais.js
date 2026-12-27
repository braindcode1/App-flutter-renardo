// Jeu — La montgolfière des phrases (anglais, activité 83) : traduire une petite phrase entière, pas seulement un mot.
// Une phrase anglaise est jouée (avec une image quand il y en a une) ; trois ballons montent, chacun avec une traduction
// française. Le bon ballon s'accroche à la montgolfière, qui monte d'un cran. Un mauvais ballon s'envole sans éclater,
// Renardeau lit la bonne traduction et la phrase est rejouée. 8 phrases pour atteindre les nuages. Jamais de micro.
import { niveau } from '../langues.js';
import { outils, partie, prefererFaites, couper } from '../anglais.js';
import { decorMontgolfiere } from '../decor-langues-studio.js';

// activités 78, 81, 82, 83 ; groupe : des phrases qui se traduisent pareil ne sont jamais proposées ensemble
const PHRASES = [
  ['Hello!', 'Bonjour !', 78, null, 'bonjour'], ['Goodbye!', 'Au revoir !', 78], ['Thank you!', 'Merci !', 78],
  ['See you soon!', 'À bientôt !', 78], ['How are you today?', "Comment vas-tu aujourd'hui ?", 78],
  ["I'm happy.", 'Je suis content.', 78, 'en-im-happy'], ["I'm sad.", 'Je suis triste.', 78, 'en-im-sad'],
  ["I'm tired.", 'Je suis fatigué.', 78, 'en-im-tired'], ['Good morning!', 'Bonjour ! (le matin)', 83, null, 'bonjour'],
  ['Good afternoon!', "Bonjour ! (l'après-midi)", 83, null, 'bonjour'], ['Today is Monday.', "Aujourd'hui, c'est lundi.", 83],
  ["How's the weather?", 'Quel temps fait-il ?', 83], ["It's sunny.", 'Il y a du soleil.', 83, 'en-its-sunny'],
  ["It's rainy.", 'Il pleut.', 83, 'en-its-rainy'], ["It's windy.", 'Il y a du vent.', 83, 'en-its-windy'],
  ["It's snowy.", 'Il neige.', 83, 'en-its-snowy'], ['I like apples.', "J'aime les pommes.", 81, 'en-apple'],
  ["I don't like bananas.", "Je n'aime pas les bananes.", 81, 'en-banana'], ["What's your name?", "Comment t'appelles-tu ?", 82],
  ["I'm seven years old.", "J'ai sept ans.", 82],
].map(([en, fr, act, image = null, groupe = en]) => ({ en, fr, act, image, groupe }));
const MANCHES = 8, CRAN = 1.15;
const XS = [-1.85, 0, 1.85];
const sansPoint = (t) => t.replace(/\.$/, '');
const TEINTES = ['#C0392B', '#2864B7', '#2E8B57', '#7754BC', '#E8731A'];

export default {
  id: 'montgolfiere-anglais',
  async creer(api) {
    const { THREE, scene, renard } = api;
    const k = await outils(api);
    decorMontgolfiere(api);
    const DEPART = 1.3; // la montgolfière flotte déjà un peu : les ballons de réponse restent au-dessus de l'herbe
    const vue = { y: DEPART };
    const cadrer = () => api.cadrer({ debout: [[0, vue.y + 2.6, 11], [0, vue.y + 2.6, 0]], couche: [[0, vue.y + 2.4, 9], [0, vue.y + 2.4, 0]] });
    cadrer();

    // ---------- la montgolfière, dessinée en code : nacelle en osier, cordes, enveloppe à côtes orange et or
    const ballon = new THREE.Group();
    const nacelle = k.boite(1.3, 0.75, 1.1, '#B07A3E');
    nacelle.position.y = 0.375;
    const bord = k.boite(1.4, 0.12, 1.2, '#8A5A33');
    bord.position.y = 0.78;
    ballon.add(nacelle, bord);
    // Finitions de nacelle: osier stylisé, cercles de maintien et brûleur protégé.
    for(let i=0;i<8;i++){const latte=k.boite(.055,.68,.035,'#c49b62');latte.position.set(-.56+i*.16,.39,.566);ballon.add(latte);}
    for(const y of [.23,.48]){const traverse=k.boite(1.25,.04,.045,'#8a5a33');traverse.position.set(0,y,.585);ballon.add(traverse);}
    const bruleur=k.boite(.39,.20,.37,'#4e5861');bruleur.position.set(0,1.96,0);ballon.add(bruleur);
    const altitude=k.etiquette(['0 / 8'],.72,.31,{fond:'#FFF8EC'});altitude.position.set(0,.41,.62);ballon.add(altitude);
    for (const [x, z] of [[-0.6, 0.5], [0.6, 0.5], [-0.6, -0.5], [0.6, -0.5]]) {
      const corde = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 4), k.mat('#5b4630'));
      corde.position.set(x * 1.1, 1.6, z);
      corde.rotation.z = -x * 0.25;
      ballon.add(corde);
    }
    for (let i = 0; i < 8; i++) {
      const cote = new THREE.Mesh(new THREE.SphereGeometry(1.45, 6, 16, (i * Math.PI) / 4, Math.PI / 4), k.mat(i % 2 ? '#F2B33D' : '#E8731A'));
      cote.scale.y = 1.15;
      cote.position.y = 3.75;
      ballon.add(cote);
    }
    for(const y of [2.98,4.48]){
      const r=1.45*Math.sqrt(1-((y-3.75)/(1.45*1.15))**2);
      const ceinture=new THREE.Mesh(new THREE.TorusGeometry(r,.018,6,56),k.mat('#cb9440'));
      ceinture.rotation.x=Math.PI/2;ceinture.position.y=y;ballon.add(ceinture);
    }
    ballon.position.set(-0.95, DEPART + 1.4, -1.5);
    scene.add(ballon);
    // Renardeau dans la nacelle : on voit sa tête et ses épaules
    renard.groupe.scale.setScalar(0.72);
    renard.groupe.position.set(0, 0.43, 0.03);
    renard.groupe.rotation.y = 0.25;
    ballon.add(renard.groupe);
    api.jouer('Wave_One_Hand');

    // l'image de la phrase (météo, émotions…), à droite de la montgolfière
    const tableau = k.tableau(1.45, '#2864B7');
    tableau.position.set(1.65, 4.55, -1.5);
    tableau.visible = false;
    scene.add(tableau);

    // des nuages tout en haut : on les atteint à la fin
    const nuage = k.mat('#FFFFFF');
    for (let i = 0; i < 7; i++) {
      const n = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.7 + (j % 2) * 0.3, 12, 10), nuage);
        s.position.set(j * 0.75 - 1.1, (j % 2) * 0.25, 0);
        n.add(s);
      }
      n.position.set(-5 + i * 1.7, DEPART + MANCHES * CRAN + 5.6 + (i % 3) * 0.8, -4 - (i % 2) * 2);
      scene.add(n);
    }

    // ---------- trois ballons de réponse par manche, avec la traduction écrite en grand
    let ballons = [], cible = null;
    const fabriquer = (p, i) => {
      const g = new THREE.Group();
      const boule = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 14), k.mat(TEINTES[(i + api.hasard(5)) % 5]));
      boule.scale.y = 1.15;
      boule.position.y = 1.55;
      const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 4), k.mat('#ffffff'));
      fil.position.y = 0.75;
      const texte = k.etiquette(couper(p.fr, 15), 1.72, 1.08, { fond: '#FFF8EC' });
      texte.position.y = 0.2;
      g.add(boule, fil, texte);
      g.position.set(XS[i], vue.y - 4, 1);
      scene.add(g);
      api.touchable(g, () => jeu.toucher(i));
      return { g, texte, p, libre: true };
    };

    // CP : deux ballons et des phrases courtes ; CM1 et plus : on écoute sans lire ; CM2 et 6e : phrases longues, sans image
    const niv = niveau(api), mots = (p) => p.en.split(' ').length;
    const cibles = prefererFaites(api, niv === 1 ? PHRASES.filter((p) => mots(p) <= 2) : niv === 6 ? PHRASES.filter((p) => mots(p) >= 3) : PHRASES, MANCHES);
    let attaches = 0;

    const jeu = partie(api, {
      total: MANCHES,
      titre: 'Phrase',
      idee: "Écoute la phrase anglaise et attrape le ballon qui dit la même chose en français !",
      fin: (j, t) => `${j} phrase${j > 1 ? 's' : ''} sur ${t} traduite${j > 1 ? 's' : ''} du premier coup. Le sens vient de la phrase entière, pas d'un seul mot !`,
      async manche(m) {
        for (const b of ballons) if (b.libre) { api.intouchable(b.g); scene.remove(b.g); }
        cible = cibles[m];
        // Les deux leurres aussi doivent être de groupes et de traductions distincts.
        const autres=[];
        for(const p of api.melanger(PHRASES.filter(p=>p.groupe!==cible.groupe&&p.fr!==cible.fr))){
          if(!autres.some(q=>q.groupe===p.groupe||q.fr===p.fr)) autres.push(p);
          if(autres.length===(niv===1?1:2))break;
        }
        ballons = api.melanger([cible, ...autres]).map(fabriquer);
        if (cible.image) tableau.userData.montrer(cible.image, cible.en);
        tableau.visible = !!cible.image && niv < 5;
        // les ballons montent lentement, puis attendent l'enfant (pas de chronomètre)
        await Promise.all(ballons.map((b, i) => api.tween(b.g.position, { y: vue.y - 0.85 + (i % 2) * 0.25 }, 2.2 + i * 0.2, 'sortie')));
        return { consigne: niv >= 4 ? 'Écoute bien la phrase anglaise !' : `Écoute : ${cible.en}`, ecoute: () => k.ecouter(cible.en) };
      },
      verifier: (i) => (ballons[i].p === cible
        ? { juste: true, fini: true }
        : { juste: false, explication: `Ce ballon dit : « ${sansPoint(ballons[i].p.fr)} ». La phrase anglaise veut dire : « ${sansPoint(cible.fr)} ».` }),
      async bien(i) {
        // le bon ballon vient s'accrocher à la nacelle ; la montgolfière monte d'un cran au-dessus de la forêt
        const b = ballons[i];
        b.libre = false;
        api.intouchable(b.g);
        api.etinceler(b.g.position.clone().add(new THREE.Vector3(0, 1.4, 0)));
        b.texte.visible = false;
        for (const a of ballons) if (a.libre) api.tween(a.g.position, { y: a.g.position.y - 5 }, 1.2, 'entreeSortie');
        const cote = attaches % 2 ? 1 : -1;
        await Promise.all([
          api.tween(b.g.scale, { x: 0.55, y: 0.55, z: 0.55 }, 0.8),
          api.tween(b.g.position, { x: ballon.position.x + cote * (0.95 + Math.floor(attaches / 2) * 0.12), y: ballon.position.y + 0.55 + Math.floor(attaches / 2) * 0.22, z: ballon.position.z + 0.2 }, 0.8, 'entreeSortie'),
        ]);
        ballon.attach(b.g);
        attaches++;
        altitude.userData.ecrire([`${attaches} / ${MANCHES}`]);
        api.tween(vue, { y: vue.y + CRAN }, 1.2, 'entreeSortie');
        await api.tween(ballon.position, { y: ballon.position.y + CRAN }, 1.2, 'entreeSortie');
      },
      async mal(i) {
        // le mauvais ballon s'envole, sans éclater
        const b = ballons[i];
        b.libre = false;
        api.intouchable(b.g);
        await api.tween(b.g.position, { y: b.g.position.y + 7, x: b.g.position.x * 1.4 }, 1.6, 'entreeSortie');
        scene.remove(b.g);
      },
      points: () => ballons.map((b) => (b.libre ? k.centre(b.texte) : null)),
      bonne: () => ballons.findIndex((b) => b.p === cible),
    });

    let t = 0;
    return (dt) => {
      t += dt;
      cadrer();
      tableau.position.y = vue.y + 4.55;
      ballon.rotation.z = Math.sin(t * 0.8) * 0.02;
      ballons.forEach((b, i) => { if (b.libre) b.g.rotation.z = Math.sin(t * 1.5 + i * 2) * 0.04; });
    };
  },
};
