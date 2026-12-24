// Leçons animées de Renardeau en HyperFrames : node tool/lecon-video/hf/generer.mjs <num> [dossier de sortie]
//
// Entrée (dépôt Renardeau, braindcode1/App-flutter-renardo) :
//   build/lecon-video/<num>/timeline.json et bande-son.wav  ← node jeux-src/outils/lecon-video-preparer.mjs <num>
//   build/lecon-video/renardeau-lecon.js                   ← Renardeau 3D seekable (jeux-src/scene-lecon-hf.js)
//   build/lecon-video/<num>/images/*.png|webp, objets/*.glb ← banque d'images et objets 3D Lovable de la leçon
//   assets/3d/renardeau.glb, assets/3d/bouche.json, assets/fonts/ (modèle et polices officiels, jamais modifiés)
// Sortie : build/lecon-video/<num>/hf/ (index.html + assets/), à rendre avec npx hyperframes render.
// Toute l'animation 2D est une timeline GSAP (window.__timelines.main) ; Renardeau suit l'événement hf-seek.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const num = process.argv[2] || '34';
const renardo = join(dirname(new URL(import.meta.url).pathname), '..', '..', '..');
const ici = dirname(new URL(import.meta.url).pathname);
const projet = process.argv[3] || join(renardo, 'build/lecon-video', num, 'hf');
const build = join(renardo, 'build/lecon-video', num);
const L = JSON.parse(readFileSync(join(build, 'timeline.json'), 'utf8'));
const S = L.scenes;
const T = L.total;
const r3 = (x) => Math.round(x * 1000) / 1000;
const finScene = (i) => (i + 1 < S.length ? S[i + 1].debut - 0.45 : T);
const sans = (m) => m.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9']/g, '');
function quand(s, au) {
  if (au == null) return s.debut;
  if (typeof au === 'number') return s.debut + au;
  const [mot, rang = '1'] = au.split('@');
  // le mot exact d'abord (« para » n'est pas « parapluie »), sinon un mot qui commence pareil
  for (const pareil of [(t) => t === sans(mot), (t) => t.startsWith(sans(mot))]) {
    const trouve = s.mots.filter(([texte]) => pareil(sans(texte)))[Number(rang) - 1];
    if (trouve) return s.debut + trouve[1];
  }
  console.warn(`mot introuvable : ${au}`);
  return s.debut;
}
const echap = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// « jour:29 février » : une page de calendrier à la bonne date (l'emoji calendrier montre toujours le 17 juillet)
const dessin = (x) => { const j = /^jour:(\S+) (.+)$/.exec(x); return j ? `<span class="jour"><small>${echap(j[2])}</small><q${j[1].length > 2 ? ` style="font-size:${j[1].length > 3 ? 0.46 : 0.62}em"` : ''}>${echap(j[1])}</q></span>` : echap(x); };
const insecable = (x) => x.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1').replace(/(\p{L})-(?=\p{L})/gu, '$1\u2011');

// ---------- fichiers
for (const d of ['assets/3d', 'assets/fonts', 'assets/images', 'assets/objets', 'assets/vendor', 'assets/audio']) mkdirSync(join(projet, d), { recursive: true });
if (existsSync(join(renardo, 'assets/3d/renardeau.glb'))) copyFileSync(join(renardo, 'assets/3d/renardeau.glb'), join(projet, 'assets/3d/renardeau.glb')); // absent ici : le prof est posé par rendre-neuve.sh
copyFileSync(join(renardo, 'assets/3d/bouche.json'), join(projet, 'assets/3d/bouche.json'));
for (const f of ['Baloo2-700.ttf', 'Baloo2-800.ttf', 'Nunito-600.ttf']) copyFileSync(join(renardo, 'assets/fonts', f), join(projet, 'assets/fonts', f));
copyFileSync(join(build, '..', 'renardeau-lecon.js'), join(projet, 'assets/vendor/renardeau-lecon.js'));
copyFileSync(join(ici, 'gsap.min.js'), join(projet, 'assets/vendor/gsap.min.js'));
copyFileSync(join(build, 'bande-son.wav'), join(projet, 'assets/audio/bande-son.wav'));
const couverture = JSON.parse(readFileSync(join(renardo, 'assets/data/ia-enfants.json'), 'utf8')).activites.find((a) => String(a.num) === String(num))?.image || 'assets/images/ia/cours-34.webp';
const images = {};
function image(nom) {
  if (!nom) return null;
  if (images[nom]) return images[nom];
  let source = nom.startsWith('assets/') ? join(renardo, nom) : null;
  if (!source) for (const ext of ['.webp', '.png', '.jpg']) if (existsSync(join(build, 'images', nom + ext))) { source = join(build, 'images', nom + ext); break; }
  if (!source) { console.warn(`image absente : ${nom} (image de la leçon à la place)`); source = join(renardo, couverture); }
  const cible = `assets/images/${nom.replace(/^.*\//, '').replace(/\.[a-z]+$/, '')}${source.slice(source.lastIndexOf('.'))}`;
  copyFileSync(source, join(projet, cible));
  return (images[nom] = cible);
}
for (const o of new Set(S.map((s) => s.objet).filter(Boolean))) {
  const f = join(build, 'objets', `${o}.glb`);
  if (existsSync(f)) copyFileSync(f, join(projet, `assets/objets/${o}.glb`));
}

// ---------- HTML et timeline
const html = [], tl = [];
const tw = (s) => tl.push(s);
const ICONES = {
  vote: '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2" fill="#fff" stroke="currentColor" stroke-width="2"/><rect x="8" y="9" width="8" height="2" fill="currentColor"/><path d="M9 3h6v7H9z" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  fleche: '<svg viewBox="0 0 24 24"><path d="M4 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  maison: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9H3z" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  loi: '<svg viewBox="0 0 24 24"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z" fill="#fff" stroke="currentColor" stroke-width="2"/><path d="M9 8h7M9 12h7M9 16h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  lieu: '<svg viewBox="0 0 24 24"><path d="M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>',
  horloge: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff" stroke="currentColor" stroke-width="2.4"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
};
/** Entrée avec rebond à `a`, sortie douce à `b`. */
function entreeSortie(sel, de, vers, a, b, duree = 0.5, ease = 'back.out(1.7)') {
  tw(`tl.fromTo("${sel}", ${JSON.stringify(de)}, ${JSON.stringify({ ...vers, duration: duree, ease })}, ${r3(a)});`);
  if (b != null && b < T) tw(`tl.to("${sel}", ${JSON.stringify({ ...de, duration: 0.35, ease: 'power2.inOut' })}, ${r3(b)});`);
}
let uid = 0;
const id = (p) => `${p}${++uid}`;
const pos = (e) => `${e.x != null ? `left:${e.x * 100}%;` : ''}${e.y != null ? `top:${e.y * 100}%;` : ''}`;
// Les textes tiennent toujours dans la carte (686 px de large) : corps réduit selon la longueur, estimée à 0,5 em par signe.
const corps = (texte, max, largeur) => Math.round(Math.min(max, largeur / (0.5 * texte.length)));
function rangeePuces(e) {
  const signes = e.liste.reduce((t, [x]) => t + x.length, 0), n = e.liste.length;
  const f = Math.floor((656 - n * 40 - (n - 1) * 14) / (0.56 * signes));
  if (f >= 24) return { f: Math.min(32, f), y: Math.min(e.y, 0.8) };
  return { f: 25, y: e.y > 0.64 ? 0.68 : e.y }; // trop long pour une ligne : deux rangées, remontées si elles sont en bas
}
const posBadge = (e) => {
  const large = 0.5 * 27 * e.texte.length + (e.icone ? 78 : 40);
  return pos(e.x == null ? e : { ...e, x: Math.max(0.02, Math.min(e.x, (672 - large) / 686)) });
};

// décor
const couleursTaches = ['#FFD9A0', '#FFC6B4', '#BFE3D0', '#C9D9F7'];
let graine = 7;
const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
html.push('<div id="fond">');
for (let i = 0; i < 9; i++) {
  const taille = Math.round(120 + hasard() * 260), x = Math.round(hasard() * 1280), y = Math.round(hasard() * 720), v = 0.2 + hasard() * 0.5;
  html.push(`<i id="tache${i}" style="width:${taille}px;height:${taille}px;left:${x}px;top:${y}px;background:${couleursTaches[i % 4]}"></i>`);
  const periode = Math.PI / v;
  tw(`tl.fromTo("#tache${i}", {x:-60,y:-40}, {x:60,y:40,duration:${r3(periode)},ease:"sine.inOut",repeat:${Math.ceil(T / periode)},yoyo:true}, 0);`);
}
html.push('</div><div id="sol"></div><canvas id="scene3d" width="520" height="720"></canvas>');

// chapitres
S.forEach((s, i) => {
  html.push(`<div class="chapitre" id="chap${i}">${echap(s.chapitre)}</div>`);
  entreeSortie(`#chap${i}`, { opacity: 0, x: -40 }, { opacity: 1, x: 0 }, i === 0 ? 0.3 : s.debut - 0.45, i + 1 < S.length ? finScene(i) - 0.1 : null, 0.55);
});

const SCHEMA = (nom) => !!process.env.SCHEMA && nom.startsWith('lecon-'); // dessin avec du texte jusqu'au bord : montré entier
const ENTIERES = new Set(JSON.parse(readFileSync(new URL('../images-entieres.json', import.meta.url), 'utf8')).images);
// carte
html.push('<div id="carte">');
S.forEach((s, i) => {
  const debut = i === 0 ? 0 : s.debut - 0.45, fin = finScene(i), sens = i % 2 ? 1 : -1;
  html.push(`<section class="couche${s.image ? '' : ' vide'}" id="couche${i}">`);
  tw(`tl.set("#couche${i}", {visibility:"visible"}, ${r3(debut)});`);
  if (i + 1 < S.length) tw(`tl.set("#couche${i}", {visibility:"hidden"}, ${r3(fin)});`);
  const photos = [];
  if (s.image) photos.push({ url: image(s.image), de: debut, entiere: SCHEMA(s.image) || ENTIERES.has(s.image) });
  if (s.image2) photos.push({ url: image(s.image2.nom), de: quand(s, s.image2.au) - 0.3, entiere: SCHEMA(s.image2.nom) || ENTIERES.has(s.image2.nom) });
  for (const x of s.images || []) photos.push({ url: image(x.nom), de: quand(s, x.au) - 0.3, entiere: SCHEMA(x.nom) || ENTIERES.has(x.nom) });
  photos.forEach((p, j) => {
    const pid = `photo${i}-${j}`;
    if (p.entiere) { // image à compter : montrée entière, sur un fond flou de la même image
      html.push(`<div class="photo entiere${process.env.SCHEMA && p.url.includes('/lecon-') ? ' schema' : ''}" id="${pid}"><div class="flou" style="background-image:url('${p.url}')"></div><div class="nette" id="${pid}n" style="background-image:url('${p.url}')"></div></div>`);
      tw(`tl.fromTo("#${pid}n", {scale:0.985}, {scale:1,duration:${r3(fin - p.de)},ease:"none"}, ${r3(p.de)});`);
    } else {
      html.push(`<div class="photo" id="${pid}" style="background-image:url('${p.url}')"></div>`);
      tw(`tl.fromTo("#${pid}", {scale:1.05,xPercent:${-1.2 * sens},yPercent:0.8}, {scale:1.16,xPercent:${1.2 * sens},yPercent:-0.8,duration:${r3(fin - p.de)},ease:"none"}, ${r3(p.de)});`);
    }
    if (j > 0) tw(`tl.fromTo("#${pid}", {opacity:0}, {opacity:1,duration:0.6,ease:"power2.inOut"}, ${r3(p.de)});`);
  });
  for (const e of s.elements || []) element(e, s, i);
  html.push('</section>');
});
html.push('<div id="volet"><div class="bande b1"></div><div class="bande b2"></div><div class="bande b3"></div></div></div>');
tw('tl.set("#volet .bande", {x:-1400,xPercent:0,skewX:-14}, 0);');
S.forEach((s, i) => {
  if (!i) return;
  tw(`tl.fromTo("#volet .bande", {x:-1400,xPercent:0,skewX:-14}, {x:1400,xPercent:0,skewX:-14,duration:0.95,ease:"power3.inOut",stagger:0.11,immediateRender:false}, ${r3(s.debut - 1.0)});`);
});

function element(e, s, i) {
  const debut = quand(s, e.au), fin = e.fin ? quand(s, e.fin) : finScene(i) - 0.25;
  const n = id('el');
  if (e.type === 'titre') {
    html.push(`<div class="grand-titre" id="${n}" style="font-size:${Math.max(38, corps(e.texte, 46, 600))}px">${echap(e.texte)}</div>`);
    entreeSortie(`#${n}`, { opacity: 0, y: 60, scale: 0.7 }, { opacity: 1, y: 0, scale: 1 }, debut, fin, 0.7);
  } else if (['badge', 'lieu', 'duree'].includes(e.type)) {
    const icone = e.type === 'lieu' ? 'lieu' : e.type === 'duree' ? 'horloge' : e.icone;
    const c = e.couleur || (e.type === 'lieu' ? '#E0393E' : e.type === 'duree' ? '#23324A' : '#2B6CD4');
    // au-delà de six signes, une durée ne tient plus dans sa pastille ronde : elle devient une étiquette jaune
    const ronde = e.type === 'duree' && e.texte.length <= 6;
    html.push(`<div class="badge ${e.type}${e.type === 'duree' && !ronde ? ' longue' : ''}" id="${n}" style="${ronde ? pos({ ...e, y: Math.min(e.y, 0.73) }) : posBadge({ ...e, icone })}--c:${c}">${icone ? `<i>${ICONES[icone]}</i>` : ''}<span>${echap(e.texte)}</span></div>`);
    if (ronde) entreeSortie(`#${n}`, { opacity: 0, scale: 0, rotation: -40 }, { opacity: 1, scale: 1, rotation: 0 }, debut, fin);
    else entreeSortie(`#${n}`, { opacity: 0, y: 30, scale: 0.6 }, { opacity: 1, y: 0, scale: 1 }, debut, fin);
  } else if (e.type === 'compteur') {
    const fin2 = e.fin ? fin : Math.min(fin, debut + 3.2);
    html.push(`<div class="compteur" id="${n}" style="${pos(e)}"><b id="${n}v">0</b><span>${echap(e.legende)}</span></div>`);
    entreeSortie(`#${n}`, { opacity: 0, scale: 0.5, xPercent: -50, yPercent: -50 }, { opacity: 1, scale: 1, xPercent: -50, yPercent: -50 }, debut - 0.15, fin2, 0.55);
    tw(`(function(){var o={v:0},b=document.getElementById("${n}v");tl.fromTo(o,{v:0},{v:${e.valeur},duration:1.1,ease:"power3.out",onUpdate:function(){b.textContent=Math.round(o.v);}},${r3(debut)});})();`);
  } else if (e.type === 'puces') {
    const rang = rangeePuces(e);
    html.push(`<div class="puces" style="${pos({ ...e, y: rang.y })}font-size:${rang.f}px">`);
    e.liste.forEach(([texte, au]) => {
      const p = id('puce');
      html.push(`<div class="puce" id="${p}">${echap(texte)}</div>`);
      entreeSortie(`#${p}`, { opacity: 0, y: 40, scale: 0 }, { opacity: 1, y: 0, scale: 1 }, quand(s, au) - 0.1, fin, 0.45);
    });
    html.push('</div>');
  } else if (e.type === 'drapeau') {
    html.push(`<div class="drapeau" id="${n}"><i></i><i></i><i></i></div>`);
    entreeSortie(`#${n}`, { opacity: 0, scale: 0, rotation: 20 }, { opacity: 1, scale: 1, rotation: 0 }, debut, fin, 0.8);
    const nb = Math.ceil((fin - debut) / 0.37);
    tw(`tl.fromTo("#${n} i", {y:-5,skewY:-4}, {y:5,skewY:4,duration:0.37,ease:"sine.inOut",repeat:${nb},yoyo:true,stagger:0.14}, ${r3(debut)});`);
  } else if (e.type === 'echarpe') {
    html.push(`<div class="echarpe" id="${n}"><i></i><i></i><i></i></div>`);
    tw(`tl.fromTo("#${n}", {opacity:0,clipPath:"inset(0% 100% 0% 0%)"}, {opacity:0.92,clipPath:"inset(0% 0% 0% 0%)",duration:0.9,ease:"power3.out"}, ${r3(debut)});`);
    tw(`tl.to("#${n}", {opacity:0,duration:0.35}, ${r3(fin)});`);
  } else if (e.type === 'equation') {
    const f = Math.min(1, 370 / (0.5 * 31 * `${e.gauche}${e.droite}${e.resultat}`.length));
    html.push(`<div class="equation" style="${pos(e)}font-size:${(31 * f).toFixed(1)}px">`);
    [['pilule bleu', e.gauche], ['signe', '+'], ['pilule rouge', e.droite], ['signe', '='], ['pilule or', e.resultat]].forEach(([c, texte], j) => {
      const p = id('eq');
      html.push(`<div class="${c}" id="${p}">${echap(texte)}</div>`);
      entreeSortie(`#${p}`, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1 }, debut + j * 0.32, fin);
    });
    html.push('</div>');
  } else if (e.type === 'fait') { // grande carte dessinée : un emoji (ou une écriture) et quelques mots
    html.push(`<div class="fait" id="${n}">${e.image ? `<div class="tableau" style="background-image:url('${image(e.image)}')"></div>` : ''}<div class="${e.image ? 'rond petit' : 'rond'}"><em id="${n}e" class="${[...e.emoji].length > 3 && !e.emoji.startsWith('jour:') && /\p{L}/u.test(e.emoji) ? 'lettres' : ''}">${dessin(e.emoji)}</em></div><b style="font-size:${corps(e.texte, 54, 580)}px">${echap(e.texte)}</b></div>`);
    entreeSortie(`#${n}`, { opacity: 0, y: 50, scale: 0.7 }, { opacity: 1, y: 0, scale: 1 }, debut, fin, 0.6);
    tw(`tl.fromTo("#${n}e", {rotation:-5}, {rotation:5,duration:0.9,ease:"sine.inOut",repeat:${Math.max(1, Math.ceil((fin - debut) / 0.9))},yoyo:true}, ${r3(debut)});`);
  } else if (e.type === 'mot') { // carte de vocabulaire : l'image, le mot, comment il se dit, son sens ; « à toi » pendant la pause
    const large = [...e.texte].length;
    html.push(`<div class="mot" id="${n}"><i>${echap(e.emoji)}</i><b dir="auto" style="font-size:${Math.min(76, Math.round(560 / (0.56 * large)))}px">${echap(e.texte)}</b>${e.dit ? `<u>${echap(e.dit)}</u>` : ''}<span>${echap(e.sens)}</span><s id="${n}r">À toi, répète !</s></div>`);
    entreeSortie(`#${n}`, { opacity: 0, x: 90, scale: 0.8 }, { opacity: 1, x: 0, scale: 1 }, debut, fin, 0.45);
    entreeSortie(`#${n}r`, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1 }, quand(s, e.repete), fin, 0.35);
  } else if (e.type === 'quiz') { // vrai ou faux : la phrase, le temps qui passe, puis la bonne réponse qui s'allume
    const rep = quand(s, e.reponse);
    html.push(`<div class="quiz" id="${n}"><h4>Vrai ou faux ?</h4><p style="font-size:${Math.round(Math.min(46, 1180 / Math.sqrt(e.texte.length * 9.5)))}px">${echap(insecable(e.texte))}</p><div class="temps"><i id="${n}t"></i></div><div class="choix"><div class="oui" id="${n}v">✓ Vrai</div><div class="non" id="${n}f">✗ Faux</div></div></div>`);
    entreeSortie(`#${n}`, { opacity: 0, y: 40 }, { opacity: 1, y: 0 }, debut, null, 0.5, 'power3.out');
    tw(`tl.fromTo("#${n}t", {scaleX:1}, {scaleX:0,duration:${r3(rep - quand(s, e.pense))},ease:"none"}, ${r3(quand(s, e.pense))});`);
    tw(`tl.fromTo("#${n}${e.vrai ? 'v' : 'f'}", {scale:1}, {scale:1.22,duration:0.45,ease:"back.out(2.2)"}, ${r3(rep)});`);
    tw(`tl.fromTo("#${n}${e.vrai ? 'f' : 'v'}", {scale:1,opacity:1}, {scale:0.85,opacity:0.25,duration:0.35}, ${r3(rep)});`);
  } else if (e.type === 'recap') {
    html.push('<div class="recap">');
    e.cartes.forEach((c, j) => {
      const p = id('mini');
      html.push(`<div class="mini" id="${p}">${c.emoji ? `<div class="photo dessin">${dessin(c.emoji)}</div>` : `<div class="photo" style="background-image:url('${image(c.image)}')"></div>`}<b style="font-size:${corps(c.texte, 30, 280)}px">${echap(c.texte)}</b><span>${echap(c.detail)}</span></div>`);
      entreeSortie(`#${p}`, { opacity: 0, y: 70, rotation: j % 2 ? 8 : -8, scale: 0.6 }, { opacity: 1, y: 0, rotation: 0, scale: 1 }, quand(s, c.au) - 0.15, null, 0.6);
    });
    html.push('</div>');
  } else if (e.type === 'confettis') {
    html.push(`<div class="confettis" id="${n}">`);
    const couleurs = ['#E8731A', '#FFD23F', '#2F9E6E', '#2B6CD4', '#7A4FC9', '#E8486B'];
    for (let j = 0; j < 70; j++) {
      const x = 50 + (hasard() - 0.5) * 30, vx = (hasard() - 0.5) * 45, haut = 25 + hasard() * 35, r = Math.round(hasard() * 360), vr = Math.round((hasard() - 0.5) * 1800);
      html.push(`<i id="${n}c${j}" style="left:${x.toFixed(1)}%;top:75%;background:${couleurs[j % 6]}"></i>`);
      tw(`tl.fromTo("#${n}c${j}", {opacity:1,x:0,rotation:${r}}, {x:${Math.round(vx * 6.86)},rotation:${r + vr},duration:3.6,ease:"none"}, ${r3(debut)});`);
      tw(`tl.fromTo("#${n}c${j}", {y:0}, {y:${-Math.round(haut * 4.74)},duration:0.7,ease:"power2.out",immediateRender:false}, ${r3(debut)});`);
      tw(`tl.to("#${n}c${j}", {y:${Math.round(37 * 4.74)},opacity:0,duration:2.9,ease:"power2.in"}, ${r3(debut + 0.7)});`);
    }
    tw(`tl.set("#${n} i", {opacity:0}, 0);`);
    html.push('</div>');
  }
}

// sous-titres : une phrase à la fois, le mot dit s'allume
html.push('<div id="sous-titres">');
const phrases = [];
S.forEach((s) => {
  let p = [];
  s.mots.forEach(([texte, debut, fin], j) => {
    p.push({ texte: texte.replace(/\s*»/, '\u00a0»'), debut: s.debut + debut, fin: s.debut + fin });
    // phrase trop longue pour deux lignes : coupée à une virgule ou un deux-points, sinon avant de déborder
    const dit = p.reduce((t, m) => t + m.texte.length + 1, 0), reste = s.mots.slice(j + 1).findIndex(([m]) => /[.!?]\s*»?$/.test(m)) + 1;
    const coupe = reste > 2 && ((/[,;:]$/.test(texte) && dit > 38) || dit > 82);
    if (/[.!?]\s*»?$/.test(texte) || coupe || j === s.mots.length - 1) { phrases.push(p); p = []; }
  });
});
phrases.forEach((mots, i) => {
  const debut = mots[0].debut - 0.25;
  let fin = mots[mots.length - 1].fin + 0.45;
  if (phrases[i + 1]) fin = Math.min(fin, phrases[i + 1][0].debut - 0.42);
  html.push(`<div class="phrase" id="ph${i}">${mots.map((m, j) => `<span id="ph${i}m${j}">${echap(m.texte)}</span>`).join(' ')}</div>`);
  tw(`tl.fromTo("#ph${i}", {autoAlpha:0,y:16}, {autoAlpha:1,y:0,duration:0.3,ease:"power2.out"}, ${r3(debut)});`);
  tw(`tl.to("#ph${i}", {autoAlpha:0,duration:0.2}, ${r3(fin)});`);
  mots.forEach((m, j) => {
    const d = Math.max(0.12, m.fin - m.debut);
    tw(`tl.set("#ph${i}m${j}", {color:"#E8731A"}, ${r3(m.debut)});`);
    tw(`tl.fromTo("#ph${i}m${j}", {y:0}, {y:-3,duration:${r3(d / 2)},ease:"sine.out",yoyo:true,repeat:1}, ${r3(m.debut)});`);
    tw(`tl.set("#ph${i}m${j}", {color:"#23324A"}, ${r3(m.fin + 0.08)});`);
  });
});
html.push('</div>');

const page = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1280, height=720" />
    <title>Renardeau — leçon ${num} : ${echap(L.titre)}</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
${readFileSync(join(ici, 'style.css'), 'utf8').replace('--matiere: #2B6CD4', `--matiere: ${L.couleur}`)}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${T}" data-width="1280" data-height="720">
      ${html.join('\n      ')}
      <audio id="bande-son" src="assets/audio/bande-son.wav" data-start="0" data-duration="${T}" data-track-index="10" data-volume="1"></audio>
    </div>
    <script src="assets/lecon.js"></script>
    <script src="assets/vendor/renardeau-lecon.js"></script>
    <script>
      window.__timelines = window.__timelines || {};
      var tl = gsap.timeline({ paused: true });
      ${tl.join('\n      ')}
      tl.to({}, { duration: ${T} }, 0);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
const objetsPresents = (o) => (o && existsSync(join(projet, `assets/objets/${o}.glb`)) ? o : null);
const donnees = { total: T, scenes: S.map(({ debut, duree, mots, bouche, entree, presenter, gestes, objet }) => ({ debut, duree, mots, bouche, entree, presenter, gestes, objet: objetsPresents(objet) })) };
writeFileSync(join(projet, 'assets/lecon.js'), `window.LECON = ${JSON.stringify(donnees)};\n`);
writeFileSync(join(projet, 'index.html'), page);
copyFileSync(join(ici, 'hyperframes.json'), join(projet, 'hyperframes.json'));
writeFileSync(join(projet, 'package.json'), JSON.stringify({ name: `renardeau-lecon-${num}`, private: true, type: 'module' }, null, 2) + '\n');
writeFileSync(join(projet, 'meta.json'), JSON.stringify({ id: `renardeau-lecon-${num}`, name: `renardeau-lecon-${num}`, createdAt: new Date().toISOString() }) + '\n');
console.log(`${projet} : ${S.length} scènes, ${T} s, ${tl.length} animations`);
