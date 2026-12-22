// Prépare la vidéo d'une leçon : node jeux-src/outils/lecon-video-preparer.mjs 34
// Lit tool/lecon-video/<num>/storyboard.json et voix/ (un enregistrement par scène et ses temps mot à mot, donnés par
// ElevenLabs), puis écrit dans build/lecon-video/<num>/ :
//   timeline.json : chaque scène à sa place dans la vidéo, ses mots datés et la piste labiale de Renardeau ;
//   bande-son.wav : la voix, scène après scène, sur la musique douce de la leçon.
// La piste labiale suit le format de tool/bouches.py (un caractère par 1/20 s = ouverture × 8 + forme), mais chaque
// mot garde ses formes de bouche (règles de TalkingHead) réparties sur sa durée exacte, au lieu d'un alignement appris.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LipsyncFr } from '@met4citizen/talkinghead/modules/lipsync-fr.mjs';

const num = process.argv[2] || '34';
const racine = new URL('../../', import.meta.url).pathname;
const source = `${racine}tool/lecon-video/${num}/`;
const sortie = `${racine}build/lecon-video/${num}/`;
mkdirSync(sortie, { recursive: true });

const storyboard = JSON.parse(readFileSync(`${source}storyboard.json`, 'utf8'));
const mots = JSON.parse(readFileSync(`${source}voix/mots.json`, 'utf8'));
const DEBUT = 0.9, ENTRE = 0.75, FIN = 2.4; // secondes : avant la première scène, entre deux scènes, après la dernière
const PAR_SECONDE = 20, SR = 16000;
const SIGNES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
// ouverture et forme (0 ronde, 1 étirée), comme tool/bouches.py
const BOUCHES = {
  aa: [1, 0.5], E: [0.72, 0.68], I: [0.42, 0.95], O: [0.68, 0.12], U: [0.4, 0], PP: [0, 0.45], FF: [0.12, 0.55], TH: [0.3, 0.55],
  DD: [0.32, 0.6], kk: [0.38, 0.5], SS: [0.2, 0.7], CH: [0.28, 0.15], nn: [0.32, 0.55], RR: [0.4, 0.45], sil: [0, 0.45],
};
const VOYELLES = new Set(['aa', 'E', 'I', 'O', 'U']);
const fr = new LipsyncFr();

const duree = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
function volumes(f) {
  const brut = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(brut.buffer, brut.byteOffset, brut.length / 4);
  const pas = SR / PAR_SECONDE, v = [];
  for (let i = 0; i < x.length; i += pas) {
    let s = 0;
    for (let k = i; k < Math.min(x.length, i + pas); k++) s += x[k] * x[k];
    v.push(Math.sqrt(s / pas));
  }
  const haut = [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.95)] || 1;
  return v.map((a) => Math.min(1, a / haut));
}
const visemes = (mot) => {
  const propre = fr.preProcessText(mot.replaceAll(/[’`]/g, "'").replace(/[!?:;,.]+$/g, ''));
  return propre.split(/\s+/).flatMap((m) => (m ? fr.wordsToVisemes(m).visemes : []));
};

/** La piste labiale d'une scène : la forme de chaque 1/20 s d'après le mot prononcé à cet instant. */
function piste(liste, vol, longueur) {
  const formes = liste.map(([texte, debut, fin]) => ({ v: visemes(texte), debut, fin }));
  let s = '';
  for (let i = 0; i < Math.ceil(longueur * PAR_SECONDE); i++) {
    const t = i / PAR_SECONDE, volume = vol[i] ?? 0;
    const mot = formes.find((m) => t >= m.debut && t < m.fin && m.v.length);
    let [o, f] = BOUCHES.sil;
    if (mot) {
      const nom = mot.v[Math.min(mot.v.length - 1, Math.floor(((t - mot.debut) / (mot.fin - mot.debut)) * mot.v.length))];
      [o, f] = BOUCHES[nom] ?? BOUCHES.DD;
      if (VOYELLES.has(nom)) o *= 0.55 + 0.45 * volume;
      if (volume < 0.04) o = 0;
    }
    s += SIGNES[Math.round(o * 7) * 8 + Math.round(f * 7)];
  }
  return s;
}

let t = DEBUT;
const scenes = storyboard.scenes.map((scene, i) => {
  const f = `${source}voix/${scene.clip}.mp3`;
  const d = duree(f);
  const liste = mots[String(i + 1)] || [];
  const s = { ...scene, debut: +t.toFixed(3), duree: +d.toFixed(3), mots: liste, bouche: piste(liste, volumes(f), d) };
  t += d + ENTRE;
  return s;
});
const total = +(t - ENTRE + FIN).toFixed(3);
writeFileSync(`${sortie}timeline.json`, JSON.stringify({ ...storyboard, total, scenes }, null, 1));

// bande-son : chaque voix à sa place, la musique en boucle très bas dessous, fondu au début et à la fin
const entrees = scenes.flatMap((s) => ['-i', `${source}voix/${s.clip}.mp3`]);
const voix = scenes.map((s, i) => `[${i}:a]aresample=48000,adelay=${Math.round(s.debut * 1000)}:all=1[v${i}]`).join(';');
const melange = scenes.map((_, i) => `[v${i}]`).join('');
const n = scenes.length;
const filtre = `${voix};${melange}amix=inputs=${n}:normalize=0,apad=whole_dur=${total}[voix];`
  + `[${n}:a]aresample=48000,volume=0.11,afade=t=in:d=1.5,afade=t=out:st=${(total - 2.5).toFixed(2)}:d=2.5[musique];`
  + '[voix][musique]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[sortie]';
execFileSync('ffmpeg', ['-v', 'error', '-y', ...entrees, '-stream_loop', '-1', '-i', `${racine}${storyboard.musique}`,
  '-filter_complex', filtre, '-map', '[sortie]', '-t', String(total), '-ac', '2', `${sortie}bande-son.wav`]);
console.log(`${scenes.length} scènes, ${total} s → ${sortie}`);
