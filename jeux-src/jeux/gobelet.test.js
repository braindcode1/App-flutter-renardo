// Six manches : toucher réellement les gobelets à l'écran, dont une erreur volontaire.
module.exports=async(page)=>{
 for(let i=0;i<6;i++){
  await page.waitForFunction(m=>window.__gobelet?.().phase==='choix'&&window.__gobelet().manche===m,i,{timeout:30000});
  const d=await page.evaluate(()=>window.__gobelet());
  const j=i===2?(d.bon+1)%3:d.bon;
  if(i===1)await page.click('#bas button:nth-child('+(j+1)+')');
  else await page.mouse.click(d.points[j][0],d.points[j][1]);
  await page.waitForFunction(()=>window.__gobelet().phase!=='choix',null,{timeout:5000});
 }
};
