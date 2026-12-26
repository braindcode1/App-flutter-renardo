// Validation des données et des invariants ciblés. Le scénario navigateur valide
// aussi la manipulation réelle, la répétition pédagogique, score et étoiles.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=id=>fs.readFileSync(path.join(__dirname,id+'.js'),'utf8');
const read=(id,name)=>{
 const s=src(id);let i=s.indexOf('const '+name+' = ');
 assert(i>=0,id+' '+name);i=s.indexOf('=',i)+1;let end=s.indexOf(';\n',i);
 const expr=s.slice(i,end);const deps={};
 if(id==='collier-accords')deps.eau='Après -eau, le pluriel prend un x.';
 return Function(...Object.keys(deps),'return ('+expr+')')(...Object.values(deps));
};
(async()=>{
 const phrases=read('montgolfiere-anglais','PHRASES');
 assert(phrases.length>=8);for(const q of phrases)assert(new Set(phrases.filter(x=>x.groupe!==q.groupe&&x.fr!==q.fr).map(x=>x.groupe)).size>=2);
 const wagons=read('wagons-anglais','PHRASES');assert(wagons.length>=6);for(const q of wagons){assert.equal(q.morceaux.join(' ').replace(/[.?!]$/,''),q.en.replace(/[.?!]$/,''));assert.equal(new Set(q.morceaux).size,q.morceaux.length);}
 const recipes=[...read('cuisine-anglais','PANCAKES'),...read('cuisine-anglais','SHORTBREAD')],ingredients=read('cuisine-anglais','OBJETS');
 assert.equal(recipes.length,9);assert.equal(recipes.filter(r=>r[2].length>1).length,1);for(const r of recipes){assert(r[2].every(k=>ingredients[k]));assert.equal(new Set(r[2]).size,r[2].length);}
 const words=read('peche-syllabes','MOTS'),deux=read('peche-syllabes','DEUX');
 assert(deux.length>=10);for(const w of deux){assert.equal(words[w].length,3);assert.notEqual(words[w][1],words[w][2]);}
 assert.deepEqual(words.tomate,['tomate','to','mate']);assert.deepEqual(words.banane,['banane','ba','nane']);
 const classes=read('caisses-mots','MOTS'),contexts=read('caisses-mots','CONTEXTES');
 for(const [w,k] of classes){assert([0,1,2].includes(k));assert(contexts[w].toLowerCase().includes(w.toLowerCase()));}
 const groupes=read('collier-accords','GROUPES');
 assert.equal(groupes.filter(g=>g[1]===1).length,3);assert(groupes.filter(g=>g[1]===3).length>=5);
 for(const [,n,mots] of groupes){assert([1,3].includes(n));for(const m of mots.filter(Array.isArray)){assert(m[1].includes(m[0]));assert.equal(new Set(m[1]).size,m[1].length);}}
 const grue=read('grue-phrases','PHRASES');
 assert.equal(grue.length,8);for(const [i,[textes,roles,apres]] of grue.entries()){assert.equal(textes.length,roles.length);for(const k of Object.keys(apres)){assert.equal(roles[k],'cc');assert.equal(apres[k].length,textes.length-(i>=4?1:0));}}
 const {decouper}=await import('./ports-complements.js');
 for(const [txt,types] of [...read('ports-complements','SIMPLES'),...read('ports-complements','PLUSIEURS')]){const {segments,complements}=decouper(txt);assert.equal(types.length,complements.length);for(const c of complements)assert.equal(segments[c.seg].t.replace(/,$/,''),c.t);}
 const solides=read('solides','SOLIDES'),questions=read('solides','QUESTIONS');
 assert.equal(solides.length,6);for(const s of solides)assert(questions.some(q=>q.r===s.id));
 const vivant=[...read('vivant-ou-pas','PLANTES'),...read('vivant-ou-pas','ANIMAUX')],autres=[...read('vivant-ou-pas','OBJETS_FIXES'),...read('vivant-ou-pas','OBJETS_AUTRES')];
 assert(vivant.every(x=>x.vivant));assert(autres.every(x=>!x.vivant));assert.equal(new Set([...vivant,...autres].map(x=>x.id)).size,vivant.length+autres.length);
 console.log('PASS invariants ciblés des 10 jeux, dont les compléments contigus et la phrase modèle anglaise.');
})().catch(e=>{console.error(e);process.exit(1)});
