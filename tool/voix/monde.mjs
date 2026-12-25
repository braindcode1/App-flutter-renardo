// Les phrases du monde des éléments qui n'ont pas encore de voix, rangées par importance.
// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tool/voix/monde.mjs  → écrit tool/voix/monde-a-enregistrer.json et compte les signes.
// La scène demande la voix de la première ligne de chaque dialogue par son texte exact (assets/voix/index.json) : ne rien changer aux textes.
import fs from 'node:fs';
import { DEFIS_ELEMENTS } from '../../jeux-src/aventure-missions-variete.js';
import { POUVOIRS } from '../../jeux-src/aventure-pouvoirs.js';

const R = new URL('../../', import.meta.url),
  lire = (f) => fs.readFileSync(new URL(f, R), 'utf8'),
  propre = (s) =>
    s
      .replace(/<[^>]+>/g, '')
      .replaceAll('IA', 'I.A.')
      .replaceAll('\u00a0', ' ')
      .trim();
const deja = new Set(Object.values(JSON.parse(lire('assets/voix/index.json'))).map(propre)),
  missions = JSON.parse(lire('assets/data/missions.json')).missions;
const lots = { '1-dialogues': {}, '2-debut-des-missions': {}, '3-defis': {}, '4-questions-et-indices': {} },
  vus = new Set();
const mettre = (lot, id, texte) => {
  const t = propre(String(texte || '').split('\n')[0]);
  if (!t || deja.has(t) || vus.has(t)) return;
  vus.add(t);
  lots[lot][id] = t;
};

/** Où commence le deuxième argument d'un appel ; -1 s'il n'y en a pas. */
function suivant(s) {
  let fermant = '',
    niveau = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') i++;
    else if (fermant) {
      if (c === fermant) fermant = '';
    } else if (`'"\``.includes(c)) fermant = c;
    else if (c === '(') niveau++;
    else if (c === ')' && niveau-- === 0) return -1;
    else if (c === ',' && niveau === 0) return i + 1;
  }
  return -1;
}
/** Le texte entre guillemets au début de [s] ; vide si la phrase est calculée. */
function fixe(s) {
  const g = s[0];
  if (g !== "'" && g !== '"') return '';
  let i = 1;
  while (i < s.length && s[i] !== g) i += s[i] === '\\' ? 2 : 1;
  return s
    .slice(i + 1)
    .trimStart()
    .startsWith(',')
    ? s
        .slice(1, i)
        .replaceAll(String.raw`\'`, "'")
        .replaceAll(String.raw`\n`, '\n')
    : '';
}

// Un nom donné reste à sa phrase, même quand la liste change : une autre session peut être en train de l'enregistrer.
const anciens = new Map(Object.entries({ ...JSON.parse(lire('assets/voix/index.json')), ...JSON.parse(lire('tool/voix/monde-a-enregistrer.json'))['1-dialogues'] }).filter(([k]) => /^monde-\d+$/.test(k)).map(([k, t]) => [propre(t), k]));
let n = Math.max(0, ...[...anciens.values()].map((k) => Number(k.slice(6))));
const dialogue = (t) => {
  const p = propre(t.split('\n')[0]);
  if (p && !deja.has(p) && !anciens.has(p)) anciens.set(p, `monde-${++n}`);
  mettre('1-dialogues', anciens.get(p), t);
};
for (const f of fs
  .readdirSync(new URL('jeux-src/', R))
  .filter((x) => /^(aventure|grand)-[a-z-]+\.js$|^scene-aventure\.js$/.test(x))
  .sort()) {
  for (const appel of lire(`jeux-src/${f}`).split('dialogue(').slice(1)) {
    const debut = suivant(appel); // après le nom de celui qui parle
    const texte = debut < 0 ? '' : fixe(appel.slice(debut).trimStart());
    if (texte) dialogue(texte);
  }
}
for (const v of ["c'est vrai", "c'est faux"]) dialogue(`Presque ! La bonne réponse : ${v}. On apprend en se trompant.`);
for (const p of [...new Set(missions.map((m) => m.p).filter(Boolean))].sort((a, b) => a - b)) dialogue(`Tu gagnes ${p} pièces.`);
for (const p of Object.values(POUVOIRS)) dialogue(p.conseil);
for (const m of missions) {
  mettre('2-debut-des-missions', `mission-${m.id}`, m.m);
  if (m.q) mettre('4-questions-et-indices', `mission-${m.id}-q`, m.q[1]);
  mettre('4-questions-et-indices', `mission-${m.id}-i`, m.i);
}
for (const [e, l] of Object.entries(DEFIS_ELEMENTS))
  l.forEach((d, i) => {
    let k = 0;
    const dire = (t) => mettre('3-defis', `defi-${e}-${i + 1}-${++k}`, t);
    dire(d.question);
    for (const { objectif: o } of d.options) {
      for (const x of o.indices || []) dire(x.texte);
      if (o.conclusion) {
        dire(o.conclusion.question);
        dire(o.conclusion.explication);
      }
      for (const x of o.pieces || []) {
        dire(x.explication);
        dire(x.confirmation);
      }
    }
  });
dialogue('Quelle pièce faut-il poser maintenant ?');
fs.writeFileSync(new URL('tool/voix/monde-a-enregistrer.json', R), `${JSON.stringify(lots, null, 1)}\n`);
for (const [k, l] of Object.entries(lots)) console.log(k, Object.keys(l).length, 'phrases,', Object.values(l).join('').length, 'signes');
