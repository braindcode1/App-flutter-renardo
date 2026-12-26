/** npm install gltf-validator@2.0.0-dev.3.10 ; node valider_khronos.mjs ID1.glb ID2.glb ... */
import fs from 'node:fs'; import path from 'node:path'; import {createRequire} from 'node:module';
const req=createRequire(path.join(path.resolve(process.env.RIKO_NODE_PACKAGES||'.'),'package.json'));const validator=req('gltf-validator');let bad=0;
for(const file of process.argv.slice(2)){const r=await validator.validateBytes(new Uint8Array(fs.readFileSync(file)),{maxIssues:0});let map={};for(const i of r.issues.messages)map[i.code]=(map[i.code]||0)+1;let q={fichier:path.basename(file),erreurs:r.issues.numErrors,avertissements:r.issues.numWarnings,codes:map,premieres_erreurs:r.issues.messages.filter(i=>i.severity===0).slice(0,5).map(i=>[i.code,i.message,i.pointer])};console.log(JSON.stringify(q));bad+=q.erreurs;}
process.exitCode=bad?1:0;
