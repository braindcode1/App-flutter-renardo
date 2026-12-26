const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const src=id=>fs.readFileSync(path.join(__dirname,id+'.js'),'utf8');
const read=(id,name,deps={})=>{
 const s=src(id);let i=s.indexOf('const '+name+' = ');assert(i>=0,id+' '+name);
 i=s.indexOf('=',i)+1;
 for(const x of s.slice(i).matchAll(/;[ \t]*(?:\/\/[^\n]*)?\n/g)){
  let fn;try{fn=Function(...Object.keys(deps),'return ('+s.slice(i,i+x.index)+')')}catch{continue}
  return fn(...Object.values(deps))
 }
 throw Error('expression incomplète '+name);
};
const m=read('champ-assiette','MAGASIN'),a=read('champ-assiette','ASSIETTE');
const chains=read('champ-assiette','CHAINES',{MAGASIN:m,ASSIETTE:a});
assert.equal(chains.length,7);for(const c of chains){assert.equal(c.etapes.at(-1),a);assert.equal(new Set(c.etapes.map(e=>e.nom)).size,c.etapes.length);assert(c.etapes.every(e=>e.fait));}
const distances=read('theatre-ombres','CRANS'),D=read('theatre-ombres','D');
assert(D>0);for(let i=1;i<distances.length;i++)assert((distances[i]+D)/distances[i]<(distances[i-1]+D)/distances[i-1]);
const vents=read('station-meteo','VENTS');for(const v of vents){assert(Math.abs(Math.cos(v.angle)*.9-v.pos[0])<1e-8);assert(Math.abs(-Math.sin(v.angle)*.9-v.pos[1])<1e-8);}
const p=read('voyage-planetes','PLANETES',{bandes:()=>null,taches:()=>null});
assert.deepEqual(p.map(x=>x.nom),['Mercure','Vénus','Terre','Mars','Jupiter','Saturne','Uranus','Neptune']);assert.deepEqual(p.map(x=>x.rocheuse),[true,true,true,true,false,false,false,false]);assert(p[6].fait.includes('glace'));assert(p[7].fait.includes('glace'));
for(const q of [...read('alerte-volcan','LECON'),...read('alerte-volcan','SECURITE')]){assert(q.bon&&!q.faux.includes(q.bon)&&q.fait);assert.equal(new Set(q.faux).size,q.faux.length);}
const f=read('petit-paleontologue','FOSSILES');assert.equal(new Set(f.map(x=>x.id)).size,6);assert(f.every(x=>x.fait&&x.desc));
const mouvements=read('gym-renardeau','MOUVEMENTS'),longueurs=read('gym-renardeau','LONGUEURS');assert.equal(mouvements.length,4);assert.deepEqual(longueurs,[2,2,3,3,3,4,4]);
const o=read('oeil-machine','OBJETS');const ids=o.map(v=>v.id);assert.equal(new Set(ids).size,8);for(const x of o)assert(x.voisins.every(y=>ids.includes(y)&&y!==x.id));
const vrais=read('trois-sources','VRAIS'),faux=read('trois-sources','FAUX');assert(vrais.length>=4&&faux.length>=3);assert.equal(new Set([...vrais,...faux].map(x=>x.t)).size,vrais.length+faux.length);
const s=read('coffre-secrets','SECRETS'),l=read('coffre-secrets','LIBRES');assert(s.every(x=>x.secret));assert(l.every(x=>!x.secret));assert.equal(s.filter(x=>x.oblig).length,3);assert.equal(l.filter(x=>x.oblig).length,2);assert(!s.some(x=>/\d{2} \d{2}|soleil22|rue des Lilas/.test(x.t)));
console.log('PASS invariants métier des dix jeux 116–125');
