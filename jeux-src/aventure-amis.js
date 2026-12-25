// Les amis reliés par le même Wi-Fi, dans le même monde (lib/jeux/partie_monde.dart). Chacun dirige son personnage sur son téléphone et
// dit où il est, une dizaine de fois par seconde ; ici, on montre les autres. Rien d'autre ne s'échange : ni prénom, ni texte, ni son.
// Messages reçus : { t: 'la', n, p, u, nom, voix } un ami arrive, { t: 'e', n, e } sa place, { t: 'mot', n, id, texte }, { t: 'part', n }, { t: 'fin' }.
import * as THREE from 'three';
import { charger, normaliser, piloteRenardeau, REPOS } from './commun.js';
import { KARTS } from './aventure-kart.js';
import { voix, dire, sons } from './circuit-sons.js';

const $ = (s) => document.querySelector(s),
  RYTHME = 0.11;
const vers = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function creerAmis(S) {
  const amis = new Map();
  let mots = [],
    relie = false,
    attente = 0,
    repos = 0,
    dernier = '';

  async function habiller(a) {
    try {
      const g = await charger(`/3d/renardeau.glb?perso=${encodeURIComponent(a.p)}&tenue=${encodeURIComponent(a.u)}`);
      if (!amis.has(a.n) || amis.get(a.n) !== a) return;
      a.corps = normaliser(g.scene, 1.7);
      a.pilote = piloteRenardeau(g, { fondu: 0.22 });
      a.pilote.jouer(REPOS);
      a.groupe.add(a.corps);
    } catch (e) {
      console.warn('ami sans modèle', a.p, e);
    }
  }
  async function monter(a, id) {
    a.k = id;
    if (a.kart) {
      a.groupe.remove(a.kart);
      a.kart = null;
    }
    if (!id) return;
    const k = KARTS.find((x) => x.id === id) || KARTS[0],
      m = await S.modele(k.fichier, 2.7, true);
    if (m && a.k === id) {
      a.kart = m.objet;
      a.groupe.add(a.kart);
    }
  }
  function etiquette(a, texte, sous, couleur) {
    if (a.mot) {
      a.groupe.remove(a.mot);
      a.mot.material.map.dispose();
      a.mot.material.dispose();
    }
    a.mot = S.texte(texte, sous, couleur);
    a.mot.scale.multiplyScalar(0.42);
    a.mot.position.y = 2.35;
    a.groupe.add(a.mot);
  }
  function retirer(a) {
    S.scene.remove(a.groupe);
    a.groupe.traverse((o) => {
      if (o.isSkinnedMesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    amis.delete(a.n);
  }
  function compter() {
    const n = amis.size,
      b = $('#amis');
    b.classList.toggle('la', relie);
    b.querySelector('b').textContent = n + 1;
  }

  const recus = {
    debut(_, m) {
      relie = true;
      mots = m.mots || [];
      dernier = '';
      S.bandeau('Tu es relié !', 'Tes amis arrivent dans le monde');
    },
    la(deja, m) {
      if (deja) return;
      const a = { n: m.n, p: m.p, u: m.u || '', nom: m.nom, voix: m.voix || 'garcon', groupe: new THREE.Group(), e: null, x: 0, z: 0, cap: 0, age: 0, k: null, bulle: 0 };
      a.groupe.visible = false;
      amis.set(m.n, a);
      S.scene.add(a.groupe);
      etiquette(a, a.nom, 'joue avec toi', '#2864b7');
      void habiller(a);
      sons.mission();
      S.bandeau(`${a.nom} est là !`, 'Retrouvez-vous dans un monde');
    },
    e(a, { e }) {
      if (!a) return;
      if (a.e?.m !== e.m) Object.assign(a, { x: e.x, z: e.z, cap: e.a });
      a.e = e;
      a.age = 0;
      if ((e.k || null) !== a.k) void monter(a, e.k || null);
    },
    mot(a, m) {
      if (!a) return;
      etiquette(a, m.texte, a.nom, '#e8731a');
      a.bulle = 3.2;
      void voix(`avatar-${a.voix}-${m.id}`).then(dire);
    },
    part(a) {
      if (!a) return;
      retirer(a);
      S.bandeau(`${a.nom} s'en va`, 'À bientôt !');
    },
    fin() {
      for (const a of amis.values()) retirer(a);
      if (relie) S.bandeau("Vous n'êtes plus reliés", 'Tu peux continuer à jouer');
      relie = false;
    },
  };
  function recevoir(m) {
    recus[m.t]?.(amis.get(m.n), m);
    compter();
  }

  /** Dit ma place aux autres : souvent quand je bouge, une fois par seconde sinon. */
  function direPlace(dt) {
    attente += dt;
    repos += dt;
    if (!relie || attente < RYTHME) return;
    attente = 0;
    const dans = S.grand?.dedans(),
      j = dans ? { ...S.grand.vie().retour(), cap: 0, vitesse: 0 } : S.joueur,
      r = (v) => Math.round(v * 100) / 100,
      e = {
        m: S.monde.id,
        x: r(j.x),
        z: r(j.z),
        h: r(j.air || 0),
        a: r(Math.atan2(Math.sin(j.cap), Math.cos(j.cap))),
        v: r(j.vitesse),
        k: S.kart.actif ? S.kart.id : null,
      };
    const t = JSON.stringify(e);
    if (t === dernier && repos < 1) return;
    dernier = t;
    repos = 0;
    S.envoyer('pos', { e });
  }
  /** Rapproche l'ami de l'endroit où il doit être maintenant : sa dernière place, prolongée d'un court instant. */
  function suivre(a, dt) {
    const e = a.e;
    a.age += dt;
    const suite = Math.min(a.age, 0.35) * e.v;
    const bx = e.x + Math.sin(e.a) * suite;
    const bz = e.z + Math.cos(e.a) * suite;
    const k = Math.hypot(bx - a.x, bz - a.z) > 12 ? 1 : 1 - Math.exp(-9 * dt);
    a.x += (bx - a.x) * k;
    a.z += (bz - a.z) * k;
    a.cap = vers(a.cap, e.a, k);
  }
  function allure(a) {
    if (a.kart || a.age > 2.5 || a.e.v <= 0.4) return REPOS;
    return a.e.v > 3.6 ? 'Running' : 'Walking';
  }
  function animer(a, dt) {
    const geste = allure(a);
    if (a.pilote.courante !== geste) a.pilote.jouer(geste, { boucle: true });
    a.corps.position.z = a.kart ? -0.28 : 0;
    a.pilote.maj(dt);
    if (a.kart) S.asseoir(a.corps);
  }
  function majAmi(a, dt, montrer) {
    a.groupe.visible = montrer && a.e?.m === S.monde.id;
    if (!a.e) return;
    suivre(a, dt);
    if (a.bulle > 0) {
      a.bulle -= dt;
      if (a.bulle <= 0) etiquette(a, a.nom, 'joue avec toi', '#2864b7');
    }
    if (!a.groupe.visible) return;
    a.groupe.position.set(a.x, Math.max(S.sol(a.x, a.z), S.monde.plan.mer) + a.e.h, a.z);
    a.groupe.rotation.y = a.cap;
    if (a.pilote && Math.hypot(a.x - S.joueur.x, a.z - S.joueur.z) < 70) animer(a, dt);
  }
  function maj(dt) {
    direPlace(dt);
    const montrer = !S.cinema.actif() && !S.grand?.dedans();
    for (const a of amis.values()) majAmi(a, dt, montrer);
  }
  /** Un mot tout fait, pour tout le monde. */
  function mot(m) {
    sons.clic();
    S.envoyer('mot', { id: m.id });
    S.bandeau(m.texte, "Tes amis l'entendent");
    if (S.monde && !S.kart.actif) S.geste('Talk_with_Hands_Open');
  }
  return {
    recevoir,
    maj,
    mot,
    mots: () => mots,
    relie: () => relie,
    liste: () =>
      [...amis.values()].map((a) => ({ n: a.n, nom: a.nom, p: a.p, monde: a.e?.m, x: a.e?.x, z: a.e?.z, kart: a.k, pret: !!a.pilote, vu: a.groupe.visible })),
  };
}
