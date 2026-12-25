// La musique de l'aventure : des boucles originales (tool/musique-aventure/composer.py), une par ambiance, qui se fondent
// l'une dans l'autre. Une seule boucle reste en mémoire à la fois, plus celle qui s'éteint.
import { audio, niveauMusique, suivreVolumes } from './circuit-sons.js';

const VOLUME = { foret: 0.34, monde: 0.3, course: 0.32, roi: 0.36, invincible: 0.4, victoire: 0.5, conte: 0.24, instru: 0.3, ouverture: 0.7 };
let voulue = null, lue = null, coupe = false, maitre = null, jeton = 0;

const sortie = (ctx) => { if (!maitre) { maitre = ctx.createGain(); maitre.connect(ctx.destination); } maitre.gain.setTargetAtTime(coupe ? 0 : niveauMusique(), ctx.currentTime, 0.12); return maitre; };
const charger = async (ctx, nom) => { const r = await fetch(`/musique/${nom}.ogg`); if (!r.ok) throw new Error(nom); return ctx.decodeAudioData(await r.arrayBuffer()); };
function arreter(m, temps = 0.5) { if (!m) return; const { ctx } = audio(); m.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, temps / 3); m.source.stop(ctx.currentTime + temps * 1.6); }

async function jouer() {
  const { ctx } = audio(); if (!ctx || ctx.state !== 'running' || lue?.nom === voulue) return;
  const nom = voulue, moi = ++jeton; if (!nom) { arreter(lue); lue = null; return; }
  try {
    const tampon = await charger(ctx, nom); if (moi !== jeton) return; // une autre musique a été demandée entre-temps
    arreter(lue); const source = ctx.createBufferSource(), gain = ctx.createGain(); source.buffer = tampon; source.loop = nom !== 'victoire' && nom !== 'ouverture';
    gain.gain.setValueAtTime(0.0001, ctx.currentTime); gain.gain.linearRampToValueAtTime(VOLUME[nom] || 0.3, ctx.currentTime + (nom === 'foret' || nom === 'monde' ? 1.2 : 0.25));
    source.connect(gain).connect(sortie(ctx)); source.start(); lue = { nom, source, gain };
  } catch (e) { lue = { nom, source: { stop() {} }, gain: { gain: { setTargetAtTime() {} } } }; } // pas de musique : le jeu continue
}
/** Demande une ambiance ; sans effet si elle joue déjà. */
export function musique(nom) { voulue = nom; void jouer(); }
/** À chaque toucher (le son n'est permis qu'après le premier), et quand le réglage du son change. */
export function reveiller() { const { ctx } = audio(); if (ctx?.state === 'running') { sortie(ctx); void jouer(); } else if (ctx) setTimeout(() => { if (audio().ctx?.state === 'running') { sortie(audio().ctx); void jouer(); } }, 250); }
export function pauseMusique(oui) { coupe = !!oui; const { ctx } = audio(); if (ctx && maitre) sortie(ctx); }
suivreVolumes(() => { const { ctx } = audio(); if (ctx && maitre) sortie(ctx); });
