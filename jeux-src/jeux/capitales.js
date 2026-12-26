// Jeu — Le voyage des capitales : la capitale, c'est la ville où se trouvent le gouvernement et le parlement d'un
// pays ; ce n'est pas toujours la plus grande ville. Renardeau annonce un pays, le globe tourne vers lui (pays
// illuminé, épingle sur la capitale) et l'enfant choisit parmi trois capitales.
import { creerMonde, ciel, estrade } from '../monde.js';

const MANCHES = 10;
// pays (nom Natural Earth), « de la France », capitale, sa position, point à montrer, agrandissement du globe,
// et parfois une remarque vraie : la capitale n'est pas la plus grande ville du pays.
const PAYS = [
  { ne: 'France', de: 'de la France', ville: 'Paris', ou: [48.86, 2.35], vue: [46.5, 2.5], zoom: 1.7 },
  { ne: 'Spain', de: "de l'Espagne", ville: 'Madrid', ou: [40.42, -3.7], vue: [40, -3.5], zoom: 1.7 },
  { ne: 'Italy', de: "de l'Italie", ville: 'Rome', ou: [41.9, 12.5], vue: [42.5, 12.5], zoom: 1.7 },
  { ne: 'Germany', de: "de l'Allemagne", ville: 'Berlin', ou: [52.52, 13.4], vue: [51, 10.5], zoom: 1.8 },
  { ne: 'Belgium', de: 'de la Belgique', ville: 'Bruxelles', ou: [50.85, 4.35], vue: [50.6, 4.6], zoom: 2.2 },
  { ne: 'United Kingdom', de: 'du Royaume-Uni', ville: 'Londres', ou: [51.51, -0.13], vue: [54, -2.5], zoom: 1.8 },
  { ne: 'Portugal', de: 'du Portugal', ville: 'Lisbonne', ou: [38.72, -9.14], vue: [39.6, -8], zoom: 2 },
  { ne: 'Switzerland', de: 'de la Suisse', ville: 'Berne', ou: [46.95, 7.45], vue: [46.8, 8.2], zoom: 2.2, plus: 'Zurich est plus grande.' },
  { ne: 'Japan', de: 'du Japon', ville: 'Tokyo', ou: [35.68, 139.69], vue: [37, 138], zoom: 1.5 },
  { ne: 'United States of America', de: 'des États-Unis', ville: 'Washington', ou: [38.9, -77.04], vue: [40, -97], zoom: 1, plus: 'New York est plus grande.' },
  { ne: 'Brazil', de: 'du Brésil', ville: 'Brasilia', ou: [-15.79, -47.88], vue: [-11, -52], zoom: 1, plus: 'São Paulo est plus grande.' },
  { ne: 'Egypt', de: "de l'Égypte", ville: 'Le Caire', ou: [30.04, 31.24], vue: [27, 30], zoom: 1.5 },
  { ne: 'China', de: 'de la Chine', ville: 'Pékin', ou: [39.9, 116.4], vue: [36, 104], zoom: 1 },
  { ne: 'Australia', de: "de l'Australie", ville: 'Canberra', ou: [-35.28, 149.13], vue: [-27, 135], zoom: 1, plus: 'Sydney est plus grande.' },
  { ne: 'Senegal', de: 'du Sénégal', ville: 'Dakar', ou: [14.72, -17.47], vue: [14.5, -14.5], zoom: 2 },
  { ne: 'Canada', de: 'du Canada', ville: 'Ottawa', ou: [45.42, -75.7], vue: [55, -92], zoom: 1, plus: 'Toronto est plus grande.' },
];

export default {
  id: 'capitales',
  async creer(api) {
    const { renard, hud, THREE, scene } = api;
    ciel(api);
    api.cadrer({ debout: [[0, 0, 12], [0, 0, 0]], couche: [[0, -0.6, 13], [0, -0.6, 0]] });
    const monde = creerMonde(api, { rayon: 2.75, position: [0, 1.0, 0], depart: [30, 10] });
    // Passeport de voyage: cercle doré et petits cachets derrière le
    // globe, hors de la zone tactile ; il évoque un instrument du voyageur.
    const cercle=new THREE.Mesh(new THREE.TorusGeometry(3.0,.026,8,90),new THREE.MeshBasicMaterial({color:'#c7a86c'}));cercle.position.set(0,1.0,-.9);scene.add(cercle);
    const cachets=[];
    for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(.115,20),new THREE.MeshBasicMaterial({color:'#7a8191'}));m.position.set(-1.35+i*.30,-2.16,-.02);scene.add(m);cachets.push(m);}
    // Renardeau commente, en bas à gauche, devant le globe (il ne cache jamais le pays montré, toujours au centre)
    // (tout près de la caméra : le globe agrandi, jusqu'à 2,2 fois, ne l'avale jamais)
    const SOL = -1.34, X = -0.88, Z = 7.5;
    estrade(api, X, SOL, Z, 0.3);
    renard.groupe.position.set(X, SOL, Z);
    renard.groupe.scale.setScalar(0.44);
    api.jouer('Wave_One_Hand');

    hud.temps(0);
    hud.consigne('Écoute Riko, puis choisis la capitale.');
    api.dire("La capitale, c'est la ville où se trouvent le gouvernement et le parlement d'un pays. Ce n'est pas toujours la plus grande ville\u00a0!");
    monde.verrou = true;
    monde.tournerVers(30, 10, 3.2, 1);

    const voyage = api.melanger(PAYS).slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false, bon = -1, els = [], villes=[], regionale=null;
    const exposer = () => { window.__capitales = { ouvert, manche, bon, juste, villes, regionale, decor:'passeport', ecran: (lat, lon) => monde.ecran(lat, lon), ou: manche >= 0 && manche < MANCHES ? voyage[manche].ou : null }; };

    // trois gros boutons empilés : un nom de ville entier, écrit gros, par bouton
    const proposer = (villes) => {
      els = api.boutons(villes.map((v, i) => ({ html: `<b>${v}</b>`, classe: 'texte bleu', action: () => choisir(i), touche: String(i + 1) })));
      const bas = document.querySelector('#bas');
      bas.style.flexDirection = 'column';
      bas.style.gap = '8px';
      for (const el of els) { el.style.flex = 'none'; el.style.height = Math.min(54,Math.max(43,innerHeight*.075))+'px'; el.style.fontSize = Math.min(28,Math.max(21,innerWidth*.064))+'px'; el.style.borderRadius = '20px'; el.style.boxShadow = '0 6px 0 #183f77'; }
    };

    const finir = () => {
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      monde.eteindre();
      monde.retirerEpingles();
      monde.zoomer(1, 1.2);
      monde.tournerVers(30, 10, 2.5, 1);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} capitale${s} trouvée${s} du premier coup sur ${MANCHES}. La capitale, c'est la ville du gouvernement et du parlement\u00a0!`);
    };

    const nouvelle = async () => {
      manche++;
      api.boutons([]);
      monde.eteindre();
      monde.retirerEpingles();
      if (manche >= MANCHES) { exposer(); return finir(); }
      const p = voyage[manche];
      const demande = `La capitale ${p.de}, c'est…\u00a0?`;
      hud.consigne(`Voyage ${manche + 1} / ${MANCHES}`);
      hud.question(demande);
      api.dire(demande);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      // le globe tourne vers le pays, qui s'illumine ; une épingle se plante sur la capitale
      monde.verrou = true;
      monde.zoomer(p.zoom, 1.3);
      await monde.tournerVers(p.vue[0], p.vue[1], 1.3);
      monde.eclairer({ pays: p.ne });
      monde.epingle(p.ou[0], p.ou[1]);
      monde.verrou = false;
      // Un piège proche géographiquement et un autre plus éloigné :
      // apprendre à distinguer les capitales d'une même région.
      const autres=PAYS.filter(q=>q!==p);
      const distance=q=>{const dy=q.ou[0]-p.ou[0],dx=((q.ou[1]-p.ou[1]+540)%360-180)*Math.cos(p.ou[0]*Math.PI/180);return dx*dx+dy*dy;};
      const proche=api.melanger([...autres].sort((a,b)=>distance(a)-distance(b)).slice(0,3))[0];
      const loin=api.melanger(autres.filter(q=>q!==proche))[0];
      regionale=proche.ville;villes = api.melanger([p.ville,proche.ville,loin.ville]);
      bon = villes.indexOf(p.ville);
      proposer(villes);
      ouvert = true;
      exposer();
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      const p = voyage[manche];
      cachets[manche].material.color.set(i===bon?'#5eb38c':'#d7b072');
      hud.temps((manche + 1) / MANCHES);
      // le bon bouton passe au vert ; un mauvais choix passe au rouge
      const teinte = (el, fond, ombre) => { el.style.background = fond; el.style.boxShadow = `0 6px 0 ${ombre}`; };
      els.forEach((el, k) => { if (k === bon) teinte(el, '#2E8B57', '#1c5a37'); else if (k === i) teinte(el, '#C0392B', '#7f241b'); else el.style.opacity = '0.45'; });
      // on remet le pays bien en face, au cas où l'enfant a fait tourner le globe
      monde.verrou = true;
      monde.tournerVers(p.vue[0], p.vue[1], 0.7);
      const plus = p.plus ? ` ${p.plus}` : '';
      if (i === bon) {
        hud.score(++juste);
        const phrase = `Bravo\u00a0! ${p.ville} est la capitale ${p.de}.${plus}`;
        hud.question(phrase);
        api.dire(phrase);
        api.etinceler(monde.position3D(p.ou[0], p.ou[1], monde.rayon * 1.1));
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(p.plus ? 3.4 : 2.3, nouvelle);
      } else {
        // l'erreur est expliquée : on redit la bonne réponse (le bon bouton est vert, le pays reste illuminé)
        const phrase = `La capitale ${p.de}, c'est ${p.ville}.${plus}`;
        hud.question(phrase);
        api.dire(phrase);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(p.plus ? 4.6 : 3.8, nouvelle);
      }
      exposer();
    };

    exposer();
    // on laisse à Renardeau le temps de dire l'idée du jeu (et au globe de faire son tour) avant le premier voyage
    api.apres(4.2, nouvelle);
    return (dt) => monde.maj(dt);
  },
};
