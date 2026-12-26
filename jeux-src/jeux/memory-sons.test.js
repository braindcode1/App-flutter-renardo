const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 let replay=false,rate=false;
 await jouer(page,'memory-sons',{score:6,etat:'__memorySonStudio',action:async({e,st})=>{
  if(!replay&&st?.premiere!==null&&st?.premiere!==undefined&&e.autres.includes('encore')){replay=true;return 'encore';}
  if(!rate&&st?.premiere!==null&&st?.premiere!==undefined){const x=e.autres.find(k=>/^\d+$/.test(k));if(x){rate=true;return x;}}
  return e.k;
 },check:async(f,p)=>{const s=await p.evaluate(()=>window.__memorySonStudio);assert(rate&&replay);assert.equal(s.essais,7);assert.equal(s.trouvees,6);}});
}
