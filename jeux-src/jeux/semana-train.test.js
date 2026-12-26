const assert=require('node:assert/strict');
module.exports=require('../test-espagnol-scenes.cjs').configurer({id:'semana-train',key:'__semanaTrain',boutons:true,erreurs:[2,5],verifier:data=>assert.equal(new Set(data.map(d=>d.jour)).size,7)});
