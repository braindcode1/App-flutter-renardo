// Jeu — Le tour des bonjours (« Le monde et nous », leçon 633 « Bonjour en dix langues », CP).
// Un bonjour s'affiche : l'enfant choisit sa langue, puis le globe tourne vers des pays où on la parle.
// « Montre-moi où » fait tourner le globe avant la réponse, sans rien enlever. Ni chrono, ni vies, ni drapeau.
import { niveau, nbChoix } from '../langues.js';
import { creerPanneau, boutons } from '../panneau.js';
import { avecVoix } from '../voix-jeu.js';
import { creerMonde } from '../monde.js';

// langue : [bonjour, écriture d'origine (code langue, texte), comment le lire, lieu dit à l'enfant, centre du globe, pays éclairés, petit savoir]
const LANGUES = {
  chinois: { mot: 'nǐ hǎo', ecrit: ['zh-CN', '你好'], lire: 'ni hao', ou: 'en Chine', centre: [35, 104], pays: ['China', 'Taiwan'], savoir: 'Mot à mot, cela veut dire « toi, bien ».' },
  arabe: { mot: 'marhaban', ecrit: ['ar', 'مرحبا'], lire: 'mar-ha-bane', ou: 'du Maroc jusqu’à l’Irak', centre: [27, 20], pays: ['Morocco', 'Algeria', 'Tunisia', 'Libya', 'Egypt', 'Sudan', 'Mauritania', 'Saudi Arabia', 'Yemen', 'Oman', 'United Arab Emirates', 'Qatar', 'Kuwait', 'Iraq', 'Jordan', 'Lebanon', 'Syria', 'Palestine'], savoir: 'L’arabe s’écrit de droite à gauche.' },
  portugais: { mot: 'olá', lire: 'o-la', ou: 'au Portugal et au Brésil', centre: [8, -28], epingles: [[39.5, -8], [-15.8, -48]], pays: ['Portugal', 'Brazil', 'Angola', 'Mozambique', 'Guinea-Bissau', 'Eq. Guinea', 'Timor-Leste'], savoir: 'Le petit accent dit : appuie sur le a !' },
  italien: { mot: 'ciao', lire: 'tcha-o', ou: 'en Italie', centre: [42.5, 12.5], pays: ['Italy'], savoir: 'On le dit aux amis, en arrivant et en partant.' },
  allemand: { mot: 'hallo', lire: 'ha-lo', ou: 'en Allemagne et en Autriche', centre: [50, 11], pays: ['Germany', 'Austria', 'Switzerland'], savoir: 'Le h s’entend : souffle un peu !' },
  hindi: { mot: 'namasté', ecrit: ['hi', 'नमस्ते'], lire: 'na-mass-té', ou: 'en Inde', centre: [23, 79], pays: ['India'], savoir: 'On joint souvent les mains en le disant. L’Inde a beaucoup d’autres langues.' },
  espagnol: { mot: 'hola', lire: 'o-la', ou: 'en Espagne et en Amérique', centre: [8, -52], epingles: [[40.4, -3.7], [19.4, -99], [-34.6, -61]], pays: ['Spain', 'Mexico', 'Guatemala', 'Honduras', 'El Salvador', 'Nicaragua', 'Costa Rica', 'Panama', 'Cuba', 'Dominican Rep.', 'Puerto Rico', 'Colombia', 'Venezuela', 'Ecuador', 'Peru', 'Bolivia', 'Chile', 'Argentina', 'Uruguay', 'Paraguay', 'Eq. Guinea'], savoir: 'Le h de hola ne s’entend pas.' },
  anglais: { mot: 'hello', lire: 'hé-lo', ou: 'en Angleterre et aux États-Unis', centre: [45, -50], epingles: [[52.5, -1.5], [40, -98]], pays: ['United Kingdom', 'Ireland', 'United States of America', 'Canada', 'Australia', 'New Zealand'], savoir: 'On le parle aussi en Australie.' },
  japonais: { mot: 'konnichiwa', ecrit: ['ja', 'こんにちは'], lire: 'kon-ni-tchi-wa', ou: 'au Japon', centre: [37, 138], pays: ['Japan'], savoir: 'On le dit surtout dans la journée.' },
  swahili: { mot: 'jambo', lire: 'djam-bo', ou: 'dans l’est de l’Afrique', centre: [-3, 36], pays: ['Tanzania', 'Kenya', 'Uganda'], savoir: 'On le parle en Tanzanie et au Kenya.' },
};
// le mot est dit par une voix de sa langue (les mêmes enregistrements que la leçon 633)
for (const [l, clip] of Object.entries({ chinois: 'zh-ni-hao', arabe: 'ar-marhaban', portugais: 'pt-ola', italien: 'it-ciao', allemand: 'de-hallo', hindi: 'hi-namaste', espagnol: 'es-hola', anglais: 'en-hello', japonais: 'ja-konnichiwa', swahili: 'sw-jambo' })) LANGUES[l].clip = clip;
const dit = ({ ou, savoir }) => `On le dit ${ou}. ${savoir}`;
/** Tout ce que dit le jeu, pour l'enregistrement (tool/voix/a_enregistrer.py). */
export const PHRASES = ['Partout, on se dit bonjour, mais pas avec les mêmes mots. Trouve la langue de chaque bonjour !', ...Object.values(LANGUES).flatMap((l) => [`Regarde le globe : on le dit ${l.ou}.`, dit(l)])];
const TOUTES = Object.keys(LANGUES);
const maj1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const de = (l) => (/^[aeiouh]/.test(l) ? 'de l’' : 'du ') + l;

// tenu couché, le panneau prend la droite de l'écran : la caméra se décale pour garder la scène entière à gauche
const decale = (x, distance) => x + 0.29 * distance * (Math.max(innerWidth, innerHeight) / Math.min(innerWidth, innerHeight));

const STYLE = `
@media (max-width: 599px), (max-height: 599px) { #question { font-size: 19px; padding: 9px 12px; } }
.bj { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
.bj b { font-size: 42px; line-height: 1; color: #7754BC; }
.bj .ecrit { font: 700 25px/1.2 system-ui, sans-serif; }
.bj small { font-size: 18px; }
@media (orientation: landscape) and (max-height: 599px) {
  #bandeau { left: 23%; top: 34%; }
  #consigne { left: 46%; top: 52px; font-size: 16px; }
  #question { left: 46%; top: 76px; font-size: 17px; line-height: 1.15; padding: 6px 10px; border-width: 3px; }
  #mus { height: auto; top: 158px; bottom: 14px; gap: 8px; }
  #mus .bj { padding: 2px 8px; gap: 0; }
  .bj b { font-size: 25px; line-height: .95; } .bj .ecrit { font-size: 16px; line-height: 1.1; } .bj small { font-size: 14px; line-height: 1; }
}`;

export default {
  id: 'tour-des-bonjours',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const m = await creerPanneau(api, { sol: '#7754BC', haut: 47, cadre: { debout: [[0, 1.75, 7.6], [0, 0.02, 0]], couche: [[decale(-0.1, 5.4), 1.5, 5.4], [decale(-0.1, 5.4), 1.05, 0]] } });
    const { question } = avecVoix(api, m);
    // les bonjours s'écoutent dès que les dix langues sont enregistrées (l'application en donne la liste)
    const son = Object.values(LANGUES).every((l) => api.config.mots?.includes(l.clip));
    const entendre = (l) => { if (son) api.ecouter(LANGUES[l].clip); };
    document.head.append(Object.assign(document.createElement('style'), { textContent: STYLE }));

    // le globe sur son pied (dessinés en code), Renardeau le présente
    const R = 0.98, C = [0.62, 1.4, 0];
    const monde = creerMonde(api, { rayon: R, position: C, depart: [20, 10] });
    const metal = new THREE.MeshLambertMaterial({ color: '#F2B33D' });
    const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, 0.16, 28), metal);
    pied.position.set(C[0], 0.12, 0);
    const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.4, 14), metal);
    tige.position.set(C[0], 0.34, 0);
    pied.castShadow = tige.castShadow = true;
    scene.add(pied, tige);
    // Méridien doré : le globe tourne librement à l'intérieur de son support.
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(R*1.07,0.023,8,56),metal);
    anneau.position.set(...C);anneau.rotation.y=0.45;anneau.rotation.z=0.3;scene.add(anneau);
    renard.groupe.position.set(-1.05, 0.04, 0.3);
    renard.groupe.rotation.y = 0.3;
    renard.groupe.scale.setScalar(0.95);

    const montrer = (l, duree) => {
      const { centre, pays } = LANGUES[l];
      monde.eclairer({ pays });
      return monde.tournerVers(centre[0], centre[1], duree);
    };
    const bulle = (l, trouve) => {
      const { mot, ecrit, lire } = LANGUES[l];
      return `<div class="carte bj"><b>${mot} !</b>${ecrit ? `<span class="ecrit" lang="${ecrit[0]}" dir="auto">${ecrit[1]}</span>` : ''}<small>${trouve ? `C’est ${de(l)}. ` : ''}Cela se dit « ${lire} ».</small></div>`;
    };

    return m.lancer(async () => {
      hud.consigne('Le tour des bonjours');
      question('Partout, on se dit bonjour, mais pas avec les mêmes mots. Trouve la langue de chaque bonjour !');
      monde.tournerVers(20, 10, 4, 1);
      await m.bouton1('Je pars !');
      // CP : six bonjours et deux choix ; CM1 et plus : quatre choix ; CM2 et 6e : on écoute, le mot n'est écrit qu'après
      const niv = niveau(api), reste = api.melanger(TOUTES.filter((x) => x !== 'portugais' && x !== 'espagnol'));
      const tour = api.melanger(['portugais', 'espagnol', ...reste.slice(0, [8, 4, 6, 8, 8, 8, 8][niv])]), carnet=[];
      for (const [i, l] of tour.entries()) {
        const { mot, ou, centre, savoir, epingles = [centre] } = LANGUES[l];
        monde.eteindre();
        hud.consigne(`Bonjour ${i + 1} / ${tour.length}`);
        hud.question('Dans quelle langue dit-on ce bonjour ?');
        entendre(l);
        // olá et hola se ressemblent : on les compare plus tard, jamais dans les mêmes choix
        const autres = api.melanger(TOUTES.filter((x) => x !== l && !(['portugais', 'espagnol'].includes(l) && ['portugais', 'espagnol'].includes(x)))).slice(0, nbChoix(niv) - 1);
        m.panneau((son && niv >= 5 ? '<div class="carte bj"><b>🔊 ?</b><small>Écoute bien.</small></div>' : bulle(l)) + boutons(api.melanger([l, ...autres]).map((x) => [x, maj1(x)]), { colonnes: niv >= 4 ? 2 : undefined, hauteur: Math.min(niv >= 4 ? 52 : 74, innerHeight * 0.15), taille: innerWidth < 380 || (innerWidth > innerHeight && innerWidth < 700) ? 17 : 20 }) + boutons([...(son ? [['son', 'Réécoute', '#0E7490']] : []), ['ou', son ? 'Où est-ce ?' : 'Montre-moi où sur le globe', '#23324A']], { hauteur: Math.min(52, innerHeight * 0.115), taille: 18 }));
        let premier = true;
        for (;;) {
          const k = await m.clic(null, l);
          if (k === l) break;
          if (k === 'son') { entendre(l); continue; }
          m.bouton(k).disabled = true;
          if (k === 'ou') { montrer(l, 1.2); question(`Regarde le globe : on le dit ${ou}.`); continue; }
          premier = false;
          m.verdict(false, `En ${k}, on dit « ${LANGUES[k].mot} ». Cherche encore, tu vas trouver !`, '');
          entendre(k);
        }
        m.manche(premier, tour.length+1);carnet.push(l);
        montrer(l, 1.4).then(() => { for (const [lat, lon] of epingles) monde.epingle(lat, lon, '#E8731A'); api.etinceler(monde.position3D(centre[0], centre[1], R * 1.1)); });
        m.verdict(true, `« ${maj1(mot)} », on le dit ${ou}. ${savoir}`, dit(LANGUES[l]));
        // l'enfant répète le mot, puis repart quand il est prêt
        m.panneau(bulle(l, true) + boutons([...(son ? [['son', 'Réécoute', '#0E7490']] : []), ['ok', i + 1 < tour.length ? (son ? 'Je repars' : 'Je le répète, puis je repars') : (son ? 'Je rentre' : 'Je le répète, puis je rentre'), '#2E8B57']], { hauteur: Math.min(84, innerHeight * 0.18), taille: 21 }));
        while ((await m.clic(['ok', 'son'])) === 'son') entendre(l);
      }
      monde.eteindre();
      // Les deux mots proches sont maintenant séparés par un exercice de mémorisation.
      hud.consigne('Souvenir du voyage');hud.question('Quel bonjour s’écrit avec un accent sur le a ?');
      m.panneau(`<div class="carte" style="font-size:15px;flex:1;background:#FBF2CE;border:2px solid #D29C3F"><b>Carnet de voyage · ${carnet.length} / ${tour.length}</b><div style="font-size:14px;line-height:1.2">${carnet.map(l=>maj1(l)).join(' · ')}</div></div>${boutons([['hola','Hola — espagnol'],['ola','Olá — portugais']],{hauteur:70,taille:19})}`);
      m.manche(await m.reponse('ola',()=> 'Le h de hola ne se prononce pas en espagnol ; en portugais olá, le a porte un accent.'),tour.length+1);
      m.verdict(true,'Olá porte un accent sur le a. Hola commence avec un h silencieux.');await m.bouton1('Fermer mon carnet');
      hud.consigne('');
      monde.tournerVers(20, 10, 3, 1);
      m.finir(m.etoiles(tour.length+1), `${m.points()} réponses sur ${tour.length+1} trouvées du premier coup.`, 'Saluer quelqu’un dans sa langue, c’est lui faire un petit cadeau.');
    }, (dt) => monde.maj(dt));
  },
};
