// Les sept petits films des déblocages (docs/MODELE-ECONOMIQUE.md) : une classe qui s'ouvre, ou un enfant qui arrive.
// FILM=cp|ce1|ce2|cm1|cm2|sixieme|enfant node tool/serie/dessin.mjs tool/serie/deblocages.mjs sortie.mp4
// Voix de Simon : clips « classe-… » et « debloque-… » de assets/voix, et film-… (dossier VOIX_DEB, avec son mots.json). Pas de musique.
import { decor, eleve, prof, son, effet, musique } from './commun.mjs'
const F = process.env.FILM || 'cp', C = {
  cp: ['Le CP est ouvert !', 'jardin-fleurs', ['mei', 'tom']], ce1: ['Le CE1 est ouvert !', 'ecole-foret', ['emma', 'rayan']], ce2: ['Le CE2 est ouvert !', 'portail-temps', ['awa', 'lucas']],
  cm1: ['Le CM1 est ouvert !', 'bibliotheque', ['ines', 'kenji']], cm2: ['Le CM2 est ouvert !', 'montagne', ['sofia', 'malik']], sixieme: ['La sixième est ouverte !', 'ville', ['fatou', 'nathan']], enfant: ['Bienvenue !', 'ecole-foret', ['lina', 'noe']],
}[F], [titre, lieu, [A, B]] = C, joie = { humeur: 'joie' }
const arrive = F == 'enfant'
  ? { // un nouvel élève passe le portail, ses amis l'attendent
    decor: decor(lieu, .6), debut: .3, fondu: .2, persos: { riko: prof('riko', [-.62, -.1], { h: 1.2, ry: 14, ...joie }), a: eleve(A, [.66, -.2], { ry: -14, ...joie }), n: eleve('chloe', [1.9, .4], joie) },
    script: [{ plan: ['riko', 'a'], type: 'moyen', avance: .1 }, { va: 'n', a: [.04, .3], d: 1.9 }, { regarde: 'n', vers: 0, retard: 1.9 }, { titre, petit: 'Première classe offerte', d: 4, retard: .2 }, { son: son('jeu-ouvre'), v: .4 }, { geste: 'a', nom: 'Applaudir', d: 3, retard: .3 }, { dit: 'arrive', a: false, geste: 'S_Tend', pause: .15 }],
  }
  : { // Riko ouvre la classe
    decor: decor(lieu, .6), debut: .3, fondu: .2, persos: { riko: prof('riko', [0, .1], { h: 1.3, ...joie }) },
    script: [{ plan: ['riko'], type: 'moyen', avance: .14 }, { titre, d: 4.4, retard: .1 }, { son: son('jeu-ouvre'), v: .4 }, { dit: 'classe', a: false, geste: 'F_BrasOuverts', pause: .15 }],
  }
const offerte = { decor: decor('ville', .6), debut: .1, fondu: .15, persos: { riko: prof('riko', [-.4, .1], { h: 1.2, ...joie }), a: eleve(A, [.5, -.1], joie) },
  script: [{ plan: ['riko', 'a'], type: 'moyen', avance: .02 }, { titre: 'La 6e est offerte !', d: 3.4 }, { son: son('etoile-3'), v: .4 }, { geste: 'a', nom: 'Hourra', d: 2.6, retard: .5 }, { dit: 'offerte', a: false, geste: 'DeuxPouces', pause: .15 }] }
const allons = { decor: decor(F == 'enfant' ? 'classe' : lieu, .6), debut: .1, fondu: .15, persos: { a: eleve(A, [-.62, .05], joie), riko: prof('riko', [0, -.12], { h: 1.2, ...joie }), b: eleve(B, [.62, .05], joie) },
  script: [{ plan: ['a', 'riko', 'b'], type: 'moyen', avance: 0 }, { geste: 'a', nom: 'LeverLesBras', d: 2.4, retard: .3 }, { geste: 'b', nom: 'Hourra', d: 2.4, retard: .7 }, { dit: 'allons', a: false, geste: 'S_Parle3', pause: .1 }, { titre: 'On y va ?', d: 1.5 }, { son: son('etoile-2'), v: .35 }, { geste: ['a', 'riko', 'b'], nom: 'Saluer', d: 1.5 }, { attend: 1.4 }] }
export default { titre, voix: `${process.env.VOIX_DEB}/${F}`, musique: musique('conte'), volume: 0, qui: { Simon: 'riko' }, mots: true,
  style: '#st{top:auto!important;bottom:210px}', scenes: F == 'cm2' ? [arrive, offerte, allons] : [arrive, allons] }
