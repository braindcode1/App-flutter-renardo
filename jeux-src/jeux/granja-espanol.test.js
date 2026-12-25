const assert=require('node:assert/strict');
module.exports=require('../test-espagnol-scenes.cjs').configurer({id:'granja-espanol',key:'__granjaEspanol',boutons:true,erreurs:[2],verifier:data=>{assert.equal(new Set(data.slice(0,7).map(d=>d.animal)).size,7);assert.equal(data[7].animal,data[2].animal);}});
