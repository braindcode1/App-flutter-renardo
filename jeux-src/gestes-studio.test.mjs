import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GESTES } from './gestes.js';
import { STUDIO_NOMS } from './gestes-studio.js';
assert.equal(STUDIO_NOMS.length,48);
assert.equal(new Set(STUDIO_NOMS).size,48);
for(const nom of STUDIO_NOMS){const g=GESTES[nom];assert.ok(g);assert.ok(g.duree>1);for(let t=0;t<g.duree;t+=.1){assert.ok(g.corps(t));const v=typeof g.visage==='function'?g.visage(t):g.visage;assert.ok(Object.values(v).every(Number.isFinite));}}
const f=fs.readFileSync(new URL('../assets/3d/eleves/gestes-studio.bin', import.meta.url)),n=f.readUInt32LE(0),j=JSON.parse(f.subarray(4,4+n));
assert.deepEqual(j.gestes.map(g=>g.nom),STUDIO_NOMS);
for(const g of j.gestes){assert.ok(g.pistes.length>60);for(const [k,v] of Object.entries(g.visage)){assert.ok(v+4*g.images*({Bouche:6,Paupieres:3,Tete:6}[k])<=f.length-4-n);}}
console.log('48 gestes Studio et pistes faciales validés');
let rotations=0;
for(const fichier of ['gestes-avatar.bin','gestes-studio.bin']){
  const b=fs.readFileSync(new URL('../assets/3d/eleves/'+fichier, import.meta.url)),l=b.readUInt32LE(0),j=JSON.parse(b.subarray(4,4+l));
  for(const g of j.gestes)for(const [os,off] of g.pistes){
    if(os.endsWith('.p'))continue;
    let avant=null;
    for(let i=0;i<g.images;i++){
      const q=Array.from({length:4},(_,k)=>b.readInt16LE(4+l+off+8*i+2*k)/32767),lq=Math.hypot(...q);
      assert.ok(Math.abs(lq-1)<.001,`${g.nom} ${os} quaternion`);
      const v=q.map(x=>x/lq);
      if(avant){const dot=Math.min(1,Math.abs(v.reduce((s,x,k)=>s+x*avant[k],0)));const angle=2*Math.acos(dot)*180/Math.PI;assert.ok(angle<=75,`${g.nom} ${os}: ${angle}° à 12 i/s`);rotations++;}
      avant=v;
    }
  }
}
console.log(rotations,'transitions articulaires contrôlées');
