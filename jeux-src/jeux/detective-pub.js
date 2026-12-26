// jeux/detective-pub.js
// Jeu — Le détective des pubs (matière : argent, après la leçon « Repérer une publicité »).
// Des affiches inventées, sans aucune marque, apparaissent sur un mur de la ville. L'enfant dit d'abord si c'est
// une publicité ou une information. Si c'est une pub, il trouve l'astuce utilisée : couleurs vives, « vite, plus
// que 2 », mascotte rigolote, mots « nouveau » ou « offert », musique joyeuse (dans une vidéo, une pub cachée).
// Pas de chrono, pas de vies : chaque erreur est expliquée. Les affiches sont dessinées dans un canvas (texte et
// formes simples) ; le produit est un objet officiel, la mascotte est le poussin officiel.

export const ASTUCES = {
  couleurs: { bouton: 'Couleurs', nom: 'les couleurs vives', pourquoi: 'Elles attirent ton regard.', absent: 'Les couleurs ici sont calmes.' },
  vite: { bouton: 'Vite !', nom: '« vite, plus que 2 »', pourquoi: 'Ça te pousse à acheter sans réfléchir.', absent: 'Personne ne te presse ici.' },
  mascotte: { bouton: 'Mascotte', nom: 'la mascotte rigolote', pourquoi: 'Un personnage amusant donne envie.', absent: "Il n'y a pas de mascotte ici." },
  nouveau: { bouton: 'Nouveau', nom: 'le mot « nouveau »', pourquoi: "Il donne envie d'essayer.", absent: "Le mot « nouveau » n'est pas écrit ici." },
  offert: { bouton: 'Offert', nom: 'le mot « offert »', pourquoi: 'On croit à un cadeau, mais il faut acheter quand même.', absent: "Le mot « offert » n'est pas écrit ici." },
  musique: { bouton: 'Musique', nom: 'la musique joyeuse', pourquoi: 'Elle te met de bonne humeur.', absent: "Il n'y a pas de musique ici." },
};

// Publicités inventées (aucune marque). astuces : celles que l'affiche montre vraiment.
export const PUBS = [
  { id: 'bonbons', produit: 'bonbon', quoi: 'des bonbons', titre: 'Bonbons pétillants', lignes: ['Le goût qui fait', 'des étincelles !'], astuces: ['nouveau', 'couleurs'], defaut: 'Elle ne dit pas que trop de sucre abîme les dents.' },
  { id: 'voiture', produit: 'voiture', quoi: 'une petite voiture', titre: 'Voiture de course', lignes: ['La plus rapide', 'de la rue !'], astuces: ['vite'], defaut: 'Elle ne dit pas si la voiture se casse vite.' },
  { id: 'crepes', produit: 'crepe', quoi: 'des crêpes', titre: 'Crêpes du goûter', lignes: ['Le bon goût', 'du dimanche'], astuces: ['offert'], offert: 'Un autocollant OFFERT !', defaut: "Pour avoir l'autocollant, il faut acheter la crêpe." },
  { id: 'compote', produit: 'pomme', quoi: 'de la compote', titre: 'Compote de pomme', lignes: ['Le goûter', 'le plus rigolo !'], astuces: ['mascotte', 'couleurs'], defaut: 'Elle ne dit pas combien de sucre il y a dedans.' },
  { id: 'billes', produit: 'bille', quoi: 'des billes', titre: 'Billes brillantes', lignes: ['Pour jouer', 'à la récré !'], astuces: ['vite', 'couleurs'], defaut: 'Elle ne dit pas combien elles coûtent.' },
  { id: 'etoile', produit: 'etoile', quoi: 'une étoile lumineuse', titre: 'Étoile lumineuse', lignes: ['Elle brille', 'toute la nuit'], astuces: ['nouveau', 'offert'], offert: 'Une pile OFFERTE !', defaut: 'Elle ne dit pas combien de temps la pile dure.' },
];
// La pub cachée : une vidéo où une personne montre un produit ; le petit mot « Publicité » le signale.
export const VIDEO = { id: 'crayons', video: true, produit: 'crayon', quoi: 'des crayons', titre: 'Léa teste ses crayons', lignes: ['Regardez comme', 'ils sont doux !'], astuces: ['musique'] };
export const INFOS = [
  { id: 'biblio', info: true, titre: 'Bibliothèque', lignes: ['Ouverte le samedi', 'de 10 h à 12 h'], dit: 'quand la bibliothèque est ouverte' },
  { id: 'fete', info: true, titre: "Fête de l'école", lignes: ['Vendredi à 17 h', 'dans la cour'], dit: 'le jour et le lieu de la fête' },
  { id: 'travaux', info: true, titre: 'Travaux', lignes: ["Pour aller à l'école,", 'passe par le parc'], dit: 'par où passer' },
  { id: 'piscine', info: true, titre: 'Piscine fermée', lignes: ['Lundi, on nettoie', 'les bassins'], dit: 'quand la piscine est fermée' },
];
const IDEE = "Une publicité sert à te donner envie d'acheter. Elle utilise des astuces : à toi de les trouver !";
const CLE = '__detective-pub';

export function choisirAffiches(melange){return melange([VIDEO,melange(PUBS.filter(p=>p.astuces.includes('mascotte')))[0],melange(PUBS.filter(p=>p.astuces.includes('vite')))[0],melange(PUBS.filter(p=>p.astuces.includes('offert')))[0],...melange(INFOS).slice(0,2)]);}
export function choixAstuce(p,melange){const vrais=melange(p.astuces).slice(0,2);const autres=melange(Object.keys(ASTUCES).filter(a=>!p.astuces.includes(a))).slice(0,3-vrais.length);return melange([...vrais,...autres]);}
export default {
  id: 'detective-pub',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 2.4, 9], [0, 2.4, 0]], couche: [[0, 2.6, 10], [0, 2.2, 0]] });

    // ---------- décor : un mur de la ville et une affiche encadrée
    const mur = new THREE.Mesh(new THREE.BoxGeometry(16, 4.8, 0.3), new THREE.MeshLambertMaterial({ color: '#F3E3C6' }));
    mur.position.set(0, 2.4, -0.7);
    mur.receiveShadow = true;
    const plinthe = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 0.36), new THREE.MeshLambertMaterial({ color: '#D9CDB8' }));
    plinthe.position.set(0, 0.2, -0.68);
    scene.add(mur, plinthe);

    // Mur du détective : briques décoratives et lampe au-dessus de l'affiche, panneaux fictifs.
    const mat=(c)=>new THREE.MeshLambertMaterial({color:c});for(const x of [-2.4,2.4])for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.65,.39,.07),mat(i%2?'#D8BFAA':'#E7CDB4'));b.position.set(x+(i%2?.15:0),.7+i*.62,-.48);scene.add(b);}
    const lampe=new THREE.Mesh(new THREE.BoxGeometry(1.8,.15,.25),mat('#35515F'));lampe.position.set(0,4.05,-.36);scene.add(lampe);const diffuse=new THREE.Mesh(new THREE.BoxGeometry(1.5,.04,.22),new THREE.MeshBasicMaterial({color:'#F4DCAA'}));diffuse.position.set(0,3.95,-.28);scene.add(diffuse);
    const W = 640, H = 512;
    const toile = document.createElement('canvas');
    toile.width = W;
    toile.height = H;
    const g = toile.getContext('2d');
    const tex = new THREE.CanvasTexture(toile);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const affiche = new THREE.Group();
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.92, 0.1), new THREE.MeshLambertMaterial({ color: '#23324A' }));
    cadre.castShadow = true;
    const vue = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.72), new THREE.MeshBasicMaterial({ map: tex }));
    vue.position.set(0, 0, 0.06);
    affiche.add(cadre, vue);
    affiche.position.set(0, 2.3, -0.4);
    scene.add(affiche);

    // socle du produit, devant l'affiche
    const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.5, 28), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
    pied.position.set(0.15, 0.25, 2.4);
    pied.castShadow = pied.receiveShadow = true;
    const bord = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.08, 28), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
    bord.position.set(0, 0.25, 0);
    pied.add(bord);
    scene.add(pied);

    // ---------- dessin des affiches (formes simples et texte, aucune marque)
    const POL = '"Nunito", "Trebuchet MS", system-ui, sans-serif';
    function ecrire(t, x, y, taille, couleur, { max = W - 70, contour = null } = {}) {
      let s = taille;
      g.font = `900 ${s}px ${POL}`;
      while (g.measureText(t).width > max && s > 16) { s -= 2; g.font = `900 ${s}px ${POL}`; }
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      if (contour) { g.lineJoin = 'round'; g.lineWidth = Math.max(4, s * 0.16); g.strokeStyle = contour; g.strokeText(t, x, y); }
      g.fillStyle = couleur;
      g.fillText(t, x, y);
    }
    function rond(x, y, w, h, r) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    }
    function etoileForme(cx, cy, r1, r2, n, couleur) {
      g.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const r = i % 2 ? r2 : r1;
        const a = -Math.PI / 2 + (i * Math.PI) / n;
        g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      g.closePath();
      g.fillStyle = couleur;
      g.fill();
    }

    function dessinerAccueil() {
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#FFF8EC';
      g.fillRect(0, 0, W, H);
      g.strokeStyle = '#E8731A';
      g.lineWidth = 14;
      g.strokeRect(14, 14, W - 28, H - 28);
      ecrire('Le détective', W / 2, 100, 64, '#E8731A');
      ecrire('des pubs', W / 2, 172, 64, '#E8731A');
      // une loupe
      g.strokeStyle = '#23324A';
      g.lineWidth = 18;
      g.beginPath();
      g.arc(W / 2 - 20, 320, 70, 0, Math.PI * 2);
      g.stroke();
      g.lineCap = 'round';
      g.lineWidth = 26;
      g.beginPath();
      g.moveTo(W / 2 + 32, 372);
      g.lineTo(W / 2 + 100, 440);
      g.stroke();
      g.lineCap = 'butt';
      tex.needsUpdate = true;
    }

    function dessiner(p) {
      g.clearRect(0, 0, W, H);
      if (p.info) {
        g.fillStyle = '#FFF8EC';
        g.fillRect(0, 0, W, H);
        g.strokeStyle = '#1F5B45';
        g.lineWidth = 14;
        g.strokeRect(14, 14, W - 28, H - 28);
        g.fillStyle = '#2864B7';
        g.beginPath();
        g.arc(W / 2, 105, 50, 0, Math.PI * 2);
        g.fill();
        ecrire('i', W / 2, 108, 74, '#FFFFFF');
        ecrire(p.titre, W / 2, 218, 60, '#1F5B45');
        p.lignes.forEach((l, k) => ecrire(l, W / 2, 310 + k * 64, 48, '#23324A'));
      } else if (p.video) {
        g.fillStyle = '#23324A';
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#3A4E6E';
        rond(30, 30, W - 60, 392, 18);
        g.fill();
        ecrire(p.titre, W / 2, 85, 50, '#FFFFFF');
        // bouton lecture
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.moveTo(W / 2 - 30, 140);
        g.lineTo(W / 2 + 36, 175);
        g.lineTo(W / 2 - 30, 210);
        g.closePath();
        g.fill();
        ecrire('♪', 95, 175, 90, '#F2B33D');
        ecrire('♫', W - 95, 175, 90, '#F2B33D');
        p.lignes.forEach((l, k) => ecrire(l, W / 2, 262 + k * 50, 42, '#FFF8EC'));
        ecrire('♪ musique joyeuse (indiquée) ♪', W / 2, 380, 30, '#F2B33D');
        // le petit mot « Publicité » : la vidéo est payée par l'entreprise
        g.fillStyle = 'rgba(255,255,255,0.92)';
        rond(W - 220, 432, 180, 36, 8);
        g.fill();
        ecrire('Publicité', W - 130, 451, 28, '#23324A', { max: 165 });
        g.fillStyle = '#9AA3AF';
        g.fillRect(40, 484, W - 280, 10);
        g.fillStyle = '#C0392B';
        g.fillRect(40, 484, (W - 280) * 0.4, 10);
      } else {
        const vives = p.astuces.includes('couleurs');
        if (vives) {
          const cols = ['#F2B33D', '#E8731A', '#C0392B', '#7754BC'];
          for (let i = 0; i < 20; i++) {
            g.beginPath();
            g.moveTo(W / 2, H / 2);
            g.arc(W / 2, H / 2, W, (i * Math.PI * 2) / 20, ((i + 1) * Math.PI * 2) / 20);
            g.closePath();
            g.fillStyle = cols[i % 4];
            g.fill();
          }
        } else {
          g.fillStyle = '#E4ECF5';
          g.fillRect(0, 0, W, H);
          g.strokeStyle = '#2864B7';
          g.lineWidth = 12;
          g.strokeRect(12, 12, W - 24, H - 24);
        }
        const contour = vives ? '#23324A' : null;
        ecrire(p.titre, W / 2, 78, 62, vives ? '#FFFFFF' : '#2864B7', { contour });
        p.lignes.forEach((l, k) => ecrire(l, W / 2, 160 + k * 56, 46, vives ? '#FFFFFF' : '#23324A', { contour }));
        if (p.astuces.includes('nouveau')) {
          etoileForme(120, 365, 105, 72, 12, '#C0392B');
          g.save();
          g.translate(120, 365);
          g.rotate(-0.25);
          ecrire('NOUVEAU !', 0, 0, 32, '#FFFFFF', { max: 150 });
          g.restore();
        }
        if (p.astuces.includes('offert')) {
          rond(250, 320, 360, 90, 20);
          g.fillStyle = '#F2B33D';
          g.fill();
          g.strokeStyle = '#23324A';
          g.lineWidth = 5;
          g.stroke();
          ecrire(p.offert, 430, 365, 38, '#23324A', { max: 330 });
        }
        if (p.astuces.includes('vite')) {
          g.fillStyle = '#C0392B';
          g.fillRect(0, 398, W, 86);
          ecrire('VITE ! Plus que 2 !', W / 2, 441, 52, '#FFFFFF', { max: W - 60 });
        }
        if (p.astuces.includes('mascotte')) {
          rond(240, 300, 370, 130, 26);
          g.fillStyle = '#FFFFFF';
          g.fill();
          g.strokeStyle = '#23324A';
          g.lineWidth = 5;
          g.stroke();
          ecrire('Avec Pirouette,', 425, 342, 38, '#23324A', { max: 340 });
          ecrire('le poussin rigolo !', 425, 390, 38, '#23324A', { max: 340 });
        }
      }
      tex.needsUpdate = true;
    }

    // ---------- objets officiels (produits) et mascotte (poussin officiel, caché derrière le mur au début)
    await api.chargerObjets(['bonbon', 'voiture', 'crepe', 'pomme', 'crayon', 'bille', 'etoile'], 0.6);
    const avant = new Set(scene.children);
    const mascotte = await api.animal('poussin', { taille: 0.8, position: [1.25, 0, -4], tourne: -0.4 });
    const corps = mascotte ? scene.children.filter((c) => !avant.has(c)) : [];
    const origines = corps.map((c) => c.position.clone());
    let mascotteVisible = false;
    const montrerMascotte = (oui) => {
      corps.forEach((c, k) => {
        const o = origines[k];
        c.position.set(o.x, o.y, oui ? o.z + 7 : o.z);
      });
      mascotteVisible = oui && corps.length > 0;
      if (mascotteVisible) mascotte?.jouer('Danse');
    };

    // ---------- Renardeau, le détective
    renard.groupe.position.set(-1.15, 0, 3);
    renard.groupe.scale.setScalar(0.8);
    renard.groupe.rotation.set(0, 0.35, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- déroulé
    const tirage=choisirAffiches(api.melanger);
    const total = tirage.reduce((s, p) => s + (p.info ? 1 : 2), 0);
    let manche = -1, q = -1, etape = '', bon = -1, nb = 0, juste = 0, ouvert = false, fini = false;
    let produit = null, choix = [], questionCourante = '',bons=[];

    const exposer = () => { window[CLE] = { ouvert, fini, manche, etape, q, bon, n: nb, total, bons:[...bons], affiche:tirage[manche], choix }; };

    api.touchable(renard.groupe, () => {
      if (ouvert && questionCourante) { api.dire(questionCourante); api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    function poser(texte, liste, bonIndex, et) {
      q++;
      etape = et;
      bons=Array.isArray(bonIndex)?bonIndex:[bonIndex];bon=bons[0];
      nb = liste.length;
      questionCourante = texte;
      hud.question(texte);
      api.dire(texte);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.boutons(liste.map((b, i) => ({ html: b.html, classe: `${b.classe} texte`, action: () => repondre(i), touche:String(i+1) })));
      api.apres(0.4, () => { if (!fini) { ouvert = true; exposer(); } });
    }

    function questionPubInfo(p) {
      const t = p.video ? 'Cette vidéo fictive : publicité (pub) ou information (info) ?' : 'Cette affiche : publicité (pub) ou information (info) ?';
      poser(t, [{ html: 'Pub', classe: '' }, { html: 'Info', classe: 'bleu' }], p.info ? 1 : 0, 'pubinfo');
    }

    function questionAstuce(p) {
      choix=choixAstuce(p,api.melanger);
      const couleurs=['vert','violet','bleu','encre'];
      poser(p.video?'Quelle astuce est indiquée dans cette vidéo fictive ?':'Quelle astuce vois-tu sur cette pub ?',choix.map((a,i)=>({html:ASTUCES[a].bouton,classe:couleurs[i]})),choix.map((a,i)=>p.astuces.includes(a)?i:-1).filter(i=>i>=0),'astuce');
    }

    function explication(p, i, ok) {
      if (etape === 'pubinfo') {
        if (p.info) return `${ok ? "Oui, c'est" : "C'était"} une information : elle ne vend rien. Elle dit ${p.dit}.`;
        if (p.video) return ok
          ? 'Oui ! Le petit mot « Publicité » le dit : Léa est payée pour montrer ces crayons.'
          : "C'est une publicité cachée. Le petit mot « Publicité » le dit : Léa est payée pour montrer ces crayons.";
        return `${ok ? "Oui, c'est" : "C'était"} une publicité : elle veut te vendre ${p.quoi}. ${p.defaut}`;
      }
      const vraie = ASTUCES[choix[ok?i:bon]];
      if (ok) return `Oui, ${vraie.nom} ! ${vraie.pourquoi}`;
      return `${ASTUCES[choix[i]].absent} L'astuce, c'est ${vraie.nom}. ${vraie.pourquoi}`;
    }

    function repondre(i) {
      if (!ouvert || fini) return;
      ouvert = false;
      exposer();
      const p = tirage[manche];
      const ok = bons.includes(i);
      const texte = explication(p, i, ok);
      if (ok) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 900);
        api.etinceler(new THREE.Vector3(0, 3.6, 0));
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        if (mascotteVisible) mascotte?.reagir(true);
      } else {
        const titre = etape === 'pubinfo' ? (p.info ? "C'était une information" : "C'était une publicité") : 'Regarde bien !';
        hud.bandeau(titre, '#C0392B', 1800);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      }
      hud.question(texte);
      api.dire(`${ok ? 'Bravo !' : 'Pas tout à fait.'} ${texte}`);
      api.apres(ok ? 4 : 5.5, () => suite(p));
    }

    function suite(p) {
      if (fini) return;
      if (etape === 'pubinfo' && !p.info) { questionAstuce(p); return; }
      hud.temps((manche + 1) / tirage.length);
      nouvelle();
    }

    async function nouvelle() {
      manche++;
      if (manche >= tirage.length) { finir(); return; }
      const p = tirage[manche];
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.consigne(`Affiche ${manche + 1} / ${tirage.length}`);
      hud.question(p.video ? 'Une vidéo arrive…' : 'Une affiche arrive…');
      await api.tween(affiche.rotation, { y: Math.PI / 2 }, 0.25, 'entreeSortie');
      dessiner(p);
      if (produit) { scene.remove(produit); produit = null; }
      pied.visible = !p.info;
      if (p.produit) {
        produit = api.copie(p.produit);
        produit.position.set(0.15, 0.5, 2.4);
        scene.add(produit);
      }
      montrerMascotte(!p.info && p.astuces.includes('mascotte'));
      affiche.rotation.set(0, -Math.PI / 2, 0);
      await api.tween(affiche.rotation, { y: 0 }, 0.35, 'sortie');
      questionPubInfo(p);
    }

    function finir() {
      fini = true;
      ouvert = false;
      exposer();
      api.boutons([]);
      hud.question(null);
      hud.consigne('');
      hud.temps(1);
      api.jouer(juste >= total / 2 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 's' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1,
        `${juste} bonne${s} réponse${s} sur ${total} ! Une pub veut te faire acheter : en as-tu vraiment besoin ?`);
    }

    // ---------- début
    dessinerAccueil();
    pied.visible = false;
    api.boutons([]);
    hud.score(0);
    hud.temps(0);
    hud.consigne('Le détective des pubs');
    hud.question(IDEE);
    api.dire(IDEE);
    exposer();
    api.apres(5.5, nouvelle);

    return (dt) => {
      if (produit) produit.rotation.y += dt * 0.8;
    };
  },
};
