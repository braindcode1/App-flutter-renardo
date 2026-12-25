const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
async function snap(page,id,suffix='question'){
  if(process.env.CAPTURE_CANVAS!=='1')return;
  await page.evaluate(()=>window.dormir?.(true));
  try{
    const data=await page.evaluate(()=>window.__captureJeu());
    assert.match(data,/^data:image\/png;base64,/);assert(data.length>100);
    const dir=path.join(__dirname,'..','captures-test');fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(path.join(dir,id+'-'+suffix+'-canvas.png'),Buffer.from(data.split(',')[1],'base64'));
  }finally{await page.evaluate(()=>window.dormir?.(false))}
}
async function fin(page,score,etoiles){
  await page.waitForFunction(()=>window.__messages?.some(m=>m.includes('"type":"fin"')),null,{timeout:60000});
  const f=await page.evaluate(()=>window.__messages.map(JSON.parse).find(m=>m.type==='fin'));
  assert.equal(f.score,score);assert.equal(f.etoiles,etoiles);
}
function anglais(id,opts,score,etoiles){
  return async page=>{
    await page.waitForFunction(()=>window.__anglais?.ouvert,null,{timeout:60000});
    await snap(page,id);
    const etat=()=>page.evaluate(()=>window.__anglais);
    const ouvert=async(m)=>page.waitForFunction(n=>window.__anglais?.fini||window.__anglais?.manche>n||(window.__anglais?.ouvert&&window.__anglais.manche===n),m,{timeout:60000});
    for(let m=0;m<opts.manches;m++){
      await ouvert(m);
      if(!m)await page.locator('#bas button').first().dispatchEvent('pointerdown');
      if(id==='cuisine-anglais'&&m===4)await snap(page,id,'pate');
      if(id==='cuisine-anglais'&&m===6)await snap(page,id,'deuxieme-recette');
      if(id==='montgolfiere-anglais'&&m===6)await snap(page,id,'ascension');
      let d=await etat();
      const toucher=async(i)=>{
        assert(d.points[i]&&d.points[i].every(Number.isFinite),'cible hors scène');
        await page.mouse.click(...d.points[i]);
        await page.waitForFunction(n=>!window.__anglais.ouvert||window.__anglais.manche>n,m,{timeout:15000});
      };
      if(opts.rates.includes(m)){
        const mauvais=d.points.findIndex((p,i)=>p&&i!==d.bon);
        await toucher(mauvais);await ouvert(m);d=await etat();
        assert.equal(d.manche,m,'la mauvaise réponse doit pouvoir être rejouée');
      }
      for(let k=0;k<8;k++){
        d=await etat();if(d.fini||d.manche>m)break;
        await toucher(d.bon);await ouvert(m);
      }
      d=await etat();assert(d.fini||d.manche>m,'manche inachevée');
    }
    await fin(page,score,etoiles);
  };
}
function francais(id,{erreurs=[],touches=[],ecoute=0,total,score,etoiles}){
  return async page=>{
    let coup=0,n=0;const mauvais=new Set();let assemblyBefore;
    const bouton=i=>page.locator('#bas button').nth(i).dispatchEvent('pointerdown');
    const fini=()=>page.evaluate(()=>window.__messages.some(m=>m.includes('"type":"fin"')));
    const suivant=async()=>{
      await page.waitForFunction(c=>window.__messages?.some(m=>m.includes('"type":"fin"'))||(window.__fr?.ouvert&&window.__fr.coup>c),coup,{timeout:60000});
      const d=await page.evaluate(()=>window.__fr);coup=d.coup;return d;
    };
    for(let k=0;k<200;k++){
      let d=await suivant();if(await fini())break;
      n=Math.max(n,d.manche+1);
      if(!k)await snap(page,id);
      if(id==='peche-syllabes'&&d.manche>=6){
        const s=await page.evaluate(()=>window.__pecheStudio);
        if(s.etape===0)assemblyBefore=s.restants;
        else assert.equal(s.restants,assemblyBefore-1,'poisson pêché toujours selectable');
        if(d.manche===6&&s.etape===1)await snap(page,id,'assemblage');
      }
      if(id==='ports-complements'){
        const s=await page.evaluate(()=>window.__portsStudio);
        assert.equal(s.segment.replace(/,$/,''),s.complement);
        if(s.total>1&&s.actuel===1&&d.manche===8)await snap(page,id,'complements');
      }
      if(k===ecoute&&(await page.locator('#bas button').count())>d.n)await bouton(d.n);
      if(erreurs.includes(k)&&d.n>1){
        const m=d.manche;mauvais.add(m);
        await bouton((d.bon+1)%d.n);d=await suivant();assert.equal(d.manche,m,'erreur doit garder la manche');
      }
      if(touches.includes(k)&&d.points?.[d.bon]){
        await page.mouse.click(...d.points[d.bon]);
        // Le même état ouvert après le geste révèle une cible 3D inaccessible.
        await page.waitForFunction(c=>!window.__fr.ouvert||window.__fr.coup>c,d.coup,{timeout:10000});
      }else await bouton(d.bon);
    }
    assert.equal(n,total);
    assert.equal(total-mauvais.size,score);
    await fin(page,score,etoiles);
  }
}
module.exports={snap,fin,anglais,francais};
