// Jeu — La valise du voyageur (« Le monde et nous », leçon 659 « Voyager en respectant les autres », CM2).
// L'enfant choisit deux pays. Pour chacun : une fiche (langue, monnaie, bonjour), quatre objets utiles à mettre dans la valise,
// puis trois bons gestes de respect qui deviennent des étiquettes. Chaque choix est expliqué. Valise et objets : dessinés en code.
import { creerPanneau, boutons } from '../panneau.js';
import { avecVoix } from '../voix-jeu.js';

// objets : [texte, forme, couleur, utile ?, pourquoi] ; gestes : [situation, [bon geste, pourquoi], [autre, pourquoi], [autre, pourquoi]]
const PAYS = {
  japon: {
    nom: 'le Japon', au: 'au Japon', couleur: '#C0392B', fiche: ['japonais', 'le yen', 'konnichiwa'],
    objets: [
      ['Des chaussettes propres', 'tissu', '#2864B7', true, 'On enlève souvent ses chaussures en entrant.'],
      ['Un adaptateur de prise', 'boite', '#FFF8EC', true, 'Les prises n’ont pas la même forme qu’en France.'],
      ['Un petit sac à déchets', 'sac', '#2E8B57', true, 'Il y a peu de poubelles dans les rues : on garde ses déchets.'],
      ['Un carnet de mots', 'livre', '#7754BC', true, 'Konnichiwa, arigatō : bonjour, merci. Un effort qui fait plaisir.'],
      ['Une enceinte très forte', 'boite', '#23324A', false, 'Dans le train, on parle doucement : elle dérangerait tout le monde.'],
      ['Dix livres très lourds', 'livre', '#A97400', false, 'Trop lourd ! Un seul livre suffit, ou un carnet.'],
    ],
    gestes: [
      ['On t’invite dans une maison.', ['J’enlève mes chaussures', 'À l’entrée, on les retire et on les range : la maison reste propre.'], ['Je garde mes chaussures', 'Au Japon, on ne marche pas dans la maison avec ses chaussures.'], ['Je cours partout', 'Quand on est invité, on suit les règles de la maison.']],
      ['Tu montes dans un train calme.', ['Je parle tout bas', 'Le train est un lieu partagé : chacun y est tranquille.'], ['Je téléphone très fort', 'On évite de téléphoner dans les trains. Cela gêne les autres.'], ['Je mets ma musique pour tous', 'Tout le monde n’a pas envie de l’écouter.']],
      ['Un plat que tu ne connais pas arrive.', ['Je goûte un peu, puis je dis merci', 'Goûter avec curiosité, c’est déjà rencontrer quelqu’un.'], ['Je dis « beurk »', 'Ce mot blesse la personne qui a cuisiné.'], ['Je dis : chez nous, c’est mieux', 'Différent ne veut pas dire moins bon.']],
    ],
  },
  maroc: {
    nom: 'le Maroc', au: 'au Maroc', couleur: '#2E8B57', fiche: ['arabe et amazighe', 'le dirham', 'salam'],
    objets: [
      ['Un chapeau de soleil', 'chapeau', '#F2B33D', true, 'Le soleil peut être fort. On se protège, comme partout.'],
      ['Une gourde', 'gourde', '#2864B7', true, 'On boit souvent, et l’on jette moins de bouteilles.'],
      ['Un pull chaud', 'tissu', '#C0392B', true, 'En montagne ou dans le désert, les nuits peuvent être froides.'],
      ['Un carnet de mots', 'livre', '#7754BC', true, 'Salam, choukran : bonjour, merci. Deux mots, un sourire.'],
      ['Un grand sac pour le sable', 'sac', '#D2A05B', false, 'On laisse la nature en place : le sable reste dans le désert.'],
      ['Un gros radiateur', 'boite', '#6B7480', false, 'Trop lourd, et inutile : un pull suffit pour les soirées fraîches.'],
    ],
    gestes: [
      ['Au marché, un artisan travaille.', ['Je demande avant la photo', 'Il peut dire oui ou non : c’est son image.'], ['Je le photographie en cachette', 'Une personne n’est pas un décor : on demande d’abord.'], ['Je touche à tout sans demander', 'Ces objets sont son travail. Demande avant de toucher.']],
      ['Tu passes devant une mosquée.', ['Je me renseigne avant d’entrer', 'Certaines se visitent, d’autres sont réservées à la prière.'], ['J’entre en courant', 'Des personnes prient : c’est un lieu de calme.'], ['Je me moque', 'On peut croire ou ne pas croire. On respecte chacun.']],
      ['On t’offre un verre de thé.', ['Je dis « choukran »', 'C’est « merci » en arabe. Si tu n’en veux pas, refuse avec le sourire.'], ['Je fais la grimace', 'Offrir à boire est un geste d’accueil : la grimace peut blesser.'], ['Je pars sans répondre', 'Un petit mot suffit pour remercier, même si tu refuses.']],
    ],
  },
  bresil: {
    nom: 'le Brésil', au: 'au Brésil', couleur: '#0E7490', fiche: ['portugais', 'le réal', 'olá'],
    objets: [
      ['Un produit anti-moustiques', 'gourde', '#2E8B57', true, 'Dans certaines régions, les moustiques transmettent des maladies.'],
      ['Un imperméable léger', 'tissu', '#F2B33D', true, 'Dans la forêt amazonienne, il pleut très souvent.'],
      ['Une gourde', 'gourde', '#2864B7', true, 'On reste en forme et l’on jette moins de bouteilles.'],
      ['Un carnet de mots portugais', 'livre', '#7754BC', true, 'Au Brésil, on parle portugais : olá, por favor, obrigado.'],
      ['Un guide pour parler espagnol', 'livre', '#C0392B', false, 'La plupart des pays voisins parlent espagnol, mais le Brésil, portugais.'],
      ['Une boîte pour rapporter du corail', 'boite', '#FF9E80', false, 'Le corail est vivant et protégé : il reste dans la mer.'],
    ],
    gestes: [
      ['Tu marches dans une forêt protégée.', ['Je reste sur le sentier', 'On n’écrase pas les plantes, et l’on ne se perd pas.'], ['Je cueille des fleurs rares', 'Si chacun en prend une, il n’en reste plus.'], ['Je laisse mes papiers', 'On ne laisse aucun déchet : la nature n’est pas une poubelle.']],
      ['Tu veux remercier la vendeuse.', ['Je dis « obrigado » ou « obrigada »', 'Un garçon dit obrigado, une fille obrigada.'], ['Je claque des doigts', 'Ce geste est impoli. Un mot gentil est bien mieux.'], ['Je parle français plus fort', 'Parler fort ne traduit pas ! Un mot, un geste ou un dessin aident.']],
      ['On te vend un souvenir en plumes d’oiseau rare.', ['Non merci, je choisis une poterie', 'On protège les espèces rares, et l’on aide un artisan.'], ['J’en achète deux', 'Acheter, c’est encourager la chasse d’animaux protégés.'], ['Je le cache dans ma valise', 'C’est interdit, et cela met une espèce en danger.']],
    ],
  },
  inde: {
    nom: 'l’Inde', au: 'en Inde', couleur: '#7754BC', fiche: ['hindi, anglais et beaucoup d’autres', 'la roupie', 'namasté'],
    objets: [
      ['Un foulard léger', 'tissu', '#C0392B', true, 'Dans certains lieux religieux, on se couvre la tête ou les épaules.'],
      ['Des chaussures faciles à enlever', 'chaussure', '#8A5A33', true, 'On les laisse à l’entrée des temples, et souvent des maisons.'],
      ['Une gourde', 'gourde', '#2864B7', true, 'On la remplit d’eau potable, avec l’aide d’un adulte.'],
      ['Un carnet de mots', 'livre', '#2E8B57', true, 'Namasté, dhanyavad : bonjour, merci en hindi.'],
      ['Un seul mot pour toute l’Inde', 'boite', '#F2B33D', false, 'Impossible ! L’Inde compte des centaines de langues.'],
      ['Des skis', 'long', '#6B7480', false, 'Pour visiter les villes et les villages, ils ne servent à rien.'],
    ],
    gestes: [
      ['Tu arrives à l’entrée d’un temple.', ['J’enlève mes chaussures', 'C’est la règle du lieu. On la suit, que l’on soit croyant ou non.'], ['Je mange mon goûter dedans', 'On ne mange pas son goûter dans un lieu de prière.'], ['Je crie pour entendre l’écho', 'Des personnes prient ou se recueillent.']],
      ['Une famille en habits de fête te sourit.', ['Je salue et je demande avant', 'Si la réponse est non, on garde le souvenir dans sa tête.'], ['Je photographie sans rien dire', 'Chacun décide de son image.'], ['Je dis : quel drôle de déguisement', 'Ce sont leurs habits, pas un déguisement.']],
      ['Ton voisin mange avec la main droite.', ['J’essaie, après m’être lavé les mains', 'Manger avec la main demande de l’adresse. Tu peux aussi demander une cuillère.'], ['Je dis que c’est sale', 'On se lave les mains avant. C’est une autre façon, voilà tout.'], ['Je ris de lui', 'Il pourrait trouver ta fourchette aussi étonnante !']],
    ],
  },
  allemagne: {
    nom: 'l’Allemagne', au: 'en Allemagne', couleur: '#D2600F', fiche: ['allemand', 'l’euro', 'hallo'],
    objets: [
      ['Un billet de train', 'papier', '#F2B33D', true, 'De France, on y va en train : cela pollue bien moins que l’avion.'],
      ['Une carte d’identité', 'papier', '#8FC4E4', true, 'Même entre pays voisins, chacun voyage avec sa pièce d’identité.'],
      ['Un coupe-vent', 'tissu', '#2864B7', true, 'Le temps change vite, au bord de la mer comme en montagne.'],
      ['Un carnet de mots', 'livre', '#7754BC', true, 'Hallo, danke, bitte : bonjour, merci, s’il te plaît.'],
      ['Un adaptateur de prise', 'boite', '#FFF8EC', false, 'Pas besoin : nos appareils se branchent aussi là-bas.'],
      ['Une valise d’argent à changer', 'boite', '#A97400', false, 'Pas besoin : l’Allemagne utilise l’euro, comme la France.'],
    ],
    gestes: [
      ['Le feu des piétons est rouge, sans voiture.', ['J’attends le vert', 'C’est la règle, et les plus petits te regardent faire.'], ['Je traverse en courant', 'Même sans voiture en vue, c’est dangereux et interdit.'], ['Je pousse les autres', 'Chacun attend tranquillement, en sécurité.']],
      ['Ta bouteille vide est consignée.', ['Je la rapporte au magasin', 'On te rend une petite somme, et la bouteille est recyclée ou réutilisée.'], ['Je la jette par terre', 'On ne laisse aucun déchet, ici comme ailleurs.'], ['Je la laisse dans le train', 'Quelqu’un devra la ramasser à ta place.']],
      ['Tu ne comprends pas ce qu’on te dit.', ['Je souris et je demande de répéter', 'Demander, ce n’est pas une honte : c’est ainsi qu’on apprend.'], ['Je me moque de la langue', 'Pour un Allemand, c’est le français qui est surprenant.'], ['Je fais semblant d’être fâché', 'On peut ne pas comprendre et rester aimable.']],
    ],
  },
};
/** Tout ce que dit le jeu, pour l'enregistrement (tool/voix/a_enregistrer.py). */
export const PHRASES = ['Un bon voyageur emporte peu de choses, et beaucoup de respect. Prépare deux voyages !', 'Où veux-tu aller ?', ...Object.values(PAYS).flatMap((p) => [`Choisis quatre objets utiles ${p.au}.`, ...p.objets.map((o) => o[4]), ...p.gestes.flatMap(([s, ...c]) => [s, ...c.map((x) => x[1])])])];
const TOTAL = 14;

// tenu couché, le panneau prend la droite de l'écran : la caméra se décale pour garder la scène entière à gauche
const decale = (x, distance) => x + 0.29 * distance * (Math.max(innerWidth, innerHeight) / Math.min(innerWidth, innerHeight));

const STYLE = `
@media (max-width: 599px), (max-height: 599px) { #question { font-size: 19px; padding: 9px 12px; } }
.fiche { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4px; font-size: 20px; }
.fiche b { color: #7754BC; }
.situation { flex: 1; display: flex; align-items: center; justify-content: center; }
@media (orientation: landscape) and (max-height: 599px) {
  #bandeau { left: 23%; top: 34%; }
  #consigne { left: 46%; top: 52px; font-size: 16px; }
  #question { left: 46%; top: 76px; font-size: 17px; line-height: 1.15; padding: 6px 10px; border-width: 3px; }
  #mus { height: auto; top: 158px; bottom: 8px; gap: 6px; }
  #mus .situation { font-size: 17px; line-height: 1.1; padding: 4px 10px; }
  .fiche { font-size: 17px !important; gap: 0; }
}`;

export default {
  id: 'valise-du-voyageur',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const m = await creerPanneau(api, { sol: '#0E7490', haut: 46, cadre: { debout: [[0, 2.7, 6.9], [0, -0.35, 0]], couche: [[decale(0.15, 5.9), 2.3, 5.9], [decale(0.15, 5.9), 0.75, 0]] } });
    const { question } = avecVoix(api, m);
    document.head.append(Object.assign(document.createElement('style'), { textContent: STYLE }));
    renard.groupe.position.set(-1.1, 0.04, 0);
    renard.groupe.rotation.y = 0.4;
    renard.groupe.scale.setScalar(0.85);

    // la valise ouverte : un fond, quatre bords, un couvercle qui tourne et une poignée
    const L = 1.7, P = 1.0, H = 0.42;
    const lambert = (color) => new THREE.MeshLambertMaterial({ color });
    const cuir = lambert('#E8731A'), doublure = lambert('#FFE7D1'), metal = lambert('#F2B33D');
    const valise = new THREE.Group();
    const boite = (l, h, p, mat, x, y, z, parent = valise) => { const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
    boite(L, 0.06, P, doublure, 0, 0.05, 0);
    for (const s of [-1, 1]) { boite(L, H, 0.06, cuir, 0, H / 2, s * P / 2); boite(0.06, H, P + 0.06, cuir, s * L / 2, H / 2, 0); boite(0.12, 0.12, 0.05, metal, s * 0.45, H - 0.08, P / 2 + 0.04); }
    const sangle=lambert('#A86B2D');for(const x of [-0.5,0.5])boite(0.11,H*0.85,0.025,sangle,x,H*0.46,P/2+0.045);
    const poignee = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 20, Math.PI), metal);
    poignee.position.set(0, H * 0.55, P / 2 + 0.06);
    poignee.rotation.x = Math.PI / 2;
    valise.add(poignee);
    const couvercle = new THREE.Group();
    couvercle.position.set(0, H, -P / 2);
    boite(L + 0.06, 0.08, P + 0.06, cuir, 0, 0.04, P / 2, couvercle);
    boite(L - 0.1, 0.02, P - 0.1, doublure, 0, -0.01, P / 2, couvercle);
    const OUVERT = -1.9;
    couvercle.rotation.x = 0;
    valise.add(couvercle);
    valise.position.set(0.72, 0.04, 0.25);
    valise.rotation.y = -0.2;
    scene.add(valise);

    // les objets à emporter : des formes simples
    const FORMES = {
      tissu: () => [new THREE.BoxGeometry(0.46, 0.09, 0.32), new THREE.BoxGeometry(0.4, 0.07, 0.28).translate(0, 0.08, 0)],
      boite: () => [new THREE.BoxGeometry(0.36, 0.24, 0.28)],
      livre: () => [new THREE.BoxGeometry(0.4, 0.1, 0.3)],
      papier: () => [new THREE.BoxGeometry(0.42, 0.03, 0.24)],
      sac: () => [new THREE.SphereGeometry(0.19, 16, 12).scale(1, 0.8, 1), new THREE.CylinderGeometry(0.05, 0.08, 0.12, 10).translate(0, 0.18, 0)],
      gourde: () => [new THREE.CylinderGeometry(0.1, 0.1, 0.4, 16).rotateZ(Math.PI / 2), new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12).rotateZ(Math.PI / 2).translate(0.25, 0, 0)],
      chapeau: () => [new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24), new THREE.CylinderGeometry(0.14, 0.17, 0.15, 20).translate(0, 0.08, 0)],
      chaussure: () => [-0.1, 0.1].flatMap((z) => [new THREE.BoxGeometry(0.36, 0.08, 0.14).translate(0, 0, z), new THREE.BoxGeometry(0.16, 0.12, 0.13).translate(-0.1, 0.08, z)]),
      long: () => [new THREE.BoxGeometry(0.9, 0.04, 0.09), new THREE.BoxGeometry(0.9, 0.04, 0.09).translate(0, 0, 0.14)],
    };
    const objet3D = (forme, couleur) => {
      const g = new THREE.Group(), mat = lambert(couleur);
      for (const geo of FORMES[forme]()) { const o = new THREE.Mesh(geo, mat); o.castShadow = true; g.add(o); }
      return g;
    };
    const jeter = (g) => { g.removeFromParent(); g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); };
    const contenu = [];
    /** Un objet arrive du ciel : il se range, ou il rebondit à côté puis s'en va. */
    const lancer = async (forme, couleur, garde) => {
      const o = objet3D(forme, couleur), n = contenu.length;
      valise.add(o);
      o.position.set(0, 2.1, 0);
      if (garde) {
        contenu.push(o);
        const x = n % 2 ? 0.4 : -0.4, z = n < 2 ? -0.22 : 0.24;
        api.tween(o.rotation, { y: Math.PI * 2 }, 0.8, 'sortie');
        await api.tween(o.position, { x, y: n < 2 ? 0.34 : 0.4, z }, 0.8, 'rebond');
        api.etinceler(valise.localToWorld(new THREE.Vector3(x, 0.4, z)));
      } else {
        await api.tween(o.position, { y: 0.75 }, 0.45, 'entreeSortie');
        api.tween(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.7, 'entreeSortie');
        await api.tween(o.position, { x: 1.6, y: 1.6 }, 0.7, 'sortie');
        jeter(o);
      }
    };
    /** Un bon geste devient une étiquette ronde à l'intérieur du couvercle. */
    const etiquette = (n, couleur) => {
      const g = new THREE.Group();
      const rond = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 28), lambert(couleur));
      const f = new THREE.Shape().moveTo(0, -0.11).bezierCurveTo(-0.2, 0.02, -0.1, 0.16, 0, 0.06).bezierCurveTo(0.1, 0.16, 0.2, 0.02, 0, -0.11);
      const coeur = new THREE.Mesh(new THREE.ShapeGeometry(f).rotateX(Math.PI / 2), lambert('#FFFFFF'));
      coeur.position.y = -0.015;
      g.add(rond, coeur);
      g.position.set((n - 1) * 0.5, -0.03, P * 0.62);
      couvercle.add(g);
      contenu.push(g);
      g.scale.setScalar(0.01);
      api.tween(g.scale, { x: 1, y: 1, z: 1 }, 0.5, 'rebond');
    };
    const couche = innerWidth > innerHeight;

    return m.lancer(async () => {
      hud.consigne('La valise du voyageur');
      question('Un bon voyageur emporte peu de choses, et beaucoup de respect. Prépare deux voyages !');
      await m.bouton1('J’ouvre la valise');
      api.tween(couvercle.rotation, { x: OUVERT }, 0.8, 'sortie');
      const faits = [];
      for (let v = 0; v < 2; v++) {
        hud.consigne(`Voyage ${v + 1} / 2`);
        question('Où veux-tu aller ?');
        const libres = Object.keys(PAYS).filter((k) => !faits.includes(k));
        m.panneau(`<div style="flex:1"></div>${boutons(libres.map((k) => [k, PAYS[k].nom.replace(/^l/, 'L'), PAYS[k].couleur]), { colonnes: 2, hauteur: couche ? Math.min(60, innerHeight * 0.14) : 78, taille: 22 })}`);
        const cle = await m.clic(null, libres[v]), p = PAYS[cle];
        faits.push(cle);

        hud.question(`Avant de partir ${p.au}, on se renseigne.`);
        m.panneau(`<div class="carte fiche"><span>Langue : <b>${p.fiche[0]}</b></span><span>Monnaie : <b>${p.fiche[1]}</b></span><span>Bonjour : <b>${p.fiche[2]}</b></span></div>${boutons([['ok', 'Je fais ma valise', '#2E8B57']], { hauteur: couche ? 64 : 84, taille: 22 })}`);
        await m.clic(['ok']);

        // les objets : quatre sont utiles
        const objets = api.melanger(p.objets.map((o, i) => [`o${i}`, ...o]));
        const utiles = objets.filter((o) => o[4]).map((o) => o[0]);
        hud.consigne(`Voyage ${v + 1} / 2 — quatre objets utiles`);
        question(`Choisis quatre objets utiles ${p.au}.`);
        const pris=new Set(), faux=new Set();
        const montrerObjets=()=>{
          m.panneau(`<div style="flex:none;display:flex;align-items:center;justify-content:center;gap:7px;color:#23324A;background:#FFF8EC;border-radius:12px;padding:4px"><b>${pris.size}/4</b>${Array.from({length:4},(_,j)=>`<span style="display:inline-block;width:17px;height:12px;background:${j<pris.size?'#2E8B57':'#C9D3DE'};border-radius:4px"></span>`).join('')}</div>${boutons(objets.map(([k,t])=>[k,t,'#2864B7']),{colonnes:2,hauteur:couche?Math.min(52,innerHeight*.11):Math.min(80,innerHeight*.096),taille:couche?15:16})}${boutons([['fiche','Relire la fiche du pays','#7754BC']],{hauteur:36,taille:15})}`);
          for(const k of [...pris,...faux]){const b=m.bouton(k);b.disabled=true;if(pris.has(k))b.classList.add('net','juste');}
        };montrerObjets();
        let bien = true;
        while (utiles.length) {
          const k = await m.clic(null, utiles[0]);
          if(k==='fiche'){m.panneau(`<div class="carte fiche" style="font-size:17px"><span>Langue : <b>${p.fiche[0]}</b></span><span>Monnaie : <b>${p.fiche[1]}</b></span><span>Bonjour : <b>${p.fiche[2]}</b></span></div>${boutons([['retour','Revenir à la valise','#2E8B57']],{hauteur:56,taille:17})}`);await m.clic(['retour']);montrerObjets();continue;}
          const [, , forme, couleur, utile, pourquoi] = objets.find((o) => o[0] === k);
          const b = m.bouton(k);
          b.disabled = true;
          if (utile) {
            utiles.splice(utiles.indexOf(k), 1);pris.add(k);
            b.classList.add('net', 'juste');
            m.manche(bien, TOTAL);
            bien = true;
            hud.bandeau('Utile !', '#1F5B45', 800);
            question(`${pourquoi}${utiles.length ? ` Encore ${utiles.length} !` : ''}`, pourquoi);
            void lancer(forme, couleur, true);montrerObjets();
          } else {
            bien = false;faux.add(k);
            m.verdict(false, pourquoi);
            void lancer(forme, couleur, false);montrerObjets();
          }
        }
        await api.attendre(1);
        await m.bouton1('Et sur place ?');

        // les gestes de respect
        for (const [i, [situation, ...choix]] of p.gestes.entries()) {
          hud.consigne(`Voyage ${v + 1} / 2 — geste ${i + 1} / 3`);
          question('Quel est le bon geste ?', situation);
          m.panneau(`<div class="carte situation">${situation}</div>${boutons(api.melanger([0, 1, 2]).map((n, j) => [`g${n}`, choix[n][0], ['#2864B7', '#7754BC', '#0E7490'][j]]), { colonnes: 1, hauteur: couche ? Math.min(56, innerHeight * 0.112) : Math.min(76, innerHeight * 0.09), taille: 19 })}`);
          m.manche(await m.reponse('g0', (k) => choix[Number(k.slice(1))][1]), TOTAL);
          m.verdict(true, choix[0][1]);
          etiquette(i, p.couleur);
          await m.bouton1(i < 2 ? 'Continuer' : 'Je ferme la valise');
        }
        for (const o of contenu) if (o.parent === valise) api.tween(o.position, { y: 0.16 }, 0.3, 'sortie');
        await api.tween(couvercle.rotation, { x: 0 }, 0.7, 'entreeSortie');
        api.etinceler(new THREE.Vector3(0.72, 0.8, 0.5));
        for (const o of contenu.splice(0)) jeter(o);
        if (v === 0) { await api.attendre(0.4); api.tween(couvercle.rotation, { x: OUVERT }, 0.7, 'sortie'); }
      }
      hud.consigne('');
      m.finir(m.etoiles(TOTAL), `${m.points()} bons choix sur ${TOTAL} du premier coup. Bon voyage !`, 'Un bon voyageur dit bonjour, demande avant de photographier et ne laisse aucun déchet.');
    });
  },
};
