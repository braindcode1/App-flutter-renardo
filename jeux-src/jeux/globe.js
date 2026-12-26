// Jeu — Le tour du monde : la Terre est une boule ; le globe la montre comme elle est, avec ses continents et ses océans.
// Renardeau demande un continent ou un océan ; l'enfant fait tourner le globe avec son doigt, puis le touche.
import { creerMonde, ciel, estrade, CONTINENTS, OCEANS } from '../monde.js';

const MANCHES = 10;
const maj1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// ce que Renardeau demande : sept continents, cinq océans
const CIBLES = [
  ...Object.entries(CONTINENTS).map(([cle, c]) => ({ cle, ...c, ocean: false, demande: `Touche ${c.le}\u00a0!` })),
  ...Object.entries(OCEANS).map(([cle, o]) => ({ cle, ...o, ocean: true, demande: `Où est ${o.le}\u00a0?` })),
];
const ZONES = Object.fromEntries(CIBLES.map((c) => [c.cle, c]));
const ASTUCES = {
  antarctique: 'Astuce : regarde tout en bas du globe.',
  austral: 'Astuce : regarde tout en bas du globe.',
  arctique: 'Astuce : regarde tout en haut du globe.',
};

export default {
  id: 'globe',
  async creer(api) {
    const { THREE, renard, hud, scene, camera } = api;
    ciel(api);
    api.cadrer({ debout: [[0, 0, 12], [0, 0, 0]], couche: [[0, -0.3, 15.4], [0, -0.3, 0]] });
    const monde = creerMonde(api, { rayon: 3.05, position: [0, 0.85, 0], depart: [25, 10] });
    // Anneau d'instrument d'observatoire, derrière la planète : il ne
    // représente ni un méridien ni un pôle (la Terre reste libre de tourner).
    const laiton=new THREE.MeshBasicMaterial({color:'#e4c583'});
    const anneau=new THREE.Mesh(new THREE.TorusGeometry(3.30,.025,6,96),laiton);anneau.position.set(0,.85,-.6);scene.add(anneau);
    const graduations=new THREE.InstancedMesh(new THREE.BoxGeometry(.035,.13,.025),laiton,32);
    const repere=new THREE.Object3D();
    for(let i=0;i<32;i++){const a=i/32*Math.PI*2;repere.position.set(Math.sin(a)*3.42,.85+Math.cos(a)*3.42,-.59);repere.rotation.z=-a;repere.updateMatrix();graduations.setMatrixAt(i,repere.matrix);}
    scene.add(graduations);
    // Renardeau présente, sous le globe, sur sa petite estrade
    const SOL = -4.42;
    estrade(api, 0, SOL, 4, 0.95);
    renard.groupe.position.set(0, SOL, 4);
    renard.groupe.scale.setScalar(1.25);
    api.jouer('Wave_One_Hand');

    hud.temps(0);
    hud.consigne('Fais tourner le globe avec ton doigt.');
    api.dire('La Terre est une boule. Le globe la montre comme elle est, avec ses continents et ses océans. Fais-le tourner avec ton doigt, puis touche ce que je te demande !');
    // un tour complet pour montrer toute la Terre
    monde.verrou = true;
    monde.tournerVers(25, 10, 3.4, 1).then(() => { monde.verrou = false; });

    const cibles = api.melanger(CIBLES).slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false, aideUtilisee=false, indices=0;

    const exposer = () => {
      // pour le scénario de test : la bonne réponse, et de quoi la trouver à l'écran
      window.__globe = {
        ouvert, manche, juste, indices, decor:'instrument-observatoire',
        cible: manche >= 0 && manche < MANCHES ? cibles[manche].cle : null,
        centres: Object.fromEntries(CIBLES.map((c) => [c.cle, c.centre])),
        ecran: (lat, lon) => monde.ecran(lat, lon),
        glissementVers: (lat, lon) => monde.glissementVers(lat, lon),
      };
    };

    const finir = () => {
      api.boutons([]);hud.question(null);
      hud.consigne('');
      monde.eteindre();
      monde.verrou = true;
      monde.tournerVers(25, 10, 2.5, 1);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} bonne${s} réponse${s} du premier coup sur ${MANCHES}. La Terre est une boule : le globe montre ses continents et ses océans\u00a0!`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) { exposer(); return finir(); }
      const c = cibles[manche];aideUtilisee=false;
      monde.eteindre();
      monde.verrou = false;
      hud.consigne(ASTUCES[c.cle] || `Question ${manche + 1} / ${MANCHES} — tourne, puis touche.`);
      hud.question(c.demande);
      api.dire(c.demande);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      ouvert = true;
      api.boutons([{html:'Indice',classe:'texte bleu',action:indice,touche:'i'},{html:'🔊',classe:'bleu',action:()=>{if(ouvert)api.dire(cibles[manche].demande);},touche:' '}]);
      exposer();
    };

    const indice=()=>{
      if(!ouvert||aideUtilisee)return;
      const c=cibles[manche];aideUtilisee=true;indices++;
      const nord=c.centre[0]>=15?'dans la moitié nord':c.centre[0]<=-15?'dans la moitié sud':'près de l’équateur';
      const phrase=c.ocean?'Cherche une grande étendue d’eau, '+nord+'.':'Cherche une grande terre, '+nord+'.';
      hud.bandeau(phrase,'#2864B7',2200);api.dire(phrase);exposer();
    };
    monde.surToucher((t) => {
      if (!ouvert) return;
      const c = cibles[manche];
      // indulgence pour les petits doigts : sur l'eau, on accepte un toucher tout près de la bonne réponse
      const pres = monde.zonesAutour(t.lat, t.lon, 1.5);
      const large = monde.zonesAutour(t.lat, t.lon, c.ocean ? 3 : 5);
      const bon = t.zone === c.cle || pres.has(c.cle) || (!t.pays && large.has(c.cle));
      const touche = ZONES[t.zone] || ZONES[[...pres][0]] || null;
      if (!bon && !touche) {hud.bandeau('Une mer intérieure : cherche encore !','#2864B7',1300);return;}
      ouvert = false;api.boutons([]);
      monde.verrou = true;
      hud.temps((manche + 1) / MANCHES);
      monde.eclairer(c.ocean ? { ocean: c.cle } : { continent: c.cle }, c.ocean ? '#8FE6FF' : '#F2B33D'); // eau : bleu clair lumineux
      monde.tournerVers(c.centre[0], c.centre[1], bon ? 0.9 : 1.6);
      if (bon) {
        hud.score(++juste);
        hud.question(`Bravo\u00a0! Voici ${c.le}.`);
        hud.bandeau(maj1(c.nom), '#2E8B57', 1000);
        api.dire(`Bravo\u00a0! Voici ${c.le}.`);
        api.etinceler(monde.position3D(t.lat, t.lon, monde.rayon * 1.05));
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(2.4, nouvelle);
      } else {
        // l'erreur est expliquée : on dit ce qui a été touché, puis le globe tourne et montre la bonne réponse
        const explication = `Ici, c'est ${touche.le}. ${maj1(c.le)} est là\u00a0!`;
        hud.question(explication);
        api.dire(explication);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(4.4, nouvelle);
      }
      exposer();
    });

    exposer();
    // on laisse à Renardeau le temps de dire l'idée du jeu (et au globe de faire son tour) avant la première question
    api.apres(4, nouvelle);
    return (dt) => monde.maj(dt);
  },
};
