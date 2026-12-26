const {snap,fin,etat,btn,ouvert,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const key='__petit-paleontologue';
 for(let m=0;m<6;m++){
  await page.waitForFunction(([k,n])=>window[k]?.phase==='fouille'&&window[k].manche===n,[key,m],{timeout:60000});
  if(!m)await snap(page,'petit-paleontologue','fouille');
  for(let essai=0;essai<8;essai++){
   const d=await etat(page,key);if(d.phase!=='fouille')break;
   for(const r of d.rangs){await page.mouse.move(r[0][0]-30,r[0][1]);await page.mouse.down();await page.mouse.move(r[1][0]+30,r[1][1],{steps:12});await page.mouse.up();}
  }
  let d=await ouvert(page,key,m,{phase:'nom'});assert(d.nettoyees>=9);
  if(!m)await snap(page,'petit-paleontologue');
  if(m===2){await btn(page,(d.bon+1)%d.noms.length);d=await ouvert(page,key,m,{phase:'nom',erreurs:1});}
  await btn(page,d.bon);
 }await fin(page,5);
}
