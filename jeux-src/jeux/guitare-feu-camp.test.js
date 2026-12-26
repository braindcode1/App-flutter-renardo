const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 let rate=0;
 await jouer(page,'guitare-feu-camp',{score:17,etat:'__guitareStudio',action:async({e,st})=>{
  if(st?.mesure===2&&!rate&&st.attendu){const autre=e.autres.find(k=>['do','fa','sol'].includes(k)&&k!==st.attendu)||(['do','sol'].find(k=>k!==st.attendu));rate=1;return autre;}
  if(rate===1){rate=2;return 'cordes';}
  return e.k;
 },check:async(f,p)=>{assert.equal(rate,2);assert.equal((await p.evaluate(()=>window.__guitareStudio)).justes,17);}});
}
