// jeux/melange-sucre.js
// Jeu — Où est passé le sucre ? (chimie, après la leçon 223 « Le sucre disparaît-il dans l'eau ? »).
// Un grand verre d'eau est posé sur une table, dessinée en code. À chaque manche, Renardeau présente une chose
// au-dessus du verre : sucre, sel, sable, bille… L'enfant devine d'abord avec deux gros boutons : « ça se dissout »
// ou « ça ne se dissout pas ». Ensuite, on verse et on mélange à la cuillère.
// Le sucre et le sel deviennent invisibles mais restent dans l'eau. Le sable, la bille et le caillou restent visibles.
// Le crayon flotte. Une erreur est toujours expliquée. Il n'y a ni chrono ni vies.
// Modèles 3D : Renardeau, la bille et le crayon officiels. Le reste (verre, eau, grains, sucre, caillou, cuillère,
// table) est fait de formes simples three.js.
import { bancSciences, materiauGrain } from '../decor-sciences-studio.js';
import { enseigne } from '../decor-studio.js';
const MATIERES = [
  { id: 'sucre', nom: 'le morceau de sucre', pr: 'il', forme: 'bloc', dissout: true,
    explication: "Le sucre se dissout : il se mélange à l'eau en morceaux si petits qu'on ne les voit plus. Il est toujours là, car l'eau a un goût sucré." },
  { id: 'poudre', nom: 'le sucre en poudre', pr: 'il', forme: 'poudre', couleur: '#FFFFFF', grain: 0.06, nb: 42, dissout: true,
    explication: "Le sucre en poudre se dissout encore plus vite. On ne le voit plus, mais l'eau est sucrée." },
  { id: 'sel', nom: 'le sel fin', pr: 'il', forme: 'poudre', couleur: '#EEF2F5', grain: 0.06, nb: 38, dissout: true,
    explication: "Le sel se dissout aussi. On ne le voit plus, mais l'eau a un goût salé, comme l'eau de mer." },
  { id: 'gros-sel', nom: 'le gros sel', pr: 'il', forme: 'poudre', couleur: '#F4F6F8', grain: 0.11, nb: 16, dissout: true,
    explication: "Le gros sel se dissout, juste un peu plus lentement. L'eau devient salée." },
  { id: 'sable', nom: 'le sable', pr: 'il', forme: 'poudre', couleur: '#D9B26A', grain: 0.07, nb: 42, dissout: false,
    explication: 'Le sable ne se dissout pas : même si on mélange, il retombe au fond. On le voit toujours.' },
  { id: 'bille', nom: 'la bille', pr: 'elle', forme: 'bille', dissout: false,
    explication: 'La bille ne se dissout pas : elle reste entière, au fond du verre.' },
  { id: 'caillou', nom: 'le caillou', pr: 'il', forme: 'caillou', dissout: false,
    explication: "Le caillou ne se dissout pas : on peut le reprendre, il n'a pas changé." },
  { id: 'crayon', nom: 'le crayon en bois', pr: 'il', forme: 'crayon', dissout: false, flotte: true,
    explication: 'Le crayon en bois flotte, mais il ne se dissout pas : on le voit toujours.' },
];
const MANCHES = 8;
const IDEE = "Le sucre ne disparaît pas dans l'eau : il se dissout. On ne le voit plus, mais il est toujours là, car l'eau devient sucrée.";

// verre (au centre de la table, à droite de Renardeau)
const GX = 0.6, GZ = 0.3;
const TABLE = 0.9, FOND = 0.98, SURFACE = 2.05, BORD = 2.4, RAYON = 0.66;
const HAUT = 2.85; // hauteur où la chose attend, au-dessus du verre

const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export default {
  id: 'melange-sucre',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    bancSciences(api,{titre:'LABORATOIRE DES MÉLANGES',accent:'#8b674b',theme:'melange',sol:'#d6c9b9',mur:'#e8e4d6'});
    api.cadrer({ debout: [[0, 2.9, 7.5], [0, 2.4, 0]], couche: [[0, 2.7, 8], [0, 2.0, 0]] });

    // objets officiels (si l'un manque, une forme simple le remplace)
    let aBille = false, aCrayon = false;
    try { await api.chargerObjets(['bille'], 0.3); aBille = true; } catch (e) { aBille = false; }
    try { await api.chargerObjets(['crayon'], 0.7); aCrayon = true; } catch (e) { aCrayon = false; }

    // ---------- table
    const bois = materiauGrain(THREE,'#bf9368','#76583f','bois',2,1);
    const plateau = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 1.2), bois);
    plateau.position.set(GX, TABLE - 0.05, GZ);
    plateau.castShadow = plateau.receiveShadow = true;
    scene.add(plateau);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, TABLE - 0.1, 10), bois);
      pied.position.set(GX + dx * 0.88, (TABLE - 0.1) / 2, GZ + dz * 0.5);
      pied.castShadow = true;
      scene.add(pied);
    }

    // ---------- verre et eau (transparents, dessinés après les grains)
    const verreMat = new THREE.MeshLambertMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
    const paroi = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, BORD - TABLE, 40, 1, true), verreMat);
    paroi.position.set(GX, (BORD + TABLE) / 2, GZ);
    paroi.renderOrder = 6;
    const fondVerre = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, FOND - TABLE, 40), verreMat);
    fondVerre.position.set(GX, (FOND + TABLE) / 2, GZ);
    fondVerre.renderOrder = 6;
    const bord = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.03, 8, 48), new THREE.MeshLambertMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.85 }));
    bord.rotation.x = Math.PI / 2;
    bord.position.set(GX, BORD, GZ);
    bord.renderOrder = 6;
    const eau = new THREE.Mesh(new THREE.CylinderGeometry(RAYON, RAYON, SURFACE - FOND, 40),
      new THREE.MeshLambertMaterial({ color: '#7CC4F0', transparent: true, opacity: 0.42, depthWrite: false }));
    eau.position.set(GX, (SURFACE + FOND) / 2, GZ);
    eau.renderOrder = 5;
    const niveau = new THREE.Mesh(new THREE.TorusGeometry(RAYON, 0.02, 6, 48), new THREE.MeshBasicMaterial({ color: '#2864B7', transparent: true, opacity: 0.6 }));
    niveau.rotation.x = Math.PI / 2;
    niveau.position.set(GX, SURFACE, GZ);
    niveau.renderOrder = 5;
    scene.add(paroi, fondVerre, bord, eau, niveau);
    const dissous=enseigne(THREE,scene,'TOUJOURS PRÉSENT',GX,.65,1.05,1.7,.32,'#397258');dissous.visible=false;
    const reste=enseigne(THREE,scene,'ENCORE VISIBLE',GX,.65,1.05,1.7,.32,'#536886');reste.visible=false;

    // ---------- cuillère pour mélanger
    const cuillere = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({color:'#aeb8c4',metalness:.46,roughness:.36});
    const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 10), metal);
    cuillere.add(tige);
    const creux = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), metal);
    creux.scale.set(1, 0.5, 1.4);
    creux.position.y = -0.75;
    cuillere.add(creux);
    cuillere.visible = false;
    scene.add(cuillere);

    // ---------- Renardeau, à gauche de la table, tourné vers le verre
    renard.groupe.position.set(-1.4, 0, 0);
    renard.groupe.scale.setScalar(0.95);
    renard.groupe.rotation.y = 0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    /** Fabrique la chose à verser : des grains sur une coupelle, ou un seul morceau. */
    const fabriquer = (m) => {
      const mats = [];
      const morceaux = [];
      let support = null;
      if (m.forme === 'poudre') {
        support = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.27, 0.14, 28), new THREE.MeshLambertMaterial({ color: '#2864B7' }));
        support.position.set(GX, HAUT - 0.07, GZ);
        support.castShadow = true;
        scene.add(support);
        const geo = new THREE.BoxGeometry(m.grain, m.grain, m.grain);
        const mt = new THREE.MeshLambertMaterial({ color: m.couleur });
        mats.push(mt);
        for (let i = 0; i < m.nb; i++) {
          const g = new THREE.Mesh(geo, mt);
          const r = 0.3 * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2;
          g.position.set(GX + r * Math.cos(a), HAUT + m.grain / 2 + 0.17 * (1 - r / 0.3) * Math.random(), GZ + r * Math.sin(a));
          g.rotation.set(Math.random() * 3, Math.random() * 3, 0);
          g.castShadow = true;
          g.userData.taille = m.grain;
          scene.add(g);
          morceaux.push(g);
        }
      } else {
        const g = new THREE.Group();
        if (m.forme === 'bloc') {
          const mt = new THREE.MeshLambertMaterial({ color: '#FFFFFF' });
          const lm = new THREE.LineBasicMaterial({ color: '#C9CED6' });
          mats.push(mt, lm);
          const c = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), mt);
          c.castShadow = true;
          g.add(c, new THREE.LineSegments(new THREE.EdgesGeometry(c.geometry), lm));
        } else if (m.forme === 'bille') {
          if (aBille) g.add(api.copie('bille'));
          else g.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), new THREE.MeshPhongMaterial({ color: '#2864B7', shininess: 90 })));
        } else if (m.forme === 'caillou') {
          const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2), new THREE.MeshLambertMaterial({ color: '#8E9AA6', flatShading: true }));
          c.scale.set(1.25, 0.8, 1);
          c.castShadow = true;
          g.add(c);
        } else if (m.forme === 'crayon') {
          let o;
          if (aCrayon) {
            o = api.copie('crayon');
            const t = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
            if (t.y > t.x && t.y > t.z) o.rotation.z = Math.PI / 2; // couché, pour flotter
          } else {
            o = new THREE.Group();
            const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 6), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
            const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 6), new THREE.MeshLambertMaterial({ color: '#E8C99A' }));
            pointe.position.y = 0.34;
            o.add(corps, pointe);
            o.rotation.z = Math.PI / 2;
          }
          g.add(o);
        }
        // recentre le morceau sur son milieu
        const b = new THREE.Box3().setFromObject(g);
        const c = b.getCenter(new THREE.Vector3());
        for (const enfant of g.children) enfant.position.sub(c);
        g.userData.taille = b.getSize(new THREE.Vector3()).y;
        g.position.set(GX, HAUT + 0.05, GZ);
        scene.add(g);
        morceaux.push(g);
      }
      return { morceaux, support, mats, verse: false };
    };

    let obj = null, courant = null, melange = null;
    const nettoyer = () => {
      if (!obj) return;
      for (const p of obj.morceaux) scene.remove(p);
      if (obj.support) scene.remove(obj.support);
      obj = null;
    };

    /** On verse : chaque grain tombe dans l'eau puis ralentit jusqu'à sa place. */
    const verser = async (m, o) => {
      o.verse = true;
      if (o.support) api.tween(o.support.rotation, { z: 0.45 }, 0.3, 'sortie');
      const plusieurs = o.morceaux.length > 1;
      await Promise.all(o.morceaux.map((p, i) => new Promise((ok) => {
        api.apres(plusieurs ? Math.random() * 0.45 : 0, async () => {
          const t = p.userData.taille;
          const r = plusieurs ? (RAYON - 0.12) * Math.sqrt(Math.random()) : (m.flotte ? 0 : 0.15);
          const a = Math.random() * Math.PI * 2;
          const y = m.flotte ? SURFACE - 0.03 : FOND + t / 2 + Math.random() * Math.min(0.08, t);
          p.userData.r = r;
          p.userData.a = a;
          await api.tween(p.position, { x: GX + r * 0.4 * Math.cos(a), y: SURFACE + 0.05, z: GZ + r * 0.4 * Math.sin(a) }, 0.35, 'lineaire');
          if (i === 0) api.etinceler(new THREE.Vector3(GX, SURFACE + 0.1, GZ + 0.4), '#7CC4F0');
          await api.tween(p.position, { x: GX + r * Math.cos(a), y, z: GZ + r * Math.sin(a) }, m.flotte ? 0.3 : 0.8, 'sortie');
          ok();
        });
      })));
      if (o.support) await api.tween(o.support.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, 'sortie');
    };

    /** On mélange à la cuillère : ce qui se dissout devient invisible, le reste se voit toujours. */
    const remuer = (m, o) => {
      for (const p of o.morceaux) p.traverse((x) => { if (x.isMesh || x.isLineSegments) x.renderOrder = 1; });
      if (m.dissout) for (const x of o.mats) { x.transparent = true; x.needsUpdate = true; }
      cuillere.visible = true;
      melange = { t: 0, duree: 2, m, o };
      return api.attendre(2.1);
    };

    const tirage = [MATIERES[0], ...api.melanger(MATIERES.slice(1))].slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false;

    const exposer = () => {
      window['__melange-sucre'] = {
        ouvert, manche, juste,
        dissout: courant ? courant.dissout : null,
        boutons: [...document.querySelectorAll('#bas button')].map((b) => {
          const r = b.getBoundingClientRect();
          return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
        }),
      };
    };

    const finir = () => {
      ouvert = false;
      exposer();
      hud.consigne('');
      const phrase = `${juste} sur ${MANCHES} ! Le sucre et le sel se dissolvent : on ne les voit plus, mais ils restent dans l'eau.`;
      hud.question(phrase);
      api.dire(`${juste} bonnes réponses sur ${MANCHES}. Retiens bien : le sucre ne disparaît pas, il se dissout. On ne le voit plus, mais il est toujours dans l'eau.`);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      api.terminer(juste >= 7 ? 3 : juste >= 5 ? 2 : 1, phrase);
    };

    const question = () => `${majuscule(courant.nom)} : se dissout-${courant.pr} dans l'eau ?`;

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      nettoyer();dissous.visible=reste.visible=false;
      courant = tirage[manche];
      obj = fabriquer(courant);
      for (const p of obj.morceaux) { p.scale.setScalar(0.01); api.tween(p.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond'); }
      if (obj.support) { obj.support.scale.setScalar(0.01); api.tween(obj.support.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond'); }
      hud.consigne(`Manche ${manche + 1} / ${MANCHES} — devine, puis regarde`);
      hud.question(question());
      api.dire(question());
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      api.apres(0.6, () => { ouvert = true; verrouiller(false); exposer(); });
    };

    const choisir = async (choix) => {
      if (!ouvert || !obj) return;
      ouvert = false;verrouiller(true);
      exposer();
      const m = courant, o = obj;
      hud.question(choix ? 'Tu as choisi : ça se dissout. On verse et on mélange…' : 'Tu as choisi : ça ne se dissout pas. On verse et on mélange…');
      api.jouer('Listening_Gesture');
      await verser(m, o);
      await remuer(m, o);
      hud.temps((manche + 1) / MANCHES);
      const bien = choix === m.dissout;
      if (bien) {
        hud.score(++juste);
        hud.bandeau('Bravo !', '#2E8B57', 1100);
        api.etinceler(new THREE.Vector3(GX, BORD + 0.2, GZ + 0.5));
        api.dire(`Bravo ! ${m.explication}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
      } else {
        hud.bandeau(m.dissout ? 'Ça se dissout !' : 'Ça ne se dissout pas', '#C0392B', 2000);
        api.dire(`Regarde bien le verre. ${m.explication}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
      }
      dissous.visible=m.dissout;reste.visible=!m.dissout;
      hud.question(m.explication);
      exposer();
      api.apres(bien ? 5 : 6, nouvelle);
    };

    const controles=api.boutons([
      { html: '💧 Ça se dissout', classe: 'vert texte', action: () => choisir(true), touche: 'ArrowLeft' },
      { html: '👀 Ça ne se dissout pas', classe: 'bleu texte', action: () => choisir(false), touche: 'ArrowRight' },
    ]);
    const verrouiller=oui=>controles.forEach(b=>b.disabled=oui);verrouiller(true);
    api.touchable(renard.groupe, () => {
      if (ouvert && courant) { api.dire(question()); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    hud.score(0);
    hud.temps(0);
    hud.consigne('Devine, puis regarde dans le verre.');
    hud.question(IDEE);
    api.dire(`Où est passé le sucre ? ${IDEE} À toi : pour chaque chose, devine si elle se dissout dans l'eau.`);
    exposer();
    api.apres(7, nouvelle);

    return (dt) => {
      // la chose attend en tournant doucement au-dessus du verre
      if (obj && !obj.verse && obj.morceaux.length === 1) obj.morceaux[0].rotation.y += dt * 0.8;
      if (melange) {
        const M = melange;
        M.t += dt;
        const k = Math.min(1, M.t / M.duree);
        const ac = M.t * 7;
        cuillere.position.set(GX + Math.cos(ac) * 0.28, FOND + 0.85, GZ + Math.sin(ac) * 0.28);
        cuillere.rotation.set(Math.sin(ac) * 0.2, 0, Math.cos(ac) * 0.2);
        const w = 3 * (1 - k);
        for (const p of M.o.morceaux) {
          const u = p.userData;
          u.a += w * dt;
          p.position.x = GX + u.r * Math.cos(u.a);
          p.position.z = GZ + u.r * Math.sin(u.a);
          if (M.m.flotte) p.rotation.y += w * dt;
          if (M.m.dissout) p.scale.setScalar(Math.max(0.001, 1 - k));
        }
        if (M.m.dissout) for (const x of M.o.mats) x.opacity = Math.max(0, 1 - k * 1.1);
        if (M.t >= M.duree) {
          if (M.m.dissout) for (const p of M.o.morceaux) p.visible = false;
          melange = null;
          cuillere.visible = false;
        }
      }
    };
  },
};
