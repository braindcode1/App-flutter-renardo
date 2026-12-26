// Compare chaque valeur d'animation, même si les bufferViews ont été intercalées ou dédupliquées.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {deflateSync} from 'node:zlib';
const [before,after]=process.argv.slice(2);if(!before||!after)throw Error('Dossiers avant et après requis');
const decode=f=>{const b=fs.readFileSync(f),n=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+n));
const ac=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],offset=28+n+(v.byteOffset??0)+(a.byteOffset??0);
const bytes=({5120:1,5121:1,5122:2,5123:2,5125:4,5126:4})[a.componentType]*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type],stride=v.byteStride??bytes;
const out=Buffer.alloc(a.count*bytes);for(let j=0;j<a.count;j++)b.copy(out,j*bytes,offset+j*stride,offset+j*stride+bytes);return out;
};return {b,g,ac,zip:deflateSync(b,{level:9}).length};};
let aSize=0,bSize=0,aZip=0,bZip=0,clips=0,pistes=0;
for(const folder of ['out-v2','out-v3'])for(const f of fs.readdirSync(path.join(before,folder)).filter(f=>f.endsWith('.glb'))){
 const a=decode(path.join(before,folder,f)),b=decode(path.join(after,folder,f));aSize+=a.b.length;bSize+=b.b.length;aZip+=a.zip;bZip+=b.zip;
 const key=(g,ch)=>g.nodes[ch.target.node].name+'/'+ch.target.path;
 assert.equal(a.g.animations.length,b.g.animations.length,f);assert.equal(b.g.animations.length,10,f);assert(b.g.materials.some(m=>m.normalTexture),f+' microrelief');assert(b.g.meshes.some(m=>m.primitives.some(p=>p.attributes.COLOR_0!==undefined)),f+' nuances');
 for(const aa of a.g.animations){const bb=b.g.animations.find(x=>x.name===aa.name);assert(bb,f+aa.name);clips++;
 assert.equal(aa.channels.length,bb.channels.length,f+aa.name);
 for(const ca of aa.channels){const cb=bb.channels.find(c=>key(a.g,ca)===key(b.g,c));assert(cb,f+aa.name+key(a.g,ca));const x=aa.samplers[ca.sampler],y=bb.samplers[cb.sampler];
 assert.equal(x.interpolation??'LINEAR',y.interpolation??'LINEAR');
 for(const k of ['input','output'])if(!a.ac(x[k]).equals(b.ac(y[k])))throw Error(f+' '+aa.name+' '+key(a.g,ca)+' '+k+' differs');
 pistes++;
 }}
}
assert.equal(clips,180);console.log({clips,pistes,aSize,bSize,aZip,bZip});
