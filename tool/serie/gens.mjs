// Les gens d'autrefois (saison 2) : une seule fabrique, objet « gens31 », et une garde-robe par personnage.
import { objet } from './commun.mjs'
export const GARDE = {
  mamie: { h: 1.02, robe: true, habit: '#7f8fd9', bord: '#fff3da', manches: true, cheveux: '#e6e2ea', coupe: 'chignon', lunettes: true, sourcils: '#cfc9d6', yeux: '#4f7f9e', peau: '#f4c09c' },
  oum: { h: .82, habit: '#b9814c', bord: '#e9cfa0', fourrure: '#8a5a3a', cheveux: '#3a241a', coupe: 'boucles', coiffe: 'os', peau: '#c98a5e', pied: '#8a5a3a' },
  ama: { h: .98, robe: true, habit: '#8f6242', bord: '#d9b98a', fourrure: '#d9cdb8', cheveux: '#d9d4d0', coupe: 'long', sourcils: '#c9c3be', peau: '#b97d55', pied: '#6b4327' },
  tamar: { h: 1.0, robe: true, habit: '#e0a94c', bord: '#a8482f', ceinture: '#a8482f', cheveux: '#2b1a14', coupe: 'nattes', peau: '#c28254', pied: '#a8713f' },
  nabou: { h: 1.02, robe: true, habit: '#e8dcc4', bord: '#3f7fb5', ceinture: '#3f7fb5', cheveux: '#2b1a14', coupe: 'chauve', barbe: '#2b1a14', barbeL: 1.5, peau: '#c28254' },
  kuri: { h: 1.08, robe: true, habit: '#b5482f', bord: '#ffcf4a', manches: true, cheveux: '#241612', coupe: 'boucles', barbe: '#241612', barbeL: 2, coiffe: 'toque', coiffeC: '#2f5f8f', peau: '#b97a4e' },
  nina: { h: .98, robe: true, habit: '#4f9e78', bord: '#fff0d0', cheveux: '#2b1a14', coupe: 'long', coiffe: 'foulard', coiffeC: '#e8a23a', peau: '#c28254' },
  nebou: { h: .86, robe: true, habit: '#fff6e6', bord: '#ffcb45', ceinture: '#2f5fc4', cheveux: '#241612', coiffe: 'nemes', peau: '#c68a5a', pied: '#d9a441', fourrure: '#ffcb45' },
  chrysis: { h: .94, robe: true, habit: '#fff4e8', bord: '#7a5fc4', ceinture: '#ffcf4a', cheveux: '#6b3f22', coupe: 'chignon', peau: '#e2ab80', pied: '#b8793f' },
  bran: { h: 1.12, habit: '#5f7f4a', bord: '#e8b45a', ceinture: '#7a4a24', cheveux: '#c4622a', coupe: 'long', moustache: '#c4622a', cape: '#7a4a24', jambe: '#8a5a3a', peau: '#f0b996', yeux: '#4f8f6a' },
  cornelia: { h: 1.0, robe: true, habit: '#e8879c', bord: '#fff3da', ceinture: '#ffcf4a', cheveux: '#5a2f1c', coupe: 'boucles', peau: '#eab48c' },
  marcus: { h: 1.06, robe: true, habit: '#fffaf0', bord: '#8f3f8a', ceinture: '#8f3f8a', cheveux: '#a59a92', coupe: 'chauve', coiffe: 'laurier', sourcils: '#8a8078', peau: '#eab08a' },
}
export const gens = (nom, place, o = {}) => objet('gens31', place, { borne: 60, tetu: false, dodo: 1.2, ...GARDE[nom], ...o })
