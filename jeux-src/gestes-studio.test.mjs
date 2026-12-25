import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GESTES } from './gestes.js';
import { STUDIO_NOMS } from './gestes-studio.js';
assert.equal(STUDIO_NOMS.length,16);
assert.equal(new Set(STUDIO_NOMS).size,16);
for(const nom of STUDIO_NOMS){const g=GESTES[nom];assert.ok(g);assert.ok(g.duree>1);for(let t=0;t<g.duree;t+=.1){assert.ok(g.corps(t));const v=typeof g.visage==='function'?g.visage(t):g.visage;assert.ok(Object.values(v).every(Number.isFinite));}}
const f=fs.readFileSync(new URL('../assets/3d/eleves/gestes-studio.bin', import.meta.url)),n=f.readUInt32LE(0),j=JSON.parse(f.subarray(4,4+n));
assert.deepEqual(j.gestes.map(g=>g.nom),STUDIO_NOMS);
for(const g of j.gestes){assert.ok(g.pistes.length>60);for(const [k,v] of Object.entries(g.visage)){assert.ok(v+4*g.images*({Bouche:6,Paupieres:3,Tete:2}[k])<=f.length-4-n);}}
console.log('16 gestes Studio et pistes faciales validés');
