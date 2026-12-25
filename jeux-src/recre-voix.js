// Les voix de la récré : l'arbitre, les deux joueurs, la foule des copains et le brouhaha de la cour. Enregistrements et textes :
// tool/voix/recre.py et recre.json ; clips /voix/recre-<voix de l'avatar|arbitre>-<mot>.mp3, /voix/recre-foule-<cri>.mp3, /voix/recre-cour.mp3.
const VOIX = ['fille', 'garcon', 'douce', 'homme', 'geant', 'rigolote', 'robot'];
const auHasard = (l) => l[Math.floor(Math.random() * l.length)];

/** `contexte()` : l'AudioContext de la page. `levres(i, piste, debut, secondes)` : la bouche du joueur `i` suit sa voix. `noms` : la voix de chaque joueur. */
export function creerVoix({ contexte, noms, levres, muet = false }) {
  const joueurs = noms.map((v, i) => (VOIX.includes(v) ? v : VOIX[i])), sons = new Map();
  let bouches = {}, cour = null, libre = 0, tour = 0;
  if (!muet) fetch('/voix/bouches.json').then((r) => r.json()).then((d) => { bouches = d; }).catch(() => {});
  const charger = (clip) => {
    if (!sons.has(clip)) sons.set(clip, fetch(`/voix/${clip}.mp3`).then((r) => { if (!r.ok) throw new Error(clip); return r.arrayBuffer(); }).then((b) => contexte().decodeAudioData(b)).catch(() => null));
    return sons.get(clip);
  };
  const jouer = (son, vol, boucle = false) => { const ac = contexte(), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = son; s.loop = boucle; g.gain.value = vol; s.connect(g).connect(ac.destination); s.start(); return s; };
  const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });
  const clipDe = (qui, mot) => (qui === 'arbitre' ? `recre-arbitre-${mot}` : `recre-${joueurs[qui]}-${mot}`);

  /** Une voix à la fois : ce qui arrive trop tard, quand le jeu est déjà ailleurs, n'est pas dit. */
  async function clip(nom, qui, { patience = 900 } = {}) {
    const son = await charger(nom); if (!son || contexte().state !== 'running') return;
    const attente = libre - Date.now(); if (attente > patience) return;
    const debut = Date.now() + Math.max(0, attente); libre = debut + son.duration * 1000 + 90;
    if (attente > 0) await pause(attente);
    jouer(son, 1); if (qui !== 'arbitre') levres(qui, bouches[nom], Date.now(), son.duration);
  }
  return {
    /** `qui` (0, 1 ou « arbitre ») dit un des mots de la liste. `chance` : pas à chaque fois, pour ne pas lasser. */
    dire(qui, mots, { chance = 1, ...o } = {}) { if (!muet && Math.random() < chance) void clip(clipDe(qui, auHasard([].concat(mots))), qui, o); },
    /** L'un répond à l'autre : [[qui, mots, chance]…], à la suite, sans se couper la parole. Un nouvel échange remplace la fin du précédent. */
    async suite(liste) { if (muet) return; const n = ++tour; for (const [qui, mots, chance = 1] of liste) { if (n !== tour) return; if (Math.random() < chance) { await clip(clipDe(qui, auHasard([].concat(mots))), qui); await pause(Math.max(0, libre - Date.now())); } } },
    /** Un mot choisi avec les boutons : la voix de l'avatar. */
    mot(qui, id) { if (!muet) void clip(`avatar-${joueurs[qui]}-${id}`, qui, { patience: 3000 }); },
    async foule(cri, vol = 0.5) { if (muet) return; const son = await charger(`recre-foule-${cri}`); if (son && contexte().state === 'running') jouer(son, vol); },
    /** La cour, au loin, en boucle. */
    async cour(vol = 0.16) { if (muet || cour) return; cour = true; const son = await charger('recre-cour'); if (son) jouer(son, vol, true); },
    preparer(mots) { if (!muet) for (const [qui, l] of mots) for (const m of l) void charger(clipDe(qui, m)); },
    sons,
  };
}
