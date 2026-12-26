// Bibliothèque cinéma Miamonde optionnelle : pas de changement dans les épisodes existants
// sans MIAMONDE_HD explicite. Les fichiers absents reviennent au professeur historique.
import { existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { prof, chose } from './commun.mjs'
export const MAP = Object.freeze({tomate:'tomatina',carotte:'carotin',citron:'citronella',fraise:'fraisie',pomme:'pommeline',petitpois:'pisette',brocoli:'broco',poire:'poirella',champignon:'champi',orange:'orangine',aubergine:'aubergina',citrouille:'chef-potiron',myrtille:'myrtillou',banane:'bananette',concombre:'concombrine',mais:'cornelio',betterave:'betteravine',epinard:'epinardo',kiwi:'kevin-kiwi',courgette:'zara',avocat:'aguacata',lentille:'leontine','pois-chiche':'chicho','farine-de-ble':'petit-grain',violette:'violette',poireau:'poireau',cacahuete:'cacahuete',chocolat:'cacao',menthe:'menta',
  // saison 2 (studio-cinema/vegefruits/v7/hotes_s02.py)
  raisin:'remi-raisin',figue:'figue',noix:'nina-noix',potimarron:'pia-potimarron',chataigne:'cesar-chataigne',choufleur:'claudette',oignon:'oignon',navet:'nina-navet',panais:'panais',chourouge:'chou-rouge',clementine:'clementine',mache:'mache',endive:'endive',celeri:'capucine',topinambour:'topinambour',bruxelles:'chou-de-bruxelles',ail:'alice-ail',radis:'rita-radis',rhubarbe:'rita-rhubarbe',asperge:'adam-asperge',fenouil:'fenouil',artichaut:'arthur',framboise:'framboise',cerise:'chloe-cerise',abricot:'anais',haricot:'haricot-vert',pasteque:'wanda',poivron:'paulo',courge:'cesar-courge','raisin-blanc':'rico-raisin'})
const base=process.env.MIAMONDE_HD?resolve(process.env.MIAMONDE_HD):null
const asset=(id)=>base&&existsSync(join(base,id+'.glb'))?join(base,id+'.glb'):null
export function profM(id,place,o={}){
  const mapped=MAP[id],glb=mapped&&asset(mapped)
  if(!glb)return prof(id,place,o)
  // Hôtes grands comme les élèves, Chef adulte un peu plus haut. La scène peut préciser h.
  return {glb, place, h:id==='citrouille'?1.25:1.10, ...o}
}
export function choseM(id,h,place,o={}){
  const glb=id==='vilain-nuage'&&asset('fadasse-static')
  return glb?{glb,h,place,tetu:true,borne:0,...o}:chose(id,h,place,o)
}
