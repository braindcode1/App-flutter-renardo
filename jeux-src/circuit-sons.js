// Sons du circuit, fabriqués à la volée en WebAudio : aucun fichier, aucune musique existante, volume doux.
// Les navigateurs n'autorisent le son qu'après un toucher : `debloquer()` est appelé au premier toucher.
let ctx = null, sortie = null, voie = null;
let actif = true;
const VOLUME = 0.22;
/** Les trois réglages de l'enfant, de 0 à 1 : la voix, la musique, et le fond (bruitages, nature, moteur). Ils ne dépendent pas l'un de l'autre. */
const volumes = { voix: 1, musique: 1, fond: 1 };
const force = (v) => v * v; // l'oreille : la moitié du curseur s'entend comme la moitié du son
let parole = null; // la voix qui parle : pendant ce temps, le reste baisse
const niveauFond = () => (actif ? VOLUME * force(volumes.fond) * (parole ? 0.45 : 1) : 0);
/** La part de fond choisie par l'enfant (0 à 1), pour un bruit qui a son propre niveau (grand-ciel.js). */
export const partFond = () => niveauFond() / VOLUME;
let moteur = null, fond = null, attente = 0; // ce qui sonne en continu : le moteur, le fond du monde

function contexte() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    sortie = ctx.createGain();
    sortie.gain.value = niveauFond();
    sortie.connect(ctx.destination);
    voie = ctx.createGain(); voie.gain.value = 0.95 * force(volumes.voix); voie.connect(ctx.destination);
  }
  return ctx;
}

/** Au premier toucher : crée (ou réveille) le contexte audio. Renvoie vrai la première fois. */
export function debloquer() {
  const premier = !ctx;
  const c = contexte();
  if (c && c.state !== 'running') c.resume().catch(() => {}); // « suspended », ou « interrupted » après un appel
  return premier && !!c;
}

export const pret = () => !!ctx && ctx.state === 'running';

/** Coupe ou remet le son (préférence gardée par l'application). */
export function regler(on) {
  actif = !!on;
  doser();
}

const suiveurs = [];
/** Remet chaque voie à son niveau (réglage, voix qui parle). */
function doser() {
  if (!ctx) return;
  const t = ctx.currentTime;
  sortie.gain.setTargetAtTime(niveauFond(), t, 0.08);
  voie.gain.setTargetAtTime(0.95 * force(volumes.voix), t, 0.05);
  for (const f of suiveurs) f();
}
/** Change un ou plusieurs volumes (0 à 1). */
export function volume(v = {}) { for (const k of Object.keys(volumes)) if (Number.isFinite(v[k])) volumes[k] = Math.min(1, Math.max(0, v[k])); doser(); return { ...volumes }; }
/** La musique (aventure-musique.js) : son niveau, et quand il change. */
export const niveauMusique = () => (actif ? force(volumes.musique) * (parole ? 0.4 : 1) : 0);
export const suivreVolumes = (f) => suiveurs.push(f);

/** Dit un enregistrement, une voix à la fois. Couper les bruitages ne coupe pas la voix. Renvoie { stop } ou null. */
export function dire(tampon, retard = 0) {
  if (!tampon || !contexte() || globalThis.__film) return null;
  parole?.stop();
  const s = ctx.createBufferSource();
  s.buffer = tampon;
  s.connect(voie);
  const moi = {
    stop() {
      if (parole === moi) {
        parole = null;
        doser();
      }
      try {
        s.stop();
      } catch {
        /* déjà finie */
      }
    },
  };
  s.onended = () => {
    if (parole === moi) {
      parole = null;
      doser();
    }
  };
  s.start(ctx.currentTime + retard);
  parole = moi;
  doser();
  return moi;
}
const clips = new Map();
/** Charge /voix/<nom>.mp3 ; null s'il manque. Un échec n'est pas gardé : on réessaiera. */
export async function voix(nom) {
  if (clips.has(nom)) return clips.get(nom);
  try {
    const r = await fetch(`/voix/${nom}.mp3`);
    if (!r.ok || !contexte()) return null;
    const b = await ctx.decodeAudioData(await r.arrayBuffer());
    if (clips.size > 24) clips.delete(clips.keys().next().value);
    clips.set(nom, b);
    return b;
  } catch {
    return null;
  }
}
// l'écran se rallume, ou l'enfant revient d'une autre application : le son repart sans attendre un toucher
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx) debloquer(); });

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
  /** On traverse une porte ronde : le vent monte, six notes s'allument, et l'on arrive. */
  portail() { souffle(0, 1.5, 180, 2800, 0.42); [262, 330, 392, 494, 587, 784].forEach((f, i) => note('sine', f, i * 0.09, 0.7, 0.16)); note('triangle', 131, 0, 1.4, 0.16, 262); },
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
  /** Un pas : la terre craque, l'eau clapote, le nuage est doux. Une foulée de course est plus sèche. */
  pas(sol, court) {
    const [de, a, v] = { feu: [1500, 420, 0.3], terre: [1100, 300, 0.32], eau: [2300, 700, 0.28], vent: [700, 260, 0.22], air: [2600, 1500, 0.14], herbe: [3200, 1300, 0.2] }[sol] || [900, 280, 0.3], h = 0.9 + Math.random() * 0.2;
    souffle(0, court ? 0.07 : 0.1, de * h, a * h, v * (court ? 1.25 : 1)); note('sine', (court ? 120 : 95) * h, 0, 0.07, 0.3, 50); if (sol === 'eau') note('sine', 700 * h, 0.02, 0.06, 0.07, 1100);
  },
  atterrir() { note('sine', 150, 0, 0.12, 0.5, 55); souffle(0, 0.14, 1300, 260, 0.4); },
  /** La clé tourne, le moteur tousse puis démarre ; et un petit coup de klaxon. */
  demarrage() { for (let i = 0; i < 3; i++) note('sawtooth', 70 + i * 8, i * 0.11, 0.09, 0.22, 52); note('sawtooth', 60, 0.36, 0.55, 0.3, 190); souffle(0.36, 0.5, 200, 900, 0.3); },
  klaxon() { for (const d of [0, 0.17]) { note('square', 440, d, 0.11, 0.12); note('square', 554, d, 0.11, 0.1); } },
  mission() { [392, 523, 659, 784].forEach((f, i) => note('triangle', f, i * 0.09, 0.22, 0.32)); note('sine', 1046, 0.38, 0.5, 0.26); souffle(0.3, 0.6, 900, 4200, 0.16); },
  /** Une étape de plus : chaque note monte d'un cran. */
  etape(n = 0) { const f = 523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, n)] / 12); note('triangle', f, 0, 0.16, 0.36); note('sine', f * 1.5, 0.08, 0.26, 0.28); },
  reussi() { [523, 659, 784, 1046].forEach((f, i) => { note('triangle', f, i * 0.12, 0.24, 0.34); note('sine', f / 2, i * 0.12, 0.24, 0.24); }); for (const f of [523, 659, 784, 1046]) note('triangle', f, 0.54, 0.95, 0.17); for (let i = 0; i < 5; i++) note('sine', 1568 + i * 210, 0.6 + i * 0.08, 0.16, 0.13); },
  /** Le fond de chaque monde, très doux : le vent, la mer, le feu, et de temps en temps un oiseau. null : silence. */
  ambiance(monde) {
    if (globalThis.__film) return; if (fond) { fond.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4); fond.source.stop(ctx.currentTime + 2); fond.onde.stop(ctx.currentTime + 2); clearInterval(fond.oiseaux); fond = null; } clearTimeout(attente); if (!monde) return;
    if (!pret()) { attente = setTimeout(() => sons.ambiance(monde), 1500); return; }
    const [freq, q, volume, lent, oiseau] = { terre: [420, 0.5, 0.1, 0.12, 1], feu: [240, 0.7, 0.16, 0.5, 0], eau: [620, 0.4, 0.2, 0.14, 0.5], vent: [520, 1.6, 0.2, 0.09, 0.3], air: [1300, 2.4, 0.07, 0.07, 0] }[monde] || [480, 0.5, 0.09, 0.1, 1.4];
    const n = ctx.sampleRate * 3, tampon = ctx.createBuffer(1, n, ctx.sampleRate), d = tampon.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { b = 0.97 * b + 0.24 * (Math.random() * 2 - 1); d[i] = b; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); } // la boucle ne claque pas
    const source = ctx.createBufferSource(), filtre = ctx.createBiquadFilter(), gain = ctx.createGain(), onde = ctx.createOscillator(), force = ctx.createGain(); source.buffer = tampon; source.loop = true; source.loopEnd = (n - 4000) / ctx.sampleRate; filtre.type = 'bandpass'; filtre.frequency.value = freq; filtre.Q.value = q;
    gain.gain.value = 0.0001; gain.gain.setTargetAtTime(volume, ctx.currentTime, 1.2); onde.frequency.value = lent; force.gain.value = volume * 0.5; onde.connect(force).connect(gain.gain); source.connect(filtre).connect(gain).connect(sortie); source.start(); onde.start();
    fond = { source, gain, onde, oiseaux: setInterval(() => { if (Math.random() < 0.3 * oiseau && !document.hidden) { const f = 2100 + Math.random() * 1400, c = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < c; i++) note('sine', f, i * 0.13, 0.09, 0.05, f * (i % 2 ? 0.8 : 1.25)); } if (monde === 'feu' && Math.random() < 0.5) souffle(0, 0.05, 2600, 900, 0.12); }, 2200) };
  },
  /** Le moteur du kart : deux cylindres et un souffle. Il monte en régime quand on pousse, change de vitesse, gronde dans l'herbe et crisse en dérapant. */
  moteur(vitesse, { pousse = false, herbe = false, derape = false } = {}) {
    if (!pret()) return;
    const t = ctx.currentTime;
    if (vitesse <= 0.01 && !pousse) {
      if (moteur) { const m = moteur; moteur = null; for (const g of [m.gain, m.crisse]) g.gain.setTargetAtTime(0.0001, t, 0.12); for (const s of m.sources) s.stop(t + 0.7); }
      return;
    }
    if (!moteur) {
      const osc = ctx.createOscillator(), osc2 = ctx.createOscillator(), bat = ctx.createOscillator(), force = ctx.createGain(), coups = ctx.createGain(), filtre = ctx.createBiquadFilter(), gain = ctx.createGain(), crisse = ctx.createGain(), fc = ctx.createBiquadFilter(), bruit = ctx.createBufferSource(), n = ctx.sampleRate, tampon = ctx.createBuffer(1, n, n), d = tampon.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; bruit.buffer = tampon; bruit.loop = true; fc.type = 'bandpass'; fc.frequency.value = 1900; fc.Q.value = 5; crisse.gain.value = 0.0001;
      osc.type = 'sawtooth'; osc2.type = 'square'; bat.type = 'sine'; force.gain.value = 0.35; coups.gain.value = 0.65; filtre.type = 'lowpass'; filtre.Q.value = 1.1; gain.gain.value = 0.0001;
      bat.connect(force).connect(coups.gain); osc.connect(filtre); osc2.connect(filtre); filtre.connect(coups).connect(gain).connect(sortie); bruit.connect(fc).connect(crisse).connect(sortie); const sources = [osc, osc2, bat, bruit]; for (const s of sources) s.start(); moteur = { osc, osc2, bat, filtre, gain, crisse, sources };
    }
    const rapport = Math.min(3, Math.floor(vitesse / 5)), dans = Math.min(1, (vitesse - rapport * 5) / 6), f = 52 + rapport * 13 + dans * 46 + (pousse ? 9 : 0); // quatre vitesses : le régime retombe à chaque passage
    moteur.osc.frequency.setTargetAtTime(f, t, 0.07); moteur.osc2.frequency.setTargetAtTime(f * 0.502, t, 0.07); moteur.bat.frequency.setTargetAtTime(f / 4, t, 0.07); moteur.filtre.frequency.setTargetAtTime((pousse ? 620 : 360) + vitesse * 24 - (herbe ? 170 : 0), t, 0.1);
    moteur.gain.gain.setTargetAtTime((pousse ? 0.17 : 0.11) * (herbe ? 1.2 : 1), t, 0.1); moteur.crisse.gain.setTargetAtTime(derape ? 0.12 : 0.0001, t, 0.06);
  },
};
