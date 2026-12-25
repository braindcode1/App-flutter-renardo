import assert from 'node:assert/strict';
import { planifierGrand } from './aventure-grand.js';
import { positionGrand, repriseGrand } from './aventure-position.js';
const p = planifierGrand({terre:[],feu:[],eau:[],vent:[],air:[],harmonie:[]});
const plan = {...p, grand:true};
// Choisir un point sur une route loin de la forêt : c'est là que l'enfant reprend réellement son trajet.
const q = p.routes.find(r=>r.id==='rayon-terre').sur(520);
const j = {x:q.x,z:q.z,cap:q.cap};
const s = positionGrand(plan,j);
assert(s && s.monde==='grand');
assert(Math.hypot(s.x-j.x,s.z-j.z)<0.1);
assert.deepEqual(repriseGrand(plan,s),s);
for (const x of [{...j,air:3},{...j,saut:{}},{...j,vehicule:{}},{...j,x:Infinity},{x:2200,z:2200,cap:0},{...j,cap:NaN}]) assert.equal(positionGrand(plan,x),null);
assert.equal(repriseGrand(plan,{...s,monde:'terre'}),null);
assert.equal(positionGrand({...plan, grand:false},j),null);
assert.equal(repriseGrand(plan,{...s,monde:'grand',x:2199,z:2199}),null);
console.log('Reprise du Grand Monde : position valide, sol stable, refus des sauts et positions corrompues.');
