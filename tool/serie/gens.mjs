// Les gens d'autrefois (saison 2) : une seule fabrique, objet « gens31 », et une garde-robe par personnage.
import { objet } from './commun.mjs'
export const GARDE = {
  mamie: { h: 1.02, robe: true, habit: '#7f8fd9', bord: '#fff3da', manches: true, cheveux: '#e6e2ea', coupe: 'chignon', lunettes: true, sourcils: '#cfc9d6', yeux: '#4f7f9e', peau: '#f4c09c' },
  oum: { h: .82, habit: '#b9814c', bord: '#e9cfa0', fourrure: '#8a5a3a', cheveux: '#3a241a', coupe: 'boucles', coiffe: 'os', peau: '#c98a5e', pied: '#8a5a3a' },
  ama: { h: .98, robe: true, habit: '#8f6242', bord: '#d9b98a', fourrure: '#d9cdb8', cheveux: '#d9d4d0', coupe: 'long', sourcils: '#c9c3be', peau: '#b97d55', pied: '#6b4327' },
  tamar: { h: 1.0, robe: true, habit: '#e0a94c', bord: '#a8482f', ceinture: '#a8482f', cheveux: '#2b1a14', coupe: 'nattes', peau: '#c28254', pied: '#a8713f' },
}
export const gens = (nom, place, o = {}) => objet('gens31', place, { borne: 60, tetu: false, dodo: 1.2, ...GARDE[nom], ...o })
