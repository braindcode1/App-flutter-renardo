// Grand Monde -> porte -> défi -> Miamonde -> retour ; les validations sont
// simulées par les mêmes données Flutter que le jeu reçoit au retour des pages.
const assert = require('node:assert/strict');
const path = require('node:path');
const { donnees, gourmand } = require('./scene-aventure-donnees.cjs');
module.exports = async page => {
  const photo = n => page.screenshot({path:path.join(__dirname,'captures-test','parcours-gourmand-'+n+'.png')});
  const calme = m => page.waitForFunction(m=>{const e=window.aventure.etat();return e.monde===m&&!e.transition&&document.querySelector('#attente').classList.contains('fini')},m,{timeout:90000});
  const G=structuredClone(gourmand); G.defi={recette:G.recettes[0].id,jeu:'crepe-party'};
  const d=donnees({monde:'grand',films:[],gourmand:G});d.sac.contes.push('gourmand');
  await page.evaluate(d=>{window.__auditEnvois=[];const a=window.Renardeau;window.Renardeau={postMessage(m){window.__auditEnvois.push(JSON.parse(m));a?.postMessage(m)}};void window.aventure.maj(d)},d);
  await calme('grand');
  assert(!(await page.locator('#gmission').isVisible()),'défi gourmand absent du Grand Monde');
  const q=await page.evaluate(()=>window.aventure.grand().plan().portes.find(q=>q.id==='gourmand'));
  assert(q);
  await page.evaluate(q=>window.aventure.placer(q.x+Math.sin(q.cap)*10,q.z+Math.cos(q.cap)*10,q.cap+Math.PI),q);
  await page.waitForTimeout(1400);await photo('01-porte');
  await page.keyboard.down('ArrowUp');await page.waitForFunction(()=>window.aventure.etat().transition,null,{timeout:30000});await page.keyboard.up('ArrowUp');
  await calme('gourmand');
  await page.waitForSelector('#gmission.la');await page.waitForTimeout(900);await photo('02-arrivee');
  assert(!(await page.locator('#mission').isVisible()),'pas de mission de forêt à la cantine');
  assert.match(await page.textContent('#gprogress'),/0\/2/);
  const rec=await page.evaluate(id=>window.aventure.etat().objets.find(o=>o.type==='pierre'&&o.texte?.[1]===id),G.recettes[0].nom);
  assert(rec); await page.evaluate(o=>window.aventure.placer(o.x,o.z+1.5,Math.PI),rec);
  await page.waitForSelector('#agir.la',{timeout:30000});await page.waitForTimeout(800);await photo('03-recette');
  // La carte d'aide est également une cible tactile.
  await page.locator('#aide').click();
  await page.waitForFunction(()=>window.__auditEnvois.some(m=>m.type==='cantine'&&m.ou==='recette'),null,{timeout:10000});
  assert.match(await page.textContent('#gprogress'),/0\/2/,'ouvrir la recette ne la valide pas');
  G.recettes[0].metal='argent'; G.cuisinees++;
  await page.evaluate(d=>window.aventure.maj(d),d);await calme('gourmand');
  await page.waitForFunction(()=>document.querySelector('#gprogress').textContent.includes('1/2'),null,{timeout:30000});await photo('04-etape-jeu');
  await page.locator('#gmission').click();await page.waitForSelector('#parole.la');await photo('05-defi');
  await page.locator('#choix button').first().click();await page.waitForFunction(()=>window.__auditEnvois.some(m=>m.type==='cantine'&&m.ou==='minijeu'&&m.id==='crepe-party'),null,{timeout:10000});
  G.minijeux.find(j=>j.id==='crepe-party').etoiles=1;
  await page.evaluate(d=>window.aventure.maj(d),d);await calme('gourmand');
  await page.waitForFunction(()=>document.querySelector('#gprogress').textContent.includes('2/2'),null,{timeout:30000});await photo('06-reussi');
  const o=await page.evaluate(()=>window.aventure.etat().objets.find(o=>o.type==='pierre'&&o.texte?.[1]==='Miamonde, la chaîne de cuisine'));
  assert(o); await page.evaluate(o=>window.aventure.placer(o.x,o.z+1.5,Math.PI),o);await page.waitForSelector('#agir.la',{timeout:30000});await page.waitForTimeout(800);await photo('07-miamonde');await page.locator('#agir').click();
  await page.waitForFunction(()=>window.__auditEnvois.some(m=>m.type==='cantine'&&m.ou==='chaine'),null,{timeout:10000});
  // Les contrôles et la mission ne débordent pas même sur un petit écran.
  const horsEcran=await page.evaluate(()=>['#gmission','#plan','#kart','#menu','#pouvoirs','#agir','#sauter'].filter(id=>{const e=document.querySelector(id),r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight}));
  assert.deepEqual(horsEcran,[]);
  await page.locator('#plan').click();await page.waitForSelector('#carte.la',{timeout:10000});
  await page.locator('#lieux button').filter({hasText:'Le Grand Monde'}).click();await calme('grand');
  await page.waitForTimeout(500);assert(!(await page.locator('#gmission').isVisible()));assert(await page.locator('#mission').isVisible(),'la quête de la forêt est toujours là');
  console.log('Grand Monde -> Gourmand : deux étapes fondées sur les récompenses Flutter ; Miamonde et retour OK');
};
