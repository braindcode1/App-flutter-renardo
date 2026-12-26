// La salle IA : les sept amis IA et leurs fenêtres de discussion, partagés par les quatre jeux de la salle.
// Personnages inventés par nous, non officiels : aucun logo, aucune copie d'une vraie application. Rien ne part sur Internet :
// toutes les réponses sont écrites d'avance. Images : assets/jeux/images/ia-<nom>-<pose>.webp (tool/jeux-studio/mascottes.mjs).
import { creerPanneau } from './panneau.js';

/** f : fond, e : encre, a : accent, t : texte sur l'accent, b : bulle de l'IA, r : arrondi. */
export const AMIS = {
  claude: { nom: 'Claude', maison: 'Anthropic', de: "d'Anthropic", salut: "Coucou ! Moi, c'est Claude. Je viens de chez Anthropic.", f: '#FAF6EE', e: '#3A2A22', a: '#D97757', t: '#fff', b: '#F1E4D6', r: 22 },
  chatgpt: { nom: 'ChatGPT', maison: 'OpenAI', de: "d'OpenAI", salut: "Hello ! Je suis ChatGPT. Je viens de chez OpenAI.", f: '#FFFFFF', e: '#16181D', a: '#23262D', t: '#fff', b: '#EEEFF2', r: 28 },
  gemini: { nom: 'Gemini', maison: 'Google', de: 'de Google', salut: "Salut ! Moi, c'est Gemini. Je viens de chez Google.", f: '#F6F9FF', e: '#1E2B4A', a: '#3B7BEA', t: '#fff', b: '#E3ECFF', r: 24 },
  mistral: { nom: 'Mistral', maison: 'Mistral AI', de: 'de Mistral AI', salut: "Bonjour ! Je suis Mistral. Je viens de Paris, en France.", f: '#FFF8E4', e: '#3B1D0C', a: '#EE5A12', t: '#fff', b: '#FFE3A6', r: 3 },
  muse: { nom: 'Muse', maison: 'Meta', de: 'de Meta', salut: "Coucou ! Moi, c'est Muse. Je viens de chez Meta.", f: '#EAF4FF', e: '#0C2C55', a: '#0A6BE0', t: '#fff', b: '#CFE5FF', r: 34 },
  grok: { nom: 'Grok', maison: 'xAI', de: 'de xAI', salut: "Salut ! Je suis Grok. Je viens de chez xAI.", f: '#121316', e: '#F4F4F5', a: '#F4F4F5', t: '#121316', b: '#2A2C32', r: 12 },
  deepseek: { nom: 'DeepSeek', maison: 'DeepSeek', de: 'de Chine', salut: "Bonjour ! Moi, c'est DeepSeek. Je viens de Chine.", f: '#EEF1FF', e: '#1A2357', a: '#4D6BFE', t: '#fff', b: '#D8DFFF', r: 18 },
};
export const NOMS = Object.keys(AMIS);
export const image = (qui, pose = 'pose') => `/images/ia-${qui}-${pose}.webp`;
/** La tête d'un ami, dans un rond ; `h` : la taille en pixels. */
export const tete = (qui, h = 46) => `<i class="tete" style="width:${h}px;height:${h}px;background-image:url(${image(qui)});--a:${AMIS[qui].a}"></i>`;

const STYLE = `
#mus.ia { gap: 8px; } #bandeau { z-index: 6; top: 30% !important; }
.fen { flex: 1; min-height: 0; display: flex; flex-direction: column; background: var(--f); color: var(--e); border-radius: var(--r); overflow: hidden; box-shadow: 0 7px 0 rgba(20,30,60,.24), 0 0 0 3px var(--a); }
.fen header { flex: none; display: flex; align-items: center; gap: 9px; padding: 7px 12px; background: var(--a); color: var(--t); font-size: 21px; line-height: 1; }
.fen header small { font-size: 14px; opacity: .92; } .fen header b { font-weight: inherit; margin-left: auto; font-size: 14px; padding: 5px 10px; border-radius: 20px; background: rgba(255,255,255,.24); }
.fen.gemini header { background: linear-gradient(95deg, #3B7BEA, #7F6BE0 45%, #D9576B 80%, #E39A21); } .fen.muse header { background: linear-gradient(100deg, #0A55C8, #1597FF); }
.fen.mistral header { background: linear-gradient(90deg, #E8480C 0 34%, #EE5A12 34% 67%, #D9480F 67%); box-shadow: 0 5px 0 #FFAF00, 0 10px 0 #FFD700; margin-bottom: 10px; } .fen.deepseek .fil { background: radial-gradient(120% 60px at 50% 100%, #C9D3FF 98%, transparent) no-repeat; }
.fen.grok header { border-bottom: 2px solid #4A4D55; background: #000; color: #fff; } .fen.grok { box-shadow: 0 7px 0 rgba(20,30,60,.24), 0 0 0 3px #4A4D55; } .fen.claude .fil { background: radial-gradient(circle at 92% 8%, rgba(217,119,87,.2) 0 60px, transparent 61px); }
.tete { flex: none; display: inline-block; border-radius: 50%; background-color: color-mix(in srgb, var(--a) 26%, #fff); background-size: 188%; background-position: 50% 5%; background-repeat: no-repeat; box-shadow: 0 0 0 2px #fff; }
.fil { flex: 1; min-height: 0; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; justify-content: flex-end; font-size: 19px; line-height: 1.22; overflow: hidden; }
.bul { max-width: 86%; padding: 8px 13px; border-radius: calc(var(--r) * .7 + 4px); animation: bul .28s cubic-bezier(.34,1.5,.64,1); }
.bul.moi { align-self: flex-end; background: var(--a); color: var(--t); border-bottom-right-radius: 3px; } .bul.lui { align-self: flex-start; background: var(--b); border-bottom-left-radius: 3px; }
.bul.libre { max-width: 100%; align-self: stretch; padding: 0; background: none; } .bul em, .saisie em { font-style: normal; border-radius: 7px; padding: 1px 6px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.bul i.pt { display: inline-block; width: 9px; height: 9px; margin: 0 2px; border-radius: 50%; background: currentColor; animation: pt 1s infinite; } .bul i.pt:nth-child(2) { animation-delay: .15s; } .bul i.pt:nth-child(3) { animation-delay: .3s; }
.saisie { flex: none; margin: 0 10px 10px; padding: 9px 13px; border-radius: calc(var(--r) * .8 + 4px); border: 2px dashed var(--a); font-size: 18px; line-height: 1.22; background: rgba(255,255,255,.12); }
.saisie small { display: block; font-size: 13px; opacity: .8; } .note { flex: none; text-align: center; font-size: 12.5px; color: #fff; text-shadow: 0 1px 2px #1b2b3f; margin-top: -2px; }
.rep { flex: none; display: grid; gap: 8px; } .rep .mb { min-height: 58px; font-size: 18px; padding: 5px 9px 9px; } .rep.haut .mb { min-height: 66px; }
#ami { position: fixed; z-index: 3; right: 1vw; bottom: calc(var(--haut) + 1.4vh); height: min(31vh, calc(98.6vh - var(--haut) - 182px)); pointer-events: none; transform-origin: 50% 100%; filter: drop-shadow(0 6px 5px rgba(20,30,60,.3)); animation: vie 2.6s ease-in-out infinite; transition: opacity .2s; } #ami.saute { animation: saute .55s; }
@keyframes vie { 50% { transform: scale(1.012,.985); } } @keyframes saute { 0% { transform: translateX(50%) scale(.6); opacity: 0; } 60% { transform: translateY(-9%) scale(1.03,1.05); opacity: 1; } 100% { transform: none; } }
@keyframes bul { 0% { transform: scale(.7); opacity: 0; } } @keyframes pt { 50% { transform: translateY(-5px); opacity: .5; } }
@media (orientation: landscape) { #ami { right: 56%; bottom: 3vh; height: 42vh !important; } }
@media (min-width: 600px) and (min-height: 600px) { .fil, .saisie { font-size: 26px; } .rep .mb { font-size: 24px !important; min-height: 78px; } .fen header { font-size: 28px; } .fen header small, .fen header b { font-size: 19px; } .note, .saisie small { font-size: 17px; } #ami { right: 14vw; } }
@media (min-width: 600px) and (min-height: 600px) and (orientation: landscape) { #ami { right: 54%; } }
`;
const insecable = (t) => t.replace(/ ([?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
/** Temps de lecture d'une phrase, en secondes. */
export const lire = (t) => Math.min(6.5, 1.3 + t.replace(/<[^>]+>/g, '').length * 0.062);

export async function creerSalon(api, { haut = 57, sol = '#5B4BC4' } = {}) {
  const m = await creerPanneau(api, { haut, sol, cadre: { debout: [[0.95, 1.5, 7.4], [0.95, -0.35, 0]], couche: [[2.6, 1.6, 7.2], [2.6, 1.05, 0]] } }), { THREE, scene } = api;
  const style = document.createElement('style'); style.textContent = STYLE; document.head.append(style); m.zone.classList.add('ia');
  const img = document.createElement('img'); img.id = 'ami'; img.alt = ''; img.style.setProperty('--haut', `${haut}vh`); img.style.opacity = 0; document.body.insertBefore(img, m.zone); m.zone.style.zIndex = 4;
  for (const q of NOMS) for (const p of ['pose', 'parle', 'coucou', 'bravo', 'pense']) new Image().src = image(q, p);
  // la salle : un mur d'écrans et des guirlandes de points lumineux, tout est dessiné en code
  const mat = (c, plus = {}) => new THREE.MeshLambertMaterial({ color: c, ...plus }), mur = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.2), mat('#3D3492')); mur.position.set(0.9, 2.4, -2.4); scene.add(mur); const lueurs = [];
  for (let i = 0; i < 10; i++) { const q = AMIS[NOMS[i % 7]], e = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 0.1), mat('#EDEBFF')), v = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.69), new THREE.MeshBasicMaterial({ color: i % 7 === 5 ? '#8C90A0' : q.a, transparent: true })); e.position.set(-2.1 + (i % 5) * 1.55, 1.05 + Math.floor(i / 5) * 1.12, -2.25); v.position.copy(e.position); v.position.z += 0.06; scene.add(e, v); lueurs.push(v); }
  let qui = null, bouche = 0, fenetre = '', bulles = [];
  const pose = (p) => { clearInterval(bouche); img.src = image(qui, p); };
  /** Le personnage parle : sa bouche s'ouvre et se ferme le temps de la phrase. */
  function parler(texte) { clearInterval(bouche); let o = false; const fin = performance.now() + lire(texte) * 860 / m.vitesse; bouche = setInterval(() => { o = !o; img.src = image(qui, o ? 'parle' : 'pose'); if (performance.now() > fin) pose('pose'); }, 130); api.dire(texte); }
  const dessiner = (bas = '', saisie = '') => {
    const a = AMIS[qui]; m.panneau(`<div class="fen ${qui}" style="--f:${a.f};--e:${a.e};--a:${a.a};--t:${a.t};--b:${a.b};--r:${a.r}px"><header>${tete(qui, 42)}<span>${a.nom}<br><small>${a.de}</small></span><b>${fenetre}</b></header><div class="fil">${bulles.map(([c, t]) => `<div class="bul ${c}">${insecable(t)}</div>`).join('')}</div>${saisie ? `<div class="saisie">${insecable(saisie)}</div>` : ''}</div>${bas}<div class="note">Personnages inventés, non officiels. Réponses écrites d’avance.</div>`);
  };
  Object.assign(m, {
    /** Change d'ami : il arrive en sautant et sa fenêtre s'ouvre. `mode` : l'étiquette de la fenêtre. */
    inviter(q, mode = 'Chatbot') { qui = q; fenetre = mode; bulles = []; img.style.opacity = 1; pose('coucou'); img.classList.remove('saute'); void img.offsetWidth; img.classList.add('saute'); setTimeout(() => img.classList.remove('saute'), 560); dessiner(); },
    mode(t) { fenetre = t; }, pose, parler, dessiner, qui: () => qui, vider() { bulles = []; },
    /** Ajoute une bulle : 'moi' (l'enfant), 'lui' (l'IA) ou 'lui libre' (un dessin). */
    bulle(c, t, bas = '', saisie = '') { bulles.push([c, t]); if (bulles.length > 3) bulles.shift(); dessiner(bas, saisie); },
    /** L'IA réfléchit (trois points), puis répond de sa voix. */
    async repondre(t, { bas = '', dit = t, attendre = true } = {}) { pose('pense'); bulles.push(['lui', '<i class="pt"></i><i class="pt"></i><i class="pt"></i>']); if (bulles.length > 3) bulles.shift(); dessiner(bas); await api.attendre(0.8); bulles[bulles.length - 1] = ['lui', t]; dessiner(bas); parler(dit); if (attendre) await api.attendre(lire(dit)); },
    /** Riko explique : le bandeau en haut, et sa voix. */
    async riko(t, pause = true) { api.hud.question(t); api.dire(t); if (pause) await api.attendre(lire(t)); },
    ranger() { clearInterval(bouche); img.style.opacity = 0; },
    /** Une rangée de réponses : [[clé, texte, couleur], …]. */
    choix: (L, col = 1) => `<div class="rep" style="grid-template-columns:repeat(${col},1fr)">${L.map(([k, t, c]) => `<button class="mb" style="--c:${c}" data-k="${k}">${t}</button>`).join('')}</div>`,
    /** Attend la bonne réponse ; `erreur(k)` dit la phrase de Riko. Renvoie true si elle est donnée du premier coup. */
    async trouver(bon, erreur) { let premier = true; for (;;) { const k = await m.clic(null, bon); if (k === bon) { api.hud.question(null); m.bouton(k)?.classList.add('juste'); return premier; } premier = false; if (m.bouton(k)) m.bouton(k).disabled = true; const t = erreur(k); m.verdict(false, t); api.dire(t); } },
    briller(t) { lueurs.forEach((v, i) => { v.material.opacity = 0.62 + 0.38 * Math.sin(t * 1.7 + i * 1.9); }); },
  });
  return m;
}
