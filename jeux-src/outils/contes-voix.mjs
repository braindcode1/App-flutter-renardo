// node outils/contes-voix.mjs : les phrases des contes qui n'ont pas encore de voix, et ce qu'elles coûteraient.
// Pour les ajouter : déposer les MP3 dans assets/voix/contes/<nom>.mp3 (une seule génération par phrase, voix « Simon - Voix Radio »).
import fs from 'node:fs'; import { ETAPES, voixTuto } from '../aventure-tuto-textes.js'; import { CONTES, fichierVoix } from '../aventure-contes.js';
const V = new URL('../../assets/voix/contes/', import.meta.url); fs.writeFileSync(new URL('../aventure-contes-voix.js', import.meta.url), `// Écrit par outils/contes-voix.mjs : les voix des contes présentes dans l'application.\nexport default ${JSON.stringify(fs.readdirSync(V).filter((f) => f.endsWith('.mp3')).map((f) => 'contes/' + f.slice(0, -4)).sort())};\n`);
let n = 0, c = 0; const manque = [];
for (const [id, k] of Object.entries(CONTES)) k.plans.forEach((p, i) => { const f = fichierVoix(id, i); n++; if (!fs.existsSync(new URL(`../../assets/voix/${f}.mp3`, import.meta.url))) { if (p.v) throw new Error(`voix annoncée mais absente : ${f}`); manque.push(`${f}\t${p.t}`); c += p.t.length; } });
for (const e of ETAPES) { n++; const f = voixTuto(e); if (!fs.existsSync(new URL(`../../assets/voix/${f}.mp3`, import.meta.url))) { if (e.v) throw new Error(f); manque.push(`${f}\t${e.t}`); c += e.t.length; } }
console.log(manque.join('\n')); console.log(`\n${n} phrases, ${n - manque.length} déjà enregistrées, ${manque.length} à enregistrer : ${c} caractères, environ ${Math.ceil(c / 2)} crédits`);
