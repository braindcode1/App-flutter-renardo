// Partie complète sur la scène 3D, puis une reprise volontaire via les vrais boutons.
const path=require('path');
module.exports=(id,manches,decor)=>async page=>{
  const photo=nom=>page.screenshot({path:path.join(__dirname,'captures-test',id+'-'+nom+'.png')});
  for(let m=0;m<manches;m++){
    await page.waitForFunction(([id,m])=>window['__'+id]?.ouvert&&window['__'+id].manche===m,[id,m],{timeout:60000});
    const d=await page.evaluate(id=>window['__'+id],id);if(m===0)await photo('question');
    const k=m===2?(d.bon+1)%d.points.length:d.bon;
    await page.mouse.click(...d.points[k]);
    if(m===2){
      await page.waitForFunction(id=>window['__'+id+'-atelier']?.ouvert,id,{timeout:60000});
      const r=await page.evaluate(id=>window['__'+id+'-atelier'],id);
      if(r.decor!==decor||r.reprises!==1)throw Error('reprise ou décor absent');
      await photo('reprise');
      await page.locator('#bas button').nth(r.bon).click();
      await page.waitForFunction(id=>!window['__'+id+'-atelier'].ouvert,id,{timeout:60000});
    }
  }
};
