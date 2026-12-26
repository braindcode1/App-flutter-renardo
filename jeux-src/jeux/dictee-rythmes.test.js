const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 let rate=false,rejoue=false,undo=false;
 await jouer(page,'dictee-rythmes',{score:6,etat:'__dicteeStudio',action:async({e,st})=>{
  if(!rejoue&&st?.rythme===0&&e.autres.includes('encore')){rejoue=true;return 'encore';}
  if(!undo&&st?.rythme===0&&st.positions===1&&e.autres.includes('efface')){undo=true;return 'efface';}
  if(!rate&&st?.rythme===1&&st.positions===1){const x=e.autres.find(k=>['noire','croches','soupir'].includes(k));if(x){rate=true;return x;}}
  return e.k;
 },check:async(f,p)=>{assert(rate&&rejoue&&undo);assert.equal((await p.evaluate(()=>window.__dicteeStudio)).justes,6);}});
}
