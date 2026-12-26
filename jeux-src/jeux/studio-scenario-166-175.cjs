const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
async function snap(page,id,suffix='question',pause=true){
 if(process.env.CAPTURE_CANVAS!=='1')return;
 if(pause)await page.evaluate(()=>window.dormir?.(true));
 try{const data=await page.evaluate(()=>window.__captureJeu());assert.match(data,/^data:image\/png;base64,/);assert(data.length>100);const d=path.join(__dirname,'..','captures-test');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,id+'-'+suffix+'-canvas.png'),Buffer.from(data.split(',')[1],'base64'));}
 finally{if(pause)await page.evaluate(()=>window.dormir?.(false))}
}
const read=(page,k)=>page.evaluate(k=>typeof window[k]==='function'?window[k]():window[k],k);
async function click(page,key,real=false){
 if(real){const b=page.locator('#mus [data-k]').filter({hasNot:page.locator('[disabled]')});const xy=await page.evaluate(k=>{const el=[...document.querySelectorAll('#mus [data-k]')].find(x=>x.dataset.k===k&&!x.disabled);if(!el)return null;const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},key);if(xy){await page.mouse.click(...xy);return true;}return false;}
 return page.evaluate(k=>{const el=[...document.querySelectorAll('#mus [data-k]')].find(x=>x.dataset.k===k&&!x.disabled);if(!el)return false;el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));return true;},key)
}
async function jouer(page,id,{score,etoiles=3,action,suffix='question',capture=true,etat,check,first=true}={}){
 const limit=Date.now()+360000,overflow=new Set();let n=0,pris=false,real=first;let last=null;
 while(Date.now()<limit){
  const e=await page.evaluate(()=>{
   const f=window.__messages?.map(x=>JSON.parse(x)).find(m=>m.type==='fin');
   if(f)return {f};
   const k=window.__aide?.(),els=[...document.querySelectorAll('#mus [data-k]:not(:disabled)')];
   return {k,autres:els.map(b=>b.dataset.k).filter(x=>x!==k),bad:els.filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&(b.scrollWidth>b.clientWidth+3||b.scrollHeight>b.clientHeight+3||r.bottom>innerHeight+1||r.right>innerWidth+1||r.left< -1)}).map(b=>b.dataset.k)};
  });
  if(e.f){assert.deepEqual([...overflow],[],'boutons musique tronqués');if(typeof score==='number')assert.equal(e.f.score,score);if(typeof etoiles==='number')assert.equal(e.f.etoiles,etoiles);if(check)await check(e.f,page);return e.f;}
  if(!e.k){await page.waitForTimeout(25);continue;}
  e.bad?.forEach(b=>overflow.add(b));const st=etat?await read(page,etat):null;
  if(capture&&!pris&&n===1){await snap(page,id,suffix);pris=true;}
  const cle=action?await action({e,n,st,page,click,snap,read,last}):e.k;
  if(cle&&await click(page,String(cle),real)){real=false;n++;last=cle;}
  await page.waitForTimeout(35);
 }
 assert.fail(id+' partie non terminée après '+n+' appuis');
}
module.exports={snap,read,click,jouer,assert};
