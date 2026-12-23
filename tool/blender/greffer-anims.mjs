// Greffe les animations d'un GLB (exporté de Blender) sur le GLB d'origine, sans toucher à son maillage,
// sa peau ni ses textures. Indispensable pour Renardeau : la bouche animée de l'appli (assets/3d/bouche.json)
// ne s'accroche que si le maillage a exactement le nombre de sommets et d'indices d'origine.
// Les nœuds sont retrouvés par leur nom (poses de repos vérifiées identiques).
// Usage : node greffer-anims.mjs origine.glb animations.glb sortie.glb
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';

const [srcOrigine, srcAnims, sortie] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(srcOrigine);
const autre = await io.read(srcAnims);
const racine = doc.getRoot();
const buffer = racine.listBuffers()[0];
const noeuds = new Map(racine.listNodes().map((n) => [n.getName(), n]));

for (const a of racine.listAnimations()) {
  for (const s of a.listSamplers()) { s.getInput()?.dispose(); s.getOutput()?.dispose(); }
  a.dispose();
}
const copie = (acc) => doc.createAccessor(acc.getName())
  .setArray(acc.getArray().slice()).setType(acc.getType()).setNormalized(acc.getNormalized()).setBuffer(buffer);

let pistes = 0, ignorees = 0;
for (const a of autre.getRoot().listAnimations()) {
  const b = doc.createAnimation(a.getName());
  for (const c of a.listChannels()) {
    const nom = c.getTargetNode()?.getName();
    // la mâchoire est laissée à l'appli : sa bouche animée (bouche.json + voix) gère déjà l'ouverture
    const cible = nom === 'Jaw' ? null : noeuds.get(nom);
    if (!cible) { ignorees++; continue; }
    const s = c.getSampler();
    // piste qui reste à la pose de repos du nœud (ex. échelle 1 partout) : inutile, three.js garde le repos
    const repos = { translation: cible.getTranslation(), rotation: cible.getRotation(), scale: cible.getScale() }[c.getTargetPath()];
    const v = s.getOutput().getArray(), n = repos ? repos.length : 0;
    let auRepos = !!repos;
    for (let i = 0; auRepos && i < v.length; i++) if (Math.abs(v[i] - repos[i % n]) > 1e-5) auRepos = false;
    if (auRepos) { ignorees++; continue; }
    const s2 = doc.createAnimationSampler().setInput(copie(s.getInput())).setOutput(copie(s.getOutput()))
      .setInterpolation(s.getInterpolation());
    b.addSampler(s2).addChannel(doc.createAnimationChannel().setTargetNode(cible).setTargetPath(c.getTargetPath()).setSampler(s2));
    pistes++;
  }
}
await io.write(sortie, doc);
console.log(JSON.stringify({ animations: autre.getRoot().listAnimations().length, pistes, ignorees }));
