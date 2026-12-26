// Habille les vrais écrans (build/store/brut, voir tool/captures-store.sh) pour la fiche Google Play : une phrase, Riko, l'appareil.
//   SEULES=route,cuisine node tool/fiche-store.cjs : seulement les vues dont le nom contient ces mots, sans toucher aux autres ni à la bannière.
//   node tool/fiche-store.cjs  →  play/captures/ (téléphone, 1080 × 1920) et play/tablette/ (1920 × 1080)
//   node tool/fiche-store.cjs livres  →  play/bibliotheque/captures et tablette : la bibliothèque de Riko (écrans bruts :
//   flutter test tool/bibliotheque_captures_test.dart --dart-define=STORE=oui --dart-define=LIVRES=… --update-goldens)
// Riko : ses images officielles (assets/renardeau), jamais redessinées.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const R = path.join(__dirname, '..'), brut = path.join(R, 'build/store/brut');
// 16 vues, 16 choses différentes : 8 sur téléphone, 8 sur tablette (Google en accepte 8 par type d'appareil).
// brut : le début du nom du fichier. « store- » : test/reseaux_test.dart ; « livre- » : tool/bibliotheque_captures_test.dart.
const TELEPHONE = [
  { nom: '01-bonjour', brut: 'tel-08-accueil', titre: 'Coucou, moi, c’est Riko !', sous: 'Bienvenue dans l’école où l’on apprend en jouant', pose: 'eleve-marche', fond: ['#2F9E6E', '#17694A'] },
  { nom: '02-profs', brut: 'tel-04-lecon', titre: 'Un prof rigolo pour chaque matière', sous: '765 leçons, du CP à la sixième', pose: 'tableau', sans: true, fond: ['#F0852E', '#C9540A'] },
  { nom: '03-jeux', brut: 'tel-06-jeu-zodiaque', titre: 'J’apprends, puis je joue !', sous: '220 jeux à débloquer', pose: 'applaudit', fond: ['#3E86D8', '#1D4F9C'] },
  { nom: '04-bibliotheque', brut: 'tel-livre-bibliotheque', titre: 'Plus de 1 500 livres à lire', sous: 'Contes, fables, BD, super-héros…', pose: 'lecture', fond: ['#E0A21B', '#A86A05'] },
  { nom: '05-aventure', brut: 'tel-01-aventure', titre: 'Six mondes à explorer', sous: 'Terre, Feu, Eau, Air, Éther et Amour', pose: 'cartable', fond: ['#7A57CC', '#472B8F'] },
  { nom: '06-cartes', brut: 'tel-05-cartes', titre: 'Une leçon réussie, une carte gagnée', sous: 'En bronze, en argent ou en or', pose: 'eleve-trophee', fond: ['#D43A74', '#8F1645'] },
  { nom: '07-chaque-jour', brut: 'store-tel-jour', titre: 'Chaque matin, une surprise !', sous: 'Un nouveau sujet s’ouvre à 7 h', pose: 'applaudit', fond: ['#5A3FB5', '#1B2A63'] },
  { nom: '08-parents', brut: 'tel-11-parents', titre: 'Parents, vous gardez la main', sous: 'Sans publicité, sans abonnement, sans compte', pose: 'famille', fond: ['#2B4A6F', '#182C47'] },
];
const TABLETTE = [
  { nom: '01-livre', brut: '10h-livre-liseuse', titre: 'Riko te lit l’histoire', sous: 'On tourne les pages, on écoute, on apprend', pose: 'lecture', fond: ['#E0A21B', '#A86A05'] },
  { nom: '02-lire', brut: '10h-livre-atelier', titre: 'J’apprends à lire', sous: 'Lettres, syllabes et mots à prononcer', pose: 'tableau', fond: ['#F0852E', '#C9540A'] },
  { nom: '03-histoires', brut: '10h-22-histoires', titre: 'Un dessin animé le dimanche', sous: 'Les histoires de Riko et de sa bande', pose: 'applaudit', fond: ['#5A3FB5', '#1B2A63'] },
  { nom: '04-recre', brut: '10h-13-recre', titre: 'C’est la récré !', sous: 'Cinq sports, seul ou à deux, avec ton avatar', pose: 'eleve-livre', fond: ['#1593A5', '#0A5866'] },
  { nom: '05-route', brut: '10h-20-auto-ecole', titre: 'La route, ça s’apprend', sous: 'Les panneaux, les règles et le permis de Riko', pose: 'eleve-marche', fond: ['#D43A74', '#8F1645'] },
  { nom: '06-fabriquer', brut: '10h-24-kits', titre: 'Des jeux à fabriquer', sous: 'On imprime, on découpe, on plie… et on joue !', pose: 'cartable', fond: ['#2F9E6E', '#17694A'] },
  { nom: '07-cuisine', brut: '10h-23-cuisine', titre: 'Tous en cuisine !', sous: 'Un menu par jour et ses recettes', pose: 'eleve-trophee', fond: ['#D8504A', '#8F2019'] },
  { nom: '08-monde', brut: '10h-12-activite', titre: 'Le monde entier à l’école', sous: 'Fêtes, familles et six langues à découvrir', pose: 'famille', fond: ['#3E86D8', '#1D4F9C'] },
];
const SEULES = process.env.SEULES?.split(','), choisies = (vues) => vues.filter((v) => !SEULES || SEULES.some((s) => v.nom.includes(s)));
const LIVRES = [
  { nom: '01-bibliotheque', ecran: 'livre-etageres', titre: 'Plus de 1 700 livres à lire', sous: 'Contes, BD, mangas, sciences, cuisine…', pose: 'lecture', fond: ['#2F9E6E', '#17694A'] },
  { nom: '02-liseuse', ecran: 'livre-fable', titre: 'Mon livre prend vie !', sous: 'Je tourne la page, et l’histoire commence', pose: 'eleve-livre', fond: ['#F0852E', '#C9540A'] },
  { nom: '03-lire', ecran: 'livre-jeu-juste', titre: 'Je joue, j’apprends à lire !', sous: 'Douze jeux, du premier son à la phrase', pose: 'dictee', fond: ['#3E86D8', '#1D4F9C'] },
  { nom: '04-chansons', ecran: 'livre-karaoke', titre: 'Et si on chantait ?', sous: 'Les paroles s’allument en rythme', pose: 'applaudit', sans: true, fond: ['#D43A74', '#8F1645'] },
  { nom: '05-pouvoirs', ecran: 'livre-palier-20', titre: 'Lire donne des super-pouvoirs', sous: '35 cartes, une tous les 50 livres', pose: 'eleve-trophee', sans: true, fond: ['#7A57CC', '#472B8F'] },
  { nom: '06-bravo', ecran: 'livre-fete-15-2400', titre: 'Chaque lecteur a son château', sous: 'Une fête quand la collection grandit', pose: 'eleve-marche', sans: true, fond: ['#E0A21B', '#A86A05'] },
  { nom: '07-poemes', ecran: 'livre-poeme-1', titre: 'Un poème par cœur ? Facile !', sous: 'Une phrase-astuce et cinq petites étapes', pose: 'tableau', fond: ['#1593A5', '#0A5866'] },
  { nom: '08-fiche', ecran: 'livre-fiche', titre: 'Un livre pour chaque âge', sous: 'Téléchargé une fois, il se lit sans Internet', pose: 'famille', fond: ['#2B4A6F', '#182C47'] },
];
const livres = process.argv.includes('livres'), sorties = livres ? 'play/bibliotheque' : 'play';
const fichier = (v, large) => path.join(brut, `${v.brut ?? `${large ? '10h' : 'tel'}-${v.ecran}`}.png`);
const lire = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const police = lire(path.join(R, 'assets/fonts/Baloo2-800.ttf'), 'font/ttf'), nunito = lire(path.join(R, 'assets/fonts/Nunito-800.ttf'), 'font/ttf');

const page = (v, large) => {
  const f = fichier(v, large);
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:B;src:url(${police})}@font-face{font-family:N;src:url(${nunito})}
*{box-sizing:border-box;margin:0}body{width:${large ? 1920 : 1080}px;height:${large ? 1080 : 1920}px;overflow:hidden;position:relative;background:linear-gradient(${large ? 115 : 170}deg,${v.fond[0]},${v.fond[1]});color:#fff;font-family:N}
h1{font:800 ${large ? 92 : 104}px/1 B;text-wrap:balance;letter-spacing:-1px}p{font-size:${large ? 38 : 42}px;line-height:1.25;margin-top:${large ? 22 : 18}px;text-wrap:balance}
.t{position:absolute;${large ? 'left:72px;top:84px;width:580px' : 'left:60px;right:60px;top:64px;text-align:center'}}
.a{position:absolute;background:#10151F;box-shadow:0 34px 80px rgba(0,0,0,.42);${large ? 'left:700px;top:112px;padding:20px;border-radius:44px;width:1370px' : 'left:170px;top:440px;padding:16px;border-radius:66px;width:740px'}}
.a img{display:block;width:100%;border-radius:${large ? 26 : 52}px}
.r{position:absolute;filter:drop-shadow(0 14px 18px rgba(0,0,0,.38));${large ? 'left:190px;bottom:-14px;height:560px' : 'left:14px;bottom:-14px;height:530px'}}
</style><div class="a"><img src="${lire(f, 'image/png')}"></div><div class="t"><h1>${v.titre}</h1><p>${v.sous}</p></div>${v.sans && !large ? '' : `<img class="r" src="${lire(path.join(R, `assets/renardeau/renardeau-${v.pose}.webp`), 'image/webp')}">`}`;
};

(async () => {
  const nav = await chromium.launch();
  for (const large of [false, true]) {
    const dossier = path.join(R, sorties, large ? 'tablette' : 'captures');
    if (!SEULES) fs.rmSync(dossier, { recursive: true, force: true }); fs.mkdirSync(dossier, { recursive: true });
    const p = await nav.newPage({ viewport: large ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 } });
    for (const v of choisies(livres ? LIVRES : large ? TABLETTE : TELEPHONE)) {
      if (!fs.existsSync(fichier(v, large))) { console.log('absent :', v.nom, large ? '(tablette)' : ''); continue; }
      await p.setContent(page(v, large)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
      const coupe = await p.evaluate(() => document.querySelector('.t').getBoundingClientRect().bottom);
      if (!large && coupe > 440) console.log('titre trop long :', v.nom, coupe);
      await p.screenshot({ path: path.join(dossier, `${v.nom}.png`) });
    }
    await p.close();
  }
  if (SEULES || livres) return nav.close();
  // la bannière (1024 × 500) : Riko, sa famille et des profs
  const b = await nav.newPage({ viewport: { width: 1024, height: 500 } });
  const image = (f) => lire(path.join(R, f), 'image/webp');
  await b.setContent(`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:B;src:url(${police})}@font-face{font-family:N;src:url(${nunito})}*{box-sizing:border-box;margin:0}
body{width:1024px;height:500px;overflow:hidden;position:relative;color:#fff;font-family:N;background:radial-gradient(circle at 76% 46%,#6CCB96 0 30%,#3FA876 30.2% 46%,#2F9E6E 46.2% 60%,#23835A 60.2%)}
h1{position:absolute;left:52px;top:44px;font:800 104px/.92 B;letter-spacing:-1px;text-shadow:0 5px 0 rgba(0,0,0,.16)}h1 b{color:#FFD23F}
p{position:absolute;left:54px;top:258px;font-size:33px;line-height:1.2}
.p{position:absolute;left:52px;top:362px;display:flex;gap:10px}.p img{width:84px;height:84px;border-radius:50%;border:4px solid #fff;object-fit:cover;object-position:top;background:#FFF8EC}
.r{position:absolute;right:26px;bottom:-8px;height:472px;filter:drop-shadow(0 12px 14px rgba(0,0,0,.3))}</style>
<h1>L’école<br><b>de Riko</b></h1><p>J’apprends, puis je joue !<br>Du CP à la sixième</p>
<div class="p">${['souris', 'ours', 'loup', 'tomate', 'brocoli'].map((n) => `<img src="${image(`assets/profs/${n}.webp`)}">`).join('')}</div>
<img class="r" src="${image('assets/renardeau/renardeau-famille.webp')}">`);
  await b.evaluate(() => document.fonts.ready); await b.waitForTimeout(150);
  await b.screenshot({ path: path.join(R, 'play/feature-graphic.png') });
  await nav.close();
})();
