const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const dossier=path.join(__dirname,'captures-test');
const attendre=(page,cle,manche,extra={})=>page.waitForFunction(([k,m,e])=>{
  const d=window[k];return !!d&&d.ouvert&&d.manche===m&&Object.entries(e).every(([x,v])=>d[x]===v);
},[cle,manche,extra],{timeout:60000});
const etat=(page,cle)=>page.evaluate(k=>window[k],cle);
async function capturer(page,id,nom){
  fs.mkdirSync(dossier,{recursive:true});
  if(await page.evaluate(()=>typeof window.__captureJeu==='function')){
    let data;
    await page.evaluate(()=>window.dormir?.(true));
    try{data=await page.evaluate(()=>window.__captureJeu());}
    finally{await page.evaluate(()=>window.dormir?.(false));}
    assert.ok(data.startsWith('data:image/png;base64,')&&data.length>500,'canvas WebGL incomplet');
    fs.writeFileSync(path.join(dossier,id+'-'+nom+'-canvas.png'),Buffer.from(data.split(',')[1],'base64'));
    await page.waitForTimeout(80);
  }else await page.screenshot({path:path.join(dossier,id+'-'+nom+'.png')});
}
async function bouton(page,i,reel=false){
  if(reel)await page.locator('#bas button').nth(i).click();
  else await page.evaluate(i=>{
    const b=document.querySelectorAll('#bas button')[i];if(!b)throw Error('Bouton manquant '+i);
    b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
  },i);
}
async function verifierFin(page,id,score){
  await page.waitForFunction(id=>(window.__messages||[]).some(m=>{try{const d=JSON.parse(m);return d.type==='fin'&&d.jeu===id;}catch{return false;}}),id,{timeout:60000});
  const f=await page.evaluate(id=>(window.__messages||[]).map(m=>JSON.parse(m)).find(d=>d.type==='fin'&&d.jeu===id),id);
  assert.equal(f.score,score,id+' : score inattendu');return f;
}
const planches=(id,n)=>async page=>{
  const cle='__'+id;
  for(let m=0;m<n;m++){
    await attendre(page,cle,m);const d=await etat(page,cle);
    assert.ok(d.bon>=0&&d.bon<d.points.length);
    if(m===0)await capturer(page,id,'question');
    const k=m===2?(d.bon+1)%d.points.length:d.bon;
    await page.mouse.click(d.points[k][0],d.points[k][1]);
    if(m===2){await page.waitForTimeout(200);await capturer(page,id,'erreur');}
  }
  await verifierFin(page,id,n-1);
};
module.exports={attendre,etat,capturer,bouton,verifierFin,planches};
