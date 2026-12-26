// Test tactile des jeux à panneau studio : seules les commandes visibles sont activées.
const path = require('path');
module.exports = (id, { aides=[], rates=[], photos=[2,5,8], conditions={} }={}) => async page => {
  const captures=path.join(__dirname,'captures-test'), debut=Date.now(), testees=new Set();
  const photo=(nom)=>page.screenshot({path:path.join(captures,`${id}-${nom}.png`),timeout:120000});
  page.setDefaultTimeout(90000);
  for(let n=0;Date.now()-debut<540000;){
    const e=await page.evaluate(()=>{
      if((window.__messages||[]).some(m=>m.includes('"type":"fin"')))return {fin:true};
      const k=window.__aide?.();
      return {k,autres:[...document.querySelectorAll('#mus [data-k]:not(:disabled)')].map(b=>b.dataset.k).filter(x=>x!==k)};
    });
    if(e.fin){for(const a of aides)if(!testees.has(a))throw Error(`aide non exercée : ${a}`);return;}
    if(!e.k){await page.waitForTimeout(100);continue;}
    n++;
    const aide=aides.find(a=>!testees.has(a)&&e.autres.includes(a)&&(!conditions[a]||conditions[a]===e.k));
    const erreurs=e.autres.filter(k=>!aides.includes(k));
    const cle=aide||(rates.includes(n)&&erreurs.length?erreurs[0]:e.k);
    if(photos.includes(n))await photo(n);
    if(aide)testees.add(aide);
    const boite=await page.evaluate(k=>{const b=[...document.querySelectorAll('#mus [data-k]:not(:disabled)')].find(x=>x.dataset.k===k);if(!b)throw Error(`bouton absent : ${k}`);const r=b.getBoundingClientRect();if(r.bottom>innerHeight+1||r.right>innerWidth+1||r.left< -1||r.top< -1)throw Error(`bouton hors écran : ${k}`);return {x:r.x+r.width/2,y:r.y+r.height/2};},cle);
    await page.mouse.click(boite.x,boite.y);
    if(aide||cle!==e.k){await page.waitForTimeout(350);await photo(aide?'aide-'+aide:'erreur');}
    await page.waitForTimeout(150);
  }
  throw Error('Partie non terminée dans le délai.');
};
