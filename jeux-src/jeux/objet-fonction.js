// jeux/objet-fonction.js
// Jeu — À quoi ça sert ? (technologie, après la leçon 277 « À quoi sert cet objet ? »).
// Huit objets animés officiels sont rangés sur une étagère dessinée en code : parapluie, montre, ciseaux, lampe,
// clé, tasse, règle et cartable. À chaque manche, un objet s'allume. L'enfant touche le gros bouton qui dit à quoi
// il sert (sa fonction). Les objets animés ne sont jamais touchés : ils sont montrés, la réponse est un bouton.
// Une erreur est toujours expliquée. Pas de chrono, pas de vies.
const OBJETS = [
  { id: 'parapluie', nom: 'le parapluie', de: 'du parapluie', q: 'Le parapluie : à quoi sert-il ?', f: 'Abriter de la pluie',
    fait: "Le parapluie sert à s'abriter de la pluie : sa toile arrête les gouttes." },
  { id: 'montre', nom: 'la montre', de: 'de la montre', q: 'La montre : à quoi sert-elle ?', f: "Lire l'heure",
    fait: "La montre sert à lire l'heure, même loin d'une horloge." },
  { id: 'ciseaux', nom: 'les ciseaux', de: 'des ciseaux', q: 'Les ciseaux : à quoi servent-ils ?', f: 'Couper',
    fait: 'Les ciseaux servent à couper : leurs deux lames se croisent.' },
  { id: 'lampe', nom: 'la lampe', de: 'de la lampe', q: 'La lampe : à quoi sert-elle ?', f: 'Éclairer',
    fait: 'La lampe sert à éclairer quand il fait sombre.' },
  { id: 'cle', nom: 'la clé', de: 'de la clé', q: 'La clé : à quoi sert-elle ?', f: 'Ouvrir une porte',
    fait: 'La clé sert à ouvrir une porte fermée à clé.' },
  { id: 'tasse', nom: 'la tasse', de: 'de la tasse', q: 'La tasse : à quoi sert-elle ?', f: 'Boire',
    fait: 'La tasse sert à boire une boisson, chaude ou froide.' },
  { id: 'regle', nom: 'la règle', de: 'de la règle', q: 'La règle : à quoi sert-elle ?', f: 'Tracer droit',
    fait: 'La règle sert à tracer des traits bien droits et à mesurer.' },
  { id: 'cartable', nom: 'le cartable', de: 'du cartable', q: 'Le cartable : à quoi sert-il ?', f: 'Porter ses affaires',
    fait: "Le cartable sert à porter ses cahiers et ses livres jusqu'à l'école." },
];
const MANCHES = OBJETS.length; // 8 manches : chaque objet une fois
const IDEE = "Un objet technique est fabriqué pour rendre un service. Ce service, c'est sa fonction.";
// places sur l'étagère : quatre en bas, quatre en haut
const PLACES = [[-2.1, 1.9], [-0.7, 1.9], [0.7, 1.9], [2.1, 1.9], [-2.1, 3.3], [-0.7, 3.3], [0.7, 3.3], [2.1, 3.3]];
const Z = -1.5;
const COULEURS = ['bleu', 'violet', 'encre', ''];

export default {
  id: 'objet-fonction',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.4, 12], [0, 2.6, 0]], couche: [[0, 3.4, 12.5], [0, 2.3, 0]] });

    // ---------- l'étagère (formes simples)
    const bois = new THREE.MeshLambertMaterial({ color: '#B97A45' });
    const fond = new THREE.Mesh(new THREE.BoxGeometry(6, 3.25, 0.1), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    fond.position.set(0, 2.78, -1.95);
    fond.receiveShadow = true;
    scene.add(fond);
    for (const x of [-2.95, 2.95]) {
      const montant = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.46, 0.9), bois);
      montant.position.set(x, 2.23, Z);
      montant.castShadow = true;
      scene.add(montant);
    }
    for (const y of [1.84, 3.24, 4.4]) {
      const planche = new THREE.Mesh(new THREE.BoxGeometry(6.06, 0.12, 0.9), bois);
      planche.position.set(0, y, Z);
      planche.castShadow = planche.receiveShadow = true;
      scene.add(planche);
    }

    // halo et anneau qui montrent l'objet de la manche
    const halo = new THREE.Mesh(new THREE.CircleGeometry(0.55, 40), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0.8 }));
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 10, 40), new THREE.MeshBasicMaterial({ color: '#E8731A' }));
    anneau.rotation.x = -Math.PI / 2;
    halo.visible = anneau.visible = false;
    scene.add(halo, anneau);

    // ---------- les objets animés, rangés au hasard sur l'étagère
    const ranges = api.melanger(OBJETS).map((o, i) => ({ ...o, place: i, ami: null }));
    const amis = await Promise.all(ranges.map((o) => {
      const [x, y] = PLACES[o.place];
      return Promise.resolve(api.objet(o.id, { taille: 0.75, position: [x, y, Z], tourne: 0, toucher: false })).catch(() => null);
    }));
    ranges.forEach((o, i) => { o.ami = amis[i]; });

    // ---------- Renardeau devant l'étagère
    renard.groupe.position.set(0, 0, 3.2);
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(tirage[manche].q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });
    api.boutons([]);

    const tirage = api.melanger(ranges);
    let manche = -1, juste = 0, ouvert = false, bon = -1, choix = [], els = [], temps = 0;

    const exposer = () => {
      window['__objet-fonction'] = {
        ouvert, bon, manche,
        points: els.map((el) => {
          const r = el.getBoundingClientRect();
          return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
        }),
      };
    };

    const montrer = (o) => {
      const [x, y] = PLACES[o.place];
      halo.position.set(x, y + 0.42, -1.89);
      anneau.position.set(x, y + 0.03, Z);
      halo.visible = anneau.visible = true;
      halo.scale.setScalar(0.01);
      api.tween(halo.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
    };

    const marquer = (o, bien) => {
      const [x, y] = PLACES[o.place];
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.13, 0.03), new THREE.MeshLambertMaterial({ color: bien ? '#2E8B57' : '#E8731A' }));
      tag.position.set(x, y - 0.06, -1.03);
      scene.add(tag);
    };

    const finir = () => {
      ouvert = false;
      halo.visible = anneau.visible = false;
      els = [];
      api.boutons([]);
      exposer();
      hud.consigne('');
      hud.question("Chaque objet est fabriqué pour une fonction.");
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.dire(`Bravo pour ta partie ! Un objet technique rend un service : c'est sa fonction.`);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} bonne${s} réponse${s} sur ${MANCHES}. Chaque objet a une fonction !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const o = tirage[manche];
      choix = api.melanger([o, ...api.melanger(ranges.filter((r) => r !== o)).slice(0, 3)]);
      bon = choix.indexOf(o);
      els = api.boutons(choix.map((c, i) => ({ html: c.f, classe: `texte ${COULEURS[i]}`, action: () => choisir(i) })));
      montrer(o);
      o.ami?.jouer('Saut');
      hud.consigne(`Objet ${manche + 1} / ${MANCHES} — à quoi sert-il ?`);
      hud.question(o.q);
      api.dire(o.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || i < 0 || i >= choix.length) return;
      ouvert = false;
      exposer();
      const o = tirage[manche];
      const c = choix[i];
      els.forEach((el, k) => { if (k !== bon) el.style.opacity = '0.4'; });
      hud.temps((manche + 1) / MANCHES);
      const [x, y] = PLACES[o.place];
      if (c === o) {
        hud.score(++juste);
        marquer(o, true);
        api.etinceler(new THREE.Vector3(x, y + 0.6, Z + 0.4));
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(o.fait);
        api.dire(`Bravo ! ${o.fait}`);
        o.ami?.reagir(true);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        marquer(o, false);
        hud.bandeau(`C'était « ${o.f} »`, '#C0392B', 2200);
        const explication = `« ${c.f} », c'est la fonction ${c.de}. ${o.fait}`;
        hud.question(explication);
        api.dire(`Pas tout à fait. ${explication}`);
        o.ami?.reagir(false);
        c.ami?.jouer('Coucou');
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(6.5, nouvelle);
      }
    };

    hud.consigne("Regarde l'objet qui brille, puis touche sa fonction.");
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`À quoi ça sert ? ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      if (anneau.visible) {
        const k = 1 + Math.sin(temps * 5) * 0.08;
        anneau.scale.set(k, k, k);
        halo.material.opacity = 0.65 + Math.sin(temps * 3) * 0.15;
      }
    };
  },
};
