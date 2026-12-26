const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 let rate=false,libre=false;
 await jouer(page,'piano-magique',{score:40,etat:'__pianoStudio',action:async({e,st,page,snap})=>{
  if(!rate&&st?.jouees===3&&e.autres.length){rate=true;return e.autres[0];}
  if(e.k==='fini'&&!libre){libre=true;await snap(page,'piano-magique','libre');return 'do-diese4';}
  return e.k;
 },check:async(f,p)=>{const s=await p.evaluate(()=>window.__pianoStudio());assert.equal(s.erreurs,1);assert.equal(s.jouees,40);assert(libre);}});
}
