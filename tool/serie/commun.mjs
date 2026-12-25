// Ce que tous les épisodes partagent : où sont les fichiers, et qui parle avec quelle voix (noms de voix.json → acteur).
// ELEVES : sortie de eleves.py ; ATELIER : dossier de l'atelier du site (glb-prof-*) ; PERSOS : sortie de tool/glb ; DECORS : les decor-*.jpg ; REPLIQUES : sortie de decouper.py
import { existsSync } from 'fs'
export const { ELEVES, ATELIER, PERSOS, DECORS, REPLIQUES } = process.env, R = new URL('../../assets/', import.meta.url).pathname
export const decor = (n, sol = .6, o = {}) => ({ img: `${DECORS}/decor-${n}.jpg`, sol, ...o }), nature = n => `${R}3d/aventure/${n}.glb`
export const eleve = (id, place, o = {}) => ({ glb: `${ELEVES}/${id}.glb`, place, ...o }), prof = (id, place, o = {}) => ({ glb: `${ATELIER}/glb-prof-${id}.glb`, place, ...o })
export const carte = (id, h, place, o = {}) => ({ glb: [`${PERSOS}/${id}.glb`, `${PERSOS}/../tout/${id}.glb`].find(existsSync) || id, h, place, ...o }), chose = (n, h, place, o = {}) => ({ glb: nature(n), h, place, tetu: true, borne: 0, ...o })
/** Un petit animal (glb/esp/a-*.glb : grenouille, crabe, canard, taupe…) : il emprunte les 150 gestes des cartes, même squelette. */
export const bete = (id, h, place, o = {}) => ({ glb: `${PERSOS}/../esp/a-${id}.glb`, anim: `${PERSOS}/hulotte.glb`, h, place, ...o })
export const objet = (n, place, o = {}) => ({ glb: 'objet:' + n, place, tetu: true, borne: 0, ...o })
export const son = (n, dossier) => dossier === 'effets' ? effet(n) : `${R}sons/son-${n}.mp3`, effet = n => `${R}musique/effets/${n}.mp3`, musique = n => `${R}musique/aventure/${n}.ogg`
/** Des arbres et des buissons en vrai volume autour de la scène : ils passent devant et derrière quand la caméra bouge. */
export const bois = (g = 1, large = 5) => { const a = i => { const x = Math.sin(i * 91.7 + g * 13.3) * 43758.5; return x - Math.floor(x) }, L = []; for (let i = 0; i < 9; i++) { const c = i % 2 ? 1 : -1, n = ['buisson-1', 'feuillu-1', 'buisson-2', 'feuillu-2', 'buisson-1', 'sapin', 'buisson-2', 'fleur-lumiere', 'buisson-1'][i], h = /buisson/.test(n) ? .5 + a(i) * .4 : /fleur/.test(n) ? .7 : 2.6 + a(i) * 1.2; L.push({ glb: nature(n), h, x: c * (1.9 + a(i + 20) * (large - 1.9)), z: /buisson|fleur/.test(n) ? -1.4 - a(i + 40) * 2 : -3 - a(i + 40) * 3.4, ry: a(i + 60) * 360 }) } return L }
export const bruit = n => new URL('./bruits/' + n + '.mp3', import.meta.url).pathname
