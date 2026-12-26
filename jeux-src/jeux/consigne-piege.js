// jeux/consigne-piege.js
// Jeu — La bonne consigne (apprendre à apprendre, leçon 364 « Je lis bien la consigne »).
// Chaque consigne a deux actions (« Entoure le plus petit, puis souligne le rouge »). L'enfant choisit en bas
// le verbe d'action (Entoure ou Souligne), puis touche le bon solide, en respectant l'ordre demandé.
// Certaines consignes sont des pièges d'ordre : « Avant de souligner la boule, entoure le cube. »
// Après une erreur, l'erreur est expliquée et les mots importants de la consigne s'éclairent.
// À la fin de chaque consigne, Renardeau relit et vérifie le travail. Pas de chrono, pas de vies.
// Tout est calculé par le code : 4 formes, 4 couleurs et 4 tailles différentes, donc chaque description
// (« le cube », « le rouge », « le plus petit », « le plus grand ») désigne un seul solide.
const FORMES = [
  { id: 'cube', art: 'le ', nom: 'cube', f: false, aretes: true },
  { id: 'boule', art: 'la ', nom: 'boule', f: true },
  { id: 'cone', art: 'le ', nom: 'cône', f: false },
  { id: 'cylindre', art: 'le ', nom: 'cylindre', f: false },
  { id: 'pyramide', art: 'la ', nom: 'pyramide', f: true, aretes: true },
];
const COULEURS = [
  { m: 'rouge', f: 'rouge', hex: '#C0392B' },
  { m: 'bleu', f: 'bleue', hex: '#2864B7' },
  { m: 'vert', f: 'verte', hex: '#2E8B57' },
  { m: 'jaune', f: 'jaune', hex: '#F2B33D' },
  { m: 'violet', f: 'violette', hex: '#7754BC' },
];
const TAILLES = [0.6, 0.9, 1.1, 1.5];
const VERBES = {
  entoure: { imp: 'entoure', inf: 'entourer', pp: 'entouré' },
  souligne: { imp: 'souligne', inf: 'souligner', pp: 'souligné' },
};
const TYPES = ['forme', 'couleur', 'petit', 'grand'];
const ASTUCE = { forme: 'Regarde bien les formes.', couleur: 'Regarde bien les couleurs.', petit: 'Compare les tailles.', grand: 'Compare les tailles.' };
const MANCHES = 8;
const IDEE = "Une consigne dit ce que je dois faire. Je la lis en entier, je trouve le verbe d'action, puis je vérifie.";

const S = (t, fort = false) => ({ t, fort });
const plat = (segs) => segs.map((s) => s.t).join('');
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const nb = (t) => t.replace(/ ([:!?;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const desc = (type, o) => (type === 'petit' ? [S('le plus '), S('petit', true)]
  : type === 'grand' ? [S('le plus '), S('grand', true)]
    : type === 'couleur' ? [S('le '), S(o.couleur.m, true)]
      : [S(o.forme.art), S(o.forme.nom, true)]);
const nomComplet = (o) => `${o.forme.art}${o.forme.nom} ${o.forme.f ? o.couleur.f : o.couleur.m}`;
const avantDe = (v) => (VERBES[v].inf.startsWith('e') ? "d'" : 'de ') + VERBES[v].inf;

export const genererConsigne = (api,modele) => {
      const formes = api.melanger(FORMES).slice(0, 4);
      const couleurs = api.melanger(COULEURS).slice(0, 4);
      const tailles = api.melanger(TAILLES);
      const objets = formes.map((forme, i) => ({ forme, couleur: couleurs[i], taille: tailles[i] }));
      const petit = tailles.indexOf(Math.min(...tailles)), grand = tailles.indexOf(Math.max(...tailles));
      const possibles=[];for(const t1 of TYPES)for(const t2 of TYPES)for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b&&(t1==='petit'?a===petit:t1==='grand'?a===grand:true)&&(t2==='petit'?b===petit:t2==='grand'?b===grand:true))possibles.push({t1,t2,a,b});
      const {t1,t2,a,b}=possibles[api.hasard(possibles.length)];
      const v1 = api.hasard(2) ? 'entoure' : 'souligne';
      const v2 = api.hasard(2) ? 'entoure' : 'souligne';
      const d1 = desc(t1, objets[a]), d2 = desc(t2, objets[b]);
      const V = VERBES;
      let segs;
      if (modele === 'dabord') {
        segs = [S("D'abord", true), S(', '), S(V[v1].imp, true), S(' '), ...d1, S('. '), S('Ensuite', true), S(', '), S(V[v2].imp, true), S(' '), ...d2, S('.')];
      } else if (modele === 'avant') {
        segs = [S('Avant', true), S(v2 === 'entoure' ? " d'" : ' de '), S(V[v2].inf, true), S(' '), ...d2, S(', '), S(V[v1].imp, true), S(' '), ...d1, S('.')];
      } else if (modele === 'apres') {
        segs = [S('Après avoir', true), S(' '), S(V[v1].pp, true), S(' '), ...d1, S(', '), S(V[v2].imp, true), S(' '), ...d2, S('.')];
      } else {
        segs = [S(cap(V[v1].imp), true), S(' '), ...d1, S(', '), S('puis', true), S(' '), S(V[v2].imp, true), S(' '), ...d2, S('.')];
      }
      return {
        objets, modele, segments: segs, texte: plat(segs),
        etapes: [
          { verbe: v1, cible: a, type: t1, desc: plat(d1), texte: `${V[v1].imp} ${plat(d1)}` },
          { verbe: v2, cible: b, type: t2, desc: plat(d2), texte: `${V[v2].imp} ${plat(d2)}` },
        ],
      };
    };

export default {
  id: 'consigne-piege',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.6, 13], [0, 3.1, 0]], couche: [[0, 3.6, 13.5], [0, 2.4, 0]] });

    // Atelier d'observation : mur bleu nuit doux, frise des étapes et podiums gradués sans révéler la réponse.
    const mat=(c)=>new THREE.MeshLambertMaterial({color:c});const bloc=(l,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(l,h,p),mat(c));o.position.set(x,y,z);scene.add(o);return o;};
    bloc(9,5.9,.18,'#D6E4E8',0,2.95,-1.7);for(let i=0;i<9;i++)bloc(.10,4.7,.08,'#9EBAC5',-4+i,2.35,-1.59);bloc(8.7,.16,.1,'#577D94',0,5.65,-1.56);
    const marqueurs=[-0.6,.6].map((x,i)=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.05,30),mat('#D0D6DA'));r.rotation.x=Math.PI/2;r.position.set(x,5.25,-1.46);scene.add(r);return r;});
    // quatre socles : deux hauts au fond, deux bas devant (rangées proches pour bien comparer les tailles)
    const PLACES = [
      { x: -1.55, z: -0.4, socle: 3.0 }, { x: 1.55, z: -0.4, socle: 3.0 },
      { x: -1.55, z: 0.8, socle: 0.5 }, { x: 1.55, z: 0.8, socle: 0.5 },
    ];
    const postes = PLACES.map((pl) => {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, pl.socle, 32), new THREE.MeshLambertMaterial({ color: '#D9CDB8' }));
      pied.position.set(pl.x, pl.socle / 2, pl.z);
      pied.castShadow = true;
      pied.receiveShadow = true;
      const disque = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.12, 32), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      disque.position.set(pl.x, pl.socle + 0.06, pl.z);
      disque.receiveShadow = true;
      scene.add(pied, disque);
      return { ...pl, objet: null, mesh: null, y0: pl.socle + 0.6, s: 1 };
    });

    const geo = {
      cube: () => new THREE.BoxGeometry(1, 1, 1),
      boule: () => new THREE.SphereGeometry(0.5, 36, 24),
      cone: () => new THREE.ConeGeometry(0.5, 1, 36),
      cylindre: () => new THREE.CylinderGeometry(0.42, 0.42, 1, 36),
      pyramide: () => new THREE.ConeGeometry(0.62, 1, 4),
    };

    const poserObjet = (poste, o) => {
      if (poste.mesh) { api.intouchable(poste.mesh); scene.remove(poste.mesh); }
      const g = new THREE.Group();
      const m = new THREE.Mesh(geo[o.forme.id](), new THREE.MeshLambertMaterial({ color: o.couleur.hex }));
      m.castShadow = true;
      g.add(m);
      if (o.forme.aretes) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: '#23324A' })));
      if (o.forme.id === 'cube') g.rotation.set(0, 0.5, 0);
      if (o.forme.id === 'pyramide') g.rotation.set(0, Math.PI / 4 + 0.3, 0);
      const s = o.taille;
      const y0 = poste.socle + 0.12 + s / 2;
      g.position.set(poste.x, y0, poste.z);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: s, y: s, z: s }, 0.5, 'rebond');
      api.touchable(g, () => toucher(postes.indexOf(poste)));
      Object.assign(poste, { objet: o, mesh: g, y0, s });
    };

    // les marques : un anneau orange (entoure) ou un trait foncé (souligne)
    const marques = [];
    const marquer = (i, verbe) => {
      const p = postes[i], s = p.s;
      let k;
      if (verbe === 'entoure') {
        k = new THREE.Mesh(new THREE.TorusGeometry(s * 0.68 + 0.12, 0.06, 10, 48), new THREE.MeshBasicMaterial({ color: '#E8731A' }));
        k.position.set(p.x, p.y0, p.z + s * 0.7 + 0.05);
      } else {
        k = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.0, s * 0.9 + 0.2), 0.08, 0.2), new THREE.MeshBasicMaterial({ color: '#23324A' }));
        k.position.set(p.x, p.socle + 0.17, p.z + Math.min(1.15, s * 0.68 + 0.15));
      }
      k.scale.setScalar(0.01);
      scene.add(k);
      marques.push(k);
      api.tween(k.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
    };

    renard.groupe.position.set(0, 0, 4.4);
    renard.groupe.scale.setScalar(0.9);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    let m = -1, e = 0, juste = 0, erreurs = 0, erreursEtape = 0, ouvert = false, fini = false, eclaire = false;
    let outil = null, M = null;
    const MODELES = ['puis', ...api.melanger(['puis', 'dabord', 'dabord', 'avant', 'avant', 'avant', 'apres'])];

    const genererManche=(modele)=>genererConsigne(api,modele);

    const exposer = () => {
      const pas = M ? M.etapes[e] : null, autre = M ? M.etapes[1 - e] : null;
      window['__consigne-piege'] = {
        ouvert, fini, manche: m, etape: e, outil, modele:M?.modele, erreurs, marques:marques.length,
        verbe: pas ? pas.verbe : null, cible: pas ? pas.cible : -1,
        autre: autre ? autre.cible : -1, autreVerbe: autre ? autre.verbe : null,
        points: postes.map((p) => {
          const v = new THREE.Vector3(p.x, p.y0, p.z).project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
    };

    /** Affiche la consigne ; après une erreur, les mots importants sont éclairés. */
    const montrer = () => {
      if (!M) return;
      hud.question(nb(M.texte));
      if (!eclaire) return;
      const q = document.querySelector('#question');
      if (q) {
        q.innerHTML = M.segments.map((s) => (s.fort
          ? `<span style="background:#F2B33D;color:#23324A;border-radius:8px;padding:0 4px;-webkit-box-decoration-break:clone;box-decoration-break:clone">${esc(nb(s.t))}</span>`
          : esc(nb(s.t)))).join('');
      }
    };

    // gros boutons : les deux verbes d'action et « Relis »
    const choisirOutil = (v) => { if(!ouvert||fini)return;outil = v; majOutils(); exposer(); };
    const relire = () => {
      if (!M || !ouvert) return;
      montrer();
      api.dire(M.texte);
      api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
    };
    const els = api.boutons([
      { html: '⭕ Entoure', classe: 'texte', action: () => choisirOutil('entoure'), touche: 'e' },
      { html: '<u>Souligne</u>', classe: 'encre texte', action: () => choisirOutil('souligne'), touche: 's' },
      { html: '🔊 Relis', classe: 'bleu texte', action: relire, touche: ' ' },
    ]);
    const majOutils = () => {
      ['entoure', 'souligne'].forEach((v, k) => {
        const el = els[k];
        if (!el) return;
        const on = outil === v;
        el.style.outline = on ? '6px solid #F2B33D' : '';
        el.style.outlineOffset = on ? '-6px' : '';
        el.style.opacity = outil && !on ? '0.55' : '1';
      });
    };

    const titreManche = () => hud.consigne(`Consigne ${m + 1} / ${MANCHES} — action ${e + 1} sur 2`);

    const finir = () => {
      fini = true;
      ouvert = false;
      exposer();
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 7 ? 3 : juste >= 4 ? 2 : 1,
        `${juste} consigne${s} réussie${s} du premier coup sur ${MANCHES}. Je lis toute la consigne, puis je vérifie !`);
    };

    const nouvelle = () => {
      m++;
      if (m >= MANCHES) return finir();
      for (const k of marques) scene.remove(k);
      marques.length = 0;marqueurs.forEach(r=>r.material.color.set("#D0D6DA"));
      M = genererManche(MODELES[m]);
      M.objets.forEach((o, i) => poserObjet(postes[i], o));
      e = 0; outil = null; erreurs = 0; erreursEtape = 0; eclaire = false;
      majOutils();
      titreManche();
      montrer();
      api.dire(M.texte);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.6, () => { ouvert = true; exposer(); });
    };

    const expliquer = (i) => {
      const pas = M.etapes[e], autre = M.etapes[1 - e];
      if (e === 0 && i === autre.cible && outil === autre.verbe) {
        return M.modele === 'avant'
          ? `Attention à l'ordre ! « Avant ${avantDe(autre.verbe)} ${autre.desc} » : ça, c'est pour après. D'abord, ${pas.texte}.`
          : `Attention à l'ordre ! D'abord, ${pas.texte}. Ensuite, ${autre.texte}.`;
      }
      if (e === 1 && i === M.etapes[0].cible) return `Ça, c'est déjà fait ! Maintenant, ${pas.texte}.`;
      if (i !== pas.cible) return `Ici, c'est ${nomComplet(M.objets[i])}. ${e === 0 ? "D'abord" : 'Maintenant'}, la consigne dit : ${pas.texte}. ${ASTUCE[pas.type]}`;
      return `C'est le bon solide, mais le verbe d'action est « ${VERBES[pas.verbe].imp} », pas « ${VERBES[outil].imp} ».`;
    };

    const reussir = (i) => {
      ouvert = false;
      const p = postes[i];
      marquer(i, outil);marqueurs[e].material.color.set("#2E8B57");
      api.etinceler(new THREE.Vector3(p.x, p.y0 + 0.4, p.z + 0.7));
      outil = null;
      majOutils();
      if (e === 0) {
        e = 1;
        erreursEtape = 0;
        titreManche();
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        exposer();
        api.apres(0.5, () => { if (!fini) { ouvert = true; exposer(); } });
        return;
      }
      // consigne finie : Renardeau relit et vérifie le travail
      if (erreurs === 0) hud.score(++juste);
      hud.temps((m + 1) / MANCHES);
      hud.bandeau(erreurs === 0 ? 'Bravo !' : 'Bien joué !', '#2E8B57', 900);
      hud.question(nb(`Je relis et je vérifie : ✔ ${M.etapes[0].texte}. ✔ ${M.etapes[1].texte}.`));
      api.dire(`${erreurs === 0 ? 'Bravo !' : 'Bien joué !'} Je relis la consigne et je vérifie : tout est fait.`);
      api.jouer(erreurs === 0 ? 'Hop_with_Arms_Raised' : 'Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(4, nouvelle);
    };

    const rater = (i) => {
      ouvert = false;
      const pas = M.etapes[e];
      erreurs++;
      erreursEtape++;
      eclaire = true;
      const explication = expliquer(i);
      if (outil !== pas.verbe) outil = null;
      majOutils();
      const faux = postes[i];
      api.tween(faux.mesh.rotation, { z: 0.25 }, 0.1, 'sortie').then(() => api.tween(faux.mesh.rotation, { z: 0 }, 0.5, 'elastique'));
      hud.bandeau('Relis la consigne', '#C0392B', 1300);
      hud.question(nb(explication));
      api.dire(explication);
      api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(3.2, () => {
        if (fini) return;
        montrer();
        if (erreursEtape >= 2) {
          // petit coup de pouce : le bon solide sautille
          const p = postes[pas.cible];
          api.tween(p.mesh.position, { y: p.y0 + 0.45 }, 0.25, 'sortie').then(() => api.tween(p.mesh.position, { y: p.y0 }, 0.45, 'rebond'));
          api.etinceler(new THREE.Vector3(p.x, p.y0 + 0.4, p.z + 0.7));
        }
        ouvert = true;
        exposer();
      });
    };

    function toucher(i) {
      if (!ouvert || i < 0 || !M) return;
      const pas = M.etapes[e];
      if (!outil) {
        eclaire = true;
        montrer();
        hud.bandeau("Choisis l'action en bas", '#2864B7', 1200);
        api.dire("Quel est le verbe d'action ? Entoure ou souligne ? Choisis-le en bas, puis touche le solide.");
        api.jouer('Listening_Gesture', { boucle: false, puis: 'Idle_11' });
        return;
      }
      if (outil === pas.verbe && i === pas.cible) reussir(i);
      else rater(i);
    }

    hud.consigne('Lis la consigne en entier.');
    hud.question(nb(IDEE));
    hud.temps(0);
    hud.score(0);
    api.dire(`La bonne consigne ! ${IDEE} Choisis l'action en bas, entoure ou souligne, puis touche le bon solide.`);
    genererManche('puis').objets.forEach((o, i) => poserObjet(postes[i], o));
    exposer();
    api.apres(7, nouvelle);

    return () => {};
  },
};
