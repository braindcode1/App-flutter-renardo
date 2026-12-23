// Les cartes à collectionner dans les jeux : choisir un personnage parmi toutes les images (406 animaux et 406
// Végéfruités, assets/cartes/) et le faire bouger dans la scène. Les images ne sont jamais modifiées.
//   const c = await creerCartes(api, m);
//   const carte = await c.choisir('Qui est le héros ?');      → { id, nom, espece }
//   const p = await c.personnage(carte, { taille: 1.3, x: 0 });   p.mode('danse'); await p.aller(1, 0.8);
const STYLE = `
#bandeau { z-index: 5; }
#cartes { position: fixed; left: 12px; right: 12px; top: 168px; bottom: 178px; background: #FFF8EC; border-radius: 22px; padding: 10px; overflow-y: auto; touch-action: pan-y; -webkit-overflow-scrolling: touch; display: grid; grid-template-columns: repeat(3, 1fr); grid-auto-rows: max-content; gap: 8px; align-content: start; box-shadow: 0 5px 0 rgba(35,50,74,.2); }
#cartes button { border: 4px solid #fff; border-radius: 16px; padding: 0; overflow: hidden; background: #fff; font: inherit; font-size: 14px; line-height: 1.1; color: #23324A; touch-action: pan-y; }
#cartes img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; background: #FFE7D1; }
#cartes span { display: block; padding: 3px 2px 5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#cartes .choisi { border-color: #E8731A; box-shadow: 0 0 0 3px #E8731A; }
@media (orientation: landscape) { #cartes { right: 56%; top: 134px; bottom: 14px; } }
`;
export const imageCarte = (id) => `/cartes/${id}.webp`;

export async function creerCartes(api, m) {
  const { THREE, scene } = api;
  const donnees = await fetch('/cartes/cartes.json').then((r) => r.json());
  const nums = Object.keys(donnees).filter((n) => /^\d+$/.test(n)).map(Number).sort((a, b) => a - b);
  const COLLECTIONS = {
    animaux: nums.map((n) => ({ id: `carte-${n}`, nom: donnees[n].nom, espece: donnees[n].animal })),
    vege: nums.filter((n) => donnees[n].vege).map((n) => ({ id: `vege-${n}`, nom: donnees[n].vege.nom, espece: donnees[n].vege.animal })),
  };
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);
  let vue = 'animaux';

  /** Toutes les cartes à l'écran : l'enfant fait défiler, touche une image, puis valide. */
  async function choisir(titre) {
    const { hud } = api;
    hud.question(titre);
    const avant = m.zone.style.getPropertyValue('--haut');
    m.zone.style.setProperty('--haut', '142px');
    const grille = document.createElement('div');
    grille.id = 'cartes';
    document.body.insertBefore(grille, m.zone);
    let choix = null;
    const marquer = (carte, montrer) => {
      choix = carte;
      grille.querySelector('.choisi')?.classList.remove('choisi');
      const el = grille.querySelector(`[data-carte="${carte.id}"]`);
      el.classList.add('choisi');
      if (montrer) el.scrollIntoView({ block: 'center' });
      const ok = m.bouton('ok');
      ok.disabled = false;
      ok.textContent = `Je choisis ${carte.nom}`;
    };
    const remplir = () => {
      grille.innerHTML = COLLECTIONS[vue].map((c) => `<button data-carte="${c.id}"><img loading="lazy" decoding="async" alt="${c.espece}" src="${imageCarte(c.id)}"><span>${c.nom}</span></button>`).join('');
      grille.scrollTop = 0;
      for (const k of ['animaux', 'vege']) m.bouton(k).classList.toggle('choisi', k === vue);
    };
    m.panneau(`<div class="rang"><button class="mb" style="--c:#A9500C" data-k="animaux">Animaux</button><button class="mb" style="--c:#2E8B57" data-k="vege">Végéfruités</button><button class="mb" style="--c:#7754BC" data-k="hasard">Au hasard</button></div><div class="rang"><button class="mb" style="--c:#23324A" data-k="ok" disabled>Touche une image</button></div>`);
    grille.addEventListener('click', (e) => {
      const el = e.target.closest('[data-carte]');
      if (el && !api.etat.enPause) marquer(COLLECTIONS[vue].find((c) => c.id === el.dataset.carte));
    });
    remplir();
    for (;;) {
      const k = await m.clic(null, () => (choix ? 'ok' : 'hasard'));
      if (k === 'ok') break;
      if (k === 'hasard') { marquer(COLLECTIONS[vue][api.hasard(COLLECTIONS[vue].length)], true); continue; }
      vue = k;
      choix = null;
      remplir();
      m.bouton('ok').disabled = true;
      m.bouton('ok').textContent = 'Touche une image';
    }
    grille.remove();
    m.panneau('');
    m.zone.style.setProperty('--haut', avant);
    return choix;
  }

  const acteurs = [];
  /** Une carte debout dans la scène, avec son prénom. Modes : repos, marche, saute, danse, tremble, dort. */
  async function personnage(carte, { taille = 1.3, x = 0, z = 0.6 } = {}) {
    const image = new Image();
    image.src = imageCarte(carte.id);
    await image.decode();
    const toile = document.createElement('canvas');
    toile.width = 512; toile.height = 600;
    const c = toile.getContext('2d');
    const rond = (a, b, l, h, r) => { c.beginPath(); c.roundRect(a, b, l, h, r); };
    c.fillStyle = '#fff'; rond(4, 4, 504, 592, 54); c.fill();
    c.save(); rond(24, 24, 464, 464, 40); c.clip(); c.drawImage(image, 24, 24, 464, 464); c.restore();
    c.fillStyle = '#23324A'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let t = 64;
    do c.font = `800 ${t}px Baloo2, system-ui, sans-serif`; while (c.measureText(carte.nom).width > 460 && (t -= 4) > 20);
    c.fillText(carte.nom, 256, 546);
    const texture = new THREE.CanvasTexture(toile);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const groupe = new THREE.Group(), pivot = new THREE.Group();
    const plan = new THREE.Mesh(new THREE.PlaneGeometry(taille * 512 / 600, taille), new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide }));
    plan.position.y = taille / 2;
    pivot.add(plan);
    groupe.add(pivot);
    groupe.position.set(x, 0.05, z);
    scene.add(groupe);
    const p = {
      carte, groupe, pivot, t: Math.random(), etat: 'repos',
      mode(nom) { p.etat = nom; },
      /** Va jusqu'à `vers` (gauche-droite) en marchant, puis reprend son mode. */
      async aller(vers, duree = 0.9) { const avant = p.etat; p.etat = 'marche'; await api.tween(groupe.position, { x: vers }, duree, 'entreeSortie'); p.etat = avant; },
      /** Un tour complet sur lui-même. */
      tourner: (duree = 0.7) => api.tween(groupe.rotation, { y: groupe.rotation.y + Math.PI * 2 }, duree, 'entreeSortie'),
      retirer() { scene.remove(groupe); texture.dispose(); plan.material.dispose(); plan.geometry.dispose(); acteurs.splice(acteurs.indexOf(p), 1); },
    };
    acteurs.push(p);
    return p;
  }
  /** À appeler à chaque image. */
  function maj(dt) {
    for (const p of acteurs) {
      p.t += dt;
      const s = Math.sin, r = p.pivot.rotation, y = p.pivot.position;
      const but = { repos: [s(p.t * 2) * 0.03, 0], marche: [s(p.t * 12) * 0.12, Math.abs(s(p.t * 12)) * 0.1], saute: [0, Math.abs(s(p.t * 5)) * 0.4], danse: [s(p.t * 5.2) * 0.2, Math.abs(s(p.t * 5.2)) * 0.22], tremble: [s(p.t * 38) * 0.05, 0], dort: [0.24 + s(p.t * 1.3) * 0.03, 0] }[p.etat];
      const k = Math.min(1, dt * 14);
      r.z += (but[0] - r.z) * k;
      y.y += (but[1] - y.y) * k;
      p.pivot.scale.y = 1 + (p.etat === 'dort' ? s(p.t * 1.3) * 0.02 : s(p.t * 2.4) * 0.012);
    }
  }
  return { choisir, personnage, maj, COLLECTIONS };
}
