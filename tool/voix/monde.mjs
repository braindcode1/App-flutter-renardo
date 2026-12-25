// Les phrases du monde des éléments qui n'ont pas encore de voix, rangées par importance.
// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tool/voix/monde.mjs  → écrit tool/voix/monde-a-enregistrer.json et compte les signes.
// La scène demande la voix de la première ligne de chaque dialogue par son texte exact (assets/voix/index.json) : ne rien changer aux textes.
import fs from 'node:fs';
import { DEFIS_ELEMENTS } from '../../jeux-src/aventure-missions-variete.js';
import { POUVOIRS } from '../../jeux-src/aventure-pouvoirs.js';

const R = new URL('../../', import.meta.url), lire = (f) => fs.readFileSync(new URL(f, R), 'utf8'), propre = (s) => s.replace(/<[^>]+>/g, '').replaceAll('IA', 'I.A.').replaceAll('\u00a0', ' ').trim();
const deja = new Set(Object.values(JSON.parse(lire('assets/voix/index.json'))).map(propre)), missions = JSON.parse(lire('assets/data/missions.json')).missions;
const lots = { '1-dialogues': {}, '2-debut-des-missions': {}, '3-defis': {}, '4-questions-et-indices': {} }, vus = new Set();
const mettre = (lot, id, texte) => { const t = propre(String(texte || '').split('\n')[0]); if (!t || deja.has(t) || vus.has(t)) return; vus.add(t); lots[lot][id] = t; };

let n = 0; const dialogue = (t) => mettre('1-dialogues', `monde-${++n}`, t);
for (const f of fs.readdirSync(new URL('jeux-src/', R)).filter((x) => /^(aventure|grand)-[a-z-]+\.js$|^scene-aventure\.js$/.test(x)).sort()) {
  for (const [, s] of lire(`jeux-src/${f}`).matchAll(/dialogue\((?:'(?:[^'\\]|\\.)*'|"[^"]*"|`[^`]*`|[\w.$() +?:]+), ('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g)) dialogue(s.slice(1, -1).replaceAll("\\'", "'").replaceAll('\\n', '\n'));
}
for (const v of ["c'est vrai", "c'est faux"]) dialogue(`Presque ! La bonne réponse : ${v}. On apprend en se trompant.`);
for (const p of [...new Set(missions.map((m) => m.p).filter(Boolean))].sort((a, b) => a - b)) dialogue(`Tu gagnes ${p} pièces.`);
for (const p of Object.values(POUVOIRS)) dialogue(p.conseil);
for (const m of missions) { mettre('2-debut-des-missions', `mission-${m.id}`, m.m); if (m.q) mettre('4-questions-et-indices', `mission-${m.id}-q`, m.q[1]); mettre('4-questions-et-indices', `mission-${m.id}-i`, m.i); }
for (const [e, l] of Object.entries(DEFIS_ELEMENTS)) l.forEach((d, i) => { let k = 0; const dire = (t) => mettre('3-defis', `defi-${e}-${i + 1}-${++k}`, t); dire(d.question); for (const { objectif: o } of d.options) { for (const x of o.indices || []) dire(x.texte); if (o.conclusion) { dire(o.conclusion.question); dire(o.conclusion.explication); } for (const x of o.pieces || []) { dire(x.explication); dire(x.confirmation); } } });
dialogue('Quelle pièce faut-il poser maintenant ?');
fs.writeFileSync(new URL('tool/voix/monde-a-enregistrer.json', R), `${JSON.stringify(lots, null, 1)}\n`);
for (const [k, l] of Object.entries(lots)) console.log(k, Object.keys(l).length, 'phrases,', Object.values(l).join('').length, 'signes');
