// Jeu — Les drapeaux du monde : chaque pays a un drapeau, c'est son signe pour se reconnaître.
// Une question sur deux : trois drapeaux flottent, l'enfant touche celui du pays demandé ;
// l'autre : un grand drapeau, l'enfant choisit le nom du pays parmi trois boutons.
// Les drapeaux sont dessinés en code sur un canvas (aucune image, aucun blason).
// v = bandes verticales (de la hampe vers le bord libre), h = bandes horizontales (de haut en bas).
const PAYS = {
  france: { nom: 'France', le: 'la France', de: 'de la France', v: ['#0055A4', '#FFFFFF', '#EF4135'], desc: 'trois bandes debout, bleu, blanc, rouge' },
  italie: { nom: 'Italie', le: "l'Italie", de: "de l'Italie", v: ['#009246', '#FFFFFF', '#CE2B37'], desc: 'trois bandes debout, vert, blanc, rouge' },
  belgique: { nom: 'Belgique', le: 'la Belgique', de: 'de la Belgique', v: ['#000000', '#FDDA24', '#EF3340'], desc: 'trois bandes debout, noir, jaune, rouge' },
  irlande: { nom: 'Irlande', le: "l'Irlande", de: "de l'Irlande", v: ['#169B62', '#FFFFFF', '#FF883E'], desc: 'trois bandes debout, vert, blanc, orange' },
  roumanie: { nom: 'Roumanie', le: 'la Roumanie', de: 'de la Roumanie', v: ['#002B7F', '#FCD116', '#CE1126'], desc: 'trois bandes debout, bleu, jaune, rouge' },
  allemagne: { nom: 'Allemagne', le: "l'Allemagne", de: "de l'Allemagne", h: ['#000000', '#DD0000', '#FFCE00'], desc: 'trois bandes couchées, noir, rouge, or' },
  paysbas: { nom: 'Pays-Bas', le: 'les Pays-Bas', de: 'des Pays-Bas', h: ['#AE1C28', '#FFFFFF', '#21468B'], desc: 'trois bandes couchées, rouge, blanc, bleu' },
  pologne: { nom: 'Pologne', le: 'la Pologne', de: 'de la Pologne', h: ['#FFFFFF', '#DC143C'], desc: 'deux bandes couchées, blanc en haut, rouge en bas' },
  autriche: { nom: 'Autriche', le: "l'Autriche", de: "de l'Autriche", h: ['#ED2939', '#FFFFFF', '#ED2939'], desc: 'trois bandes couchées, rouge, blanc, rouge' },
  ukraine: { nom: 'Ukraine', le: "l'Ukraine", de: "de l'Ukraine", h: ['#0057B7', '#FFD700'], desc: 'deux bandes couchées, bleu en haut, jaune en bas' },
  japon: { nom: 'Japon', le: 'le Japon', de: 'du Japon', dessin: 'disque', desc: 'un disque rouge au milieu, sur fond blanc' },
  suede: { nom: 'Suède', le: 'la Suède', de: 'de la Suède', dessin: 'croix', desc: 'une croix jaune sur fond bleu' },
  suisse: { nom: 'Suisse', le: 'la Suisse', de: 'de la Suisse', dessin: 'suisse', carre: true, desc: 'un carré rouge avec une croix blanche' },
};
// Paires jamais proposées ensemble : elles ne diffèrent que par une nuance (rouge / orange, bleu foncé / noir).
// France / Pays-Bas et Belgique / Allemagne restent permises : mêmes couleurs mais pas le même sens, c'est l'idée du jeu.
const INTERDITS = [['italie', 'irlande'], ['roumanie', 'belgique']];
const ensemble = (a, b) => !INTERDITS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const IDS = Object.keys(PAYS);
const MANCHES = 10;
const maj = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** Dessine le drapeau sur un canvas : le côté gauche du canvas est le côté du mât. */
function dessiner(p) {
  const c = document.createElement('canvas');
  c.height = 320;
  c.width = p.carre ? 320 : 480;
  const g = c.getContext('2d'), L = c.width, H = c.height;
  if (p.v) p.v.forEach((coul, i) => { g.fillStyle = coul; g.fillRect(Math.round((i * L) / p.v.length), 0, Math.ceil(L / p.v.length), H); });
  if (p.h) p.h.forEach((coul, i) => { g.fillStyle = coul; g.fillRect(0, Math.round((i * H) / p.h.length), L, Math.ceil(H / p.h.length)); });
  if (p.dessin === 'disque') {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, L, H);
    g.fillStyle = '#BC002D'; g.beginPath(); g.arc(L / 2, H / 2, H * 0.3, 0, Math.PI * 2); g.fill();
  }
  if (p.dessin === 'croix') {
    // proportions officielles 5-2-9 en largeur et 4-2-4 en hauteur : la croix est décalée vers le mât
    g.fillStyle = '#006AA7'; g.fillRect(0, 0, L, H);
    g.fillStyle = '#FECC00';
    g.fillRect((L * 5) / 16, 0, (L * 2) / 16, H);
    g.fillRect(0, H * 0.4, L, H * 0.2);
  }
  if (p.dessin === 'suisse') {
    g.fillStyle = '#DA291C'; g.fillRect(0, 0, L, H);
    g.fillStyle = '#FFFFFF';
    g.fillRect((L * 13) / 32, (H * 6) / 32, (L * 6) / 32, (H * 20) / 32);
    g.fillRect((L * 6) / 32, (H * 13) / 32, (L * 20) / 32, (H * 6) / 32);
  }
  // un fin ourlet, pour que le blanc se détache du ciel
  g.strokeStyle = 'rgba(35,50,74,.45)'; g.lineWidth = 4; g.strokeRect(2, 2, L - 4, H - 4);
  return c;
}

export default {
  id: 'drapeaux',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);
    api.cadrer({ debout: [[0, 4.3, 11.5], [0, 3.75, 0]], couche: [[0, 4.2, 13], [0, 3.8, 0]] });
    // Place des nations : dallage et rosace neutre (aucun drapeau de
    // décor qui puisse donner la bonne réponse). Les mâts sont inchangés.
    const plaza=new THREE.Mesh(new THREE.CircleGeometry(7,48),new THREE.MeshLambertMaterial({color:'#d9cdb8'}));plaza.rotation.x=-Math.PI/2;plaza.position.y=.018;plaza.receiveShadow=true;scene.add(plaza);
    const bord=new THREE.Mesh(new THREE.RingGeometry(5.3,5.55,48),new THREE.MeshBasicMaterial({color:'#a7b9b9',side:THREE.DoubleSide}));bord.rotation.x=-Math.PI/2;bord.position.y=.024;scene.add(bord);
    const socleDeco=new THREE.MeshLambertMaterial({color:'#a1b5b6'});
    for(const x of [-3.6,3.6]){const borne=new THREE.Mesh(new THREE.CylinderGeometry(.13,.25,.72,12),socleDeco);borne.position.set(x,.36,-1);scene.add(borne);}
    renard.groupe.position.set(1.95, 0, 1.5);
    renard.groupe.scale.setScalar(1.25);
    api.jouer('Wave_One_Hand');

    const toiles = {}, textures = {};
    for (const id of IDS) {
      toiles[id] = dessiner(PAYS[id]);
      const t = new THREE.CanvasTexture(toiles[id]);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      textures[id] = t;
    }

    // un mât dessiné en code (hampe, boule dorée, socle) et son drapeau en tissu : un plan subdivisé qui ondule
    const SX = 26, SY = 10;
    const creerMat = (x, z, haut, hauteurDrapeau, phase) => {
      const g = new THREE.Group();
      const hampe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, haut + 0.2, 12), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
      hampe.position.y = (haut + 0.2) / 2;
      hampe.castShadow = true;
      const boule = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), new THREE.MeshLambertMaterial({ color: '#F2B33D' }));
      boule.position.y = haut + 0.28;
      const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.22, 20), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
      socle.position.y = 0.11;
      socle.castShadow = socle.receiveShadow = true;
      g.add(hampe, boule, socle);
      g.position.set(x, 0, z);
      scene.add(g);
      // le tissu : origine en haut, côté mât (u = 0 à gauche du canvas = côté du mât)
      const geo = new THREE.PlaneGeometry(1, 1, SX, SY);
      geo.translate(0.5, -0.5, 0);
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
      geo.computeBoundingBox();
      const tissu = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textures.france, vertexColors: true, side: THREE.DoubleSide }));
      tissu.frustumCulled = false;
      tissu.position.set(x + 0.06, haut, z);
      tissu.visible = false;
      scene.add(tissu);
      const m = { g, tissu, x: x + 0.06, z, haut, h: hauteurDrapeau, l: hauteurDrapeau * 1.5, bas: hauteurDrapeau + 0.35, phase, id: null };
      m.montrer = (id) => {
        m.id = id;
        m.l = m.h * (PAYS[id].carre ? 1 : 1.5);
        tissu.material.map = textures[id];
        tissu.scale.set(m.l, m.h, 1);
        tissu.position.y = m.bas;
        tissu.visible = true;
        return api.tween(tissu.position, { y: m.haut }, 0.55, 'sortie'); // on hisse le drapeau
      };
      m.baisser = () => (tissu.visible ? api.tween(tissu.position, { y: m.bas }, 0.3, 'entreeSortie').then(() => { tissu.visible = false; }) : Promise.resolve());
      m.centre = () => new THREE.Vector3(m.x + m.l / 2, m.haut - m.h / 2, m.z);
      return m;
    };
    const petits = [creerMat(-2.95, -0.6, 7.25, 1.5, 0), creerMat(0.6, 0, 5.45, 1.5, 1.7), creerMat(-1.95, 0.6, 3.65, 1.5, 3.1)];
    const grand = creerMat(-2.3, 0, 7.1, 2.75, 0.8);
    const tous = [...petits, grand];
    const afficherMats = (modeGrand) => { for (const m of petits) m.g.visible = !modeGrand; grand.g.visible = modeGrand; };
    afficherMats(false);

    const dire = (t) => api.dire(t.replace(/\u00a0/g, ' ')); // la voix n'a pas besoin des espaces insécables
    const IDEE = 'Chaque pays a un drapeau\u00a0: c\'est son signe pour se reconnaître. Regarde bien les couleurs, et leur sens\u00a0!';
    hud.consigne('Les drapeaux du monde');
    hud.question(IDEE);
    hud.temps(0);
    dire(IDEE);

    const cibles = api.melanger(IDS).slice(0, MANCHES);
    let manche = -1, juste = 0, ouvert = false, bon = -1, mode = 'toucher', phrase = '', trio = [], els = [], indiceDonne=false, indices=0;

    const ecran = (v) => { const p = v.clone().project(camera); return [Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)]; };
    // pour le scénario de test : où toucher, quel est le bon choix
    const exposer = () => { window.__drapeaux = { ouvert, manche, mode, bon, trio, indices, decor:'place-nations', points: petits.map((m) => ecran(m.centre())), toiles }; };

    const redire = () => { if (ouvert) { dire(phrase); api.jouer('Talk_with_Hands_Open'); } };

    const indice=()=>{if(!ouvert||indiceDonne||mode!=='toucher')return;indiceDonne=true;indices++;const t=PAYS[trio[bon]].desc;hud.question('Indice : '+t);dire(t);exposer();};
    const finir = () => {
      hud.question(null);
      hud.consigne('');
      api.boutons([]);
      api.jouer(juste >= 5 ? 'Victory_Cheer' : 'Motivational_Cheer');
      const s = juste > 1 ? 'x' : '';
      api.terminer(juste >= 8 ? 3 : juste >= 5 ? 2 : 1, `${juste} drapeau${s} reconnu${juste > 1 ? 's' : ''} du premier coup sur ${MANCHES}. Chaque pays a son drapeau : regarde ses couleurs et leur sens !`);
    };

    const nouvelle = async () => {
      for (const m of petits) api.intouchable(m.tissu);
      await Promise.all(tous.map((m) => m.baisser()));
      manche++;indiceDonne=false;
      if (manche >= MANCHES) return finir();
      const cible = cibles[manche];
      const autres = [];
      for (const id of api.melanger(IDS)) {
        if (autres.length < 2 && id !== cible && ensemble(id, cible) && autres.every((a) => ensemble(a, id))) autres.push(id);
      }
      trio = api.melanger([cible, ...autres]);
      bon = trio.indexOf(cible);
      mode = manche % 2 === 0 ? 'toucher' : 'nommer';
      afficherMats(mode === 'nommer');
      if (mode === 'toucher') {
        petits.forEach((m, i) => { m.montrer(trio[i]); api.touchable(m.tissu, () => choisir(i)); });
        phrase = `Quel est le drapeau ${PAYS[cible].de}\u00a0?`;
        hud.consigne(`${manche + 1} / ${MANCHES} — touche le drapeau`);
        hud.question(phrase);
        els = [];
        api.boutons([{ html: '🔊', classe: 'bleu', action: redire, touche: ' ' },{html:'Indice',classe:'texte violet',action:indice,touche:'i'}]);
      } else {
        grand.montrer(cible);
        const ecrit = "C'est le drapeau de quel pays\u00a0?";
        phrase = `${ecrit} ${maj(PAYS[trio[0]].le)}, ${PAYS[trio[1]].le}, ou ${PAYS[trio[2]].le}\u00a0?`;
        hud.consigne(`${manche + 1} / ${MANCHES} — nom du pays`);
        hud.question(ecrit);
        els = api.boutons(trio.map((id, i) => ({ html: `<b style="font-size:clamp(13px,4.0vw,21px);line-height:1.1;display:block;overflow-wrap:anywhere">${PAYS[id].nom}</b>`, classe: `texte ${['bleu', '', 'violet'][i]}`, action: () => choisir(i), touche: String(i + 1) })));
      }
      dire(phrase);
      api.jouer('Talk_with_Hands_Open');
      await api.attendre(0.5);
      ouvert = true;
      exposer();
    };

    const choisir = (i) => {
      if (!ouvert) return;
      ouvert = false;
      exposer();
      const cible = trio[bon], p = PAYS[cible];
      const mat = mode === 'toucher' ? petits[bon] : grand;
      hud.temps((manche + 1) / MANCHES);
      // on ne garde que le bon drapeau, qui fait un petit saut de joie
      if (mode === 'toucher') petits.forEach((m, k) => { if (k !== bon) m.baisser(); });
      else els.forEach((el, k) => { el.style.opacity = k === bon ? '1' : '.4'; if (k === bon) el.style.outline = '6px solid #2E8B57'; });
      api.tween(mat.tissu.position, { y: mat.haut + 0.25 }, 0.2, 'sortie').then(() => api.tween(mat.tissu.position, { y: mat.haut }, 0.35, 'rebond'));
      const explication = `Le drapeau ${p.de}\u00a0: ${p.desc}.`;
      if (i === bon) {
        hud.score(++juste);
        api.etinceler(mat.centre());
        hud.bandeau('Bravo !', '#2E8B57', 900);
        hud.question(`Oui\u00a0! ${explication}`);
        api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
        api.apres(2.2, nouvelle);
      } else {
        // l'erreur est expliquée : seul le bon drapeau reste levé et Renardeau le décrit (couleurs et sens) ;
        // pas de bandeau au milieu de l'écran ici, il cacherait le drapeau qu'on veut montrer
        hud.question(explication);
        dire(explication);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        api.apres(4.4, nouvelle);
      }
    };

    exposer();
    // on laisse à Renardeau le temps de dire l'idée du jeu avant la première question
    api.apres(4.2, nouvelle);

    // le vent : chaque drapeau ondule de plus en plus fort en s'éloignant du mât
    let t = 0;
    return (dt) => {
      t += dt;
      for (const m of tous) {
        if (!m.tissu.visible) continue;
        const pos = m.tissu.geometry.attributes.position, col = m.tissu.geometry.attributes.color;
        const amp = 0.085 * m.l;
        for (let k = 0; k < pos.count; k++) {
          const u = pos.getX(k), v = -pos.getY(k);
          const a = u * 7.5 - t * 4.2 + m.phase + v * 1.1;
          pos.setZ(k, amp * u * Math.sin(a) + amp * 0.3 * u * Math.sin(v * 4 + t * 2.6 + m.phase));
          const c = 0.93 + 0.07 * Math.cos(a) * Math.min(1, u * 3); // ombre légère dans les plis, couleurs gardées
          col.setXYZ(k, c, c, c);
        }
        pos.needsUpdate = true;
        col.needsUpdate = true;
      }
    };
  },
};
