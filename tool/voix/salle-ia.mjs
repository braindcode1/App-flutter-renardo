// Les phrases des jeux de la salle IA, rangées par voix. node tool/voix/salle-ia.mjs <dossier> → lots.json, l'ordre des voix dans qui.json.
// Une voix ElevenLabs par ami IA (tool/serie/voix.json) ; Riko garde la voix des jeux.
import fs from 'node:fs'; import { registerHooks } from 'node:module';
registerHooks({ load: (u, c, n) => (u.includes('/jeux-src/') && !u.includes('node_modules') ? { format: 'module', source: fs.readFileSync(new URL(u), 'utf8'), shortCircuit: true } : n(u, c)) });
const S = await import('../../jeux-src/salon-ia.js'), A = await import('../../jeux-src/jeux/amis-ia.js'), P = await import('../../jeux-src/jeux/atelier-prompt.js'), C = await import('../../jeux-src/jeux/chatbot-agent.js'), M = await import('../../jeux-src/jeux/prise-mcp.js');
export const REGLES = Object.fromEntries([...fs.readFileSync(new URL('../../lib/jeux/catalogue.dart', import.meta.url), 'utf8').matchAll(/Jeu\(id: '(amis-ia|atelier-prompt|chatbot-agent|prise-mcp)'.*?regle: "(.*?)"/g)].map((x) => [`jeu-${x[1]}`, x[2]]));
export const VOIX = { riko: 'mvhJVdVoTWVUtL4keT7W', claude: 't8BrjWUT5Z23DLLBzbuY', chatgpt: 'hv6gVog5LgtIUX88Nmq8', gemini: 'm5U7XCsc8v988k2RJAqN', mistral: 'NyxenPOqNyllHIzSoPbJ', muse: '3C1zYzXNXNzrB66ON8rj', grok: 'TTtB1x9U8PF0Vgf20IAP', deepseek: 'ohItIVrXTBI80RrUECOD' };
const lots = Object.fromEntries(Object.keys(VOIX).map((k) => [k, []])), vus = new Set(), n = {};
const mettre = (qui, jeu, t) => { if (vus.has(t)) return; vus.add(t); n[jeu] = (n[jeu] || 0) + 1; lots[qui].push([`dit-${jeu}-${n[jeu]}`, t]); };
for (const [k, t] of Object.entries(REGLES)) lots.riko.push([k, t]);
for (const t of [...Object.values(A.RIKO)]) mettre('riko', 'amis-ia', t); for (const q of S.NOMS) mettre(q, 'amis-ia', S.AMIS[q].salut); for (const [q, , , t] of A.DEMANDES) mettre(q, 'amis-ia', t);
for (const t of [...Object.values(P.RIKO), ...Object.values(P.RATES)]) mettre('riko', 'atelier-prompt', t); for (const m of P.MISSIONS) { mettre(m.ami, 'atelier-prompt', m.quoi); mettre(m.ami, 'atelier-prompt', m.reponse); }
for (const t of Object.values(C.RIKO)) mettre('riko', 'chatbot-agent', t); for (const [q, , , t] of C.TRAVAUX) mettre(q, 'chatbot-agent', t); for (const [, , t] of C.ETAPES) mettre('mistral', 'chatbot-agent', t);
for (const t of Object.values(M.RIKO)) mettre('riko', 'prise-mcp', t); for (const [, , t] of M.BRANCHER) mettre('claude', 'prise-mcp', t); for (const [i, [, , t]] of M.DEMANDES.entries()) mettre(['gemini', 'muse', 'grok', 'chatgpt', 'mistral'][i], 'prise-mcp', t);
export default lots;
if (process.argv[2]) { fs.mkdirSync(process.argv[2], { recursive: true }); fs.writeFileSync(`${process.argv[2]}/lots.json`, JSON.stringify(Object.values(lots))); for (const [i, [q, L]] of Object.entries(lots).entries()) console.log(`\n### ${i} ${q} ${VOIX[q]} ${L.length} phrases, ${L.map((x) => x[1]).join('').length} signes\n${L.map((x) => x[1]).join('\n[long pause]\n')}`); }
