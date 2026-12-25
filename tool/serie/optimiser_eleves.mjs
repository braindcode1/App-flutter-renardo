// Export bibliothèque uniquement; glTF Transform 4.5.1. Pas de dépendance supplémentaire sur téléphone.
// node optimiser_eleves.mjs <source> <sortie> [id…]
import fs from 'node:fs/promises';import path from 'node:path';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dedup,prune} from '@gltf-transform/functions';const [src,dest,...selection]=process.argv.slice(2);if(!src||!dest||path.resolve(src)===path.resolve(dest))throw Error('Dossiers source et destination distincts requis');let input=0,output=0;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
await fs.mkdir(dest,{recursive:true});
for(const f of (await fs.readdir(src)).filter(f=>f.endsWith('.glb')&&(!selection.length||selection.includes(f.replace('.glb',''))))){
 const before=path.join(src,f),after=path.join(dest,f),d=await io.read(before);
 await d.transform(dedup(),prune({keepAttributes:true,keepLeaves:true}));
 await io.write(after,d);const a=(await fs.stat(before)).size,b=(await fs.stat(after)).size;
 input+=a;output+=b;console.log(f,a,b);
}
console.log({input,output,ratio:output/input});
