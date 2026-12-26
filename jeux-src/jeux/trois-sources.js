// jeux/trois-sources.js
// Jeu — Le détective des sources (leçon 9 « Vérifie avec 3 sources », matière : I.A.).
// Une IA affirme quelque chose de simple et vérifiable. L'enfant interroge trois sources, chacune tenue par un animal
// compagnon : le livre, la maîtresse, le site. Chaque bulle répond OUI ou NON. L'enfant décide ensuite :
// « Confirmé » (les trois disent oui), « Faux » (les trois disent non) ou « À vérifier » (elles ne disent pas toutes
// la même chose). La bonne réponse est calculée par le code à partir des trois réponses. Pas de chrono, pas de vies.
// Podiums, bulles, livre, tableau et ordinateur sont dessinés en code avec des formes simples.
import { decorSources } from '../decor-exploration-studio.js';
const SOURCES = [
  { nom: 'Le livre', animal: 'mouton', couleur: '#2864B7', icone: 'livre' },
  { nom: 'La maîtresse', animal: 'vache', couleur: '#7754BC', icone: 'tableau' },
  { nom: 'Le site', animal: 'canard', couleur: '#2E8B57', icone: 'ordi' },
];
const CHOIX = [
  { id: 'confirme', html: 'Confirmé', classe: 'vert texte' },
  { id: 'faux', html: 'Faux', classe: 'rouge texte' },
  { id: 'verifier', html: 'À vérifier', classe: 'bleu texte' },
];
// Affirmations simples et vérifiables. info : ce que dit une encyclopédie (la bonne information).
const VRAIS = [
  { t: 'Une araignée a 8 pattes.' },
  { t: 'La Lune tourne autour de la Terre.' },
  { t: 'Une semaine a 7 jours.' },
  { t: 'La baleine est un mammifère.', info: 'La baleine est un mammifère : elle allaite ses petits.' },
  { t: 'Le Soleil est une étoile.' },
  { t: 'Les abeilles fabriquent du miel.' },
  { t: "L'eau gèle à 0 degré.", info: "L'eau gèle à 0 degré : elle devient de la glace." },
];
const FAUX = [
  { t: 'Les poules ont des dents.', info: "Les poules n'ont pas de dents : elles ont un bec." },
  { t: 'Le Soleil tourne autour de la Terre.', info: "C'est la Terre qui tourne autour du Soleil." },
  { t: 'Une année a 10 mois.', info: 'Une année a 12 mois.' },
  { t: 'Les vaches pondent des œufs.', info: 'Les vaches ne pondent pas : elles ont des veaux.' },
  { t: 'La Lune est plus grande que la Terre.', info: 'La Lune est plus petite que la Terre.' },
  { t: 'Les serpents ont quatre pattes.', info: "Les serpents n'ont pas de pattes." },
];
const MANCHES = 7;
const IDEE = "Une source, c'est l'endroit d'où vient une information. Quand une IA te dit quelque chose, vérifie avec des sources fiables et indépendantes, qui ne se copient pas !";

/** Rectangle arrondi (chemin canvas). */
function arrondi(ctx, x, y, l, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + l - r, y);
  ctx.quadraticCurveTo(x + l, y, x + l, y + r);
  ctx.lineTo(x + l, y + h - r);
  ctx.quadraticCurveTo(x + l, y + h, x + l - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default {
  id: 'trois-sources',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    decorSources(api);
    api.cadrer({ debout: [[0, 4.5, 11], [0, 2.2, 0]], couche: [[0, 4, 12], [0, 1.7, 0]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c)); m.castShadow = true; m.receiveShadow = true; return m; };

    /** Panneau de texte dessiné dans un canvas ; panneau.userData.ecrire(lignes, fond, couleur, bord). */
    const panneau = (l, h) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round((512 * h) / l);
      const ctx = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      m.userData.ecrire = (lignes, fond = '#FFF8EC', couleur = '#23324A', bord = '#23324A') => {
        ctx.clearRect(0, 0, c.width, c.height);
        const b = 12;
        arrondi(ctx, b / 2, b / 2, c.width - b, c.height - b, Math.min(c.width, c.height) * 0.22);
        ctx.fillStyle = fond;
        ctx.fill();
        ctx.lineWidth = b;
        ctx.strokeStyle = bord;
        ctx.stroke();
        let px = Math.min(c.height * 0.58, (c.height * 0.78) / lignes.length);
        const police = () => { ctx.font = `800 ${Math.round(px)}px system-ui, sans-serif`; };
        police();
        while (px > 14 && Math.max(...lignes.map((t) => ctx.measureText(t).width)) > c.width * 0.86) { px -= 3; police(); }
        ctx.fillStyle = couleur;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        lignes.forEach((t, k) => ctx.fillText(t, c.width / 2, c.height / 2 + (k - (lignes.length - 1) / 2) * px * 1.08));
        tex.needsUpdate = true;
      };
      return m;
    };

    /** Petits objets de décor qui montrent la source (formes simples). */
    const icone = (type) => {
      const g = new THREE.Group();
      if (type === 'livre') {
        const a = boite(0.44, 0.09, 0.32, '#C0392B'); a.position.set(0, 0.045, 0);
        const pa = boite(0.4, 0.07, 0.3, '#FFF8EC'); pa.position.set(0.02, 0.045, 0);
        const b = boite(0.4, 0.08, 0.3, '#F2B33D'); b.position.set(0, 0.13, 0); b.rotation.set(0, 0.25, 0);
        g.add(a, pa, b);
      } else if (type === 'tableau') {
        const cadre = boite(0.5, 0.38, 0.04, '#8a5a33'); cadre.position.set(0, 0.34, 0);
        const ardoise = boite(0.42, 0.3, 0.05, '#1F5B45'); ardoise.position.set(0, 0.34, 0.005);
        const p1 = boite(0.04, 0.2, 0.04, '#8a5a33'); p1.position.set(-0.18, 0.1, 0);
        const p2 = boite(0.04, 0.2, 0.04, '#8a5a33'); p2.position.set(0.18, 0.1, 0);
        const craie = boite(0.24, 0.02, 0.06, '#FFF8EC'); craie.position.set(0, 0.36, 0.03);
        g.add(cadre, ardoise, p1, p2, craie);
      } else {
        const base = boite(0.46, 0.03, 0.3, '#23324A'); base.position.set(0, 0.015, 0);
        const ecranO = boite(0.46, 0.3, 0.03, '#23324A'); ecranO.position.set(0, 0.17, -0.14);
        const vitre = boite(0.4, 0.24, 0.02, '#2864B7'); vitre.position.set(0, 0.17, -0.12);
        g.add(base, ecranO, vitre);
      }
      return g;
    };

    // trois postes : podium avec le nom de la source, animal compagnon, bulle de réponse
    const postes = SOURCES.map((src, i) => {
      const x = (i - 1) * 2.15, z = -1;
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const podium = boite(1.9, 0.6, 1.2, src.couleur);
      podium.position.set(0, 0.3, 0);
      const nom = panneau(1.8, 0.5);
      nom.position.set(0, 0.3, 0.61);
      nom.userData.ecrire([src.nom], '#FFF8EC', '#23324A', '#FFF8EC');
      const bulle = panneau(1.9, 1.05);
      bulle.position.set(0, 2.65, 0);
      const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 3), new THREE.MeshBasicMaterial({ color: '#23324A' }));
      pointe.position.set(0, 1.98, -0.01);
      pointe.rotation.set(Math.PI, 0, 0);
      const ic = icone(src.icone);
      ic.position.set(0.62, 0.6, 0.33);
      g.add(podium, nom, bulle, pointe, ic);
      scene.add(g);
      api.touchable(g, () => interroger(i));
      return { src, groupe: g, bulle, ami: null, x, z };
    });
    const amis = await Promise.all(postes.map((p) => api.animal(p.src.animal, { taille: 1.0, position: [p.x, 0.6, p.z - 0.1], tourne: 0, toucher: false }).catch(() => null)));
    amis.forEach((a, i) => { postes[i].ami = a; });

    renard.groupe.position.set(0, 0, 3.5);
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    api.touchable(renard.groupe, () => {
      if (ouvert && tirage[manche]) { api.dire(`Une IA dit : ${tirage[manche].fait.t}`); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    // tirage : 3 confirmées, 2 fausses, 2 à vérifier (une vraie, une fausse) ; aucune affirmation en double
    const vrais = api.melanger(VRAIS), faux = api.melanger(FAUX), verif = api.melanger([true, false]);
    const tirage = api.melanger(['confirme', 'confirme', 'confirme', 'faux', 'faux', 'verifier', 'verifier']).map((type) => {
      const estVrai = type === 'confirme' ? true : type === 'faux' ? false : verif.pop();
      const fait = (estVrai ? vrais : faux).pop();
      const base = estVrai ? 'oui' : 'non';
      const reps = [base, base, base];
      let autre = -1;
      if (type === 'verifier') { autre = api.melanger([0, 2])[0]; reps[autre] = base === 'oui' ? 'non' : 'oui'; }
      return { fait, reps, autre };
    });
    /** La réponse attendue, calculée à partir des trois réponses des sources. */
    const attendue = (reps) => (reps.every((r) => r === 'oui') ? 0 : reps.every((r) => r === 'non') ? 1 : 2);

    let manche = -1, juste = 0, ouvert = false, choixOuvert = false, fini = false, bon = -1, temps = 0;
    let demandes = [false, false, false];

    const ecran = (o) => {
      camera.updateMatrixWorld();
      const v = o.getWorldPosition(new THREE.Vector3()).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window.__troisSources = { ouvert, choix: choixOuvert, fini, manche, erreurs:erreursManche, bon, demandes: [...demandes], points: postes.map((p) => ecran(p.bulle)) };
    };

    window.__sourcesVisuels=()=>postes.map(p=>p.bulle.scale.x);
    const explication = (q) => {
      const b = attendue(q.reps);
      if (b === 0) return 'Les trois sources du jeu disent oui : l’information est confirmée ici. Dans la vraie vie, vérifie aussi leur fiabilité.';
      if (b === 1) return `Les trois sources disent non : c'est faux. ${q.fait.info}`;
      return `${SOURCES[q.autre].nom} ne dit pas comme les autres : il faut vérifier ailleurs. ${q.fait.info || q.fait.t}`;
    };

    const finir = () => {
      fini = true;
      ouvert = choixOuvert = false;
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      exposer();
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(juste >= 6 ? 3 : juste >= 4 ? 2 : 1, `${juste} sur ${MANCHES} ! Compare plusieurs sources fiables et indépendantes ; même plusieurs sources peuvent se tromper.`);
    };

    const lisibles=(bs)=>bs.forEach(b=>{b.style.fontSize='20px';b.style.padding='0 4px';b.style.height='68px';b.style.borderRadius='18px';});
    const boutonsSources=()=>lisibles(api.boutons(SOURCES.map((src,i)=>({html:(demandes[i]?'✓ ':'')+['Livre','Prof','Site'][i],classe:['bleu texte','violet texte','vert texte'][i],action:()=>interroger(i),touche:String(i+1)}))));
    const boutonsConclusion=()=>lisibles(api.boutons(CHOIX.map((c,k)=>({html:c.html,classe:c.classe,action:()=>choisir(k),touche:String(k+1)}))));
    let erreursManche=0;
    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const q = tirage[manche];erreursManche=0;choixOuvert=false;
      bon = attendue(q.reps);
      demandes = [false, false, false];boutonsSources();
      for (const p of postes) p.bulle.userData.ecrire(['Touche-moi'], '#FFF8EC', '#E8731A', '#E8731A');
      hud.consigne(`Enquête ${manche + 1} / ${MANCHES} : touche les 3 sources`);
      hud.question(`Une IA dit : «\u00a0${q.fait.t}\u00a0»`);
      api.dire(`Une IA dit : ${q.fait.t} Vérifions avec trois sources !`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const interroger = (i) => {
      if (!ouvert || fini || demandes[i]) return;
      demandes[i] = true;
      const p = postes[i];
      const r = tirage[manche].reps[i];
      p.bulle.userData.ecrire([r === 'oui' ? 'OUI' : 'NON'], r === 'oui' ? '#2E8B57' : '#C0392B', '#FFF8EC', '#23324A');
      p.bulle.scale.set(0.5, 0.5, 0.5);
      api.tween(p.bulle.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
      p.ami?.jouer(r === 'oui' ? 'Saut' : 'Gigote');
      const phrase = `${p.src.nom} dit : ${r === 'oui' ? "oui, c'est vrai" : "non, ce n'est pas vrai"}.`;
      const n = demandes.filter(Boolean).length;
      if (n === 3) {
        choixOuvert = true;boutonsConclusion();
        hud.consigne('Alors : confirmé, faux ou à vérifier ?');
        api.dire(`${phrase} Alors, à toi de choisir !`);
        api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
      } else {
        boutonsSources();hud.consigne(`Source ${n} / 3 : interroge les autres`);
        api.dire(phrase);
      }
      exposer();
    };

    const choisir = (k) => {
      if (!ouvert || fini) return;
      if (!choixOuvert) {
        hud.bandeau("Écoute d'abord les 3 sources", '#2864B7', 1400);
        api.dire("Interroge d'abord les trois sources.");
        return;
      }
      ouvert = choixOuvert = false;
      exposer();
      const q = tirage[manche];
      const ok = k === bon;
      const expl = explication(q);
      for (const p of postes) p.ami?.reagir(ok);
      if (ok) {
        hud.temps((manche+1)/MANCHES);if(!erreursManche)hud.score(++juste);
        hud.bandeau('Bravo, détective !', '#2E8B57', 1100);
        hud.question(expl);
        api.dire(`Bravo ! ${expl}`);
        api.etinceler(new THREE.Vector3(0, 1.6, 3.5));
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        erreursManche++;
        hud.bandeau(`C'était «\u00a0${CHOIX[bon].html}\u00a0»`, '#C0392B', 2200);
        hud.question(`Pas tout à fait. ${expl}`);
        api.dire(`Pas tout à fait. ${expl}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(6,()=>{hud.consigne('Alors : confirmé, faux ou à vérifier ?');hud.question(`Une IA dit : « ${q.fait.t} »`);ouvert=choixOuvert=true;exposer();});
      }
    };

    api.boutons([]);
    for (const p of postes) p.bulle.userData.ecrire(['Bonjour !'], '#FFF8EC', '#E8731A', '#E8731A');
    hud.consigne('Le détective des sources');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Le détective des sources ! ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      // les bulles flottent doucement
      postes.forEach((p, i) => p.bulle.position.setY(2.65 + Math.sin(temps * 1.6 + i) * 0.04));
    };
  },
};
