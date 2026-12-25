const assert=require('node:assert/strict');
module.exports=require('../test-espagnol-scenes.cjs').configurer({id:'numeros-estrellas',erreurs:[1,4],verifier:data=>{const n=new Set(data.map(d=>d.nombre)); assert.equal(n.size,8);assert(n.has(1)&&n.has(10));}});
