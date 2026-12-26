/** Scénarios navigateur du lot espagnol : vrai clic souris et captures WebGL facultatives.
 * Les mêmes contrôles de l'enfant sont utilisés, jamais un appel direct au jeu. */
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
async function capture(page,id,suffix){
 if(process.env.CAPTURE_CANVAS==='1'){
  await page.evaluate(()=>window.dormir?.(true));
  try{
   const data=await page.evaluate(()=>window.__captureJeu?.());
   if(data?.startsWith('data:image/png;base64,'))fs.writeFileSync(path.join(__dirname,'captures-test',id+'-'+suffix+'-canvas.png'),Buffer.from(data.split(',')[1],'base64'));
   const stats=await page.evaluate(()=>window.__statsJeu?.());if(stats)fs.writeFileSync(path.join(__dirname,'captures-test',id+'-'+suffix+'-stats.json'),JSON.stringify(stats));
  }finally{await page.evaluate(()=>window.dormir?.(false));}
 }else if(process.env.CAPTURE_INIT!=='0'){
  await page.screenshot({path:path.join(__dirname,'captures-test',id+'-'+suffix+'.png'),timeout:30000});
 }
}
function configurer({id,key='__'+id,erreurs=[2],boutons=false,verifier}){
 return async page=>{
  const vus=[],data=[];
  for(let m=0;m<8;m++){
   await page.waitForFunction(([k,n])=>window[k]?.ouvert&&window[k].manche===n,[key,m],{timeout:60000});
   const d=await page.evaluate(k=>window[k],key);data.push(d);
   if(m===0)await capture(page,id,'question');
   const estFaux=erreurs.includes(m);
   let i=estFaux?(d.faux>=0?d.faux:(d.bon+1)%(d.points?.length||d.choix?.length||d.mots?.length||3)):d.bon;
   if(id==='casa-pieces'&&!estFaux&&!vus.includes('alternative')&&d.alternatives?.length){i=d.alternatives[0];vus.push('alternative');}
   if(id==='colores-lampions')vus.push(await page.evaluate(()=>document.querySelector('#question').textContent));
   if(id==='tiempo-meteo'){
    const type=await page.evaluate(()=>window.__meteoType);
    if(type==='pluie'&&!vus.includes(type))await capture(page,id,'pluie');
    vus.push(type);
   }
   if(id==='cuerpo-renardeau'&&d.partie==='manos'&&!data.slice(0,-1).some(x=>x.partie==='manos'))await capture(page,id,'mains');
   if(boutons){
    const b=await page.locator('#bas button').nth(i).boundingBox();
    assert(b,'bouton absent');await page.mouse.click(b.x+b.width/2,b.y+b.height/2);
   }else{
    assert(d.points?.[i],'point absent');await page.mouse.click(...d.points[i]);
   }
   if(m===erreurs[0])await capture(page,id,'erreur');
  }
  if(verifier)verifier(data,vus);
  await page.waitForFunction(()=>(window.__messages||[]).some(s=>s.includes('"type":"fin"')),null,{timeout:60000});
  const fin=await page.evaluate(()=>(window.__messages||[]).map(s=>JSON.parse(s)).find(m=>m.type==='fin'));
  assert.equal(fin.score,8-erreurs.length,'le score doit refléter uniquement les erreurs volontaires');
 };
}
module.exports={configurer,capture};
