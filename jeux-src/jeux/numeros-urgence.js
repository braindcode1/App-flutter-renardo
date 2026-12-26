// jeux/numeros-urgence.js
// Jeu — Le bon numéro (sécurité, après la leçon « Les numéros d'urgence »).
// Une situation est lue. L'enfant touche le numéro utile parmi de gros boutons : 15 (SAMU), 17 (police),
// 18 (pompiers), 112 (urgence européenne), 119 (enfance en danger), 114 (personnes sourdes, par SMS).
// Le 112 est accepté pour toute urgence vitale. Trois manches portent sur l'appel lui-même :
// dire qui, où, quoi ; répondre sans raccrocher ; ne jamais appeler pour jouer.
// Ton rassurant : aucune image d'accident, seulement Renardeau, un poussin compagnon et un grand téléphone dessiné en code.
// Pas de chrono, pas de vies ; chaque erreur est expliquée.

export const NUMEROS = {
  '15': { role: 'le SAMU, pour la santé', court: 'SAMU', couleur: '#2E8B57', classe: 'vert' },
  '17': { role: 'la police ou la gendarmerie', court: 'Police', couleur: '#2864B7', classe: 'bleu' },
  '18': { role: 'les pompiers', court: 'Pompiers', couleur: '#C0392B', classe: 'rouge' },
  '112': { role: "le numéro d'urgence européen", court: 'Europe', couleur: '#7754BC', classe: 'violet' },
  '119': { role: 'pour les enfants en danger', court: 'Enfance', couleur: '#23324A', classe: 'encre' },
  '114': { role: 'pour les personnes qui ne peuvent pas entendre ou parler, par SMS', court: 'SMS', couleur: '#E8731A', classe: '' },
};
const TOUS = ['15', '17', '18', '112', '119', '114'];

const F15 = 'Le 15, c\'est le SAMU : il aide quand quelqu\'un fait un malaise ou est gravement blessé.';
const F17 = 'Le 17, c\'est la police ou la gendarmerie : elles viennent quand quelqu\'un vole ou fait du mal.';
const F18 = 'Le 18, ce sont les pompiers : ils viennent pour un feu ou un accident.';

// n : le numéro attendu ; vital : le 112 est accepté aussi ; eviter : numéros jamais proposés (réponses discutables).
export const GROUPES = [
  [
    { q: 'Un adulte fait un malaise et ne répond plus.', n: '15', vital: true, autres:['18'], fait: F15 },
    { q: 'Quelqu\'un s\'est fait très mal et ne peut plus bouger.', n: '15', vital: true, autres:['18'], fait: F15 },
  ],
  [
    { q: 'Tu vois de la fumée sortir d\'une fenêtre.', n: '18', vital: true, fait: F18 },
    { q: 'Une poubelle prend feu dans la rue.', n: '18', vital: true, fait: F18 },
  ],
  [
    { q: 'Quelqu\'un casse la porte du voisin pour voler.', n: '17', vital: true, fait: F17 },
    { q: 'Une personne menace des enfants dans la rue.', n: '17', vital: true, fait: F17 },
  ],
  [
    { q: 'En vacances en Italie, quelqu\'un fait un malaise.', n: '112', vital: false, fait: 'Le 112 marche dans toute l’Union européenne, et aussi en France. Les 15, 17 et 18 sont des numéros français.' },
  ],
  [
    { q: 'Un enfant te parle de violences chez lui, sans danger immédiat ici.', n: '119', vital: false, eviter: ['17', '112'], fait: 'Le 119 écoute les enfants en danger gratuitement. Si le danger est immédiat, appelle le 17 ou le 112. Parles-en à un adulte de confiance.' },
  ],
  [
    { q: 'En France, une personne ne peut ni entendre ni parler au téléphone. Comment alerter les secours ?', n: '114', vital: false, eviter: ['112'], fait: 'En France, le 114 aide à alerter les secours par SMS si une personne ne peut pas entendre ou parler.' },
  ],
];

const T_DIRE = {
  texte: true,
  q: 'Tu appelles les secours. Que dois-tu dire ?',
  choix: [{ t: 'Qui, où, quoi', ok: true }, { t: 'Je crie fort', ok: false }, { t: 'Rien du tout', ok: false }],
  fait: 'Reste calme et dis qui tu es, où tu es, ton adresse, et ce qui se passe.',
  ecran: ['Qui ?', 'Où ?', 'Quoi ?'],
};
const T_JOUER = {
  texte: true,
  q: 'Ton copain veut appeler le 18 pour rigoler. Que fais-tu ?',
  choix: [{ t: 'Je dis non', ok: true }, { t: 'On appelle', ok: false }, { t: 'Je ris aussi', ok: false }],
  fait: 'On n\'appelle jamais pour s\'amuser : la ligne doit rester libre pour les personnes qui ont besoin d\'aide.',
  ecran: ['Ligne', 'libre', 'merci !'],
};
const T_REPONDRE = {
  texte: true,
  q: 'Au téléphone, on te pose des questions. Que fais-tu ?',
  choix: [{ t: 'Je réponds', ok: true }, { t: 'Je raccroche', ok: false }, { t: 'Je pars', ok: false }],
  fait: 'Réponds aux questions et ne raccroche pas avant qu\'on te le dise.',
  ecran: ['Allô ?', 'Je', 'réponds'],
};

const IDEE = 'En cas d\'urgence, on appelle un numéro gratuit et on reste calme. Le 112 marche dans toute l’Union européenne.';

export function numerosChoix(m,melange){const valides=[m.n,...(m.vital?['112']:[]),...(m.autres||[])];const bons=[...new Set(valides)];const pool=melange(TOUS.filter(c=>!bons.includes(c)&&!(m.eviter||[]).includes(c))).slice(0,4-bons.length);const choix=[...bons,...pool].sort((a,b)=>Number(a)-Number(b));return {choix,bons:choix.map((c,i)=>bons.includes(c)?i:-1).filter(i=>i>=0)};}
export default {
  id: 'numeros-urgence',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.4, 8.2], [0.1, 1.4, 0]], couche: [[0, 2.2, 8.5], [0, 1.3, 0]] });

    // Centre de formation : mur calme, bureau factice et grand avertissement permanent « SIMULATION ».
    const bloc=(l,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(l,h,p),new THREE.MeshLambertMaterial({color:c}));o.position.set(x,y,z);scene.add(o);return o;};
    bloc(8,4.2,.18,'#DDE9E7',0,2.1,-1.3);for(let i=0;i<8;i++)bloc(.10,3.8,.08,'#B2C7C6',-3.5+i,1.9,-1.18);bloc(8,.19,.08,'#537C80',0,.35,-1.16);
    const signC=document.createElement('canvas');signC.width=640;signC.height=110;const sg=signC.getContext('2d');sg.fillStyle='#15394C';sg.fillRect(0,0,640,110);sg.fillStyle='#FFF8EC';sg.textAlign='center';sg.font='bold 38px sans-serif';sg.fillText('SIMULATION · AUCUN APPEL',320,67);const st=new THREE.CanvasTexture(signC);st.colorSpace=THREE.SRGBColorSpace;const panneau=new THREE.Mesh(new THREE.PlaneGeometry(3.9,.67),new THREE.MeshBasicMaterial({map:st}));panneau.position.set(0,3.3,-1.12);scene.add(panneau);
    // ---------- le grand téléphone (dessiné en code), avec un écran en canvas
    const toile = document.createElement('canvas');
    toile.width = 256;
    toile.height = 432;
    const ctx = toile.getContext('2d');
    const tex = new THREE.CanvasTexture(toile);
    tex.colorSpace = THREE.SRGBColorSpace;

    const ajuster = (texte, taille, largeur) => {
      let t = taille;
      ctx.font = `bold ${t}px sans-serif`;
      while (ctx.measureText(texte).width > largeur && t > 24) { t -= 4; ctx.font = `bold ${t}px sans-serif`; }
    };
    /** Écrit sur l'écran : un bandeau en haut, un gros texte au milieu, une ligne en bas. */
    function afficher(haut, gros, bas, couleur) {
      ctx.fillStyle = '#FFF8EC';
      ctx.fillRect(0, 0, 256, 432);
      ctx.fillStyle = couleur;
      ctx.fillRect(0, 0, 256, 74);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFF8EC';
      ajuster(haut, 34, 230);
      ctx.fillText(haut, 128, 38);
      ctx.fillStyle = couleur;
      ajuster(gros, 130, 226);
      ctx.fillText(gros, 128, 215);
      ctx.fillStyle = '#23324A';
      ajuster(bas, 36, 230);
      ctx.fillText(bas, 128, 355);
      tex.needsUpdate = true;
    }

    const telephone = new THREE.Group();
    const corps = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 0.16), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    corps.castShadow = true;
    const vitre = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.6), new THREE.MeshBasicMaterial({ map: tex }));
    vitre.position.set(0, 0.12, 0.085);
    const touche = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    touche.rotation.set(Math.PI / 2, 0, 0);
    touche.position.set(0, -0.86, 0.09);
    telephone.add(corps, vitre, touche);
    const Y_TEL = 1.4;
    telephone.position.set(1.2, Y_TEL, 0);
    telephone.rotation.set(0, -0.18, 0);
    const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.3, 32), new THREE.MeshLambertMaterial({ color: '#D9CDB8' }));
    socle.position.set(1.2, 0.15, 0);
    socle.castShadow = socle.receiveShadow = true;
    scene.add(telephone, socle);
    afficher('Urgence', '?', 'appel gratuit', '#E8731A');

    // ---------- Renardeau et un poussin compagnon
    renard.groupe.position.set(-1.15, 0, 0.3);
    renard.groupe.rotation.set(0, 0.25, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const ami = await api.animal('poussin', { taille: 0.45, position: [0.05, 0, 1.4], tourne: -0.3, toucher: true });

    // ---------- tirage des manches : 6 situations (une par numéro) et 3 questions sur l'appel
    const situations = api.melanger(GROUPES.map((g) => g[api.hasard(g.length)]));
    const ordre = [situations[0], situations[1], T_DIRE, situations[2], situations[3], T_JOUER, situations[4], situations[5], T_REPONDRE];
    const N = ordre.length;

    let manche = -1, juste = 0, ouvert = false, choix = [], bons = [], temps = 0;

    const exposer = () => {
      const e = { ouvert, manche, total: N, bons: [...bons], nb: choix.length, choix, situation:ordre[manche], simulation:true };
      window.__numerosUrgence = e;
      window['__numeros-urgence'] = e;
    };

    api.touchable(renard.groupe, () => {
      if (ouvert && ordre[manche]) { api.dire(ordre[manche].q); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    const finir = () => {
      ouvert = false;
      api.boutons([]);
      hud.consigne('');
      hud.question(null);
      exposer();
      afficher('Bravo', '112', 'reste calme', '#7754BC');
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} bonne${s} réponse${s} sur ${N}. Reste calme, dis qui tu es et où tu es. Et on n'appelle jamais pour jouer !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= N) return finir();
      const m = ordre[manche];
      if (m.texte) {
        choix = api.melanger(m.choix);
        bons = choix.map((c, i) => (c.ok ? i : -1)).filter((i) => i >= 0);
        api.boutons(choix.map((c, i) => ({ html: c.t, classe: `${['bleu', 'violet', 'encre'][i % 3]} texte`, action: () => repondre(i), touche: String(i + 1) })));
        afficher('Au téléphone', '…', 'que faire ?', '#2864B7');
      } else {
        ({choix,bons}=numerosChoix(m,api.melanger));
        api.boutons(choix.map((c, i) => ({ html: c, classe: NUMEROS[c].classe, action: () => repondre(i), touche: String(i + 1) })));
        afficher('Urgence', '?', 'quel numéro ?', '#E8731A');
      }
      hud.consigne(`Situation ${manche + 1} / ${N}`);
      hud.question(m.q);
      api.dire(m.q);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.4, () => { ouvert = true; exposer(); });
    };

    const sauter = () => {
      api.tween(telephone.position, { y: Y_TEL + 0.3 }, 0.22, 'sortie').then(() => api.tween(telephone.position, { y: Y_TEL }, 0.45, 'rebond'));
    };

    function repondre(i) {
      if (!ouvert || i < 0 || i >= choix.length) return;
      ouvert = false;
      exposer();
      const m = ordre[manche];
      const bien = bons.includes(i);
      hud.temps((manche + 1) / N);
      sauter();
      ami?.reagir(bien);
      if (bien) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1000);
        api.etinceler(new THREE.Vector3(1.2, Y_TEL + 0.6, 0.4));
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        if (m.texte) {
          afficher(m.ecran[0], m.ecran[1], m.ecran[2], '#2E8B57');
          hud.question(m.fait);
          api.dire(`Oui ! ${m.fait}`);
        } else {
          const c = choix[i];
          afficher('Appel gratuit', c, NUMEROS[c].court, NUMEROS[c].couleur);
          const phrase = c !== m.n ? `Oui, le ${c} permet aussi d'alerter les secours dans cette situation. ${m.fait}` : m.fait;
          hud.question(phrase);
          api.dire(`Oui ! ${phrase}`);
        }
        api.apres(5.5, nouvelle);
      } else {
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.tween(telephone.rotation, { z: 0.15 }, 0.1, 'sortie').then(() => api.tween(telephone.rotation, { z: 0 }, 0.5, 'elastique'));
        if (m.texte) {
          const bon = choix[bons[0]].t;
          afficher(m.ecran[0], m.ecran[1], m.ecran[2], '#2864B7');
          hud.bandeau(`C'était « ${bon} »`, '#C0392B', 2200);
          hud.question(m.fait);
          api.dire(`Pas tout à fait. ${m.fait}`);
        } else {
          const c = choix[i];
          const autre = [ ...(m.vital?['112']:[]), ...(m.autres||[]) ].map(n=>' ou le '+n).join('');
          afficher('Appel gratuit', m.n, NUMEROS[m.n].court, NUMEROS[m.n].couleur);
          hud.bandeau(`C'était le ${m.n}`, '#C0392B', 2200);
          const phrase = `Le ${c}, c'est ${NUMEROS[c].role}. Ici, il fallait le ${m.n}${autre}. ${m.fait}`;
          hud.question(phrase);
          api.dire(`Pas tout à fait. ${phrase}`);
        }
        api.apres(7.5, nouvelle);
      }
    }

    hud.consigne('Le bon numéro — simulation');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.boutons([]);
    api.dire(`Le bon numéro ! ${IDEE}`);
    exposer();
    api.apres(5.5, nouvelle);

    return (dt) => {
      temps += dt;
      // le téléphone se balance tout doucement
      telephone.rotation.y = -0.18 + Math.sin(temps * 1.2) * 0.05;
    };
  },
};
