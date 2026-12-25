const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 let replay=false,rate=false;
 await jouer(page,'qui-fait-ce-son',{score:8,etat:'__timbreStudio',action:async({e,st})=>{
  if(!replay&&st?.manche===0&&e.autres.includes('encore')){replay=true;return 'encore';}
  if(!rate&&st?.manche===1){const x=e.autres.find(k=>k!=='encore');if(x){rate=true;return x;}}
  return e.k;
 },check:async(f,p)=>{const s=await p.evaluate(()=>window.__timbreStudio);assert(rate&&replay);assert.equal(s.justes,8);assert.equal(s.relectures,1);}});
}
