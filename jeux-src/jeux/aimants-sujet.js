// jeux/aimants-sujet.js
// Jeu — Les aimants du verbe (français, après la leçon « Qui fait l'action ? Le sujet et le verbe »).
// Une phrase courte est posée en étiquettes sur un tableau. Avec l'aimant, l'enfant attrape d'abord le verbe
// (on donne son infinitif), puis son sujet (« Qui est-ce qui … ? »). On montre ensuite le radical et la
// terminaison du verbe, qui change avec le sujet. Pas de chrono, pas de vies ; une erreur est toujours expliquée
// et l'enfant réessaie. Le tableau, les étiquettes et l'aimant sont dessinés en code (formes simples).

// mots : la phrase en étiquettes ; '@' = le verbe (radical r + terminaison t), suivi de sa ponctuation.
// s : l'étiquette du sujet ; inf : l'infinitif ; pr : le pronom qui remplace un sujet nom (il, elle, ils).
export const PHRASES = [
  { mots: ['Léo', '@', 'à Léa.'], s: 0, r: 'parl', t: 'e', inf: 'parler', pr: 'il' },
  { mots: ['Tu', '@', 'fort.'], s: 0, r: 'parl', t: 'es', inf: 'parler' },
  { mots: ['Nous', '@', 'au ballon.'], s: 0, r: 'jou', t: 'ons', inf: 'jouer' },
  { mots: ['Vous', '@', 'bien.'], s: 0, r: 'dans', t: 'ez', inf: 'danser' },
  { mots: ['Ce matin,', 'les oiseaux', '@.'], s: 1, r: 'chant', t: 'ent', inf: 'chanter', pr: 'ils' },
  { mots: ['Le chat', '@', 'la souris.'], s: 0, r: 'mang', t: 'e', inf: 'manger', pr: 'il' },
  { mots: ['Léa', '@', 'les étoiles.'], s: 0, r: 'regard', t: 'e', inf: 'regarder', pr: 'elle' },
  { mots: ['Mes amis', '@', 'dehors.'], s: 0, r: 'jou', t: 'ent', inf: 'jouer', pr: 'ils' },
  { mots: ["Dans l'eau,", 'les canards', '@.'], s: 1, r: 'nag', t: 'ent', inf: 'nager', pr: 'ils' },
  { mots: ['Je', '@', 'mon dessin.'], s: 0, r: 'pli', t: 'e', inf: 'plier' },
  { mots: ['Papa', '@', 'le repas.'], s: 0, r: 'prépar', t: 'e', inf: 'préparer', pr: 'il' },
  { mots: ['Ils', '@', 'leurs jouets.'], s: 0, r: 'rang', t: 'ent', inf: 'ranger' },
  { mots: ['Ce soir,', 'tu', '@', 'une histoire.'], s: 1, r: 'racont', t: 'es', inf: 'raconter' },
  { mots: ['Vous', '@', 'la voiture.'], s: 0, r: 'lav', t: 'ez', inf: 'laver' },
  { mots: ['La maîtresse', '@', 'Lina.'], s: 0, r: 'écout', t: 'e', inf: 'écouter', pr: 'elle' },
  { mots: ['Nous', '@', 'nos mains.'], s: 0, r: 'lav', t: 'ons', inf: 'laver' },
];
const MANCHES = 8;
const IDEE = 'Le verbe dit l\'action. Pour trouver son sujet, demande : qui est-ce qui… ? La fin du verbe change avec le sujet.';
const ENCRE = '#23324A', VIOLET = '#7754BC', BLEU = '#2864B7', ORANGE = '#E8731A';
const H_TUILE = 0.62;
const POLICE = 'bold 64px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const propre = (m) => m.replace(/[.,!?]+$/, '');

export function sujetDivers(melange){const requis=['Je','Tu','Nous','Vous','Ils'].map(m=>melange(PHRASES.filter(p=>p.mots[p.s].toLowerCase()===m.toLowerCase()))[0]);const complexes=melange(PHRASES.filter(p=>p.s===1&&!requis.includes(p))).slice(0,2);const base=[...requis,...complexes];return melange([...base,...melange(PHRASES.filter(p=>!base.includes(p))).slice(0,8-base.length)]);}
export default {
  id: 'aimants-sujet',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3.0, 10.5], [0, 2.3, 0]], couche: [[0, 2.8, 9.5], [0, 2.3, 0]] });

    // ---------- textes dessinés dans un canvas
    const mesure = document.createElement('canvas').getContext('2d');
    /** parts : [{ t, c, souligne? }] ; renvoie la texture et la largeur en mètres pour une hauteur donnée. */
    function dessin(parts, fond, hauteur) {
      mesure.font = POLICE;
      const larg = parts.map((p) => mesure.measureText(p.t).width);
      const W = Math.ceil(larg.reduce((a, b) => a + b, 0) + 60);
      const c = document.createElement('canvas');
      c.width = W;
      c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = fond;
      g.fillRect(0, 0, W, 128);
      g.font = POLICE;
      g.textBaseline = 'middle';
      let x = 30;
      parts.forEach((p, k) => {
        g.fillStyle = p.c;
        g.fillText(p.t, x, 66);
        if (p.souligne) g.fillRect(x, 102, larg[k], 7);
        x += larg[k];
      });
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return { tex, l: (W / 128) * hauteur };
    }

    // ---------- le tableau (vert sapin, cadre en bois)
    const bois = new THREE.MeshLambertMaterial({ color: '#8a5a33' });
    const tableau = new THREE.Mesh(new THREE.BoxGeometry(5.7, 2.5, 0.12), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
    tableau.position.set(0, 2.95, -0.35);
    tableau.receiveShadow = true;
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(5.9, 2.7, 0.08), bois);
    cadre.position.set(0, 2.95, -0.43);
    scene.add(tableau, cadre);
    for (const x of [-2.5, 2.5]) {
      const pied = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.8, 0.14), bois);
      pied.position.set(x, 0.9, -0.45);
      pied.castShadow = true;
      scene.add(pied);
    }

    // Salle d'écriture magnétique : mur lambrissé, rail de magnets, deux repères de grammaire.
    const fond=new THREE.Mesh(new THREE.BoxGeometry(8,4.7,.2),new THREE.MeshLambertMaterial({color:'#E8DEC7'}));fond.position.set(0,2.35,-1.25);scene.add(fond);
    for(let i=0;i<13;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.6,1.03,.14),bois);b.position.set((i-6)*.61,.515,-1.08);scene.add(b);}
    const rail=new THREE.Mesh(new THREE.BoxGeometry(5.9,.12,.2),new THREE.MeshLambertMaterial({color:'#D5BA83'}));rail.position.set(0,1.56,-.1);scene.add(rail);
    const badges=['1. VERBE','2. SUJET'].map((t,i)=>{const a=dessin([{t,c:'#FFFFFF'}],i?'#2864B7':'#7754BC',.29);const m=new THREE.Mesh(new THREE.PlaneGeometry(a.l,.29),new THREE.MeshBasicMaterial({map:a.tex}));m.position.set(-1.35+i*2.7,4.3,.03);scene.add(m);return m;});
    // ---------- l'aimant en fer à cheval (dessiné en code)
    const aimant = new THREE.Group();
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 12, 28, Math.PI), new THREE.MeshLambertMaterial({ color: '#C0392B' }));
    arc.castShadow = true;
    aimant.add(arc);
    for (const x of [-0.3, 0.3]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 16), new THREE.MeshLambertMaterial({ color: '#C9CED6' }));
      p.position.set(x, -0.11, 0);
      aimant.add(p);
    }
    const MAISON = new THREE.Vector3(1.25, 1.35, 1.4);
    aimant.position.copy(MAISON);
    aimant.userData.libre = true;
    scene.add(aimant);
    const volerVers = async (t) => {
      aimant.userData.libre = false;
      await api.tween(aimant.position, { x: t.base.x, y: t.base.y + 0.62, z: 0.15 }, 0.35, 'sortie');
    };
    const rentrer = async () => {
      await api.tween(aimant.position, { x: MAISON.x, y: MAISON.y, z: MAISON.z }, 0.45, 'entreeSortie');
      aimant.userData.libre = true;
    };

    // ---------- Renardeau et un poussin compagnon
    renard.groupe.position.set(0, 0, 1.0);
    renard.groupe.scale.setScalar(0.85);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poussin', { taille: 0.55, position: [-1.3, 0, 1.4], tourne: 0.3, toucher: true });

    // ---------- état
    const tirage = sujetDivers(api.melanger);
    let manche = -1, etape = '', ouvert = false, fini = false, juste = 0, tour = 0;
    let rateEtape = false, rateManche = false, courante = null, iVerbe = -1, tuiles = [], temps = 0;

    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    const exposer = () => {
      window.__aimants = {
        ouvert, fini, etape, manche, tour, rate: rateEtape, verbe: iVerbe, phrase:courante,
        sujets:tirage.map(p=>p.mots[p.s]),
        bon: etape === 'verbe' ? iVerbe : etape === 'sujet' ? courante.s : -1,
        points: tuiles.map((t) => ecran(t.base)),
      };
    };
    const ouvrir = () => { if (fini) return; ouvert = true; tour++; exposer(); };

    const verbeDe = (p) => p.r + p.t;
    const q3 = (p) => `${p.r}e`; // il / elle : « Qui est-ce qui mange ? »
    const phraseDe = (p) => p.mots.map((m) => (m.startsWith('@') ? verbeDe(p) + m.slice(1) : m)).join(' ');

    // ---------- étiquettes
    function creerTuile(texte, i) {
      const d = dessin([{ t: texte, c: ENCRE }], '#FFF8EC', H_TUILE);
      const cote = new THREE.MeshLambertMaterial({ color: '#E8DCC4' });
      const face = new THREE.MeshBasicMaterial({ map: d.tex });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(d.l, H_TUILE, 0.14), [cote, cote, cote, cote, face, cote]);
      mesh.castShadow = true;
      const t = { texte, l: d.l, mesh, cote, face, base: new THREE.Vector3(), tag: null };
      api.touchable(mesh, () => toucher(i));
      return t;
    }
    function placer() {
      const GAP = 0.22, MAX = 5.3;
      const rangs = [];
      let rang = [], w = 0;
      tuiles.forEach((t, i) => {
        if (rang.length && w + GAP + t.l > MAX) { rangs.push(rang); rang = []; w = 0; }
        w += (rang.length ? GAP : 0) + t.l;
        rang.push(i);
      });
      rangs.push(rang);
      const ys = rangs.length === 1 ? [2.85] : rangs.length === 2 ? [3.42, 2.4] : rangs.map((_, k) => 2.85 + ((rangs.length - 1) / 2 - k) * 1.0);
      rangs.forEach((r, k) => {
        const total = r.reduce((s, i) => s + tuiles[i].l, 0) + GAP * (r.length - 1);
        let x = -total / 2;
        for (const i of r) {
          const t = tuiles[i];
          t.base.set(x + t.l / 2, ys[k], 0);
          t.mesh.position.copy(t.base);
          x += t.l + GAP;
        }
      });
    }
    function etiqueter(t, quoi, couleur) {
      const d = dessin([{ t: quoi, c: '#FFFFFF' }], couleur, 0.3);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(d.l, 0.3), new THREE.MeshBasicMaterial({ map: d.tex }));
      tag.position.set(t.base.x, t.base.y + 0.5, 0.02);
      tag.scale.setScalar(0.01);
      scene.add(tag);
      api.tween(tag.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
      t.tag = tag;
    }
    function repeindre(t, parts, fond) {
      const ancienne = t.face.map;
      t.face.map = dessin(parts, fond, H_TUILE).tex;
      ancienne?.dispose();
    }
    function colorer(t, quoi) {
      const couleur = quoi === 'verbe' ? VIOLET : BLEU;
      t.cote.color.set(couleur);
      repeindre(t, [{ t: t.texte, c: couleur }], quoi === 'verbe' ? '#EFE8FA' : '#E3ECF8');
      etiqueter(t, quoi, couleur);
    }
    function vider() {
      for (const t of tuiles) {
        api.intouchable(t.mesh);
        scene.remove(t.mesh);
        if (t.tag) scene.remove(t.tag);
      }
      tuiles = [];
    }

    // ---------- déroulé
    const finir = () => {
      fini = true;
      ouvert = false;
      etape = '';
      exposer();
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 6 ? 3 : juste >= 4 ? 2 : 1, `${juste} sur ${MANCHES} du premier coup ! Le sujet fait l'action, et la fin du verbe change avec lui.`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      vider();
      courante = tirage[manche];
      iVerbe = courante.mots.findIndex((m) => m.startsWith('@'));
      courante.mots.forEach((m, i) => {
        const texte = m.startsWith('@') ? verbeDe(courante) + m.slice(1) : m;
        tuiles.push(creerTuile(texte, i));
      });
      placer();
      tuiles.forEach((t, i) => {
        t.mesh.scale.setScalar(0.01);
        scene.add(t.mesh);
        api.apres(i * 0.12, () => api.tween(t.mesh.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond'));
      });
      etape = 'verbe';badges[0].material.color.set('#FFFFFF');badges[1].material.color.set('#9AA3AF');
      rateEtape = false;
      rateManche = false;
      hud.consigne(`Phrase ${manche + 1} / ${MANCHES}`);
      hud.question(nb('Attrape le verbe : le mot qui dit l\'action.'));
      api.dire(`${phraseDe(courante)} Attrape le verbe.`);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.8, ouvrir);
    };

    async function toucher(i) {
      if (!ouvert || fini) return;
      const p = courante;
      const t = tuiles[i];
      if (etape === 'sujet' && i === iVerbe) {
        // déjà trouvé : simple rappel, ce n'est pas une erreur
        hud.bandeau('Ça, c\'est le verbe', VIOLET, 900);
        hud.question(nb(`Qui est-ce qui ${q3(p)} ? Attrape le sujet.`));
        return;
      }
      ouvert = false;
      exposer();
      const bon = etape === 'verbe' ? iVerbe : p.s;
      await volerVers(t);

      if (i === bon) {
        // la tuile saute vers l'aimant, se colore, puis retombe à sa place
        await api.tween(t.mesh.position, { y: t.base.y + 0.16 }, 0.15, 'sortie');
        api.etinceler(new THREE.Vector3(t.base.x, t.base.y + 0.3, 0.3));
        colorer(t, etape);
        await api.attendre(0.3);
        api.tween(t.mesh.position, { y: t.base.y }, 0.4, 'rebond');
        void rentrer();
        if (etape === 'verbe') {
          hud.bandeau('Le verbe !', '#2E8B57', 800);
          hud.question(nb(`« ${verbeDe(p)} », c'est le verbe ${p.inf}. Qui est-ce qui ${q3(p)} ?`));
          api.dire(`Oui ! ${verbeDe(p)}, c'est le verbe ${p.inf}. Maintenant, qui est-ce qui ${q3(p)} ? Attrape le sujet.`);
          api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
          etape = 'sujet';badges[0].material.color.set('#9AA3AF');badges[1].material.color.set('#FFFFFF');
          rateEtape = false;
          api.apres(1.0, ouvrir);
          return;
        }
        // sujet trouvé : radical et terminaison du verbe
        if (!rateManche) hud.score(++juste);
        hud.temps((manche + 1) / MANCHES);
        hud.bandeau(rateManche ? 'Bien joué !' : 'Bravo !', '#2E8B57', 900);
        const tv = tuiles[iVerbe];
        repeindre(tv, [{ t: p.r, c: VIOLET }, { t: p.t, c: ORANGE, souligne: true }, { t: p.mots[iVerbe].slice(1), c: ENCRE }], '#EFE8FA');
        const suj = propre(p.mots[p.s]);
        const lettres = p.t.split('').join(', ');
        hud.question(nb(`Sujet : « ${suj} ». Radical « ${p.r} » + terminaison « ${p.t} ».`));
        const debut = rateManche ? 'Bien joué !' : 'Bravo !';
        api.dire(p.pr
          ? `${debut} Le sujet, c'est ${suj}, comme ${p.pr}. Le verbe ${p.inf} finit par ${lettres}. Ici, le radical est ${p.r}.`
          : `${debut} Le sujet, c'est ${suj}. Avec ${suj}, le verbe ${p.inf} finit par ${lettres}. Le radical ${p.r} ne bouge pas.`);
        api.jouer(rateManche ? 'Agree_Gesture' : 'Hop_with_Arms_Raised', { boucle: false, puis: 'Idle_11' });
        ami?.reagir(true);
        etape = 'fin';
        exposer();
        api.apres(6, nouvelle);
        return;
      }

      // erreur : la tuile tremble, on explique, puis l'enfant réessaie
      rateEtape = true;
      rateManche = true;
      api.tween(t.mesh.rotation, { z: 0.15 }, 0.1, 'sortie').then(() => api.tween(t.mesh.rotation, { z: 0 }, 0.5, 'elastique'));
      void rentrer();
      const mot = propre(p.mots[i]);
      const bonMot = etape === 'verbe' ? verbeDe(p) : propre(p.mots[p.s]);
      const expl = etape === 'verbe'
        ? `« ${mot} » ne dit pas l'action. Le verbe, c'est « ${bonMot} » : il dit ce que l'on fait.`
        : `Qui est-ce qui ${q3(p)} ? Ce n'est pas « ${mot} ». C'est « ${bonMot} » : c'est le sujet.`;
      hud.bandeau(`C'était « ${bonMot} »`, '#C0392B', 1500);
      hud.question(nb(expl));
      api.dire(`${expl} Attrape-le avec l'aimant.`);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      ami?.reagir(false);
      api.apres(2.2, ouvrir);
    }

    // ---------- boutons : relire la phrase, aide « Qui est-ce qui… ? »
    const lire = () => {
      if (!courante) { api.dire(IDEE); return; }
      api.dire(phraseDe(courante));
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
    };
    const aide = () => {
      if (!courante || etape === 'fin') { api.dire(IDEE); return; }
      const t = etape === 'verbe'
        ? 'Le verbe dit l\'action : que fait-on dans la phrase ?'
        : `Demande-toi : qui est-ce qui ${q3(courante)} ?`;
      hud.question(nb(t));
      api.dire(t);
      api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
    };
    api.boutons([
      { html: '🔊 Phrase', classe: 'bleu texte', action: lire, touche: ' ' },
      { html: '💡 Aide', classe: 'violet texte', action: aide, touche: 'a' },
    ]);

    hud.consigne('Les aimants du verbe');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`Les aimants du verbe ! ${IDEE}`);
    exposer();
    api.apres(6.5, nouvelle);

    return (dt) => {
      temps += dt;
      // l'aimant flotte doucement quand il attend
      if (aimant.userData.libre) {
        aimant.position.y = MAISON.y + Math.sin(temps * 2.2) * 0.07;
        aimant.rotation.z = Math.sin(temps * 1.3) * 0.08;
      } else {
        aimant.rotation.z = 0;
      }
    };
  },
};
