const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.capturer=async(page,id,nom)=>{
 const dir=path.join(__dirname,'captures-test');fs.mkdirSync(dir,{recursive:true});
 if(await page.evaluate(()=>typeof window.__captureJeu==='function')){
   await page.evaluate(()=>window.dormir?.(true));
   try{const data=await page.evaluate(()=>window.__captureJeu());assert.ok(data.startsWith('data:image/png;base64,')&&data.length>500);fs.writeFileSync(path.join(dir,id+'-'+nom+'-canvas.png'),Buffer.from(data.split(',')[1],'base64'));}
   finally{await page.evaluate(()=>window.dormir?.(false));}
 }else await page.screenshot({path:path.join(dir,id+'-'+nom+'.png')});
};
exports.fin=async(page,id,score)=>{
 await page.waitForFunction(i=>(window.__messages||[]).some(s=>{const x=JSON.parse(s);return x.type==='fin'&&x.jeu===i;}),id,{timeout:60000});
 const f=await page.evaluate(i=>(window.__messages||[]).map(JSON.parse).find(x=>x.type==='fin'&&x.jeu===i),id);
 assert.equal(f.score,score,'score final '+id);
};
