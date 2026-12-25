// Range les modèles 3D plus serrés (EXT_meshopt_compression, sans perte visible) : node tool/glb/serrer.mjs <node_modules avec @gltf-transform et meshoptimizer> <dossier des GLB> <sortie>
import {createRequire} from 'module';import fs from 'fs';import zlib from 'zlib';import path from 'path';
const G=process.argv[2],D=process.argv[3],O=process.argv[4];
const {NodeIO}=await import(G+'/@gltf-transform/core/dist/index.modern.js').catch(()=>import(createRequire(G+'/x.js').resolve('@gltf-transform/core')));
const {ALL_EXTENSIONS}=await import(createRequire(G+'/x.js').resolve('@gltf-transform/extensions'));
const {reorder}=await import(createRequire(G+'/x.js').resolve('@gltf-transform/functions'));
const ext=await import(createRequire(G+'/x.js').resolve('@gltf-transform/extensions'));
const {MeshoptEncoder,MeshoptDecoder}=await import(createRequire(G+'/x.js').resolve('meshoptimizer'));
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
let a=0,b=0,n=0;const z=x=>zlib.gzipSync(x,{level:9}).length;
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.glb'))){const s=fs.readFileSync(path.join(D,f));try{const d=await io.readBinary(s);
 await d.transform(reorder({encoder:MeshoptEncoder,target:'size'}));
 d.createExtension(ext.EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:ext.EXTMeshoptCompression.EncoderMethod.QUANTIZE});
 const o=Buffer.from(await io.writeBinary(d)),za=z(s),zb=z(o);a+=za;if(zb<za*.93){b+=zb;n++;fs.writeFileSync(path.join(O,f),o)}else b+=za}catch(e){console.log(f,String(e).slice(0,120))}}
console.log(D,'avant',a,'après',b,n,'fichiers')
