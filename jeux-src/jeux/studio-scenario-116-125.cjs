const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
async function snap(page,id,suffix='question'){
 if(process.env.CAPTURE_CANVAS!=='1')return;
 await page.evaluate(()=>window.dormir?.(true));
 try{const data=await page.evaluate(()=>window.__captureJeu());assert.match(data,/^data:image\/png;base64,/);assert(data.length>100);const d=path.join(__dirname,'..','captures-test');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,id+'-'+suffix+'-canvas.png'),Buffer.from(data.split(',')[1],'base64'));}
 finally{await page.evaluate(()=>window.dormir?.(false))}
}
async function fin(page,score,etoiles=3){
 await page.waitForFunction(()=>window.__messages?.some(m=>m.includes('"type":"fin"')),null,{timeout:60000});
 const f=await page.evaluate(()=>window.__messages.map(JSON.parse).find(m=>m.type==='fin'));assert.equal(f.score,score);assert.equal(f.etoiles,etoiles);
}
const etat=(page,key)=>page.evaluate(k=>window[k],key);
const btn=(page,i)=>page.locator('#bas button').nth(i).dispatchEvent('pointerdown');
async function ouvert(page,key,m,extra={}){
 await page.waitForFunction(({key,m,extra})=>{const d=window[key];return d&&d.ouvert&&d.manche===m&&Object.keys(extra).every(k=>d[k]===extra[k]);},{key,m,extra},{timeout:60000});return etat(page,key)
}
module.exports={snap,fin,etat,btn,ouvert,assert};
