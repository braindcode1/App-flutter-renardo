// Jeu — Ma première leçon de conduite (sécurité, leçon 762). Riko conduit son petit kart dans un village fermé, réservé aux élèves de
// l'auto-école. Deux pédales : avancer, freiner. Sept situations, avec les vrais panneaux : passage piéton, feu rouge, stop, zone 30,
// priorité à droite, rond-point, parking. Une erreur : Riko explique, et la situation recommence. Riko et les véhicules viennent des
// modèles officiels ; la route, les lignes et les poteaux sont construits ici.
import { modeleOfficiel, toile, themeHud } from '../pilotes-visuels.js';
import { imagePanneau } from '../auto-ecole.js';

const VOIE = 1.55, LARGE = 6.4, VMAX = 50 / 4.6, KMH = 4.6, FIN = 372; // 4,6 : la vitesse affichée se lit en km/h, sur un village à l'échelle d'un jouet
const REGLE = 'Appuie sur la pédale verte pour avancer, sur la rouge pour freiner. Lis bien les panneaux !', FINALE = 'Tu regardes, tu ralentis, tu laisses passer : c’est ça, bien conduire.';
/** s : la ligne à ne pas franchir trop tôt. avis : ce que Riko dit en approchant ; bravo et oups : l'explication. */
const REPART = 'Arrêt parfait ! Regarde à gauche, à droite… Tu peux repartir.';
const SITUATIONS = [
  { id: 'pieton', s: 48, panneaux: ['c20a'], nom: 'Passage piéton', avis: 'Passage piéton : quelqu’un veut traverser. Freine avant la ligne !', bravo: 'Le piéton engagé passe toujours en premier.', oups: 'Le piéton était sur le passage : on s’arrête et on le laisse finir.' },
  { id: 'feu', s: 98, panneaux: [], nom: 'Feu tricolore', avis: 'Le feu est rouge : arrête-toi avant la ligne et attends le vert.', bravo: 'Rouge, on s’arrête. Vert, on repart.', oups: 'Le feu était rouge. On attend le vert, même si la rue est vide.' },
  { id: 'stop', s: 150, panneaux: ['ab4'], nom: 'Stop', avis: 'Panneau Stop : arrêt complet, on regarde, puis on repart.', bravo: 'Au Stop, on s’arrête toujours, même s’il n’y a personne.', oups: 'Au Stop, les roues doivent s’arrêter complètement.' },
  { id: 'zone', s: 196, fin: 238, panneaux: ['b30'], nom: 'Zone 30', avis: 'Zone 30 : reste à 30 km/h ou moins. Des enfants jouent près d’ici.', bravo: 'Plus on roule doucement, plus on s’arrête vite.', oups: 'Trop vite ! Dans une zone 30, on ne dépasse jamais 30 km/h.' },
  { id: 'droite', s: 272, panneaux: ['ab1'], nom: 'Priorité à droite', avis: 'Priorité à droite : une voiture arrive de ta droite. Laisse-la passer.', bravo: 'Celui qui arrive de la droite passe en premier.', oups: 'La voiture venait de ta droite : c’était à elle de passer.' },
  { id: 'rond', s: 312, panneaux: ['ab25', 'ab3a'], nom: 'Rond-point', avis: 'Rond-point : ceux qui tournent déjà passent d’abord. Cède le passage !', bravo: 'Au rond-point, on laisse passer ceux qui sont déjà dedans.', oups: 'Une voiture tournait déjà dans le rond-point : on la laisse passer.' },
  { id: 'parking', s: FIN - 5, fin: FIN + 3, panneaux: ['c1a'], nom: 'Parking', avis: 'C’est l’arrivée. Arrête-toi dans la zone bleue du parking.', bravo: 'Bien garé ! Le moteur se coupe, puis on détache sa ceinture.', oups: 'Tu as dépassé la place. Freine un peu plus tôt.' },
];
const RP = { s: 326, r: 8.4 }; // le rond-point : milieu et rayon de la voie
export default {
  id: 'conduite-riko',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api; themeHud('kart');
    const M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o }), pose = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
    const plat = (l, p, mat, x, s, y = 0.02) => { const m = pose(new THREE.PlaneGeometry(l, p), mat, x, y, -s); m.rotation.x = -Math.PI / 2; return m; };
    const images = new THREE.TextureLoader(), signe = (id) => { const t = images.load(imagePanneau(id)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    // ---------- le village
    scene.background = new THREE.Color('#bfe6ff'); scene.fog = new THREE.Fog('#d3eefb', 38, 92);
    plat(200, 560, M('#8fd16a'), 0, 180, 0); const goudron = M('#55606f'), blanc = new THREE.MeshBasicMaterial({ color: '#ffffff' }), trottoir = M('#e6dcc8');
    plat(LARGE, 560, goudron, 0, 180); for (const c of [-1, 1]) { const m = pose(new THREE.BoxGeometry(1.7, 0.14, 560), trottoir, c * (LARGE / 2 + 0.85), 0.05, -180); m.receiveShadow = true; }
    for (const s of [150, 272]) for (const c of [-1, 1]) { plat(60, 6, goudron, c * 33, s + 5.2, 0.14); }                                   // les rues qui croisent
    const traits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 1.7).rotateX(-Math.PI / 2), blanc, 100), mat4 = new THREE.Matrix4(); let n = 0;
    for (let s = -12; s < 420 && n < 100; s += 4.2) if (Math.abs(s - RP.s) > 14 && ![98, 48, 150, 272].some((x) => Math.abs(s - x - 3.5) < 6)) traits.setMatrixAt(n++, mat4.makeTranslation(0, 0.035, -s)); traits.count = n; traits.frustumCulled = false; scene.add(traits);
    const ligne = (s, stop = true) => { if (stop) plat(LARGE / 2 - 0.2, 0.42, blanc, VOIE, s + 0.5, 0.036); else for (let i = 0; i < 5; i++) plat(0.4, 0.3, blanc, 0.45 + i * 0.6, s + 0.5, 0.036); };
    const passage = (s) => { for (let i = 0; i < 7; i++) plat(0.5, 2.5, blanc, -2.7 + i * 0.9, s, 0.037); };
    ligne(48); passage(51.2); ligne(98); passage(101); ligne(150); ligne(272, false); ligne(312, false);
    // rond-point : disque, îlot fleuri ; la voie passe à droite de l'îlot
    { const d = pose(new THREE.CircleGeometry(12, 48), goudron, 0, 0.15, -RP.s); d.rotation.x = -Math.PI / 2; pose(new THREE.CylinderGeometry(5, 5.2, 0.5, 40), trottoir, 0, 0.3, -RP.s); pose(new THREE.CylinderGeometry(4.6, 4.7, 0.5, 40), M('#6bbf59'), 0, 0.42, -RP.s); }
    plat(3, 8, new THREE.MeshBasicMaterial({ color: '#2f7fe0' }), VOIE, FIN - 1, 0.036); plat(LARGE / 2, 42, M('#c9584a'), VOIE, 217, 0.03).material.opacity = 1;
    // poteaux et panneaux : l'image officielle, sur un poteau gris, à droite de la route
    const poteau = (id, s, x = LARGE / 2 + 0.85, y = 2.15, t = 1.5) => { const m = pose(new THREE.CylinderGeometry(0.05, 0.05, y, 10), M('#9aa3ad'), x, y / 2, -s); m.castShadow = true; const p = pose(new THREE.PlaneGeometry(t, t), new THREE.MeshBasicMaterial({ map: signe(id), transparent: true, side: THREE.DoubleSide, alphaTest: 0.25 }), x, y + t * 0.32, -s + 0.07); return p; };
    poteau('eb10', 14); poteau('b14', 24); poteau('c20a', 50); poteau('a17', 80); poteau('ab4', 149); poteau('b30', 195); poteau('a13a', 206); poteau('b51', 239); poteau('ab1', 262); poteau('ab25', 290); poteau('ab3a', 311); poteau('b21a1', RP.s - 5.4, 0, 1.2, 1.2); poteau('c1a', FIN - 5); poteau('c1a', FIN + 4);
    // le feu : trois lampes, une seule brille
    const lampes = {}; { const x = LARGE / 2 + 0.7; pose(new THREE.CylinderGeometry(0.07, 0.07, 3, 10), M('#3b4458'), x, 1.5, -98); pose(new THREE.BoxGeometry(0.62, 1.75, 0.4), M('#1d2433'), x, 3.2, -98); for (const [nom, c, y] of [['rouge', '#ff3b30', 3.75], ['orange', '#ff9f0a', 3.2], ['vert', '#30d158', 2.65]]) lampes[nom] = Object.assign(pose(new THREE.SphereGeometry(0.21, 20, 14), new THREE.MeshBasicMaterial({ color: '#39414f' }), x, y, -97.8), { vive: c }); }
    const allumer = (nom) => { for (const [k, l] of Object.entries(lampes)) l.material.color.set(k === nom ? l.vive : '#39414f'); };
    // maisons, arbres : modèles officiels, partagés
    const decor = async (fichier, taille, places) => { const m = await modeleOfficiel(THREE, fichier, taille); if (m) places.forEach(([x, s, r = 0], i) => { const g = i ? m.groupe.clone() : m.groupe; g.position.set(x, 0, -s); g.rotation.y = r; g.traverse((o) => { if (o.isMesh) o.frustumCulled = true; }); scene.add(g); }); };
    const libre = (s) => ![155, 277].some((x) => Math.abs(s - x) < 9) && Math.abs(s - RP.s) > 17, rues = []; for (let s = 6, i = 0; s < 410; s += 11.5, i++) if (libre(s)) rues.push([i, s]);
    await Promise.all([1, 2, 3, 4, 5, 6].map((k) => decor(`aventure/maison-${k}`, 5.4, rues.filter(([i]) => i % 6 === k - 1).flatMap(([, s]) => [[-9.6, s, Math.PI / 2], [10.4, s + 5, -Math.PI / 2]]).filter(([, s]) => libre(s)))));
    await Promise.all([decor('aventure/feuillu-1', 4.2, rues.map(([, s]) => [-6.2, s + 6]).filter(([, s]) => libre(s))), decor('aventure/buisson-1', 1.1, [...rues.map(([, s]) => [6.4, s + 0.5]), [-1.6, RP.s], [1.7, RP.s - 1.4], [0.6, RP.s + 2]])]);
    // ---------- les véhicules : Riko, et les voitures qui passent
    const moi = new THREE.Group(), corps = new THREE.Group(); moi.add(corps); scene.add(moi); const kart = await modeleOfficiel(THREE, 'circuit/kart-renardeau', 2.3, { emprise: true, rotation: Math.PI }); if (kart) corps.add(kart.groupe);
    corps.add(renard.groupe); renard.groupe.scale.setScalar(0.8); renard.groupe.position.set(0, 0.15, 0.3); renard.groupe.rotation.y = Math.PI; api.jouer('Idle_11');
    const auto = async (f) => { const g = new THREE.Group(), m = await modeleOfficiel(THREE, f, 2.7, { emprise: true, rotation: -Math.PI / 2 }); if (m) g.add(m.groupe); g.visible = false; scene.add(g); return g; }; // rotation : l'avant vers −z
    const [bleue, nuage, feu] = await Promise.all(['aventure/kart-eau', 'aventure/kart-nuage', 'aventure/kart-feu'].map(auto));
    const pieton = await api.animal('lapin', { taille: 1.25, position: [4.3, 0.12, -51.2], tourne: -Math.PI / 2 }), enfants = await Promise.all([['ecureuil', -4.2, 210], ['herisson', 4.4, 224]].map(([a, x, s]) => api.animal(a, { taille: 0.95, position: [x, 0.12, -s], tourne: x < 0 ? Math.PI / 2 : -Math.PI / 2 })));

    // ---------- la conduite
    const X = (s) => { const d = (s - RP.s) / 13; return Math.abs(d) >= 1 ? VOIE : VOIE + (RP.r - VOIE) * Math.cos((d * Math.PI) / 2) ** 1.25; };
    let s = 0, v = 0, gaz = false, frein = false, i = 0, etape = 'approche', arret = 0, essais = 0, points = 0, pause = 0, temps = 0, fini = false, scene2 = null, parle = '';
    const pedale = (el, f) => { el.addEventListener('pointerdown', () => { f(true); el.classList.add('appuye'); }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(e, () => { f(false); el.classList.remove('appuye'); }); el.addEventListener('contextmenu', (e) => e.preventDefault()); };
    const [bF, bA] = api.boutons([{ html: 'Freiner', classe: 'texte rouge', action: () => {} }, { html: 'Avancer', classe: 'texte vert', action: () => {} }]); pedale(bF, (x) => { frein = x; }); pedale(bA, (x) => { gaz = x; });
    addEventListener('keydown', (e) => { if (e.key === 'ArrowUp') gaz = true; if (e.key === 'ArrowDown' || e.key === ' ') frein = true; }); addEventListener('keyup', (e) => { if (e.key === 'ArrowUp') gaz = false; if (e.key === 'ArrowDown' || e.key === ' ') frein = false; }); addEventListener('blur', () => { gaz = frein = false; });
    api.cadrer({ debout: [[0.4, 4.9, 7.6], [0.9, 1.2, -6]], couche: [[0.4, 3.6, 6.4], [0.9, 1.1, -6]] }); hud.score(0); hud.temps(0); hud.consigne('Ta première leçon de conduite'); hud.question(REGLE); api.dire(REGLE);
    const dire = (t) => { if (t !== parle) { parle = t; hud.question(t); } };
    /** La situation repart du début : personne n'a encore bougé. */
    const preparer = () => {
      const S = SITUATIONS[i]; scene2 = { t: 0, libre: false, parti: false }; etape = 'approche'; arret = 0; if (!S) return; allumer('rouge');
      if (S.id === 'pieton') { pieton?.groupe.position.set(4.3, 0.12, -51.2); if (pieton) pieton.groupe.rotation.y = -Math.PI / 2; }
      for (const g of [bleue, nuage, feu]) g.visible = false;
      if (S.id === 'droite') { bleue.visible = true; bleue.position.set(34, 0.16, -(S.s + 6.7)); bleue.rotation.y = Math.PI / 2; }
      if (S.id === 'stop') { feu.visible = true; feu.position.set(-34, 0.16, -(S.s + 3.8)); feu.rotation.y = -Math.PI / 2; }
      if (S.id === 'rond') nuage.visible = true;
    };
    const reussir = () => { const S = SITUATIONS[i]; if (!essais) hud.score(++points); hud.bandeau('Bravo !'); dire(S.bravo); api.dire(S.bravo); api.etinceler(moi.position.clone().setY(1.6)); etape = 'fait'; essais = 0; i++; hud.temps(i / SITUATIONS.length); scene2 = null; };
    const rater = () => { const S = SITUATIONS[i]; essais++; hud.bandeau('On recommence', '#C2410C'); dire(S.oups); api.dire(S.oups); etape = 'faute'; pause = 3.4; v = 0; };
    // un tour du rond-point pour la voiture nuage : angle 0 = notre entrée (en bas), sens inverse des aiguilles d'une montre
    const tourner = (a) => { nuage.position.set(Math.sin(a) * RP.r, 0.16, -RP.s + Math.cos(a) * RP.r); nuage.rotation.y = a - Math.PI / 2; };
    preparer();
    const cam = new THREE.Vector3(), vise = new THREE.Vector3(); let pret = false;
    return (dt) => {
      temps += dt; kart?.maj(dt);
      const S = SITUATIONS[i], d = S ? S.s - s : 99; // distance à la ligne
      if (pause > 0) { pause -= dt; if (pause <= 0 && etape === 'faute') { s = S.s - 27; preparer(); dire(S.avis); } }
      else if (!fini) {
        const max = Math.abs(s - RP.s) < 13 ? 5.2 : VMAX; v += (frein ? -13 : gaz ? 4.6 : -1.5) * dt; if (v > max) v = Math.max(max, v - 16 * dt); v = Math.max(0, v); s += v * dt;
      }
      if (S && !scene2 && s > (SITUATIONS[i - 1]?.fin ?? SITUATIONS[i - 1]?.s ?? 0) + 7) preparer();
      if (S && scene2 && etape !== 'faute' && d < 30) {
        if (etape === 'approche') { etape = 'jeu'; dire(S.avis); api.dire(S.avis); hud.consigne(`${S.nom} · ${i + 1} / ${SITUATIONS.length}`); }
        scene2.t += dt; const c = scene2, pres = d < 9 && d > -0.3, immobile = v < 0.12; if (pres && immobile) arret += dt; else if (d > 0) arret = 0;
        if (S.id === 'pieton') { if (d < 24) c.parti = true; const p = pieton?.groupe; if (c.parti && p && p.position.x > -4.3) { p.position.x -= 1.75 * dt; p.position.y = 0.12 + Math.abs(Math.sin(c.t * 7)) * 0.09; } c.libre = !p || p.position.x < -0.6; if (d <= 0) c.libre ? reussir() : rater(); }
        else if (S.id === 'feu') { if (arret > 2.2) { c.libre = true; allumer('vert'); } if (d <= 0) c.libre ? reussir() : rater(); }
        else if (S.id === 'stop') { feu.position.x += (arret > 0 || feu.position.x > -30 ? 8 : 0) * dt; if (arret > 1.4) c.libre = true; if (c.libre && !c.dit) { c.dit = true; dire(REPART); api.dire(REPART); } if (d <= 0) c.libre ? reussir() : rater(); }
        else if (S.id === 'zone') { if (d <= -3 && s < S.fin && v * KMH > 33) rater(); else if (s >= S.fin) reussir(); }
        else if (S.id === 'droite') { if (d < 22) c.parti = true; if (c.parti) bleue.position.x -= 7.4 * dt; c.libre = bleue.position.x < -2.5; if (d <= 0) c.libre ? reussir() : rater(); }
        else if (S.id === 'rond') { c.a = (c.a ?? -2.6) + (d < 24 ? 0.72 : 0) * dt; if (c.a < 1.9) tourner(c.a); else { nuage.position.x += 5 * dt; nuage.rotation.y = -Math.PI / 2; } c.libre = c.a > 0.75; if (d <= 0) c.libre ? reussir() : rater(); }
        else if (S.id === 'parking') { if (s > S.fin) rater(); else if (d <= 0 && v < 0.12) { reussir(); fini = true; api.jouer('Victory_Cheer'); hud.jauge(null); api.boutons([]); const e = points >= 6 ? 3 : points >= 4 ? 2 : 1; api.apres(1.6, () => { dire(FINALE); api.dire(FINALE); api.terminer(e, `${points} situations sur ${SITUATIONS.length} réussies du premier coup !`); }); } }
      }
      // le rond-point et la voiture du Stop finissent leur chemin même quand la situation est passée
      if (scene2 === null) { if (bleue.visible) bleue.position.x -= 7.4 * dt; if (nuage.visible && i > 5) nuage.position.x += 5 * dt; if (feu.visible) feu.position.x += 8 * dt; }
      if (!fini) { const zone = s > 193 && s < 238 ? 30 : 50; hud.jauge(`${Math.round(v * KMH)} km/h · limite ${zone}`, Math.min(1, (v * KMH) / 50)); }
      // placement : la route tourne un peu dans le rond-point
      const x = X(s), pente = (X(s + 0.6) - X(s - 0.6)) / 1.2; moi.position.set(x, Math.abs(s - RP.s) < 12 ? 0.15 : 0.03, -s); moi.rotation.y = -Math.atan(pente); corps.rotation.x = frein && v > 0.5 ? 0.05 : 0; corps.position.y = Math.sin(temps * 22) * 0.008 * (v > 0.2 ? 1 : 0.4);
      const debout = innerWidth < innerHeight; cam.set(x * 0.6 + 0.2, debout ? 5.1 : 3.9, -s + (debout ? 8.4 : 7)); vise.set(x * 0.7 + 0.5, debout ? 0.4 : 1.1, -s - 7); if (!pret) { pret = true; camera.position.copy(cam); } camera.position.lerp(cam, Math.min(1, dt * 7)); camera.position.z = cam.z; camera.lookAt(vise);
      if (location.search.includes('vite')) window.__conduite = { s, v, kmh: v * KMH, i, id: S?.id, d, etape, libre: !!scene2?.libre, arret, points, fini, pieton: !!pieton, enfants: enfants.filter(Boolean).length };
    };
  },
};
