// Les écrans par-dessus l'aventure : le menu, les courses contre l'ordinateur, la boutique des artefacts, l'atelier où
// l'enfant dessine sa piste et décore son île, et les règles du jeu. `S` : ce que prête scene-aventure.js.
import { NIVEAUX } from './aventure-course.js';
import { ARTEFACTS, MODELES, THEMES, COINS, MIN, MAX, PLACES, pisteLibre, emplacements, reparer } from './aventure-piste.js';
import { FAMILLE, QUESTIONS, membre } from './famille.js';
import { CONTES } from './aventure-contes.js';
import { sons } from './circuit-sons.js';
import { AFFINITES_CARTES, palierCartes, cadeauxIle, reclamerCadeauIle, imageCarte, cartesExposees } from './aventure-cartes.js';

const $ = (s) => document.querySelector(s);
const el = (balise, classe, texte) => { const n = document.createElement(balise); if (classe) n.className = classe; if (texte !== undefined) n.textContent = texte; return n; };
export const REGLES = [
  ['Explore', 'Glisse ton doigt à gauche pour marcher. À droite, tourne la vue. Le gros bouton vert te fait sauter.'],
  ['Apprends', 'Chaque pierre levée est une leçon. Réussis-la : la pierre s\'allume, et tu gagnes des étoiles.'],
  ['Saute sur les vilains', 'Hop, sur leur tête : ils sourient et te donnent des pièces. La Piquante, elle, on la contourne !'],
  ['Trouve les pouvoirs', 'La fleur lance de la lumière. L\'étoile et le petit Riko te rendent invincible.'],
  ['Prends le volant', 'Roule dans tous les mondes. Les boîtes donnent un objet : touche le bouton pour le lancer.'],
  ['Gagne la coupe', 'Cours contre tes amis, dans les cinq mondes. Trois niveaux : Tout doux, Vif et Champion.'],
  ['Construis ton île', 'Achète des artefacts avec tes pièces et tes étoiles, dessine ta piste, et pose tes jeux préférés.'],
  ['Rallume l\'Arbre-Livre', 'Dix pierres ouvrent le temple d\'un monde. Cinq cristaux, et toute la forêt est sauvée !'],
];

export function creerMenus(S) {
  const f = $('#feuille'), corps = $('#corps'); let retour = null;
  function ouvrir(titre, sous, classe = '') { S.parle(true); sons.clic(); $('#ftitre').textContent = titre; $('#fsous').textContent = sous; corps.className = classe; corps.replaceChildren(); f.classList.add('la'); f.scrollTop = 0; bourse(); }
  function fermer() { f.classList.remove('la'); S.parle(false); const r = retour; retour = null; r?.(); }
  const bourse = () => { $('#bpieces').textContent = S.donnees.pieces; $('#betoiles').textContent = S.etoiles(); };
  const bouton = (texte, action, classe = 'grand') => { const b = el('button', classe, texte); b.onclick = action; return b; };

  // ---------------------------------------------------------------- le menu
  function menu() {
    if (S.occupe()) return; ouvrir('Mon aventure', 'Que veux-tu faire ?', 'tuiles');
    for (const [nom, mot, ic, coul, action] of [['Le Grand Monde', '36 km de routes', 'kart', '#c98a00', () => { fermer(); if (S.monde.id === 'grand') S.carte(); else S.aller('grand'); }], ['Le pays Gourmand', 'recettes et menus', 'gourmand', '#e07a1f', () => { fermer(); S.aller('gourmand'); }], ['Jouer à plusieurs', S.amis.relie() ? 'tes amis sont là' : 'sur le même Wi-Fi', 'coeur', '#2864b7', () => amis()], ['Faire la course', 'contre tes amis', 'kart', '#d5271f', () => courses()], ['Tous les jeux', `${S.donnees.jeux.length} jeux`, 'jeu', '#c2459b', () => jeux()], ['Mon île', 'y aller', 'maison', '#2e8b57', () => { fermer(); S.aller('ile'); }], ['Mes cartes', 'affinités et galerie', 'livre', '#7754bc', () => cartesAventure()], ['Jouer à deux', 'avec un adulte', 'coeur', '#c43d5e', () => { fermer(); S.envoyer('cooperation'); }], ['Construire', 'ma piste, mes décors', 'outil', '#0e8f96', () => atelier()], ['La boutique', 'les artefacts', 'coffre', '#b97a00', boutique], ['Ma famille', 'les Riko', 'coeur', '#c43d5e', () => { fermer(); S.aller('famille'); }], ['Le garage', 'karts et baskets', 'kart', '#7754bc', () => { fermer(); S.garage(); }], ['Les mondes', 'la carte', 'etoile', '#2864b7', () => { fermer(); S.carte(); }], ['Les contes', 'racontés par Riko', 'conte', '#b0416b', contes], ['Comment jouer ?', 'les règles', 'livre', '#5b6f9c', () => regles()], ['Le joystick', 'je m\'entraîne', 'jeu', '#23324a', async () => { fermer(); if (S.monde.id !== 'arbre') await S.aller('arbre'); S.tutoriel(); }]]) {
      const b = el('button'); b.style.background = coul; b.innerHTML = S.svg(ic); b.append(el('b', '', nom), el('small', '', mot)); b.onclick = action; corps.append(b);
    }
  }

  // ---------------------------------------------------------------- les courses contre l'ordinateur
  function courses(grand) {
    ouvrir('Les courses', 'Toi contre trois amis, pilotés par le jeu', 'courses'); const r = { circuit: 0, ...S.jeu.reglage() }; if (grand === 'grand') { r.monde = 'grand'; r.circuit = Math.max(0, S.monde.plan.circuits.indexOf(S.monde.piste)); }
    const dessiner = () => {
      corps.replaceChildren(el('h2', '', 'La piste')); const p = el('div', 'pistes');
      for (const [id, nom] of [['terre', 'Terre'], ['feu', 'Feu'], ['eau', 'Eau'], ['vent', 'Air'], ['air', 'Éther'], ['ile', 'Mon île'], ['grand', 'Grand Monde']]) { const b = el('button', r.monde === id ? 'ici' : ''); b.dataset.m = id; b.innerHTML = `<i style="background:${S.couleur(id)}">${S.svg(id === 'ile' ? 'maison' : id === 'grand' ? 'kart' : id)}</i>`; const g = Object.keys(NIVEAUX).filter((n) => S.donnees.eclats.includes(`course-${id}-${n}`)).length; b.append(el('b', '', nom), el('small', '', '★'.repeat(g) + '☆'.repeat(3 - g))); b.onclick = () => { r.monde = id; sons.clic(); dessiner(); }; p.append(b); }
      corps.append(p); if (r.monde === 'grand') { const q = el('div', 'pistes'); ['Les Racines', 'Les Vagues', 'Les Nuages', 'Le Volcan', 'Les Étoiles', 'Les Cœurs'].forEach((nom, i) => { const m = ['terre', 'eau', 'vent', 'feu', 'air', 'coeur'][i], b = el('button', r.circuit === i ? 'ici' : ''); b.innerHTML = `<i style="background:${S.couleur(m === 'coeur' ? 'harmonie' : m)}">${S.svg(m)}</i>`; b.append(el('b', '', nom), el('small', '', '700 m')); b.onclick = () => { r.circuit = i; sons.clic(); dessiner(); }; q.append(b); }); corps.append(el('h2', '', 'Le circuit'), q); }
      corps.append(el('h2', '', 'Le niveau')); const n = el('div', 'niveaux');
      for (const [id, N] of Object.entries(NIVEAUX)) { const b = el('button', r.niveau === id ? 'ici' : ''); b.dataset.n = id; b.append(el('b', '', N.nom), el('small', '', N.mot), el('em', '', S.donnees.coupes.includes(id) ? 'coupe gagnée !' : `pièces × ${String(N.prix).replace('.', ',')}`)); b.onclick = () => { r.niveau = id; sons.clic(); dessiner(); }; n.append(b); }
      corps.append(n, bouton('Une course', () => { fermer(); S.jeu.demarrerCourse({ ...r }); }), bouton('La grande coupe des éléments', () => { fermer(); S.jeu.demarrerCourse({ ...r, enCoupe: true }); }, 'grand or'));
    }; dessiner();
  }

  // ---------------------------------------------------------------- tous les jeux de l'application, par monde ; ou ceux d'un seul village
  function jeux(village = null) {
    const tous = S.donnees.jeux, lieux = Object.entries(S.donnees.mondes).map(([m, d]) => [m, d.villages.map((v) => [v.id, v.nom])]); lieux.unshift(['arbre', [['arbre', 'Les jeux de la forêt']]]);
    const nom = lieux.flatMap((l) => l[1]).find((v) => v[0] === village)?.[1], ouvert = (j) => !j.num && !j.manque; let ici = S.monde.id in S.donnees.mondes ? S.monde.id : 'arbre';
    const siens = village ? tous.filter((j) => j.salle === village) : tous, n = siens.filter(ouvert).length;
    ouvrir(nom || 'Tous les jeux', n < siens.length ? `${n} sur ${siens.length} ouverts. Une leçon ouvre un jeu !` : 'Ils sont tous ouverts. Bravo !', 'jeux');
    const carte = (j) => {
      const b = el('button', ouvert(j) ? 'jeu' : 'jeu ferme'), i = el('img'); i.src = `/affiches/affiche-${j.id}.webp`; i.alt = ''; i.loading = 'lazy'; b.dataset.j = j.id;
      b.append(i, el('b', '', j.titre), el('small', '', ouvert(j) ? '★'.repeat(j.etoiles) + '☆'.repeat(3 - j.etoiles) : j.num ? `Leçon ${j.num} d'abord` : `Encore ${j.manque} leçon${j.manque > 1 ? 's' : ''}`));
      b.onclick = () => { if (ouvert(j)) { fermer(); sons.turbo(); S.envoyer('jeu', { id: j.id }); } else if (j.num) { fermer(); sons.eclat(); S.envoyer('pierre', { num: j.num }); } else { sons.verrou(); $('#fsous').textContent = `Fais encore ${j.manque} leçon${j.manque > 1 ? 's' : ''} pour ouvrir « ${j.titre} »`; f.scrollTop = 0; } }; return b;
    };
    const grille = (id, titre) => { const l = tous.filter((j) => j.salle === id).sort((a, b) => ouvert(b) - ouvert(a)); if (!l.length) return; if (titre) corps.append(el('h2', '', titre)); const g = el('div', 'grille'); g.append(...l.map(carte)); corps.append(g); };
    if (village) return grille(village);
    const peindre = () => { const r = el('div', 'onglets'); r.append(...lieux.map(([m]) => { const b = el('button', m === ici ? 'ici' : '', { arbre: 'La forêt', terre: 'Terre', feu: 'Feu', eau: 'Eau', vent: 'Air', air: 'Éther' }[m] || m); b.dataset.m = m; b.onclick = () => { ici = m; sons.clic(); peindre(); }; return b; })); corps.replaceChildren(r); for (const [id, t] of lieux.find((l) => l[0] === ici)[1]) grille(id, t); };
    peindre();
  }

  // ---------------------------------------------------------------- les cartes : affinités, vitrine et cadeaux de l'île.
  function cartesAventure(element = 'terre') {
    const d = S.donnees, t = d.cartesAventure?.totaux || {}, aff = AFFINITES_CARTES.find((a) => a.id === element) || AFFINITES_CARTES[0];
    element = aff.id;
    ouvrir('Mes cartes', (t.cartes || 0) + ' cartes · ' + (t.familles || 0) + ' familles réunies · ' + (t.magies || 0) + ' magiques', 'jeux');
    corps.append(el('p', '', 'Tes cartes restent à toi. Elles renforcent tes pouvoirs et font grandir ton île, sans changer les règles du duel.'));
    const choix = el('div', 'onglets');
    for (const a of AFFINITES_CARTES) {
      const b = bouton(a.nom + ' · ' + palierCartes(d, a.id).rang + '/3', () => cartesAventure(a.id), a.id === element ? 'ici' : '');
      b.style.borderColor = a.id === element ? '#ffd23d' : ''; choix.append(b);
    }
    const p = palierCartes(d, element);
    corps.append(choix, el('h2', '', aff.nom + ' · ' + p.titre), el('p', '', p.cartes + ' cartes, ' + p.familles + '/' + p.total + ' familles complètes. ' + p.prochain));
    const cadeau = cadeauxIle(d).find((a) => a.id === element), art = el('div', 'article'), i = el('img'), info = el('div');
    i.src = '/aventure/art-' + cadeau.artefact + '.webp'; i.alt = '';
    info.append(el('b', '', cadeau.recompense), el('small', '', cadeau.possede ? 'Le décor est à toi !' : cadeau.gagne ? 'Cadeau de tes familles réunies.' : cadeau.mot + ' Réunis trois familles pour le gagner.'));
    const b = bouton(cadeau.possede ? 'Poser' : cadeau.gagne ? 'Recevoir' : 'À gagner', () => {
      if (!cadeau.possede && !reclamerCadeauIle(d, element)) return;
      if (!cadeau.possede) { sons.fanfare(); S.garder(true); }
      atelier('art:' + cadeau.artefact);
    }, cadeau.possede ? 'pose' : cadeau.gagne ? 'peut' : 'cher');
    b.disabled = !cadeau.gagne && !cadeau.possede;
    art.append(i, info, b); corps.append(el('h2', '', 'Mon décor à gagner'), art);
    const cartes = (d.cartesAventure?.galerie || []).filter((c) => c.monde === element && imageCarte(c));
    if (cartes.length) {
      const g = el('div', 'grille');
      for (const c of cartes) {
        const cadre = el('div', 'jeu'), image = el('img'); image.src = imageCarte(c); image.alt = c.nom; image.loading = 'lazy'; image.style.objectFit = 'contain';
        cadre.append(image, el('b', '', c.nom), el('small', '', c.forme)); g.append(cadre);
      }
      corps.append(el('h2', '', 'Ma vitrine'), g, bouton('Exposer une carte sur mon île', () => atelier('carte:' + element)));
    } else corps.append(el('p', '', 'Cette vitrine attend ta première carte.'));
    if (t.supreme) corps.append(el('p', '', 'Toutes les cartes magiques sont réunies ! Retrouvez la carte suprême dans votre album.'));
    corps.append(bouton('Ouvrir mon jeu de cartes', () => { fermer(); S.envoyer('album-cartes'); }, 'grand or'), bouton('Mon île', () => { fermer(); S.aller('ile'); }, 'grand gris'));
  }

  // ---------------------------------------------------------------- la boutique
  function boutique() {
    ouvrir('La boutique', 'Des artefacts pour décorer ton île et ta piste', 'boutique');
    for (const a of ARTEFACTS) {
      const c = el('div', 'article'), i = el('img'); i.src = `/aventure/art-${a.id}.webp`; i.alt = ''; const t = el('div'); t.append(el('b', '', a.nom), el('small', '', a.mot)); const b = el('button');
      const peindre = () => { const a_ = S.donnees.artefacts.includes(a.id), peut = S.donnees.pieces >= a.pieces && S.etoiles() >= a.etoiles; b.className = a_ ? 'pose' : peut ? 'peut' : 'cher'; b.innerHTML = a_ ? 'Poser' : `<span>${a.pieces} ●</span><span>${a.etoiles} ★</span>`; b.setAttribute('aria-label', a_ ? `Poser ${a.nom}` : `Acheter ${a.nom} : ${a.pieces} pièces et ${a.etoiles} étoiles`); };
      b.onclick = () => {
        if (S.donnees.artefacts.includes(a.id)) return atelier(`art:${a.id}`);
        const mp = a.pieces - S.donnees.pieces, me = a.etoiles - S.etoiles(); if (mp > 0 || me > 0) { sons.verrou(); $('#fsous').textContent = `Il te manque ${[mp > 0 && `${mp} pièces`, me > 0 && `${me} étoile${me > 1 ? 's' : ''}`].filter(Boolean).join(' et ')}. ${me > 0 ? 'Les étoiles se gagnent dans les leçons !' : 'Fais une course !'}`; return; }
        S.donnees.pieces -= a.pieces; S.donnees.depense += a.etoiles; S.donnees.artefacts.push(a.id); S.garder(); sons.achat(); bourse(); $('#fsous').textContent = `${a.nom} : c'est à toi ! Touche « Poser ».`; corps.querySelectorAll('.article').forEach((x) => x.peindre());
      };
      c.peindre = peindre; peindre(); c.append(i, t, b); corps.append(c);
    }
  }

  // ---------------------------------------------------------------- l'atelier : dessiner la piste, poser les décors
  function atelier(enMain = null) {
    const p = reparer(S.donnees.piste); let main = enMain, change = false; ouvrir('Mon atelier', 'Tire les ronds blancs pour dessiner ta piste', 'atelier');
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), T = 112; svg.setAttribute('viewBox', `${-T / 2} ${-T / 2} ${T} ${T}`); svg.id = 'plan-ile';
    const n = (nom, a, parent = svg) => { const x = document.createElementNS(NS, nom); for (const [k, v] of Object.entries(a)) x.setAttribute(k, v); parent.append(x); return x; };
    const SOL = { terre: ['#7cc45a', '#3a9fe0', '#e6cf9c'], feu: ['#a8482c', '#ff7a1f', '#d99a68'], eau: ['#9fd98a', '#27b6cf', '#f1e3bd'], vent: ['#dcb75e', '#8fc9e8', '#c79a5e'] };
    const garder = () => { S.donnees.piste = JSON.parse(JSON.stringify(p)); change = true; S.garder(); };
    const vignette = (v) => { const [g, id] = v.split(':'); if (g === 'carte') return imageCarte(cartesExposees(S.donnees).find((x) => x.id === id)?.carte); return g === 'jeu' ? `/affiches/affiche-${id}.webp` : `/aventure/art-${id}.webp`; };
    function dessiner() {
      const P = pisteLibre(p.r), [herbe, mer, route] = SOL[p.theme], d = `M${P.pts.map(([x, z]) => `${x.toFixed(1)} ${z.toFixed(1)}`).join('L')}Z`; svg.replaceChildren(); svg.style.background = mer;
      n('circle', { r: 51, fill: '#f6e7bf' }); n('circle', { r: 49, fill: herbe }); n('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 7.4 }); n('path', { d, fill: 'none', stroke: route, 'stroke-width': 6 }); n('path', { d, fill: 'none', stroke: '#fff9', 'stroke-width': 0.6, 'stroke-dasharray': '2 2.5' });
      const s = P.sur(0); for (let i = 0; i < 6; i++) n('rect', { x: s.x - 0.8, y: s.z - 3 + i, width: 1.6, height: 1, fill: i % 2 ? '#23324a' : '#fff' });
      emplacements(p.r).forEach((e, i) => {
        const v = p.poses[i], g = n('g', { class: 'place', 'data-i': i, transform: `translate(${e.x} ${e.z})` }); n('circle', { r: 5, fill: v ? '#fffdf6' : '#ffffff55', stroke: '#fff', 'stroke-width': 0.9, 'stroke-dasharray': v ? 'none' : '1.8 1.3' }, g);
        if (v && vignette(v)) n('image', { href: vignette(v), x: -4.3, y: -4.3, width: 8.6, height: 8.6 }, g); else n('path', { d: 'M-1.9 0H1.9M0-1.9V1.9', stroke: '#fff', 'stroke-width': 1.1, 'stroke-linecap': 'round' }, g);
        g.onclick = () => { if (main) { const surPiste = ARTEFACTS.find((a) => `art:${a.id}` === main)?.sur; if (surPiste && i >= 8) { sons.verrou(); $('#fsous').textContent = 'Celui-ci se pose au-dessus de la piste : choisis un rond dehors.'; return; } for (const k in p.poses) if (p.poses[k] === main) delete p.poses[k]; p.poses[i] = main; sons.pose(); } else if (v) { delete p.poses[i]; sons.plop(); } else { $('#fsous').textContent = 'Choisis d\'abord un décor, en bas.'; sons.clic(); return; } garder(); dessiner(); };
      });
      p.r.forEach((r, i) => { const a = i / COINS * Math.PI * 2, c = n('circle', { class: 'poignee', cx: Math.sin(a) * r, cy: Math.cos(a) * r, r: 3.1, fill: '#fff', stroke: '#e8731a', 'stroke-width': 1.4 }); c.dataset.p = i; });
    }
    let tire = null;
    svg.onpointerdown = (e) => { const i = e.target.dataset?.p; if (i !== undefined) { tire = Number(i); svg.setPointerCapture(e.pointerId); e.preventDefault(); } };
    svg.onpointermove = (e) => { if (tire === null) return; const b = svg.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width - 0.5) * T, z = ((e.clientY - b.top) / b.height - 0.5) * T, a = tire / COINS * Math.PI * 2; p.r[tire] = Math.min(MAX, Math.max(MIN, x * Math.sin(a) + z * Math.cos(a))); dessiner(); };
    svg.onpointerup = svg.onpointercancel = () => { if (tire === null) return; tire = null; p.r = reparer(p).r; sons.pose(); garder(); dessiner(); };
    const rangee = (classe) => { const r = el('div', `rangee ${classe}`); corps.append(r); return r; };
    corps.append(svg);
    const themes = rangee('themes'), peindreThemes = () => themes.replaceChildren(...Object.entries(THEMES).map(([id, nom]) => { const b = el('button', p.theme === id ? 'ici' : '', nom); b.onclick = () => { p.theme = id; sons.clic(); garder(); peindreThemes(); dessiner(); }; return b; }), ...MODELES.map((m) => { const b = el('button', 'modele', m.nom); b.onclick = () => { p.r = [...m.r]; sons.pose(); garder(); dessiner(); }; return b; }));
    peindreThemes(); corps.append(el('h2', '', 'Mes décors et mes jeux'));
    const palette = rangee('palette'), peindrePalette = () => {
      const miens = [...S.donnees.artefacts.map((id) => [`art:${id}`, ARTEFACTS.find((a) => a.id === id)?.nom]), ...(S.donnees.mesJeux || []).map((j) => [`jeu:${j.id}`, j.titre]), ...cartesExposees(S.donnees).map((a) => ['carte:' + a.id, 'Vitrine ' + a.nom])].filter((x) => x[1]);
      palette.replaceChildren(...miens.map(([v, nom]) => { const b = el('button', main === v ? 'ici' : ''), i = el('img'); b.dataset.v = v; i.src = vignette(v); i.alt = ''; i.loading = 'lazy'; b.append(i, el('small', '', nom)); b.onclick = () => { main = main === v ? null : v; sons.clic(); $('#fsous').textContent = main ? `${nom} : touche un rond pour le poser` : 'Tire les ronds blancs pour dessiner ta piste'; peindrePalette(); }; return b; }));
      const b = el('button', 'plus'); b.innerHTML = S.svg('coffre'); b.append(el('small', '', 'La boutique')); b.onclick = boutique; palette.prepend(b);
    }; peindrePalette(); dessiner();
    corps.append(bouton('Mes cartes et leurs cadeaux', () => cartesAventure(), 'grand gris'));
    corps.append(bouton('Rouler sur ma piste !', () => { retour = null; fermer(); S.aller('ile', change); }));
    retour = () => { if (change && S.monde.id === 'ile') S.aller('ile', true); };
  }

  // ---------------------------------------------------------------- les contes déjà vus se revoient ; les autres attendent dans leur monde
  function contes() {
    ouvrir('Les contes', 'Cinq petits riens, racontés par Riko', 'niveaux');
    for (const [id, k] of Object.entries(CONTES)) { const vu = S.donnees.contes.includes(id), b = el('button', vu ? '' : 'loin'); b.append(el('b', '', vu ? k.titre : 'Un conte à découvrir'), el('small', '', vu ? k.sous : `Il t'attend : ${S.nom(id)}`), el('em', '', vu ? '▶' : '')); b.onclick = async () => { if (!vu) { sons.verrou(); return; } fermer(); if (S.monde.id !== id) await S.aller(id); S.raconter(id, true); }; corps.append(b); }
  }

  // ---------------------------------------------------------------- l'arbre généalogique : chaque portrait à sa place, puis le quiz de la famille
  function arbre() {
    ouvrir("L'arbre de la famille", 'Touche un portrait, puis sa place dans l\'arbre', 'genealogie'); let main = null; const places = new Set(['renardeau']), a = el('div', 'arbre'), reserve = el('div', 'portraits'), rang = ['L\'arrière-grand-mère', 'Les grands-parents', 'Les parents, l\'oncle et la tante', 'Les enfants'];
    const img = (id) => { const i = el('img'); i.src = id === 'renardeau' ? '/renardeau/renardeau-tete.webp' : `/aventure/fam-${id}.webp`; i.alt = membre(id).nom; return i; };
    const dessiner = () => {
      a.replaceChildren(); rang.forEach((r, g) => { a.append(el('h2', '', r)); const l = el('div', 'rang'); for (const m of FAMILLE.filter((x) => x.g === g)) { const b = el('button', places.has(m.id) ? 'mis' : ''); b.dataset.id = m.id; if (places.has(m.id)) b.append(img(m.id), el('small', '', m.nom)); else b.append(el('i', '', '?'), el('small', '', m.role.replace(/^l'|^la |^le /, ''))); b.onclick = () => poser(m.id); l.append(b); } a.append(l); });
      reserve.replaceChildren(...FAMILLE.filter((m) => !places.has(m.id)).sort((x, y) => (x.id < y.id ? -1 : 1)).map((m) => { const b = el('button', main === m.id ? 'ici' : ''); b.dataset.p = m.id; b.append(img(m.id), el('small', '', m.nom)); b.onclick = () => { main = m.id; sons.clic(); $('#fsous').textContent = `${m.nom} : « ${m.mot} »`; dessiner(); }; return b; }));
    };
    const poser = (id) => { if (!main || places.has(id)) return; const m = membre(main), ok = id === main || membre(id).role === m.role; if (!ok) { sons.verrou(); $('#fsous').textContent = `Pas tout à fait. ${m.nom}, c'est ${m.role}.`; return; } places.add(main); sons.pose(); $('#fsous').textContent = `${m.nom}, c'est ${m.role} de Riko. Bravo !`; main = null; dessiner(); if (places.size === FAMILLE.length) { sons.fanfare(); if (!S.donnees.eclats.includes('arbre-famille')) { S.gagnerEclat('arbre-famille'); S.gagnerPieces(20); } setTimeout(() => quiz(0, 0), 1700); } };
    dessiner(); corps.append(reserve, a, bouton('Passer au quiz de la famille', () => quiz(0, 0), 'grand gris'));
  }
  function quiz(k, bons) {
    ouvrir('Le quiz de la famille', `Question ${Math.min(k + 1, QUESTIONS.length)} sur ${QUESTIONS.length}`, 'quiz');
    if (k >= QUESTIONS.length) { $('#fsous').textContent = 'Bravo !'; corps.append(el('p', 'grandmot', `${bons} bonne${bons > 1 ? 's' : ''} réponse${bons > 1 ? 's' : ''} sur ${QUESTIONS.length}.`), el('p', '', bons >= 6 ? 'Tu connais la famille par cœur !' : 'Va parler à la famille, puis reviens essayer.'), bouton('Je recommence', () => quiz(0, 0), 'grand gris'), bouton('Terminé', fermer)); if (bons >= 6 && !S.donnees.eclats.includes('quiz-famille')) { S.gagnerEclat('quiz-famille'); S.gagnerPieces(25); sons.fanfare(); } return; }
    const [q, ...r] = QUESTIONS[k], juste = r[0], mot = r[3], choix = r.slice(0, 3).map((t, i) => [t, (i * 7 + k * 5 + 3) % 11]).sort((x, y) => x[1] - y[1]).map((x) => x[0]); corps.append(el('p', 'grandmot', q)); let faux = false;
    for (const t of choix) corps.append(bouton(t, (e) => { if (t !== juste) { faux = true; sons.verrou(); e.currentTarget.classList.add('non'); $('#fsous').textContent = 'Presque ! Essaie encore.'; return; } sons.piece(); corps.querySelectorAll('.grand').forEach((b) => { b.disabled = true; if (b.textContent === juste) b.classList.add('oui'); }); corps.append(el('p', 'mot', mot), bouton('Suivant', () => quiz(k + 1, bons + (faux ? 0 : 1)))); corps.lastChild.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, 'grand reponse'));
  }

  // ---------------------------------------------------------------- les règles, en images
  function regles(k = 0) {
    ouvrir('Comment jouer ?', `${k + 1} sur ${REGLES.length}`, 'regles'); const [t, m] = REGLES[k], i = el('img'); i.src = `/aventure/regle-${'abcdefgh'[k]}.webp`; i.alt = ''; const pts = el('div', 'points'); REGLES.forEach((_, j) => pts.append(el('i', j === k ? 'ici' : '')));
    const r = el('div', 'deux'); if (k) r.append(bouton('Avant', () => regles(k - 1), 'grand gris')); r.append(bouton(k < REGLES.length - 1 ? 'Suivant' : 'Je joue !', () => (k < REGLES.length - 1 ? regles(k + 1) : fermer()))); corps.append(i, el('h2', '', t), el('p', '', m), pts, r);
    if (!S.donnees.vu) { S.donnees.vu = true; S.garder(); }
  }
  $('#ffermer').onclick = fermer;
  // ---------------------------------------------------------------- les amis reliés par le même Wi-Fi (aventure-amis.js)
  /** Pas encore reliés : l'application ouvre la page des codes. Sinon : où sont les amis, les rejoindre, leur dire un mot. */
  function amis() {
    if (!S.amis.relie()) {
      if (f.classList.contains('la')) fermer();
      S.envoyer('amis');
      return;
    }
    if (!f.classList.contains('la') && S.occupe()) return;
    const l = S.amis.liste();
    ouvrir('Mes amis', l.length ? 'Touche un ami pour le rejoindre' : "Personne pour l'instant : donne ton code !", 'niveaux');
    for (const a of l) {
      const b = el('button');
      b.append(el('b', '', a.nom), el('small', '', a.monde ? S.nomMonde(a.monde) : 'Il arrive…'), el('em', '', a.monde ? 'Rejoindre' : ''));
      b.onclick = async () => {
        if (!a.monde) return;
        fermer();
        if (S.jeu.enCourse()) return;
        if (a.monde === 'harmonie' && S.donnees.cristaux.length < 5) {
          S.bandeau("Le jardin de l'Amour", 'Il faut les cinq cristaux');
          return;
        }
        if (a.monde !== S.monde.id) await S.aller(a.monde);
        S.pres(a.n);
      };
      corps.append(b);
    }
    if (l.length) {
      corps.append(el('h2', '', 'Dire un mot'));
      const r = el('div', 'motsamis');
      for (const m of S.amis.mots())
        r.append(
          bouton(
            m.texte,
            () => {
              fermer();
              S.amis.mot(m);
            },
            '',
          ),
        );
      corps.append(r);
    }
    corps.append(
      bouton(
        'Le code, ou se quitter',
        () => {
          fermer();
          S.envoyer('amis');
        },
        'grand gris',
      ),
    );
  }

  return { amis, jeux, menu, courses, boutique, atelier, cartesAventure, regles, arbre, quiz, fermer, PLACES };
}
