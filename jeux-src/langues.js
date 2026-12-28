// Ce que partagent les jeux de langues : le niveau selon la classe, et les mots dits par une voix du pays.

/** Niveau du jeu selon la classe choisie dans l'application : 1 (CP) à 6 (Sixième) ; 0 quand la classe n'est pas connue. */
export const niveau = (api) => { const age = Number(api.config.classe); return age >= 6 && age <= 11 ? age - 5 : 0; };
/** Nombre de réponses proposées : 2 au CP, 3 au CE1 et au CE2, 4 ensuite. Sans classe : `defaut`. */
export const nbChoix = (n, defaut = 3) => (n ? [0, 2, 3, 3, 4, 4, 4][n] : defaut);
/** Clip d'un mot espagnol : « ¡Buenos días! » → es-buenos-dias (assets/voix). */
export const cleEs = (es) => `es-${es.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
/** Fait entendre le mot espagnol ; `delai` : après « Bravo ! » ou « Presque ! ». */
export const direEs = (api, es, delai = 0) => (delai ? api.apres(delai, () => api.ecouter(cleEs(es), es)) : api.ecouter(cleEs(es), es));
export const APRES = 1.7;
/** Le petit bouton 🔊, en haut à droite, des jeux où l'on écoute avant de répondre. */
export const boutonEcoute = (action) => [{ html: '🔊', classe: 'bleu ecoute', action, touche: ' ' }];
