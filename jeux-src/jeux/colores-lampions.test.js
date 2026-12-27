const assert=require('node:assert/strict');
module.exports=require('../test-espagnol-scenes.cjs').configurer({id:'colores-lampions',erreurs:[2],verifier:(_,vus)=>{if(process.env.CLASSE)return;for(const c of ['rouge','bleu','vert','jaune','orange','violet'])assert(vus.some(v=>v.includes(c)),c);}});
