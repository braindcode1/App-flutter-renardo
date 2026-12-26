const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 let rate=false,solo=false;
 await jouer(page,'batterie-tonnerre',{score:5,etat:'__batterieStudio',action:async({e,st,page,snap})=>{
  if(!rate&&st?.rythme===0&&st.coup===1&&e.autres.length){rate=true;return e.autres[0];}
  if(e.k==='fini'&&!solo){solo=true;await snap(page,'batterie-tonnerre','solo');return 'cymbale';}
  return e.k;
 },check:async(f,p)=>{assert(rate&&solo);assert.equal((await p.evaluate(()=>window.__batterieStudio)).justes,5);}});
}
