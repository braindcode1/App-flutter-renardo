const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const src=id=>fs.readFileSync(path.join(__dirname,id+'.js'),'utf8');
const read=(id,name,deps={})=>{
 const s=src(id);let i=s.indexOf('const '+name+' = ');assert(i>=0,id+' '+name);
 i=s.indexOf('=',i)+1;for(const x of s.slice(i).matchAll(/;[ \t]*(?:\/\/[^\n]*)?\n/g)){
  let fn;try{fn=Function(...Object.keys(deps),'return ('+s.slice(i,i+x.index)+')')}catch{continue}
  return fn(...Object.values(deps))
 }
 throw Error('expression incomplète '+name);
};
const documents=JSON.parse(fs.readFileSync(path.join(__dirname,'../../assets/musique/sons.json'),'utf8'));
const choix=read('karaoke','CHANSONS');
for(const id of Object.keys(choix)){const c=documents.karaoke.find(x=>x.id===id);assert(c&&c.syllabes.length&&c.duree>0);assert(c.syllabes.every((s,i)=>s.debut>=0&&s.duree>0&&(!i||s.debut>=c.syllabes[i-1].debut)));}
const themes=read('fabrique-chanson','THEMES');for(const t of Object.values(themes)){assert.equal(t.vers.length,4);for(const v of t.vers){assert(new Set(v.slice(2)).size===v.length-2);}}
const pistes=read('studio-boucles','PISTES');assert.equal(pistes.length,4);assert(pistes.every(p=>Object.keys(p.b).length===3));
const touches=read('piano-magique','BLANCHES'),airs=read('piano-magique','AIRS');assert.equal(touches.length,8);for(const a of airs)assert(a.notes.split(' ').every(n=>touches.slice(0,a.touches).includes(n)));
const accords=read('guitare-feu-camp','ACCORDS'),chansons=read('guitare-feu-camp','CHANSONS');for(const c of chansons)for(const m of c.mesures)assert(c.accords.includes(m.split(':')[0])&&accords[m.split(':')[0]]);
const trous=read('flute-charmeur','TROUS');assert.deepEqual(Object.values(trous),[1,2,3,4,5,6,7]);
const futs=read('batterie-tonnerre','FUTS'),rythmes=read('batterie-tonnerre','RYTHMES',{g:'grosse-caisse',c:'caisse-claire',h:'charleston',G:'tom-grave',A:'tom-aigu',y:'cymbale'});assert.equal(Object.keys(futs).length,6);assert(rythmes.every(r=>r.every(k=>futs[k])));
const sons=read('qui-fait-ce-son','SONS',{CORDES_F:'archet',CORDES_P:'pincées',VENT:'souffle',PERC:'frappe'});assert(sons.every(s=>Object.keys(s).length===6));
const memoS=read('memory-sons','SONS'),memoB=read('memory-sons','BRUITS');assert(Object.keys(memoS).length>=3&&Object.keys(memoB).length>=3);assert(!Object.keys(memoS).some(k=>k in memoB));
const dict=read('dictee-rythmes','RYTHMES',{N:'noire',C:'croches',S:'soupir'});assert.equal(dict.length,7);assert(dict.every(r=>r.every(k=>['noire','croches','soupir'].includes(k))));
console.log('PASS invariants des dix jeux : données locales, notes disponibles, catégories, rythmes et paires.');
