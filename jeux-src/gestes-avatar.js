// Les 60 gestes « à mots » de l'avatar : chacun va avec un mot ou une petite phrase que l'enfant fait dire à son personnage
// (lib/data/avatar.dart, voix assets/voix/avatar-*.mp3). Même écriture que gestes.js, qui les calcule sur le squelette.
// En plus : `tirD`, `tirG` déplacent un pied (en centimètres : vers l'extérieur, vers le haut, vers l'avant).
export function gestesAvatar({ doux, monte, palier, onde, vers, HANCHE, OUVERTE, VENTRE, POING_HAUT, DOIGTS, JOIE, RIRE }) {
  const { sin, cos, PI, max, min, abs } = Math;
  const PENDANT = { p: [21, 33, 12], f: [0.1, -1, 0.1], n: [-1, 0, 0], d: 0.25, c: [0.6, -0.3, -0.7] };
  const parle = (t, base = 0.15) => base + 0.4 * max(0, onde(t, 2.6, -0.1));
  /** Un geste d'une main : la pose `h`, tenue puis rendue ; l'autre main sur la hanche. */
  const main = (t, d, h, suite = {}, autre = HANCHE) => { const k = palier(t, 0, 0.4, d - 0.5, d); return { D: vers(PENDANT, h, k), G: vers(PENDANT, autre, k), ...suite }; };
  const deux = (t, d, h, suite = {}) => { const k = palier(t, 0, 0.4, d - 0.5, d); return { mains: vers(PENDANT, h, k), ...suite }; };

  return {
    // ---------- la politesse
    Saluer: {
      duree: 2.4, mot: 'Salut !', visage: (t) => ({ ...JOIE, ouvert: parle(t, 0.3) }),
      corps: (t) => { const b = onde(t, 2.4); return main(t, 2.4, { p: [27 + b * 4, 88, 14], f: [0.05 + b * 0.4, 1, 0.05], n: [0, 0, 1], d: 0.03, c: [1, -0.8, 0] }, { tete: [-2, 0, 7 + b * 2], dos: [0, 0, 4], bassin: [0, abs(b) * 1.2 - 1, 0] }); },
    },
    AuRevoir: {
      duree: 2.8, mot: 'Au revoir !', visage: (t) => ({ sourire: 0.9, ouvert: parle(t), hausse: 0.3 }),
      corps: (t) => { const b = onde(t, 1.6), k = palier(t, 0, 0.45, 2.3, 2.8); return { mains: vers(PENDANT, { p: [30, 87, 14], f: [0.15 + b * 0.45, 1, 0.05], n: [0, 0, 1], d: [0, 0.1 + 0.3 * max(0, b), 0.1, 0.1, 0.1], c: [1, -0.6, 0] }, k), tete: [0, 0, b * 6 * k], dos: [0, 0, b * 3 * k] }; },
    },
    Merci: { // la main sur le cœur, puis vers l'autre
      duree: 2.6, mot: 'Merci !', visage: (t) => ({ sourire: 1, ouvert: parle(t), hautG: 0.5 * palier(t, 0.4, 0.6, 1, 1.2), hautD: 0.5 * palier(t, 0.4, 0.6, 1, 1.2) }),
      corps: (t) => { const k = palier(t, 0, 0.4, 2.1, 2.6), l = monte(t, 0.95, 1.5); return { D: vers(PENDANT, vers({ p: [2, 57, 26], f: [-1, 0.25, 0], n: [0, 0, -1], d: 0.05, c: [1, -0.6, 0] }, { p: [17, 58, 36], f: [0.2, 0.15, 1], n: [-0.1, 1, 0], d: 0.05, c: [0.8, -1, 0] }, l), k), tete: [(12 - 8 * l) * k, 0, 4 * k], dos: [(9 - 4 * l) * k, 0, 0] }; },
    },
    SilTePlait: { // les mains jointes
      duree: 2.6, mot: "S'il te plaît !", visage: (t) => ({ sourire: 0.5, peine: 0.8, hausse: 0.5, ouvert: parle(t) }),
      corps: (t) => { const b = onde(t, 1.8); return deux(t, 2.6, { p: [1.4, 60 + b, 31], f: [0, 0.95, 0.3], n: [-1, 0, 0], d: 0, c: [1, -0.6, 0] }, { tete: [6, 0, 8 + b * 2], dos: [6, 0, 0], bassin: [0, -2 + b * 0.6, 0] }); },
    },
    Pardon: {
      duree: 2.8, mot: 'Pardon…', visage: (t) => ({ triste: 0.6, peine: 1, ouvert: parle(t, 0.05), hautG: 0.2, hautD: 0.2 }),
      corps: (t) => { const k = palier(t, 0.2, 0.8, 1.9, 2.6); return deux(t, 2.8, { p: [3, 42, 26], f: [-0.5, -0.8, 0.2], n: [-0.6, 0.2, -0.7], d: 0.3, c: [1, -0.6, 0] }, { tete: [16 * k, 0, 5], dos: [14 * k, 0, 0], bassin: [0, -1, -1.5 * k] }); },
    },
    // ---------- répondre
    OuiOui: {
      duree: 2, mot: 'Oui !', visage: (t) => ({ sourire: 1, ouvert: parle(t, 0.2), hausse: 0.4 }),
      corps: (t) => { const b = onde(t, 1.6); return main(t, 2, { ...POING_HAUT, p: [23, 72 + b * 3, 24], n: [-1, 0, 0], f: [0, 1, 0.2] }, { tete: [6 + b * 11, 0, 0], bassin: [0, b - 0.8, 0] }); },
    },
    NonNon: { // le doigt qui fait non
      duree: 2.2, mot: 'Non, non !', visage: (t) => ({ moue: 0.4, hausse: 0.5, ouvert: parle(t, 0.1) }),
      corps: (t) => { const b = onde(t, 2); return main(t, 2.2, { p: [16 + b * 4, 76, 30], f: [b * 0.45, 1, 0], n: [0, 0, 1], d: DOIGTS[0], c: [1, -0.8, 0] }, { tete: [2, -b * 14, 0] }); },
    },
    JeNeSaisPas: { // les épaules levées, les paumes au ciel
      duree: 2.4, mot: 'Je ne sais pas !', visage: (t) => ({ moue: 0.6, hausse: 0.9, ouvert: parle(t, 0.05) }),
      corps: (t) => { const k = palier(t, 0.1, 0.5, 1.7, 2.3); return deux(t, 2.4, { p: [31, 58 + 5 * k, 20], f: [0.8, 0.15, 0.55], n: [0, 1, 0.1], d: 0.12, c: [0.3, -1, -0.2] }, { tete: [-2, 0, 13 * k], dos: [-2, 0, -3 * k], bassin: [0, 1.5 * k - 1, 0] }); },
    },
    CestSuper: {
      duree: 2.4, mot: "C'est super !", visage: { ...RIRE, ouvert: 0.55 },
      corps: (t) => { const s = abs(onde(t, 0.85)); return deux(t, 2.4, { p: [17, 66 + s * 3, 33], f: [-0.4, 0.05, 0.9], n: [-0.95, 0, -0.35], d: [0, 1, 1, 1, 1], c: [1, -0.7, -0.2] }, { saut: s * 7, tete: [-5, 0, onde(t, 0.85) * 7] }); },
    },
    Attends: { // la paume en avant : stop
      duree: 2.2, mot: 'Attends !', visage: (t) => ({ hausse: 0.7, ouvert: parle(t, 0.2), sourire: 0.3 }),
      corps: (t) => { const r = sin(min(1, t / 0.5) * PI); return main(t, 2.2, { p: [10, 72, 37 + r * 3], f: [0, 1, -0.12], n: [0, 0, 1], d: 0.02, c: [1, -0.6, 0] }, { tete: [2, 0, 0], dos: [4, 6, 0], bassin: [0, -1, 1.5 * r] }); },
    },
    // ---------- inviter
    ViensIci: { // la main appelle
      duree: 2.6, mot: 'Viens avec moi !', visage: (t) => ({ ...JOIE, ouvert: parle(t, 0.3) }),
      corps: (t) => { const b = (1 - cos(t * 2 * PI * 1.5)) / 2; return main(t, 2.6, { p: [15 - b * 4, 60 + b * 9, 36 - b * 8], f: [-0.15, 0.25 + b * 0.8, 1 - b * 0.9], n: [0, 1 - b * 0.8, -0.3 - b * 0.7], d: 0.1 + b * 0.35, c: [1, -1, 0] }, { tete: [-4 + b * 5, 0, 7], dos: [3 - b * 5, -8, 0] }); },
    },
    OnYVa: {
      duree: 2.2, mot: 'On y va !', visage: { ...JOIE, ouvert: 0.6 },
      corps: (t) => { const k = palier(t, 0.35, 0.7, 1.6, 2.1); return { D: vers(PENDANT, vers({ ...POING_HAUT, p: [14, 62, 24] }, { p: [31, 84, 22], f: [0.55, 0.65, 0.55], n: [-0.5, -0.4, 0.7], d: DOIGTS[0], c: [1, -0.5, 0] }, k), palier(t, 0, 0.3, 1.8, 2.2)), G: HANCHE, tete: [-6 * k, -16 * k, 0], dos: [-3 * k, -10 * k, 5 * k], bassin: [0, -2 + 2 * k, 0], piedG: 10 * k }; },
    },
    OnJoue: { // il fait rebondir un ballon
      duree: 2.4, mot: 'On joue ?', visage: (t) => ({ sourire: 1, hausse: 0.6, ouvert: parle(t, 0.25) }),
      corps: (t) => { const b = (1 + cos(t * 2 * PI * 1.7)) / 2; return main(t, 2.4, { p: [19, 40 + b * 13, 27], f: [-0.1, -0.15, 1], n: [0, -1, 0], d: 0.25, c: [1, -0.5, -0.5] }, { tete: [9 - b * 5, 0, 6], dos: [9, 0, 0], bassin: [0, -4 + b * 2, 0] }); },
    },
    CopainCopain: { // les deux index se rapprochent
      duree: 2.8, mot: 'On devient copains ?', visage: (t) => ({ sourire: 0.9, hausse: 0.6, ouvert: parle(t) }),
      corps: (t) => { const e = 1 - palier(t, 0.7, 1.1, 2, 2.3) + 0.12 * abs(onde(t, 1.4)); return deux(t, 2.8, { p: [9 + e * 12, 59, 30], f: [-0.95, 0.1, 0.25], n: [0, 0, -1], d: DOIGTS[0], c: [1, -0.4, 0] }, { tete: [3, 0, onde(t, 0.7) * 8], bassin: [onde(t, 0.7) * 1.5, -0.5, 0] }); },
    },
    TapeLa: { // le poing contre le poing
      duree: 2.2, mot: 'Tape là !', visage: { ...JOIE, ouvert: 0.5 },
      corps: (t) => { const r = palier(t, 0.8, 0.98, 1, 1.35); return main(t, 2.2, { p: [11, 60, 28 + r * 10], f: [-0.15, 0, 1], n: [0, -1, 0], d: 1, c: [1, -0.6, -0.3] }, { tete: [-2, 0, 5], dos: [3 + 5 * r, 10 * r, 0] }); },
    },
    // ---------- dire comment on va
    JaiFaim: { // il se frotte le ventre
      duree: 2.6, mot: "J'ai faim !", visage: (t) => ({ sourire: 0.6, ouvert: parle(t, 0.1), langue: 0.7 * palier(t, 1.3, 1.5, 2, 2.2) }),
      corps: (t) => { const a = t * 2 * PI * 1.3; return main(t, 2.6, { p: [4 + sin(a) * 5, 47 + cos(a) * 4, 25], f: [-1, 0.05, 0], n: [0, 0, -1], d: 0.08, c: [1, -0.4, 0.2] }, { tete: [9, 0, 6], dos: [-3, 0, 0] }); },
    },
    JaiSoif: { // il boit un verre
      duree: 2.8, mot: "J'ai soif !", visage: (t) => ({ sourire: 0.4, ouvert: parle(t, 0.1) * (1 - palier(t, 1, 1.2, 1.9, 2.1)), rond: 0.8 * palier(t, 1, 1.2, 1.9, 2.1) }),
      corps: (t) => { const k = palier(t, 0.7, 1.15, 1.9, 2.3); return main(t, 2.8, vers({ p: [13, 58, 32], f: [-0.7, 0.2, 0.6], n: [-0.7, 0, -0.7], d: [0.3, 0.6, 0.6, 0.6, 0.6], c: [1, -0.5, 0] }, { tete: true, p: [6, 72, 37], f: [-0.75, 0.5, -0.1], n: [-0.3, 0.1, -1], d: [0.3, 0.6, 0.6, 0.6, 0.6], c: [1, -0.1, 0] }, k), { tete: [-17 * k, 0, 0], dos: [-5 * k, 0, 0] }); },
    },
    JaiFroid: { // il se frotte les bras en grelottant
      duree: 2.6, mot: "Brrr, j'ai froid !", visage: (t) => ({ peine: 0.6, etire: 0.7, ouvert: 0.12 + 0.12 * onde(t, 8) }),
      corps: (t) => { const f = onde(t, 2.2), g = onde(t, 9) * 0.8; return deux(t, 2.6, { p: [-9, 56 + f * 4, 21], f: [-0.8, 0.45, -0.3], n: [-0.35, 0, -0.95], d: 0.15, c: [0.8, -0.8, 0.3] }, { tete: [9, g, 0], dos: [6, g, 0], bassin: [g * 0.6, -2.5, 0] }); },
    },
    JaiChaud: { // il s'évente
      duree: 2.6, mot: "J'ai chaud !", visage: (t) => ({ ouvert: 0.35 + 0.15 * onde(t, 3), langue: 0.4, peine: 0.5, hautG: 0.3, hautD: 0.3 }),
      corps: (t) => { const b = onde(t, 3.2); return main(t, 2.6, { p: [19 + b * 3, 74, 27], f: [-0.25 + b * 0.35, 1, 0], n: [-0.8, 0, -0.6 - b * 0.2], d: 0.04, c: [1, -0.8, 0] }, { tete: [-7, 0, 9], dos: [-4, 0, 3] }); },
    },
    JaiPeur: {
      duree: 2.4, mot: "Oh, j'ai peur !", visage: (t) => ({ peine: 1, hausse: 1, ouvert: 0.4 + 0.12 * onde(t, 7), rond: 0.4 }),
      corps: (t) => { const g = onde(t, 8) * 0.7, k = palier(t, 0, 0.35, 1.8, 2.3); return deux(t, 2.4, { tete: true, p: [9, 66, 32], f: [-0.45, 0.85, 0.1], n: [-0.2, 0, -1], d: 0.35, c: [0.7, -1, 0] }, { tete: [4, g * 2, 0], dos: [-9 * k, g, 0], bassin: [g * 0.5, -4 * k, -3 * k] }); },
    },
    JaiGagne: { // les deux poings en l'air, puis il se trémousse
      duree: 2.8, mot: "J'ai gagné !", visage: { ...RIRE, ouvert: 0.8 },
      corps: (t) => { const b = onde(t, 1.8), s = abs(onde(t, 0.9)), k = palier(t, 0, 0.3, 2.3, 2.8); return { G: vers(PENDANT, { ...POING_HAUT, p: [25, 92 + b * 6, 12] }, k), D: vers(PENDANT, { ...POING_HAUT, p: [25, 92 - b * 6, 12] }, k), tete: [-6, 0, b * 8], dos: [0, 0, b * 7 * k], bassin: [b * 2.5 * k, -1, 0], saut: s * 5 * k }; },
    },
    BonneNuit: { // la joue sur les mains jointes
      duree: 3, mot: 'Bonne nuit !', visage: (t) => { const f = palier(t, 0.9, 1.4, 2.4, 2.8); return { sourire: 0.8, hautG: f, hautD: f, ouvert: parle(t, 0.05) * (1 - f) }; },
      corps: (t) => { const k = palier(t, 0, 0.5, 2.4, 3); return { G: vers(PENDANT, { tete: true, p: [23, 70, 13], f: [-0.15, 0.85, 0.35], n: [-0.95, 0.25, -0.1], d: 0.08, c: [1, -1, 0] }, k), D: vers(PENDANT, { tete: true, p: [-25, 69, 14], f: [0.15, 0.85, 0.35], n: [-0.95, -0.2, 0.1], d: 0.08, c: [0.6, -1, 0.5] }, k), tete: [6 * k, 0, 17 * k], dos: [3 * k, 0, 5 * k] }; },
    },
    // ---------- montrer, écouter
    Ecoute: { // la main derrière l'oreille
      duree: 2.6, mot: "Je t'écoute !", visage: (t) => ({ sourire: 0.6, hausse: 0.8, ouvert: parle(t, 0.05) }),
      corps: (t) => main(t, 2.6, { tete: true, p: [25, 73, 14], f: [0.05, 0.95, 0.3], n: [-0.35, 0, 1], d: 0.22, c: [1, -0.4, -0.2] }, { tete: [2, 16, 12], dos: [6, 10, 6], bassin: [0, -1, 1] }),
    },
    Regarde: { // la main en visière
      duree: 2.6, mot: 'Regarde là-bas !', visage: (t) => ({ sourire: 0.6, hausse: 0.6, ouvert: parle(t, 0.15) }),
      corps: (t) => { const b = onde(t, 0.42); return main(t, 2.6, { tete: true, p: [9, 90, 31], f: [-0.95, 0.12, 0.2], n: [0, -1, -0.15], d: 0.04, c: [1, 0.1, 0] }, { tete: [0, b * 24, 0], dos: [5, b * 10, 0] }); },
    },
    Telephone: {
      duree: 2.6, mot: 'Allô ?', visage: (t) => ({ sourire: 0.8, hausse: 0.4, ouvert: parle(t, 0.15) }),
      corps: (t) => main(t, 2.6, { tete: true, p: [24, 73, 14], f: [-0.1, 1, 0.15], n: [-1, 0, 0.1], d: [0, 1, 1, 1, 0], c: [1, -0.8, 0] }, { tete: [0, 0, -9 + onde(t, 0.8) * 3], dos: [0, 0, -3], bassin: [onde(t, 0.8), -0.5, 0] }),
    },
    // ---------- s'amuser
    Robot: {
      duree: 3.2, mot: 'Bip, bip ! Je suis un robot !', visage: (t) => ({ etire: 0.5, ouvert: 0.35 * (onde(t, 2.5) > 0 ? 1 : 0) }),
      corps: (t) => { const p = Math.floor(t / 0.55), k = doux((t / 0.55 - p) / 0.35), s = (i) => (i % 2 ? 1 : -1), b = s(p - 1) + (s(p) - s(p - 1)) * k, e = palier(t, 0, 0.35, 2.8, 3.2), h = (q) => ({ p: [21, 56 + q * 16, 27], f: [0, q * 0.95, 1 - abs(q) * 0.6], n: [-1, 0, 0], d: 0, c: [0.6, -1, -0.3] }); return { G: vers(PENDANT, h(b), e), D: vers(PENDANT, h(-b), e), tete: [0, b * 18 * e, 0], dos: [0, -b * 9 * e, 0], bassin: [0, -1.5 * e * abs(b), 0] }; },
    },
    Avion: {
      duree: 3, mot: 'Je vole !', visage: { ...RIRE, ouvert: 0.6 },
      corps: (t) => { const b = onde(t, 0.67), k = palier(t, 0, 0.45, 2.5, 3); return { G: vers(PENDANT, { p: [42, 66 + b * 9, 7], f: [1, b * 0.3, 0], n: [0, -1, 0.1], d: 0.03, c: [0, -1, -0.4] }, k), D: vers(PENDANT, { p: [42, 66 - b * 9, 7], f: [1, -b * 0.3, 0], n: [0, -1, 0.1], d: 0.03, c: [0, -1, -0.4] }, k), tete: [-10 * k, 0, -b * 8], dos: [15 * k, 0, -b * 15], bassin: [0, -3 * k + abs(b), 0] }; },
    },
    SuperHeros: { // une main sur la hanche, l'autre poing vers le ciel
      duree: 2.6, mot: 'Super-héros !', visage: { sourire: 0.8, fronce: 0.35, ouvert: 0.4 },
      corps: (t) => { const k = palier(t, 0.35, 0.6, 2.1, 2.6), r = sin(min(1, max(0, (t - 0.35) / 0.5)) * PI); return { D: vers(PENDANT, vers({ ...POING_HAUT, p: [13, 56, 24] }, { ...POING_HAUT, p: [18, 104, 17] }, k), palier(t, 0, 0.3, 2.2, 2.6)), G: HANCHE, tete: [-9 * k, -10 * k, 0], dos: [-5 * k, -8 * k, 0], saut: r * 9 }; },
    },
    Guitare: {
      duree: 3, mot: 'Du rock !', visage: (t) => ({ ...JOIE, ouvert: 0.4 + 0.3 * onde(t, 1.7), langue: 0.4 }),
      corps: (t) => { const b = onde(t, 3.4), k = palier(t, 0, 0.4, 2.5, 3); return { D: vers(PENDANT, { p: [6, 44 + b * 6, 27], f: [-0.7, -0.5, 0.2], n: [0, 0, -1], d: 0.5, c: [1, -0.1, 0] }, k), G: vers(PENDANT, { p: [30, 62 + onde(t, 0.6) * 2, 24], f: [-0.3, 0.75, 0.5], n: [-0.4, 0.4, -0.8], d: 0.6, c: [0.5, -1, 0] }, k), tete: [8 + onde(t, 1.7) * 9, 8, 0], dos: [-4, 0, -6], bassin: [0, onde(t, 1.7) - 2, 0] }; },
    },
    TirAuBut: { // il arme sa jambe et tire
      duree: 2, mot: 'But !', visage: (t) => ({ sourire: 0.6 + 0.4 * monte(t, 0.9, 1.2), fronce: 0.4 * (1 - monte(t, 0.8, 1)), ouvert: 0.7 * monte(t, 0.85, 1.05) }),
      corps: (t) => {
        const arme = palier(t, 0.1, 0.5, 0.5, 0.72), tir = palier(t, 0.52, 0.76, 0.9, 1.35), k = palier(t, 0, 0.35, 1.6, 2);
        return { G: vers(PENDANT, { ...OUVERTE, p: [36, 60 + tir * 6, 10 + tir * 10] }, k), D: vers(PENDANT, { ...OUVERTE, p: [35, 58, 6 - tir * 12] }, k), tirD: [2 * tir, 8 * arme + 15 * tir, -17 * arme + 27 * tir], piedD: -20 * arme + 18 * tir, tete: [5 - 8 * tir, 0, 0], dos: [8 * arme - 12 * tir, 14 * tir - 10 * arme, 0], bassin: [1.5 * k, -2.5 * k, -2 * tir] };
      },
    },
    CoupDeRaquette: { // le bras part en arrière et frappe
      duree: 1.9, mot: 'Et hop !', visage: (t) => ({ sourire: 0.8, ouvert: 0.5 * palier(t, 0.6, 0.75, 1.1, 1.4), fronce: 0.3 * (1 - monte(t, 0.6, 0.8)) }),
      corps: (t) => {
        const a = palier(t, 0.05, 0.45, 0.5, 0.74), f = monte(t, 0.5, 0.78), k = palier(t, 0, 0.3, 1.4, 1.9);
        return { D: vers(PENDANT, vers({ p: [37, 60, 0], f: [0.75, 0.45, -0.3], n: [0.2, 0, 1], d: [0.5, 0.95, 0.95, 0.95, 0.95], c: [0.5, -1, -0.4] }, { p: [-3, 78, 33], f: [-0.7, 0.6, 0.35], n: [-0.6, -0.2, -0.6], d: [0.5, 0.95, 0.95, 0.95, 0.95], c: [1, -0.4, 0.2] }, f), k), G: vers(PENDANT, { ...OUVERTE, p: [28, 60, 24] }, k), tete: [0, 8 * a - 6 * f * k, 0], dos: [4 * k, -22 * a + 20 * f * k, 0], bassin: [0, -3 * k, 2 * f * k] };
      },
    },
    // ---------- la politesse, suite
    CoucouCache: { // les mains devant les yeux, puis coucou !
      duree: 2.8, mot: "Coucou, c'est moi !", visage: (t) => ({ ...JOIE, hautG: 1 - monte(t, 0.95, 1.1), hautD: 1 - monte(t, 0.95, 1.1), ouvert: 0.7 * palier(t, 1, 1.2, 2, 2.5) }),
      corps: (t) => { const o = monte(t, 0.95, 1.25), k = palier(t, 0, 0.35, 2.3, 2.8), b = onde(t, 2) * o; return { mains: vers(PENDANT, vers({ tete: true, p: [6, 87, 33], f: [-0.25, 1, 0], n: [0, 0, -1], d: 0.03, c: [1, -0.8, 0] }, { tete: true, p: [27 + b * 2, 86, 24], f: [0.45, 1, 0.1], n: [0, 0, 1], d: 0.02, c: [1, -0.7, 0] }, o), k), tete: [10 * (1 - o) * k - 5 * o * k, 0, b * 6], dos: [7 * (1 - o) * k, 0, b * 2], bassin: [0, -3 * (1 - o) * k, 0], saut: 6 * sin(min(1, max(0, (t - 0.95) / 0.4)) * PI) }; },
    },
    Gateau: { // il tient le gâteau et souffle les bougies
      duree: 3, mot: 'Joyeux anniversaire !', visage: (t) => { const f = palier(t, 1.1, 1.3, 2, 2.2); return { sourire: 1 - f, rond: f, ouvert: 0.35 * f + parle(t) * (1 - f), hausse: 0.6, joues: f }; },
      corps: (t) => { const prend = palier(t, 0.6, 1.1, 1.2, 1.5), f = palier(t, 1.1, 1.4, 2, 2.4); return deux(t, 3, { p: [11, 50, 34], f: [-0.2, 0.05, 1], n: [-0.25, 1, 0], d: 0.12, c: [0.8, -1, -0.2] }, { tete: [-9 * prend + 15 * f, 0, 0], dos: [-6 * prend + 12 * f, 0, 0], bassin: [0, -1.5 * f, 0] }); },
    },
    Manger: { // une cuillère, puis encore une
      duree: 2.8, mot: 'Bon appétit !', visage: (t) => { const m = max(0, onde(t, 1, -0.25)); return { sourire: 0.8, ouvert: 0.65 * m, langue: 0.3 * m, hausse: 0.4 }; },
      corps: (t) => { const m = (1 + onde(t, 1, -0.25)) / 2, k = palier(t, 0, 0.35, 2.4, 2.8); return { D: vers(PENDANT, vers({ p: [9, 45, 30], f: [-0.5, -0.2, 0.85], n: [-0.6, -0.4, -0.5], d: [0.4, 0.75, 0.85, 0.9, 0.9], c: [1, -0.4, 0] }, { p: [9, 72, 34], f: [-0.85, 0.4, -0.1], n: [-0.3, 0.2, -1], d: [0.4, 0.75, 0.85, 0.9, 0.9], c: [1, -0.2, 0] }, m), k), G: vers(PENDANT, { p: [6, 43, 30], f: [-0.5, 0, 0.9], n: [-0.2, 1, 0], d: 0.3, c: [1, -0.6, 0] }, k), tete: [8 - 6 * m, 0, 4], dos: [4 * (1 - m), 0, 0] }; },
    },
    // ---------- répondre, suite
    JaiCompris: { // le poing dans la paume : j'y suis !
      duree: 2.4, mot: "Ah, j'ai compris !", visage: (t) => { const k = monte(t, 0.6, 0.8); return { sourire: 0.3 + 0.7 * k, hausse: 0.9 * k, ouvert: parle(t, 0.1) + 0.2 * k }; },
      corps: (t) => { const h = palier(t, 0.25, 0.55, 0.62, 0.78), k = palier(t, 0, 0.35, 1.9, 2.4); return { G: vers(PENDANT, { p: [3, 52, 31], f: [-0.6, 0.1, 0.8], n: [-0.1, 1, 0], d: 0.08, c: [1, -0.6, 0] }, k), D: vers(PENDANT, { p: [-1, 57 + 13 * h, 31], f: [-0.5, 0, 0.85], n: [-0.8, -0.3, -0.2], d: 1, c: [1, -0.3, 0] }, k), tete: [6 - 12 * monte(t, 0.7, 0.9) * k, 0, 6 * k], dos: [4 * h, 0, 0], saut: 4 * sin(min(1, max(0, (t - 0.75) / 0.35)) * PI) }; },
    },
    SeGratterLaTete: {
      duree: 2.6, mot: "Je n'ai pas compris.", visage: (t) => ({ moue: 0.5, fronce: 0.35, peine: 0.4, ouvert: parle(t, 0.05) }),
      corps: (t) => { const g = onde(t, 4) * 1.6; return main(t, 2.6, { tete: true, p: [15 + g, 101, 12], f: [-0.7, 0.45, -0.2], n: [-0.5, -0.85, 0], d: [0.2, 0.45, 0.45, 0.5, 0.5], c: [1, 0.1, 0] }, { tete: [4, -8, 12], dos: [0, -4, 3], bassin: [0, -0.8, 0] }); },
    },
    AppelerAide: { // les deux bras font signe
      duree: 2.6, mot: "Tu peux m'aider ?", visage: (t) => ({ peine: 0.6, hausse: 0.8, ouvert: parle(t, 0.2) }),
      corps: (t) => { const b = onde(t, 1.5); return deux(t, 2.6, { p: [31 + b * 6, 96, 12], f: [0.25 + b * 0.5, 1, 0.1], n: [0, 0, 1], d: 0.04, c: [1, 0, 0] }, { tete: [-6, 0, 0], dos: [-3, 0, onde(t, 0.75) * 4], bassin: [0, abs(b) * 1.6 - 1, 0] }); },
    },
    // ---------- jouer, suite
    CacheYeux: { // il compte, les yeux cachés, et regarde un peu
      duree: 3, mot: 'Je me cache !', visage: (t) => { const r = palier(t, 1.7, 1.9, 2.3, 2.5); return { sourire: 0.6 + 0.4 * r, hautG: 1 - r, hautD: 1, ouvert: parle(t, 0.1) }; },
      corps: (t) => { const k = palier(t, 0, 0.4, 2.5, 3), r = palier(t, 1.7, 1.9, 2.3, 2.5), h = { tete: true, p: [6, 87, 33], f: [-0.3, 1, 0], n: [0, 0, -1], d: 0.03, c: [1, -0.8, 0] }; return { D: vers(PENDANT, h, k), G: vers(PENDANT, vers(h, { ...h, p: [17, 84, 30], f: [0.15, 1, 0] }, r), k), tete: [9 * k, -10 * r, 5 * r], dos: [9 * k, 0, 0], bassin: [0, -2.5 * k, 0] }; },
    },
    Courir: { // sur place, genoux hauts
      duree: 2.4, mot: 'Attrape-moi !', visage: (t) => ({ ...JOIE, ouvert: parle(t, 0.35) }),
      corps: (t) => { const k = palier(t, 0, 0.3, 2, 2.4), b = onde(t, 2.5), h = (q) => ({ p: [19, 54 + q * 10, 14 + q * 13], f: [-0.15, 0.35 + q * 0.3, 0.9], n: [-1, 0, 0], d: 0.85, c: [0.5, -0.6, -0.9] }); return { G: vers(PENDANT, h(-b), k), D: vers(PENDANT, h(b), k), tirG: [0, 15 * max(0, b) * k, 7 * b * k], tirD: [0, 15 * max(0, -b) * k, -7 * b * k], piedG: 18 * max(0, -b) * k, piedD: 18 * max(0, b) * k, dos: [8 * k, b * 9 * k, 0], tete: [-6 * k, -b * 6 * k, 0], bassin: [0, (abs(b) * 2.2 - 1.5) * k, 0] }; },
    },
    Danser: { // le doigt en haut, puis en bas : disco !
      duree: 3.2, mot: 'On danse !', visage: { ...RIRE, ouvert: 0.5 },
      corps: (t) => { const k = palier(t, 0, 0.35, 2.8, 3.2), b = onde(t, 0.94), m = doux((b + 1) / 2), r = onde(t, 1.88), haut = { p: [31, 100, 13], f: [0.4, 1, 0.15], n: [-0.3, 0, 1], d: DOIGTS[0], c: [1, -0.2, 0] }, bas = { p: [-7, 42, 28], f: [-0.75, -0.6, 0.3], n: [0, 0, -1], d: DOIGTS[0], c: [1, -0.3, 0] }; return { D: vers(PENDANT, vers(bas, haut, m), k), G: vers(PENDANT, HANCHE, k), dos: [0, b * -7 * k, b * 8 * k], tete: [-6 * m * k, -b * 9 * k, b * 6 * k], bassin: [-b * 4 * k, (abs(r) * 2 - 2) * k, 0] }; },
    },
    Sauter: { // trois grands sauts, bras et jambes écartés
      duree: 2.6, mot: 'Saute avec moi !', visage: { ...RIRE, ouvert: 0.65 },
      corps: (t) => { const k = palier(t, 0.1, 0.35, 2.2, 2.6), u = (t - 0.2) * 1.25, s = abs(sin(u * PI)) * k, e = doux(s); return { mains: vers(PENDANT, vers({ p: [24, 42, 14], f: [0.2, -0.9, 0.3], n: [-1, 0, 0], d: 0.2, c: [0.6, -0.4, -0.7] }, { p: [35, 98, 10], f: [0.45, 1, 0.05], n: [0, 0, 1], d: 0.03, c: [1, 0, 0] }, e), k), tirG: [9 * e, 0, 0], tirD: [9 * e, 0, 0], saut: s * 15, bassin: [0, -5 * (1 - s) * k, 0], tete: [-7 * e, 0, 0], dos: [6 * (1 - e) * k, 0, 0] }; },
    },
    CordeASauter: { // les poignets tournent, les pieds sautent
      duree: 2.8, mot: 'La corde à sauter !', visage: { ...JOIE, ouvert: 0.4 },
      corps: (t) => { const k = palier(t, 0, 0.3, 2.4, 2.8), a = t * 2 * PI * 1.8, s = max(0, sin(a)); return { mains: vers(PENDANT, { p: [33 + cos(a) * 3, 47 + sin(a) * 4, 15 + cos(a) * 3], f: [0.75, -0.1, 0.6], n: [-0.3, -0.8, 0.3], d: 0.9, c: [0.3, -0.7, -0.9] }, k), saut: s * 8 * k, bassin: [0, -1.5 * (1 - s) * k, 0], tete: [-3, 0, 0], dos: [2, 0, 0] }; },
    },
    TirBasket: { // il plie, saute, et le poignet se casse
      duree: 2.4, mot: 'Et hop, panier !', visage: (t) => ({ sourire: 0.5 + 0.5 * monte(t, 1.2, 1.5), hausse: 0.6, ouvert: parle(t, 0.1) + 0.3 * monte(t, 1.2, 1.4) }),
      corps: (t) => { const k = palier(t, 0, 0.3, 1.9, 2.4), l = monte(t, 0.55, 0.95), pli = palier(t, 0.2, 0.55, 0.6, 0.8), c = monte(t, 0.88, 1.02); return { D: vers(PENDANT, vers({ p: [9, 62, 28], f: [-0.1, 0.85, 0.3], n: [-0.35, 0.2, 1], d: 0.2, c: [0.8, -1, 0] }, { p: [24, 104, 18], f: [0, 1 - 1.3 * c, 0.3 + 0.8 * c], n: [0, -0.3 - 0.6 * c, 1 - 0.7 * c], d: 0.12, c: [1, -0.3, 0] }, l), k), G: vers(PENDANT, vers({ p: [9, 61, 30], f: [-0.1, 1, 0.3], n: [-1, 0, 0], d: 0.15, c: [1, -0.8, 0] }, { p: [31, 88, 20], f: [0.1, 1, 0.2], n: [-1, 0, 0], d: 0.1, c: [1, -0.4, 0] }, l), k), saut: 11 * sin(min(1, max(0, (t - 0.65) / 0.55)) * PI), bassin: [0, -6 * pli, 0], tete: [-11 * k, 0, 0], dos: [8 * pli - 4 * l * k, 0, 0] }; },
    },
    Depart: { // à vos marques…
      duree: 3, mot: 'À vos marques, prêts, partez !', visage: (t) => ({ fronce: 0.5 * (1 - monte(t, 1.9, 2.1)), sourire: 0.5 + 0.5 * monte(t, 1.9, 2.1), ouvert: parle(t, 0.15) }),
      corps: (t) => { const k = palier(t, 0, 0.5, 2.6, 3), p = monte(t, 1.9, 2.15), h = (av) => ({ p: [18, av ? 58 : 48, av ? 28 : -2], f: [-0.1, av ? 0.6 : -0.3, av ? 0.7 : -0.6], n: [-1, 0, 0], d: 0.85, c: [0.5, -0.5, -0.9] }); return { G: vers(PENDANT, vers(h(true), h(false), p), k), D: vers(PENDANT, vers(h(false), h(true), p), k), tirG: [0, 0, 9 * k], tirD: [0, 13 * p * k, (-9 + 20 * p) * k], piedD: -14 * (1 - p) * k, dos: [(17 - 9 * p) * k, 0, 0], tete: [(-13 + 6 * p) * k, 0, 0], bassin: [0, (-7 + 6 * p) * k, 2 * p] }; },
    },
    // ---------- dire comment on va, suite
    MalAuVentre: {
      duree: 2.8, mot: "J'ai mal au ventre…", visage: (t) => ({ peine: 1, triste: 0.5, ouvert: parle(t, 0.05), hautG: 0.35, hautD: 0.35 }),
      corps: (t) => { const b = onde(t, 0.7); return deux(t, 2.8, { ...VENTRE, p: [3, 46, 23] }, { tete: [13, 0, 8 + b * 4], dos: [15, 0, b * 4], bassin: [b, -3, -2] }); },
    },
    Respirer: { // les bras montent avec l'air, redescendent avec le souffle
      duree: 4, mot: 'Je respire, tout va bien.', visage: (t) => { const i = palier(t, 0.3, 1.6, 1.9, 3.3); return { sourire: 0.7, hautG: 0.95 * palier(t, 0.4, 0.9, 3.1, 3.6), hautD: 0.95 * palier(t, 0.4, 0.9, 3.1, 3.6), rond: 0.6 * palier(t, 1.9, 2.2, 3, 3.3), ouvert: 0.2 * palier(t, 1.9, 2.2, 3, 3.3) + 0.05 * i }; },
      corps: (t) => { const i = palier(t, 0.3, 1.7, 1.9, 3.5), k = palier(t, 0, 0.5, 3.4, 4); return { mains: vers(PENDANT, { p: [12 + 12 * i, 41 + 33 * i, 27 - 6 * i], f: [-0.75 + i * 0.5, 0.1, 0.6], n: [0, i > 0.5 && t < 1.9 ? 1 : 1, 0], d: 0.1, c: [1, -0.6, -0.2] }, k), dos: [-6 * i, 0, 0], tete: [-7 * i, 0, 0], bassin: [0, 1.6 * i - 0.8, 0] }; },
    },
    // ---------- à l'école
    Ecrire: { // une feuille dans une main, le crayon dans l'autre
      duree: 3, mot: "J'écris mon prénom.", visage: (t) => ({ sourire: 0.5, langue: 0.5 * palier(t, 0.6, 0.9, 2.2, 2.5), ouvert: parle(t, 0.05), hautG: 0.2, hautD: 0.2 }),
      corps: (t) => { const k = palier(t, 0, 0.4, 2.5, 3), u = (t % 1.5) / 1.5; return { G: vers(PENDANT, { p: [4, 50, 30], f: [-0.75, 0.2, 0.6], n: [-0.1, 0.9, -0.4], d: 0.08, c: [1, -0.7, 0] }, k), D: vers(PENDANT, { p: [5 - u * 8 + 4, 57 + onde(t, 3.2) * 1.5, 31], f: [-0.55, -0.45, 0.6], n: [-0.6, -0.3, -0.5], d: [0.55, 0.6, 0.7, 0.9, 0.95], c: [1, -0.3, 0] }, k), tete: [15 * k, -4 * u, 5 * k], dos: [6 * k, 0, 0] }; },
    },
    CEstMoi: { // le pouce vers soi, tout fier
      duree: 2.4, mot: "C'est moi qui l'ai fait !", visage: (t) => ({ sourire: 1, hausse: 0.5, ouvert: parle(t, 0.15), hautG: 0.25, hautD: 0.25 }),
      corps: (t) => { const c = abs(onde(t, 1)) * palier(t, 0.4, 0.6, 1.6, 1.9); return main(t, 2.4, { p: [9, 59, 27 - c * 3], f: [-0.95, 0.1, 0.2], n: [0.05, -0.95, -0.2], d: [0, 1, 1, 1, 1], c: [1, 0, 0] }, { tete: [-8, 0, 5], dos: [-7, 0, 0], bassin: [0, 0.6, 1] }); },
    },
    // ---------- imiter, suite
    Lion: { // les griffes en avant
      duree: 2.8, mot: 'Grrr ! Je suis un lion !', visage: (t) => ({ fronce: 0.8, etire: 0.6, ouvert: 0.35 + 0.55 * palier(t, 0.4, 0.6, 1.2, 1.6) }),
      corps: (t) => { const r = palier(t, 0.3, 0.55, 1.1, 1.5), g = onde(t, 1.6); return deux(t, 2.8, { p: [19, 74 - g * 2, 27 + r * 8], f: [0, 0.85, 0.6], n: [0, -0.5, 1], d: [0.4, 0.55, 0.55, 0.55, 0.55], c: [1, -0.3, 0] }, { tete: [-7 * r, 0, g * 5], dos: [9 * r + 3, g * 5, 0], bassin: [0, -3, 2 * r] }); },
    },
    Singe: { // il se gratte sous les bras en se balançant
      duree: 2.8, mot: 'Ouh ouh, ah ah !', visage: (t) => ({ rond: 0.6 * max(0, onde(t, 1.2)), etire: 0.5 * max(0, -onde(t, 1.2)), ouvert: 0.3 + 0.35 * abs(onde(t, 2.4)), hausse: 0.8 }),
      corps: (t) => { const b = onde(t, 1.2), g = onde(t, 4) * 2; return deux(t, 2.8, { p: [18, 50 + g, 12], f: [-0.7, 0.65, -0.1], n: [-0.8, -0.2, -0.4], d: 0.55, c: [1, 0.25, 0] }, { tete: [5, 0, b * 9], dos: [10, 0, b * 9], bassin: [b * 3, -6 + abs(b) * 2, 0], saut: abs(b) * 3 }); },
    },
    Poule: { // les coudes battent, la tête picore
      duree: 2.8, mot: 'Cot cot, codec !', visage: (t) => ({ rond: 0.5, ouvert: 0.45 * max(0, onde(t, 2.4)), hausse: 0.9 }),
      corps: (t) => { const b = onde(t, 2.2), p = max(0, onde(t, 1.1)); return deux(t, 2.8, { p: [15 + b * 1.5, 59 + b * 3, 15], f: [-0.75, -0.1, 0.4], n: [-0.4, -0.8, -0.2], d: 0.85, c: [1, 0.35 + b * 0.7, -0.2] }, { tete: [-6 + 24 * p, 0, 0], dos: [6 + 9 * p, 0, 0], bassin: [0, -4 - 2 * p, -1] }); },
    },
    Grenouille: { // accroupi, puis un grand bond
      duree: 2.8, mot: 'Coâ, coâ !', visage: (t) => ({ etire: 0.9, ouvert: 0.5 * max(0, onde(t, 1.4)), hausse: 0.8 }),
      corps: (t) => { const k = palier(t, 0, 0.35, 2.4, 2.8), u = max(0, sin((t - 0.35) * PI * 1.1)), s = u * u * k; return { mains: vers(PENDANT, { p: [17 + s * 14, 33 + s * 42, 27 - s * 6], f: [0.25, -0.5 + s * 1.3, 0.8], n: [0, -0.8 + s * 0.4, 0.5], d: 0.03, c: [1, -0.1, -0.2] }, k), tirG: [6 * k, 0, 0], tirD: [6 * k, 0, 0], bassin: [0, -13 * (1 - s) * k, -2 * k], saut: 17 * s, dos: [15 * (1 - s) * k, 0, 0], tete: [-15 * (1 - s) * k, 0, 0] }; },
    },
    Lapin: { // les mains en grandes oreilles, et il sautille
      duree: 2.6, mot: 'Hop hop, un petit lapin !', visage: (t) => ({ ...JOIE, moue: 0.3 * max(0, onde(t, 4)), ouvert: parle(t, 0.1) }),
      corps: (t) => { const s = abs(onde(t, 1.1)), p = max(0, onde(t, 2.2)); return deux(t, 2.6, { tete: true, p: [9, 109, 10], f: [0.12, 1, -0.05 + p * 0.25], n: [0, 0, 1], d: [0.9, p * 0.35, p * 0.35, 0.9, 0.9], c: [1, 0.1, 0] }, { saut: s * 9, bassin: [0, -2 * (1 - s), 0], tete: [0, 0, onde(t, 1.1) * 6] }); },
    },
    Fantome: { // les bras flottent devant
      duree: 3, mot: 'Bouh, un fantôme !', visage: (t) => ({ rond: 0.8, ouvert: 0.4 + 0.3 * onde(t, 1), hausse: 1 }),
      corps: (t) => { const b = onde(t, 0.67), g = onde(t, 1.33); return deux(t, 3, { p: [21, 66 + g * 4, 37], f: [0.05, -0.55 + g * 0.35, 0.8], n: [0, -0.8, -0.55], d: 0.12, c: [1, 0, 0] }, { tete: [-3, 0, b * 11], dos: [4, b * 7, b * 6], bassin: [b * 4, g * 1.4 - 1, 0] }); },
    },
    Magicien: { // la baguette tourne, puis pointe
      duree: 2.8, mot: 'Abracadabra !', visage: (t) => ({ sourire: 0.7, hausse: 0.5 + 0.5 * monte(t, 1.4, 1.6), fronce: 0.3 * (1 - monte(t, 1.3, 1.5)), ouvert: parle(t, 0.2) }),
      corps: (t) => { const f = monte(t, 1.35, 1.6), a = t * 2 * PI * 1.4, k = palier(t, 0, 0.35, 2.3, 2.8), d = [0.6, 0.15, 0.9, 1, 1]; return { D: vers(PENDANT, vers({ p: [19 + cos(a) * 6, 76 + sin(a) * 6, 28], f: [-0.2 + cos(a) * 0.3, 0.7 + sin(a) * 0.3, 0.6], n: [-0.7, 0, 0.4], d, c: [1, -0.6, 0] }, { p: [13, 70, 39], f: [0, 0.15, 1], n: [-0.6, -0.8, 0], d, c: [1, -0.6, 0] }, f), k), G: vers(PENDANT, vers(HANCHE, { ...OUVERTE, p: [35, 74, 16] }, f), k), tete: [-3, -6 * f, 6 * (1 - f)], dos: [5 * f, 9 * f, 0], bassin: [0, -1.5, 1.5 * f] }; },
    },
    ChefOrchestre: {
      duree: 3.2, mot: 'Et un, et deux, en musique !', visage: (t) => ({ sourire: 0.8, hautG: 0.5, hautD: 0.5, ouvert: parle(t, 0.1), hausse: 0.5 }),
      corps: (t) => { const k = palier(t, 0, 0.35, 2.7, 3.2), a = t * 2 * PI * 0.94, x = sin(a), y = abs(cos(a)); return { mains: vers(PENDANT, { p: [21 + x * 8, 64 + y * 17, 29], f: [-0.2 + x * 0.35, 0.65, 0.6], n: [-0.3, -0.8, 0.4], d: [0.4, 0.2, 0.5, 0.5, 0.35], c: [1, -0.4, 0] }, k), tete: [-3 - 5 * y, 0, x * 7], dos: [2, 0, x * 5], bassin: [x * 1.5, y - 1, 0] }; },
    },
    Batterie: { // une baguette, l'autre, et la cymbale
      duree: 3, mot: 'Boum, tchak, boum !', visage: (t) => ({ ...JOIE, ouvert: 0.3 + 0.3 * abs(onde(t, 1.9)), fronce: 0.2 }),
      corps: (t) => { const k = palier(t, 0, 0.3, 2.6, 3), b = onde(t, 1.9), y = palier(t, 2, 2.15, 2.25, 2.5), h = (q, c) => ({ p: [14 + 14 * c, 48 + 13 * max(0, q) + 30 * c, 32 - 5 * c], f: [-0.25 + 0.6 * c, 0.1 + 0.5 * max(0, q) + 0.3 * c, 0.9], n: [-0.3, -1, 0], d: 0.85, c: [1, -0.6, 0] }); return { G: vers(PENDANT, h(b, 0), k), D: vers(PENDANT, h(-b, y), k), tete: [7 + 6 * abs(b) - 9 * y, 0, 0], dos: [6 * k, b * 4 - 6 * y, 0], bassin: [0, -5 * k + abs(b), 0] }; },
    },
    Nager: { // la brasse
      duree: 3, mot: 'Je nage comme un poisson !', visage: (t) => ({ sourire: 0.5, rond: 0.6 * max(0, onde(t, 0.8)), ouvert: 0.35 * max(0, onde(t, 0.8)) + 0.1, joues: 0.4 * max(0, -onde(t, 0.8)) }),
      corps: (t) => { const k = palier(t, 0, 0.4, 2.6, 3), u = (t * 0.8) % 1, av = u < 0.35 ? doux(u / 0.35) : 1 - doux((u - 0.35) / 0.65), ec = u < 0.35 ? 0 : sin(((u - 0.35) / 0.65) * PI); return { mains: vers(PENDANT, { p: [4 + 32 * ec, 61, 23 + 17 * av], f: [-0.1 + ec * 0.9, 0.1, 0.9 - ec * 0.4], n: [0.2, -0.9 + ec * 0.3, -ec * 0.7], d: 0.02, c: [1, -0.2, -0.3] }, k), dos: [15 * k, 0, 0], tete: [(-14 + 6 * ec) * k, 0, 0], bassin: [0, (-3 + 2 * ec) * k, -2 * k] }; },
    },
    Karate: { // garde, coup de poing, coup de pied
      duree: 2.8, mot: 'Hi-ya ! Karaté !', visage: (t) => ({ fronce: 0.7 * (1 - monte(t, 2, 2.3)), sourire: 0.4 + 0.5 * monte(t, 2, 2.3), ouvert: 0.75 * palier(t, 0.5, 0.65, 0.9, 1.1) + 0.7 * palier(t, 1.3, 1.45, 1.7, 1.9) }),
      corps: (t) => { const k = palier(t, 0, 0.3, 2.3, 2.8), c = palier(t, 0.45, 0.6, 0.8, 1.1), j = palier(t, 1.2, 1.45, 1.62, 2), garde = { p: [10, 62, 27], f: [-0.3, 0.9, 0.35], n: [-1, 0, 0.1], d: 1, c: [0.8, -1, 0] }; return { D: vers(PENDANT, vers(garde, { p: [3, 66, 43], f: [0, 0, 1], n: [0, -1, 0], d: 1, c: [1, -0.6, 0] }, c), k), G: vers(PENDANT, { ...garde, p: [9, 55, 24] }, k), tirG: [3 * k, 0, 6 * k * (1 - j)], tirD: [(4 + 3 * j) * k, 25 * j, (-6 + 34 * j) * k], piedD: 25 * j, dos: [4 * c - 13 * j, 15 * c + 5 * j, 0], tete: [6 * j, -10 * c, 0], bassin: [-2.5 * j, -4 * k * (1 - j), 0] }; },
    },
    Equilibre: { // l'arbre du yoga
      duree: 3.4, mot: 'Je tiens en équilibre.', visage: (t) => ({ sourire: 0.6, hautG: 0.55, hautD: 0.55, ouvert: parle(t, 0.05) }),
      corps: (t) => { const k = palier(t, 0.1, 0.9, 2.7, 3.3), b = onde(t, 0.6) * k; return { mains: vers(PENDANT, { p: [1.4, 60, 30], f: [0, 0.95, 0.3], n: [-1, 0, 0], d: 0, c: [1, -0.3, 0] }, k), tirD: [-6 * k, 18 * k, 4 * k], piedD: -12 * k, bassin: [2.6 * k, 0, 0], dos: [0, 0, 2.5 * b - 2 * k], tete: [-2, 0, -2 * b] }; },
    },
    Elephant: { // le bras fait la trompe
      duree: 2.8, mot: 'Pouêt ! Un éléphant !', visage: (t) => ({ joues: 0.6 * palier(t, 0.8, 1, 1.5, 1.7), rond: 0.7, ouvert: parle(t, 0.15), hausse: 0.6 }),
      corps: (t) => { const l = palier(t, 0.7, 1.05, 1.6, 2), b = onde(t, 0.9), k = palier(t, 0, 0.35, 2.3, 2.8); return { D: vers(PENDANT, vers({ p: [2 + b * 5, 46, 36], f: [-0.15 + b * 0.3, -0.85, 0.4], n: [-0.6, 0, -0.6], d: 0.3, c: [1, 0.2, 0.3] }, { p: [4, 97, 35], f: [0, 0.85, 0.6], n: [-0.6, -0.3, 0.6], d: 0.3, c: [1, 0, 0.3] }, l), k), G: vers(PENDANT, { p: [-7, 61, 27], f: [-0.85, 0.35, 0.1], n: [0, -0.2, -1], d: 0.3, c: [1, -0.3, 0] }, k), tete: [6 - 16 * l, 0, b * 4], dos: [7 - 10 * l, 0, b * 5], bassin: [b * 2, -2, 0] }; },
    },
  };
}
