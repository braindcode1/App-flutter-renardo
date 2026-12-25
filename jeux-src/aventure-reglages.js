// Les réglages du monde, sans en sortir : les trois sons, la conduite (pencher le téléphone, vue du conducteur) et le rond de commande.
// L'application les garde (message `reglages`) et les rend à l'ouverture (`donnees.reglages`, lib/data/progres.dart).
import { sons, volume, voix, dire, debloquer } from './circuit-sons.js';
import { reveiller } from './aventure-musique.js';
import { leve, braquage } from './aventure-pencher.js';

const $ = (s) => document.querySelector(s);
const NOMBRES = ['voix', 'musique', 'fond', 'sens'],
  CHOIX = ['pencher', 'vue', 'gauche', 'vibre'];
const DEBUT = { voix: 1, musique: 1, fond: 1, sens: 0.5, pencher: false, vue: false, gauche: false, vibre: true };

export function creerReglages(S) {
  const r = { ...DEBUT },
    coupes = {},
    tel = { l: null, droit: 0, braque: 0, ecoute: false, attente: 0 };
  let ouvert = false,
    garde = 0;
  const p = $('#reglages');
  const garder = () => {
    clearTimeout(garde);
    garde = setTimeout(() => S.envoyer('reglages', { reglages: { ...r } }), 400);
  };

  // ---------------------------------------------------------------- le téléphone penché
  function lire(e) {
    if (e.beta === null || e.gamma === null) return;
    const l = leve(e.beta, e.gamma, screen.orientation?.angle ?? 0);
    tel.l = tel.l === null ? l : tel.l + (l - tel.l) * 0.35;
    if (tel.caler) {
      tel.caler = false;
      tel.l = l;
      tel.droit = Math.max(-0.5, Math.min(0.5, l));
    }
  }
  async function ecouter() {
    if (tel.ecoute) return;
    const D = globalThis.DeviceOrientationEvent;
    if (!D) return sansCapteur();
    try {
      await D.requestPermission?.();
    } catch {
      /* demandé seulement sur iPhone ; sans réponse du capteur, l'attente plus bas conclut */
    }
    if (tel.ecoute || !r.pencher) return;
    tel.ecoute = true;
    tel.l = null;
    tel.caler = true;
    addEventListener('deviceorientation', lire);
    clearTimeout(tel.attente);
    tel.attente = setTimeout(() => {
      if (tel.ecoute && tel.l === null) sansCapteur();
    }, 2500);
  }
  function arreter() {
    clearTimeout(tel.attente);
    tel.ecoute = false;
    tel.l = null;
    removeEventListener('deviceorientation', lire);
  }
  function sansCapteur() {
    arreter();
    r.pencher = false;
    peindre();
    garder();
    S.bandeau('Pas de capteur', 'Ce téléphone ne sent pas quand on le penche. Le rond marche toujours !');
  }
  /** La position tenue maintenant devient « tout droit ». */
  function caler() {
    tel.caler = true;
  }

  // ---------------------------------------------------------------- appliquer et montrer
  function appliquer() {
    volume(r);
    document.body.classList.toggle('gauche', r.gauche);
    if (r.pencher && S.kart.actif) void ecouter();
    else if (tel.ecoute) arreter();
    boutons();
  }
  function boutons() {
    const k = S.kart.actif;
    document.body.classList.toggle('aukart', k);
    for (const [id, cle] of [
      ['#bvue', 'vue'],
      ['#bpencher', 'pencher'],
    ]) {
      $(id).classList.toggle('la', k);
      $(id).classList.toggle('oui', r[cle]);
      $(id).setAttribute('aria-pressed', r[cle]);
    }
    document.body.classList.toggle('muet', !r.voix && !r.musique && !r.fond);
  }
  function peindre() {
    for (const k of NOMBRES) {
      const c = p.querySelector(`input[data-k=${k}]`);
      c.value = Math.round(r[k] * 100);
      c.style.setProperty('--v', `${c.value}%`);
      const b = p.querySelector(`button[data-coupe=${k}]`);
      if (b) {
        b.classList.toggle('coupe', !r[k]);
        b.setAttribute('aria-pressed', !r[k]);
      }
    }
    for (const k of CHOIX) {
      const b = p.querySelector(`button[data-k=${k}]`);
      b.classList.toggle('oui', r[k]);
      b.setAttribute('aria-checked', r[k]);
    }
    appliquer();
  }
  function changer(k, v) {
    r[k] = v;
    if (k === 'pencher' && v) tel.caler = true;
    peindre();
    garder();
  }
  /** On entend tout de suite ce qu'on règle. */
  async function essai(k) {
    if (k === 'voix') {
      const b = await voix('bravo-1');
      if (r.voix) dire(b);
    } else if (k === 'fond') sons.piece();
  }
  function ouvrir() {
    if (ouvert) return;
    ouvert = true;
    debloquer();
    reveiller();
    S.lacher();
    sons.moteur(0);
    peindre();
    p.classList.add('la');
  }
  function fermer() {
    ouvert = false;
    p.classList.remove('la');
    tel.caler = true;
  }

  for (const k of NOMBRES) {
    const c = p.querySelector(`input[data-k=${k}]`);
    c.oninput = () => changer(k, c.value / 100);
    c.onchange = () => void essai(k);
  }
  for (const b of p.querySelectorAll('button[data-coupe]'))
    b.onclick = () => {
      const k = b.dataset.coupe;
      if (r[k]) {
        coupes[k] = r[k];
        changer(k, 0);
      } else {
        changer(k, coupes[k] || 1);
        void essai(k);
      }
    };
  for (const b of p.querySelectorAll('button[data-k]'))
    b.onclick = () => {
      sons.clic();
      changer(b.dataset.k, !r[b.dataset.k]);
    };
  $('#reglage').onclick = ouvrir;
  $('#rfermer').onclick = fermer;
  p.addEventListener('click', (e) => {
    if (e.target === p) fermer();
  });
  $('#bvue').onclick = () => {
    sons.clic();
    changer('vue', !r.vue);
  };
  $('#bpencher').onclick = () => {
    sons.clic();
    changer('pencher', !r.pencher);
    if (r.pencher) S.bandeau('Le téléphone est ton volant', 'Pousse le rond pour avancer, penche pour tourner');
  };

  return {
    valeurs: r,
    ouvrir,
    fermer,
    caler,
    appliquer,
    ouvert: () => ouvert,
    lire(v) {
      for (const k of NOMBRES) if (Number.isFinite(v?.[k])) r[k] = Math.min(1, Math.max(0, v[k]));
      for (const k of CHOIX) if (typeof v?.[k] === 'boolean') r[k] = v[k];
      peindre();
    },
    /** Le braquage donné par le téléphone, -1 à 1 ; null : on conduit avec le rond. */
    volant(dt) {
      if (!r.pencher || !tel.ecoute || tel.l === null) return null;
      tel.braque += (braquage(tel.l, tel.droit, r.sens) - tel.braque) * (1 - Math.exp(-14 * dt));
      return tel.braque;
    },
    /** Une petite secousse, quand le téléphone le veut bien. */
    toc() {
      if (r.vibre) S.envoyer('toc');
    },
  };
}
