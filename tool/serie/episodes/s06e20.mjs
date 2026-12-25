// Saison 6, épisode 20 : Trois chiffres pour une vie (leçon 254 : le 112, protéger, alerter, secourir).
import { decor, eleve, bete, objet, son, effet, musique, REPLIQUES } from '../commun.mjs'
const joie = { humeur: 'joie' }, mer = { decor: decor('mer', .6) }, Q = .225, quai = () => ({ quai: objet('quai_s06', [0, 0], { n: 24 }) }), local = n => new URL(`../sons/${n}_s06.mp3`, import.meta.url).pathname
const tempete = (p, o = {}) => objet('tempete_s05', p, { tetu: false, borne: 60, ...o }), capy = (p, o = {}) => bete('capybara', .8, p, { tetu: false, borne: 60, ...o })
const couche = (o = {}) => capy([.1, .1, Q], { tetu: true, ry: -75, borne: 180, ...o }), dort = { geste: 'capy', nom: 'Dort_Couche', d: 90 }
export default {
  titre: 'Trois chiffres pour une vie', voix: REPLIQUES + '/s06e20', musique: musique('conte'), volume: .24,
  qui: { Narrateur: '-', Lina: 'lina', 'Noé': 'noe', 'Dame Tempête': 'tempete', Batelier: 'capy', 'Solène': 'solene' },
  scenes: [
    { // 1. Un numéro par cœur
      ...mer, fondu: .6, debut: .8, persos: { ...quai(), borne: objet('borne112_s06', [.75, -.2, Q]), capy: capy([-2.6, .1, Q], joie), algue: objet('algue_s06', [-.1, .15, Q + .01]) },
      script: [
        { titre: 'Trois chiffres pour une vie', petit: 'L\'école de Riko · Saison 6, épisode 20', d: 4 }, { plan: [[-1.1, 0, 1.5], [1.1, 0, 1.5]], type: 'large', zoom: 1.05, avance: .15 }, { attend: 4 }, { plan: [[.3, 0, 1.6], [1.2, 0, 1.6]], type: 'large', zoom: .8 }, { dit: 'n1', a: false, pause: .1 }, { plan: [[-1.1, 0, 1.3], [.5, 0, 1.3]], type: 'large', zoom: 1 }, { va: 'capy', a: [-.25, .12, Q], d: 1.8 }, { attend: 1.75 }, { geste: 'capy', nom: 'Trebuche' }, { son: effet('faux-depart'), v: .35, retard: .2 }, { attend: 1 },
      ] },
    { // 2. Du bruit
      ...mer, persos: { ...quai(), algue: objet('algue_s06', [-.62, .4, Q + .01]), capy: couche(), noe: eleve('noe', [-2.6, .15, Q]), lina: eleve('lina', [2.6, .15, Q]), crabe: bete('crabe', .5, [-1.2, .3, Q], { tetu: false, borne: 60 }), mou: bete('mouette', .55, [1.15, .1, Q], { tetu: false, borne: 60 }) },
      script: [
        dort, { regarde: ['crabe', 'mou'], vers: 'capy' }, { plan: [[-1.2, 0, 1.4], [1.2, 0, 1.4]], type: 'large', zoom: 1 }, { geste: 'crabe', nom: 'Peur' }, { geste: 'mou', nom: 'Crie_Hourra' }, { mot: 'Oh là là !', sur: 'mou', d: 2, retard: 2.4, fond: '#ffe9b8' }, { mot: 'Aïe aïe aïe !', sur: 'crabe', d: 2, retard: 3.6, fond: '#ffd7d0' }, { dit: 'n2', a: false, pause: .2 }, { va: 'crabe', a: [-1.9, .3, Q], d: 1.1 }, { va: 'noe', a: [-.98, .15, Q], d: 1.3 }, { attend: 1.3 }, { regarde: 'noe', vers: 'algue' }, { plan: [[-1.3, 0, 1.4], [.5, 0, 1.4]], type: 'large', zoom: .85 }, { dit: 'o1', a: false, geste: 'Attends', pause: .1 }, { dit: 'n3', a: false, pause: .3 },
      ] },
    { // 3. L'appel
      ...mer, persos: { ...quai(), borne: objet('borne112_s06', [.42, -.12, Q], { vx: -.33, vy: .8, vz: .34 }), lina: eleve('lina', [-1.9, .05, Q]) },
      script: [
        { va: 'lina', a: [-.2, .02, Q], d: 1.3 }, { plan: [[-.75, 0, 1.6], [.75, 0, 1.6]], type: 'large', zoom: .92 }, { attend: 1.3 }, { regarde: 'lina', vers: 25 }, { humeur: 'borne', est: 'decroche' }, { son: effet('sonnette'), v: .2 }, { attend: .6 }, { dit: 'l1', a: false, pause: .3 }, { dit: 'n4', a: false, pause: .2 }, { plan: [[-.75, 0, 1.6], [.75, 0, 1.6]], type: 'large', zoom: .8, avance: .08 }, { dit: 'n5', a: false, pause: .3 },
      ] },
    { // 4. En attendant
      ...mer, persos: { ...quai(), capy: couche(), couv: objet('couverture_s06', [.1, .1, Q], { l: .6, p: .6, h: .3 }), noe: eleve('noe', [-.75, .1, Q]), tempete: tempete([1.25, -.05, Q]) },
      script: [
        dort, { regarde: 'noe', vers: 'capy' }, { regarde: 'tempete', vers: 'capy' }, { plan: [[-1.05, 0, 1.4], [.65, 0, 1.4]], type: 'large', zoom: .85 }, { attend: .3 }, { dit: 'o2', a: false, pause: .3 }, { son: effet('vent'), v: .3 }, { plan: [[-1.05, 0, 1.6], [1.75, 0, 1.6]], type: 'large', zoom: .95 }, { taille: 'tempete', a: 1.22, d: 2.5 }, { dit: 'n6', a: false, pause: .5 },
      ] },
    { // 5. Les secours
      ...mer, persos: { ...quai(), capy: couche(), couv: objet('couverture_s06', [.1, .1, Q], { l: .6, p: .6, h: .3 }), noe: eleve('noe', [-.85, .1, Q]), chien: bete('saint-bernard', .95, [2.6, .15, Q], { tetu: false, borne: 60 }), char: objet('secours_s06', [3.6, -.15, Q]) },
      script: [
        dort, { son: effet('sonnette'), v: .35 }, { va: 'chien', a: [.85, .15, Q], d: 1.9 }, { va: 'char', a: [1.6, -.2, Q], d: 1.9 }, { plan: [[-1.1, 0, 1.4], [1.7, 0, 1.4]], type: 'large', zoom: .95 }, { attend: 2 }, { regarde: ['chien', 'noe'], vers: 'capy' }, { geste: 'chien', nom: 'Observe_Loupe' }, { attend: 1.8 }, { son: son('etoile-2'), v: .4 }, { humeur: 'capy', est: 'content' }, { dit: 's1', a: false, echo: true, pause: .4 },
      ] },
    { // 6. Merci, s'il vous plaît, bonjour
      ...mer, ton: 'soir', persos: { ...quai(), capy: capy([-.05, .1, Q], joie), char: objet('secours_s06', [-.05, -.55, Q]), noe: eleve('noe', [-.8, .15, Q], joie), lina: eleve('lina', [-1.35, .0, Q], joie), tempete: tempete([.85, .0, Q], joie), chien: bete('saint-bernard', .95, [1.5, .15, Q], { tetu: false, borne: 60 }) },
      script: [
        { regarde: ['noe', 'lina', 'tempete', 'chien'], vers: 'capy' }, { plan: [[-.75, 0, 1.4], [.65, 0, 1.4]], type: 'large', zoom: .85 }, { regarde: 'capy', vers: 0 }, { attend: .5 }, { dit: 'b1', a: false, geste: 'Reverence', pause: .3 }, { dit: 't1', a: 'noe', pause: .3 }, { plan: [[-1.4, 0, 1.4], [1.6, 0, 1.4]], type: 'large', zoom: .95, avance: .08 }, { geste: 'chien', nom: 'Salut_Capitaine' }, { dit: 'n7', a: false, pause: .5 }, { titre: 'À dimanche !', petit: 'Épisode 21 : les mille et une lanternes', d: 3.2 }, { attend: 3.2 },
      ] },
  ],
}
