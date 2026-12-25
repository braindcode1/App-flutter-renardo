const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 let rate=false;
 await jouer(page,'flute-charmeur',{score:7,etat:'__fluteStudio',action:async({e,st})=>{if(!rate&&st?.note==='si5'&&st.ouvert&&e.k!=='souffle'){rate=true;return 'souffle';}return e.k;},check:async(f,p)=>{assert(rate);const s=await p.evaluate(()=>window.__fluteStudio);assert.equal(s.justes,7);assert.equal(s.erreurs,1);}});
}
