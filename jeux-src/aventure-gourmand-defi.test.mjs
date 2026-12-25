import assert from 'node:assert/strict';
import { defiGourmand } from './aventure-gourmand-defi.js';
const G = { recettes: [{id:'a',nom:'Soupe',metal:null},{id:'b',nom:'Salade',metal:'or'}],
  minijeux:[{id:'p',nom:'Pizza',etoiles:3},{id:'j',nom:'Panier',etoiles:0}], defi:{recette:'a',jeu:'j'} };
const avant=JSON.stringify(G), a=defiGourmand(G);
assert.equal(a.faites,0); assert.equal(a.suite.id,'a');
assert.equal(JSON.stringify(G),avant, 'le guide ne doit jamais modifier la progression');
G.recettes[0].metal='argent';const b=defiGourmand(G);
assert.equal(b.faites,1);assert.equal(b.suite.id,'j');
G.minijeux[1].etoiles=1;const c=defiGourmand(G);
assert.equal(c.faites,2);assert.equal(c.suite,undefined);
assert.match(c.titre,/réussi/); assert.equal(defiGourmand(null).etapes.length,0);
assert.equal(defiGourmand({recettes:[],minijeux:[]}).faites,0);
console.log('Défi gourmand : progression réelle, stable, sans récompenses dupliquées');
