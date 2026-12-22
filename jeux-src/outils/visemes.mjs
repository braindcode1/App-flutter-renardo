// Les formes de bouche (« visèmes ») de chaque phrase enregistrée, mot par mot : node jeux-src/outils/visemes.mjs
// Règles de prononciation françaises et anglaises de TalkingHead (© Mika Suominen, licence MIT), la bibliothèque qui
// fait parler les avatars de RapidoTuto. Utilisé seulement par tool/bouches.py : rien n'est embarqué dans l'application.
import { readFileSync } from 'node:fs';
import { LipsyncEn } from '@met4citizen/talkinghead/modules/lipsync-en.mjs';
import { LipsyncFr } from '@met4citizen/talkinghead/modules/lipsync-fr.mjs';

const index = JSON.parse(readFileSync(new URL('../../assets/voix/index.json', import.meta.url), 'utf8'));
const fr = new LipsyncFr(), en = new LipsyncEn();
const sortie = {};
for (const [clip, texte] of Object.entries(index)) {
  const l = clip.startsWith('en-') ? en : fr;
  const propre = texte.replaceAll(/<[^>]+>/g, '').replaceAll(/[’`]/g, "'").replaceAll('I.A.', 'i a');
  sortie[clip] = l.preProcessText(propre).split(/\s+/).map((mot) => l.wordsToVisemes(mot).visemes).filter((v) => v.length);
}
process.stdout.write(JSON.stringify(sortie));
