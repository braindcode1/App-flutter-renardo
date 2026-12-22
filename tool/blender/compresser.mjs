// Compresse les GLB (quantification KHR_mesh_quantization, lue nativement par three.js) sans toucher aux animations.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { quantize, resample, prune, dedup } from '@gltf-transform/functions';
import fs from 'fs'; import path from 'path';
const [src, dst] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const f of fs.readdirSync(src).filter((f) => f.endsWith('.glb'))) {
  const doc = await io.read(path.join(src, f));
  // keepUniqueNames : « Accent » ne doit jamais être fusionné avec un matériau de même couleur (la scène le recolore)
  await doc.transform(dedup({ keepUniqueNames: true }), quantize({ quantizationVolume: 'scene' }));
  await io.write(path.join(dst, f), doc);
}
