// jeux/aimants-sujet.js
// Jeu — Les aimants du verbe (français, après la leçon « Qui fait l'action ? Le sujet et le verbe »).
// Une phrase courte est affichée en étiquettes sur un tableau. L'enfant touche d'abord le verbe : l'aimant
// l'attrape et le pose dans la case VERBE. Ensuite, il touche le sujet (aide : « Qui est-ce qui… ? ») : l'aimant
// le pose dans la case SUJET. On montre alors le radical et la terminaison (en orange), puis l'infinitif.
// Le radical et la terminaison sont calculés par le code à partir de l'infinitif (verbes réguliers en -er).
// Pas de chrono, pas de vies. Une erreur est toujours expliquée et l'enfant peut réessayer.
// L'aimant, le tableau et les cases sont dessinés en code avec des formes simples.

// t : les groupes de mots, s : le sujet, v : le verbe, inf : l'infinitif, q : l'aide, qui : la réponse expliquée.
const PHRASES = [
  { t: ['Léo', 'parle', 'à Léa.'], s: 0, v: 1, inf: 'parler', q: 'Qui est-ce qui parle ?', qui: "C'est Léo qui parle, pas Léa." },
  { t: ['Tu', 'chantes', 'une chanson.'], s: 0, v: 1, inf: 'chanter', q: 'Qui est-ce qui chante ?', qui: "« Tu » fait l'action : c'est toi qui chantes." },
  { t: ['Nous', 'dessinons', 'un bateau.'], s: 0, v: 1, inf: 'dessiner', q: 'Qui est-ce qui dessine ?', qui: "« Nous » fait l'action : c'est nous qui dessinons." },
  { t: ['Vous', 'jouez', 'au ballon.'], s: 0, v: 1, inf: 'jouer', q: 'Qui est-ce qui joue ?', qui: "« Vous » fait l'action : c'est vous qui jouez." },
  { t: ['Les chats', 'regardent', 'la lune.'], s: 0, v: 1, inf: 'regarder', q: 'Qui est-ce qui regarde la lune ?', qui: 'Ce sont les chats qui regardent.' },
  { t: ['Le lapin', 'saute', "dans l'herbe."], s: 0, v: 1, inf: 'sauter', q: 'Qui est-ce qui saute ?', qui: "C'est le lapin qui saute." },
  { t: ['Je', 'danse', 'avec Zoé.'], s: 0, v: 1, inf: 'danser', q: 'Qui est-ce qui danse ?', qui: "« Je » fait l'action, pas Zoé." },
  { t: ['Dans la cour,', 'les enfants', 'jouent.'], s: 1, v: 2, inf: 'jouer', q: 'Qui est-ce qui joue ?', qui: 'Ce sont les enfants qui jouent.' },
  { t: ['Ma sœur', 'plie', 'une feuille.'], s: 0, v: 1, inf: 'plier', q: 'Qui est-ce qui plie la feuille ?', qui: "C'est ma sœur qui plie." },
  { t: ['Elles', 'marchent', "vers l'école."], s: 0, v: 1, inf: 'marcher', q: 'Qui est-ce qui marche ?', qui: "« Elles » fait l'action : ce sont elles qui marchent." },
  { t: ['Le matin,', 'mamie', 'arrose', 'les fleurs.'], s: 1, v: 2, inf: 'arroser', q: 'Qui est-ce qui arrose ?', qui: "C'est mamie qui arrose." },
  { t: ['Les oiseaux', 'chantent', "dans l'arbre."], s: 0, v: 1, inf: 'chanter', q: 'Qui est-ce qui chante ?', qui: 'Ce sont les oiseaux qui chantent.' },
  { t: ['Nous', 'aimons', 'les fraises.'], s: 0, v: 1, inf: 'aimer', q: 'Qui est-ce qui aime les fraises ?', qui: "« Nous » fait l'action : c'est nous qui aimons." },
  { t: ['Vous', 'écoutez', 'la maîtresse.'], s: 0, v: 1, inf: 'écouter', q: 'Qui est-ce qui écoute ?', qui: "« Vous » fait l'action : c'est vous qui écoutez." },
];
const MANCHES = 7;
const IDEE = "Le verbe dit l'action. Le sujet, c'est qui fait l'action : on demande « qui est-ce qui… ? »";
const CONSIGNE_V = "Attrape le verbe : le mot qui dit l'action.";
const sans = (t) => t.replace(/[.,!?;:]+$/, '');

export default {
  id: 'aimants-sujet',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.4, 10.5], [0, 2.8, 0]], couche: [[0, 3.0, 11.5], [0, 2.4, 0]] });
    const lam = (c) => new THREE.MeshLambertMaterial({ color: c });

    // ---------- tableau (dessiné en code)
    const tableau = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.3, 0.15), lam('#1F5B45'));
    tableau.position.set(0, 3.05, -0.85);
    tableau.receiveShadow = true;
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.5, 0.1), lam('#8a5a33'));
    cadre.position.set(0, 3.05, -0.95);
    scene.add(tableau, cadre);
    for (const x of [-2.6, 2.6]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.0, 10), lam('#8a5a33'));
      pied.position.set(x, 1.0, -0.95);
      scene.add(pied);
    }

    // ---------- textes dans des canvas
    const PXM = 220, H = 0.74, FPX = 70;
    const police = (px) => `800 ${px}px Arial, "Helvetica Neue", sans-serif`;
    const mesure = document.createElement('canvas').getContext('2d');
    const largeur = (txt) => { mesure.font = police(FPX); return mesure.measureText(txt).width / PXM + 0.42; };

    function plaque(texte, couleur, l, h) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round((512 * h) / l);
      const x = c.getContext('2d');
      x.fillStyle = couleur;
      x.fillRect(0, 0, c.width, c.height);
      x.fillStyle = '#FFFFFF';
      x.font = police(Math.round(c.height * 0.6));
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(texte, c.width / 2, c.height / 2 + 4);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex }));
    }

    /** Réécrit une étiquette : segments [texte, couleur, souligné?] (pour montrer la terminaison). */
    function ecrire(t, segs) {
      const c = t.c, x = c.getContext('2d');
      x.fillStyle = '#FFF8EC';
      x.fillRect(0, 0, c.width, c.height);
      x.font = police(FPX);
      x.textBaseline = 'middle';
      const total = segs.reduce((a, [s]) => a + x.measureText(s).width, 0);
      let px = (c.width - total) / 2;
      for (const [s, col, souligne] of segs) {
        const w = x.measureText(s).width;
        x.fillStyle = col;
        x.fillText(s, px, c.height / 2 + 3);
        if (souligne) x.fillRect(px, c.height / 2 + 34, w, 8);
        px += w;
      }
      t.tex.needsUpdate = true;
    }

    function tuile(txt) {
      const w = largeur(txt);
      const c = document.createElement('canvas');
      c.width = Math.ceil(w * PXM);
      c.height = Math.ceil(H * PXM);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(w, H), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.z = 0.076;
      const bord = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, H + 0.1, 0.14), lam('#D9CDB8'));
      bord.castShadow = true;
      const g = new THREE.Group();
      g.add(bord, face);
      const t = { g, w, txt, face, bord, c, tex, actif: false };
      ecrire(t, [[txt, '#23324A']]);
      return t;
    }

    // ---------- les deux cases : SUJET à gauche, VERBE à droite (ordre de la phrase)
    const CASES = {
      sujet: { x: -1.6, y: 1.05, z: 0, couleur: '#2864B7', nom: 'SUJET' },
      verbe: { x: 1.6, y: 1.05, z: 0, couleur: '#E8731A', nom: 'VERBE' },
    };
    for (const k of Object.keys(CASES)) {
      const cs = CASES[k];
      const fond = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.0, 0.12), lam(cs.couleur));
      fond.position.set(cs.x, cs.y, cs.z);
      fond.castShadow = fond.receiveShadow = true;
      const creux = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.8), new THREE.MeshBasicMaterial({ color: '#FFF8EC' }));
      creux.position.set(cs.x, cs.y, cs.z + 0.065);
      const etiq = plaque(cs.nom, cs.couleur, 1.4, 0.38);
      etiq.position.set(cs.x, cs.y + 0.78, cs.z + 0.02);
      scene.add(fond, creux, etiq);
      for (const dx of [-0.8, 0.8]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8), lam('#23324A'));
        p.position.set(cs.x + dx, 0.275, cs.z);
        scene.add(p);
      }
    }

    // ---------- l'aimant en fer à cheval (formes simples)
    const aimant = new THREE.Group();
    const corps = new THREE.Group();
    aimant.add(corps);
    const rouge = lam('#C0392B'), gris = lam('#C9D1DA');
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.08, 12, 28, Math.PI), rouge);
    arc.castShadow = true;
    corps.add(arc);
    for (const sx of [-0.2, 0.2]) {
      const j = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 16), rouge);
      j.position.set(sx, -0.1, 0);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 16), gris);
      b.position.set(sx, -0.25, 0);
      corps.add(j, b);
    }
    const REPOS_A = { x: 0, y: 2.15, z: 2.0 };
    aimant.position.set(REPOS_A.x, REPOS_A.y, REPOS_A.z);
    scene.add(aimant);

    // ---------- Renardeau
    renard.groupe.position.set(0, 0, 2.0);
    renard.groupe.scale.setScalar(0.8);
    api.jouer('Wave_One_Hand');

    // ---------- état
    const tirage = [PHRASES[0], ...api.melanger(PHRASES.slice(1)).slice(0, MANCHES - 1)];
    let manche = -1, juste = 0, etape = 'verbe', erreurs = 0, ouvert = false, fini = false, coup = 0, temps = 0;
    let tuiles = [], ph = null;

    const ecran = (o) => {
      const v = o.position.clone().project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      window['__aimants-sujet'] = {
        ouvert, fini, manche, etape, coup,
        bon: ph ? (etape === 'verbe' ? ph.v : ph.s) : -1,
        points: tuiles.map((t) => (t.actif ? ecran(t.g) : null)),
      };
    };
    const ouvrir = () => { if (fini) return; ouvert = true; coup++; exposer(); };

    const phraseTexte = () => (ph ? ph.t.join(' ') : '');
    const relire = () => {
      if (!ph) { api.dire(IDEE); return; }
      api.dire(etape === 'verbe' ? `${phraseTexte()} Attrape le verbe.` : `${phraseTexte()} ${ph.q}`);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
    };
    api.boutons([{ html: '🔊 Relire', classe: 'bleu texte', action: relire, touche: ' ' }]);
    api.touchable(renard.groupe, () => { if (ouvert) relire(); });

    /** Range les étiquettes en une ou deux lignes (rétrécies si besoin) pour tenir sur le tableau. */
    function ranger(ws) {
      for (let k = 1; k > 0.5; k -= 0.05) {
        const rows = [[]];
        let lw = 0;
        ws.forEach((w, i) => {
          const ww = w * k;
          const r = rows[rows.length - 1];
          if (r.length && lw + 0.2 + ww > 5.6) { rows.push([i]); lw = ww; return; }
          lw += (r.length ? 0.2 : 0) + ww;
          r.push(i);
        });
        if (rows.length <= 2) return { rows, k };
      }
      return { rows: [ws.map((_, i) => i)], k: 0.5 };
    }

    function poserPhrase() {
      for (const t of tuiles) {
        api.intouchable(t.g);
        const g = t.g;
        api.tween(g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25).then(() => scene.remove(g));
      }
      tuiles = ph.t.map((txt) => tuile(txt));
      const { rows, k } = ranger(tuiles.map((t) => t.w + 0.1));
      const ys = rows.length === 1 ? [3.05] : [3.52, 2.58];
      rows.forEach((r, ri) => {
        const tot = r.reduce((a, i) => a + (tuiles[i].w + 0.1) * k, 0) + 0.2 * (r.length - 1);
        let x = -tot / 2;
        for (const i of r) {
          const t = tuiles[i];
          const ww = (t.w + 0.1) * k;
          t.g.position.set(x + ww / 2, ys[ri], -0.68);
          x += ww + 0.2;
          t.g.scale.setScalar(0.01);
          scene.add(t.g);
          api.tween(t.g.scale, { x: k, y: k, z: k }, 0.45, 'rebond');
          t.actif = true;
          api.touchable(t.g, () => toucher(tuiles.indexOf(t)));
        }
      });
    }

    /** L'aimant attrape l'étiquette et la pose dans sa case. */
    async function attraper(t, cs) {
      const p = t.g.position;
      const haut = 0.42 * t.g.scale.y + 0.36;
      await api.tween(aimant.position, { x: p.x, y: p.y + haut + 0.25, z: p.z }, 0.35, 'sortie');
      await api.tween(aimant.position, { y: p.y + haut }, 0.12, 'sortie');
      api.etinceler(new THREE.Vector3(p.x, p.y + 0.5, p.z + 0.3), cs.couleur);
      const k = Math.min(1, 1.95 / (t.w + 0.1));
      api.tween(t.g.scale, { x: k, y: k, z: k }, 0.6, 'entreeSortie');
      api.tween(aimant.position, { x: cs.x, y: cs.y + 0.42 * k + 0.36, z: cs.z + 0.16 }, 0.6, 'entreeSortie');
      await api.tween(t.g.position, { x: cs.x, y: cs.y, z: cs.z + 0.16 }, 0.6, 'entreeSortie');
      t.bord.material.color.set(cs.couleur);
      await api.tween(aimant.position, { ...REPOS_A }, 0.45, 'sortie');
    }

    const finir = () => {
      fini = true;
      ouvert = false;
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      exposer();
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer');
      api.terminer(juste >= 6 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} sur ${MANCHES} du premier coup ! Le sujet fait l'action, et la terminaison du verbe change avec lui.`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      ph = tirage[manche];
      etape = 'verbe';
      erreurs = 0;
      poserPhrase();
      hud.consigne(`Phrase ${manche + 1} / ${MANCHES} : le verbe`);
      hud.question(CONSIGNE_V);
      api.dire(`${phraseTexte()} Attrape le verbe.`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.7, ouvrir);
    };

    const reussir = () => {
      const vt = tuiles[ph.v];
      const verbe = sans(vt.txt);
      const rad = ph.inf.slice(0, -2);
      const ponct = vt.txt.slice(verbe.length);
      const regulier = verbe.startsWith(rad) && verbe.length > rad.length;
      const term = regulier ? verbe.slice(rad.length) : '';
      if (regulier) ecrire(vt, [[rad, '#23324A'], [term, '#E8731A', true], [ponct, '#23324A']]);
      if (erreurs === 0) hud.score(++juste);
      hud.temps((manche + 1) / MANCHES);
      hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 1000);
      hud.question(regulier
        ? `Radical « ${rad} », terminaison « ${term} » : c'est le verbe ${ph.inf}.`
        : `C'est le verbe ${ph.inf}.`);
      api.dire(`Bravo ! ${ph.qui} ${verbe}, c'est le verbe ${ph.inf}.`);
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      api.etinceler(new THREE.Vector3(CASES.verbe.x, CASES.verbe.y + 0.5, 0.5), '#E8731A');
      api.apres(4, nouvelle);
    };

    async function toucher(i) {
      if (!ouvert || fini || i < 0 || !tuiles[i] || !tuiles[i].actif) return;
      ouvert = false;
      exposer();
      const t = tuiles[i];
      const bon = etape === 'verbe' ? ph.v : ph.s;
      const mot = sans(t.txt);
      if (i === bon) {
        t.actif = false;
        api.intouchable(t.g);
        exposer();
        await attraper(t, CASES[etape]);
        if (fini) return;
        if (etape === 'verbe') {
          etape = 'sujet';
          hud.consigne(`Phrase ${manche + 1} / ${MANCHES} : le sujet`);
          hud.question(`${ph.q} Attrape le sujet.`);
          api.dire(`Oui, le verbe, c'est ${mot}. ${ph.q}`);
          api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
          api.apres(0.4, ouvrir);
        } else {
          reussir();
        }
        return;
      }
      // erreur : expliquée, sans moquerie ; l'étiquette grisée un moment, puis on réessaie
      erreurs++;
      t.face.material.color.set('#B9C0CA');
      t.bord.material.color.set('#9AA3AF');
      api.tween(t.g.rotation, { z: 0.15 }, 0.08, 'sortie').then(() => api.tween(t.g.rotation, { z: 0 }, 0.5, 'elastique'));
      const exp = etape === 'verbe'
        ? (i === ph.s
          ? `« ${mot} », c'est qui fait l'action. Le verbe dit ce que l'on fait.`
          : `« ${mot} » ne dit pas l'action. Le verbe dit ce que l'on fait.`)
        : `« ${mot} » ne fait pas l'action. ${ph.q} ${ph.qui}`;
      hud.bandeau('Pas encore !', '#C0392B', 1300);
      hud.question(exp);
      api.dire(exp);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      exposer();
      await api.attendre(3.2);
      if (fini) return;
      t.face.material.color.set('#FFFFFF');
      t.bord.material.color.set('#D9CDB8');
      hud.question(etape === 'verbe' ? CONSIGNE_V : `${ph.q} Attrape le sujet.`);
      ouvrir();
    }

    hud.consigne('Attrape le verbe, puis le sujet.');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Les aimants du verbe ! ${IDEE}`);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      corps.position.y = Math.sin(temps * 2.5) * 0.06;
      corps.rotation.y = Math.sin(temps * 1.3) * 0.3;
    };
  },
};
