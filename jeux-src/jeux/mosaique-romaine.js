// jeux/mosaique-romaine.js
// Jeu — La mosaïque romaine (histoire, après la leçon « Vivre à Rome »).
// Un motif géométrique romain de 5 × 5 cases est incomplet. Il est pareil à gauche et à droite, en haut et en bas :
// l'enfant pose le carreau de la bonne couleur dans la case entourée (4 gros boutons de couleur).
// Entre deux motifs, une question sur la vie à Rome, tirée de la leçon. 7 manches : 4 motifs et 3 questions.
// Toutes les réponses sont calculées par le code (couleur du motif, bonne réponse de la question).
// Pas de chrono, pas de vies. Une erreur est toujours expliquée. Le décor est dessiné en code (formes simples).

const COULEURS = {
  R: { mot: 'Rouge', fem: 'rouge', hex: '#C0392B', texte: '#FFFFFF' },
  N: { mot: 'Noir', fem: 'noire', hex: '#23324A', texte: '#FFFFFF' },
  B: { mot: 'Blanc', fem: 'blanche', hex: '#FFF8EC', texte: '#23324A' },
  J: { mot: 'Jaune', fem: 'jaune', hex: '#F2B33D', texte: '#23324A' },
};
const ORDRE = ['R', 'N', 'B', 'J'];

// motifs symétriques (gauche-droite et haut-bas) : la couleur d'une case manquante se lit dans la case « en face »
export const MOTIFS = [
  ['NBRBN', 'BJRJB', 'RRNRR', 'BJRJB', 'NBRBN'],
  ['BBNBB', 'BNRNB', 'NRJRN', 'BNRNB', 'BBNBB'],
  ['RNRNR', 'NJBJN', 'RBNBR', 'NJBJN', 'RNRNR'],
  ['JBRBJ', 'BNBNB', 'RBJBR', 'BNBNB', 'JBRBJ'],
  ['NJBJN', 'JRBRJ', 'BBNBB', 'JRBRJ', 'NJBJN'],
];

// questions tirées de la leçon « Vivre à Rome »
const QUESTIONS = [
  { q: 'Où va-t-on se laver et se retrouver ?', bon: 'Thermes', faux: ['Forum', 'Aqueduc'], dit: 'les thermes', fait: 'À Rome, on se lave et on se retrouve aux thermes.' },
  { q: 'Où fait-on du commerce et parle-t-on de la ville ?', bon: 'Forum', faux: ['Thermes', 'Amphithéâtre'], dit: 'le forum', fait: 'Au forum, on fait du commerce et on discute des affaires de la ville.' },
  { q: 'Où regarde-t-on les spectacles ?', bon: 'Amphithéâtre', faux: ['Thermes', 'Aqueduc'], dit: "l'amphithéâtre", fait: "On assiste aux spectacles dans l'amphithéâtre." },
  { q: "Qu'est-ce qui amène l'eau jusqu'à Rome ?", bon: 'Aqueduc', faux: ['Forum', 'Amphithéâtre'], dit: "l'aqueduc", fait: "Les aqueducs amènent l'eau." },
  { q: 'Qui est le premier empereur de Rome ?', bon: 'Auguste', faux: ['Clovis', 'Charlemagne'], dit: 'Auguste', fait: "Le premier empereur s'appelle Auguste. Il règne de 27 avant Jésus-Christ à 14 après Jésus-Christ." },
  { q: "Rome est la capitale d'un très grand… ?", bon: 'Empire', faux: ['Village', 'Château'], dit: 'un empire', fait: "Il y a environ 2 000 ans, Rome est la capitale d'un très grand empire autour de la mer Méditerranée." },
  { q: "Autour de quelle mer s'étend l'empire romain ?", bon: 'Méditerranée', faux: ['Mer du Nord', 'Mer Baltique'], dit: 'la Méditerranée', fait: "L'empire romain s'étend tout autour de la mer Méditerranée." },
  { q: 'À Rome, qui est privé de liberté ?', bon: 'Les esclaves', faux: ['Les citoyens', "L'empereur"], dit: 'les esclaves', fait: 'La société est très inégale : de nombreux esclaves sont privés de liberté.' },
  { q: 'À Rome, tout le monde vit-il pareil ?', bon: 'Non', faux: ['Oui'], dit: 'non', fait: 'La société est très inégale : il y a des citoyens riches, des pauvres et de nombreux esclaves.' },
];

const PLAN = ['motif', 'question', 'motif', 'question', 'motif', 'question', 'motif'];
const MANCHES = PLAN.length;
const IDEE = "Il y a environ 2 000 ans, Rome est la capitale d'un très grand empire. Les Romains décorent leurs sols de mosaïques : répare-les !";
const QUESTION_CASE = 'Quelle couleur va dans la case entourée ?';
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

export const miroirsCase=k=>{const r=Math.floor(k/5),c=k%5;return [...new Set([r*5+4-c,(4-r)*5+c,(4-r)*5+4-c])].filter(m=>m!==k);};
export function manquesValides(g,melange,n=3){
  const toutes=Array.from({length:25},(_,i)=>i).filter(i=>i!==12);
  for(let i=0;i<80;i++){
    const tir=melange(toutes).slice(0,n);const set=new Set(tir);
    if(tir.every(k=>miroirsCase(k).some(m=>!set.has(m)))&&new Set(tir.map(k=>g[Math.floor(k/5)][k%5])).size>=2)return tir.sort((a,b)=>a-b);
  }
  // Secours déterministe : cherche toutes les combinaisons (au plus C(24,4)).
  const chercher=(debut,t)=>{if(t.length===n){const set=new Set(t);return t.every(k=>miroirsCase(k).some(m=>!set.has(m)))&&new Set(t.map(k=>g[Math.floor(k/5)][k%5])).size>=2?t:null;}for(let i=debut;i<toutes.length;i++){const r=chercher(i+1,[...t,toutes[i]]);if(r)return r;}return null;};
  return chercher(0,[])||[0,3,11,19].slice(0,n);
}
export default {
  id: 'mosaique-romaine',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 3, 11], [0, 3, 0]], couche: [[0, 3.1, 8.5], [0, 2.6, 0]] });
    api.boutons([]);

    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const boite = (l, h, p, c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    // ---------- décor : dallage, socle de pierre, deux colonnes
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), mat('#E3C9A0'));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.position.set(0, 0.01, 1.2);
    sol.receiveShadow = true;
    scene.add(sol);
    const socle = boite(3.7, 1.2, 1.0, '#D9CDB8');
    socle.position.set(0, 0.6, -0.1);
    scene.add(socle);
    for (const x of [-2.35, 2.35]) {
      const fut = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 4.0, 20), mat('#F1E8D6'));
      fut.position.set(x, 2.2, -0.5);
      fut.castShadow = true;
      const base = boite(0.62, 0.2, 0.62, '#D9CDB8');
      base.position.set(x, 0.1, -0.5);
      const chapiteau = boite(0.66, 0.22, 0.66, '#D9CDB8');
      chapiteau.position.set(x, 4.31, -0.5);
      scene.add(fut, base, chapiteau);
    }

    // Atrium : opus tessellatum, fresque ocre et entablement.
    const mur=boite(8.8,4.7,.18,'#DEB788');mur.position.set(0,2.4,-1.2);scene.add(mur);
    for(let k=0;k<11;k++)for(let j=0;j<5;j++){
      const t=boite(.68,.035,.68,(k+j)%2?'#CBB69B':'#F5E9D1');t.position.set((k-5)*.72,.035,1+j*.72);scene.add(t);
    }
    for(const y of [.48,4.25]){const bande=boite(8.8,.21,.08,'#9F4935');bande.position.set(0,y,-1.07);scene.add(bande);}
    // ---------- la mosaïque : cadre, mortier, frise noire et blanche, 25 cases de 4 tesselles
    const panneau = new THREE.Group();
    panneau.position.set(0, 2.85, 0);
    panneau.rotation.set(-0.12, 0, 0);
    scene.add(panneau);
    const cadre = boite(3.36, 3.36, 0.14, '#C9B79A');
    cadre.position.set(0, 0, -0.04);
    const mortier = boite(3.0, 3.0, 0.1, '#B8AA90');
    panneau.add(cadre, mortier);

    const geoFrise = new THREE.BoxGeometry(0.13, 0.13, 0.05);
    const matsFrise = [mat('#23324A'), mat('#FFF8EC')];
    for (let i = 0; i < 20; i++) {
      const t = -1.68 + (i + 0.5) * (3.36 / 20);
      for (const y of [1.59, -1.59]) {
        const m = new THREE.Mesh(geoFrise, matsFrise[i % 2]);
        m.position.set(t, y, 0.055);
        panneau.add(m);
      }
    }
    for (let i = 0; i < 18; i++) {
      const t = -1.5 + (i + 0.5) * (3.0 / 18);
      for (const x of [1.59, -1.59]) {
        const m = new THREE.Mesh(geoFrise, matsFrise[(i + 1) % 2]);
        m.position.set(x, t, 0.055);
        panneau.add(m);
      }
    }

    const PAS = 0.56;
    const geoTess = new THREE.BoxGeometry(0.245, 0.245, 0.06);
    const cases = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const x = (c - 2) * PAS, y = (2 - r) * PAS;
        const tess = [];
        for (const dx of [-0.135, 0.135]) {
          for (const dy of [-0.135, 0.135]) {
            const m = new THREE.Mesh(geoTess, mat('#FFFFFF'));
            m.position.set(x + dx, y + dy, 0.08);
            m.receiveShadow = true;
            m.userData.nuance = (Math.random() - 0.5) * 0.08;
            m.visible = false;
            panneau.add(m);
            tess.push(m);
          }
        }
        cases.push({ r, c, x, y, tess, cle: null });
      }
    }
    const indice = (r, c) => r * 5 + c;
    const monde = (k) => { panneau.updateMatrixWorld(true); return panneau.localToWorld(new THREE.Vector3(cases[k].x, cases[k].y, 0.15)); };

    /** Pose (ou enlève, cle = null) les tesselles d'une case. */
    const colorer = (k, cle, { anim = false, delai = 0 } = {}) => {
      const cs = cases[k];
      const faire = () => {
        cs.cle = cle;
        for (const m of cs.tess) {
          if (!cle) {
            if (anim && m.visible) api.tween(m.scale, { x: 0.05, y: 0.05, z: 0.05 }, 0.25, 'sortie').then(() => { if (!cs.cle) m.visible = false; });
            else m.visible = false;
            continue;
          }
          m.visible = true;
          m.material.color.set(COULEURS[cle].hex).offsetHSL(0, 0, m.userData.nuance);
          if (anim) { m.scale.setScalar(0.05); api.tween(m.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'); } else m.scale.setScalar(1);
        }
      };
      if (delai > 0) api.apres(delai, faire); else faire();
    };

    /** Affiche un motif ; les cases de `manquantes` restent vides. Seules les cases qui changent s'animent. */
    const montrer = (grille, manquantes) => {
      const vides = new Set(manquantes);
      cases.forEach((cs, k) => {
        const cle = vides.has(k) ? null : grille[cs.r][cs.c];
        if (cs.cle === cle) return;
        colorer(k, cle, { anim: true, delai: (cs.r + cs.c) * 0.05 + 0.01 });
      });
    };

    // cadres lumineux : orange autour de la case à remplir, vert autour de la case « en face » (aide)
    const anneau = (couleur) => {
      const g = new THREE.Group();
      const m = new THREE.MeshBasicMaterial({ color: couleur });
      const L = PAS + 0.04, e = 0.07;
      for (const [x, y, l, h] of [[0, L / 2, L + e, e], [0, -L / 2, L + e, e], [L / 2, 0, e, L + e], [-L / 2, 0, e, L + e]]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(l, h, 0.05), m);
        b.position.set(x, y, 0);
        g.add(b);
      }
      g.visible = false;
      panneau.add(g);
      return g;
    };
    const cible = anneau('#E8731A');
    const repere = anneau('#2E8B57');
    const placer = (a, k) => { a.position.set(cases[k].x, cases[k].y, 0.13); a.visible = true; };

    // ---------- Renardeau, à droite devant la mosaïque
    renard.groupe.position.set(1.55, 0, 2.6);
    renard.groupe.scale.setScalar(0.8);
    renard.groupe.rotation.set(0, -0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- état de la partie
    const motifs = api.melanger(MOTIFS).slice(0, 4);
    const questions = api.melanger(QUESTIONS).slice(0, 3);
    let manche = -1, score = 0, ouvert = false, fini = false, etape = 0, bon = -1, nbChoix = 0, type = '';
    let iCase = 0, deja = false, grille = null, manques = [], vides = new Set(), erreursMotif = 0;
    let nMotif = 0, nQuestion = 0, q = null, boutonsQ = [], temps = 0;

    const exposer = () => {
      window['__mosaique-romaine'] = { ouvert, fini, manche, type, bon, n: nbChoix, etape, case: iCase, deja, score, manques:[...manques], vides:[...vides], grille };
    };

    /** Trois cases à vider, jamais le centre ; chacune garde au moins une case « en face » visible. */
    const choisirManques=(g)=>manquesValides(g,api.melanger, nMotif===1?2:nMotif===4?4:3);
    /** Cases symétriques d'une case : gauche-droite, haut-bas, coin opposé. */
    function miroirs(k) {
      const { r, c } = cases[k];
      return [[r, 4 - c], [4 - r, c], [4 - r, 4 - c]].filter(([a, b]) => a !== r || b !== c).map(([a, b]) => indice(a, b));
    }

    const boutonsCouleurs = () => {
      const els = api.boutons(ORDRE.map((cle, i) => ({ html: COULEURS[cle].mot, classe: 'texte', action: () => choisirCouleur(i), touche: String(i + 1) })));
      els.forEach((el, i) => {
        const c = COULEURS[ORDRE[i]];
        el.style.background = c.hex;
        el.style.color = c.texte;
        if (ORDRE[i] === 'B') el.style.boxShadow = 'inset 0 0 0 3px #23324A';
      });
    };

    const ouvrirCase = () => {
      if (fini) return;
      const k = manques[iCase];
      placer(cible, k);
      repere.visible = false;
      bon = ORDRE.indexOf(grille[cases[k].r][cases[k].c]);
      nbChoix = 4;
      deja = false;
      hud.consigne(`Motif ${nMotif} / ${motifs.length} — case ${iCase + 1} / ${manques.length}`);
      hud.question(nb(QUESTION_CASE));
      ouvert = true;
      etape++;
      exposer();
    };

    function choisirCouleur(i) {
      if (!ouvert || type !== 'motif') return;
      ouvert = false;
      exposer();
      const k = manques[iCase];
      const juste = grille[cases[k].r][cases[k].c];
      if (ORDRE[i] === juste) {
        colorer(k, juste, { anim: true });
        vides.delete(k);
        api.etinceler(monde(k));
        cible.visible = false;
        repere.visible = false;
        hud.bandeau('Bien posé !', '#2E8B57', 700);
        iCase++;
        if (iCase < manques.length) {
          api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
          api.apres(0.9, ouvrirCase);
        } else api.apres(0.7, motifFini);
        return;
      }
      // erreur : on montre le carreau choisi, puis on montre la case « en face » qui donne la bonne couleur
      erreursMotif++;
      const m = miroirs(k).find((x) => !vides.has(x));
      colorer(k, ORDRE[i], { anim: true });
      api.apres(1.6, () => colorer(k, null, { anim: true }));
      placer(repere, m);
      api.etinceler(monde(m), '#2E8B57');
      const texte = `La case entourée de vert est ${COULEURS[juste].fem}. Le motif est pareil des deux côtés : il faut la même couleur.`;
      hud.bandeau('Regarde en face !', '#C0392B', 1500);
      hud.question(nb(texte));
      api.dire(`Pas tout à fait. ${texte}`);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      api.apres(3.6, () => {
        if (fini) return;
        hud.question(nb(QUESTION_CASE));
        deja = true;
        ouvert = true;
        etape++;
        exposer();
      });
    }

    function motifFini() {
      cible.visible = false;
      repere.visible = false;
      if (erreursMotif === 0) hud.score(++score);
      hud.temps((manche + 1) / MANCHES);
      hud.bandeau(erreursMotif === 0 ? 'Motif parfait !' : 'Motif réparé !', '#2E8B57', 1100);
      hud.question(nb('Le motif est complet !'));
      api.dire(erreursMotif === 0 ? 'Bravo ! Le motif est complet.' : 'Bien joué ! Le motif est complet.');
      api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
      api.etinceler(monde(indice(2, 2)));
      api.tween(panneau.rotation, { y: 0.12 }, 0.3, 'sortie').then(() => api.tween(panneau.rotation, { y: 0 }, 0.6, 'elastique'));
      api.apres(2.4, nouvelle);
    }

    function repondre(i) {
      if (!ouvert || type !== 'question') return;
      ouvert = false;
      exposer();
      hud.temps((manche + 1) / MANCHES);
      if (boutonsQ[bon]) boutonsQ[bon].style.outline = '5px solid #F2B33D';
      if (i === bon) {
        hud.score(++score);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        hud.question(nb(q.fait));
        api.dire(`Bravo ! ${q.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Talk_with_Right_Hand_Open' });
        api.etinceler(new THREE.Vector3(1.55, 1.9, 2.6));
        api.apres(4.8, nouvelle);
      } else {
        if (boutonsQ[i]) boutonsQ[i].style.opacity = '0.5';
        hud.bandeau(`C'était : ${q.bon}`, '#C0392B', 2000);
        const texte = `La bonne réponse : ${q.dit}. ${q.fait}`;
        hud.question(nb(texte));
        api.dire(`Pas tout à fait. ${texte}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.apres(6.5, nouvelle);
      }
    }

    function finir() {
      fini = true;
      ouvert = false;
      type = '';
      api.boutons([]);
      cible.visible = false;
      repere.visible = false;
      hud.consigne('');
      hud.question(null);
      const etoiles = score >= 6 ? 3 : score >= 4 ? 2 : 1;
      const s = score > 1 ? 's' : '';
      const phrase = `${score} réussite${s} sur ${MANCHES} ! Forum, thermes, amphithéâtre : tu connais Rome !`;
      api.dire("Bravo pour tes mosaïques ! Il y a environ 2 000 ans, à Rome, on allait au forum, aux thermes et à l'amphithéâtre.");
      api.jouer(score >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.terminer(etoiles, phrase);
    }

    function nouvelle() {
      if (fini) return;
      manche++;
      if (manche >= MANCHES) return finir();
      type = PLAN[manche];
      if (type === 'motif') {
        grille = motifs[nMotif++];
        manques = choisirManques(grille);
        vides = new Set(manques);
        erreursMotif = 0;
        iCase = 0;
        montrer(grille, manques);
        boutonsCouleurs();
        hud.consigne(`Motif ${nMotif} / ${motifs.length} : pose les carreaux`);
        hud.question(nb('Des carreaux manquent. Le motif est pareil des deux côtés !'));
        api.dire(nMotif === 1
          ? 'Des carreaux manquent. Le motif est pareil à gauche et à droite, en haut et en bas. Quelle couleur va dans la case entourée ?'
          : 'Un nouveau motif ! Quelle couleur manque ?');
        api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
        api.apres(1.8, ouvrirCase);
      } else {
        q = questions[nQuestion++];
        cible.visible = false;
        repere.visible = false;
        const choix = api.melanger([q.bon, ...q.faux]);
        bon = choix.indexOf(q.bon);
        nbChoix = choix.length;
        boutonsQ = api.boutons(choix.map((t, i) => ({ html: t, classe: 'bleu texte', action: () => repondre(i), touche: String(i + 1) })));
        hud.consigne(`Question ${nQuestion} / ${questions.length} : la vie à Rome`);
        hud.question(nb(q.q));
        api.dire(q.q);
        api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
        api.apres(0.6, () => { if (fini) return; deja = false; ouvert = true; etape++; exposer(); });
      }
    }

    // toucher Renardeau : il redit la consigne
    api.touchable(renard.groupe, () => {
      if (!ouvert) return;
      if(type==='motif'){const k=manques[iCase];const m=miroirsCase(k).find(x=>!vides.has(x));if(m!==undefined)placer(repere,m);}
      api.dire(type === 'question' ? q.q : 'Quelle couleur va dans la case entourée ? Regarde la case en face : le motif est pareil des deux côtés.');
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
    });

    // ---------- présentation : un premier motif entier pendant que Renardeau présente le jeu
    hud.consigne('La mosaïque romaine');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`La mosaïque romaine ! ${IDEE}`);
    montrer(motifs[0], []);
    exposer();
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;
      const p = 1 + 0.07 * Math.sin(temps * 6);
      cible.scale.setScalar(p);
      repere.scale.setScalar(1 + 0.07 * Math.sin(temps * 6 + 1.5));
    };
  },
};
