// Outils d'authoring uniquement, pas de dépendance supplémentaire en production.
// Installer @gltf-transform/core, functions, extensions dans l'environnement Node de travail.
// usage: node optimiser-animaux.mjs <ancien-dossier> <nouveau-dossier>
import fs from 'node:fs/promises';import path from 'node:path';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dedup,prune,weld} from '@gltf-transform/functions';const [src,dest]=process.argv.slice(2);if(!src||!dest||path.resolve(src)===path.resolve(dest))throw Error('Dossiers source et destination distincts requis');let input=0,output=0;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const folder of ['out-v2','out-v3']) {
 await fs.mkdir(path.join(dest,folder),{recursive:true});
 for(const f of (await fs.readdir(path.join(src,folder))).filter(f=>f.endsWith('.glb'))){
  const before=path.join(src,folder,f),after=path.join(dest,folder,f),d=await io.read(before);
  await d.transform(weld(),dedup(),prune({keepAttributes:true,keepLeaves:true}));
  await io.write(after,d);const a=(await fs.stat(before)).size,b=(await fs.stat(after)).size;
  input+=a;output+=b;console.log(f,a,b);
 }
}
console.log({input,output,ratio:output/input});
