// jeux/colonnes-romaines.js
// Jeu — Les colonnes romaines (histoire, après la leçon « Les siècles en chiffres romains »).
// Renardeau demande un siècle (de 1 à 21). L'enfant pose des blocs I, V et X sur le haut d'un petit temple
// (dessiné en code) pour écrire ce siècle en chiffres romains, puis touche Valider. Le code calcule la bonne
// écriture (IV, IX, XIV, XIX…) et l'explique. Une frise des grandes périodes montre où se trouve le siècle.
// Pas de chrono, pas de vies : une seule proposition par siècle, l'erreur est toujours expliquée.

const ID = 'colonnes-romaines';
const MANCHES = 8;
const MAX = 5;
const IDEE = "Les siècles s'écrivent en chiffres romains : I vaut 1, V vaut 5 et X vaut 10. Un petit chiffre placé avant un grand se retire : IV vaut 4.";

// ---------- les chiffres romains, calculés par le code
const VAL = { I: 1, V: 5, X: 10, L: 50 };
const TABLE = [[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
/** 14 → ['X', 'IV'] */
const morceaux = (n) => { const t = []; for (const [v, r] of TABLE) while (n >= v) { t.push(r); n -= v; } return t; };
export const romain = (n) => morceaux(n).join('');
/** Valeur d'une écriture (un petit chiffre avant un grand se retire). */
export const valeur = (s) => { let t = 0; for (let i = 0; i < s.length; i++) { const a = VAL[s[i]], b = VAL[s[i + 1]] || 0; t += a < b ? -a : a; } return t; };
/** Vrai si les chiffres ne font que s'additionner (du plus grand au plus petit). */
const additif = (s) => [...s].every((l, i) => i === 0 || VAL[s[i - 1]] >= VAL[l]);
/** « XIV = 10 + (5 − 1) = 14 » */
const somme = (n) => {
  const t = morceaux(n), c = t.join('');
  const p = t.map((r) => (r.length === 2 ? `${VAL[r[1]]} − ${VAL[r[0]]}` : `${VAL[r]}`));
  if (t.length === 1) return t[0].length === 2 ? `${c} = ${p[0]} = ${n}` : `${c} = ${n}`;
  return `${c} = ${t.map((r, i) => (r.length === 2 ? `(${p[i]})` : p[i])).join(' + ')} = ${n}`;
};
const retrait = (n) => { const r = morceaux(n).find((x) => x.length === 2); return r ? `Le ${r[0]} placé avant le ${r[1]} se retire.` : ''; };
const ordinal = (n) => (n === 1 ? '1er' : `${n}e`);
const siecleRomain = (n) => (n === 1 ? 'Ier' : `${romain(n)}e`);
const epeler = (s) => [...s].join(', ');

/** La période du siècle, fidèle à la leçon (deux dates possibles à chaque passage). */
function periode(n) {
  if (n <= 3) return { court: 'Antiquité', phrase: "C'est l'Antiquité." };
  if (n === 4) return { court: 'Antiquité', phrase: "C'est l'Antiquité. Elle se termine en 395 ou en 476 : les historiens en débattent." };
  if (n === 5) return { court: 'Début du Moyen Âge', phrase: "L'Antiquité se termine en 395 ou en 476 : les historiens en débattent." };
  if (n <= 14) return { court: 'Moyen Âge', phrase: "C'est le Moyen Âge." };
  if (n === 15) return { court: 'Fin du Moyen Âge', phrase: 'Le Moyen Âge se termine en 1453 ou en 1492 : les historiens en débattent.' };
  if (n <= 17) return { court: 'Temps modernes', phrase: 'Ce sont les Temps modernes.' };
  if (n <= 19) return { court: n === 18 ? 'Temps modernes' : 'Époque contemporaine', phrase: "L'époque contemporaine commence en 1789 ou en 1815 : les historiens en débattent." };
  if (n === 20) return { court: 'Époque contemporaine', phrase: "C'est l'époque contemporaine." };
  return { court: 'Notre siècle', phrase: "C'est notre siècle ! Il a commencé en 2001." };
}

/** Explication écrite d'une erreur. */
function expliquer(s, n) {
  const v = valeur(s), c = romain(n), r = somme(n);
  if (additif(s) && v === n) return `${s} fait bien ${n}, mais on écrit ${r}. ${retrait(n)}`.trim();
  if (v > 0 && romain(v) === s) return `${s} vaut ${v}. Pour ${n}, on écrit ${r}.${[...s].reverse().join('') === c ? " Attention à l'ordre !" : ''}`;
  return `${s} ne s'écrit pas ainsi. Pour ${n}, on écrit ${r}.`;
}

export function valeurActuelle(s){if(!s||!/^[IVX]+$/.test(s))return null;const v=valeur(s);return v>0&&romain(v)===s?v:null;}
export default {
  id: ID,
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.5, 11], [0, 2.1, 0]], couche: [[0, 2.4, 10], [0, 1.8, 0]] });

    // ---------- le petit temple, dessiné en code
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    const PIERRE = '#E6DAC2', PIERRE2 = '#D3C4A6';
    boite(5.8, 0.45, 2.6, PIERRE2, 0, 0.225, 0); // marche (devant en z = 1,3)
    boite(4.2, 1.85, 0.25, '#CDBFA6', 0, 1.375, -1.0); // mur du fond
    for (const x of [-2.25, 2.25]) {
      boite(0.78, 0.15, 0.78, PIERRE, x, 0.525, -0.3);
      const fut = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 1.55, 16), new THREE.MeshLambertMaterial({ color: '#F3EBDA', flatShading: true }));
      fut.position.set(x, 1.375, -0.3);
      fut.castShadow = fut.receiveShadow = true;
      scene.add(fut);
      boite(0.82, 0.15, 0.82, PIERRE, x, 2.225, -0.3);
    }
    boite(5.3, 0.3, 0.9, PIERRE, 0, 2.45, -0.3); // linteau : les blocs se posent dessus (y = 2,6)

    // Cour de temple : dallage, colonnades secondaires et fronton gravé derrière les blocs.
    for(let i=-5;i<=5;i++)for(let j=0;j<3;j++)boite(.69,.045,.57,(i+j)%2?'#CEBA96':'#F1E5CB',i*.73,.03,1.65+j*.61);
    for(const x of [-3.1,3.1]){boite(.52,2.2,.55,'#DBCBB0',x,1.1,-.8);boite(.7,.19,.72,'#C6B18F',x,2.25,-.8);}
    const guide=document.createElement('canvas');guide.width=512;guide.height=96;
    const ctx=guide.getContext('2d');const texGuide=new THREE.CanvasTexture(guide);texGuide.colorSpace=THREE.SRGBColorSpace;
    const panneauGuide=new THREE.Mesh(new THREE.PlaneGeometry(3.65,.53),new THREE.MeshBasicMaterial({map:texGuide}));panneauGuide.position.set(0,1.78,-.84);scene.add(panneauGuide);
    const afficherValeur=(s)=>{ctx.fillStyle='#EFE3C8';ctx.fillRect(0,0,512,96);ctx.fillStyle='#533D2B';ctx.font='bold 33px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const v=valeurActuelle(s);ctx.fillText(!s?'I = 1  ·  V = 5  ·  X = 10':v===null?s+'  ·  ordre à vérifier':s+' = '+v,256,48,500);texGuide.needsUpdate=true;};afficherValeur('');
    // ---------- la frise des grandes périodes, à l'échelle (de l'an 1 à 2100), sur le devant de la marche
    const LARGEUR = 5.2;
    const xSiecle = (n) => -LARGEUR / 2 + (((n - 0.5) * 100) / 2100) * LARGEUR;
    {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 1024, 0);
      const arret = (an, col) => grad.addColorStop(an / 2100, col);
      // les zones en dégradé : les historiens hésitent entre deux dates
      arret(0, '#7754BC'); arret(395, '#7754BC'); arret(476, '#2864B7'); arret(1453, '#2864B7');
      arret(1492, '#2E8B57'); arret(1789, '#2E8B57'); arret(1815, '#E8731A'); arret(2100, '#E8731A');
      g.fillStyle = grad;
      g.fillRect(0, 0, 1024, 64);
      g.fillStyle = 'rgba(255,248,236,0.75)';
      for (let k = 1; k <= 20; k++) g.fillRect((k * 1024) / 21 - 1.5, 0, 3, 64);
      g.strokeStyle = '#23324A';
      g.lineWidth = 6;
      g.strokeRect(3, 3, 1018, 58);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const frise = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR, 0.34), new THREE.MeshBasicMaterial({ map: t }));
      frise.position.set(0, 0.225, 1.305);
      scene.add(frise);
    }
    const caseOr = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR / 21, 0.42), new THREE.MeshBasicMaterial({ color: '#F2B33D', transparent: true, opacity: 0.65 }));
    caseOr.position.set(xSiecle(21), 0.225, 1.312);
    scene.add(caseOr);
    const repere = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 16), mat('#F2B33D'));
    repere.rotation.set(Math.PI, 0, 0);
    repere.position.set(xSiecle(21), 0.64, 1.22);
    repere.castShadow = true;
    scene.add(repere);
    const montrerSiecle = (n) => {
      const x = xSiecle(n);
      api.tween(repere.position, { x }, 0.6, 'entreeSortie');
      api.tween(caseOr.position, { x }, 0.6, 'entreeSortie');
    };

    // ---------- les blocs I, V, X
    const COUL = { I: '#E8731A', V: '#2864B7', X: '#7754BC' };
    const faces = {};
    const faceLettre = (l) => {
      if (faces[l]) return faces[l];
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = '#C9B48F';
      g.lineWidth = 14;
      g.strokeRect(7, 7, 242, 242);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = COUL[l];
      g.font = 'bold 170px Georgia, "Times New Roman", serif';
      g.fillText(l, 128, 110);
      g.fillStyle = '#23324A';
      g.font = 'bold 44px sans-serif';
      g.fillText(`= ${VAL[l]}`, 128, 212);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return (faces[l] = new THREE.MeshBasicMaterial({ map: t }));
    };
    const geoBloc = new THREE.BoxGeometry(0.8, 0.8, 0.6);
    const cote = mat('#E6DAC2'), coteOr = mat('#F2B33D');
    const Y = 3.0, Z = -0.15;
    const blocs = [];
    const creerBloc = (l, or = false) => {
      const s = or ? coteOr : cote;
      const m = new THREE.Mesh(geoBloc, [s, s, s, s, faceLettre(l), s]);
      m.castShadow = true;
      m.position.set(0, Y, Z);
      m.scale.setScalar(0.01);
      scene.add(m);
      const b = { l, m, x: 0 };
      blocs.push(b);
      return b;
    };
    /** Range les blocs au centre du linteau ; `nouveau` (un bloc, ou true pour tous) est placé sans glisser. */
    const ranger = (nouveau = null) => blocs.forEach((b, i) => {
      b.x = (i - (blocs.length - 1) / 2) * 0.92;
      if (nouveau === true || b === nouveau) b.m.position.setX(b.x);
      else api.tween(b.m.position, { x: b.x }, 0.25, 'sortie');
    });
    const ecarter = (b) => {
      api.intouchable(b.m);
      api.tween(b.m.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, 'sortie').then(() => scene.remove(b.m));
    };
    const vider = () => { for (const b of blocs) ecarter(b); blocs.length = 0; };

    // ---------- Renardeau
    renard.groupe.position.set(-1.35, 0.45, 0.4);
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- état de la partie
    const durs = api.melanger([4, 9, 14, 19]).slice(0, 3);
    const autres = api.melanger([1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17, 18, 20]).slice(0, 4);
    const tirage = api.melanger([...durs, 21, ...autres]);
    let manche = -1, juste = 0, ouvert = false, fini = false, temps = 0;

    const ecran = (x, y, z) => {
      const v = new THREE.Vector3(x, y, z).project(camera);
      return [Math.round(((v.x + 1) / 2) * innerWidth), Math.round(((1 - v.y) / 2) * innerHeight)];
    };
    const exposer = () => {
      afficherValeur(blocs.map(b=>b.l).join(''));
      const enCours = manche >= 0 && manche < MANCHES;
      window[`__${ID}`] = {
        ouvert, fini, manche, juste,
        siecle: enCours ? tirage[manche] : null,
        attendu: enCours ? romain(tirage[manche]) : '',
        blocs: blocs.map((b) => b.l).join(''), valeur:valeurActuelle(blocs.map(b=>b.l).join('')),
        points: blocs.map((b) => ecran(b.x, Y, Z + 0.3)),
      };
    };

    const question = () => `Écris le ${ordinal(tirage[manche])} siècle en chiffres romains.`;
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(question()); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); } });

    const ajouter = (l) => {
      if (!ouvert) return;
      if (blocs.length >= MAX) { hud.bandeau('Pas plus de 5 blocs', '#2864B7', 1200); return; }
      const b = creerBloc(l);
      ranger(b);
      api.tween(b.m.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond');
      api.touchable(b.m, () => enlever(b));
      exposer();
    };

    const enlever = (b) => {
      if (!ouvert) return;
      const i = blocs.indexOf(b);
      if (i < 0) return;
      blocs.splice(i, 1);
      ecarter(b);
      ranger();
      exposer();
    };

    const finir = () => {
      fini = true;
      ouvert = false;
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      exposer();
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const s = juste > 1 ? 's' : '';
      const phrase = `${juste} siècle${s} sur ${MANCHES} bien écrit${s}. Un petit chiffre avant un grand se retire : IV = 4 !`;
      api.dire(phrase);
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1, phrase);
    };

    const nouvelle = () => {
      manche++;
      vider();
      if (manche >= MANCHES) return finir();
      const n = tirage[manche];
      hud.consigne(`Siècle ${manche + 1} / ${MANCHES} · touche un bloc pour l'enlever`);
      hud.question(question());
      api.dire(question());
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      montrerSiecle(n);
      exposer();
      api.apres(0.5, () => { ouvert = true; exposer(); });
    };

    const valider = () => {
      if (!ouvert) return;
      if (!blocs.length) { hud.bandeau("Pose d'abord des blocs", '#2864B7', 1200); return; }
      ouvert = false;
      const n = tirage[manche], c = romain(n), s = blocs.map((b) => b.l).join('');
      for (const b of blocs) api.intouchable(b.m);
      const per = periode(n);
      const debut = (n - 1) * 100 + 1, fin = n * 100;
      hud.temps((manche + 1) / MANCHES);
      hud.consigne(`Frise : ${per.court}`);
      if (s === c) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        for (const b of blocs) api.tween(b.m.position, { y: Y + 0.35 }, 0.2, 'sortie').then(() => api.tween(b.m.position, { y: Y }, 0.4, 'rebond'));
        api.etinceler(new THREE.Vector3(0, Y + 0.2, 0.3));
        hud.question(`${somme(n)}. Le ${siecleRomain(n)} siècle va de ${debut} à ${fin}.`);
        api.dire(`Bravo ! Le ${ordinal(n)} siècle s'écrit ${epeler(c)}. ${retrait(n)} Il va de ${debut} à ${fin}. ${per.phrase}`);
        api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
        exposer();
        api.apres(6, nouvelle);
      } else {
        hud.bandeau(`On écrit ${c}`, '#C0392B', 2200);
        hud.question(expliquer(s, n));
        api.dire(`Presque ! Pour le ${ordinal(n)} siècle, on écrit ${epeler(c)}. ${retrait(n)} ${per.phrase}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        // les blocs de l'enfant s'en vont, la bonne écriture se construit en or
        vider();
        exposer();
        api.apres(0.5, () => {
          for (const l of c) creerBloc(l, true);
          ranger(true);
          blocs.forEach((b, i) => api.apres(i * 0.15, () => api.tween(b.m.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond')));
          exposer();
        });
        api.apres(8, nouvelle);
      }
    };

    api.boutons([
      { html: 'I', action: () => ajouter('I'), touche: 'i' },
      { html: 'V', classe: 'bleu', action: () => ajouter('V'), touche: 'v' },
      { html: 'X', classe: 'violet', action: () => ajouter('X'), touche: 'x' },
      { html: '✓ Valider', classe: 'vert texte', action: valider, touche: 'Enter' },
    ]);

    // ---------- présentation : l'idée, puis notre siècle écrit en or
    hud.score(0);
    hud.temps(0);
    hud.consigne('Les colonnes romaines');
    hud.question(IDEE);
    api.dire(`Les colonnes romaines ! ${IDEE} Nous vivons au 21e siècle, qui a commencé en 2001.`);
    exposer();
    api.apres(5, () => {
      hud.question('Nous vivons au XXIe siècle : XXI = 10 + 10 + 1 = 21.');
      hud.consigne('Frise : notre siècle');
      for (const l of 'XXI') creerBloc(l, true);
      ranger(true);
      blocs.forEach((b, i) => api.apres(i * 0.15, () => api.tween(b.m.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond')));
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
    });
    api.apres(10, nouvelle);

    return (dt) => {
      temps += dt;
      repere.position.setY(0.64 + Math.sin(temps * 3) * 0.04);
    };
  },
};
