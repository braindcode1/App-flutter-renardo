const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 await page.evaluate(()=>{window.__chanson='frere-jacques';});
 let capture=false;
 await jouer(page,'karaoke',{etoiles:null,capture:false,etat:'__karaokeStudio',action:async ({e,st,page,snap,n})=>{
   if(!n)await snap(page,'karaoke','choix');
   if(e.k==='tap'&&!capture){await snap(page,'karaoke','question',false);capture=true;}
   return e.k;
 },check:async(f,p)=>{const s=await p.evaluate(()=>window.__karaokeStudio());assert.equal(f.score,s.touches);assert(s.touches>=s.total*.24,'trop peu de syllabes reconnues');assert.equal(f.etoiles,s.touches>=s.total*.6?3:s.touches>=s.total*.3?2:1);}});
}
