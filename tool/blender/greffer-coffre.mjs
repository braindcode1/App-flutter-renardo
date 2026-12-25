// Le nouveau coffre au trésor sur le squelette de l'ancien : les nœuds et les clips « Repos » et « Ouverture » ne changent pas, seules les formes changent.
//   node greffer-coffre.mjs <ancien coffre-tresor.glb> <dossier corps/couvercle/tresor/eclats.glb> <sortie.glb>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { quantize, prune, dedup, mergeDocuments, unpartition } from '@gltf-transform/functions'; import path from 'path';
const [vieux, dos, out] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(vieux), R = doc.getRoot();
for (const n of R.listNodes()) if (n.getMesh()) n.dispose();
for (const [p, cible] of [['corps', 'Corps'], ['couvercle', 'Couvercle'], ['tresor', 'Tresor'], ['eclats', 'Eclats']]) {
  const neuf = await io.read(path.join(dos, p + '.glb')), avant = new Set(R.listNodes()); mergeDocuments(doc, neuf); const n = R.listNodes().find((x) => !avant.has(x) && x.getMesh()); n.setName(p); n.getParentNode()?.removeChild(n); R.listNodes().find((x) => x.getName() === cible).addChild(n);
}
for (const s of R.listScenes().slice(1)) s.dispose();
await doc.transform(dedup({ keepUniqueNames: false }), quantize({ quantizationVolume: 'mesh' }), prune(), unpartition()); await io.write(out, doc);
