// jeux/ronde-des-mois.js
// Jeu — La ronde des mois (matière : le temps, après la leçon « Le calendrier »).
// Douze stands forment une ronde sur une place, de janvier à décembre, dans le sens des aiguilles d'une montre.
// Manches 1 à 4 : quatre mois manquent (« ? »). L'enfant les replace dans l'ordre en choisissant le bon nom.
// Manches 5 à 8 : un mois brille, l'enfant trouve le mois juste avant ou juste après (avec le passage
// décembre → janvier). Les réponses sont calculées par le code. Une erreur est toujours expliquée.
// Pas de chrono, pas de vies. Les stands, flèches et la place sont dessinés en code ; seuls Renardeau et la
// montre (objet animé officiel) sont des modèles.
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const TEINTES = ['#2864B7', '#2E8B57', '#F2B33D', '#E8731A'];
const couleur = (i) => TEINTES[Math.floor(((i + 1) % 12) / 3)];
export const mod = (n) => ((n % 12) + 12) % 12;
const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const POLICE = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';
const NB1 = 4;
const NB2 = 4;
const TOTAL = NB1 + NB2;
const IDEE = 'Une année a 12 mois, de janvier à décembre. Après décembre, une nouvelle année commence en janvier.';
const COUL = ['bleu', 'vert', 'violet', ''];

export function choisirManquants(melange){
  // Un mois par groupe de trois; aucun voisin direct, y compris au changement d'année.
  const valides=[];
  for(const a of [11,0,1])for(const b of [2,3,4])for(const c of [5,6,7])for(const d of [8,9,10]){
    const t=[a,b,c,d];if(!t.some(x=>t.some(y=>mod(x-y)===1)))valides.push(t.sort((x,y)=>x-y));
  }
  return melange(valides)[0];
}
export function questionsAvantApres(melange){
  const x=melange([1,2,3,4,5,6,7,8,9,10]).slice(0,2);
  return melange([{x:x[0],sens:'avant'},{x:x[1],sens:'après'},{x:11,sens:'après'},{x:0,sens:'avant'}]);
}
export default {
  id: 'ronde-des-mois',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 11.5, 4.6], [0, 0, -0.5]], couche: [[0, 10, 6.5], [0, 0, -0.3]] });

    // ---------- la place
    const RX = 2.25, RZ = 3.3;
    const place = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshLambertMaterial({ color: '#F1D9A7' }));
    place.rotation.set(-Math.PI / 2, 0, 0);
    place.scale.set(3.4, 4.5, 1);
    place.position.set(0, 0.01, 0);
    place.receiveShadow = true;
    scene.add(place);

    // Anneau saisonnier en mosaïque et bordure de la place : les quatre saisons restent identifiables.
    for(let i=0;i<48;i++){
      const a=i/48*Math.PI*2;
      const dalle=new THREE.Mesh(new THREE.BoxGeometry(.37,.035,.23),new THREE.MeshLambertMaterial({color:couleur(Math.round(i/4)%12)}));
      dalle.position.set(3.0*Math.sin(a),.035,-4.05*Math.cos(a));dalle.rotation.y=-a;scene.add(dalle);
    }
    const centre=new THREE.Mesh(new THREE.CylinderGeometry(.68,.75,.09,32), new THREE.MeshLambertMaterial({color:'#E8C06F'}));centre.position.set(0,.045,.3);scene.add(centre);
    // douze places réparties à égale distance sur une ellipse (janvier en haut, puis vers la droite)
    const places = (() => {
      const N = 1440, pts = [], cum = [0];
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        pts.push([RX * Math.sin(a), -RZ * Math.cos(a)]);
        if (i) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      }
      const total = cum[N];
      return Array.from({ length: 12 }, (_, k) => {
        const cible = (k / 12) * total;
        let i = 0;
        while (i < N && cum[i] < cible) i++;
        return pts[i];
      });
    })();

    // ---------- les stands : un socle de couleur et un pupitre incliné vers la caméra
    const stands = places.map(([x, z], i) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.18, 0.86), new THREE.MeshLambertMaterial({ color: couleur(i) }));
      base.position.set(0, 0.09, 0);
      base.castShadow = true;
      base.receiveShadow = true;
      const pupitre = new THREE.Group();
      pupitre.position.set(0, 0.34, 0);
      pupitre.rotation.set(-Math.PI / 2 + 0.42, 0, 0);
      const dos = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.8, 0.05), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      dos.position.set(0, 0, -0.03);
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 314;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.76), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.set(0, 0, 0.002);
      pupitre.add(dos, face);
      g.add(base, pupitre);
      g.position.set(x, 0, z);
      scene.add(g);
      return { i, x, z, groupe: g, c, tex, vide: false, actif: false };
    });

    /** Écrit le panneau d'un stand : numéro du mois dans le bandeau, nom (ou « ? ») au milieu. */
    const ecrire = (s, vide) => {
      const g = s.c.getContext('2d');
      const W = 512, H = 314, B = 78;
      g.clearRect(0, 0, W, H);
      g.fillStyle = vide ? '#DDD7CC' : '#FFF8EC';
      g.fillRect(0, 0, W, H);
      g.fillStyle = vide ? '#9AA3AF' : couleur(s.i);
      g.fillRect(0, 0, W, B);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = !vide && couleur(s.i) === '#F2B33D' ? '#23324A' : '#FFFFFF';
      g.font = `800 56px ${POLICE}`;
      g.fillText(String(s.i + 1) + ' · ' + ['HIVER','PRINTEMPS','ÉTÉ','AUTOMNE'][Math.floor(((s.i+1)%12)/3)], W / 2, B / 2 + 3, W-16);
      const texte = vide ? '?' : Cap(MOIS[s.i]);
      let t = vide ? 170 : 120;
      g.font = `800 ${t}px ${POLICE}`;
      while (g.measureText(texte).width > W - 40 && t > 40) {
        t -= 4;
        g.font = `800 ${t}px ${POLICE}`;
      }
      g.fillStyle = vide ? '#7754BC' : '#23324A';
      g.fillText(texte, W / 2, B + (H - B) / 2 + 6);
      s.tex.needsUpdate = true;
      s.vide = vide;
    };

    // ---------- petites flèches au sol : le sens de la ronde (décembre → janvier compris)
    const flecheGeo = new THREE.ConeGeometry(0.13, 0.34, 3);
    const flecheMat = new THREE.MeshLambertMaterial({ color: '#1F5B45' });
    for (let k = 0; k < 12; k++) {
      const a = places[k], b = places[(k + 1) % 12];
      const o = new THREE.Group();
      o.position.set(((a[0] + b[0]) / 2) * 0.76, 0.12, ((a[1] + b[1]) / 2) * 0.76);
      o.rotation.set(0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0);
      const cone = new THREE.Mesh(flecheGeo, flecheMat);
      cone.rotation.set(Math.PI / 2, 0, 0);
      o.add(cone);
      scene.add(o);
    }

    // ---------- halos : or pour le stand de la question, vert pour la réponse
    const halo = (c) => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.0, 48), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthWrite: false }));
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.scale.set(1, 0.78, 1);
      m.position.set(0, 0.03, 0);
      m.visible = false;
      scene.add(m);
      return m;
    };
    const haloQ = halo('#F2B33D');
    const haloR = halo('#2E8B57');

    // ---------- Renardeau au centre, la montre à côté de lui
    renard.groupe.position.set(0, 0, 0.3);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const montre = await api.objet('montre', { taille: 0.6, position: [-1.1, 0, 1.25], tourne: 0.4, toucher: true });

    // ---------- le tirage
    const manquants=choisirManquants(api.melanger);
    const q2=questionsAvantApres(api.melanger);

    stands.forEach((s) => ecrire(s, manquants.includes(s.i)));

    let m = -1, juste = 0, ouvert = false, bonChoix = -1, courant = null, tour = false, t = 0;

    const ecran = (v) => {
      const p = v.clone().project(camera);
      return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window.__rondeDesMois = {
        ouvert, manche: m, phase: m < NB1 ? 1 : 2, bon: ouvert ? bonChoix : -1, score: juste, manquants:[...manquants], q2, courant,
        stands: stands.map((s) => ecran(new THREE.Vector3(s.x, 0.35, s.z))),
      };
    };
    const sansEspace = (x) => x.replace(/\u00a0/g, ' ');

    const remplir = (s) => {
      ecrire(s, false);
      s.groupe.scale.setScalar(0.6);
      api.tween(s.groupe.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      api.etinceler(new THREE.Vector3(s.x, 0.7, s.z), couleur(s.i));
    };

    const faireLeTour = () => {
      api.boutons([]);
      hud.bandeau('La ronde est complète !', '#2E8B57', 1600);
      const texte = 'Les 12 mois sont en place. Maintenant\u00a0: juste avant, ou juste après\u00a0?';
      hud.consigne('Avant ou après\u00a0?');
      hud.question(texte);
      api.dire(sansEspace(texte));
      api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
      stands.forEach((s, i) => api.apres(0.3 + i * 0.22, () => {
        s.groupe.scale.setScalar(1.2);
        api.tween(s.groupe.scale, { x: 1, y: 1, z: 1 }, 0.4, 'sortie');
        api.etinceler(new THREE.Vector3(s.x, 0.7, s.z), couleur(i));
      }));
    };

    const finir = () => {
      haloQ.visible = false;
      haloR.visible = false;
      stands.forEach((s) => { s.actif = false; });
      api.boutons([]);
      hud.consigne('');
      const pl = juste > 1 ? 's' : '';
      const phrase = `${juste} bonne${pl} réponse${pl} sur ${TOTAL}. Une année a 12 mois, de janvier à décembre, puis elle recommence\u00a0!`;
      hud.question(phrase);
      api.dire(sansEspace(phrase));
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      montre?.jouer('Danse');
      exposer();
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, sansEspace(phrase));
    };

    const nouvelle = () => {
      m++;
      haloQ.visible = false;
      haloR.visible = false;
      stands.forEach((s) => { s.actif = false; });
      if (m === NB1 && !tour) {
        tour = true;
        m--;
        exposer();
        faireLeTour();
        api.apres(6, nouvelle);
        return;
      }
      if (m >= TOTAL) return finir();
      let choix, bon, texte, cible;
      if (m < NB1) {
        const k = manquants[m];
        cible = k;
        bon = k;
        texte = `Quel mois manque entre ${MOIS[mod(k - 1)]} et ${MOIS[mod(k + 1)]}\u00a0?`;
        choix = [k, ...api.melanger([k - 2, k + 2, k - 3, k + 3].map(mod)).slice(0, 3)];
        courant = { phase: 1, k, bon };
      } else {
        const q = q2[m - NB1];
        const pas = q.sens === 'avant' ? -1 : 1;
        bon = mod(q.x + pas);
        const opp = mod(q.x - pas);
        cible = q.x;
        texte = `Quel mois vient juste ${q.sens} ${MOIS[q.x]}\u00a0?`;
        choix = [bon, opp, mod(bon + pas), mod(opp - pas)];
        courant = { phase: 2, x: q.x, sens: q.sens, bon, opp };
      }
      choix = api.melanger(choix);
      bonChoix = choix.indexOf(bon);
      courant.texte = texte;
      const s = stands[cible];
      s.actif = true;
      haloQ.position.set(s.x, 0.03, s.z);
      haloQ.visible = true;
      hud.consigne(m < NB1 ? `Remets les mois dans l'ordre — ${m + 1} / ${TOTAL}` : `Avant ou après\u00a0? — ${m + 1} / ${TOTAL}`);
      hud.question(texte);
      api.dire(sansEspace(texte));
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons(choix.map((c, i) => ({ html: Cap(MOIS[c]), classe: `${COUL[i]} texte`.trim(), action: () => repondre(c), touche:String(i+1) })));
      exposer();
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const repondre = (c) => {
      if (!ouvert || !courant) return;
      ouvert = false;
      exposer();
      api.boutons([]);
      const bien = c === courant.bon;
      const b = stands[courant.bon];
      hud.temps((m + 1) / TOTAL);
      let phrase;
      if (courant.phase === 1) {
        const k = courant.k, av = MOIS[mod(k - 1)], ap = MOIS[mod(k + 1)];
        remplir(stands[k]);
        if (bien) phrase = `Oui\u00a0! Après ${av} vient ${MOIS[k]}, puis ${ap}.`;
        else {
          const d = mod(c - k) > 6 ? 'avant' : 'après';
          phrase = `${Cap(MOIS[c])} vient ${d} ${d === 'avant' ? av : ap}. Entre ${av} et ${ap}, c'est ${MOIS[k]}.`;
        }
      } else {
        const { x, sens } = courant;
        haloR.position.set(b.x, 0.03, b.z);
        haloR.visible = true;
        b.actif = true;
        const rond = x === 11 && sens === 'après' ? ' Après décembre, une nouvelle année commence en janvier.'
          : x === 0 && sens === 'avant' ? " Avant janvier, c'est décembre de l'année d'avant." : '';
        const rappel = `Juste ${sens} ${MOIS[x]}, c'est ${MOIS[courant.bon]}.${rond}`;
        if (bien) phrase = `Oui\u00a0! ${rappel}`;
        else if (c === courant.opp) phrase = `${Cap(MOIS[c])} vient juste ${sens === 'avant' ? 'après' : 'avant'} ${MOIS[x]}. ${rappel}`;
        else phrase = `${Cap(MOIS[c])} est un peu plus loin. ${rappel}`;
      }
      hud.question(phrase);
      api.dire(sansEspace(phrase));
      if (bien) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        api.etinceler(new THREE.Vector3(b.x, 0.8, b.z));
        api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        montre?.reagir(true);
        api.apres(4.2, nouvelle);
      } else {
        hud.bandeau(`C'était ${Cap(MOIS[courant.bon])}`, '#C0392B', 2000);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        montre?.reagir(false);
        api.apres(6.5, nouvelle);
      }
      exposer();
    };

    api.touchable(renard.groupe, () => {
      if (ouvert && courant) {
        api.dire(sansEspace(courant.texte));
        api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
      }
    });

    hud.consigne('La ronde des mois');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.boutons([]);
    api.dire(`La ronde des mois ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      t += dt;
      for (const s of stands) s.groupe.position.setY(s.actif ? 0.08 + 0.08 * Math.sin(t * 5) : 0);
      haloQ.material.opacity = 0.6 + 0.35 * Math.sin(t * 6);
    };
  },
};
