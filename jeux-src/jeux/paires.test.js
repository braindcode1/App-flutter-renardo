// Test réel dans Chromium, premier clic avec souris Playwright puis clics
// synthétiques sur le canvas selon l'état public du scénario. Aucun accès aux
// callbacks métier : les mêmes pointerdown/up et le même rayon que le joueur.
// L'horloge de test accélérée et les rendus logiciels rendent les nombreux
// allers-retours Playwright originaux très coûteux ; cette boucle les évite.
module.exports=async(page)=>{
  await page.waitForFunction(()=>window.__paires?.()&&!window.__paires().occupe&&window.__paires().cases.length>0,null,{timeout:30000});
  const first=await page.evaluate(()=>window.__paires().cases.find(c=>c.etat==='cache'));
  await page.mouse.click(first.x,first.y);
  await page.evaluate(()=>{
    let erreur=false,actions=0;
    const toile=document.querySelector('#scene');
    const clic=c=>{
      const o={bubbles:true,clientX:c.x,clientY:c.y,pointerId:1,pointerType:'mouse'};
      toile.dispatchEvent(new PointerEvent('pointerdown',o));toile.dispatchEvent(new PointerEvent('pointerup',o));actions++;
    };
    const t=setInterval(()=>{
      const e=window.__paires();window.__pairesTest={actions,erreur,...e};
      if(e.fini||actions>90){clearInterval(t);return;}
      if(e.occupe)return;
      const caches=e.cases.filter(c=>c.etat==='cache');
      const ouvert=e.cases.find(c=>c.etat==='ouvert');
      if(!ouvert){if(caches.length)clic(caches[0]);return;}
      const autre=!erreur&&e.trouvees===0?caches.find(c=>c.nom!==ouvert.nom):caches.find(c=>c.nom===ouvert.nom);
      if(autre){if(autre.nom!==ouvert.nom)erreur=true;clic(autre);}
    },120);
  });
  try{await page.waitForFunction(()=>window.__paires().fini,null,{timeout:80000});}
  catch(e){throw Error('État Paires : '+JSON.stringify(await page.evaluate(()=>window.__pairesTest)));}
  const e=await page.evaluate(()=>window.__paires());if(e.trouvees!==7)throw Error('Les 7 paires ne sont pas trouvées');
};
