// La présentation animée de la première ouverture (lib/ecrans/onboarding.dart), avec GSAP : l'école se montre en images
// autour de Riko, devant et derrière lui, pendant qu'il parle. Que des images officielles déjà dans l'application.
// GSAP (/gsap.min.js, licence standard gratuite) n'est chargé qu'à la première démo : les autres écrans n'en portent rien.
import { effectif } from './demo-images.js';

const BLANC = 'background-color:#fff;border:4px solid #fff;box-shadow:0 8px 22px #0004;';
let gsap, boite, enCours = '', ligne, demandee = 0;
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const L = () => innerWidth, H = () => innerHeight;

const charger = () => gsap ? Promise.resolve() : new Promise((oui, non) => {
  const s = document.createElement('script');
  s.src = '/gsap.min.js';
  s.onload = () => { gsap = window.gsap; oui(); };
  s.onerror = non;
  document.head.append(s);
});

/** Un élément centré sur (x, y), en part de la scène ; [z] : moins de 5 derrière Riko, plus devant. */
function pose(style, { x = 0.5, y = 0.5, z = 8, html = '' } = {}) {
  const e = document.createElement('div');
  e.style.cssText = `position:absolute;left:0;top:0;will-change:transform;${style}`;
  e.innerHTML = html;
  boite.append(e);
  gsap.set(e, { x: x * L(), y: y * H(), xPercent: -50, yPercent: -50, zIndex: z });
  return e;
}
const image = (src, l, h, options, plus = BLANC + 'border-radius:18px;') => pose(`width:${l}px;height:${h}px;background:center/cover no-repeat url(${src});${plus}`, options);
const petit = () => Math.min(L(), H() * 0.95);

const riko = (t, echelle) => t.to('#scene', { scale: echelle, duration: 0.7, ease: 'back.out(1.4)' }, 0);

/** Le doigt qui montre un geste. */
function doigt(x, y) {
  return pose('width:46px;height:46px;border-radius:50%;background:#23324a55;border:5px solid #fff;box-shadow:0 4px 14px #0006;', { x, y, z: 20 });
}

const scenes = {
  // le nom de l'école arrive lettre par lettre
  bonjour(t) {
    riko(t, 0.84);
    const taille = Math.min(50, L() / 8.4), couleurs = ['#E8731A', '#2F9E6E', '#2B6CD4', '#7A4FC9', '#C0392B'];
    const titre = pose(`white-space:nowrap;font:800 ${taille}px/1 Baloo2;`, { y: 0.08, html: [..."L'école de Riko"].map((c, i) => `<span style="display:inline-block;color:${couleurs[i % 5]};-webkit-text-stroke:7px #fff;paint-order:stroke fill;filter:drop-shadow(0 3px 3px #0003)">${c === ' ' ? '&nbsp;' : c}</span>`).join('') });
    const lettres = [...titre.children];
    t.from(lettres, { y: -120, rotation: () => gsap.utils.random(-70, 70), scale: 0, duration: 0.8, ease: 'back.out(2)', stagger: 0.06 }, 0.2);
    t.to(lettres, { y: -9, duration: 0.45, ease: 'sine.inOut', stagger: { each: 0.07, repeat: -1, yoyo: true } }, 2);
  },
  // les professeurs font la ronde autour de Riko, en perspective
  profs(t) {
    riko(t, 0.7);
    const h = petit() * 0.3, tous = effectif.profs.map((p) => image(`/profs/${p}.webp`, h * 0.5, h, {}, 'background-size:contain;'));
    const ronde = { tour: 0, rayon: 0 };
    const placer = () => tous.forEach((e, i) => {
      const a = (i / tous.length + ronde.tour) * Math.PI * 2, pres = Math.sin(a);
      gsap.set(e, { x: L() / 2 + Math.cos(a) * L() * 0.46 * ronde.rayon, y: H() * (0.5 + pres * 0.3 * ronde.rayon), scale: ronde.rayon * (0.72 + pres * 0.28), zIndex: pres > 0 ? 9 : 2, opacity: 0.85 + pres * 0.15 });
    });
    placer();
    t.to(ronde, { rayon: 1, duration: 1.3, ease: 'back.out(1.3)', onUpdate: placer }, 0.1);
    t.to(ronde, { tour: 1, duration: 34, ease: 'none', repeat: -1, onUpdate: placer }, 0.1);
  },
  // les affiches des jeux défilent, un doigt en ouvre une
  jeux(t) {
    riko(t, 0.62);
    const c = petit() * 0.34, affiches = effectif.jeux.map((j) => image(`/affiches/affiche-${j}.webp`, c, c, { y: 0.24, z: 3 }));
    const file = { pas: -2 };
    const placer = () => affiches.forEach((e, i) => {
      const n = affiches.length, d = ((((i - file.pas) % n) + n + n / 2) % n) - n / 2;
      gsap.set(e, { x: L() / 2 + d * c * 0.78, rotationY: gsap.utils.clamp(-55, 55, d * -34), scale: Math.max(0.5, 1.08 - Math.abs(d) * 0.2), zIndex: 4 - Math.min(3, Math.round(Math.abs(d))), opacity: Math.abs(d) > 2.4 ? 0 : 1, transformPerspective: 700 });
    });
    placer();
    t.from(affiches, { yPercent: -260, duration: 0.8, ease: 'back.out(1.5)', stagger: 0.06 }, 0.1);
    const suite = gsap.timeline({ repeat: -1 });
    for (let i = 0; i < affiches.length; i++) suite.to(file, { pas: `+=1`, duration: 0.7, ease: 'power2.inOut', onUpdate: placer }, '+=0.75');
    t.add(suite, 0.9);
    const d = doigt(0.72, 0.32);
    t.from(d, { opacity: 0, duration: 0.3 }, 1.1);
    t.to(d, { x: 0.32 * L(), duration: 0.7, ease: 'power2.inOut', repeat: -1, repeatDelay: 0.75 }, 1.65);
  },
  // la carte de l'aventure, et les six éléments qui s'allument
  mondes(t) {
    riko(t, 0.6);
    const c = petit() * 0.92, carte = image('/aventure/carte.webp', c, c, { y: 0.46, z: 1 }, BLANC + 'border-radius:50%;background-size:120%;background-position:50% 20%;');
    t.from(carte, { scale: 0, rotation: -40, duration: 1, ease: 'back.out(1.4)' }, 0);
    t.to(carte, { backgroundPosition: '50% 48%', duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 1);
    const r = petit() * 0.2, elements = effectif.elements.map((e, i) => {
      const a = (-160 + i * 28) * Math.PI / 180;
      return image(`/carnets/element-${e}.webp`, r, r, { x: 0.5 + Math.cos(a) * 0.4 * Math.min(1, c / L() * 1.05), y: 0.47 + Math.sin(a) * 0.36, z: 8 }, BLANC + 'border-radius:50%;background-size:235%;background-position:50% 46.5%;');
    });
    t.from(elements, { scale: 0, duration: 0.7, ease: 'elastic.out(1,.6)', stagger: 0.28 }, 0.7);
    t.to(elements, { y: '-=8', duration: 0.9, ease: 'sine.inOut', stagger: { each: 0.18, repeat: -1, yoyo: true } }, 3.2);
  },
  // les cartes sortent, se retournent et s'ouvrent en éventail
  cartes(t) {
    riko(t, 0.66);
    const l = petit() * 0.27, h = l * 1.36;
    const cartes = effectif.cartes.map((n, i) => {
      const face = `position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 8px 20px #0005;`;
      const e = pose(`width:${l}px;height:${h}px;transform-style:preserve-3d;`, { x: 0.5, y: 0.72, z: 4, html:
        `<div style="${face}background:linear-gradient(135deg,#E8731A,#F2B33D);border:5px solid #fff;display:flex;align-items:center;justify-content:center;font-size:${l * 0.5}px;color:#fff">★</div>`
        + `<div style="${face}background:center 28%/cover url(/cartes/${n}.webp) #fff;border:5px solid #F2B33D;transform:rotateY(180deg)"></div>` });
      gsap.set(e, { transformPerspective: 900 });
      const d = i - (effectif.cartes.length - 1) / 2;
      t.fromTo(e, { scale: 0 }, { scale: 1, x: L() * (0.5 + d * 0.165), y: H() * (0.2 + d * d * 0.022), rotation: d * 11, duration: 0.8, ease: 'back.out(1.5)' }, 0.3 + i * 0.14);
      t.to(e, { rotationY: 180, duration: 0.7, ease: 'power2.inOut' }, 1.3 + i * 0.2);
      return e;
    });
    t.to(cartes, { y: '-=12', duration: 0.8, ease: 'sine.inOut', stagger: { each: 0.14, repeat: -1, yoyo: true } }, 3.4);
  },
  // à la cantine : les plats arrivent en arc, et les aliments sautent autour de Riko
  cantine(t) {
    riko(t, 0.62);
    const c = petit() * 0.31, plats = effectif.plats.map((p, i, tous) => {
      const d = i - (tous.length - 1) / 2;
      return image(`/cantine/r/${p}.webp`, c, c, { x: 0.5 + d * 0.2, y: 0.17 + d * d * 0.035, z: 4 - Math.round(Math.abs(d)) }, 'border-radius:50%;border:7px solid #fff;box-shadow:0 10px 22px #0005;');
    });
    t.from(plats, { y: -c, rotation: -200, scale: 0.3, duration: 0.9, ease: 'back.out(1.3)', stagger: 0.14 }, 0.1);
    t.to(plats, { rotation: '+=8', y: '-=7', duration: 1.3, ease: 'sine.inOut', stagger: { each: 0.2, repeat: -1, yoyo: true } }, 1.8);
    const h = petit() * 0.25, x = [0.09, 0.26, 0.42, 0.58, 0.74, 0.91], amis = effectif.aliments.map((a, i) => image(`/cantine/a/${a}.webp`, h, h, { x: x[i], y: i === 0 || i === 5 ? 0.68 : 0.89, z: 9 }, 'background-size:contain;filter:drop-shadow(0 6px 5px #0004);'));
    amis.forEach((e, i) => {
      t.from(e, { y: H() * 1.25, duration: 0.55, ease: 'power2.out' }, 1 + i * 0.22).fromTo(e, { scaleY: 0.72, scaleX: 1.2 }, { scaleY: 1, scaleX: 1, transformOrigin: '50% 100%', duration: 0.6, ease: 'elastic.out(1.2,.4)' }, 1.5 + i * 0.22);
      t.to(e, { y: '-=16', duration: 0.38, ease: 'power1.out', yoyo: true, repeat: -1, repeatDelay: 0.25 }, 3.2 + i * 0.13);
    });
  },
  // la bibliothèque : les livres volent hors de l'étagère et se posent autour de lui
  livres(t) {
    riko(t, 0.62);
    const l = petit() * 0.27, places = [[0.2, 0.15, -8], [0.5, 0.11, 2], [0.8, 0.15, 8], [0.13, 0.55, -6], [0.87, 0.55, 6], [0.8, 0.88, 5]];
    const livres = effectif.biblio.map((n, i) => {
      const e = image(`/bibliotheque/${n}.webp`, l, l * 1.333, { x: places[i][0], y: places[i][1], z: i < 5 ? 4 : 9 }, 'border-radius:4px 12px 12px 4px;box-shadow:0 10px 24px #0005,inset 7px 0 0 #0002;');
      gsap.set(e, { rotation: places[i][2], transformPerspective: 800, transformOrigin: '0% 50%' });
      return e;
    });
    t.from(livres, { y: H() * 0.6, x: (i) => (i % 2 ? 90 : -90), scale: 0.2, rotationY: -170, opacity: 0, duration: 1, ease: 'back.out(1.3)', stagger: 0.24 }, 0.2);
    t.to(livres, { rotationY: -22, y: '-=8', duration: 1.3, ease: 'sine.inOut', stagger: { each: 0.22, repeat: -1, yoyo: true } }, 2.6);
  },
  // les livres à imprimer s'ouvrent comme des pages
  carnets(t) {
    riko(t, 0.64);
    const l = petit() * 0.3, livres = effectif.livres.map((n, i, tous) => {
      const d = i - (tous.length - 1) / 2;
      const e = image(`/carnets/${n}.webp`, l, l * 1.414, { x: 0.5 + d * 0.27, y: 0.25 + Math.abs(d) * 0.03, z: 4 - Math.round(Math.abs(d)) }, 'border-radius:4px 12px 12px 4px;box-shadow:0 10px 24px #0005,inset 7px 0 0 #0002;');
      gsap.set(e, { rotation: d * 6, transformPerspective: 800, transformOrigin: '0% 50%' });
      return e;
    });
    t.from(livres, { rotationY: -115, opacity: 0, duration: 1, ease: 'back.out(1.2)', stagger: 0.35 }, 0.2);
    t.to(livres, { rotationY: -14, duration: 1.4, ease: 'sine.inOut', stagger: { each: 0.3, repeat: -1, yoyo: true } }, 2.4);
  },
  // ce que l'application promet aux parents
  // les six classes en escalier, et le superkart tout en haut
  montee(t) {
    riko(t, 0.6);
    const l = petit() * 0.15, marches = ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e'].map((n, i) => pose(`width:${l}px;height:${l}px;border-radius:26%;display:grid;place-content:center;color:#fff;background:${['#E8731A', '#2E8B57', '#2864B7', '#C0392B', '#1F5B45', '#7754BC'][i]};border:4px solid #fff;font:800 ${l * 0.38}px/1 Baloo2;box-shadow:0 8px 18px #0004;`, { x: 0.1 + i * 0.14, y: 0.42 - i * 0.055, z: 4, html: n }));
    t.from(marches, { y: '+=260', scale: 0, duration: 0.7, ease: 'back.out(1.8)', stagger: 0.32 }, 0.2);
    t.to(marches, { y: '-=10', duration: 0.5, ease: 'sine.inOut', stagger: { each: 0.12, repeat: -1, yoyo: true } }, 2.6);
    const h = petit() * 0.34, kart = image(`/fetes/${effectif.fetes[0]}.webp`, h * 0.75, h, { x: 0.84, y: 0.74, z: 9 }, BLANC + 'border-radius:18px;');
    t.from(kart, { x: L() * 1.4, rotation: 40, duration: 0.9, ease: 'back.out(1.3)' }, 2.6);
    t.to(kart, { rotation: 5, duration: 1.1, ease: 'sine.inOut', repeat: -1, yoyo: true }, 3.6);
  },
  // l'école se déguise : les images des fêtes tournent autour de lui
  fetes(t) {
    riko(t, 0.62);
    const l = petit() * 0.44, places = [[0.27, 0.15], [0.74, 0.21], [0.26, 0.86], [0.75, 0.82]];
    const vues = effectif.fetes.slice(1).map((n, i) => image(`/fetes/${n}.webp`, l, l * 0.667, { x: places[i][0], y: places[i][1], z: i < 2 ? 4 : 9 }));
    t.from(vues, { scale: 0, rotation: () => gsap.utils.random(-50, 50), duration: 0.8, ease: 'back.out(1.7)', stagger: 0.7 }, 0.2);
    t.to(vues, { rotation: (i) => (i % 2 ? 4 : -4), duration: 1.3, ease: 'sine.inOut', stagger: { each: 0.2, repeat: -1, yoyo: true } }, 3.4);
  },
  parents(t) {
    riko(t, 0.62);
    const trait = 'fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
    const dessins = {
      pub: `<path d="M4 10v4h3l6 4V6l-6 4z"/><path d="M4 20 20 4"/>`,
      abo: `<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M4 21 20 3"/>`,
      compte: `<circle cx="12" cy="8" r="4"/><path d="M4 20c1-5 15-5 16 0"/><path d="M4 21 20 3"/>`,
      temps: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>`,
    };
    const f = Math.min(21, L() / 19);
    const lignes = [['pub', 'Sans publicité', '#C0392B', 0.26, 0.09, 1.6], ['abo', 'Sans abonnement', '#7A4FC9', 0.66, 0.2, 2.9], ['compte', 'Sans compte', '#2B6CD4', 0.26, 0.31, 4.1], ['temps', "Le temps d'écran, c'est vous", '#2F9E6E', 0.5, 0.92, 5.4]];
    lignes.forEach(([d, texte, couleur, x, y, quand]) => {
      const e = pose(`display:flex;align-items:center;gap:8px;white-space:nowrap;background:${couleur};color:#fff;border:4px solid #fff;border-radius:40px;padding:7px 14px 7px 9px;font:800 ${f}px/1 Baloo2;box-shadow:0 8px 20px #0004;`, { x, y, z: 9, html: `<svg width="${f * 1.7}" height="${f * 1.7}" viewBox="0 0 24 24" ${trait}>${dessins[d]}</svg><span>${texte}</span>` });
      t.from(e, { scale: 0, rotation: -12, duration: 0.6, ease: 'back.out(2.2)' }, quand - 1.2);
    });
  },
};

// l'écran tourne : la démo se replace
let tic;
addEventListener('resize', () => { clearTimeout(tic); if (enCours) tic = setTimeout(() => { const n = enCours; enCours = ''; void demo(n); }, 250); });

/** Montre la démo [nom] ; null : range tout et rend sa taille à Riko. */
export async function demo(nom) {
  if (nom === enCours) return;
  enCours = nom || '';
  const moi = ++demandee;
  if (!nom && !gsap) return;
  try { await charger(); await document.fonts.load('800 20px Baloo2'); } catch (_) { if (!gsap) return; }
  if (moi !== demandee) return; // une autre page est déjà demandée
  ligne?.kill();
  boite?.remove();
  boite = document.createElement('div');
  boite.id = 'demo';
  boite.style.cssText = 'display:contents;pointer-events:none;';
  document.body.append(boite);
  // les images se glissent devant (6 et plus) ou derrière (4 et moins) la scène 3D
  const bords = 'linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)'; // l'ombre s'efface au lieu d'être coupée
  gsap.set('#scene', { zIndex: 5, transformOrigin: '50% 100%', webkitMaskImage: bords, maskImage: bords });
  ligne = gsap.context(() => {
    const t = gsap.timeline();
    if (scenes[nom]) scenes[nom](t);
    else t.to('#scene', { scale: 1, duration: 0.4 });
    if (calme()) t.time(8).pause();
  });
}
