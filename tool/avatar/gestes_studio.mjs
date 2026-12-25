// Génère 16 nouveaux gestes squelettiques et les expressions faciales des 100 gestes
// créatifs. Les 84 clips historiques restent byte pour byte dans gestes-avatar.bin.
// node tool/avatar/gestes_studio.mjs <eleve.glb> [CHROMIUM=/chemin] ; dépendances playwright, esbuild, three.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
const ici=path.dirname(new URL(import.meta.url).pathname),J=path.join(ici,'../../jeux-src'),D=path.join(ici,'../../assets/3d/eleves'),r=createRequire(J+'/x.js'),{chromium}=r('playwright');
const src=path.join(J,'gestes-studio-tmp.js'),out=path.join(J,'gestes-studio-tmp.out.js');
const original=fs.readFileSync(path.join(D,'gestes-avatar.bin')),old=JSON.parse(original.subarray(4,4+original.readUInt32LE(0))).gestes.map(({nom,images})=>({nom,images}));
fs.writeFileSync(src,`import { charger, REPOS } from './commun.js'; import { GESTES, creerGestes } from './gestes.js'; import { STUDIO_NOMS } from './gestes-studio.js';
const OLD=${JSON.stringify(old)},IPS=12;
function faces(d,n){const bouche=[],paupiere=[],sourcils=[]; for(let k=0;k<n;k++){const time=Math.min(k/IPS,d.duree),v=typeof d.visage==='function'?d.visage(time):d.visage||{}, p=f=>Math.max(0,Math.min(1,v[f]||0)),rire=Math.min(p('sourire'),p('ouvert'));bouche.push(p('ouvert')-rire,p('rond'),p('etire'),rire,.45*p('sourire')*(1-rire),.75*p('triste'));const blink=(Math.abs(time-1.42)<.085||Math.abs(time-3.1)<.085);paupiere.push(0,blink||p('hautG')>.45?1:0,blink||p('hautD')>.45?1:0);sourcils.push(p('hausse'),p('fronce'))}return {bouche,paupiere,sourcils};}
window.pret=charger('/a.glb').then(gltf=>{const g=creerGestes(gltf.scene,gltf.animations.find(a=>a.name===REPOS));
const studio=STUDIO_NOMS.map(nom=>{const d=GESTES[nom],c=g.clip(nom),n=Math.ceil(c.duration*IPS)+1;const pistes=c.tracks.filter(t=>/quaternion$|position$/.test(t.name)).map(t=>{const i=t.createInterpolant?t.createInterpolant():t.InterpolantFactoryMethodLinear(),v=[];for(let k=0;k<n;k++)v.push(...i.evaluate(Math.min(k/IPS,c.duration)));return[t.name,v]});return {nom,mot:d.mot,images:n,pistes,...faces(d,n)};});
const anciens=OLD.map(e=>{const d=GESTES[e.nom];if(!d)throw Error('Geste absent '+e.nom);return {...e,mot:d.mot||e.nom,pistes:[],...faces(d,e.images)}});
return {studio,anciens};});`);
execFileSync('npx',['esbuild',src,'--bundle','--outfile='+out,'--log-level=error'],{cwd:J});
const srv=http.createServer((q,s)=>{if(q.url==='/a.glb')s.end(fs.readFileSync(process.argv[2]));else if(q.url==='/x.js')s.end(fs.readFileSync(out));else{s.setHeader('content-type','text/html');s.end('<script src="/x.js"></script>')}}).listen(0);
const nav=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await nav.newPage();
p.on('pageerror',e=>console.log(e.stack));await p.goto(`http://127.0.0.1:${srv.address().port}/`);const L=await p.evaluate(()=>window.pret);await nav.close();srv.close();fs.rmSync(src);fs.rmSync(out);
function ecrire(nom,liste){
 const morceaux=[];let o=0;const poser=b=>{const d=o;morceaux.push(b);o+=b.length;if(o%4){morceaux.push(Buffer.alloc(4-o%4));o+=4-o%4}return d};
 const gestes=liste.map(g=>({nom:g.nom,mot:g.mot,images:g.images,visage:{Bouche:poser(Buffer.from(Float32Array.from(g.bouche).buffer)),Paupieres:poser(Buffer.from(Float32Array.from(g.paupiere).buffer)),Tete:poser(Buffer.from(Float32Array.from(g.sourcils).buffer))},pistes:g.pistes.filter(([,v])=>v.length).map(([n,v])=>{const [os,quoi]=n.split('.');return quoi==='quaternion'?[os,poser(Buffer.from(Int16Array.from(v,x=>Math.round(Math.max(-1,Math.min(1,x))*32767)).buffer))]:[os+'.p',poser(Buffer.from(Float32Array.from(v).buffer))]})}));
 let j=Buffer.from(JSON.stringify({ips:12,gestes}));while(j.length%4)j=Buffer.concat([j,Buffer.from(' ')]);
 const t=Buffer.alloc(4);t.writeUInt32LE(j.length);fs.writeFileSync(path.join(D,nom),Buffer.concat([t,j,...morceaux]));console.log(nom,gestes.length,'gestes',((4+j.length+o)/1024).toFixed(0),'Ko');
}
ecrire('gestes-studio.bin',L.studio);ecrire('visages-avatar.bin',L.anciens);
