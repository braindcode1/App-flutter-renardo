import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';
import { preparerObjectifs, choisirSuite, nombreEtapes, DEFIS_ELEMENTS, optionsAssemblage } from './aventure-missions-variete.js';
import { creerMissions } from './aventure-missions.js';
import { construireMaquette, MAQUETTES } from './aventure-missions-maquettes.js';

const missions = JSON.parse(fs.readFileSync(new URL('../assets/data/missions.json', import.meta.url))).missions;
test('360 histoires inchangées ; les missions courtes ont un choix et un chemin réellement différent', () => {
  const origine = JSON.stringify(missions), mondes = new Set(), variantes = new Set();
  for (const m of missions) {
    const plan = preparerObjectifs(m);
    assert.deepEqual(plan.slice(0, m.o.length), m.o, m.id);
    if (m.o.length > 1) { assert.deepEqual(plan, m.o); continue; }
    mondes.add(m.w); variantes.add(plan[1].lieu);
    assert.equal(nombreEtapes(plan), 3);
    const choix = plan[1];
    assert.equal(choix.g, 'choix'); assert.equal(choix.options.length, 2);
    for (let i = 0; i < 2; i++) {
      const suite = choisirSuite(plan, 1, i);
      assert.equal(suite[1].selection, i);
      assert.equal(nombreEtapes(suite), 3);
      assert.equal(suite[2].g, i === 0 ? 'observer' : 'assembler');
      assert.deepEqual(choisirSuite(suite, 1, 1-i), suite, 'la décision ne peut s’empiler');
      assert.equal(suite[2].n, i === 0 ? 2 : 3);
      if (i === 0) assert(suite[2].conclusion.question && suite[2].conclusion.explication);
      if (i === 1) assert(MAQUETTES[suite[2].genre]);
      for (const p of (suite[2].pieces || [])) {
        const a = optionsAssemblage(p, false), b = optionsAssemblage(p, true);
        assert.equal(a.boutons[a.bonne], p.attendue);
        assert.equal(b.boutons[b.bonne], p.attendue);
        assert.notEqual(p.attendue, p.autre);
        assert(p.explication && p.confirmation);
      }
    }
    assert.equal(choisirSuite(plan, 1, 3), plan);
    assert.equal(choix.selection, undefined);
  }
  assert.equal(JSON.stringify(missions), origine);
  assert.equal(missions.length, 360);
  assert.equal(missions.filter((m) => m.o.length === 1).length, 324);
  assert.deepEqual([...mondes].sort(), Object.keys(DEFIS_ELEMENTS).sort());
  assert.equal(variantes.size, 12);
});

test('12 maquettes géométriques distinctes, chaque pièce visible une seule fois', () => {
  assert.equal(Object.keys(MAQUETTES).length, 12);
  for (const genre of Object.keys(MAQUETTES)) {
    const { groupe, ajouterPiece } = construireMaquette(genre, '#228844');
    for(let i=0;i<3;i++) {
      const n=groupe.children.length;
      ajouterPiece(i); assert(groupe.children.length>n, genre);
      const n2=groupe.children.length; ajouterPiece(i); assert.equal(groupe.children.length,n2,genre);
    }
    groupe.updateMatrixWorld(true); const box=new THREE.Box3().setFromObject(groupe);
    assert(Number.isFinite(box.max.y) && box.max.y>.6 && box.max.y<2, genre);
  }
});

const attendre = async (condition) => {
  for (let n = 0; n < 100; n++) {
    if (condition()) return;
    await new Promise((ok) => setTimeout(ok, 20));
  }
  assert.fail('transition de mission trop longue');
};

/** Le vrai contrôleur, avec ses objets Three.js et sa passerelle Flutter, sans WebGL. */
async function jouer(branche) {
  const m = missions.find((x) => x.o.length === 1 && x.o[0].g === 'parler' && x.w === 'terre');
  const autre = missions.find((x) => x.id !== m.id);
  const elements = new Map(), messages = [], paroles = [], sauvegardes = [];
  let pieces = 0, erreurs = 0, fautSeTromper = true, controleur;
  const ancienDocument = globalThis.document, ancienFetch = globalThis.fetch;
  globalThis.document = { querySelector(k) {
    if (!elements.has(k)) elements.set(k, { textContent: '', style: {}, classList: { toggle() {} } });
    return elements.get(k);
  } };
  globalThis.fetch = async (chemin) => {
    assert.equal(chemin, '/missions.json'); return { json: async () => ({ missions: [m, autre] }) };
  };
  const S = {
    donnees: { cristaux: [], missions: [], films: [{ id: m.id }], mondes: { terre: { villages: [{ id: m.v }, { id: 'suivant' }] } }, mission: m.id },
    monde: { id: 'terre', ciel: true, groupe: new THREE.Group(), objets: [], plan: { lieux: [{ x: 0, z: 0 }, { x: 25, z: 0 }], chemins: [[[0,0],[100,0]], [[0,0],[0,100]]], place: [0,0] } },
    joueur: { x: 0, z: 0, y: 1, air: 0 }, kart: { actif: false },
    auSec: () => true, sol: () => 1, couleur: () => '#228844', horsFilm: (o) => o, occupe: () => false,
    objet(x,z,r,texte,action,plus) {
      const a = {x,z,r,texte,action,...plus}; S.monde.objets.push(a); return a;
    },
    modele: async () => null, etoile: () => null, eclabousser() {}, geste() {}, bandeau() {}, quitterKart() {},
    guide: { suivre: () => null, pastille: () => () => {} }, tuto: { actif: () => false }, cinema: { jouer: async () => {}, actif: () => false }, jeu: { enCourse: () => false, vilains: () => false }, lacet: () => 0,
    envoyer(type, donnees) { messages.push({ type, ...donnees }); },
    gagnerPieces(n) { pieces += n; }, garder(immediat) { sauvegardes.push(immediat); },
    async dialogue(titre, phrase, boutons) {
      paroles.push(titre);
      if (titre === 'Le chantier de la forêt' || titre === 'Le petit musée') return branche;
      if (titre.startsWith('La maquette') || titre === 'Résous l’enquête') {
        const bonne = (m.n + controleur.etat().compte) % 2;
        if (fautSeTromper) { fautSeTromper = false; erreurs++; return 1 - bonne; }
        return bonne;
      }
      if (titre === 'La question de la mission') return m.q[2] ? 0 : 1;
      if (titre === 'Mission réussie !') return 1;
      return 0;
    },
  };
  try {
    controleur = creerMissions(S); await controleur.pret;
    await controleur.lancer(m.id);
    assert.equal(controleur.etat().g, 'parler');
    await S.monde.objets.find((o)=>o.type === 'mission').action();
    await attendre(()=>controleur.etat().g === 'choix' && S.monde.objets.some(o=>o.texte[0]==='Choisir'));
    await S.monde.objets.find((o)=>o.texte[0]==='Choisir').action();
    assert.equal(controleur.etat().g, branche ? 'assembler' : 'observer');
    const nombre = branche ? 1 : 2;
    for (let i = 0; i < nombre; i++) {
      await attendre(()=>S.monde.objets.some(o=>o.texte[0]===(branche ? 'Construire' : 'Observer')));
      await S.monde.objets.find((o)=>o.texte[0]===(branche ? 'Construire' : 'Observer')).action();
    }
    await attendre(()=>controleur.etat().faites===1 && controleur.etat().id!==m.id && !controleur.etat().occupe);
    assert.equal(pieces,m.p);
    assert.equal(sauvegardes.filter(Boolean).length,1);
    assert(messages.some(o=>o.type==='mission' && o.id===m.id));
    assert(messages.some(o=>o.type==='film' && o.id===m.id));
    if (m.q) assert(messages.some(o=>o.type==='reponse' && o.lecon===m.n && o.juste));
    assert.equal(erreurs,1); assert(paroles.includes(branche ? 'Essaie encore' : 'Regarde les indices'));
    if (!branche) assert(paroles.includes('Les indices ont parlé !'));
    await controleur.lancer(m.id); // une mission achevée n'accorde pas deux fois les pièces
    assert.equal(controleur.etat().id,autre.id); assert.equal(pieces,m.p);
  } finally { globalThis.document = ancienDocument; globalThis.fetch = ancienFetch; }
}
test('contrôleur : parcours enquête, révision, récompense et film', async () => jouer(0));
test('contrôleur : construction, erreur expliquée puis réussite, même récompense', async () => jouer(1));
