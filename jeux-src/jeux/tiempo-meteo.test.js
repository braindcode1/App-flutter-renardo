const assert=require('node:assert/strict');
module.exports=require('../test-espagnol-scenes.cjs').configurer({id:'tiempo-meteo',erreurs:[2],verifier:(_,vus)=>assert.equal(new Set(vus).size,5)});
