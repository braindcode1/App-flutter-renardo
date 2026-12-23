// Sons du circuit, fabriqués à la volée en WebAudio : aucun fichier, aucune musique existante, volume doux.
// Les navigateurs n'autorisent le son qu'après un toucher : `debloquer()` est appelé au premier toucher.
let ctx = null, sortie = null;
let actif = true;
const VOLUME = 0.22;
let moteur = null; // { osc, osc2, filtre, gain }

function contexte() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    sortie = ctx.createGain();
    sortie.gain.value = actif ? VOLUME : 0;
    sortie.connect(ctx.destination);
  }
  return ctx;
}

/** Au premier toucher : crée (ou réveille) le contexte audio. Renvoie vrai la première fois. */
export function debloquer() {
  const premier = !ctx;
  const c = contexte();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
  return premier && !!c;
}

export const pret = () => !!ctx && ctx.state === 'running';

/** Coupe ou remet le son (préférence gardée par l'application). */
export function regler(on) {
  actif = !!on;
  if (sortie) sortie.gain.setTargetAtTime(actif ? VOLUME : 0, ctx.currentTime, 0.05);
}

/** Le contexte partagé avec la musique de l'aventure. */
export const audio = () => ({ ctx: contexte(), actif });

/** Une note douce : forme, fréquence (Hz), début (s depuis maintenant), durée, volume, glissé vers une autre fréquence. */
function note(type, freq, debut, duree, volume = 0.5, vers = null) {
  if (globalThis.__film) { globalThis.__film.push(['note', type, freq, debut, duree, volume, vers]); return; }
  if (!pret() || !actif) return;
  const t = ctx.currentTime + debut;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + duree);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(sortie);
  o.start(t);
  o.stop(t + duree + 0.05);
}

/** Souffle filtré (whoosh) : bruit blanc dont le filtre glisse. */
function souffle(debut, duree, de, a, volume = 0.5) {
  if (globalThis.__film) { globalThis.__film.push(['souffle', debut, duree, de, a, volume]); return; }
  if (!pret() || !actif) return;
  const t = ctx.currentTime + debut;
  const n = Math.floor(ctx.sampleRate * duree);
  const tampon = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = tampon.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = tampon;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.4;
  f.frequency.setValueAtTime(de, t);
  f.frequency.exponentialRampToValueAtTime(a, t + duree);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + duree * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  src.connect(f).connect(g).connect(sortie);
  src.start(t);
}

export const sons = {
  /** Clic de sélection. */
  clic() { note('triangle', 880, 0, 0.08, 0.35, 1320); },
  /** Départ : trois bips puis un « go » plus aigu. Renvoie la durée (s). */
  depart() {
    for (let i = 0; i < 3; i++) note('square', 523, i * 0.32, 0.14, 0.18);
    note('square', 1046, 0.96, 0.42, 0.2);
    return 1.4;
  },
  /** Ding d'une pièce-étoile. */
  piece() { note('sine', 1318, 0, 0.12, 0.4); note('sine', 1760, 0.07, 0.28, 0.35); },
  /** Whoosh de la plaque turbo. */
  turbo() { souffle(0, 0.6, 300, 2400, 0.5); note('sawtooth', 220, 0, 0.5, 0.06, 660); },
  /** Petite fanfare originale quand un jeu s'ouvre (arpège montant + accord). */
  fanfare() {
    const suite = [392, 494, 587, 784];
    suite.forEach((f, i) => note('triangle', f, i * 0.11, 0.2, 0.32));
    for (const f of [587, 784, 988]) note('triangle', f, 0.5, 0.7, 0.2);
    note('sine', 1568, 0.5, 0.5, 0.12);
  },
  /** Éclat d'étoiles de la séquence de présentation. */
  eclat() { note('sine', 1046, 0, 0.18, 0.25, 2093); souffle(0, 0.35, 1800, 5000, 0.18); },
  /** L'aventure : sauter, écraser un vilain, se cogner, avaler une étoile ou une fleur, les objets de course. */
  saut() { note('square', 330, 0, 0.16, 0.1, 740); note('sine', 330, 0, 0.18, 0.3, 780); },
  ecraser() { note('sine', 420, 0, 0.1, 0.55, 95); souffle(0, 0.12, 1400, 300, 0.45); note('triangle', 660, 0.09, 0.16, 0.35, 1320); },
  roi() { note('sawtooth', 140, 0, 0.45, 0.22, 60); note('sine', 220, 0, 0.35, 0.5, 70); souffle(0, 0.4, 900, 160, 0.5); },
  aie() { note('square', 392, 0, 0.1, 0.13, 294); note('square', 294, 0.1, 0.22, 0.13, 175); },
  avaler() { [523, 659, 784, 1046, 1318].forEach((f, i) => { note('triangle', f, i * 0.055, 0.14, 0.34); note('sine', f * 2, i * 0.055, 0.1, 0.14); }); note('sine', 180, 0, 0.14, 0.4, 420); },
  lancer() { souffle(0, 0.28, 500, 3200, 0.45); note('sine', 300, 0, 0.18, 0.25, 760); },
  toucher() { note('square', 180, 0, 0.12, 0.2, 90); for (let i = 0; i < 4; i++) note('triangle', 900 - i * 130, 0.08 + i * 0.09, 0.09, 0.24, 620 - i * 90); },
  colle() { note('sine', 260, 0, 0.3, 0.5, 90); note('sine', 170, 0.12, 0.3, 0.4, 70); },
  bulle() { note('sine', 520, 0, 0.2, 0.35, 1250); note('sine', 700, 0.09, 0.22, 0.25, 1700); },
  plop() { note('sine', 1100, 0, 0.09, 0.5, 260); souffle(0, 0.08, 3000, 900, 0.3); },
  achat() { note('sine', 1318, 0, 0.1, 0.4); note('sine', 1760, 0.07, 0.12, 0.4); note('sine', 2093, 0.15, 0.4, 0.35); note('triangle', 1046, 0.15, 0.4, 0.2); },
  pose() { note('sine', 190, 0, 0.14, 0.6, 80); note('triangle', 880, 0.06, 0.12, 0.25, 1175); },
  /** Le cadenas : deux notes descendantes, gentilles. */
  verrou() { note('triangle', 494, 0, 0.14, 0.3); note('triangle', 392, 0.13, 0.22, 0.3); },
  /** Moteur doux du kart : allumé pendant qu'il roule, plus aigu quand il va vite. */
  moteur(vitesse) {
    if (!pret()) return;
    if (vitesse <= 0.01) {
      if (moteur) {
        const m = moteur;
        moteur = null;
        m.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
        m.osc.stop(ctx.currentTime + 0.4);
        m.osc2.stop(ctx.currentTime + 0.4);
      }
      return;
    }
    if (!moteur) {
      const osc = ctx.createOscillator(), osc2 = ctx.createOscillator();
      const filtre = ctx.createBiquadFilter(), gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      filtre.type = 'lowpass';
      filtre.frequency.value = 420;
      gain.gain.value = 0.0001;
      osc.connect(filtre);
      osc2.connect(filtre);
      filtre.connect(gain).connect(sortie);
      osc.start();
      osc2.start();
      moteur = { osc, osc2, filtre, gain };
    }
    const f = 70 + Math.min(1, vitesse / 20) * 90;
    moteur.osc.frequency.setTargetAtTime(f, ctx.currentTime, 0.1);
    moteur.osc2.frequency.setTargetAtTime(f * 1.5, ctx.currentTime, 0.1);
    moteur.gain.gain.setTargetAtTime(0.09, ctx.currentTime, 0.1);
  },
};
