// Vérifie l'entrée WebView, carnet des pouvoirs, galerie des cartes et coopération au même endroit.
const assert = require('node:assert/strict');
const { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  page.setDefaultTimeout(90000);
  const d = donnees({ cristaux:['terre'], cartesAventure:{affinites:{terre:{rang:2,cartes:15,familles:3,magies:0,total:10}},galerie:[],totaux:{cartes:15,familles:3,magies:0,devoirs:3,supreme:false}} });
  await page.evaluate(d => window.aventure.maj(d), d);
  await page.waitForFunction(()=>window.aventure.etat().monde==='arbre' && !window.aventure.etat().transition);
  await page.evaluate(()=>document.querySelector('#pouvoirs').click());
  await page.waitForFunction(()=>document.querySelector('#parole').classList.contains('la'));
  assert.match(await page.locator('#parole').innerText(),/Les six pouvoirs/);
  assert.match(await page.locator('#parole').innerText(),/rang 2/);
  await page.evaluate(()=>document.querySelector('#choix button').click());
  await page.waitForFunction(()=>!window.aventure.etat().parle);
  await page.evaluate(()=>window.aventure.menus().menu());
  assert.match(await page.locator('#corps').innerText(),/Mes cartes/);
  assert.match(await page.locator('#corps').innerText(),/Jouer à deux/);
  await page.evaluate(()=>[...document.querySelectorAll('#corps button')].find(b=>b.textContent.includes('Jouer à deux')).click());
  await page.waitForFunction(()=>window.__messages.some(m=>JSON.parse(m).type==='cooperation'));
  console.log('WebView : pouvoir Terre renforcé, cartes et coopération accessibles.');
};
