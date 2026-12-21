// Le monde de Renardeau : un vrai globe terrestre en 3D, partagé par les jeux de géographie.
// Données : Natural Earth 1:110m (domaine public), via le paquet npm « world-atlas » (countries-110m.json, ISC),
// décodées par « topojson-client » (ISC). Tout est embarqué dans le bundle : aucun appel réseau à l'exécution.
// Les pays sont dessinés sur une texture équirectangulaire 2048 × 1024 (océans bleus, frontières fines) ; une
// deuxième sphère, transparente (même taille), sert à illuminer un pays, un continent ou un océan.
//
//   const monde = creerMonde(api, { rayon: 3, position: [0, 1, 0] });   // déjà ajouté à la scène
//   monde.surToucher(({ lat, lon, pays, continent, ocean }) => …);      // un toucher (pas un glisser)
//   await monde.tournerVers(48.9, 2.3, 1.2);  monde.zoomer(1.8);  monde.eclairer({ pays: 'France' });
//   monde.epingle(48.86, 2.35);  monde.eteindre();  monde.retirerEpingles();
//   return (dt) => monde.maj(dt);                                       // à appeler à chaque image
import { feature } from 'topojson-client';
import atlas from 'world-atlas/countries-110m.json';

/** Les sept continents (découpage enseigné à l'école en France) : nom, article, point à montrer (lat, lon). */
export const CONTINENTS = {
  europe: { nom: 'Europe', le: "l'Europe", centre: [52, 15] },
  afrique: { nom: 'Afrique', le: "l'Afrique", centre: [3, 20] },
  asie: { nom: 'Asie', le: "l'Asie", centre: [40, 90] },
  'amerique-nord': { nom: 'Amérique du Nord', le: "l'Amérique du Nord", centre: [47, -100] },
  'amerique-sud': { nom: 'Amérique du Sud', le: "l'Amérique du Sud", centre: [-14, -59] },
  oceanie: { nom: 'Océanie', le: "l'Océanie", centre: [-25, 136] },
  antarctique: { nom: 'Antarctique', le: "l'Antarctique", centre: [-83, 20] },
};
/** Les cinq océans : nom, article, point à montrer (en pleine eau). */
export const OCEANS = {
  atlantique: { nom: 'océan Atlantique', le: "l'océan Atlantique", centre: [8, -32] },
  pacifique: { nom: 'océan Pacifique', le: "l'océan Pacifique", centre: [0, -150] },
  indien: { nom: 'océan Indien', le: "l'océan Indien", centre: [-20, 78] },
  arctique: { nom: 'océan Arctique', le: "l'océan Arctique", centre: [84, 10] },
  austral: { nom: 'océan Austral', le: "l'océan Austral", centre: [-65, -150] },
};

// ---------- pays → continent (noms Natural Earth). Trois pays sont à cheval : voir continentDe().
const PAR_CONTINENT = {
  europe: 'Norway|Sweden|Finland|Denmark|Iceland|Ireland|United Kingdom|France|Spain|Portugal|Belgium|Netherlands|Luxembourg|Germany|Switzerland|Austria|Italy|Poland|Czechia|Slovakia|Hungary|Slovenia|Croatia|Bosnia and Herz.|Serbia|Montenegro|Kosovo|Macedonia|Albania|Greece|Bulgaria|Romania|Moldova|Ukraine|Belarus|Lithuania|Latvia|Estonia|Russia',
  asie: 'Kazakhstan|Uzbekistan|Indonesia|Timor-Leste|Israel|Lebanon|Palestine|Jordan|United Arab Emirates|Qatar|Kuwait|Iraq|Oman|Cambodia|Thailand|Laos|Myanmar|Vietnam|North Korea|South Korea|Mongolia|India|Bangladesh|Bhutan|Nepal|Pakistan|Afghanistan|Tajikistan|Kyrgyzstan|Turkmenistan|Iran|Syria|Armenia|Turkey|Sri Lanka|China|Taiwan|Azerbaijan|Georgia|Philippines|Malaysia|Brunei|Japan|Yemen|Saudi Arabia|N. Cyprus|Cyprus',
  afrique: "Tanzania|W. Sahara|Dem. Rep. Congo|Somalia|Kenya|Sudan|Chad|South Africa|Lesotho|Zimbabwe|Botswana|Namibia|Senegal|Mali|Mauritania|Benin|Niger|Nigeria|Cameroon|Togo|Ghana|Côte d'Ivoire|Guinea|Guinea-Bissau|Liberia|Sierra Leone|Burkina Faso|Central African Rep.|Congo|Gabon|Eq. Guinea|Zambia|Malawi|Mozambique|eSwatini|Angola|Burundi|Madagascar|Gambia|Tunisia|Algeria|Eritrea|Morocco|Egypt|Libya|Ethiopia|Djibouti|Somaliland|Uganda|Rwanda|S. Sudan",
  'amerique-nord': 'Canada|United States of America|Haiti|Dominican Rep.|Bahamas|Greenland|Mexico|Panama|Costa Rica|Nicaragua|Honduras|El Salvador|Guatemala|Belize|Puerto Rico|Jamaica|Cuba|Trinidad and Tobago',
  'amerique-sud': 'Argentina|Chile|Falkland Is.|Uruguay|Brazil|Bolivia|Peru|Colombia|Venezuela|Guyana|Suriname|Ecuador|Paraguay',
  oceanie: 'Fiji|Papua New Guinea|Vanuatu|New Caledonia|Solomon Is.|New Zealand|Australia',
  antarctique: 'Antarctica',
};
const CONTINENT_DU_PAYS = {};
for (const c in PAR_CONTINENT) for (const n of PAR_CONTINENT[c].split('|')) CONTINENT_DU_PAYS[n] = c;

/** Continent d'un point d'un pays. La Russie est coupée à l'Oural (60° Est), la Guyane française est en Amérique du Sud, Hawaï en Océanie. */
function continentDe(nom, lat, lon) {
  if (nom === 'Russia') return lon > 0 && lon < 60 ? 'europe' : 'asie';
  if (nom === 'France' && lon < -40) return 'amerique-sud';
  if (nom === 'United States of America' && lon < -150 && lat < 30) return 'oceanie';
  return CONTINENT_DU_PAYS[nom] || null; // (les îles Kerguelen ne sont rangées dans aucun continent)
}

// ---------- pays : anneaux [lon, lat] et boîtes englobantes
// Les anneaux qui traversent le méridien 180° (Russie, Fidji, Antarctique) sont « déroulés » : leurs longitudes continuent
// au-delà de ±180 au lieu de sauter d'un bord à l'autre de la carte (`deborde`).
const PAYS = feature(atlas, atlas.objects.countries).features.map((f) => {
  const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((bruts) => {
    let x0 = 999, x1 = -999, y0 = 90, y1 = -90, ref = null;
    const anneaux = bruts.map((a) => {
      let avant = ref === null ? a[0][0] : ref;
      const b = a.map(([x, y]) => {
        while (x - avant > 180) x -= 360;
        while (x - avant < -180) x += 360;
        avant = x;
        return [x, y];
      });
      if (ref === null) ref = b[0][0];
      // un anneau qui fait le tour du pôle (Antarctique) est refermé en passant par le pôle
      const fin = b[b.length - 1];
      if (Math.abs(fin[0] - b[0][0]) > 180) { const pole = fin[1] < 0 ? -90 : 90; b.push([fin[0], pole], [b[0][0], pole], [b[0][0], b[0][1]]); }
      return b;
    });
    for (const [x, y] of anneaux[0]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return { anneaux, boite: [x0, y0, x1, y1], deborde: x0 < -180 || x1 > 180 };
  });
  return { nom: f.properties.name, polys };
});

function dansAnneau(a, x, y) {
  let dedans = false;
  for (let i = 0, j = a.length - 1; i < a.length; j = i++) {
    const xi = a[i][0], yi = a[i][1], xj = a[j][0], yj = a[j][1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}
/** Nom (Natural Earth) du pays qui contient ce point, ou null si c'est de l'eau. */
export function paysSous(lat, lon) {
  for (const p of PAYS) {
    for (const { anneaux, boite, deborde } of p.polys) {
      for (const x of deborde ? [lon, lon + 360, lon - 360] : [lon]) {
        if (x < boite[0] || x > boite[2] || lat < boite[1] || lat > boite[3]) continue;
        if (!dansAnneau(anneaux[0], x, lat)) continue;
        let trou = false;
        for (let k = 1; k < anneaux.length; k++) if (dansAnneau(anneaux[k], x, lat)) trou = true;
        if (!trou) return p.nom;
      }
    }
  }
  return null;
}

// ---------- océans : limites conventionnelles simples (longitude de la frontière selon la latitude)
const interp = (t, lat) => {
  if (lat <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (lat <= t[i][0]) return t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (lat - t[i - 1][0])) / (t[i][0] - t[i - 1][0]);
  return t[t.length - 1][1];
};
// Pacifique | Atlantique : une ligne qui suit les Amériques (cap Horn, Andes, Panama, Amérique centrale, Rocheuses)
const LIGNE_AMERIQUES = [[-90, -67], [-56, -67], [-54, -70.5], [-40, -71.5], [-20, -68], [0, -76], [7, -76.5], [8.6, -77.3], [9.2, -82], [10, -84.5], [12, -85.5], [13, -86.5], [14, -89.5], [15, -90], [16, -91], [17, -97], [18.5, -99], [20, -101], [25, -104], [30, -105], [50, -110], [90, -110]];
// Indien | Pacifique : Tasmanie, Australie, Timor, Java, Sumatra, Malaisie
const LIGNE_INDONESIE = [[-90, 147], [-37, 147], [-36, 142], [-18, 142], [-17, 135], [-11, 132], [-9.2, 128], [-8.2, 114], [-7.5, 106.5], [-6, 105], [-3, 103], [0, 101.5], [3, 99], [6, 100], [10, 99], [13, 100], [90, 100]];
/**
 * Océan d'un point d'eau : 'atlantique' | 'pacifique' | 'indien' | 'arctique' | 'austral', ou null pour une mer
 * fermée d'Asie (mer Caspienne). Arctique : au nord de 66° N. Austral : au sud de 60° S (limite officielle).
 * La Méditerranée, la mer Noire et la Baltique sont rattachées à l'Atlantique.
 */
export function oceanDe(lat, lon) {
  if (lat >= 66) return 'arctique';
  if (lat <= -60) return 'austral';
  if (lon < interp(LIGNE_AMERIQUES, lat)) return 'pacifique';
  if (lat > 30.5) return lon < 42 ? 'atlantique' : lon < 105 ? null : 'pacifique';
  if (lon < (lat < -34 ? 20 : 25)) return 'atlantique';
  return lon < interp(LIGNE_INDONESIE, lat) ? 'indien' : 'pacifique';
}

/** Ce qu'il y a à un endroit : { pays, continent } sur terre, { ocean } sur l'eau. `zone` = clé du continent ou de l'océan. */
export function sous(lat, lon) {
  const pays = paysSous(lat, lon);
  const continent = pays ? continentDe(pays, lat, lon) : null;
  const ocean = pays ? null : oceanDe(lat, lon);
  return { lat, lon, pays, continent, ocean, zone: continent || ocean };
}
/** Les zones (continents, océans) à moins de `degres` du point : pour être indulgent avec les petits doigts. */
export function zonesAutour(lat, lon, degres) {
  const vues = new Set();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const la = Math.max(-89.5, Math.min(89.5, lat + Math.sin(a) * degres));
    let lo = lon + (Math.cos(a) * degres) / Math.max(0.2, Math.cos((la * Math.PI) / 180));
    lo = ((((lo + 180) % 360) + 360) % 360) - 180;
    const z = sous(la, lo).zone;
    if (z) vues.add(z);
  }
  return vues;
}

// ---------- dessin équirectangulaire
const VERTS = ['#7CC36A', '#8FD16A', '#6DB66B', '#A5D47A', '#9CCB6B', '#B8D98A', '#84C77C', '#C6DD8E'];
const couleurPays = (nom) => {
  if (nom === 'Antarctica') return '#F4F8FB';
  if (nom === 'Greenland') return '#E4EEF1';
  let h = 0;
  for (let i = 0; i < nom.length; i++) h = (h * 31 + nom.charCodeAt(i)) >>> 0;
  return VERTS[h % VERTS.length];
};
/** Ajoute au tracé courant les anneaux d'un polygone (trois fois, décalés de 360°, s'il déborde de la carte). */
function tracer(ctx, { anneaux, deborde }, L, H) {
  for (const d of deborde ? [0, -360, 360] : [0]) {
    for (const a of anneaux) {
      for (let i = 0; i < a.length; i++) {
        const x = ((a[i][0] + d + 180) / 360) * L, y = ((90 - a[i][1]) / 180) * H;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.closePath();
    }
  }
}
/** Contour sans les coutures : on saute les segments qui vont au pôle (fermeture de l'Antarctique). */
function contour(ctx, { anneaux, deborde }, L, H) {
  const bord = (p) => Math.abs(p[1]) > 89.9;
  ctx.beginPath();
  for (const d of deborde ? [0, -360, 360] : [0]) {
    for (const a of anneaux) {
      for (let i = 1; i < a.length; i++) {
        if (bord(a[i - 1]) || bord(a[i])) continue;
        ctx.moveTo(((a[i - 1][0] + d + 180) / 360) * L, ((90 - a[i - 1][1]) / 180) * H);
        ctx.lineTo(((a[i][0] + d + 180) / 360) * L, ((90 - a[i][1]) / 180) * H);
      }
    }
  }
  ctx.stroke();
}
export function dessinerTerre(L, H) {
  const c = document.createElement('canvas');
  c.width = L; c.height = H;
  const ctx = c.getContext('2d');
  const eau = ctx.createLinearGradient(0, 0, 0, H);
  eau.addColorStop(0, '#5B9BE0'); eau.addColorStop(0.5, '#2F74C9'); eau.addColorStop(1, '#5B9BE0');
  ctx.fillStyle = eau;
  ctx.fillRect(0, 0, L, H);
  // parallèles et méridiens discrets, tous les 30°
  ctx.strokeStyle = 'rgba(255,255,255,.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let lon = -180; lon <= 180; lon += 30) { const x = ((lon + 180) / 360) * L; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let lat = -60; lat <= 60; lat += 30) { const y = ((90 - lat) / 180) * H; ctx.moveTo(0, y); ctx.lineTo(L, y); }
  ctx.stroke();
  ctx.lineJoin = 'round';
  for (const p of PAYS) {
    ctx.fillStyle = couleurPays(p.nom);
    ctx.beginPath();
    for (const poly of p.polys) tracer(ctx, poly, L, H);
    ctx.fill('evenodd');
  }
  ctx.strokeStyle = 'rgba(35,50,74,.6)';
  ctx.lineWidth = 1.3;
  for (const p of PAYS) for (const poly of p.polys) contour(ctx, poly, L, H);
  return c;
}

/**
 * Crée le globe et l'ajoute à la scène.
 * @param api      l'api du moteur
 * @param options  { rayon = 3, position = [0, 0, 0], depart = [lat, lon] montré au début }
 */
export function creerMonde(api, { rayon = 3, position = [0, 0, 0], depart = [25, 10] } = {}) {
  const { THREE, scene, camera } = api;
  const RAD = Math.PI / 180;
  const PENTE_MAX = 1.25; // on peut pencher le globe jusqu'à ~72° pour voir les pôles
  const support = new THREE.Group(); // regarde toujours la caméra
  const bascule = new THREE.Group(); // penche (latitude)
  const terre = new THREE.Group(); // tourne (longitude)
  support.position.set(...position);
  support.add(bascule);
  bascule.add(terre);
  scene.add(support);

  const carte = new THREE.CanvasTexture(dessinerTerre(2048, 1024));
  carte.colorSpace = THREE.SRGBColorSpace;
  carte.anisotropy = 8;
  const boule = new THREE.Mesh(new THREE.SphereGeometry(rayon, 72, 48), new THREE.MeshLambertMaterial({ map: carte }));
  terre.add(boule);
  // halo bleu : la fine couche d'air autour de la Terre
  const halo = new THREE.Mesh(new THREE.SphereGeometry(rayon * 1.045, 48, 32), new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.22, side: THREE.BackSide, depthWrite: false }));
  support.add(halo);
  // calque transparent pour illuminer un pays, un continent ou un océan
  const LC = 2048, HC = 1024;
  const toile = document.createElement('canvas');
  toile.width = LC; toile.height = HC;
  const ctx = toile.getContext('2d');
  const calque = new THREE.CanvasTexture(toile);
  calque.colorSpace = THREE.SRGBColorSpace;
  calque.anisotropy = 8;
  const lueur = new THREE.Mesh(new THREE.SphereGeometry(rayon * 1.004, 72, 48), new THREE.MeshBasicMaterial({ map: calque, transparent: true, opacity: 0.85, depthWrite: false }));
  lueur.visible = false;
  terre.add(lueur);

  const orient = { lacet: 0, pente: 0 };
  const lacetPour = (lon) => -Math.PI / 2 - lon * RAD;
  const pentePour = (lat) => Math.max(-PENTE_MAX, Math.min(PENTE_MAX, lat * RAD));
  orient.lacet = lacetPour(depart[1]);
  orient.pente = pentePour(depart[0]);
  let anim = null; // rotation douce en cours
  let zoom = 1, animZoom = null, temps = 0;
  const epingles = [];
  let verrou = false, surToucher = null;

  /** Point de la surface (repère du globe qui tourne), à `r` mètres du centre. */
  const versVecteur = (lat, lon, r = rayon) => {
    const phi = (lon + 180) * RAD, la = lat * RAD;
    return new THREE.Vector3(-Math.cos(phi) * Math.cos(la) * r, Math.sin(la) * r, Math.sin(phi) * Math.cos(la) * r);
  };
  const versLatLon = (v) => {
    const lat = Math.asin(Math.max(-1, Math.min(1, v.y / v.length()))) / RAD;
    let lon = Math.atan2(v.z, -v.x) / RAD - 180;
    if (lon < -180) lon += 360;
    return [lat, lon];
  };
  const poser = () => {
    support.lookAt(camera.position);
    bascule.rotation.x = orient.pente;
    terre.rotation.y = orient.lacet;
    support.scale.setScalar(zoom);
    for (const e of epingles) e.scale.setScalar(1 / zoom);
    support.updateMatrixWorld(true);
  };
  /** Rayon du globe à l'écran, en pixels. */
  const rayonEcran = () => {
    const d = camera.position.distanceTo(support.position);
    return ((rayon * zoom) / d) * (innerHeight / 2 / Math.tan((camera.fov * RAD) / 2));
  };
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  // ----- doigt : glisser fait tourner, un toucher bref désigne un endroit
  const toileScene = document.querySelector('#scene');
  toileScene.style.touchAction = 'none';
  const rayonSouris = new THREE.Raycaster();
  let doigt = null;
  const actif = () => !api.etat.enPause && !api.etat.fini;
  toileScene.addEventListener('pointerdown', (e) => {
    if (doigt || !actif()) return;
    doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, bouge: false };
    try { toileScene.setPointerCapture(e.pointerId); } catch (_) { /* vieux navigateurs */ }
  });
  toileScene.addEventListener('pointermove', (e) => {
    if (!doigt || e.pointerId !== doigt.id) return;
    if (!doigt.bouge && Math.hypot(e.clientX - doigt.x0, e.clientY - doigt.y0) > 10) doigt.bouge = true;
    if (doigt.bouge && !verrou && actif()) {
      anim = null; // le doigt reprend la main sur une rotation en cours
      const r = rayonEcran();
      orient.lacet += (e.clientX - doigt.x) / r;
      orient.pente = Math.max(-PENTE_MAX, Math.min(PENTE_MAX, orient.pente + (e.clientY - doigt.y) / r));
    }
    doigt.x = e.clientX; doigt.y = e.clientY;
  });
  const lacher = (e, touche) => {
    if (!doigt || e.pointerId !== doigt.id) return;
    const bouge = doigt.bouge;
    doigt = null;
    if (!touche || bouge || !actif() || !surToucher) return;
    poser();
    rayonSouris.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
    const t = rayonSouris.intersectObject(boule, false)[0];
    if (!t) return;
    const [lat, lon] = versLatLon(terre.worldToLocal(t.point.clone()));
    surToucher(sous(lat, lon));
  };
  toileScene.addEventListener('pointerup', (e) => lacher(e, true));
  toileScene.addEventListener('pointercancel', (e) => lacher(e, false));

  const peindre = (poly, couleur) => {
    ctx.fillStyle = couleur;
    ctx.beginPath();
    tracer(ctx, poly, LC, HC);
    ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 2.2;
    contour(ctx, poly, LC, HC);
  };

  poser();
  const monde = {
    /** Le groupe three.js du globe (déjà dans la scène). */
    groupe: support,
    rayon,
    versVecteur, sous, zonesAutour,
    /** `true` : le doigt ne fait plus tourner le globe (pendant une explication). */
    set verrou(v) { verrou = !!v; },
    get verrou() { return verrou; },
    /** surToucher(({ lat, lon, pays, continent, ocean, zone }) => …) : un toucher bref sur le globe. */
    surToucher(fn) { surToucher = fn; },
    /** Tourne en douceur pour montrer (lat, lon) face à l'enfant. Promise résolue à la fin (ou tout de suite si le doigt reprend la main). */
    tournerVers(lat, lon, duree = 1.2, tours = 0) {
      let d = (lacetPour(lon) - orient.lacet) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      return new Promise((ok) => {
        anim?.ok();
        anim = { l0: orient.lacet, l1: orient.lacet + d + tours * Math.PI * 2, p0: orient.pente, p1: pentePour(lat), t: 0, duree, ok };
      });
    },
    /** Agrandit le globe (1 = taille normale) pour regarder un petit pays de près. */
    zoomer(k, duree = 1) { animZoom = { z0: zoom, z1: k, t: 0, duree }; },
    /**
     * Illumine { pays: 'France' } (nom Natural Earth, ou un tableau de noms), { continent: 'afrique' } ou { ocean: 'pacifique' }.
     */
    eclairer({ pays = null, continent = null, ocean = null }, couleur = '#F2B33D') {
      ctx.clearRect(0, 0, LC, HC);
      if (ocean) {
        // l'océan est peint case par case (1°), puis on enlève les terres
        const petit = document.createElement('canvas');
        petit.width = 360; petit.height = 180;
        const pc = petit.getContext('2d');
        pc.fillStyle = couleur;
        for (let j = 0; j < 180; j++) for (let i = 0; i < 360; i++) if (oceanDe(89.5 - j, i - 179.5) === ocean) pc.fillRect(i, j, 1, 1);
        ctx.globalAlpha = 0.8;
        ctx.drawImage(petit, 0, 0, LC, HC);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = '#000';
        ctx.beginPath();
        for (const p of PAYS) for (const poly of p.polys) tracer(ctx, poly, LC, HC);
        ctx.fill('evenodd');
        ctx.globalCompositeOperation = 'source-over';
      }
      const noms = pays ? [].concat(pays) : [];
      for (const p of PAYS) {
        if (noms.includes(p.nom)) for (const poly of p.polys) peindre(poly, couleur);
        if (!continent) continue;
        for (const poly of p.polys) {
          const { boite } = poly;
          if (p.nom === 'Russia') {
            // la Russie est sur deux continents : on ne peint que le bon côté de l'Oural
            ctx.save();
            ctx.beginPath();
            if (continent === 'europe') ctx.rect((180 / 360) * LC, 0, (60 / 360) * LC, HC);
            else if (continent === 'asie') { ctx.rect((240 / 360) * LC, 0, LC, HC); ctx.rect(0, 0, (180 / 360) * LC, HC); }
            ctx.clip();
            if (continent === 'europe' || continent === 'asie') peindre(poly, couleur);
            ctx.restore();
          } else if (continentDe(p.nom, (boite[1] + boite[3]) / 2, (boite[0] + boite[2]) / 2) === continent) peindre(poly, couleur);
        }
      }
      calque.needsUpdate = true;
      lueur.visible = true;
    },
    eteindre() { lueur.visible = false; },
    /** Plante une épingle 3D (dessinée en code) sur (lat, lon) : sa pointe est sur le lieu, sa tête penche vers le nord pour ne pas le cacher. */
    epingle(lat, lon, couleur = '#C0392B') {
      const g = new THREE.Group();
      const h = rayon * 0.13;
      const tige = new THREE.Mesh(new THREE.ConeGeometry(h * 0.13, h, 12), new THREE.MeshLambertMaterial({ color: '#23324A' }));
      tige.rotation.x = Math.PI; // la pointe vers le sol
      tige.position.y = h / 2;
      const tete = new THREE.Mesh(new THREE.SphereGeometry(h * 0.33, 18, 14), new THREE.MeshLambertMaterial({ color: couleur }));
      tete.position.y = h * 1.1;
      g.add(tige, tete);
      const n = versVecteur(lat, lon, 1);
      const est = new THREE.Vector3(0, 1, 0).cross(n).normalize();
      const nord = n.clone().cross(est);
      g.position.copy(n).multiplyScalar(rayon);
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.clone().multiplyScalar(0.77).addScaledVector(nord, 0.64).normalize());
      terre.add(g);
      epingles.push(g);
      // elle tombe du ciel et rebondit
      tete.position.y = h * 3; tige.scale.setScalar(0.01);
      api.tween(tete.position, { y: h * 1.1 }, 0.45, 'rebond');
      api.tween(tige.scale, { x: 1, y: 1, z: 1 }, 0.35, 'sortie');
      return g;
    },
    retirerEpingles() { for (const e of epingles.splice(0)) terre.remove(e); },
    /** Où se trouve (lat, lon) à l'écran : { x, y } en pixels, `face` de 1 (plein centre) à < 0 (derrière). */
    ecran(lat, lon) {
      poser();
      const p = terre.localToWorld(versVecteur(lat, lon));
      const n = p.clone().sub(support.position).normalize();
      const face = n.dot(camera.position.clone().sub(p).normalize());
      const e = p.clone().project(camera);
      return { x: Math.round(((e.x + 1) / 2) * innerWidth), y: Math.round(((1 - e.y) / 2) * innerHeight), face };
    },
    /** Position 3D (repère du monde) d'un point du globe : pour des étincelles. */
    position3D(lat, lon, r = rayon) { poser(); return terre.localToWorld(versVecteur(lat, lon, r)); },
    /** Le glissement (en pixels) qu'il faudrait faire pour amener (lat, lon) au centre : utile aux tests. */
    glissementVers(lat, lon) {
      let d = (lacetPour(lon) - orient.lacet) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      const r = rayonEcran();
      return { dx: Math.round(d * r), dy: Math.round((pentePour(lat) - orient.pente) * r) };
    },
    /** À appeler à chaque image. */
    maj(dt) {
      temps += dt;
      if (anim) {
        anim.t += dt / anim.duree;
        const k = ease(Math.min(1, anim.t));
        orient.lacet = anim.l0 + (anim.l1 - anim.l0) * k;
        orient.pente = anim.p0 + (anim.p1 - anim.p0) * k;
        if (anim.t >= 1) { const a = anim; anim = null; a.ok(); }
      }
      if (animZoom) {
        animZoom.t += dt / animZoom.duree;
        zoom = animZoom.z0 + (animZoom.z1 - animZoom.z0) * ease(Math.min(1, animZoom.t));
        if (animZoom.t >= 1) animZoom = null;
      }
      if (lueur.visible) lueur.material.opacity = 0.8 + 0.2 * Math.sin(temps * 5);
      poser();
    },
  };
  return monde;
}

/** Fond d'espace commun aux jeux de géographie : ciel sombre et étoiles (points), sans brouillard. */
export function ciel(api) {
  const { THREE, scene } = api;
  scene.background = new THREE.Color('#16223A');
  scene.fog = null;
  const n = 260, pos = new Float32Array(n * 3);
  let g = 12345;
  const alea = () => { g = (g * 1103515245 + 12345) & 0x7fffffff; return g / 0x7fffffff; };
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (alea() - 0.5) * 46;
    pos[i * 3 + 1] = (alea() - 0.5) * 60;
    pos[i * 3 + 2] = -14 - alea() * 10;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const etoiles = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFF8EC', size: 0.16, transparent: true, opacity: 0.85 }));
  scene.add(etoiles);
  return etoiles;
}

/** Petite estrade ronde (dessinée en code) sur laquelle Renardeau se tient ; renvoie le groupe. */
export function estrade(api, x, y, z, r = 0.8) {
  const { THREE, scene } = api;
  const g = new THREE.Group();
  const pied = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, r * 0.32, 28), new THREE.MeshLambertMaterial({ color: '#E8731A' }));
  pied.position.y = -r * 0.16;
  const dessus = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, r * 0.05, 28), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
  dessus.position.y = 0.01;
  g.add(pied, dessus);
  g.position.set(x, y, z);
  scene.add(g);
  return g;
}
