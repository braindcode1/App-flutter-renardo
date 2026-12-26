// jeux/emotions-amis.js
// Jeu — La météo des émotions (EMC, après la leçon 237 « Joie, peur, colère, tristesse »).
// Un animal ami entre sur le tapis. Renardeau raconte ce qui lui arrive, et l'animal bouge.
// L'enfant touche l'émotion : joie (soleil), tristesse (pluie), colère (orage) ou peur (brouillard).
// La météo de l'émotion apparaît ensuite au-dessus de l'animal, dessinée en code avec des formes simples.
// 8 manches, pas de chrono, pas de vies. Une erreur est toujours expliquée, avec douceur.
const EMOTIONS = [
  { id: 'joie', nom: 'la joie', mot: 'Joie', emoji: '☀️', classe: 'texte',
    fait: "La joie, c'est le grand soleil : on se sent léger et on a envie de sourire." },
  { id: 'tristesse', nom: 'la tristesse', mot: 'Tristesse', emoji: '🌧️', classe: 'bleu texte',
    fait: "La tristesse, c'est la pluie : on a envie de pleurer, ou d'un câlin pour se consoler." },
  { id: 'colere', nom: 'la colère', mot: 'Colère', emoji: '⛈️', classe: 'rouge texte',
    fait: "La colère, c'est l'orage : on la sent quand c'est injuste. On peut la dire avec des mots." },
  { id: 'peur', nom: 'la peur', mot: 'Peur', emoji: '🌫️', classe: 'violet texte',
    fait: "La peur, c'est le brouillard : on se sent en danger et on cherche quelqu'un pour se rassurer." },
];
// Situations : {A} est remplacé par le nom de l'animal (« La souris »).
const SITUATIONS = {
  joie: [
    '{A} fête son anniversaire avec tous ses amis.',
    '{A} a enfin réussi son grand château de sable.',
    '{A} part jouer au parc avec son meilleur ami.',
  ],
  tristesse: [
    '{A} a perdu son doudou préféré.',
    '{A} apprend que son meilleur ami part habiter très loin.',
    '{A} a cassé son jouet préféré par accident.',
  ],
  colere: [
    '{A} voit un copain casser exprès sa tour de cubes.',
    "{A} attend son tour au toboggan, et quelqu'un passe devant.",
    "{A} se fait prendre son goûter sans qu'on lui demande.",
  ],
  peur: [
    '{A} entend un bruit bizarre dans le noir.',
    '{A} ne voit plus ses parents au milieu du marché.',
    '{A} voit un gros chien qui aboie très fort.',
  ],
};
// Ce que fait l'animal pendant la situation (un indice ; c'est surtout la situation qui compte).
const GESTES = { joie: ['Bravo', 'Danse', 'FouRire', 'Saut'], tristesse: ['Oups'], colere: ['Gigote'], peur: ['Gigote'] };
const ANIMAUX = [
  { id: 'souris', nom: 'la souris' }, { id: 'poussin', nom: 'le poussin' }, { id: 'mouton', nom: 'le mouton' },
  { id: 'cochon', nom: 'le cochon' }, { id: 'canard', nom: 'le canard' }, { id: 'tortue', nom: 'la tortue' },
  { id: 'vache', nom: 'la vache' }, { id: 'poule', nom: 'la poule' },
];
const MANCHES = 8;
const IDEE = 'Joie, peur, colère, tristesse : tout le monde ressent des émotions. Savoir les nommer aide à les dire.';
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  id: 'emotions-amis',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.7, 6.2], [0, 1.9, 0]], couche: [[0, 2.4, 7], [0, 1.4, 0]] });

    // tapis rond de la scène (dessiné en code)
    const tapis = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.05, 48), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    tapis.position.set(0, 0.025, 0.3);
    tapis.receiveShadow = true;
    const bord = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.06, 8, 64), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    bord.rotation.x = Math.PI / 2;
    bord.position.set(0, 0.05, 0.3);
    scene.add(tapis, bord);
    // Coin calme : petits coussins colorés tout autour du tapis.
    const coussins=[];
    for(const [x,z,c] of [[-1.6,-.6,'#eaa18c'],[-.9,-1.3,'#c7afed'],[.9,-1.3,'#7dc7ba'],[1.6,-.6,'#e5c775']]){
      const m=new THREE.Mesh(new THREE.SphereGeometry(.35,16,10),new THREE.MeshLambertMaterial({color:c}));m.scale.set(1,.26,.85);m.position.set(x,.16,z);scene.add(m);coussins.push(m);
    }

    // Renardeau à gauche, tourné vers son ami
    renard.groupe.position.set(-0.95, 0, 0.4);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- les météos (formes simples)
    const METEO_POS = new THREE.Vector3(0.7, 2.6, 0.3);
    const nuage = (couleur) => {
      const g = new THREE.Group();
      const mat = new THREE.MeshLambertMaterial({ color: couleur });
      for (const [x, y, z, r] of [[-0.42, 0, 0, 0.3], [0, 0.12, 0, 0.42], [0.42, 0, 0, 0.3], [0.18, -0.06, 0.12, 0.3], [-0.18, -0.08, 0.12, 0.28]]) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat);
        s.position.set(x, y, z);
        g.add(s);
      }
      return g;
    };
    const gouttes = [];
    const pluie = (g, n) => {
      const mat = new THREE.MeshLambertMaterial({ color: '#2864B7' });
      for (let i = 0; i < n; i++) {
        const d = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 6), mat);
        d.position.set(-0.5 + (i / Math.max(1, n - 1)) * 1.0, -0.3 - ((i * 37) % 70) / 100, 0.1 + (i % 2) * 0.1);
        g.add(d);
        gouttes.push(d);
      }
    };
    const meteos = {};
    { // soleil
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 20), new THREE.MeshBasicMaterial({ color: '#F2B33D' })));
      const rayons = new THREE.Group();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 8), new THREE.MeshBasicMaterial({ color: '#E8731A' }));
        c.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0);
        c.rotation.z = a - Math.PI / 2;
        rayons.add(c);
      }
      g.add(rayons);
      g.userData.rayons = rayons;
      meteos.joie = g;
    }
    { // pluie
      const g = nuage('#9AA3AF');
      pluie(g, 9);
      meteos.tristesse = g;
    }
    { // orage
      const g = nuage('#5B6573');
      pluie(g, 5);
      const eclair = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: '#F2B33D' });
      for (const [x, y, r] of [[0.05, -0.32, -0.45], [-0.04, -0.55, 0.45], [0.05, -0.78, -0.45]]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.05), mat);
        b.position.set(x, y, 0.25);
        b.rotation.z = r;
        eclair.add(b);
      }
      g.add(eclair);
      g.userData.eclair = eclair;
      meteos.colere = g;
    }
    { // brouillard
      const g = new THREE.Group();
      const mat = new THREE.MeshLambertMaterial({ color: '#E6E9EE', transparent: true, opacity: 0.8 });
      const nappes = [];
      for (let i = 0; i < 5; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 12), mat);
        s.scale.set(1.5, 0.32, 0.6);
        s.position.set(i % 2 ? 0.15 : -0.15, 0.3 - i * 0.22, 0.05 * i);
        s.userData.x0 = s.position.x;
        g.add(s);
        nappes.push(s);
      }
      g.userData.nappes = nappes;
      meteos.peur = g;
    }
    for (const g of Object.values(meteos)) { g.position.copy(METEO_POS); g.visible = false; scene.add(g); }
    const cacherMeteo = () => { for (const g of Object.values(meteos)) g.visible = false; };
    const montrerMeteo = (id) => {
      const g = meteos[id];
      g.visible = true;
      g.scale.setScalar(0.01);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
    };

    // ---------- les amis : 4 animaux officiels, chargés un par un pour retrouver leur groupe dans la scène
    const SCENE_X = 0.8, SCENE_Z = 0.35, DEHORS_X = 3.4;
    const amis = [];
    const choisis = api.melanger(ANIMAUX).slice(0, 4);
    for (let k = 0; k < choisis.length; k++) {
      const a = choisis[k];
      const pos = [-1.5 + k * 1.0, 0, -2.4]; // place de repli (rangée du fond) si on ne peut pas le déplacer
      const avant = new Set(scene.children);
      let ami = null;
      try { ami = await api.animal(a.id, { taille: 0.95, position: pos, tourne: -0.35, toucher: false }); } catch (e) { ami = null; }
      if (!ami) continue;
      const objets = scene.children.filter((c) => !avant.has(c)).map((o) => ({ o, x0: o.position.x, y0: o.position.y, z0: o.position.z }));
      const ent = { ...a, ami, pos, objets, mobile: objets.length > 0, place: { x: DEHORS_X, z: SCENE_Z } };
      if (ent.mobile) for (const o of objets) o.o.visible = false;
      amis.push(ent);
    }
    let actif = null;
    const sortir = async (a) => {
      await api.tween(a.place, { x: DEHORS_X }, 0.45, 'entreeSortie');
      for (const o of a.objets) o.o.visible = false;
    };
    const entrer = async (a) => {
      a.place.x = DEHORS_X;
      a.place.z = SCENE_Z;
      for (const o of a.objets) o.o.visible = true;
      await api.tween(a.place, { x: SCENE_X }, 0.6, 'sortie');
    };

    // ---------- les manches : 2 situations par émotion, mélangées
    let tirage = [];
    for (const e of EMOTIONS) for (const m of api.melanger(SITUATIONS[e.id]).slice(0, 2)) tirage.push({ e, modele: m });
    tirage = api.melanger(tirage);
    tirage.forEach((t, i) => { t.a = amis.length ? amis[i % amis.length] : null; });

    let manche = -1, juste = 0, ouvert = false, bon = -1, temps = 0, phrase = ''; let reprise=false,reprises=0;

    const exposer = () => {
      window['__emotions-amis'] = {
        ouvert, bon, manche, reprise,reprises,coussins:coussins.length,
        boutons: [...document.querySelectorAll('#bas button')].map((b) => {
          const r = b.getBoundingClientRect();
          return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
        }),
      };
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.consigne('');
      hud.question(null);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} sur ${MANCHES}. Toutes les émotions sont normales : les nommer aide à les dire !`);
    };

    const nouvelle = async () => {
      manche++;
      if (manche >= MANCHES) return finir();
      reprise=false;cacherMeteo();
      const q = tirage[manche];
      const a = q.a;
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — quelle émotion ?`);
      hud.question(null);
      if (a && a !== actif) {
        if (actif?.mobile) await sortir(actif);
        if (a.mobile) await entrer(a);
        actif = a;
      }
      await api.attendre(0.3);
      const nom = a ? a.nom : 'mon ami';
      phrase = `${q.modele.replace('{A}', cap(nom))} Que ressent ${nom} ?`;
      hud.question(phrase);
      api.dire(phrase);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      const gestes = GESTES[q.e.id];
      a?.ami?.jouer(gestes[api.hasard(gestes.length)]);
      bon = EMOTIONS.indexOf(q.e);
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const q = tirage[manche];
      const e = q.e;
      const nom = q.a ? q.a.nom : 'mon ami';
      hud.temps((manche + 1) / MANCHES);
      montrerMeteo(e.id);
      if (i === bon) {
        if(!reprise)hud.score(++juste);else reprises++;
        api.etinceler(METEO_POS.clone().add(new THREE.Vector3(0, 0, 0.4)));
        hud.bandeau(`Bravo ! ${e.emoji} ${e.mot}`, '#2E8B57', 1200);
        hud.question(e.fait);
        api.dire(`Bravo ! ${cap(nom)} ressent ${e.nom}. ${e.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        q.a?.ami?.jouer('ClinOeil');
        api.apres(4.5, nouvelle);
      } else {
        const c = EMOTIONS[i];
        hud.bandeau(`C'était ${e.nom} ${e.emoji}`, '#C0392B', 2200);
        hud.question(`Ici, c'est plutôt ${e.nom}. ${e.fait}`);
        api.dire(`Pas tout à fait. Tu as choisi ${c.nom}. Ici, ${nom} ressent plutôt ${e.nom}. ${e.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        if(!reprise){reprise=true;api.apres(5,()=>{hud.question('Réessaie : quelle émotion ressent '+nom+' ?');api.dire('Réessaie, en regardant la météo.');ouvert=true;exposer();});}else api.apres(6.5,nouvelle);
      }
    };

    api.boutons(EMOTIONS.map((e, i) => ({ html: `<span style="font-size:clamp(12px,4vw,20px);line-height:1.04;display:block">${e.emoji}<br>${e.mot}</span>`, classe: e.classe, action: () => choisir(i), touche: String(i + 1) })));
    api.touchable(renard.groupe, () => { if (ouvert && phrase) { api.dire(phrase); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); } });

    hud.score(0);
    hud.temps(0);
    hud.consigne("Écoute, regarde, puis choisis l'émotion.");
    hud.question(IDEE);
    api.dire(`La météo des émotions ! ${IDEE} Écoute ce qui arrive à mon ami, puis choisis son émotion.`);
    exposer();
    api.apres(8, nouvelle);

    return (dt) => {
      temps += dt;
      // place des amis sur le tapis
      for (const a of amis) {
        if (!a.mobile) continue;
        for (const o of a.objets) o.o.position.set(o.x0 + a.place.x - a.pos[0], o.y0, o.z0 + a.place.z - a.pos[2]);
      }
      // météo vivante
      meteos.joie.userData.rayons.rotation.z += dt * 0.5;
      for (const d of gouttes) { d.position.y -= dt * 2.2; if (d.position.y < -1.0) d.position.y = -0.28; }
      meteos.colere.userData.eclair.visible = (temps * 2.5) % 1 < 0.35;
      meteos.colere.position.x = METEO_POS.x + (meteos.colere.userData.eclair.visible ? Math.sin(temps * 60) * 0.015 : 0);
      for (const [k, s] of meteos.peur.userData.nappes.entries()) s.position.x = s.userData.x0 + Math.sin(temps * 0.9 + k * 1.3) * 0.22;
      for (const g of Object.values(meteos)) if (g.visible) g.position.y = METEO_POS.y + Math.sin(temps * 1.6) * 0.05;
    };
  },
};
