const {jouer,assert}=require('./studio-scenario-166-175.cjs');
module.exports=async page=>{
 const mode=(process.env.CHOIX||'chanson').split(',')[0];
 await page.evaluate(c=>window.__choix=c,(process.env.CHOIX||'chanson').split(','));
 let rate=false,rejoue=false,capture=false;
 await jouer(page,'fabrique-chanson',{score:mode==='chanson'?3:3,etoiles:mode==='chanson'?2:3,capture:false,etat:'__fabriqueStudio',action:async ({e,st,page,snap,n})=>{
   if(!capture&&st?.phase==='rimes'){await snap(page,'fabrique-chanson','question');capture=true;}
   if(mode==='chanson'&&!rate&&st?.phase==='rimes'&&e.autres.length){rate=true;return e.autres[0];}
   if(mode==='chanson'&&e.k==='fini'&&!rejoue){rejoue=true;await snap(page,'fabrique-chanson','spectacle');return 'revoir';}
   if(mode!=='chanson'&&e.k==='fini'&&!capture){await snap(page,'fabrique-chanson',mode);capture=true;}
   return e.k;
 },check:async(f,p)=>{const s=await p.evaluate(()=>window.__fabriqueStudio);assert.equal(s.mode,mode);if(mode==='chanson'){assert.equal(s.rimes,3);assert.equal(s.repetitions,2);}}});
}
