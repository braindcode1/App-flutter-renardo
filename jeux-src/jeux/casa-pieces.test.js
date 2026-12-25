const assert=require('node:assert/strict');
module.exports=require('../test-espagnol-scenes.cjs').configurer({id:'casa-pieces',erreurs:[1,4],verifier:(_,vus)=>assert(vus.includes('alternative'),'aucune pièce alternative testée')});
