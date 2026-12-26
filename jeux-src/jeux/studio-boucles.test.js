const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 let capture=false;
 await jouer(page,'studio-boucles',{score:5,etoiles:3,etat:'__bouclesStudio',action:async ({e,st,page,snap})=>{if(st?.libre&&!capture){capture=true;await snap(page,'studio-boucles','mixage');}if(st?.libre&&st.changements===2&&e.k==='fini')await snap(page,'studio-boucles','mixage-final');return e.k;},check:async(f,p)=>{const s=await p.evaluate(()=>window.__bouclesStudio());assert.equal(s.changements,2);assert.equal(s.actif.filter(Boolean).length,4);}});
}
