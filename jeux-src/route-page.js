// La page de la route, pour un enfant qui ne lit pas encore : trois gros onglets en images (véhicules, missions, panneaux).
// Une carte = une image et un mot. On la touche : le mot est dit et le rond vert apparaît ; on touche le rond vert : c'est parti.
import ROUTE from '../assets/data/route.json';
import { PANNEAUX, FAMILLES, imagePanneau } from './auto-ecole.js';
import { VEHICULES } from './vehicules.js';

export const CLASSES = ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e'];
const svg = (d, plus = '') => `<svg viewBox="0 0 48 48" aria-hidden="true" ${plus}>${d}</svg>`;
const trait = (d, c = 'currentColor', l = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
const I = {
  roue: svg('<circle cx="24" cy="24" r="17" fill="none" stroke="#1d2433" stroke-width="9"/><circle cx="24" cy="24" r="5" fill="#1d2433"/>'),
  jambe: svg(trait('M22 5v17l10 9M32 31l-4 11h11', '#2E8B57', 8)),
  moteur: svg('<path d="M27 3 10 27h11l-3 18 19-26H25z" fill="#F59E0B" stroke="#7a3f00" stroke-width="2.5" stroke-linejoin="round"/>'),
  casque: svg('<path d="M6 31C6 16 14 8 25 8s18 8 18 20v3z" fill="#e5432f"/><path d="M4 31h40" stroke="#1d2433" stroke-width="5" stroke-linecap="round"/><path d="M19 9v20M31 9v20" stroke="#fff" stroke-width="3"/>'),
  ceinture: svg('<circle cx="24" cy="10" r="7" fill="#2864b7"/><path d="M9 44c0-15 6-23 15-23s15 8 15 23z" fill="#2864b7"/><path d="M14 24l20 20" stroke="#ffd23d" stroke-width="6"/>'),
  partir: svg('<path d="M15 8v32l25-16z" fill="#fff"/>'), ecouter: svg(`<path d="M7 18h9l11-9v30l-11-9H7z" fill="currentColor"/>${trait('M33 17c4 4 4 10 0 14M38 11c7 7 7 19 0 26', 'currentColor', 4)}`),
  fermer: svg(trait('M12 12l24 24M36 12 12 36', '#fff', 7)), stop: svg('<rect x="12" y="12" width="24" height="24" rx="4" fill="#fff"/>'), film: svg('<rect x="4" y="10" width="40" height="28" rx="6" fill="#fff"/><path d="M20 17v14l12-7z" fill="#e5432f"/>'),
  cadenas: svg('<path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#fff" stroke-width="5"/><rect x="10" y="21" width="28" height="20" rx="5" fill="#fff"/>'),
  etoile: svg('<path d="m24 4 6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffc53d" stroke="#8a5a00" stroke-width="2.5" stroke-linejoin="round"/>'),
  drapeau: svg('<path d="M12 5v39" stroke="#7a4a1c" stroke-width="5" stroke-linecap="round"/><path d="M14 7h26l-7 9 7 9H14z" fill="#e5432f"/>'),
  fleche: svg(trait('M10 24h26M26 13l11 11-11 11', '#2864b7', 6)), nouveau: svg('<rect x="4" y="4" width="40" height="40" rx="9" fill="#7754bc"/><path d="M17 18c0-10 15-9 14 0 0 6-7 6-7 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="37" r="3.2" fill="#fff"/>'),
};
const CSS = `#route{position:fixed;inset:0;z-index:9;background:linear-gradient(#2f78c8,#163a6b 60%);color:#fff;display:none;flex-direction:column;font-weight:800}#route.la{display:flex}#route *{box-sizing:border-box}#route button{font:inherit;border:0;color:inherit;padding:0;background:none;touch-action:manipulation}#route svg{display:block;width:100%;height:100%}
#route .haut{display:flex;align-items:center;gap:10px;padding:max(12px,env(safe-area-inset-top)) 14px 8px}#route .rond{width:54px;height:54px;flex:none;border-radius:50%;background:#0d264a;border:3px solid #fff;padding:9px;display:block}#route .compte{display:flex;align-items:center;gap:6px;background:#0d264a;border-radius:30px;padding:5px 14px 5px 6px;font-size:22px}#route .compte>*{height:38px}#route .compte svg,#route .compte img{width:38px;height:38px}#route .compte b{line-height:38px}#route .vide{flex:1}
#route .corps{flex:1;overflow:auto;padding:8px 14px 20px;-webkit-overflow-scrolling:touch}#route .g{display:grid;gap:14px;align-items:start;max-width:900px;margin:0 auto}#route .veh{grid-template-columns:repeat(auto-fit,minmax(165px,1fr))}#route .mis{grid-template-columns:repeat(auto-fit,minmax(290px,1fr))}#route .pan{grid-template-columns:repeat(auto-fill,minmax(80px,1fr));gap:10px}
#route .carte{position:relative;background:#fff;color:#1d2433;border-radius:28px;border:5px solid #fff;box-shadow:0 6px 0 #0004;padding:10px 10px 8px;text-align:center;display:block;width:100%}#route .carte.choisie{border-color:#ffc53d;transform:scale(1.02)}#route .carte>.mot{display:block;font-size:25px;line-height:1.1;margin-top:4px}#route .carte .photo{height:112px;width:100%;object-fit:contain;display:block}#route .carte.fermee{filter:grayscale(1);opacity:.55}
#route .signes{display:flex;justify-content:center;align-items:center;gap:4px;height:26px;margin-top:5px}#route .signes>span{width:20px;height:20px}#route .signes>.grand{width:26px;height:26px;margin-left:6px}
#route .etapes{display:flex;align-items:center;justify-content:center;gap:5px;height:84px}#route .etapes .e{position:relative;display:flex}#route .etapes .e img,#route .etapes .e>span{width:58px;height:58px;object-fit:contain}#route .etapes .e.trois img{width:46px;height:46px}#route .etapes .e.trois img+img{margin-left:-14px}#route .etapes.serre .e img,#route .etapes.serre .e>span{width:46px;height:46px}#route .etapes .n{position:absolute;right:-7px;bottom:-9px;min-width:28px;height:28px;border-radius:14px;background:#e5432f;color:#fff;font-size:17px;line-height:28px;font-style:normal}#route .etapes .f{width:18px;height:18px;flex:none}
#route .bas{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:4px}#route .bas img{height:44px;width:58px;object-fit:contain}#route .bas .mot{font-size:25px}#route .faite::after{content:'';position:absolute;right:-9px;top:-11px;width:46px;height:46px;background:url("data:image/svg+xml,${encodeURIComponent(I.etoile.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))}") center/contain no-repeat}
#route .agir{display:flex;justify-content:center;gap:14px;margin-top:8px}#route .agir button{width:66px;height:66px;border-radius:50%;padding:13px;border:4px solid #fff;box-shadow:0 4px 0 #0004}#route .go{background:#2E8B57;animation:bat 1s infinite alternate}#route .dis{background:#2864b7;color:#fff}#route .non{background:#c0392b}@keyframes bat{to{transform:scale(1.1)}}@media (prefers-reduced-motion:reduce){#route .go{animation:none}}
#route .classes,#route .familles{display:flex;gap:9px;justify-content:center;flex-wrap:wrap;margin:0 auto 14px}#route .classes button{position:relative;width:54px;height:54px;border-radius:50%;background:#0d264a;border:4px solid #ffffff88;font-size:18px}#route .classes .ici{background:#ff8a1f;border-color:#fff;transform:scale(1.12)}#route .classes i{position:absolute;right:-6px;bottom:-6px;width:24px;height:24px}#route .classes .loin{opacity:.6}#route .familles button{width:58px;height:58px;border-radius:18px;background:#ffffff26;border:4px solid transparent;padding:4px}#route .familles .ici{background:#fff;border-color:#ffc53d}#route .familles img{width:100%;height:100%;object-fit:contain}
#route .pan button{background:#fff;border-radius:18px;padding:8px;aspect-ratio:1;box-shadow:0 4px 0 #0004}#route .pan img{width:100%;height:100%;object-fit:contain}#route .pan .cache{background:#ffffff30;box-shadow:none}#route .pan .cache img{filter:grayscale(1) brightness(1.4);opacity:.45}
#route .onglets{display:flex;gap:10px;justify-content:center;background:#0d264a;padding:10px 12px max(12px,env(safe-area-inset-bottom))}#route .onglets button{flex:1;max-width:170px;height:78px;border-radius:24px;background:#ffffff1f;display:grid;place-items:center;border:4px solid transparent}#route .onglets .ici{background:#fff;border-color:#ffc53d}#route .onglets img,#route .onglets svg{height:58px;width:76px;object-fit:contain}
#route .zoom{position:absolute;inset:0;background:#0d264aee;display:grid;place-content:center;justify-items:center;gap:18px;padding:24px;z-index:2;text-align:center;font-size:30px;line-height:1.1}#route .zoom img{width:min(66vw,46vh);height:min(66vw,46vh);object-fit:contain}`;

/** [o] : parler(clip), a(note), faite(id), rang(), actif(), enCours(), rouler(w), commencer(m), arreter(), tutoriel(), fermer(). */
export function creerPage(o) {
  const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);
  const page = document.createElement('div'); page.id = 'route'; document.body.append(page);
  let onglet = 'vehicules', choisi = null, classe = null, famille = 'danger';
  const el = (n, c, html = '', dit = '') => { const x = document.createElement(n); if (c) x.className = c; x.innerHTML = html; if (n === 'button') x.type = 'button'; if (dit) x.setAttribute('aria-label', dit); return x; };
  const touche = (x, f) => { x.onclick = (ev) => { ev.stopPropagation(); f(); }; return x; };
  const vus = () => PANNEAUX.filter((p) => o.a(`panneau-${p.id}`)).length, img = (id, c = '') => `<img class="${c}" src="${imagePanneau(id)}" alt="">`;
  const choisir = (id, clip) => { o.clic(); choisi = id; dessiner(); void o.parler(clip); };
  const agir = (carte, ...L) => { const d = el('div', 'agir'); for (const [c, icone, dit, f] of L) d.append(touche(el('button', c, icone, dit), f)); carte.append(d); };
  const carte = (g, id, html, clip, dit, c = '') => { const x = el('div', `carte ${c}${choisi === id ? ' choisie' : ''}`, html, dit); x.setAttribute('role', 'button'); x.tabIndex = 0; x.dataset.id = id; touche(x, () => choisir(id, clip)); g.append(x); return x; };

  function vehicules(corps) {
    const g = el('div', 'g veh'); corps.append(g);
    for (const w of VEHICULES) {
      const x = carte(g, w.id, `<img class="photo" src="/images/route-${w.id}.webp" alt=""><span class="mot">${w.nom.replace(/^L[ea] /, '')}</span><div class="signes">${`<span>${I.roue}</span>`.repeat(parseInt(w.roues, 10))}<span class="grand">${w.ch ? I.moteur : I.jambe}</span><span class="grand">${w.casque ? I.casque : I.ceinture}</span></div>`, `mot-${w.id}`, `${w.nom} : ${w.roues}. ${w.force}.`);
      if (choisi === w.id) agir(x, ['go', I.partir, `Prendre ${w.nom.toLowerCase()}`, () => o.rouler(w)], ['dis', I.ecouter, 'Écouter', () => void o.parler(`route-vehicule-${w.id}`)]);
    }
  }
  const EXEMPLES = { danger: ['a1a', 'a13a', 'a4'], interdiction: ['b1', 'b14'], obligation: ['b21-1', 'b22a', 'b21a1'], indication: ['c20a', 'c1a', 'c12'], priorite: ['ab1', 'ab3a', 'ab4'] };
  function etape(e) {
    if (e.sorte === 'panneaux') { const L = (e.codes || (e.familles ? EXEMPLES[e.familles[0]] : [])).filter((id) => PANNEAUX.some((p) => p.id === id)).slice(0, 3); return `<div class="e ${L.length > 1 ? 'trois' : ''}">${L.length ? L.map((id) => img(id)).join('') : `<span>${I.nouveau}</span>`}${e.n > 1 ? `<i class="n">${e.n}</i>` : ''}</div>`; }
    if (e.sorte === 'examen') return '<div class="e"><img src="/renardeau/renardeau-eleve-trophee.webp" alt=""></div>';
    return `<div class="e">${img(e.sorte === 'rond' ? 'ab25' : e.sorte === 'garer' ? 'c1a' : e.code)}</div>`;
  }
  function missions(corps) {
    const r = o.rang(), L = ROUTE.missions, prete = L.find((m) => CLASSES.indexOf(m.classe) <= r && !o.faite(m.id)); classe ??= prete?.classe || CLASSES[r];
    const c = el('div', 'classes'); corps.append(c);
    for (const [i, k] of CLASSES.entries()) { const siennes = L.filter((m) => m.classe === k), fini = siennes.every((m) => o.faite(m.id)); c.append(touche(el('button', `${classe === k ? 'ici' : ''}${i > r ? ' loin' : ''}`, `${k}${i > r ? `<i>${I.cadenas}</i>` : fini ? `<i>${I.etoile}</i>` : ''}`, `Missions ${k}`), () => { o.clic(); classe = k; choisi = null; dessiner(); })); }
    const g = el('div', 'g mis'), ferme = CLASSES.indexOf(classe) > r; corps.append(g);
    for (const m of L.filter((x) => x.classe === classe)) {
      const x = carte(g, m.id, `<div class="etapes${m.etapes.length > 2 ? ' serre' : ''}">${m.etapes.map(etape).join(`<span class="f">${I.fleche}</span>`)}</div><div class="bas"><img src="/images/route-${m.vehicule}.webp" alt=""><span class="mot">${m.mot}</span></div>`, `mot-${m.id}`, `${m.titre}. ${m.etapes.map((e) => e.texte).join(' ')}`, `${o.faite(m.id) ? 'faite' : ''}${ferme ? ' fermee' : ''}`);
      if (choisi === m.id && !ferme) agir(x, o.enCours() === m.id ? ['non', I.stop, 'Arrêter la mission', () => o.arreter()] : ['go', I.partir, 'Commencer', () => o.commencer(m)], ['dis', I.ecouter, 'Écouter', () => void o.parler(`route-${m.id}`)]);
    }
  }
  function zoom(p) { const z = el('div', 'zoom', `${img(p.id)}<span>${p.nom}</span>`); touche(z, () => z.remove()); page.append(z); void o.parler(`panneau-${p.id}`); }
  function panneaux(corps) {
    const f = el('div', 'familles'), g = el('div', 'g pan'); corps.append(f, g);
    for (const F of FAMILLES) { const p = PANNEAUX.find((x) => x.id === EXEMPLES[F.id]?.[0]) || PANNEAUX.find((x) => x.famille === F.id); f.append(touche(el('button', famille === F.id ? 'ici' : '', img(p.id), F.titre), () => { o.clic(); famille = F.id; dessiner(); })); }
    const L = PANNEAUX.filter((p) => p.famille === famille); for (const p of [...L].sort((a, b) => o.a(`panneau-${b.id}`) - o.a(`panneau-${a.id}`))) g.append(touche(el('button', o.a(`panneau-${p.id}`) ? '' : 'cache', img(p.id), p.nom), () => zoom(p)));
  }
  function dessiner() {
    const y = page.querySelector('.corps')?.scrollTop || 0; page.replaceChildren();
    const h = el('div', 'haut'); h.append(touche(el('button', 'rond', I.fermer, 'Fermer'), () => o.fermer()), el('div', 'vide'), el('div', 'compte', `${img('ab25')}<b>${vus()}</b>`, `${vus()} panneaux sur ${PANNEAUX.length}`), el('div', 'compte', `${I.etoile}<b>${ROUTE.missions.filter((m) => o.faite(m.id)).length}</b>`, 'Missions réussies'), touche(el('button', 'rond', I.film, 'Le film du tutoriel'), () => o.tutoriel()));
    const corps = el('div', 'corps'); ({ vehicules, missions, panneaux })[onglet](corps);
    const b = el('div', 'onglets'); for (const [k, html, dit] of [['vehicules', '<img src="/images/route-voiture.webp" alt="">', 'Les véhicules'], ['missions', I.drapeau, 'Les missions'], ['panneaux', img('ab4'), 'Mon carnet de panneaux']]) { const x = touche(el('button', onglet === k ? 'ici' : '', html, dit), () => { o.clic(); onglet = k; choisi = null; dessiner(); page.querySelector('.corps').scrollTop = 0; }); x.dataset.onglet = k; b.append(x); }
    page.append(h, corps, b); corps.scrollTop = y;
    page.querySelector('.choisie')?.scrollIntoView({ block: 'nearest' });
  }
  return { la: () => page.classList.contains('la'), montrer: () => { choisi = o.enCours() || o.actif() || null; if (o.enCours()) onglet = 'missions'; classe = null; page.classList.add('la'); dessiner(); }, cacher: () => page.classList.remove('la'), enlever: () => { page.remove(); css.remove(); } };
}
