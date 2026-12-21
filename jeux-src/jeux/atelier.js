// Jeu — L'atelier : joue le petit jeu qu'un enfant a fabriqué dans « Mon atelier de jeux » (application Flutter).
// Tout vient de api.config, écrit par l'enfant sur le téléphone : { modele, titre, image, questions | elements }.
//   modele 'vraifaux' : questions = [{ phrase, vrai }]                 → les portes du vrai et du faux (comme « portes »)
//   modele 'quiz'     : questions = [{ question, bonne, mauvaises: [a, b] }] → trois panneaux à toucher
//   modele 'ordre'    : elements = ['le plus tôt', …, 'le plus tard']   → des cartes à remettre dans l'ordre
// Les textes de l'enfant ne sont jamais interprétés comme du HTML (textContent et dessins sur toile seulement).
// Ce jeu ne compte pour aucune leçon : l'application ne garde ni étoiles ni record pour lui.
// L'image de couverture est un fichier de l'application (/images/<nom>.webp) ; une couleur la remplace si besoin.
const MAX = 80, MAX_COURT = 40, MAX_TITRE = 30;
const propre = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

/** La config de l'enfant, vérifiée et nettoyée ; null si elle est vide ou invalide. */
export function lireConfig(c) {
  if (!c || typeof c !== 'object') return null;
  const titre = propre(c.titre, MAX_TITRE) || 'Mon jeu';
  const image = typeof c.image === 'string' && /^[a-z0-9-]+$/.test(c.image) ? c.image : null;
  const liste = Array.isArray(c.questions) ? c.questions : [];
  if (c.modele === 'vraifaux') {
    const questions = liste
      .filter((q) => q && typeof q === 'object')
      .map((q) => ({ phrase: propre(q.phrase, MAX), vrai: q.vrai }))
      .filter((q) => q.phrase && typeof q.vrai === 'boolean')
      .slice(0, 6);
    return questions.length ? { modele: 'vraifaux', titre, image, questions } : null;
  }
  if (c.modele === 'quiz') {
    const questions = liste
      .filter((q) => q && typeof q === 'object')
      .map((q) => ({
        question: propre(q.question, MAX),
        bonne: propre(q.bonne, MAX_COURT),
        mauvaises: (Array.isArray(q.mauvaises) ? q.mauvaises : []).map((m) => propre(m, MAX_COURT)).filter(Boolean).slice(0, 2),
      }))
      .filter((q) => q.question && q.bonne && q.mauvaises.length === 2 && !q.mauvaises.includes(q.bonne))
      .slice(0, 6);
    return questions.length ? { modele: 'quiz', titre, image, questions } : null;
  }
  if (c.modele === 'ordre') {
    const elements = (Array.isArray(c.elements) ? c.elements : []).map((e) => propre(e, MAX_COURT)).filter(Boolean).slice(0, 5);
    // deux cartes pareilles : l'ordre ne voudrait plus rien dire
    if (elements.length < 2 || new Set(elements).size !== elements.length) return null;
    return { modele: 'ordre', titre, image, elements };
  }
  return null;
}

export default {
  id: 'atelier',
  async creer(api) {
    const { THREE, scene, camera, renard, hud, COULOIRS } = api;
    const jeu = lireConfig(api.config);
    let coup = 0;
    const etat = { mode: jeu ? jeu.modele : 'vide', ouvert: false, coup: 0 };
    const exposer = (plus = {}) => { Object.assign(etat, plus, { coup }); window.__atelier = { ...etat }; };
    const dire = (t) => api.dire(t.replace(/\u00a0/g, ' '));

    await Promise.race([
      document.fonts && document.fonts.load ? document.fonts.load('800 64px Baloo2').catch(() => {}) : Promise.resolve(),
      new Promise((ok) => setTimeout(ok, 1500)),
    ]);

    // ---------- outils : point de l'écran → monde
    const rayon = new THREE.Raycaster();
    const viser = (px, py) => {
      camera.updateMatrixWorld(true);
      rayon.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, -(py / innerHeight) * 2 + 1), camera);
      return rayon.ray;
    };
    /** Point du plan vertical z = `z` vu au pixel (px, py). */
    const surPlan = (px, py, z) => { const r = viser(px, py); return r.origin.clone().addScaledVector(r.direction, (z - r.origin.z) / r.direction.z); };
    /** Point du sol (y = 0) vu au pixel (px, py). */
    const surSol = (px, py) => { const r = viser(px, py); return r.origin.clone().addScaledVector(r.direction, -r.origin.y / r.direction.y); };
    /** Point à `d` mètres devant la caméra, vu au pixel (px, py), et la taille d'un pixel à cette distance. */
    const devant = (px, py, d) => {
      const r = viser(px, py);
      const metresParPixel = (2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / innerHeight;
      return { point: r.origin.clone().addScaledVector(r.direction, d), metresParPixel };
    };
    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };

    /** Coupe un texte en lignes qui tiennent dans la largeur ; la police rétrécit si besoin. */
    const couper = (g, texte, largeur, hauteur, taille) => {
      let t = taille;
      for (;;) {
        g.font = `800 ${t}px Baloo2, system-ui, sans-serif`;
        const lignes = [];
        let ligne = '';
        for (const mot of texte.split(' ')) {
          const essai = ligne ? `${ligne} ${mot}` : mot;
          if (!ligne || g.measureText(essai).width <= largeur) ligne = essai;
          else { lignes.push(ligne); ligne = mot; }
        }
        if (ligne) lignes.push(ligne);
        const tient = lignes.every((l) => g.measureText(l).width <= largeur) && lignes.length * t * 1.12 <= hauteur;
        if (tient || t <= 22) return { lignes, t };
        t -= 3;
      }
    };

    /** Un panneau dessiné en code : un dos coloré, une face crème avec une pastille et un texte. */
    const panneau = (largeur, hauteur) => {
      const L = 1024, H = Math.max(160, Math.round((1024 * hauteur) / largeur));
      const toile = document.createElement('canvas');
      toile.width = L; toile.height = H;
      const g = toile.getContext('2d');
      const tex = new THREE.CanvasTexture(toile);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const groupe = new THREE.Group();
      const dos = new THREE.Mesh(new THREE.BoxGeometry(largeur + 0.12, hauteur + 0.12, 0.08), new THREE.MeshLambertMaterial({ color: '#E8731A' }));
      dos.position.z = -0.06;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(largeur, hauteur), new THREE.MeshBasicMaterial({ map: tex }));
      groupe.add(dos, face);
      scene.add(groupe);
      const p = {
        groupe, texte: '',
        ecrire(texte, pastille, fond = '#FFF8EC', bord = '#E8731A') {
          p.texte = texte;
          g.clearRect(0, 0, L, H);
          g.fillStyle = fond;
          g.fillRect(0, 0, L, H);
          const r = Math.min(H * 0.34, 78);
          g.fillStyle = bord;
          g.beginPath(); g.arc(28 + r, H / 2, r, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#fff';
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.font = `800 ${Math.round(r * 1.15)}px Baloo2, system-ui, sans-serif`;
          g.fillText(pastille, 28 + r, H / 2 + r * 0.08);
          const x0 = 28 + 2 * r + 34, large = L - x0 - 30;
          const { lignes, t } = couper(g, texte, large, H - 30, Math.min(Math.round(H * 0.4), 80));
          g.fillStyle = '#23324A';
          g.textAlign = 'left';
          lignes.forEach((l, k) => g.fillText(l, x0, H / 2 + (k - (lignes.length - 1) / 2) * t * 1.08 + t * 0.06));
          tex.needsUpdate = true;
          dos.material.color.set(bord);
        },
      };
      return p;
    };

    /** L'affiche du jeu (l'image de couverture choisie par l'enfant), devant la caméra. */
    const afficher = async () => {
      if (!jeu.image) return null;
      const { point, metresParPixel } = devant(innerWidth / 2, innerHeight * 0.5, 7);
      const cote = Math.min(innerWidth * 0.68, 300) * metresParPixel;
      const mat = new THREE.MeshBasicMaterial({ color: '#F6E3C2' });
      await new Promise((ok) => {
        new THREE.TextureLoader().load(`/images/${jeu.image}.webp`, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 4;
          mat.map = t;
          mat.color.set('#ffffff');
          mat.needsUpdate = true;
          ok();
        }, undefined, ok);
      });
      const g = new THREE.Group();
      const cadre = new THREE.Mesh(new THREE.BoxGeometry(cote * 1.08, cote * 1.08, 0.06), new THREE.MeshLambertMaterial({ color: '#E8731A' }));
      cadre.position.z = -0.05;
      g.add(cadre, new THREE.Mesh(new THREE.PlaneGeometry(cote, cote), mat));
      g.position.copy(point);
      g.quaternion.copy(camera.quaternion);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.6, 'rebond');
      return g;
    };

    const s = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
    const finir = (juste, total, phraseResultat) => {
      exposer({ ouvert: false, fini: true });
      hud.question(null);
      hud.consigne('');
      api.jouer(juste === total ? 'Victory_Cheer' : 'Motivational_Cheer');
      const phrase = `${phraseResultat} Merci d'avoir joué à « ${jeu.titre} » !`;
      dire(phrase);
      api.terminer(juste === total ? 3 : juste * 2 >= total ? 2 : 1, phrase);
    };

    // ---------- config vide ou invalide : un message gentil, puis une fin propre
    if (!jeu) {
      api.foret(false);
      api.cadrer({ debout: [[0, 3.2, 8.5], [0, 1.6, 0]], couche: [[0, 3, 9], [0, 1.5, 0]] });
      api.boutons([]);
      api.jouer('Confused_Scratch');
      const texte = 'Oups ! Ce jeu est encore vide. Termine-le dans l\'atelier, puis reviens jouer !';
      hud.consigne('Mon atelier de jeux');
      hud.question(nb(texte));
      dire(texte);
      exposer();
      api.apres(4, () => { api.jouer('Wave_One_Hand'); api.terminer(1, 'Ce jeu n\'est pas encore prêt.'); });
      return () => {};
    }

    hud.consigne('Un jeu fabriqué dans l\'atelier');
    hud.question(nb(jeu.titre));
    let maj = null;

    // ======================================================================================
    // Vrai ou faux : les portes du vrai et du faux (même mécanique que le jeu « portes »)
    if (jeu.modele === 'vraifaux') {
      const questions = jeu.questions;
      api.foret(true);
      api.cadrer({ debout: [[0, 5.6, 8.4], [0, 0.2, -4]], couche: [[0, 3.4, 6.2], [0, 1.1, -5]] });
      api.jouer('Wave_One_Hand');
      let couloir = 1;
      api.boutons([
        { html: '<b>Vrai</b>', classe: 'texte vert', action: () => { couloir = 0; }, touche: 'ArrowLeft' },
        { html: '<b>Faux</b>', classe: 'texte rouge', action: () => { couloir = 2; }, touche: 'ArrowRight' },
      ]);
      const porte = (x, couleur, mot) => {
        const g = new THREE.Group();
        const mat = new THREE.MeshLambertMaterial({ color: couleur });
        for (const dx of [-0.6, 0.6]) {
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.9, 0.18), mat);
          p.position.set(dx, 1.45, 0);
          p.castShadow = true;
          g.add(p);
        }
        const toile = document.createElement('canvas');
        toile.width = 256; toile.height = 112;
        const c = toile.getContext('2d');
        c.fillStyle = couleur; c.fillRect(0, 0, 256, 112);
        c.fillStyle = '#fff'; c.font = '800 72px Baloo2, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(mot, 128, 60);
        const haut = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.62, 0.2), [mat, mat, mat, mat, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(toile) }), mat]);
        haut.position.y = 3.1;
        g.add(haut);
        g.position.set(x, 0, 30);
        scene.add(g);
        return g;
      };
      const vrai = porte(COULOIRS[0], '#2E8B57', 'VRAI');
      const faux = porte(COULOIRS[2], '#C0392B', 'FAUX');
      let n = -1, z = 0, attente = 0, juste = 0, passe = false;
      const poser = () => {
        n++;
        if (n >= questions.length) {
          renard.groupe.rotation.y = 0;
          vrai.visible = faux.visible = false;
          return finir(juste, questions.length, `${s(juste, 'bonne réponse')} sur ${questions.length} !`);
        }
        z = -46; passe = false; couloir = 1;
        hud.question(nb(questions[n].phrase));
        hud.consigne(`Question ${n + 1} / ${questions.length} — vrai ou faux ?`);
        hud.temps(1 - n / questions.length);
        dire(questions[n].phrase);
        coup++;
        exposer({ ouvert: true, n, attendu: questions[n].vrai });
      };
      const courir = (dt) => {
        if (attente > 0) { attente -= dt; if (attente <= 0) { api.jouer('Running'); poser(); } return; }
        const dz = 6.2 * dt;
        api.defiler(dz);
        z += dz;
        vrai.position.z = faux.position.z = z;
        renard.groupe.position.x += (COULOIRS[couloir] - renard.groupe.position.x) * Math.min(1, dt * 10);
        if (!passe && z >= -0.2) {
          passe = true;
          // sans choix (couloir du milieu), la réponse est comptée fausse
          const rep = couloir === 0 ? true : couloir === 2 ? false : null;
          const ok = rep === questions[n].vrai;
          if (ok) { hud.score(++juste); api.etinceler(renard.groupe.position.clone().setY(1.4)); hud.bandeau('Bravo !', '#2E8B57'); api.jouer('Hop_with_Arms_Raised'); }
          else { hud.bandeau(`La bonne réponse : ${questions[n].vrai ? 'vrai' : 'faux'}`, '#C0392B', 1700); api.jouer('Confused_Scratch'); }
          exposer({ ouvert: false });
          attente = ok ? 1.1 : 1.9;
          vrai.position.z = faux.position.z = 30;
        }
      };
      const affiche = await afficher();
      dire(`Voici le jeu : ${jeu.titre} ! Choisis vrai ou faux.`);
      api.apres(3.5, async () => {
        if (affiche) await api.tween(affiche.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.35, 'entreeSortie');
        if (affiche) affiche.visible = false;
        renard.groupe.rotation.y = Math.PI;
        api.jouer('Running');
        poser();
        maj = courir;
      });
      exposer();
      return (dt) => { if (maj) maj(dt); };
    }

    // ======================================================================================
    // Quiz et ordre : des panneaux dans une clairière, Renardeau en bas de l'écran
    api.foret(false);
    api.cadrer({ debout: [[0, 4.2, 11], [0, 3.6, 0]], couche: [[0, 3.6, 12], [0, 3.2, 0]] });
    api.boutons([]);
    const pieds = surSol(innerWidth / 2, innerHeight - 14);
    renard.groupe.position.copy(pieds);
    renard.groupe.scale.setScalar(0.72);
    api.jouer('Wave_One_Hand');

    /** Les places des panneaux : une colonne entre la question (en haut) et Renardeau (en bas). */
    // plan des panneaux : assez près de la caméra pour qu'aucun ne passe sous l'herbe, derrière Renardeau
    const ZP = Math.min(3.6, pieds.z - 0.6);
    const HAUT = 232, BAS = Math.max(HAUT + 300, ecran(pieds.clone().setY(1.75 * 0.72 + 0.1))[1] - 6);
    const places = (nbre, hMax, ecart) => {
      const h = Math.min(hMax, (BAS - HAUT - ecart * (nbre - 1)) / nbre);
      const y0 = HAUT + (BAS - HAUT - (h * nbre + ecart * (nbre - 1))) / 2;
      return Array.from({ length: nbre }, (_, k) => {
        const yc = y0 + k * (h + ecart) + h / 2;
        const haut = surPlan(innerWidth / 2, yc - h / 2, ZP), bas = surPlan(innerWidth / 2, yc + h / 2, ZP);
        const gauche = surPlan(14, yc, ZP), droite = surPlan(innerWidth - 14, yc, ZP);
        return { centre: new THREE.Vector3(0, (haut.y + bas.y) / 2, ZP), hauteur: haut.y - bas.y, largeur: Math.min(droite.x - gauche.x, 6.4) };
      });
    };
    const entrer = (p, place, k) => {
      p.groupe.position.copy(place.centre);
      p.groupe.scale.setScalar(0.01);
      api.apres(k * 0.08, () => api.tween(p.groupe.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond'));
    };
    const secouer = (p) => api.tween(p.groupe.rotation, { z: 0.06 }, 0.08).then(() => api.tween(p.groupe.rotation, { z: -0.06 }, 0.12)).then(() => api.tween(p.groupe.rotation, { z: 0 }, 0.08));
    const LETTRES = ['A', 'B', 'C'];

    // ---------- quiz à trois réponses
    if (jeu.modele === 'quiz') {
      const questions = jeu.questions;
      const P = places(3, 128, 18);
      const panneaux = P.map((pl) => panneau(pl.largeur, pl.hauteur));
      panneaux.forEach((p) => { p.groupe.visible = false; });
      let n = -1, juste = 0, reponses = [], ouvert = false;
      const poser = () => {
        n++;
        if (n >= questions.length) {
          panneaux.forEach((p) => { p.groupe.visible = false; });
          return finir(juste, questions.length, `${s(juste, 'bonne réponse')} sur ${questions.length} !`);
        }
        const q = questions[n];
        reponses = api.melanger([q.bonne, ...q.mauvaises]);
        panneaux.forEach((p, k) => { p.groupe.visible = true; p.ecrire(reponses[k], LETTRES[k]); entrer(p, P[k], k); });
        hud.consigne(`Question ${n + 1} / ${questions.length}`);
        hud.question(nb(q.question));
        hud.temps(1 - n / questions.length);
        dire(q.question);
        api.jouer('Idle_11');
        api.apres(0.5, () => {
          ouvert = true;
          coup++;
          exposer({ ouvert: true, n, bonne: reponses.indexOf(q.bonne), points: panneaux.map((p) => ecran(p.groupe.position)) });
        });
      };
      const toucher = (k) => {
        if (!ouvert) return;
        ouvert = false;
        exposer({ ouvert: false });
        const q = questions[n];
        const b = reponses.indexOf(q.bonne);
        if (k === b) {
          hud.score(++juste);
          panneaux[k].ecrire(reponses[k], '✓', '#E3F4E9', '#2E8B57');
          hud.bandeau('Bravo !', '#2E8B57');
          api.etinceler(panneaux[k].groupe.position.clone().setZ(ZP + 0.3));
          api.jouer('Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
          api.apres(1.6, poser);
        } else {
          panneaux[k].ecrire(reponses[k], '✗', '#F9E1DD', '#C0392B');
          panneaux[b].ecrire(reponses[b], '✓', '#E3F4E9', '#2E8B57');
          secouer(panneaux[k]);
          const texte = `La bonne réponse : ${q.bonne}`;
          hud.bandeau('Pas tout à fait…', '#C0392B', 1100);
          hud.question(nb(texte));
          dire(texte);
          api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
          api.apres(3, poser);
        }
      };
      panneaux.forEach((p, k) => api.touchable(p.groupe, () => toucher(k)));
      api.touchable(renard.groupe, () => { if (ouvert) dire(questions[n].question); });
      const affiche = await afficher();
      dire(`Voici le jeu : ${jeu.titre} ! Touche la bonne réponse.`);
      api.apres(3.5, async () => {
        if (affiche) { await api.tween(affiche.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.35, 'entreeSortie'); affiche.visible = false; }
        poser();
      });
      exposer();
      return () => {};
    }

    // ---------- remets dans l'ordre : touche les cartes dans le bon ordre, elles se rangent de haut en bas
    const elements = jeu.elements;
    const N = elements.length;
    const P = places(N, 112, 16);
    const cartes = elements.map((e, i) => ({ i, p: panneau(P[0].largeur, P[0].hauteur), place: 0, trouvee: false }));
    let ordre = api.melanger(cartes.map((c) => c.i));
    if (ordre.every((v, k) => v === k)) ordre = [...ordre.slice(1), ordre[0]];
    cartes.forEach((c, k) => { c.place = ordre.indexOf(c.i); c.p.ecrire(elements[c.i], '?'); c.p.groupe.visible = false; });
    let etape = 0, essais = 0, juste = 0, ouvert = false;
    const ORDINAUX = ['en premier', 'en 2e', 'en 3e', 'en 4e', 'en dernier'];
    const quelRang = (k) => (k === N - 1 ? 'en dernier' : ORDINAUX[k]);
    const ouvrir = () => {
      ouvert = true;
      coup++;
      exposer({ ouvert: true, etape, bonne: cartes.findIndex((c) => c.i === etape), points: cartes.map((c) => ecran(P[c.place].centre)) });
    };
    const consigneEtape = () => {
      hud.consigne(`Remets dans l'ordre — ${etape + 1} / ${N}`);
      hud.temps(1 - etape / N);
    };
    const toucher = (k) => {
      const c = cartes[k];
      if (!ouvert || c.trouvee) return;
      if (c.i === etape) {
        ouvert = false;
        c.trouvee = true;
        if (essais === 0) hud.score(++juste);
        c.p.ecrire(elements[c.i], String(etape + 1), '#E3F4E9', '#2E8B57');
        // la carte va à sa place (de haut en bas) ; celle qui y était prend la sienne
        const autre = cartes.find((x) => x.place === etape);
        if (autre && autre !== c) { autre.place = c.place; api.tween(autre.p.groupe.position, { y: P[autre.place].centre.y }, 0.45, 'entreeSortie'); }
        c.place = etape;
        api.tween(c.p.groupe.position, { y: P[etape].centre.y }, 0.45, 'entreeSortie').then(() => api.etinceler(c.p.groupe.position.clone().setZ(ZP + 0.3)));
        hud.bandeau('Bravo !', '#2E8B57', 800);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        etape++;
        essais = 0;
        for (const x of cartes) if (!x.trouvee) x.p.ecrire(elements[x.i], '?');
        if (etape === N - 1) {
          // la dernière carte n'a plus qu'une place : elle s'y range toute seule
          const der = cartes.find((x) => !x.trouvee);
          api.apres(0.8, () => {
            der.trouvee = true;
            der.place = N - 1;
            hud.score(++juste);
            der.p.ecrire(elements[der.i], String(N), '#E3F4E9', '#2E8B57');
            api.tween(der.p.groupe.position, { y: P[N - 1].centre.y }, 0.35, 'entreeSortie');
            hud.temps(0);
            hud.bandeau('Tout est rangé !', '#7754BC', 1500);
            hud.question(nb('Bravo ! Tout est dans l\'ordre, de haut en bas.'));
            api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
            dire(`Tout est dans l'ordre : ${elements.join(', ')} !`);
            api.apres(3.6, () => finir(juste, N, `${s(juste, 'carte')} sur ${N} trouvée${juste > 1 ? 's' : ''} du premier coup !`));
          });
          return;
        }
        consigneEtape();
        const texte = `Oui ! Et ensuite ? Touche ce qui vient ${quelRang(etape)}.`;
        hud.question(nb(texte));
        dire(texte);
        api.apres(0.6, ouvrir);
      } else {
        essais++;
        c.p.ecrire(elements[c.i], '?', '#F9E1DD', '#C0392B');
        api.apres(0.9, () => { if (!c.trouvee) c.p.ecrire(elements[c.i], '?'); });
        secouer(c.p);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        let texte = `Pas encore : « ${elements[c.i]} » vient plus tard.`;
        if (essais >= 2) {
          // après deux essais, la bonne carte brille : on n'est jamais bloqué
          const b = cartes.find((x) => x.i === etape);
          api.apres(0.95, () => { if (!b.trouvee) b.p.ecrire(elements[b.i], '★', '#FFF1CF', '#F2B33D'); });
          texte += ' Regarde la carte qui brille !';
        }
        hud.question(nb(texte));
        dire(texte);
        exposer();
      }
    };
    cartes.forEach((c, k) => api.touchable(c.p.groupe, () => toucher(k)));
    api.touchable(renard.groupe, () => { if (ouvert) dire(`Touche ce qui vient ${quelRang(etape)}.`); });
    const affiche = await afficher();
    dire(`Voici le jeu : ${jeu.titre} ! Remets les cartes dans l'ordre.`);
    api.apres(3.5, async () => {
      if (affiche) { await api.tween(affiche.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.35, 'entreeSortie'); affiche.visible = false; }
      cartes.forEach((c, k) => { c.p.groupe.visible = true; entrer(c.p, P[c.place], k); });
      consigneEtape();
      const texte = 'Remets dans l\'ordre ! Touche ce qui vient en premier.';
      hud.question(nb(texte));
      dire(texte);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.8, ouvrir);
    });
    exposer();
    return () => {};
  },
};
