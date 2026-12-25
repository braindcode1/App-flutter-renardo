// Génère 48 gestes du studio et affine les 84 gestes historiques, expressions et regards inclus.
// Les noms, durées et identifiants historiques sont conservés.
// node tool/avatar/gestes_studio.mjs <eleve.glb> [CHROMIUM=/chemin] ; dépendances playwright, esbuild, three.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
const ici=path.dirname(new URL(import.meta.url).pathname),J=path.join(ici,'../../jeux-src'),D=path.join(ici,'../../assets/3d/eleves'),r=createRequire(J+'/x.js'),{chromium}=r('playwright');
const src=path.join(J,'gestes-studio-tmp.js'),out=path.join(J,'gestes-studio-tmp.out.js');
const original=fs.readFileSync(path.join(D,'gestes-avatar.bin')),old=JSON.parse(original.subarray(4,4+original.readUInt32LE(0))).gestes.map(({nom,images,mot})=>({nom,images,mot}));
fs.writeFileSync(src,`import { charger, REPOS } from './commun.js'; import { GESTES, creerGestes } from './gestes.js'; import { STUDIO_NOMS } from './gestes-studio.js';
const OLD=${JSON.stringify(old)},IPS=12;
function faces(d,n){const bouche=[],paupiere=[],sourcils=[]; for(let k=0;k<n;k++){const time=Math.min(k/IPS,d.duree),v=typeof d.visage==='function'?d.visage(time):d.visage||{}, p=f=>Math.max(0,Math.min(1,v[f]||0)),rire=.75*Math.min(p('sourire'),p('ouvert'));bouche.push(.85*p('ouvert')-rire,.72*p('rond'),.8*p('etire'),rire,.45*p('sourire')*(1-rire),.75*p('triste'));const blink=(Math.abs(time-1.42)<.085||Math.abs(time-3.1)<.085);paupiere.push(0,blink||p('hautG')>.45?1:0,blink||p('hautD')>.45?1:0);const x=v.regardG!=null?v.regardG-(v.regardD||0):.22*Math.sin(time*.85),y=v.regardH!=null?v.regardH-(v.regardB||0):.15*Math.sin(time*.52);sourcils.push(p('hausse'),p('fronce'),Math.max(0,x),Math.max(0,-x),Math.max(0,y),Math.max(0,-y))}return {bouche,paupiere,sourcils};}
window.pret=charger('/a.glb').then(gltf=>{const g=creerGestes(gltf.scene,gltf.animations.find(a=>a.name===REPOS));
function clip(nom,mot,images){const d=GESTES[nom],c=g.clip(nom),n=images||Math.ceil(c.duration*IPS)+1;const pistes=c.tracks.filter(t=>/quaternion$|position$/.test(t.name)).map(t=>{const i=t.createInterpolant?t.createInterpolant():t.InterpolantFactoryMethodLinear(),v=[];for(let k=0;k<n;k++)v.push(...i.evaluate(Math.min(k/IPS,c.duration)));return[t.name,v]});return {nom,mot:mot||d.mot,images:n,pistes,...faces(d,n)};}
const studio=STUDIO_NOMS.map(nom=>clip(nom));
const anciens=OLD.map(e=>clip(e.nom,e.mot,e.images));
const base=gltf.animations.map(c=>{
 const talk=/Talk/.test(c.name),joy=/Victory|Motivational|Hop|Bubble|Clapping/.test(c.name),confus=/Confused/.test(c.name),courir=/Running/.test(c.name);
 const d={duree:c.duration,visage:t=>({sourire:joy ? .92 : confus ? .15 : .45,ouvert:talk ? .12+.42*Math.max(0,Math.sin(t*13)) : joy ? .35 : courir ? .28 : .06,hausse:joy ? .60 : confus ? .35 : .18,fronce:confus ? .3 : 0,rond:talk ? .18*Math.max(0,Math.sin(t*7)) : 0,regardH:/Hop/.test(c.name) ? .25 : 0})};
 const images=Math.ceil(c.duration*IPS)+1;return {nom:c.name,mot:c.name,base:true,duree:c.duration,images,pistes:[],...faces(d,images)};
});
return {studio,anciens,base};});`);
execFileSync('npx',['esbuild',src,'--bundle','--outfile='+out,'--log-level=error'],{cwd:J});
const srv=http.createServer((q,s)=>{if(q.url==='/a.glb')s.end(fs.readFileSync(process.argv[2]));else if(q.url==='/x.js')s.end(fs.readFileSync(out));else{s.setHeader('content-type','text/html');s.end('<script src="/x.js"></script>')}}).listen(0);
const nav=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await nav.newPage();
p.on('pageerror',e=>console.log(e.stack));await p.goto(`http://127.0.0.1:${srv.address().port}/`);const L=await p.evaluate(()=>window.pret);await nav.close();srv.close();fs.rmSync(src);fs.rmSync(out);
function ecrire(nom,liste,avecPistes=true,avecVisage=true){
 const morceaux=[];let o=0;const poser=b=>{const d=o;morceaux.push(b);o+=b.length;if(o%4){morceaux.push(Buffer.alloc(4-o%4));o+=4-o%4}return d};
 const gestes=liste.map(g=>({nom:g.nom,mot:g.mot,images:g.images,...(g.base?{base:true,duree:g.duree}:{}),...(avecVisage?{visage:{Bouche:poser(Buffer.from(Float32Array.from(g.bouche).buffer)),Paupieres:poser(Buffer.from(Float32Array.from(g.paupiere).buffer)),Tete:poser(Buffer.from(Float32Array.from(g.sourcils).buffer))}}:{}),pistes:(avecPistes?g.pistes:[]).filter(([,v])=>v.length).map(([n,v])=>{const [os,quoi]=n.split('.');return quoi==='quaternion'?[os,poser(Buffer.from(Int16Array.from(v,x=>Math.round(Math.max(-1,Math.min(1,x))*32767)).buffer))]:[os+'.p',poser(Buffer.from(Float32Array.from(v).buffer))]})}));
 let j=Buffer.from(JSON.stringify({ips:12,gestes}));while(j.length%4)j=Buffer.concat([j,Buffer.from(' ')]);
 const t=Buffer.alloc(4);t.writeUInt32LE(j.length);fs.writeFileSync(path.join(D,nom),Buffer.concat([t,j,...morceaux]));console.log(nom,gestes.length,'gestes',((4+j.length+o)/1024).toFixed(0),'Ko');
}
ecrire('gestes-studio.bin',L.studio);ecrire('visages-avatar.bin',[...L.anciens,...L.base],false,true);ecrire('gestes-avatar.bin',L.anciens,true,false);
