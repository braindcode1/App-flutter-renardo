// Les phrases fixes que disent les jeux du monde (`export const PHRASES`) : node jeux-src/phrases.mjs → tool/voix/phrases-jeux.json
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const ici = new URL('.', import.meta.url).pathname, sortie = {};
for (const id of ['tour-des-bonjours', 'pont-de-la-paix', 'ecritures-du-monde', 'valise-du-voyageur', 'calendrier-des-fetes', 'course-du-zodiaque']) {
  const r = await build({ entryPoints: [`${ici}jeux/${id}.js`], bundle: true, format: 'esm', write: false, platform: 'neutral', mainFields: ['module', 'main'], logLevel: 'error' });
  const { PHRASES } = await import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString('base64')}`);
  const source = readFileSync(`${ici}jeux/${id}.js`, 'utf8');
  if (!source.includes('avecVoix')) throw new Error(id);
  [...new Set(PHRASES.map((t) => t.replaceAll('\u00a0', ' ').trim()))].forEach((t, i) => { sortie[`dit-${id}-${i + 1}`] = t; });
}
writeFileSync(`${ici}../tool/voix/phrases-jeux.json`, JSON.stringify(sortie, null, 1) + '\n');
console.log(Object.keys(sortie).length, 'phrases de jeux');
