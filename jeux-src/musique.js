// Socle commun des jeux de musique : sons de l'application (assets/musique/), instruments à l'écran, petite scène.
// Aucun micro : l'enfant chante et joue, rien n'est écouté ni enregistré.
//   const m = await creerMusique(api, { ami: ['objet', 'tambour'], sol: '#7754BC' });
//   m.panneau('<button class="mb" data-k="do">do</button>')   le bas de l'écran ; chaque bouton porte un `data-k`
//   m.toucher((k, el) => …)            à chaque appui (tout de suite, comme un vrai instrument)
//   const k = await m.clic(['oui'])    attend un appui (parmi ces clés, ou n'importe laquelle)
//   m.jouer('instruments/piano-do4')   fait entendre un son chargé par m.charger([...])

const STYLE = `
#mus { position: fixed; left: 12px; right: 12px; bottom: max(18px, env(safe-area-inset-bottom)); height: var(--haut, 45vh); display: flex; flex-direction: column; gap: 10px; }
#mus .rang { flex: 1; min-height: 0; display: flex; gap: 8px; }
#mus .carte { min-height: 0; background: #FFF8EC; border-radius: 22px; padding: 8px 12px; text-align: center; font-size: 20px; line-height: 1.25; box-shadow: 0 5px 0 rgba(35,50,74,.2); }
.mb { flex: 1; min-width: 0; min-height: 0; border: 0; border-radius: 20px; padding: 2px 6px; background: var(--c, #2864B7); color: var(--t, #fff); font: inherit; font-size: 21px; line-height: 1.08; box-shadow: inset 0 -7px 0 rgba(0,0,0,.24), 0 3px 0 rgba(35,50,74,.2); transition: transform .12s, filter .12s; touch-action: none; }
.mb small { display: block; font-size: 15px; opacity: .92; }
.mb.grand { font-size: 28px; }
.mb.clair { --c: #fff; --t: #23324A; }
.mb.pousse { transform: translateY(5px) scale(.97); filter: brightness(1.2); }
.mb.joue { filter: brightness(1.3); transform: scale(1.05); outline: 5px solid #fff; }
.mb.choisi { outline: 5px solid #F2B33D; }
.mb.juste { outline: 6px solid #2E8B57; }
.mb.faux { opacity: .45; }
.mb:disabled { opacity: .6; filter: grayscale(1); }
.mb.net:disabled { opacity: 1; filter: none; }
@media (orientation: landscape) { #mus { left: 46%; height: max(58vh, var(--haut, 45vh)); } }
@media (min-width: 600px) and (min-height: 600px) {
  #mus { left: max(14px, 50% - 500px); right: max(14px, 50% - 500px); }
  #mus .carte { font-size: 28px; } #mus .carte small { font-size: 24px; } #mus .carte .ecrit { font-size: 36px; } .mb { font-size: 27px !important; } .mb small { font-size: 20px; } .mb.grand { font-size: 36px !important; }
}
@media (min-width: 600px) and (min-height: 600px) and (orientation: landscape) { #mus { left: 48%; right: 14px; } }
`;
/** Couleur de chaque note, la même dans tous les jeux de musique. */
export const COULEUR_NOTE = { do: '#C0392B', 'ré': '#D2600F', mi: '#A97400', fa: '#2E8B57', sol: '#0E7490', la: '#2864B7', si: '#7754BC' };
/** 'piano-re4' → 'ré' */
export const nomNote = (n) => n.replace(/^.*-(?=[a-z]+\d)/, '').replace(/\d/, '').replace('re', 'ré');

export async function creerMusique(api, { ami = null, sol = '#7754BC', cadre = null, haut = 45 } = {}) {
  const { THREE, scene, hud, etat, renard } = api;
  const vitesse = new URLSearchParams(location.search).has('vite') ? 4 : 1;

  // ---------- sons
  let ac = null;
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
  const sortie = ac && ac.createDynamicsCompressor();
  if (sortie) sortie.connect(ac.destination);
  const reveiller = () => { if (ac && ac.state === 'suspended' && !document.hidden) ac.resume().catch(() => {}); };
  addEventListener('pointerdown', reveiller);
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else reveiller(); });
  const tampons = {};
  const chemin = (n) => (/\.(mp3|ogg)$/.test(n) ? n : `${n}.mp3`);
  const charger = (noms) => Promise.all(noms.filter((n) => !tampons[n]).map(async (n) => {
    const r = await fetch(`/musique/${chemin(n)}`);
    if (!r.ok) throw new Error(`son absent : ${n}`);
    const donnees = await r.arrayBuffer();
    if (ac) tampons[n] = await ac.decodeAudioData(donnees);
  }));
  await charger(['effets/applaudissements']).catch(console.error);
  /** Joue un son ; renvoie { arreter(fondu), gain }. `quand` : heure de l'horloge audio (m.heure()). */
  function jouer(nom, { gain = 1, boucle = false, quand = 0, taux = 1 } = {}) {
    if (!ac || !tampons[nom]) return { arreter() {}, regler() {} };
    reveiller();
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = tampons[nom];
    s.loop = boucle;
    s.playbackRate.value = taux;
    g.gain.value = gain;
    s.connect(g); g.connect(sortie);
    s.start(quand);
    note();
    return {
      arreter(fondu = 0.15) { try { g.gain.setTargetAtTime(0, ac.currentTime, fondu / 3); s.stop(ac.currentTime + fondu); } catch (e) { /* déjà fini */ } },
      regler(v) { g.gain.setTargetAtTime(v, ac.currentTime, 0.03); },
    };
  }
  /** Joue une suite de notes ; `pas` en secondes ; une note est un nom, un tableau de noms ou null (silence). */
  async function suite(notes, pas, { gain = 1, chaque = null } = {}) {
    for (let i = 0; i < notes.length; i++) {
      if (etat.fini) return;
      for (const n of [].concat(notes[i] ?? [])) jouer(n, { gain });
      chaque?.(i, notes[i]);
      await api.attendre(pas);
    }
  }

  // ---------- décor : clairière, estrade ronde, lampions officiels, Renardeau et un ami
  api.foret(false);
  api.cadrer(cadre || { debout: [[0, 1.4, 6.4], [0, 0.0, 0]], couche: [[1.9, 1.7, 6.2], [1.9, 1.25, 0]] });
  const estrade = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 0.24, 40), new THREE.MeshLambertMaterial({ color: sol }));
  estrade.position.y = -0.1; estrade.receiveShadow = true;
  const tapis = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.02, 40), new THREE.MeshLambertMaterial({ color: '#FFF8EC' }));
  tapis.position.y = 0.03; tapis.receiveShadow = true;
  scene.add(estrade, tapis);
  renard.groupe.position.set(ami ? -0.75 : 0, 0.04, 0.2);
  renard.groupe.rotation.y = ami ? 0.25 : 0;
  api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
  hud.temps(0);
  api.dire('Écoute bien.'); // la première phrase d'un jeu lance la consigne enregistrée
  let copain = null;
  if (ami) copain = await api[ami[0]](ami[1], { taille: ami[2] || 1, position: [1.05, 0.04, 0.1], tourne: -0.25, toucher: true });

  // des notes s'envolent à chaque son
  const images = ['♪', '♫'].map((c) => {
    const t = document.createElement('canvas'); t.width = t.height = 96;
    const x = t.getContext('2d');
    x.font = '800 78px Baloo2, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(c, 48, 52);
    return new THREE.CanvasTexture(t);
  });
  const teintes = Object.values(COULEUR_NOTE), vols = [];
  function note() {
    if (vols.length > 14) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: images[api.hasard(2)], color: teintes[api.hasard(teintes.length)], transparent: true, depthWrite: false }));
    s.position.set((Math.random() - 0.5) * 2.4, 1.2 + Math.random() * 0.5, 0.7);
    s.scale.setScalar(0.42);
    scene.add(s);
    vols.push({ s, t: 0, x: s.position.x });
  }

  // ---------- panneau du bas
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);
  const zone = document.createElement('div');
  zone.id = 'mus';
  zone.style.setProperty('--haut', `${haut}vh`);
  document.body.insertBefore(zone, document.querySelector('#chargement'));
  let surToucher = null, attente = null;
  zone.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-k]');
    if (!el || el.disabled) return;
    e.preventDefault();
    reveiller();
    if (etat.enPause || etat.fini) return;
    el.classList.add('pousse');
    setTimeout(() => el.classList.remove('pousse'), 130);
    const k = el.dataset.k;
    if (attente && (!attente.cles || attente.cles.includes(k))) { const a = attente; attente = null; a.ok(k); }
    surToucher?.(k, el);
  });
  const bouton = (k) => zone.querySelector(`[data-k="${k}"]`);

  /** Pour les tests : la clé du bouton à toucher maintenant (rien : on attend). */
  let aide = null;
  window.__aide = () => { const k = typeof aide === 'function' ? aide() : aide; return attente || surToucher ? k ?? null : null; };

  const m = {
    vitesse, charger, jouer, suite, copain, bouton, zone,
    /** Durée d'un son chargé, en secondes. */
    duree: (n) => tampons[n]?.duration ?? 3,
    heure: () => (ac ? ac.currentTime : 0),
    panneau: (html) => { zone.innerHTML = html; },
    toucher: (fn) => { surToucher = fn; },
    clic: (cles = null, bon = cles?.[0]) => new Promise((ok) => { aide = bon; attente = { cles, ok }; }),
    aider: (k) => { aide = k; },
    /** Allume un bouton un court instant. */
    allumer(k, duree = 0.3) { const el = bouton(k); if (!el) return; el.classList.add('joue'); api.apres(duree, () => el.classList.remove('joue')); },
    /** Un seul gros bouton, et on attend l'appui (c'est aussi lui qui autorise le son sur le téléphone). */
    async bouton1(texte, couleur = '#2E8B57') {
      zone.innerHTML = `<div class="rang" style="flex:none;height:96px;margin-top:auto"><button class="mb grand" style="--c:${couleur}" data-k="ok">${texte}</button></div>`;
      await m.clic(['ok']);
    },
    /** Bonne ou mauvaise réponse : bandeau, réactions, explication écrite. */
    verdict(juste, texte) {
      hud.bandeau(juste ? 'Bravo !' : 'Presque !', juste ? '#1F5B45' : '#C0392B');
      if (texte) hud.question(texte);
      api.jouer(juste ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      copain?.reagir(juste);
    },
    finir(etoiles, phrase, idee) {
      zone.innerHTML = '';
      surToucher = null;
      if (idee) hud.question(idee);
      if (etoiles > 1) jouer('effets/applaudissements', { gain: 0.6 });
      api.jouer(etoiles > 1 ? 'Victory_Cheer' : 'Motivational_Cheer');
      copain?.jouer('Danse');
      api.terminer(etoiles, phrase);
    },
    /** Lance le déroulé (fonction async) et renvoie la mise à jour à donner au moteur. */
    lancer(partie, maj = null) {
      partie().catch((e) => { console.error(e); });
      return (dt) => {
        for (let i = vols.length - 1; i >= 0; i--) {
          const v = vols[i];
          v.t += dt / 1.6;
          v.s.position.y += dt * 0.75;
          v.s.position.x = v.x + Math.sin(v.t * 6) * 0.14;
          v.s.material.opacity = Math.max(0, 1 - v.t);
          if (v.t >= 1) { scene.remove(v.s); v.s.material.dispose(); vols.splice(i, 1); }
        }
        maj?.(dt);
      };
    },
  };
  return m;
}
