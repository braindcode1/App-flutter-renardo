// jeux/roue-hasard.js
// Jeu — La roue du hasard (maths, leçon 161 « Le hasard et les probabilités »).
// Une roue de 8 cases égales et colorées, dessinée en code. AVANT de la lancer, l'enfant dit si tomber sur une
// couleur est impossible, possible ou certain, ou quelle couleur a le plus de chances. Ensuite seulement la roue
// tourne. Le résultat de la roue ne compte jamais : seules les bonnes réponses comptent. Il n'y a ni argent, ni mise,
// ni gain. Pas de chrono. Une erreur est toujours expliquée en comptant les cases.
const COULEURS = {
  rouge: { id: 'rouge', nom: 'rouge', titre: 'Rouge', hex: '#C0392B', sg: 'rouge', pl: 'rouges' },
  bleu: { id: 'bleu', nom: 'bleu', titre: 'Bleu', hex: '#2864B7', sg: 'bleue', pl: 'bleues' },
  vert: { id: 'vert', nom: 'vert', titre: 'Vert', hex: '#2E8B57', sg: 'verte', pl: 'vertes' },
  jaune: { id: 'jaune', nom: 'jaune', titre: 'Jaune', hex: '#F2B33D', sg: 'jaune', pl: 'jaunes', texte: '#23324A' },
  violet: { id: 'violet', nom: 'violet', titre: 'Violet', hex: '#7754BC', sg: 'violette', pl: 'violettes' },
};
const IDS = Object.keys(COULEURS);
const SECTEURS = 8;
const MANCHES = 8;
// répartitions des 8 cases ; pour 3 ou 4 couleurs, la première est toujours la seule plus grande
const REPARTS = {
  2: [[5, 3], [6, 2], [7, 1], [4, 4]],
  3: [[4, 2, 2], [5, 2, 1], [4, 3, 1]],
  4: [[3, 2, 2, 1], [4, 2, 1, 1]],
};
const VOCAB = [
  { titre: 'Impossible', classe: 'rouge', dit: 'impossible' },
  { titre: 'Possible', classe: 'bleu', dit: 'possible' },
  { titre: 'Certain', classe: 'vert', dit: 'certain' },
];
const IDEE = "Quand la roue tourne, on ne peut pas prévoir où elle s'arrête. Mais on peut dire si c'est impossible, possible ou certain, et comparer les chances.";

const cases = (n, c) => `${n} case${n > 1 ? 's' : ''} ${n > 1 ? c.pl : c.sg}`;
const nbCases = (n) => `${n} case${n > 1 ? 's' : ''}`;

export default {
  id: 'roue-hasard',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.9, 9.5], [0, 2.9, 0]], couche: [[0, 2.8, 9.2], [0, 2.5, 0]] });

    const choisirDans = (t) => t[api.hasard(t.length)];
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- la roue (formes simples) : pied, dos, 8 cases égales, traits, moyeu, flèche fixe en haut
    const Y = 3.3, R = 1.5, D = (Math.PI * 2) / SECTEURS;
    const pied = new THREE.Mesh(new THREE.BoxGeometry(0.28, Y, 0.22), mat('#1F5B45'));
    pied.position.set(0, Y / 2, -0.22);
    pied.castShadow = true;
    const socle = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 0.9), mat('#1F5B45'));
    socle.position.set(0, 0.1, -0.22);
    socle.castShadow = socle.receiveShadow = true;
    scene.add(pied, socle);
    // Couronne de huit repères sur le pourtour fixe. Aucune mise ni récompense aléatoire.
    const repereRoue=[];
    for(let i=0;i<SECTEURS;i++){const a=i/SECTEURS*Math.PI*2;const m=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),new THREE.MeshBasicMaterial({color:'#e4c47f'}));m.position.set(Math.sin(a)*(R+.16),Y+Math.cos(a)*(R+.16),.12);scene.add(m);repereRoue.push(m);}

    const roue = new THREE.Group();
    roue.position.set(0, Y, 0);
    scene.add(roue);
    const dos = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.14, R + 0.14, 0.14, 56), mat('#23324A'));
    dos.rotation.set(Math.PI / 2, 0, 0);
    dos.castShadow = true;
    roue.add(dos);
    const disque = new THREE.Group();
    roue.add(disque);
    const parts = [];
    for (let i = 0; i < SECTEURS; i++) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(R, 20, i * D, D), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      m.position.set(0, 0, 0.08);
      disque.add(m);
      parts.push(m);
      const a = i * D;
      const trait = new THREE.Mesh(new THREE.BoxGeometry(R, 0.05, 0.02), mat('#FFF8EC'));
      trait.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0.1);
      trait.rotation.set(0, 0, a);
      disque.add(trait);
    }
    const moyeu = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 24), mat('#FFF8EC'));
    moyeu.rotation.set(Math.PI / 2, 0, 0);
    moyeu.position.set(0, 0, 0.12);
    disque.add(moyeu);
    const fleche = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), mat('#E8731A'));
    fleche.rotation.set(0, 0, Math.PI);
    fleche.position.set(0, R + 0.12, 0.22);
    fleche.castShadow = true;
    roue.add(fleche);

    const colorer = (secteurs) => {
      secteurs.forEach((id, i) => parts[i].material.color.set(COULEURS[id].hex));
      disque.scale.setScalar(0.88);
      api.tween(disque.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
    };

    /** Lance la roue : elle s'arrête sur une case au hasard (toutes les cases ont la même taille). Renvoie la case. */
    const lancer = async () => {
      const k = api.hasard(SECTEURS);
      const centre = (k + 0.5) * D + (Math.random() - 0.5) * D * 0.6;
      const cur = disque.rotation.z;
      let t = Math.PI / 2 - centre; // la flèche est en haut (angle π/2)
      while (t > cur - 6 * Math.PI) t -= 2 * Math.PI;
      await api.tween(disque.rotation, { z: t }, 2.4, 'sortie');
      return k;
    };

    // ---------- Renardeau et un petit compagnon
    renard.groupe.position.set(1.25, 0, 1.6);
    renard.groupe.scale.setScalar(0.8);
    renard.groupe.rotation.set(0, -0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poussin', { taille: 0.6, position: [-1.3, 0, 1.6], tourne: 0.35, toucher: true });

    // ---------- les manches (réponses calculées à partir des cases de la roue)
    const roueDe = (ids, nombres) => api.melanger(ids.flatMap((id, i) => Array(nombres[i]).fill(id)));

    function vocab(rep) {
      const pal = api.melanger(IDS);
      if (rep === 'impossible') {
        const k = 2 + api.hasard(2);
        const nombres = choisirDans(REPARTS[k]);
        const c = COULEURS[pal[k]];
        return {
          secteurs: roueDe(pal.slice(0, k), nombres), choix: VOCAB, bon: 0,
          texte: `Tomber sur le ${c.nom} : impossible, possible ou certain ?`,
          explication: `Il n'y a aucune case ${c.sg} : c'est impossible.`,
        };
      }
      if (rep === 'possible') {
        const k = 2 + api.hasard(2);
        const nombres = choisirDans(REPARTS[k]);
        const j = api.hasard(k);
        const c = COULEURS[pal[j]];
        return {
          secteurs: roueDe(pal.slice(0, k), nombres), choix: VOCAB, bon: 1,
          texte: `Tomber sur le ${c.nom} : impossible, possible ou certain ?`,
          explication: `Il y a ${cases(nombres[j], c)} sur 8 : c'est possible, mais pas certain.`,
        };
      }
      if (api.hasard(2) === 0) {
        const c = COULEURS[pal[0]];
        return {
          secteurs: Array(SECTEURS).fill(c.id), choix: VOCAB, bon: 2,
          texte: `Tomber sur le ${c.nom} : impossible, possible ou certain ?`,
          explication: `Les 8 cases sont ${c.pl} : c'est certain.`,
        };
      }
      const [a, b] = [COULEURS[pal[0]], COULEURS[pal[1]]];
      return {
        secteurs: roueDe([a.id, b.id], choisirDans(REPARTS[2])), choix: VOCAB, bon: 2,
        texte: `Tomber sur le ${a.nom} ou le ${b.nom} : impossible, possible ou certain ?`,
        explication: `Toutes les cases sont ${a.pl} ou ${b.pl} : c'est certain.`,
      };
    }

    function comparer() {
      const k = 3 + api.hasard(2);
      const nombres = choisirDans(REPARTS[k]);
      const dans = api.melanger(IDS).slice(0, k);
      const max = COULEURS[dans[0]];
      const ordre = api.melanger(dans.map((id, i) => ({ c: COULEURS[id], n: nombres[i] })));
      return {
        secteurs: roueDe(dans, nombres),
        choix: ordre.map((o) => ({ titre: o.c.titre, couleur: o.c, dit: `le ${o.c.nom}` })),
        bon: ordre.findIndex((o) => o.c === max),
        texte: 'Quelle couleur a le plus de chances ?',
        explication: `Le ${max.nom} a ${nombres[0]} cases sur 8 : c'est lui qui a le plus de chances.`,
        erreur: (i) => `Le ${ordre[i].c.nom} n'a que ${nbCases(ordre[i].n)}. Le ${max.nom} en a ${nombres[0]} : il a plus de chances.`,
      };
    }

    function duo(egal) {
      const [a, b] = api.melanger(IDS).slice(0, 2).map((id) => COULEURS[id]);
      const [na, nb] = egal ? [4, 4] : api.melanger(choisirDans([[6, 2], [7, 1], [5, 3]]));
      const grand = na > nb ? a : b, petit = na > nb ? b : a;
      return {
        secteurs: roueDe([a.id, b.id], [na, nb]),
        choix: [
          { titre: a.titre, couleur: a, dit: `le ${a.nom}` },
          { titre: b.titre, couleur: b, dit: `le ${b.nom}` },
          { titre: 'Autant', classe: 'encre', dit: 'autant' },
        ],
        bon: egal ? 2 : na > nb ? 0 : 1,
        texte: `Le ${a.nom} ou le ${b.nom} : qui a le plus de chances ?`,
        explication: egal
          ? `Le ${a.nom} et le ${b.nom} ont 4 cases chacun : autant de chances, une chance sur deux.`
          : `Deux couleurs, mais pas une chance sur deux : le ${grand.nom} a ${Math.max(na, nb)} cases sur 8, le ${petit.nom} seulement ${Math.min(na, nb)}.`,
      };
    }

    const reps = api.melanger(['impossible', 'possible', 'certain', choisirDans(['impossible', 'possible', 'certain'])]);
    const duos = api.melanger([true, false]);
    const PLAN = [
      () => vocab(reps[0]), comparer, () => vocab(reps[1]), () => duo(duos[0]),
      () => vocab(reps[2]), comparer, () => vocab(reps[3]), () => duo(duos[1]),
    ];

    let manche = -1, juste = 0, ouvert = false, fini = false, q = null,reprise=false,reprises=0;
    const exposer = () => {
      window.__roueHasard = { ouvert, fini, manche, bon: q ? q.bon : -1, choix: q ? q.choix.length : 0,reprise,reprises,repereRoue:repereRoue.length };
    };

    api.touchable(renard.groupe, () => {
      if (ouvert && q) { api.dire(q.texte); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });
    api.boutons([]);

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      exposer();
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} bonne${s} réponse${s} sur ${MANCHES}. On ne prévoit pas le hasard, mais on compare les chances !`);
    };

    const afficherChoix=()=>{
      const els = api.boutons(q.choix.map((c, i) => ({ html: `<span style="display:block;font-size:clamp(15px,4.7vw,23px);line-height:1.04;overflow-wrap:anywhere">${c.titre}</span>`, classe: `${c.classe || ''} texte`, action: () => choisir(i) })));
      els.forEach((el, i) => {
        const c = q.choix[i].couleur;
        if (c) { el.style.background = c.hex; el.style.color = c.texte || '#FFFFFF'; }
      });
    };
    const nouvelle=()=>{manche++;reprise=false;if(manche>=MANCHES)return finir();q=PLAN[manche]();colorer(q.secteurs);afficherChoix();
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} · avant de lancer`);
      hud.question(q.texte);
      api.dire(q.texte);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.temps((manche + 1) / MANCHES);
      let pause;
      if (i === q.bon) {
        if(!reprise)hud.score(++juste);else reprises++;
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(q.explication);
        api.dire(`Bravo ! ${q.explication}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        api.etinceler(new THREE.Vector3(0, Y + R + 0.3, 0.4));
        pause = 3.4;
      } else {
        const t = q.erreur ? q.erreur(i) : `Pas tout à fait. ${q.explication}`;
        hud.bandeau(`Réponse : ${q.choix[q.bon].titre}`, '#C0392B', 1800);
        hud.question(t);
        api.dire(t);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(false);
        if(!reprise){reprise=true;api.apres(4,()=>{hud.question('Réessaie : '+q.texte);api.dire('Compte les secteurs puis réessaie.');afficherChoix();ouvert=true;exposer();});return;}
        pause = 5;
      }
      api.apres(pause, async () => {
        hud.consigne('La roue tourne… on ne peut pas prévoir !');
        api.jouer('Listening_Gesture');
        const k = await lancer();
        const c = COULEURS[q.secteurs[k]];
        hud.bandeau(`La roue : ${c.nom}`, c.id === 'jaune' ? '#23324A' : c.hex, 1400);
        api.etinceler(new THREE.Vector3(0, Y + R, 0.4), c.hex);
        api.jouer('Idle_11');
        api.apres(1.8, nouvelle);
      });
    };

    // ---------- présentation : une roue d'essai tourne pendant que Renardeau explique
    hud.consigne('La roue du hasard');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`La roue du hasard ! ${IDEE}`);
    colorer(roueDe(['rouge', 'bleu', 'vert', 'jaune'], [2, 2, 2, 2]));
    exposer();
    api.apres(1.2, () => { void lancer(); });
    api.apres(7, nouvelle);

    return () => {};
  },
};
