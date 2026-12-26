// Jeu — La course du zodiaque (« Les fêtes », leçon 721, CE2).
// La légende chinoise des douze animaux : un indice, trois animaux, et le bon traverse la rivière jusqu'à sa pierre numérotée.
// Puis trois questions. Les animaux sont les images de l'application ; rivière, pierres et lampions sont dessinés en code.
import { creerPanneau, boutons } from '../panneau.js';
import { avecVoix } from '../voix-jeu.js';
import { chargerJetons, cadrerScene } from '../jetons.js';

// dans l'ordre d'arrivée. le : avec son article ; indice : ce que raconte la légende ; dit : quand il arrive ; pas : s'il est choisi trop tôt
const ANIMAUX = {
  rat: { nom: 'Rat', le: 'Le rat', couleur: '#6B7480', indice: 'Le plus petit a voyagé sur le dos du buffle, puis il a sauté devant lui.', dit: 'Le rat arrive premier. Petit, mais malin !' },
  buffle: { nom: 'Buffle', le: 'Le buffle', couleur: '#8A5A33', indice: 'Grand et fort, il a porté le rat sur son dos.', dit: 'Le buffle arrive deuxième, juste derrière le rat.', pas: 'Pas encore ! Près de la rive, le buffle s’est fait doubler.' },
  tigre: { nom: 'Tigre', le: 'Le tigre', couleur: '#C2560C', indice: 'Il a des rayures, et assez de force pour lutter contre le courant.', dit: 'Le tigre arrive troisième. Le courant était fort, lui aussi !', pas: 'Pas encore ! Le tigre lutte contre le courant.' },
  lapin: { nom: 'Lapin', le: 'Le lapin', couleur: '#B0557A', indice: 'Il a sauté de pierre en pierre, puis il a flotté sur un tronc.', dit: 'Le lapin arrive quatrième. Un souffle a poussé son tronc : d’où venait-il ?', pas: 'Pas encore ! Le lapin saute de pierre en pierre.' },
  dragon: { nom: 'Dragon', le: 'Le dragon', couleur: '#2E8B57', indice: 'Il s’est arrêté pour faire tomber la pluie, puis il a soufflé sur le tronc du lapin.', dit: 'Le dragon arrive cinquième. Il a pris le temps d’aider les autres.', pas: 'Pas encore ! Le dragon s’est arrêté pour faire tomber la pluie.' },
  serpent: { nom: 'Serpent', le: 'Le serpent', couleur: '#5B7F1C', indice: 'Il s’était caché près du sabot du cheval. Surprise !', dit: 'Le serpent arrive sixième. Il surgit, et le cheval sursaute !', pas: 'Pas encore ! Le serpent est bien caché.' },
  cheval: { nom: 'Cheval', le: 'Le cheval', couleur: '#A5522A', indice: 'Il galopait vite, mais le serpent l’a fait sursauter.', dit: 'Le cheval arrive septième, encore tout surpris.', pas: 'Pas encore ! Le cheval galope, mais une surprise l’attend.' },
  chevre: { nom: 'Chèvre', le: 'La chèvre', couleur: '#0E7490', indice: 'Trois animaux ont partagé un radeau. La première à descendre a des cornes.', dit: 'La chèvre arrive huitième. À trois, sur un radeau, on avance mieux !', pas: 'Pas encore ! La chèvre voyage sur un radeau, avec deux amis.' },
  singe: { nom: 'Singe', le: 'Le singe', couleur: '#9A5B13', indice: 'Il était sur le même radeau. Il grimpe très bien aux arbres.', dit: 'Le singe arrive neuvième. Il descend du radeau après la chèvre.', pas: 'Pas encore ! Le singe voyage sur un radeau, avec deux amis.' },
  coq: { nom: 'Coq', le: 'Le coq', couleur: '#C0392B', indice: 'Il est le dernier sur le radeau. Il a des plumes et une crête.', dit: 'Le coq arrive dixième. Les trois amis ont réussi ensemble.', pas: 'Pas encore ! Le coq voyage sur un radeau, avec deux amis.' },
  chien: { nom: 'Chien', le: 'Le chien', couleur: '#2864B7', indice: 'Il nage très bien, mais il a joué longtemps dans l’eau.', dit: 'Le chien arrive onzième. L’eau était si amusante !', pas: 'Pas encore ! Le chien joue dans l’eau.' },
  cochon: { nom: 'Cochon', le: 'Le cochon', couleur: '#C04F7A', indice: 'En chemin, il a mangé, puis il a dormi.', dit: 'Le cochon arrive douzième. La ronde des animaux est complète !', pas: 'Pas encore ! Le cochon a mangé, et maintenant il dort.' },
};
const ORDRE = Object.keys(ANIMAUX);
const deja = (k) => `${ANIMAUX[k].le} est déjà arrivé${k === 'chevre' ? 'e' : ''} : regarde l’autre rive.`;
// question, [bonne réponse, pourquoi], [autre, pourquoi], [autre, pourquoi]
const QUESTIONS = [
  ['Dans combien d’années le même animal revient-il ?', ['Douze ans', 'Il y a douze animaux, un par année. Tous les douze ans, le même animal revient.'], ['Deux ans', 'Compte les animaux sur la rive : chacun a son année.'], ['Cent ans', 'C’est bien trop long ! Compte les animaux sur la rive.']],
  ['Est-ce que ton animal décide de ton caractère ?', ['Non, c’est pour s’amuser', 'Non : c’est une tradition amusante, pas une science. Ton caractère, c’est toi !'], ['Oui, toujours', 'Deux enfants nés la même année ont le même animal, et ils sont pourtant différents.'], ['Seulement le tigre', 'Aucun animal ne décide de qui tu es, pas même le tigre.']],
  ['Cette course a-t-elle vraiment eu lieu ?', ['Non, c’est une légende', 'C’est une légende : une belle histoire que l’on se raconte depuis très longtemps.'], ['Oui, hier matin', 'Un dragon dans une rivière ? C’est une histoire imaginaire.'], ['Oui, au stade', 'Un dragon au stade ? C’est une histoire imaginaire.']],
];
const ACCUEIL = 'La légende raconte que l’Empereur de Jade a invité les animaux à traverser une rivière.';
const REGLE = 'Les douze premiers ont donné leur nom aux années. Lis l’indice, et trouve qui arrive !';
const IDEE = 'Le zodiaque chinois est une tradition : chaque année a son animal, et la ronde recommence.';
/** Tout ce que dit le jeu, pour l'enregistrement (tool/voix/a_enregistrer.py). */
export const PHRASES = [ACCUEIL, REGLE, ...ORDRE.flatMap((k) => [ANIMAUX[k].indice, ANIMAUX[k].dit, ANIMAUX[k].pas, k === 'cochon' ? null : deja(k)]), ...QUESTIONS.flatMap(([q, ...c]) => [q, ...c.map((r) => r[1])])].filter(Boolean);
const TOTAL = ORDRE.length + QUESTIONS.length;

const STYLE = `
@media (max-width: 599px), (max-height: 599px) { #question { font-size: 19px; padding: 9px 12px; } }
/* l'indice reste écrit pendant que l'enfant cherche */
.indice { flex: 1; display: flex; align-items: center; justify-content: center; }
.animaux { flex: none; display: flex; gap: 8px; height: min(150px, 19vh); }
.animaux .mb { --c: #FFF8EC; --t: #23324A; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4px 4px 10px; font-size: 20px; border: 4px solid var(--b); }
.animaux img { flex: 1; min-height: 0; max-width: 100%; object-fit: contain; pointer-events: none; }
@media (orientation: landscape) and (max-height: 599px) {
  #bandeau { left: 23%; top: 34%; }
  #consigne { left: 46%; top: 52px; font-size: 16px; }
  #question { left: 46%; top: 76px; font-size: 17px; line-height: 1.15; padding: 6px 10px; border-width: 3px; }
  #mus { height: auto; top: 158px; bottom: 12px; gap: 7px; }
  #mus .indice { font-size: 17px; line-height: 1.1; padding: 4px 10px; }
  .animaux { height: min(130px, 31vh); }
  .animaux .mb { font-size: 17px; }
}`;

export default {
  id: 'course-du-zodiaque',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const avant = new Set(scene.children);
    const m = await creerPanneau(api, { haut: 40 });
    cadrerScene(api, { debout: [[0, -0.62, 0.1], [0, 5.52, 6.4], 4.45], couche: [[0.03, 0.1, -0.2], [0, 4.2, 5.2], 4.65] });
    const { question } = avecVoix(api, m);
    document.head.append(Object.assign(document.createElement('style'), { textContent: STYLE }));
    const jetons = await chargerJetons(api, ORDRE.map((k) => [`zodiaque-${k}`, ANIMAUX[k].nom, ANIMAUX[k].couleur]));
    // l'estrade ronde laisse la place à la rivière
    for (const o of scene.children.filter((q) => !avant.has(q) && q.geometry?.parameters?.radiusTop > 2)) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); }

    const lambert = (color) => new THREE.MeshLambertMaterial({ color });
    const ajouter = (geo, mat, px, py, pz, ombre = true) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = ombre; o.receiveShadow = true; scene.add(o); return o; };
    // la rivière coule vers l'enfant, entre deux bords de sable
    const G = -0.85, D = 0.4, CX = (G + D) / 2, EAU = 0.05;
    ajouter(new THREE.PlaneGeometry(D - G + 0.4, 40).rotateX(-Math.PI / 2), lambert('#E3C28B'), CX, 0.02, -8, false);
    ajouter(new THREE.PlaneGeometry(D - G, 40).rotateX(-Math.PI / 2), lambert('#4FA8E0'), CX, EAU, -8, false);
    const vagueGeo = new THREE.PlaneGeometry(0.36, 0.04).rotateX(-Math.PI / 2), ecume = new THREE.MeshBasicMaterial({ color: '#D9F1FF', transparent: true, opacity: 0.8 });
    const vagues = Array.from({ length: 12 }, (_, i) => ajouter(vagueGeo, ecume, CX + (((i * 7) % 5) - 2) * 0.19, EAU + 0.015, 4 - i * 1.1, false));
    // Petites pousses sur le bord, en retrait de la zone traversée.
    const jonc=new THREE.CylinderGeometry(0.016,0.022,0.30,6),vert=lambert('#6A9E59');
    for(let i=0;i<10;i++){const t=ajouter(jonc,vert,(i%2?G-0.18:D+0.18),0.15,-3+(i%5)*0.21);t.rotation.z=i%2?0.12:-0.12;}
    // sur la rive d'arrivée : douze pierres numérotées, de la plus lointaine à la plus proche, sous une guirlande de lampions
    const pierreGeo = new THREE.CylinderGeometry(0.23, 0.26, 0.1, 24), numeroGeo = new THREE.PlaneGeometry(0.24, 0.24).rotateX(-Math.PI / 2 + 0.35);
    const places = ORDRE.map((_, i) => {
      const p = new THREE.Vector3(0.84 + (i % 3) * 0.48, 0.1, -1.85 + Math.floor(i / 3) * 0.98);
      ajouter(pierreGeo, lambert(i % 2 ? '#FFE7D1' : '#FFF8EC'), p.x, 0.05, p.z);
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const t = c.getContext('2d');
      t.fillStyle = '#C0392B'; t.beginPath(); t.arc(32, 32, 31, 0, 7); t.fill();
      t.fillStyle = '#fff'; t.font = '800 40px Baloo2, system-ui, sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillText(String(i + 1), 32, 35);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      ajouter(numeroGeo, new THREE.MeshBasicMaterial({ map, transparent: true }), p.x, 0.14, p.z + 0.21, false);
      return p;
    });
    const rouge = lambert('#C0392B'), or = lambert('#F2B33D'), gris = lambert('#9AA3AD'), bois = lambert('#8A5A33');
    for (const px of [0.5, 2.18]) ajouter(new THREE.CylinderGeometry(0.05, 0.07, 1.5, 12), bois, px, 0.75, -2.55);
    const corde = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.5, 1.45, -2.55), new THREE.Vector3(1.34, 1.1, -2.55), new THREE.Vector3(2.18, 1.45, -2.55));
    ajouter(new THREE.TubeGeometry(corde, 16, 0.02, 6), or, 0, 0, 0);
    const lampion = new THREE.SphereGeometry(0.17, 18, 12).scale(1, 0.82, 1), bague = new THREE.CylinderGeometry(0.08, 0.08, 0.3, 12);
    for (const p of [0.2, 0.5, 0.8].map((q) => corde.getPoint(q))) { ajouter(lampion, rouge, p.x, p.y - 0.17, p.z); ajouter(bague, or, p.x, p.y - 0.17, p.z); }
    // des pierres pour sauter, un tronc et un radeau
    const Z = 0.55; // la ligne de traversée
    const gue = [-0.62, -0.3].map((px, i) => ajouter(new THREE.CylinderGeometry(0.13, 0.16, 0.1, 14), gris, px, EAU + 0.02, Z - 0.7 + i * 0.08));
    const tronc = ajouter(new THREE.CylinderGeometry(0.1, 0.1, 0.62, 14).rotateX(Math.PI / 2), bois, 0.02, EAU + 0.03, Z - 0.65);
    const radeau = new THREE.Group();
    for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.25, 10).rotateX(Math.PI / 2), bois); o.position.x = (i - 2) * 0.14; o.castShadow = true; radeau.add(o); }
    radeau.position.set(G + 0.12, EAU + 0.02, 1);
    radeau.scale.setScalar(0.8);
    scene.add(radeau);

    renard.groupe.position.set(-1.5, 0.02, -1.5);
    renard.groupe.rotation.y = 0.5;
    renard.groupe.scale.setScalar(0.72);

    const T = 0.62, V = (px, py, pz) => new THREE.Vector3(px, py, pz);
    const SOL = 0.03, NAGE = EAU - 0.17; // dans l'eau, le bas de l'image passe sous la surface
    const ATTENTE = [V(-1.74, SOL, -0.35), V(-1.24, SOL, 0.3), V(-1.7, SOL, 0.98)];
    const bandes = Object.fromEntries(ORDRE.map((k) => {
      const s = jetons.poser(`zodiaque-${k}`, T);
      s.position.set(-3.6, SOL, 0.4);
      s.visible = false;
      scene.add(s);
      return [k, s];
    }));
    /** Déplace un animal en ligne droite, avec un bond de hauteur `h`. */
    const aller = (k, vers, duree, h = 0) => {
      const s = bandes[k], de = s.position.clone(), but = vers.clone();
      let v = 0;
      return api.tween({ get t() { return v; }, set t(n) { v = n; s.position.lerpVectors(de, but, n); s.position.y += h * 4 * n * (1 - n); } }, { t: 1 }, duree, 'lineaire');
    };
    const partis = new Set(), arrives = new Set(); // partis : ils ont quitté la première rive
    const surPierre = (k) => places[ORDRE.indexOf(k)];
    const debarquer = async (k) => {
      const p = surPierre(k), s = bandes[k];
      partis.add(k); arrives.add(k);
      api.tween(s.scale, { x: 0.56, y: 0.56 }, 0.7, 'sortie');
      await aller(k, p, 0.8, 0.5);
      api.etinceler(p.clone().add(V(0, 0.4, 0.2)));
    };
    const amener = (k, p, duree = 0.5) => { bandes[k].visible = true; partis.add(k); return aller(k, p, duree); };
    const gouttes = (px, pz) => api.etinceler(V(px, 0.25, pz), '#D9F1FF');
    const nager = async (k, z = Z) => { await aller(k, V(G - 0.05, SOL, z), 0.35); gouttes(G + 0.1, z); await aller(k, V(D - 0.12, NAGE, z), 1.1); };
    // la légende de chacun, jusqu'à sa pierre
    const TRAVERSEES = {
      async rat() {
        await Promise.all([amener('buffle', V(G - 0.15, SOL, Z)), aller('rat', V(G - 0.15, 0.42, Z + 0.02), 0.5, 0.4)]);
        gouttes(G + 0.1, Z);
        await Promise.all([aller('buffle', V(D - 0.2, NAGE, Z), 1.5), aller('rat', V(D - 0.2, 0.26, Z + 0.02), 1.5)]);
      },
      async buffle() {},
      async tigre() { await aller('tigre', V(G, NAGE, Z - 0.2), 0.4); gouttes(G + 0.1, Z); await aller('tigre', V(CX, NAGE, Z + 0.35), 0.7); await aller('tigre', V(D - 0.12, NAGE, Z - 0.1), 0.7); },
      async lapin() {
        for (const g of gue) await aller('lapin', V(g.position.x, EAU + 0.07, g.position.z), 0.4, 0.4);
        await aller('lapin', V(tronc.position.x, EAU + 0.13, tronc.position.z + 0.05), 0.4, 0.4);
        api.tween(tronc.position, { x: D - 0.08 }, 0.8, 'entreeSortie');
        await aller('lapin', V(D - 0.08, EAU + 0.13, tronc.position.z + 0.05), 0.8);
      },
      async dragon() { await aller('dragon', V(CX - 0.1, 1.3, -0.3), 0.8); gouttes(CX - 0.1, 0); await api.attendre(0.4); gouttes(CX + 0.2, -0.2); await api.attendre(0.3); },
      async serpent() {
        await Promise.all([amener('cheval', V(G - 0.1, SOL, Z)), aller('serpent', V(G - 0.02, SOL, Z + 0.1), 0.5)]);
        gouttes(G + 0.1, Z);
        await Promise.all([aller('cheval', V(D - 0.25, NAGE, Z), 0.9), aller('serpent', V(D - 0.05, NAGE + 0.05, Z + 0.1), 0.9)]);
        void aller('cheval', V(CX, NAGE, Z), 0.5, 0.45);
      },
      async cheval() { await aller('cheval', V(D - 0.12, NAGE, Z), 0.5, 0.2); },
      async chevre() {
        const y = EAU + 0.08, dz = { chevre: 0.42, singe: 0, coq: -0.42 }, z0 = 1;
        await Promise.all(Object.entries(dz).map(([k, d]) => amener(k, V(G + 0.12, y, z0 + d), 0.7)));
        api.tween(radeau.position, { x: D - 0.3 }, 1.4, 'lineaire');
        await Promise.all(Object.entries(dz).map(([k, d]) => aller(k, V(D - 0.3, y, z0 + d), 1.4)));
      },
      async singe() {},
      async coq() {},
      async chien() { await aller('chien', V(G + 0.1, NAGE, Z), 0.4); for (const [px, pz] of [[CX, Z - 0.4], [CX - 0.25, Z + 0.1], [CX + 0.1, Z + 0.35]]) { gouttes(px, pz); await aller('chien', V(px, NAGE, pz), 0.45, 0.25); } await aller('chien', V(D - 0.1, NAGE, Z), 0.4); },
      async cochon() { await api.attendre(0.4); await nager('cochon'); },
    };
    /** Les animaux proposés attendent sur la première rive ; les autres se retirent. */
    const presenter = (choix) => {
      let n = 0;
      for (const k of ORDRE) {
        if (partis.has(k)) continue;
        const s = bandes[k];
        if (choix.includes(k)) { if (!s.visible) { s.visible = true; s.position.set(-3.6, SOL, 0.4); } void aller(k, ATTENTE[n++], 0.6, 0.15); } else if (s.visible) void aller(k, V(-3.6, SOL, 0.4), 0.5).then(() => { s.visible = partis.has(k); });
      }
    };

    let temps = 0;
    return m.lancer(async () => {
      hud.consigne('La course du zodiaque');
      question(ACCUEIL);
      presenter(['rat', 'tigre', 'dragon']);
      await m.bouton1('J’écoute la suite');
      question(REGLE);
      await m.bouton1('La course commence');
      for (const [i, k] of ORDRE.entries()) {
        const a = ANIMAUX[k];
        // deux autres choix : d'abord ceux qui ne sont pas arrivés, puis, à la fin, des animaux déjà sur la rive
        const reste = api.melanger(ORDRE.slice(i + 1)), choix = api.melanger([k, ...reste, ...api.melanger(ORDRE.slice(0, i))].slice(0, 3));
        presenter(choix);
        hud.consigne(`Arrivée ${i + 1} / ${ORDRE.length}`);
        question('Qui arrive maintenant ?', a.indice);
        m.panneau(`<div class="carte indice" style="flex-direction:column"><small style="color:#0E7490;font-size:13px;font-weight:800">${i?`${i} arrivé${i>1?'s':''} · Dernier : ${ANIMAUX[ORDRE[i-1]].nom}`:'Départ · 0 sur 12'}</small><span>${a.indice}</span></div><div class="animaux">${choix.map((c) => `<button class="mb" style="--b:${ANIMAUX[c].couleur}" data-k="${c}">${jetons.vignette(`zodiaque-${c}`)}<span>${ANIMAUX[c].nom}</span></button>`).join('')}</div>`);
        // Le résultat précédent reste disponible sans révéler l'animal attendu.
        let bien=true;for(;;){const c=await m.clic(null,k);if(c===k)break;
          bien=false;m.bouton(c).disabled=true;m.verdict(false,arrives.has(c)?deja(c):ANIMAUX[c].pas);
          if(arrives.has(c))hud.question(`${deja(c)} Les animaux déjà arrivés ne repartent pas.`);
        }
        m.manche(bien, TOTAL+1);
        m.verdict(true, a.dit);
        m.zone.innerHTML = '';
        partis.add(k);
        await TRAVERSEES[k]();
        await debarquer(k);
        await m.bouton1(i + 1 < ORDRE.length ? 'Qui vient ensuite ?' : 'Trois petites questions');
      }
      hud.consigne('Mémoire de la légende');hud.question('Quel animal est arrivé juste après le rat ?');
      m.panneau(`<div class="carte" style="flex:1;font-size:17px">La première pierre est celle du rat. La deuxième ?</div>${boutons([['buffle','Buffle'],['tigre','Tigre'],['lapin','Lapin']],{hauteur:58,taille:19})}`);
      m.manche(await m.reponse('buffle',()=> 'Le buffle a porté le rat. Le rat a sauté devant lui.'),TOTAL+1);
      m.verdict(true,'Le buffle arrive deuxième.');await m.bouton1('Trois questions');
      for (const [i, [q, ...choix]] of QUESTIONS.entries()) {
        hud.consigne(`Question ${i + 1} / ${QUESTIONS.length}`);
        question(q);
        m.panneau(`<div style="flex:1"></div>${boutons(api.melanger([0, 1, 2]).map((n, j) => [`q${n}`, choix[n][0], ['#2864B7', '#7754BC', '#0E7490'][j]]), { colonnes: 1, hauteur: innerWidth > innerHeight ? Math.min(66, innerHeight * 0.15) : Math.min(80, innerHeight * 0.095), taille: 21 })}`);
        m.manche(await m.reponse('q0', (n) => choix[Number(n.slice(1))][1]), TOTAL+1);
        m.verdict(true, choix[0][1]);
        await m.bouton1(i + 1 < QUESTIONS.length ? 'Continuer' : 'J’ai fini');
      }
      hud.consigne('');
      ORDRE.forEach((k, i) => api.apres(i * 0.12, () => void aller(k, surPierre(k), 0.5, 0.25)));
      m.finir(m.etoiles(TOTAL+1), `${m.points()} bonnes réponses sur ${TOTAL+1} du premier coup.`, IDEE);
    }, (dt) => {
      temps += dt;
      vagues.forEach((v, i) => { v.position.z += dt * 0.35; if (v.position.z > 5) v.position.z -= 13.2; v.scale.x = 0.8 + 0.25 * Math.sin(temps * 1.6 + i); });
    });
  },
};
