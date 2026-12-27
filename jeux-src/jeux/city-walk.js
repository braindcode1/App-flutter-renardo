// jeux/city-walk.js
// Jeu d'anglais « Where is the museum? » (après la leçon 96 « Excuse me, where is the museum? »).
// Une petite ville vue de haut. Renardeau demande poliment son chemin (Excuse me, please. Can you tell me the way to
// the museum?). À chaque carrefour, on lui répond « Turn left. », « Turn right. » ou « Go straight ahead. ». L'enfant
// touche la bonne flèche et Renardeau avance. Après 8 carrefours, il arrive au musée, à côté du parc : « It's next to
// the park. », puis « Thank you so much! » et « You're welcome. ».
// Le chemin est calculé par le code : il ne repasse jamais par le même carrefour et finit au musée.
// La ville (rues, maisons, musée, parc, arbres) est dessinée en code avec des formes simples. Pas de chrono.
import { niveau } from '../langues.js';
import { outils, partie, nb } from '../anglais.js';

const S = 6; // distance entre deux carrefours (mètres)
const AVANT = 1.8; // Renardeau attend à 1,8 m avant le carrefour
const B = 11; // la ville va de -B à +B carrefours
const MANCHES = 8;
// les trois flèches : à gauche, tout droit, à droite (même ordre que les panneaux au sol)
export const DIRS = [
  { en: 'Turn left.', fr: 'tourne à gauche', fleche: 'à gauche', tourne: Math.PI / 2 },
  { en: 'Go straight ahead.', fr: 'va tout droit', fleche: 'tout droit', tourne: 0 },
  { en: 'Turn right.', fr: 'tourne à droite', fleche: 'à droite', tourne: -Math.PI / 2 },
];
const PLACES = [[-1.9, 0, 0], [0, 0, -2.0], [1.9, 0, 0]];
const ANGLES = [Math.PI / 2, 0, -Math.PI / 2];
const IDEE = 'Pour trouver le musée, on demande poliment son chemin. Puis on écoute : turn left, à gauche ; turn right, à droite ; go straight ahead, tout droit.';

/** Direction « devant » (en carrefours) pour un cap phi : phi = 0 → vers -z. */
const devant = (phi) => [Math.round(-Math.sin(phi)), Math.round(-Math.cos(phi))];

/** Tire un chemin de 8 directions qui ne repasse jamais par un carrefour et reste dans la ville. */
export function tracer(api) {
  const essayer = (seq) => {
    for (let k = 2; k < seq.length; k++) if (seq[k] === seq[k - 1] && seq[k] === seq[k - 2]) return null;
    let x = 0, z = 0, phi = 0;
    const noeuds = [[0, 0]], phis = [0], vus = new Set(['0,0']);
    for (const d of seq) {
      phi += DIRS[d].tourne;
      const [fx, fz] = devant(phi);
      x += fx; z += fz;
      if (vus.has(`${x},${z}`) || Math.abs(x) > 5 || Math.abs(z) > 5) return null;
      vus.add(`${x},${z}`);
      noeuds.push([x, z]);
      phis.push(phi);
    }
    return { seq, noeuds, phis };
  };
  for (let e = 0; e < 400; e++) {
    const r = essayer(api.melanger([0, 0, 0, 1, 1, 2, 2, 2]));
    if (r) return r;
  }
  return essayer([0, 2, 1, 2, 0, 1, 0, 2]);
}

export default {
  id: 'city-walk',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const out = await outils(api);
    api.cadrer({ debout: [[0, 8, 7], [0, 0, -0.4]], couche: [[0, 7.5, 8], [0, 0, -0.6]] });

    const chemin = tracer(api);
    const noeudsM = chemin.noeuds.map(([i, j]) => [i * S, j * S]);

    // ---------- la ville (repère « ville » : elle tourne et glisse pour que Renardeau regarde toujours vers le haut)
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), out.mat('#8fd16a'));
    sol.rotation.set(-Math.PI / 2, 0, 0);
    sol.receiveShadow = true;
    scene.add(sol);

    const ville = new THREE.Group();
    scene.add(ville);
    const etendue = 2 * (B * S + 1);
    const route = new THREE.Mesh(new THREE.PlaneGeometry(etendue, etendue), out.mat('#5E6776'));
    route.rotation.set(-Math.PI / 2, 0, 0);
    route.position.set(0, 0.004, 0);
    route.receiveShadow = true;
    ville.add(route);

    // traits blancs au milieu des rues
    const geoTrait = new THREE.PlaneGeometry(0.12, 1.6);
    geoTrait.rotateX(-Math.PI / 2);
    const nTraits = 2 * (2 * B + 1) * (2 * B);
    const traits = new THREE.InstancedMesh(geoTrait, new THREE.MeshLambertMaterial({ color: '#FFF8EC' }), nTraits);
    traits.frustumCulled = false;
    const fantome = new THREE.Object3D();
    let k = 0;
    for (let i = -B; i <= B; i++) {
      for (let j = -B; j < B; j++) {
        fantome.position.set(i * S, 0.008, (j + 0.5) * S);
        fantome.rotation.set(0, 0, 0);
        fantome.updateMatrix();
        traits.setMatrixAt(k++, fantome.matrix);
        fantome.position.set((j + 0.5) * S, 0.008, i * S);
        fantome.rotation.set(0, Math.PI / 2, 0);
        fantome.updateMatrix();
        traits.setMatrixAt(k++, fantome.matrix);
      }
    }
    traits.count = k;
    ville.add(traits);

    // le musée et le parc, au dernier carrefour du chemin
    const fin = noeudsM[MANCHES];
    const fFin = devant(chemin.phis[MANCHES]);
    const dFin = [-fFin[1], fFin[0]]; // à droite du dernier cap
    const P = (a, b) => [fin[0] + a * dFin[0] + b * fFin[0], fin[1] + a * dFin[1] + b * fFin[1]];
    const centreParc = P(S / 2, S / 2);
    const blocParc = [Math.round(centreParc[0] / S - 0.5), Math.round(centreParc[1] / S - 0.5)];

    // trottoirs, maisons et toits (une seule géométrie partagée par type, couleurs au hasard)
    const nBlocs = (2 * B) ** 2;
    const geoDalle = new THREE.BoxGeometry(S - 1.8, 0.08, S - 1.8);
    geoDalle.translate(0, 0.04, 0);
    const geoCorps = new THREE.BoxGeometry(1, 1, 1);
    geoCorps.translate(0, 0.5, 0);
    const geoToit = new THREE.ConeGeometry(1, 1, 4);
    geoToit.rotateY(Math.PI / 4);
    geoToit.translate(0, 0.5, 0);
    const dalles = new THREE.InstancedMesh(geoDalle, new THREE.MeshLambertMaterial({ color: '#E6D8BF' }), nBlocs);
    const corps = new THREE.InstancedMesh(geoCorps, new THREE.MeshLambertMaterial(), nBlocs);
    const toits = new THREE.InstancedMesh(geoToit, new THREE.MeshLambertMaterial(), nBlocs);
    for (const m of [dalles, corps, toits]) { m.frustumCulled = false; m.receiveShadow = true; }
    corps.castShadow = toits.castShadow = true;
    const MURS = ['#FFF8EC', '#F6E3C6', '#EAD7F0', '#D9E8F7', '#F7D9C4', '#E3F0D9'];
    const TOITS = ['#E8731A', '#C0392B', '#2864B7', '#7754BC', '#1F5B45', '#F2B33D'];
    const couleur = new THREE.Color();
    let nd = 0, nm = 0;
    for (let bi = -B; bi < B; bi++) {
      for (let bj = -B; bj < B; bj++) {
        const cx = (bi + 0.5) * S, cz = (bj + 0.5) * S;
        fantome.position.set(cx, 0, cz);
        fantome.rotation.set(0, 0, 0);
        fantome.scale.set(1, 1, 1);
        fantome.updateMatrix();
        dalles.setMatrixAt(nd++, fantome.matrix);
        if (bi === blocParc[0] && bj === blocParc[1]) continue;
        const w = 1.9 + Math.random() * 0.7, d = 1.9 + Math.random() * 0.7, h = 0.6 + Math.random() * 0.4;
        const ox = (Math.random() - 0.5) * 0.3, oz = (Math.random() - 0.5) * 0.3;
        fantome.position.set(cx + ox, 0.08, cz + oz);
        fantome.scale.set(w, h, d);
        fantome.updateMatrix();
        corps.setMatrixAt(nm, fantome.matrix);
        corps.setColorAt(nm, couleur.set(MURS[api.hasard(MURS.length)]));
        fantome.position.set(cx + ox, 0.08 + h, cz + oz);
        fantome.scale.set((w + 0.2) / Math.SQRT2, 0.5, (d + 0.2) / Math.SQRT2);
        fantome.updateMatrix();
        toits.setMatrixAt(nm, fantome.matrix);
        toits.setColorAt(nm, couleur.set(TOITS[api.hasard(TOITS.length)]));
        nm++;
      }
    }
    dalles.count = nd;
    corps.count = toits.count = nm;
    corps.instanceColor.needsUpdate = true;
    toits.instanceColor.needsUpdate = true;
    ville.add(dalles, corps, toits);

    // Passages piétons au parcours utile, lanternes et façades avec portes et fenêtres instanciées.
    const geoZebre=new THREE.PlaneGeometry(.19,1.3);geoZebre.rotateX(-Math.PI/2);
    const zebres=new THREE.InstancedMesh(geoZebre,out.mat('#F7EEDA'),noeudsM.length*20);let iz=0;
    for(const [x,z] of noeudsM)for(let k=0;k<4;k++)for(let j=0;j<5;j++){
      const a=k*Math.PI/2;fantome.position.set(x+Math.cos(a)*(j-2)*.24+Math.sin(a)*1.13,.013,z-Math.sin(a)*(j-2)*.24+Math.cos(a)*1.13);fantome.rotation.set(0,a,0);fantome.scale.set(1,1,1);fantome.updateMatrix();zebres.setMatrixAt(iz++,fantome.matrix);
    }ville.add(zebres);
    const fenetres=new THREE.InstancedMesh(new THREE.BoxGeometry(.37,.45,.05),out.mat('#567B9A'),nm*4);let nf=0;const mm=new THREE.Matrix4();
    for(let i=0;i<nm;i++){corps.getMatrixAt(i,mm);const x=mm.elements[12],z=mm.elements[14],w=mm.elements[0],h=mm.elements[5],d=mm.elements[10];for(const cote of [-1,1])for(const dx of [-.35,.35]){fantome.position.set(x+dx,.08+h*.55,z+cote*(d/2+.025));fantome.rotation.set(0,0,0);fantome.scale.set(1,1,1);fantome.updateMatrix();fenetres.setMatrixAt(nf++,fantome.matrix);}}
    ville.add(fenetres);
    // le parc : pelouse, mare et arbres dessinés en code
    const pelouse = out.boite(3.9, 0.1, 3.9, '#7CC25A');
    pelouse.position.set(centreParc[0], 0.12, centreParc[1]);
    pelouse.receiveShadow = true;
    ville.add(pelouse);
    const mare = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.04, 32), out.mat('#6FB3E0'));
    const pm = P(3.3, 3.4);
    mare.position.set(pm[0], 0.19, pm[1]);
    ville.add(mare);
    for (const [a, b] of [[1.8, 4.0], [4.1, 1.8], [4.4, 4.4]]) {
      const [x, z] = P(a, b);
      const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.6, 8), out.mat('#8a5a33'));
      tronc.position.set(x, 0.47, z);
      const feuillage = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), out.mat('#2E8B57'));
      feuillage.position.set(x, 1.05, z);
      tronc.castShadow = feuillage.castShadow = true;
      ville.add(tronc, feuillage);
    }

    // le musée (façade à colonnes, fronton, inscription MUSEUM), tourné vers Renardeau qui arrive
    const musee = new THREE.Group();
    const marche1 = out.boite(2.6, 0.16, 2.2, '#D9CDB8');
    marche1.position.set(0, 0.08, 0);
    const marche2 = out.boite(2.3, 0.14, 1.95, '#E6D8BF');
    marche2.position.set(0, 0.23, 0);
    const bloc = out.boite(1.9, 1.1, 1.3, '#FFF8EC');
    bloc.position.set(0, 0.85, -0.2);
    const linteau = out.boite(2.1, 0.16, 1.8, '#F2B33D');
    linteau.position.set(0, 1.38, -0.05);
    musee.add(marche1, marche2, bloc, linteau);
    for (const x of [-0.75, -0.25, 0.25, 0.75]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 12), out.mat('#FFF8EC'));
      col.position.set(x, 0.8, 0.65);
      col.castShadow = true;
      musee.add(col);
    }
    const tri = new THREE.Shape();
    tri.moveTo(-1.1, 0); tri.lineTo(1.1, 0); tri.lineTo(0, 0.55); tri.closePath();
    const geoFronton = new THREE.ExtrudeGeometry(tri, { depth: 1.8, bevelEnabled: false });
    geoFronton.translate(0, 0, -0.9);
    const fronton = new THREE.Mesh(geoFronton, out.mat('#E8731A'));
    fronton.position.set(0, 1.46, -0.05);
    fronton.castShadow = true;
    musee.add(fronton);
    const plaque = out.etiquette(['MUSEUM'], 1.5, 0.4, { fond: '#FFF8EC', couleur: '#7754BC' });
    plaque.position.set(0, 1.1, 0.8);
    musee.add(plaque);
    musee.position.set(fin[0], 0, fin[1]);
    musee.rotation.set(0, chemin.phis[MANCHES], 0);
    ville.add(musee);

    // ---------- Renardeau, toujours au même endroit de l'écran ; c'est la ville qui bouge autour de lui
    const pose = { x: 0, z: AVANT, phi: 0 };
    const placer = () => {
      const th = -pose.phi, c = Math.cos(th), s = Math.sin(th);
      const px = pose.x * c + pose.z * s, pz = -pose.x * s + pose.z * c;
      ville.rotation.set(0, th, 0);
      ville.position.set(-px, 0, AVANT - pz);
    };
    placer();
    renard.groupe.position.set(0, 0, AVANT);
    renard.groupe.rotation.set(0, 0, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });

    // ---------- les trois flèches au sol autour du carrefour
    const forme = new THREE.Shape();
    forme.moveTo(0, 0.5); forme.lineTo(0.38, 0.08); forme.lineTo(0.14, 0.08); forme.lineTo(0.14, -0.45);
    forme.lineTo(-0.14, -0.45); forme.lineTo(-0.14, 0.08); forme.lineTo(-0.38, 0.08); forme.closePath();
    const geoFleche = new THREE.ShapeGeometry(forme);
    geoFleche.rotateX(-Math.PI / 2);
    const BLEU = '#2864B7';
    const pads = PLACES.map((pl, i) => {
      const g = new THREE.Group();
      const bord = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 32), out.mat('#FFF8EC'));
      bord.position.set(0, 0.03, 0);
      const disque = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.08, 32), out.mat(BLEU));
      disque.position.set(0, 0.06, 0);
      const porte = new THREE.Group();
      porte.rotation.set(0, ANGLES[i], 0);
      porte.position.set(0, 0.105, 0);
      const fleche = new THREE.Mesh(geoFleche, new THREE.MeshLambertMaterial({ color: '#FFF8EC', side: THREE.DoubleSide }));
      porte.add(fleche);
      g.add(bord, disque, porte);
      g.position.set(...pl);
      g.visible = false;
      g.userData = { disque, porte, x0: pl[0] };
      scene.add(g);
      api.touchable(g, () => jeu.toucher(i));
      return g;
    });
    const montrer = () => {
      for (const p of pads) {
        p.userData.disque.material.color.set(BLEU);
        p.scale.setScalar(0.01);
        p.visible = true;
        api.tween(p.scale, { x: 1, y: 1, z: 1 }, 0.35, 'rebond');
      }
    };
    const cacher = () => { for (const p of pads) p.visible = false; };

    let bon = -1, t = 0;
    window.__cityWalk = { pose, chemin: chemin.seq, noeuds:chemin.noeuds, etape:0 };

    const jeu = partie(api, {
      total: MANCHES,
      titre: 'Vers le musée',
      idee: IDEE,
      fin: (juste, total) => `Musée trouvé ! ${juste} sur ${total} du premier coup. Turn left, turn right, go straight ahead !`,
      async manche(m) {
        if (m === 0) {
          // Renardeau se tourne vers la ville et demande poliment son chemin
          api.tween(renard.groupe.rotation, { y: Math.PI }, 0.6, 'entreeSortie');
          await api.attendre(3.5);
          hud.question(nb('« Excuse me, please. Can you tell me the way to the museum? »'));
          api.jouer('Talk_with_Left_Hand_Raised', { boucle: false, puis: 'Idle_11' });
          out.ecouter('Excuse me, please.');
          await api.attendre(2);
          out.ecouter('Can you tell me the way to the museum?');
          await api.attendre(3.2);
        }
        bon = chemin.seq[m];
        montrer();
        const d = DIRS[bon], niv = niveau(api);
        // CP et CE1 : la traduction ; CM1 et plus : on écoute sans lire
        return { consigne: niv >= 4 ? 'Écoute la réponse, puis touche la bonne flèche.' : `On te répond : « ${d.en} »${niv && niv < 3 ? ` (${d.fr})` : ''} Touche la bonne flèche.`, ecoute: () => out.ecouter(d.en) };
      },
      boutons(m,rejouer){return [{html:'🔊 Écouter',classe:'bleu texte',action:rejouer,touche:' '},...['←','↑','→'].map((html,i)=>({html,action:()=>jeu.toucher(i),touche:['ArrowLeft','ArrowUp','ArrowRight'][i]}))];},
      verifier(i) {
        if (i === bon) return { juste: true, fini: true };
        const d = DIRS[bon];
        return { juste: false, explication: `« ${d.en} » veut dire « ${d.fr} ». Tu as touché la flèche ${DIRS[i].fleche}. Écoute encore !` };
      },
      async bien(i) {
        const p = pads[i];
        p.userData.disque.material.color.set('#2E8B57');
        api.etinceler(new THREE.Vector3(p.position.x, 0.4, p.position.z));
        await api.attendre(0.35);
        cacher();
        // Renardeau court jusqu'au carrefour, tourne, puis repart jusqu'au carrefour suivant
        const n = etape;
        const N = noeudsM[n], N2 = noeudsM[n + 1];
        const phi2 = chemin.phis[n + 1];
        const f2 = devant(phi2);
        api.jouer('Running');
        await api.tween(pose, { x: N[0], z: N[1] }, 0.6, 'lineaire');
        if (DIRS[bon].tourne) await api.tween(pose, { phi: phi2 }, 0.55, 'entreeSortie');
        else pose.phi = phi2;
        await api.tween(pose, { x: N2[0] - AVANT * f2[0], z: N2[1] - AVANT * f2[1] }, 1.4, 'lineaire');
        api.jouer('Idle_11');
        etape++;window.__cityWalk.etape=etape;
      },
      async mal(i) {
        const p = pads[i], b = pads[bon];
        p.userData.disque.material.color.set('#9AA3AF');
        b.userData.disque.material.color.set('#2E8B57');
        const x0 = p.userData.x0;
        await api.tween(p.position, { x: x0 + 0.15 }, 0.08, 'sortie');
        await api.tween(p.position, { x: x0 }, 0.4, 'elastique');
        api.apres(2.6, () => {
          p.userData.disque.material.color.set(BLEU);
          b.userData.disque.material.color.set(BLEU);
        });
      },
      async reussie(m) {
        if (m < MANCHES - 1) return;
        // arrivée : le musée est juste devant, à côté du parc
        hud.question(nb("Voici le musée ! « It's next to the park. » : il est à côté du parc."));
        out.ecouter("It's next to the park.");
        api.etinceler(new THREE.Vector3(0, 2.1, 0.5));
        api.tween(musee.scale, { y: 1.12 }, 0.25, 'sortie').then(() => api.tween(musee.scale, { y: 1 }, 0.5, 'elastique'));
        const canard = await api.animal('canard', { taille: 0.55, position: [2.2, 0, -2.4] });
        canard?.jouer('Coucou');
        await api.attendre(2.8);
        api.tween(renard.groupe.rotation, { y: 0 }, 0.6, 'entreeSortie');
        hud.question(nb('« Thank you so much! » … « You\'re welcome. »'));
        api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
        out.ecouter('Thank you so much!');
        await api.attendre(2);
        out.ecouter("You're welcome.");
        canard?.reagir(true);
        await api.attendre(2);
      },
      points: () => pads.map((p) => (p.visible ? out.centre(p) : null)),
      bonne: () => bon,
    });
    let etape = 0;

    return (dt) => {
      t += dt;
      placer();
      for (const p of pads) if (p.visible) p.userData.porte.scale.setScalar(1 + 0.08 * Math.sin(t * 5));
    };
  },
};
