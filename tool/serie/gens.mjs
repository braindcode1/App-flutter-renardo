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
  titus: { h: 1.05, robe: true, habit: '#fff4e2', bord: '#c5482c', ceinture: '#7a4a24', cheveux: '#4a2c1c', coupe: 'court', cape: '#c5703a', peau: '#e2ab80' },
  gontran: { h: 1.1, habit: '#7a5a8f', bord: '#e8b45a', ceinture: '#4a3226', cheveux: '#d9a441', coupe: 'long', moustache: '#c98f2a', fourrure: '#8a6a4a', jambe: '#6b4a34', peau: '#f0c4a0', yeux: '#4f7fb5' },
  petitroi: { h: .84, robe: true, habit: '#3f5fc4', bord: '#ffcb45', ceinture: '#ffcb45', cheveux: '#c98f4a', coupe: 'court', fourrure: '#fff6ee', cape: '#c5384a', peau: '#f3cfb0', yeux: '#4f7fb5' },
  perrine: { h: 1.0, robe: true, habit: '#b5703a', bord: '#fff0d0', ceinture: '#6b4a34', manches: true, cheveux: '#a5602c', coupe: 'nattes', coiffe: 'foulard', coiffeC: '#fff4e2', peau: '#f0c4a0' },
  anselme: { h: 1.02, robe: true, manches: true, habit: '#7a5238', bord: '#5a3a26', ceinture: '#e8d4a8', cheveux: '#6b4a34', coupe: 'chauve', sourcils: '#6b4a34', peau: '#eab890' },
  leonard: { h: 1.1, robe: true, manches: true, habit: '#8f3a34', bord: '#e8b45a', ceinture: '#4a3226', cheveux: '#e8e2da', coupe: 'long', barbe: '#e8e2da', barbeL: 1.6, sourcils: '#d0c8be', coiffe: 'beret', coiffeC: '#4a2c3a', peau: '#eab890' },
  soleil: { h: 1.1, habit: '#e8b02a', bord: '#fff3c4', ceinture: '#c5703a', manches: true, coiffe: 'perruque', cheveux: '#5a3a26', cape: '#3f5fc4', fourrure: '#fff6ee', jambe: '#fff6ee', pied: '#c5384a', peau: '#f3cfb0' },
  valet: { h: 1.0, habit: '#4f8f8a', bord: '#e8d4a8', manches: true, coiffe: 'perruque', cheveux: '#f4efe8', jambe: '#fff6ee', pied: '#3a2c26', peau: '#e2ab80' },
  capitaine: { h: 1.05, habit: '#2f5f8f', bord: '#ffcb45', ceinture: '#c5482c', manches: true, cheveux: '#3a241a', coupe: 'long', coiffe: 'tricorne', jambe: '#fff0d8', pied: '#4a3226', peau: '#d9a074' },
  anaya: { h: .98, robe: true, habit: '#f3e2bc', bord: '#c5482c', ceinture: '#4f9e8a', cheveux: '#1f1512', coupe: 'long', peau: '#a8683f', pied: '#a8683f' },
  jeanne: { h: 1.0, robe: true, manches: true, habit: '#6f7fa8', bord: '#fff0d8', ceinture: '#c5482c', cheveux: '#5a3a26', coupe: 'chignon', coiffe: 'foulard', coiffeC: '#fff6ee', peau: '#f0c4a0' },
  olympe: { h: 1.04, robe: true, manches: true, habit: '#8f5fb0', bord: '#ffd9e4', ceinture: '#ffd9e4', cheveux: '#c9b8a8', coupe: 'chignon', peau: '#f3cfb0', yeux: '#4f7f6a' },
}
export const gens = (nom, place, o = {}) => objet('gens31', place, { borne: 60, tetu: false, dodo: 1.2, ...GARDE[nom], ...o })
