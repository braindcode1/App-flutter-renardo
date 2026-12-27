// Jeu — Les écritures du monde (« Le monde et nous », leçon 641 « Les écritures du monde », CE1 et plus).
// 1) une montgolfière porte un mot : l'enfant reconnaît son écriture ; 2) il trie des étiquettes : toutes celles d'une même écriture.
// Les mots sont affichés avec les polices du téléphone. Si une écriture n'y est pas, elle est laissée de côté : jamais de carré vide.
import { niveau, nbChoix } from '../langues.js';
import { creerPanneau, boutons } from '../panneau.js';
import { avecVoix } from '../voix-jeu.js';

// indice : ce qui aide à la reconnaître ; mots : la même chose dite dans chaque écriture (voir SENS)
const SENS = ['soleil', 'eau', 'livre', 'lune', 'maison', 'ami', 'paix'];
const ECRITURES = {
  latine: { nom: 'Latine', la: 'l’écriture latine', langue: 'fr', couleur: '#E8731A', indice: 'ce sont nos lettres, de A à Z', savoir: 'Le français, l’italien ou le swahili s’écrivent avec ces lettres.', mots: SENS },
  arabe: { nom: 'Arabe', la: 'l’écriture arabe', langue: 'ar', couleur: '#2E8B57', indice: 'les lettres s’attachent, avec des points', savoir: 'Elle se lit de droite à gauche.', mots: ['شمس', 'ماء', 'كتاب', 'قمر', 'بيت', 'صديق', 'سلام'] },
  chinoise: { nom: 'Chinoise', la: 'l’écriture chinoise', langue: 'zh-CN', couleur: '#C0392B', indice: 'chaque caractère tient dans un petit carré', savoir: 'Beaucoup de caractères représentent une syllabe et une unité de sens.', mots: ['太阳', '水', '书', '月亮', '房子', '朋友', '和平'] },
  devanagari: { nom: 'Devanagari', la: 'la devanagari', langue: 'hi', couleur: '#7754BC', indice: 'une barre relie le haut des lettres', savoir: 'En Inde, elle sert à écrire le hindi et d’autres langues.', mots: ['सूर्य', 'पानी', 'किताब', 'चाँद', 'घर', 'दोस्त', 'शांति'] },
  grecque: { nom: 'Grecque', la: 'l’écriture grecque', langue: 'el', couleur: '#2864B7', indice: 'on y voit des lettres comme λ, φ ou π', savoir: 'Alpha, bêta : le mot « alphabet » vient d’elle.', mots: ['ήλιος', 'νερό', 'βιβλίο', 'φεγγάρι', 'σπίτι', 'φίλος', 'ειρήνη'] },
  cyrillique: { nom: 'Cyrillique', la: 'l’écriture cyrillique', langue: 'ru', couleur: '#0E7490', indice: 'on y voit des lettres comme д, и ou л', savoir: 'Elle sert à écrire le russe, l’ukrainien ou le bulgare.', mots: ['солнце', 'вода', 'книга', 'луна', 'дом', 'друг', 'мир'] },
  braille: { nom: 'Braille', la: 'le braille', langue: 'fr', couleur: '#A97400', indice: 'ce sont des points, pas des traits', savoir: 'Les points sont en relief : on les lit avec les doigts.', mots: ['⠎⠕⠇⠑⠊⠇', '⠑⠁⠥', '⠇⠊⠧⠗⠑', '⠇⠥⠝⠑', '⠍⠁⠊⠎⠕⠝', '⠁⠍⠊', '⠏⠁⠊⠭'] },
};
const cest = (e) => `C’est ${e.la} : ${e.indice}.`, compare = (e) => `${e.nom} : ${e.indice}. Compare avec ce mot !`, touche = (e) => `Touche les deux étiquettes : ${e.nom.toLowerCase()}. Indice : ${e.indice}.`;
/** Tout ce que dit le jeu, pour l'enregistrement (tool/voix/a_enregistrer.py). */
export const PHRASES = ['Il existe beaucoup de façons d’écrire. Chaque montgolfière porte un mot : reconnais son écriture !', 'Quelle est cette écriture ?', ...Object.values(ECRITURES).flatMap((e) => [cest(e), compare(e), touche(e), e.savoir])];
const POLICE = 'system-ui, "Noto Sans", "Noto Sans CJK SC", "Noto Naskh Arabic", "Noto Sans Devanagari", "Noto Sans Symbols2", sans-serif';

/** Vrai si le téléphone sait dessiner tous ces signes : on compare chacun au dessin d'un signe qui n'existe pas. */
function saitEcrire(textes, langue) {
  const c = document.createElement('canvas');
  c.width = c.height = 40;
  const g = c.getContext('2d', { willReadFrequently: true });
  c.lang = langue;
  const image = (s) => { g.clearRect(0, 0, 40, 40); g.font = `28px ${POLICE}`; g.textBaseline = 'middle'; g.fillText(s, 4, 20); return g.getImageData(0, 0, 40, 40).data.join(); };
  const vide = image(''), absent = image('\u{10FFFF}');
  return [...new Set(textes.join(''))].filter((s) => !/\p{M}/u.test(s)).every((s) => { const i = image(s); return i !== vide && i !== absent; });
}

// tenu couché, le panneau prend la droite de l'écran : la caméra se décale pour garder la scène entière à gauche
const decale = (x, distance) => x + 0.29 * distance * (Math.max(innerWidth, innerHeight) / Math.min(innerWidth, innerHeight));

const STYLE = `
@media (max-width: 599px), (max-height: 599px) { #question { font-size: 19px; padding: 9px 12px; } }
.mot { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.mot span { font: 700 46px/1.25 ${POLICE}; }
.mb .et { font: 700 27px/1.3 ${POLICE}; display: block; white-space: nowrap; }
@media (orientation: landscape) and (max-height: 599px) {
  #bandeau { left: 23%; top: 34%; }
  #consigne { left: 46%; top: 52px; font-size: 16px; }
  #question { left: 46%; top: 76px; font-size: 17px; line-height: 1.15; padding: 6px 10px; border-width: 3px; }
  #mus { height: auto; top: 158px; bottom: 14px; gap: 8px; }
  #mus .mot { font-size: 15px; line-height: 1.15; padding: 2px 10px; }
  .mot span { font-size: 30px; line-height: 1.2; }
}`;

export default {
  id: 'ecritures-du-monde',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const m = await creerPanneau(api, { sol: '#2864B7', haut: 44, cadre: { debout: [[0, 2.0, 8.4], [0, 0.35, 0]], couche: [[decale(0, 7.4), 2.0, 7.4], [decale(0, 7.4), 1.65, 0]] } });
    const { question } = avecVoix(api, m);
    document.head.append(Object.assign(document.createElement('style'), { textContent: STYLE }));
    renard.groupe.position.set(-1.15, 0.04, 0.5);
    renard.groupe.rotation.y = 0.35;
    renard.groupe.scale.setScalar(0.85);

    const cles = Object.keys(ECRITURES).filter((k) => saitEcrire(ECRITURES[k].mots, ECRITURES[k].langue));
    const mot = (k, n) => `<span lang="${ECRITURES[k].langue}" dir="auto">${ECRITURES[k].mots[n]}</span>`;

    // une montgolfière dessinée en code : ballon, nacelle, cordes ; les formes sont partagées
    const G = {
      ballon: new THREE.LatheGeometry([[0.16, 0], [0.27, 0.09], [0.4, 0.21], [0.55, 0.38], [0.63, 0.57], [0.65, 0.7], [0.61, 0.87], [0.5, 1.02], [0.34, 1.13], [0.17, 1.19], [0.005, 1.21]].map(([x, y]) => new THREE.Vector2(x, y)), 28),
      nacelle: new THREE.BoxGeometry(0.3, 0.22, 0.3), corde: new THREE.CylinderGeometry(0.012, 0.012, 0.3, 5), etiquette: new THREE.PlaneGeometry(1.04, 0.44),
    };
    const osier = new THREE.MeshLambertMaterial({ color: '#B98352' });
    const montgolfiere = (k, n) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(G.ballon, new THREE.MeshLambertMaterial({ color: ECRITURES[k].couleur, side: THREE.DoubleSide })));
      const nacelle = new THREE.Mesh(G.nacelle, osier);
      nacelle.position.y = -0.36;
      g.add(nacelle);
      const ruban=new THREE.Mesh(new THREE.BoxGeometry(0.32,0.034,0.32),new THREE.MeshLambertMaterial({color:'#E6BE79'}));
      ruban.position.y=-0.32;g.add(ruban);
      for (const x of [-0.12, 0.12]) for (const z of [-0.12, 0.12]) { const c = new THREE.Mesh(G.corde, osier); c.position.set(x, -0.12, z); g.add(c); }
      const c = document.createElement('canvas');
      c.width = 416; c.height = 176;
      c.lang = ECRITURES[k].langue;
      const x = c.getContext('2d');
      x.fillStyle = '#FFF8EC';
      x.beginPath(); x.roundRect ? x.roundRect(4, 4, 408, 168, 44) : x.rect(4, 4, 408, 168); x.fill();
      x.fillStyle = '#23324A'; x.textAlign = 'center'; x.textBaseline = 'middle';
      let t = 104;
      do { x.font = `700 ${t}px ${POLICE}`; t -= 4; } while (x.measureText(ECRITURES[k].mots[n]).width > 372 && t > 30);
      x.fillText(ECRITURES[k].mots[n], 208, 92);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const e = new THREE.Mesh(G.etiquette, new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      e.position.set(0, 0.68, 0.66);
      g.add(e);
      scene.add(g);
      return g;
    };
    const ciel = [];
    // la place de chaque montgolfière reconnue, en deux rangs au fond
    const place = (i) => (i < 4 ? [-1.65 + i * 1.1, 1.95, -1.6] : [-1.1 + (i - 4) * 1.1, 0.95, -2.2]);

    // Le mot reconnu se dit dans sa langue (assets/voix : « ar-mot-soleil »…) ; le braille et le latin se lisent en français.
    const CLIPS = { arabe: 'ar', chinoise: 'zh', devanagari: 'hi', grecque: 'el', cyrillique: 'ru' };
    const clip = (k, n) => (CLIPS[k] ? `${CLIPS[k]}-mot-${SENS[n]}` : '');
    m.zone.addEventListener('pointerdown', (e) => { const c = e.target.closest('[data-son]'); if (c) api.ecouter(c.dataset.son); });
    // CP : cinq écritures, deux choix ; CM1 et plus : quatre choix, sans autre exemple en CM2 et en 6e
    const niv = niveau(api);
    let temps = 0;
    return m.lancer(async () => {
      const tour = api.melanger(cles).slice(0, niv === 1 ? 5 : 9), RANGS = Math.min(3, cles.length - 1), TOTAL = tour.length + RANGS;
      hud.consigne('Les écritures du monde');
      question('Il existe beaucoup de façons d’écrire. Chaque montgolfière porte un mot : reconnais son écriture !');
      await m.bouton1('On s’envole !');

      for (const [i, k] of tour.entries()) {
        const n = i % SENS.length, e = ECRITURES[k];
        hud.consigne(`Montgolfière ${i + 1} / ${tour.length}`);
        question('Quelle est cette écriture ?');
        const b = montgolfiere(k, n);
        b.position.set(0.75, -0.6, 0.6);
        b.scale.setScalar(1.25);
        api.tween(b.position, { y: 0.75 }, 0.9, 'sortie');
        const autres = api.melanger(cles.filter((x) => x !== k)).slice(0, nbChoix(niv) - 1);
        m.panneau(`<div class="carte mot">${mot(k, n)}</div>${boutons(api.melanger([k, ...autres]).map((x) => [x, ECRITURES[x].nom, '#23324A']), { hauteur: niv >= 4 ? 52 : 64, colonnes: niv >= 4 ? 2 : undefined, taille: innerWidth < 380 ? 15 : 18 })}${niv >= 5 ? '' : boutons([['exemple','Voir un autre mot','#7754BC']],{hauteur:42,taille:16})}`);
        let bien=true;for(;;){const c=await m.clic(null,k);if(c===k)break;
          if(c==='exemple'){m.zone.querySelector('.mot').innerHTML=mot(k,n)+`<div style="font:700 19px/1.1 inherit">Autre mot : ${mot(k,(n+1)%SENS.length)}</div>`;m.bouton(c).disabled=true;continue;}
          bien=false;m.bouton(c).disabled=true;m.verdict(false,compare(ECRITURES[c]));
        }
        m.manche(bien, TOTAL);
        m.verdict(true, cest(e));
        const dit = clip(k, n);
        if (dit) api.apres(1.2, () => api.ecouter(dit));
        m.panneau(`<div class="carte mot"${dit ? ` data-son="${dit}" style="cursor:pointer"` : ''}>${mot(k, n)}<div>${dit ? '🔊 ' : ''}Ce mot veut dire « ${SENS[n]} ». ${e.savoir}</div></div>${boutons([['ok', 'Montgolfière, envole-toi !', '#2E8B57']], { hauteur: Math.min(84, innerHeight * 0.17), taille: 21 })}`);
        await m.clic(['ok']);
        const [x, y, z] = place(i);
        ciel.push({ b, y, i });
        api.tween(b.scale, { x: 0.72, y: 0.72, z: 0.72 }, 1, 'entreeSortie');
        api.tween(b.position, { x, y, z }, 1.1, 'entreeSortie').then(() => { ciel.find((v) => v.b === b).pose = true; });
      }

      // le tri : deux étiquettes de la même écriture à trouver parmi six
      const demandees = api.melanger(tour.filter((k) => k !== 'latine')).slice(0, RANGS);
      for (const [i, k] of demandees.entries()) {
        const e = ECRITURES[k];
        hud.consigne(`Le tri ${i + 1} / ${RANGS} — ${e.nom}`);
        question(touche(e));
        const autres = api.melanger(cles.filter((x) => x !== k));
        const nums = api.melanger(SENS.map((_, n) => n));
        const cartes = api.melanger([[k, nums[0]], [k, nums[1]], ...[0, 1, 2, 3].map((j) => [autres[j % autres.length], nums[2 + j]])]);
        m.panneau(boutons(cartes.map(([x, n]) => [`${x}-${n}`, `<span class="et" lang="${ECRITURES[x].langue}" dir="auto">${ECRITURES[x].mots[n]}</span>`, '#FFF8EC']), { colonnes: 2, hauteur: innerWidth > innerHeight ? Math.min(66, innerHeight * 0.14) : Math.min(84, innerHeight * 0.115) }));
        for (const b of m.zone.querySelectorAll('.mb')) { b.style.setProperty('--t', '#23324A'); b.classList.add('net'); }
        const reste = new Set([`${k}-${nums[0]}`, `${k}-${nums[1]}`]);
        let bien = true;
        while (reste.size) {
          const c = await m.clic(null, [...reste][0]), [x, n] = c.split('-');
          m.bouton(c).disabled = true;
          if (reste.delete(c)) {
            if (clip(k, +n)) api.ecouter(clip(k, +n));
            m.bouton(c).classList.add('juste');
            if (reste.size) { hud.bandeau('Oui !', '#2E8B57', 700); hud.question(`Oui, « ${SENS[n]} » ! Encore une étiquette : ${e.nom.toLowerCase()}.`); }
          } else {
            bien = false;
            m.bouton(c).classList.remove('net');
            m.verdict(false, `Ici, c’est ${ECRITURES[x].la} : ${ECRITURES[x].indice}.`, cest(ECRITURES[x]));
          }
        }
        m.manche(bien, TOTAL);
        m.verdict(true, `« ${SENS[nums[0]]} » et « ${SENS[nums[1]]} » : c’est ${e.la}. ${e.savoir}`, e.savoir);
        await api.attendre(0.9);
        await m.bouton1(i + 1 < RANGS ? 'Tri suivant' : 'J’ai fini !');
      }
      hud.consigne('');
      m.finir(m.etoiles(TOTAL), `${m.points()} réussites sur ${TOTAL} du premier coup.`, 'Lettres, caractères ou points : chaque écriture sert à garder des paroles.');
    }, (dt) => {
      temps += dt;
      for (const v of ciel) if (v.pose) v.b.position.y = v.y + Math.sin(temps * 0.9 + v.i) * 0.05;
    });
  },
};
