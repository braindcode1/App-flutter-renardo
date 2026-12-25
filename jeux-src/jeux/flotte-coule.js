// jeux/flotte-coule.js
// Jeu — Ça flotte ou ça coule ? (leçon 221, sciences : la matière).
// Un objet apparaît au-dessus d'un bassin. L'enfant prédit avec deux gros boutons (« Ça flotte » / « Ça coule »).
// Ensuite, l'objet tombe dans l'eau et on voit le résultat. Le bassin se remplit : ce qui flotte reste en haut,
// ce qui coule va au fond. Chaque résultat est expliqué. Pas de chrono, pas de vies.
// Bille, pomme et crayon sont des objets officiels. Bois, clé, caillou, pièce, bouchon, glaçon et plume sont dessinés
// en code avec des formes simples. Le bassin et la table sont aussi dessinés en code.
import { bancSciences, materiauGrain, eauOndulee } from '../decor-sciences-studio.js';
import { enseigne } from '../decor-studio.js';
const MANCHES = 8;
const IDEE = "Dans l'eau, certains objets flottent et d'autres coulent. Ce qui compte, c'est s'ils sont légers ou lourds pour leur taille.";

export default {
  id: 'flotte-coule',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    bancSciences(api,{titre:'LABORATOIRE — FLOTTABILITÉ',accent:'#3c7286',theme:'eau'});
    api.cadrer({ debout: [[-0.1, 3.2, 9], [-0.1, 2.3, 0]], couche: [[0, 2.8, 8], [0, 1.9, 0]] });

    await api.chargerObjets(['bille'], 0.3);
    await api.chargerObjets(['pomme'], 0.45);
    await api.chargerObjets(['crayon'], 0.62);

    // ---------- le bassin (aquarium sur une table), dessiné en code
    const TX = -0.5, W = 2.4, D = 1.4, B = 0.45, H = 1.75;
    const WL = 1.95;          // niveau de l'eau
    const SOL = B + 0.1;      // dessus du sable
    const HY = 2.85;          // hauteur de l'objet avant la chute
    const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
    const boite = (l, h, p, mat) => new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat);

    const table = boite(W + 0.5, B, D + 0.5, materiauGrain(THREE,'#c7af8d','#866746','bois',2,1));
    table.position.set(TX, B / 2, 0);
    table.castShadow = table.receiveShadow = true;
    scene.add(table);
    const fond = boite(W + 0.1, 0.06, D + 0.1, lam('#2864B7'));
    fond.position.set(TX, B + 0.03, 0);
    scene.add(fond);
    const sable = boite(W - 0.08, 0.04, D - 0.08, materiauGrain(THREE,'#e3ca9b','#ac9466'));
    sable.position.set(TX, B + 0.08, 0);
    sable.receiveShadow = true;
    scene.add(sable);
    const dos = boite(W, H, 0.03, lam('#DFF2FF', { transparent: true, opacity: 0.35 }));
    dos.position.set(TX, B + H / 2, -D / 2);
    scene.add(dos);
    const cadre = new THREE.MeshStandardMaterial({color:'#557b96',metalness:.45,roughness:.38});
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const montant = boite(0.07, H, 0.07, cadre);
      montant.position.set(TX + sx * W / 2, B + H / 2, sz * D / 2);
      montant.castShadow = true;
      scene.add(montant);
    }
    for (const sz of [-1, 1]) {
      const barre = boite(W + 0.07, 0.07, 0.07, cadre);
      barre.position.set(TX, B + H, sz * D / 2);
      scene.add(barre);
    }
    for (const sx of [-1, 1]) {
      const barre = boite(0.07, 0.07, D + 0.07, cadre);
      barre.position.set(TX + sx * W / 2, B + H, 0);
      scene.add(barre);
    }
    const matEau = new THREE.MeshLambertMaterial({ color: '#4E9BE0', transparent: true, opacity: 0.38, depthWrite: false });
    const eau = boite(W - 0.06, WL - B - 0.06, D - 0.06, matEau);
    eau.position.set(TX, (WL + B + 0.06) / 2, 0);
    eau.renderOrder = 2;
    scene.add(eau);
    const rides=eauOndulee(THREE,'#82c4e6');
    const surface = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.06, D - 0.06),
      new THREE.MeshBasicMaterial({ map:rides, color:'#ffffff',transparent:true,opacity:.37,depthWrite:false }));
    surface.rotation.x = -Math.PI / 2;
    surface.position.set(TX, WL + 0.005, 0);
    surface.renderOrder = 3;
    scene.add(surface);
    enseigne(THREE,scene,'SURFACE',TX+W/2+.42,WL-.10,.78,.85,.25,'#366584');
    enseigne(THREE,scene,'FOND',TX+W/2+.42,SOL+.08,.78,.85,.25,'#907653');

    // ---------- les objets à lâcher
    const aretes = (m, c) => new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: c }));
    const fab = {
      bois() {
        const g = new THREE.Group();
        const m = boite(0.62, 0.18, 0.3, materiauGrain(THREE,'#af7840','#77502e','bois'));
        g.add(m, aretes(m, '#6B4423'));
        return g;
      },
      cle() {
        const g = new THREE.Group();
        const mat = lam('#B8C0CA');
        const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 12, 28), mat);
        anneau.position.x = -0.18;
        const tige = boite(0.4, 0.06, 0.05, mat);
        tige.position.x = 0.1;
        const d1 = boite(0.05, 0.1, 0.05, mat);
        d1.position.set(0.25, -0.07, 0);
        const d2 = boite(0.05, 0.07, 0.05, mat);
        d2.position.set(0.14, -0.06, 0);
        g.add(anneau, tige, d1, d2);
        return g;
      },
      caillou() {
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), lam('#8B8F96', { flatShading: true }));
        m.scale.set(1.15, 0.75, 1);
        const g = new THREE.Group();
        g.add(m);
        return g;
      },
      piece() {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 32), lam('#F2B33D'));
        m.rotation.x = Math.PI / 2;
        const g = new THREE.Group();
        g.add(m);
        return g;
      },
      bouchon() {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.28, 24), lam('#C89B63')));
        return g;
      },
      glacon() {
        const g = new THREE.Group();
        const m = boite(0.3, 0.3, 0.3, lam('#E6F6FF', { transparent: true, opacity: 0.85 }));
        g.add(m, aretes(m, '#FFFFFF'));
        return g;
      },
      plume() {
        const g = new THREE.Group();
        const v = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), lam('#FFF8EC'));
        v.scale.set(0.3, 0.085, 0.025);
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.68, 8), lam('#D9CDB8'));
        t.rotation.z = Math.PI / 2;
        g.add(v, t);
        g.rotation.z = 0.2;
        const h = new THREE.Group();
        h.add(g);
        return h;
      },
      bille: () => api.copie('bille'),
      pomme: () => api.copie('pomme'),
      crayon() {
        const o = api.copie('crayon');
        const s = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
        if (s.y > Math.max(s.x, s.z) * 1.4) o.rotation.z = Math.PI / 2;
        return o;
      },
    };

    // flotte : vrai ou faux ; imm : part sous l'eau quand il flotte ; chute : durée de la chute
    const OBJETS = [
      { id: 'bois', nom: 'le morceau de bois', il: 'il', flotte: true, imm: 0.5, chute: 0.7,
        fait: 'Le bois est léger pour sa taille : il flotte. Les radeaux sont en bois.' },
      { id: 'plume', nom: 'la plume', il: 'elle', flotte: true, imm: 0.25, chute: 1.6,
        fait: "La plume est très légère : elle se pose sur l'eau et flotte." },
      { id: 'pomme', nom: 'la pomme', il: 'elle', flotte: true, imm: 0.75, chute: 0.7,
        fait: "La pomme contient un peu d'air : elle est légère pour sa taille, elle flotte." },
      { id: 'crayon', nom: 'le crayon', il: 'il', flotte: true, imm: 0.5, chute: 0.7,
        fait: 'Le crayon est surtout en bois : il flotte.' },
      { id: 'bouchon', nom: 'le bouchon de liège', il: 'il', flotte: true, imm: 0.3, chute: 0.8,
        fait: "Le liège est plein de toutes petites bulles d'air : le bouchon flotte très bien." },
      { id: 'glacon', nom: 'le glaçon', il: 'il', flotte: true, imm: 0.85, chute: 0.7,
        fait: "La glace est un peu plus légère que l'eau : le glaçon flotte, presque tout entier sous l'eau." },
      { id: 'cle', nom: 'la clé', il: 'elle', flotte: false, chute: 0.6,
        fait: 'La clé est en métal : elle est lourde pour sa petite taille, elle coule.' },
      { id: 'bille', nom: 'la bille', il: 'elle', flotte: false, chute: 0.6,
        fait: 'La bille de verre est petite, mais lourde pour sa taille : elle coule.' },
      { id: 'caillou', nom: 'le caillou', il: 'il', flotte: false, chute: 0.6,
        fait: 'Le caillou est lourd pour sa taille : il coule au fond.' },
      { id: 'piece', nom: 'la pièce', il: 'elle', flotte: false, chute: 0.6,
        fait: 'La pièce est en métal : même toute petite, elle coule.' },
    ];
    const maj1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);

    /** Fabrique l'objet et le centre dans un groupe : l'origine du groupe est le milieu de l'objet. */
    const fabriquer = (o) => {
      const g = new THREE.Group();
      const m = fab[o.id]();
      g.add(m);
      g.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(m);
      const c = bx.getCenter(new THREE.Vector3());
      m.position.sub(c);
      m.traverse((k) => { if (k.isMesh) k.castShadow = true; });
      return { g, r: bx.getSize(new THREE.Vector3()).y / 2 };
    };

    // ---------- Renardeau à droite du bassin, tourné vers lui
    renard.groupe.position.set(1.6, 0, 0.9);
    renard.groupe.scale.setScalar(0.8);
    renard.groupe.rotation.y = -0.35;
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Talk_with_Hands_Open' });

    const fl = api.melanger(OBJETS.filter((o) => o.flotte)).slice(0, 4);
    const co = api.melanger(OBJETS.filter((o) => !o.flotte)).slice(0, 4);
    const tirage = api.melanger([...fl, ...co]);

    const XS = [-0.78, 0.78, -0.26, 0.26];
    const ZF = [0.2, -0.15, -0.25, 0.25];
    const ZC = [0.25, -0.2, 0.15, -0.25];
    let manche = -1, bons = 0, ouvert = false, courant = null, nF = 0, nC = 0, temps = 0;
    const flottants = [];

    const exposer = () => {
      window['__flotte-coule'] = { ouvert, manche, flotte: courant ? courant.obj.flotte : null };
    };
    exposer();

    const question = () => `${maj1(tirage[manche].nom)} : ça flotte ou ça coule ?`;
    api.touchable(renard.groupe, () => { if (ouvert) { api.dire(question()); } });

    const vague = (x, z) => {
      const mat = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
      const m = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.22, 32), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, WL + 0.02, z);
      m.renderOrder = 4;
      scene.add(m);
      api.tween(m.scale, { x: 3, y: 3, z: 3 }, 0.9, 'sortie');
      api.tween(mat, { opacity: 0 }, 0.9, 'lineaire').then(() => { scene.remove(m); m.geometry.dispose(); mat.dispose(); });
    };

    const finir = () => {
      hud.question('En haut, ce qui flotte. Au fond, ce qui coule.');
      hud.consigne('');
      api.dire("Regarde le bassin : en haut, ce qui flotte, au fond, ce qui coule. Un objet léger pour sa taille flotte, un objet lourd pour sa taille coule.");
      api.jouer(bons >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = bons > 1 ? 's' : '';
      api.terminer(bons >= 7 ? 3 : bons >= 5 ? 2 : 1,
        `${bons} bonne${s} prédiction${s} sur ${MANCHES}. Léger pour sa taille, ça flotte ; lourd pour sa taille, ça coule !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) { courant = null; exposer(); return finir(); }
      const obj = tirage[manche];
      const { g, r } = fabriquer(obj);
      g.position.set(TX, HY, 0.1);
      g.scale.setScalar(0.01);
      scene.add(g);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
      courant = { obj, g, r };
      hud.consigne(`Objet ${manche + 1} / ${MANCHES} — prédis, puis regarde !`);
      hud.question(question());
      api.dire(question());
      api.jouer('Talk_with_Hands_Open');
      api.apres(0.5, () => { ouvert = true; verrouiller(false); exposer(); });
    };

    const reveler = (juste, it) => {
      const o = it.obj;
      const verbe = o.flotte ? 'flotte' : 'coule';
      hud.temps((manche + 1) / MANCHES);
      hud.question(o.fait);
      hud.consigne(`Surface : ${nF} · Fond : ${nC}`);
      if (juste) {
        hud.score(++bons);
        hud.bandeau('Bien prédit !', '#2E8B57', 1100);
        api.etinceler(it.g.position.clone().add(new THREE.Vector3(0, 0.3, 0.3)));
        api.dire(`Bien prédit ! ${o.fait}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(4.5, nouvelle);
      } else {
        hud.bandeau(`${maj1(o.il)} ${verbe} !`, '#C0392B', 1800);
        api.dire(`Pas cette fois. Regarde : ${o.nom} ${verbe}. ${o.fait}`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Talk_with_Left_Hand_Raised' });
        api.apres(6.5, nouvelle);
      }
    };

    const predire = (ditFlotte) => {
      if (!ouvert || !courant) return;
      ouvert = false;
      verrouiller(true);
      exposer();
      const it = courant;
      const { obj: o, g, r } = it;
      const k = o.flotte ? nF++ : nC++;
      const x = TX + XS[k % 4], z = (o.flotte ? ZF : ZC)[k % 4];
      hud.bandeau(ditFlotte ? 'Tu dis : ça flotte' : 'Tu dis : ça coule', '#2864B7', 900);
      hud.question(`On lâche ${o.nom} dans l'eau…`);
      api.jouer('Listening_Gesture');
      const ry = ((g.rotation.y % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      g.rotation.y = ry;
      api.tween(g.rotation, { y: ry > Math.PI ? 2 * Math.PI : 0 }, o.chute, 'sortie');
      api.tween(g.position, { x, z }, o.chute, 'sortie');
      api.tween(g.position, { y: WL + r }, o.chute, 'entreeSortie').then(() => {
        vague(x, z);
        api.etinceler(new THREE.Vector3(x, WL + 0.1, z + 0.2), '#BFE6FF');
        if (o.flotte) {
          const y = WL + r - 2 * r * o.imm;
          return api.tween(g.position, { y }, 0.9, 'elastique').then(() => { flottants.push({ g, y, ph: Math.random() * 6 }); });
        }
        api.tween(g.rotation, { z: 0.15 }, 1.3, 'sortie');
        return api.tween(g.position, { y: SOL + r }, 1.3, 'sortie');
      }).then(() => reveler(ditFlotte === o.flotte, it));
    };

    const boutons=api.boutons([
      { html: '⬆️ Ça flotte', classe: 'bleu texte', action: () => predire(true), touche: 'ArrowUp' },
      { html: '⬇️ Ça coule', classe: 'violet texte', action: () => predire(false), touche: 'ArrowDown' },
    ]);

    const verrouiller=oui=>boutons.forEach(b=>b.disabled=oui);verrouiller(true);
    hud.consigne('Prédis : ça flotte ou ça coule ?');
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Ça flotte ou ça coule ? ${IDEE} Regarde l'objet, prédis, puis on le lâche dans le bassin !`);
    api.apres(6, nouvelle);

    return (dt) => {
      temps += dt;rides.offset.x+=dt*.035;
      // l'objet attend au-dessus du bassin en tournant doucement
      if (courant && ouvert) {
        courant.g.rotation.y += dt * 0.9;
        courant.g.position.y = HY + Math.sin(temps * 2.5) * 0.05;
      }
      // ce qui flotte se balance un peu sur l'eau
      for (const f of flottants) {
        f.g.position.y = f.y + Math.sin(temps * 2 + f.ph) * 0.02;
        f.g.rotation.z = Math.sin(temps * 1.5 + f.ph) * 0.05;
      }
    };
  },
};
