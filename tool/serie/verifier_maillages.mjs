// Vérifie les attributs, index et morphs exacts, y compris les accessors creux.
// node verifier_maillages.mjs <avant> <après>
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const [before,after]=process.argv.slice(2);if(!before||!after)throw Error('Dossiers avant et après nécessaires');
const typ={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},dim={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
const decode=f=>{const b=fs.readFileSync(f),n=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+n));
const ac=i=>{const a=g.accessors[i],bytes=typ[a.componentType]*dim[a.type],out=Buffer.alloc(a.count*bytes);
const start=idx=>28+n+(g.bufferViews[idx].byteOffset??0);
if(a.bufferView!==undefined){const v=g.bufferViews[a.bufferView],offset=start(a.bufferView)+(a.byteOffset??0),stride=v.byteStride??bytes;for(let j=0;j<a.count;j++)b.copy(out,j*bytes,offset+j*stride,offset+j*stride+bytes);}
if(a.sparse){const sp=a.sparse,ix=start(sp.indices.bufferView)+(sp.indices.byteOffset??0),val=start(sp.values.bufferView)+(sp.values.byteOffset??0),isz=typ[sp.indices.componentType];for(let j=0;j<sp.count;j++){const k=b.readUIntLE(ix+j*isz,isz);b.copy(out,k*bytes,val+j*bytes,val+(j+1)*bytes);}}
return {data:out,type:a.componentType,count:a.count,kind:a.type,normalized:a.normalized??false};};return {g,ac};};
let morphs=0,attrs=0,meshes=0,files=0;
for(const f of fs.readdirSync(after).filter(f=>f.endsWith('.glb'))){const a=decode(path.join(before,f)),b=decode(path.join(after,f));files++;
const compare=(i,j,reason)=>{const x=a.ac(i),y=b.ac(j);for(const k of ['type','count','kind','normalized'])assert.equal(x[k],y[k],reason+' '+k);if(!x.data.equals(y.data))throw Error(reason+' data mismatch');};
for(const ma of a.g.meshes){const mb=b.g.meshes.find(m=>m.name===ma.name);assert(mb,f+ma.name);meshes++;assert.equal(ma.primitives.length,mb.primitives.length,f+ma.name);assert.deepEqual(ma.extras?.targetNames,mb.extras?.targetNames);assert.deepEqual(ma.weights,mb.weights);
for(const [i,p] of ma.primitives.entries()){const q=mb.primitives[i];assert.deepEqual(Object.keys(p.attributes).sort(),Object.keys(q.attributes).sort());for(const k in p.attributes){compare(p.attributes[k],q.attributes[k],f+' '+ma.name+' '+i+' '+k);attrs++;}
compare(p.indices,q.indices,f+' '+ma.name+' indices');assert.equal(p.targets?.length??0,q.targets?.length??0);for(const [j,t] of (p.targets??[]).entries())for(const k in t){compare(t[k],q.targets[j][k],f+' '+ma.name+' target '+j);morphs++;}}
}}
console.log({files,meshes,attrs,morphs});
