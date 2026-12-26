// L'auto-école de Riko : les panneaux officiels, les marques et les questions du code, partagés par les jeux et par la salle du
// Grand Monde. Données : assets/data/permis.json (tool/permis/creer.py) ; images : assets/jeux/images/{panneau,marque,code}-*.webp.
import P from '../assets/data/permis.json';
import { creerPanneau } from './panneau.js';

export const { panneaux: PANNEAUX, marques: MARQUES, questions: QUESTIONS, familles: FAMILLES } = P;
export const panneau = (id) => PANNEAUX.find((p) => p.id === id), marque = (id) => MARQUES.find((m) => m.id === id);
export const imagePanneau = (id) => `/images/panneau-${id}.webp`, imageMarque = (id) => `/images/marque-${id}.webp`;
/** Un feu tricolore : une seule lampe allumée. */
export const feu = (allume, h = '100%') => `<svg viewBox="0 0 100 230" style="height:${h};display:block;margin:auto"><rect x="8" y="4" width="84" height="222" rx="26" fill="#1d2433"/>${[['rouge', '#FF3B30', 48], ['orange', '#FF9F0A', 115], ['vert', '#30D158', 182]].map(([n, c, y]) => `<circle cx="50" cy="${y}" r="28" fill="${n === allume ? c : '#3b4458'}"/>${n === allume ? `<circle cx="50" cy="${y}" r="34" fill="${c}" opacity=".28"/><circle cx="41" cy="${y - 9}" r="8" fill="#fff" opacity=".7"/>` : ''}`).join('')}</svg>`;

const STYLE = `
#mus.ecole { gap: 8px; } .vue { flex: 1; min-height: 0; background: #FFF8EC; border-radius: 26px; box-shadow: 0 6px 0 rgba(35,50,74,.2); display: grid; place-items: center; padding: 10px; overflow: hidden; }
.vue > img, .vue > svg { max-width: 100%; max-height: 100%; min-height: 0; object-fit: contain; } .vue > img.signe { height: 100%; filter: drop-shadow(0 5px 4px rgba(35,50,74,.28)); animation: signe .35s cubic-bezier(.34,1.5,.64,1); } .vue.photo { padding: 0; } .vue.photo > img { width: 100%; height: 100%; object-fit: cover; }
@keyframes signe { from { transform: scale(.6); opacity: 0; } }
.choix { flex: none; display: grid; gap: 8px; } .choix .mb { min-height: 56px; font-size: 19px; padding: 6px 10px 11px; } .choix.deux { grid-template-columns: 1fr 1fr; } .choix.lettres .mb { display: flex; align-items: center; gap: 10px; text-align: left; } .choix.lettres b { flex: none; width: 34px; height: 34px; border-radius: 50%; background: rgba(255,255,255,.28); display: grid; place-items: center; }
.grille { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 10px; } .grille .mb { --c: #FFF8EC; padding: 10px 10px 16px; display: grid; place-items: center; min-height: 0; overflow: hidden; } .grille .mb img { width: 100%; height: 100%; min-height: 0; object-fit: contain; }
.fiche { flex: none; background: #FFF8EC; border-radius: 22px; padding: 10px 14px; font-size: 19px; line-height: 1.22; text-align: center; box-shadow: 0 5px 0 rgba(35,50,74,.2); } .fiche b { display: block; font-size: 23px; color: #C2410C; font-weight: inherit; }
.bilan { flex: 1; min-height: 0; display: grid; width: 100%; grid-template-columns: repeat(5, 1fr); grid-auto-rows: 1fr; gap: 8px; } .bilan i { font-style: normal; border-radius: 14px; display: grid; place-items: center; color: #fff; font-size: 26px; }
.carte-permis { flex: 1; min-height: 0; background: linear-gradient(135deg, #F7B8C8, #F48FA9); border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; gap: 8px; color: #4a1626; box-shadow: 0 8px 0 rgba(74,22,38,.3), inset 0 0 0 4px rgba(255,255,255,.5); font-size: 18px; line-height: 1.2; } .carte-permis img { flex: 0 1 58%; min-height: 0; object-fit: contain; } .carte-permis strong { display: block; font-size: 38px; line-height: 1.05; font-weight: inherit; }
@media (min-width: 600px) and (min-height: 600px) { .choix .mb { min-height: 72px; } .fiche { font-size: 26px; } .fiche b { font-size: 31px; } .carte-permis { font-size: 26px; } .carte-permis strong { font-size: 40px; } }
`;

/** Le panneau du bas, prêt pour l'auto-école. */
export async function creerEcole(api, options = {}) {
  const m = await creerPanneau(api, { sol: '#C2410C', haut: 60, cadre: { debout: [[0, 1.75, 6.6], [0, -0.85, 0]], couche: [[1.9, 1.7, 6.2], [1.9, 1.25, 0]] }, ...options });
  const s = document.createElement('style'); s.textContent = STYLE; document.head.append(s); m.zone.classList.add('ecole');
  return Object.assign(m, {
    signe: (id) => `<div class="vue"><img class="signe" src="${imagePanneau(id)}" alt=""></div>`,
    logo: (id) => `<div class="vue"><img class="signe" src="${imageMarque(id)}" alt="" style="max-height:88%;max-width:84%"></div>`,
    choix: (L, { deux = false, lettres = false, couleurs = ['#2864B7', '#2E8B57', '#7754BC', '#C2410C'] } = {}) => `<div class="choix${deux ? ' deux' : ''}${lettres ? ' lettres' : ''}">${L.map(([k, t, c], i) => `<button class="mb" style="--c:${c || couleurs[i % 4]}" data-k="${k}">${lettres ? `<b>${'ABC'[i]}</b><span>${t}</span>` : t}</button>`).join('')}</div>`,
    grille: (L) => `<div class="grille">${L.map(([k, src]) => `<button class="mb" data-k="${k}"><img src="${src}" alt=""></button>`).join('')}</div>`,
    fiche: (titre, texte) => `<div class="fiche"><b>${titre}</b>${texte}</div>`,
    /** Montre l'explication, puis attend « Suivant ». */
    async expliquer(html) { m.panneau(`${html}<div class="choix"><button class="mb" style="--c:#2E8B57" data-k="suite">Suivant</button></div>`); await m.clic(['suite']); },
  });
}
/** Trois mauvaises réponses de la même famille d'abord : elles se ressemblent, on lit vraiment le dessin. */
export function leurres(api, bon, n, liste) {
  const autres = api.melanger(liste.filter((x) => x.id !== bon.id && (x.famille !== 'plaque' || bon.famille === 'plaque'))), proches = autres.filter((x) => x.famille === bon.famille && bon.famille), loin = autres.filter((x) => !proches.includes(x));
  return [...proches.slice(0, Math.ceil(n / 2)), ...loin, ...proches].filter((x, i, t) => t.indexOf(x) === i).slice(0, n);
}
