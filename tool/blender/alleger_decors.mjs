// Allège les décors GLB : quantifie seulement les normales, les UV, les couleurs et _VENT (KHR_mesh_quantization, lue par three.js).
// Les positions restent en mètres dans la géométrie : aucun facteur d'échelle sur le nœud, donc utilisable tel quel en InstancedMesh.
// Usage : node alleger_decors.mjs <dossier source> <dossier cible>   (npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRMeshQuantization } from '@gltf-transform/extensions';
import { quantize, prune, dedup } from '@gltf-transform/functions';
import fs from 'fs'; import path from 'path';
const [src, dst] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const f of fs.readdirSync(src).filter((f) => f.endsWith('.glb'))) {
  const doc = await io.read(path.join(src, f));
  await doc.transform(dedup(), prune(), quantize({ pattern: /^(NORMAL|TEXCOORD|COLOR|_)/ }));
  doc.createExtension(KHRMeshQuantization).setRequired(true);
  await io.write(path.join(dst, f), doc);
}
