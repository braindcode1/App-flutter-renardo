// jeux/gare-des-temps.js
// Jeu — La gare des temps (français, leçon 114 « Hier, aujourd'hui, demain : les temps du verbe »).
// Un train arrive en gare avec une phrase. Son verbe est écrit sur le wagon. L'enfant envoie le train sur le bon quai :
// Hier (passé : imparfait ou passé composé), Aujourd'hui (présent) ou Demain (futur).
// La réponse vient du temps de chaque phrase, noté dans les données. Une erreur est toujours expliquée.
// Pas de chrono, pas de vies. Le train, les rails et les quais sont des formes simples three.js. La montre est un objet animé officiel.

export const PHRASES = [
  // présent → Aujourd'hui
  { p: 'Je joue au ballon.', v: 'joue', t: 'present' },
  { p: 'La petite fille veut boire un chocolat.', v: 'veut', t: 'present' },
  { p: 'Les petits garçons veulent boire un chocolat.', v: 'veulent', t: 'present' },
  { p: 'Nous faisons un gâteau.', v: 'faisons', t: 'present' },
  { p: 'Tu prends le bus.', v: 'prends', t: 'present' },
  { p: 'Ils vont à la piscine.', v: 'vont', t: 'present' },
  { p: 'Je vois un arc-en-ciel.', v: 'vois', t: 'present' },
  // imparfait → Hier
  { p: 'Je jouais au ballon.', v: 'jouais', t: 'imparfait' },
  { p: 'Tu faisais un dessin.', v: 'faisais', t: 'imparfait' },
  { p: 'Nous allions au parc.', v: 'allions', t: 'imparfait' },
  { p: 'Il voulait un chocolat.', v: 'voulait', t: 'imparfait' },
  { p: 'Elles venaient à pied.', v: 'venaient', t: 'imparfait' },
  { p: "Je pouvais grimper à l'arbre.", v: 'pouvais', t: 'imparfait' },
  // passé composé → Hier
  { p: "J'ai joué au ballon.", v: 'ai joué', t: 'pc', aux: 'avoir' },
  { p: "J'ai voulu boire un chocolat.", v: 'ai voulu', t: 'pc', aux: 'avoir' },
  { p: 'Il a pris le train.', v: 'a pris', t: 'pc', aux: 'avoir' },
  { p: 'Tu as vu un lapin.', v: 'as vu', t: 'pc', aux: 'avoir' },
  { p: 'Papa a dit merci.', v: 'a dit', t: 'pc', aux: 'avoir' },
  { p: 'Nous sommes allés à la ferme.', v: 'sommes allés', t: 'pc', aux: 'être' },
  { p: 'Elle est venue chez moi.', v: 'est venue', t: 'pc', aux: 'être' },
  // futur → Demain
  { p: 'Je jouerai au ballon.', v: 'jouerai', t: 'futur' },
  { p: 'Tu feras un gâteau.', v: 'feras', t: 'futur' },
  { p: 'Nous irons à la mer.', v: 'irons', t: 'futur' },
  { p: 'Il pourra venir avec nous.', v: 'pourra', t: 'futur' },
  { p: 'Elles verront la neige.', v: 'verront', t: 'futur' },
  { p: 'Je prendrai le train.', v: 'prendrai', t: 'futur' },
  { p: 'Vous direz merci.', v: 'direz', t: 'futur' },
];
// le quai de chaque temps : 0 = Hier, 1 = Aujourd'hui, 2 = Demain
export const QUAI_DU_TEMPS = { imparfait: 0, pc: 0, present: 1, futur: 2 };
const QUAIS = [
  { x: -2.2, nom: 'Hier', sous: 'passé', couleur: '#7754BC', classe: 'violet texte' },
  { x: 0, nom: "Aujourd'hui", sous: 'présent', couleur: '#E8731A', classe: 'texte' },
  { x: 2.2, nom: 'Demain', sous: 'futur', couleur: '#2864B7', classe: 'bleu texte' },
];
const MANCHES = 8;
const ZF = 2.3; // voie d'arrivée, devant les quais
const ZQ = -1.4; // bout des voies, au pied des quais
const IDEE = "Le verbe change selon le moment de l'action. Hier, c'est le passé, aujourd'hui le présent, demain le futur.";

/** L'explication, toujours vraie, calculée à partir du temps de la phrase. */
export function explication(ph) {
  const v = `« ${ph.v} »`;
  if (ph.t === 'present') return `${v} : c'est le présent. L'action se passe maintenant : quai Aujourd'hui.`;
  if (ph.t === 'imparfait') return `${v} : c'est l'imparfait, un temps du passé : quai Hier.`;
  if (ph.t === 'pc') return `${v} : c'est le passé composé, deux mots : ${ph.aux} puis le verbe. C'est du passé : quai Hier.`;
  return `${v} : c'est le futur. L'action viendra plus tard : quai Demain.`;
}

export function trainsEquilibres(melange){return melange(['present','imparfait','futur'].flatMap(t=>melange(PHRASES.filter(p=>p.t===t)).slice(0,2)).concat(['avoir','être'].map(aux=>melange(PHRASES.filter(p=>p.t==='pc'&&p.aux===aux))[0])));}
export default {
  id: 'gare-des-temps',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 6.5, 13.5], [0, 1.2, -0.5]], couche: [[0, 5, 12.5], [0, 1.2, -0.5]] });

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    /** Panneau de texte dessiné dans un canvas ; `panneau.userData.ecrire([lignes])` le réécrit. */
    function panneau(l, h, fond, couleur) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round((512 * h) / l);
      const g = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex }));
      m.userData.ecrire = (lignes) => {
        g.fillStyle = fond;
        g.fillRect(0, 0, c.width, c.height);
        g.fillStyle = couleur;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const deux = lignes.length > 1;
        lignes.forEach((t, k) => {
          let px = Math.round(c.height * (deux ? (k === 0 ? 0.46 : 0.3) : 0.6));
          const police = () => `800 ${px}px "Nunito", "Arial Rounded MT Bold", Arial, sans-serif`;
          g.font = police();
          while (g.measureText(t).width > c.width * 0.9 && px > 12) { px -= 2; g.font = police(); }
          const y = deux ? (k === 0 ? c.height * 0.38 : c.height * 0.78) : c.height * 0.53;
          g.fillText(t, c.width / 2, y);
        });
        tex.needsUpdate = true;
      };
      return m;
    }

    // ---------- rails : deux rails gris et des traverses en bois
    function voie(x1, z1, x2, z2) {
      const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
      const g = new THREE.Group();
      g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
      g.rotation.set(0, Math.atan2(-dz, dx), 0);
      const lit = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.15), mat('#D9CDB8'));
      lit.rotation.set(-Math.PI / 2, 0, 0);
      lit.position.set(0, 0.008, 0);
      lit.receiveShadow = true;
      g.add(lit);
      for (let k = -L / 2 + 0.2; k < L / 2; k += 0.45) {
        const t = boite(0.16, 0.05, 0.9, '#8a5a33');
        t.position.set(k, 0.03, 0);
        g.add(t);
      }
      for (const s of [-0.32, 0.32]) {
        const r = boite(L, 0.06, 0.07, '#6b7280');
        r.position.set(0, 0.08, s);
        g.add(r);
      }
      scene.add(g);
    }
    voie(-9, ZF, 1.8, ZF);
    const butoir = boite(0.25, 0.5, 1.0, '#C0392B');
    butoir.position.set(1.9, 0.25, ZF);
    scene.add(butoir);
    for (const q of QUAIS) voie(0, ZF, q.x, ZQ);

    // ---------- quais : plateforme, poteaux et grand panneau
    const panneaux = QUAIS.map((q) => {
      const quai = boite(1.9, 0.4, 1.6, '#D9CDB8');
      quai.position.set(q.x, 0.2, -2.4);
      const bord = boite(1.9, 0.06, 0.14, '#F2B33D');
      bord.position.set(q.x, 0.42, -1.65);
      scene.add(quai, bord);
      for (const s of [-0.75, 0.75]) {
        const poteau = boite(0.1, 1.9, 0.1, '#23324A');
        poteau.position.set(q.x + s, 1.35, -3.0);
        scene.add(poteau);
      }
      const support = new THREE.Group();
      support.position.set(q.x, 2.35, -2.95);
      const cadre = boite(1.95, 0.85, 0.08, '#23324A');
      const vue = panneau(1.85, 0.75, q.couleur, '#FFF8EC');
      vue.position.set(0, 0, 0.05);
      vue.userData.ecrire([q.nom, q.sous]);
      support.add(cadre, vue);
      scene.add(support);
      return support;
    });

    // Halle de gare : verrière, poteaux, horloge du hall et feux d'aiguillage.
    const hall=boite(7.5,.18,2.8,'#334958');hall.position.set(0,3.7,-3.15);scene.add(hall);
    const bande=boite(7.5,.29,.12,'#BEA677');bande.position.set(0,3.52,-1.76);scene.add(bande);
    for(const x of [-3.35,3.35]){const col=boite(.16,3.5,.16,'#516979');col.position.set(x,1.75,-1.9);scene.add(col);}
    const signal=QUAIS.map(q=>{const t=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),new THREE.MeshLambertMaterial({color:'#BFC9D1'}));t.position.set(q.x,3.02,-2.8);scene.add(t);return t;});
    // ---------- le train (locomotive + wagon), dessiné en code ; il regarde vers +x
    const train = new THREE.Group();
    const loco = boite(1.2, 0.7, 0.8, '#C0392B');
    loco.position.set(0.75, 0.6, 0);
    const cabine = boite(0.5, 0.55, 0.8, '#23324A');
    cabine.position.set(0.4, 1.22, 0);
    const cheminee = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.4, 16), mat('#23324A'));
    cheminee.position.set(1.15, 1.15, 0);
    cheminee.castShadow = true;
    const wagon = boite(1.5, 0.8, 0.85, '#2E8B57');
    wagon.position.set(-0.75, 0.65, 0);
    const toit = boite(1.6, 0.08, 0.95, '#1F5B45');
    toit.position.set(-0.75, 1.09, 0);
    const ecriteau = panneau(1.35, 0.55, '#FFF8EC', '#23324A');
    ecriteau.position.set(-0.75, 0.66, 0.43);
    ecriteau.userData.ecrire(['?']);
    train.add(loco, cabine, cheminee, wagon, toit, ecriteau);
    const roues = [];
    for (const x of [-1.25, -0.25, 0.35, 1.15]) {
      for (const z of [-0.42, 0.42]) {
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16), mat('#23324A'));
        r.rotation.set(Math.PI / 2, 0, 0);
        r.position.set(x, 0.2, z);
        train.add(r);
        roues.push(r);
      }
    }
    train.visible = false;
    scene.add(train);
    let roule = false;

    // ---------- Renardeau et la montre (objet animé officiel, compagnon)
    renard.groupe.position.set(2.3, 0, 3.7);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, -0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const montre = await api.objet('montre', { taille: 0.8, position: [-2.3, 0, 3.7], tourne: 0.35, toucher: true });

    const tirage=trainsEquilibres(api.melanger);
    let manche = -1, juste = 0, ouvert = false, bon = -1, fini = false;

    const exposer = () => { window.__gareDesTemps = { ouvert, manche, bon, fini, phrase:tirage[manche], tirage, points:panneaux.map(p=>{const v=p.position.clone().project(camera);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];}) }; };
    panneaux.forEach((p,i)=>api.touchable(p,()=>choisir(i)));

    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(tirage[manche].p); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    api.boutons(QUAIS.map((q, i) => ({ html: q.nom, classe: q.classe, action: () => choisir(i), touche: String(i + 1) })));

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne('');
      hud.question(null);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} train${s} sur le bon quai, sur ${MANCHES}. Le verbe change selon le moment : passé, présent, futur !`);
    };

    const nouvelle = async () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const ph = tirage[manche];
      signal.forEach(t=>t.material.color.set("#BFC9D1"));
      ecriteau.userData.ecrire([ph.v]);
      train.scale.set(1, 1, 1);
      train.rotation.set(0, 0, 0);
      train.position.set(-8, 0, ZF);
      train.visible = true;
      hud.consigne(`Train ${manche + 1} / ${MANCHES} : quel moment ?`);
      hud.question(ph.p);
      roule = true;
      await api.tween(train.position, { x: 0 }, 1.8, 'sortie');
      roule = false;
      api.dire(ph.p);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      bon = QUAI_DU_TEMPS[ph.t];
      ouvert = true;
      exposer();
    };

    /** Le train part de la gare vers le quai q. */
    async function allerAuQuai(q) {
      const dx = QUAIS[q].x, dz = ZQ - ZF, L = Math.hypot(dx, dz), k = (L - 1.5) / L;
      roule = true;
      api.tween(train.rotation, { y: Math.atan2(-dz, dx) }, 0.6, 'entreeSortie');
      await api.tween(train.position, { x: dx * k, z: ZF + dz * k }, 1.4, 'entreeSortie');
      roule = false;
    }

    async function choisir(i) {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const ph = tirage[manche];
      const bien = i === bon;
      signal[bon].material.color.set("#2E8B57");if(!bien)signal[i].material.color.set("#C0392B");
      const expl = explication(ph);
      hud.temps((manche + 1) / MANCHES);
      hud.question(expl);
      montre?.reagir(bien);
      if (bien) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        api.dire(`Bravo ! ${expl}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      } else {
        const p = panneaux[i];
        api.tween(p.rotation, { z: 0.15 }, 0.12, 'sortie').then(() => api.tween(p.rotation, { z: 0 }, 0.6, 'elastique'));
        hud.bandeau(`C'était ${QUAIS[bon].nom}`, '#C0392B', 2200);
        api.dire(`Pas tout à fait. ${expl}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      }
      await allerAuQuai(bon);
      const p = panneaux[bon];
      api.tween(p.position, { y: 2.6 }, 0.2, 'sortie').then(() => api.tween(p.position, { y: 2.35 }, 0.4, 'rebond'));
      if (bien) api.etinceler(new THREE.Vector3(QUAIS[bon].x, 2.4, -2.7));
      api.apres(bien ? 3.2 : 4.6, async () => {
        await api.tween(train.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.4, 'entreeSortie');
        train.visible = false;
        void nouvelle();
      });
    }

    hud.consigne('Envoie chaque train sur le bon quai.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`La gare des temps ! ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      if (roule) for (const r of roues) r.rotation.y += dt * 9;
    };
  },
};
