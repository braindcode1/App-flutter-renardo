const assert=require('node:assert/strict');
module.exports=require('../test-espagnol-scenes.cjs').configurer({id:'cuerpo-renardeau',key:'__cuerpo',boutons:true,erreurs:[2],verifier:data=>{assert.equal(new Set(data.map(d=>d.partie)).size,5);assert(data.every(d=>d.osTrouves>0&&d.osActif),'les os du squelette ne sont pas trouvés');}});
