// Jeu — La fabrique à chansons (musique). L'enfant crée une chanson (thème, rimes, instruments), une comptine ou une
// histoire animée. Ses personnages sont les cartes à collectionner : les 406 animaux et les 406 Végéfruités.
// Couplets, comptines et histoires sont écrits pour le jeu ; les comptines et les histoires sont lues à voix haute
// (assets/musique/histoires/, textes dans textes.json). Aucun micro, rien n'est enregistré.
import { decorFabrique } from '../decor-musique-studio.js';
import { creerMusique } from '../musique.js';
import { creerCartes } from '../cartes.js';

// [premier vers, début du second, le mot qui rime, deux mots qui ne riment pas]
const THEMES = {
  foret: { nom: 'La forêt', c: '#2E8B57', vers: [
    ['Dans la forêt, il fait doux,', 'Je vois passer un', 'hibou', 'renard', 'lapin'],
    ['J’entends chanter les oiseaux', 'Et couler le petit', 'ruisseau', 'torrent', 'vent'],
    ['L’écureuil est sur sa branche,', 'Sa jolie queue est toute', 'blanche', 'grise', 'rousse'],
    ['Le soleil va se coucher,', 'C’est l’heure de', 'rentrer', 'dormir', 'partir']] },
  mer: { nom: 'La mer', c: '#2864B7', vers: [
    ['Sur la plage, au bord de l’eau,', 'Je construis un grand', 'château', 'mur', 'jardin'],
    ['Un crabe marche à côté,', 'Il ne veut pas me', 'pincer', 'voir', 'suivre'],
    ['Le vent souffle dans les voiles,', 'Le soir, on voit les', 'étoiles', 'bateaux', 'nuages'],
    ['Je ramasse un coquillage,', 'Souvenir de mon', 'voyage', 'été', 'ami']] },
  neige: { nom: 'La neige', c: '#0E7490', vers: [
    ['Ce matin, tout est tout blanc,', 'Je mets vite mes deux', 'gants', 'bottes', 'moufles'],
    ['La neige tombe en flocons', 'Sur le toit de la', 'maison', 'cabane', 'grange'],
    ['Mon bonhomme a un chapeau', 'Et je lui prête un', 'manteau', 'foulard', 'bonnet'],
    ['Avant que tombe le jour,', 'On fait encore un petit', 'tour', 'saut', 'jeu']] },
  ecole: { nom: 'L’école', c: '#7754BC', vers: [
    ['Dans la cour de récré,', 'Tous mes amis vont', 'jouer', 'courir', 'rire'],
    ['J’écris avec mon crayon', 'Les paroles d’une', 'chanson', 'histoire', 'musique'],
    ['Quand j’ai fini mon cartable,', 'Je le pose sur la', 'table', 'chaise', 'marche'],
    ['Quand la cloche a retenti,', 'Tout le monde est', 'parti', 'dehors', 'content']] },
};
// Une ligne de comptine : trois fins au choix [texte du bouton, objet posé dans la scène]
const COMPTINES = {
  compter: { nom: 'Un, deux, trois', sous: 'pour compter', c: '#C0392B', ciel: '#BFE6FF', fins: [
    [['dans les bois', 'arbre'], ['sur le toit', 'nid'], ['avec le roi', 'couronne']],
    [['du pain d’épice', 'pain'], ['du jus de réglisse', 'tasse'], ['dans les coulisses', 'lampe']],
    [['un chapeau neuf', 'chapeau'], ['un œuf', 'nid'], ['bonjour au bœuf', 'fleur']],
    [['sur la pelouse', 'fleur'], ['à Toulouse', 'train'], ['en blouse', 'toque']]] },
  semaine: { nom: 'Lundi, mardi', sous: 'les jours de la semaine', c: '#2864B7', ciel: '#FFE3B0', fins: [
    [['un radis', 'panier'], ['sous la pluie', 'parapluie'], ['sur son lit', 'lit']],
    [['des confettis', 'chapeau'], ['sur un tapis', 'nuage'], ['avec ses amis', 'poupee']],
    [['un clafoutis', 'casserole'], ['un ouistiti', 'banane'], ['en safari', 'sac-a-dos']],
    [['aux branches', 'arbre'], ['sur une planche', 'chaussure'], ['la danse des hanches', 'tambour']]] },
  nuit: { nom: 'Quand vient la nuit', sous: 'avant de dormir', c: '#7754BC', ciel: '#2B3A67', fins: [
    [['sans un bruit', 'soulier'], ['un biscuit', 'pain'], ['son parapluie', 'parapluie']],
    [['une histoire', 'livre'], ['un miroir', 'lampe'], ['son arrosoir', 'fleur']],
    [['une voile', 'nuage'], ['un voile', 'plume'], ['une toile', 'regle']],
    [['bonne nuit', 'lit'], ['sans un bruit', 'lit'], ['jusqu’à minuit', 'montre']]] },
};
const ROLES = ['Qui joue en premier ?', 'Qui joue en deuxième ?', 'Qui joue en troisième ?'];
// Une histoire : lieu, rencontre, souci, idée, suite (celle du souci), fin
const LIEUX = { foret: ['La forêt', '#2E8B57', 'arbre', '#BFE6FF'], nuages: ['Les nuages', '#2864B7', 'avion', '#8FCBFF'], espace: ['L’espace', '#23324A', 'fusee', '#1B2547'], chateau: ['Le château', '#A97400', 'tour-echecs', '#FFD9A0'] };
const SOLS = { nuages: '#F4FAFF', espace: '#8C8FB0', chateau: '#D9C7A3' };
const SOUCIS = { cle: ['La clé perdue', '#A97400', 'coffre'], chapeau: ['Le chapeau envolé', '#0E7490', 'chapeau'], bruit: ['Le drôle de bruit', '#C0392B', 'tambour'], pluie: ['La grosse pluie', '#2864B7', 'nuage'] };
const SUITES = { cle: 'cle', chapeau: 'chapeau', bruit: 'tambour', pluie: 'parapluie' };
const IDEES = { ensemble: ['Chercher ensemble', '#2E8B57', 'panier'], questions: ['Poser des questions', '#2864B7', 'livre'], chanson: ['Une chanson magique', '#7754BC', 'fleur'], machine: ['Une machine rigolote', '#D2600F', 'robot'] };
const FINS = { fete: ['La fête', '#C0392B', 'tambour'], gouter: ['Le goûter', '#D2600F', 'fraise'], dodo: ['Le dodo sous les étoiles', '#7754BC', 'lit'] };
const PAS = 2.4;
// Pour les parties jouées toutes seules (tests) : window.__choix donne les choix voulus, sinon le premier
const souhait = (cles) => window.__choix?.find((k) => cles.includes(k)) || cles[0]; // une mesure à 100 à la noire
const RYTHMES = { 'batterie-1': 'Tranquille', 'batterie-2': 'Pour danser', 'batterie-3': 'Soleil' };
const MELODIES = { 'melodie-xylophone': 'Xylophone', 'melodie-flute': 'Flûte', 'melodie-accordeon': 'Accordéon' };

export default {
  id: 'fabrique-chanson',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { sol: '#E8731A' });
    const atelier=decorFabrique(api);
    m.zone.dataset.jeu='fabrique-chanson';const responsive=document.createElement('style');responsive.textContent='#mus[data-jeu="fabrique-chanson"] [data-k="vege"]{font-size:16px;padding:2px;overflow-wrap:normal}';document.head.append(responsive);
    const cartes = await creerCartes(api, m);
    const textes = await fetch('/musique/histoires/textes.json').then((r) => r.json());
    await m.charger([...Object.keys(RYTHMES), ...Object.keys(MELODIES), 'basse-1', 'accords-guitare'].map((b) => `boucles/${b}.ogg`));
    const boutons = (o, couleurs, sous = {}) => `<div class="rang" style="flex-direction:column">${Object.entries(o).map(([k, n], i) => `<button class="mb grand" style="--c:${couleurs[i]}" data-k="${k}">${n}${sous[k] ? `<small>${sous[k]}</small>` : ''}</button>`).join('')}</div>`;

    // ---------- la scène des cartes : Renardeau raconte, au fond ; les personnages jouent devant
    let decor = [];
    const vider = () => {
      for (const a of decor) api.scene.remove(a.groupe);
      decor = [];
    };
    /** Pose un objet animé officiel dans la scène ; il s'en va à la ligne suivante. */
    const poser = async (nom, x = 1.2, y = 0.05, z = -0.9, taille = 0.8) => {
      const o = await api.objet(nom, { taille, position: [x, y, z] });
      if (o) { decor.push(o); o.jouer('Coucou'); }
      return o;
    };
    const sol = api.scene.children.find((o) => o.geometry?.parameters?.width === 140);
    const sapins = api.scene.children.filter((o) => o.isGroup && o.children[0]?.geometry?.type === 'CylinderGeometry');
    /** Installe le lieu : couleur du ciel, couleur du sol, sapins ou non. Renardeau raconte derrière les personnages. */
    const planter = (couleur, terre = '#8fd16a', foret = true) => {
      atelier.visible=false;api.scene.background.set(couleur);
      for (const o of decorFixe.splice(0)) api.scene.remove(o);
      if(sol&&api.scene.userData.solOriginalFabrique)sol.material=api.scene.userData.solOriginalFabrique;
      sol?.material.color.set(terre);
      for (const a of sapins) a.visible = foret;
      m.zone.style.setProperty('--haut', '150px');
      api.cadrer({ debout: [[0, 3.1, 5.6], [0, 0.75, 0]], couche: [[2.3, 2.8, 5.6], [2.3, 1.05, 0]] });
      api.renard.groupe.position.set(0, 0.04, -1.5);
      hud.question(null);
    };
    const ajouter = (o) => { api.scene.add(o); decorFixe.push(o); return o; };
    const decorFixe = [];
    /** Un ciel d'étoiles, posé au fond. */
    const etoiler = () => {
      const { THREE } = api, places = [];
      for (let i = 0; i < 90; i++) places.push((api.hasard(400) - 200) / 5, 1 + api.hasard(180) / 10, -30);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(places, 3));
      return ajouter(new THREE.Points(g, new THREE.PointsMaterial({ color: '#FFF3C4', size: 0.35, fog: false })));
    };
    const arcEnCiel = () => {
      const { THREE } = api, arc = new THREE.Group();
      ['#E5484D', '#F28C28', '#F7D038', '#46A758', '#3E7BFA', '#7754BC'].forEach((c, i) => arc.add(new THREE.Mesh(new THREE.TorusGeometry(3 - i * 0.13, 0.07, 8, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, fog: false }))));
      arc.position.set(0, 0, -2.6);
      return ajouter(arc);
    };
    const ecrit = (t) => m.panneau(`<div class="carte" style="flex:1;display:grid;place-items:center;font-size:${t.length > 85 ? 21 : 25}px"><div>${t}</div></div>`);
    const clip = (n) => `histoires/${n}`;
    /** Écrit et fait entendre une phrase ; rend la main quand elle est finie. */
    const lire = async (n, pause = 0.5) => {
      ecrit(textes[n]);
      api.jouer('Talk_with_Hands_Open');
      m.jouer(clip(n), { taux: m.vitesse });
      await api.attendre(m.duree(clip(n)));
      api.jouer('Idle_11');
      await api.attendre(pause);
    };
    /** Choisir en écoutant : chaque bouton fait entendre sa phrase, puis l'enfant valide. */
    const choisirPhrase = async (choix, prefixe) => {
      await m.charger(Object.keys(choix).map((k) => clip(prefixe + k)));
      return essayer(Object.fromEntries(Object.entries(choix).map(([k, v]) => [k, v[0]])), Object.values(choix).map((v) => v[1]), (k) => m.jouer(clip(prefixe + k), { taux: m.vitesse }));
    };
    /** Joue la création autant de fois que l'enfant veut, puis termine la partie. */
    const spectacle = async (jouer, phrase, idee) => {
      for (;;) {
        const effacer = await jouer();
        m.jouer('effets/applaudissements', { gain: 0.5 });
        api.jouer('Victory_Cheer');
        m.panneau('<div class="rang"><button class="mb grand" style="--c:#7754BC" data-k="revoir">Revoir</button><button class="mb grand" style="--c:#2E8B57" data-k="fini">J’ai fini</button></div>');
        if (await m.clic(null, 'fini') === 'fini') break;
        effacer();
      }
      hud.score(3);
      m.finir(3, phrase, idee);
    };

    const comptine = async () => {
      hud.consigne('Ma comptine');
      hud.question('Quelle comptine veux-tu créer ?');
      m.panneau(boutons(Object.fromEntries(Object.entries(COMPTINES).map(([k, x]) => [k, x.nom])), Object.values(COMPTINES).map((x) => x.c), Object.fromEntries(Object.entries(COMPTINES).map(([k, x]) => [k, x.sous]))));
      const id = await m.clic(null, () => souhait(Object.keys(COMPTINES))), modele = COMPTINES[id];
      const lignes = [];
      for (const [i, fins] of modele.fins.entries()) {
        hud.consigne(`Ma comptine : ${i + 1} / 4`);
        hud.temps(i / 4);
        hud.question('Choisis la fin qui te plaît. Elles riment toutes !');
        const k = await choisirPhrase(Object.fromEntries(fins.map(([t], j) => ['abc'[j], [t, ['#2864B7', '#D2600F', '#2E8B57'][j]]])), `${id}-${i + 1}`);
        lignes.push({ clip: `${id}-${i + 1}${k}`, objet: fins['abc'.indexOf(k)][1], carte: i < 3 ? await cartes.choisir(ROLES[i]) : null });
      }
      hud.consigne('Ma comptine');
      await m.charger(['boucles/batterie-1.ogg', 'boucles/melodie-xylophone.ogg', 'boucles/accords-harpe.ogg']);
      planter(modele.ciel, id === 'nuit' ? '#3E7257' : undefined);
      if (id === 'nuit') etoiler();
      await spectacle(async () => {
        vider();
        const t0 = m.heure() + 0.1;
        const pistes = (id === 'nuit' ? [['accords-harpe', 0.3]] : [['batterie-1', 0.22], ['melodie-xylophone', 0.2]]).map(([b, gain]) => m.jouer(`boucles/${b}.ogg`, { boucle: true, gain, quand: t0 }));
        const troupe = [];
        for (const [i, l] of lignes.entries()) {
          hud.temps((i + 1) / 4);
          vider();
          await poser(l.objet);
          if (l.carte) {
            await lire(l.clip, 0.2);
            for (const [j, p] of troupe.entries()) { p.mode('repos'); api.tween(p.groupe.position, { x: troupe.length > 1 && j ? -0.35 : -0.95, z: j ? 0.2 : -0.1 }, 0.6); }
            const p = await cartes.personnage(l.carte, { x: 2.8, z: 1.1, taille: 1.35 });
            troupe.push(p);
            p.mode('danse');
            await p.aller(0.5, 0.8);
            hud.bandeau(`C’est ${l.carte.nom} !`, '#E8731A', 1500);
            await Promise.all([p.tourner(), api.attendre(1.9)]);
          } else {
            for (const [j, p] of troupe.entries()) { p.mode(id === 'nuit' ? 'dort' : 'danse'); api.tween(p.groupe.position, { x: (j - 1) * 0.95, z: 0.7 }, 0.7); }
            await lire(l.clip, 1.6);
          }
        }
        pistes.forEach((p) => p.arreter(1));
        return () => { for (const p of troupe) p.retirer(); };
      }, `Ta comptine « ${modele.nom} » est prête, avec ${[...new Set(lignes.filter((l) => l.carte).map((l) => l.carte.nom))].join(', ')} !`, 'Dans une comptine, la fin des mots se répond : ce sont les rimes. Récite-la à quelqu’un !');
    };

    const histoire = async () => {
      hud.consigne('Mon histoire animée');
      const heros = await cartes.choisir('Qui est le héros de ton histoire ?');
      const ami = await cartes.choisir('Qui sera son ami ?');
      hud.question('Où se passe l’histoire ? Écoute, puis valide.');
      const lieu = await choisirPhrase(LIEUX, 'lieu-');
      hud.temps(0.25);
      hud.question('Oh ! Quel souci arrive ?');
      const souci = await choisirPhrase(SOUCIS, 'souci-');
      hud.temps(0.5);
      hud.question('Quelle idée vont-ils avoir ?');
      const idee = await choisirPhrase(IDEES, 'idee-');
      hud.temps(0.75);
      hud.question('Comment finit l’histoire ?');
      const fin = await choisirPhrase(FINS, 'fin-');
      await m.charger([clip('rencontre'), clip(`suite-${souci}`), 'boucles/accords-harpe.ogg', 'boucles/batterie-3.ogg', 'effets/pluie', 'effets/vent']);
      await spectacle(async () => {
        vider();
        planter(LIEUX[lieu][3], SOLS[lieu], lieu === 'foret' || lieu === 'chateau');
        if (lieu === 'espace') etoiler();
        const fond = m.jouer('boucles/accords-harpe.ogg', { boucle: true, gain: 0.16 });
        // 1. le lieu : le héros se promène
        await poser(LIEUX[lieu][2], 1.2, 0.05, -1.1, 1.4);
        const h = await cartes.personnage(heros, { x: -2.8, z: 0.8 });
        void h.aller(0.2, 1.8);
        await lire(`lieu-${lieu}`);
        // 2. la rencontre
        const a = await cartes.personnage(ami, { x: 2.8, z: 0.8 });
        void h.aller(-0.72, 0.8);
        void a.aller(0.72, 1.4).then(() => { h.mode('saute'); a.mode('saute'); });
        await lire('rencontre');
        // 3. le souci
        vider();
        const objet = await poser(SOUCIS[souci][2], 0, souci === 'pluie' ? 2.2 : 0.05, souci === 'pluie' ? 0.6 : 1.7, souci === 'pluie' ? 0.9 : 0.8);
        h.mode('tremble'); a.mode('tremble');
        const bruit = souci === 'pluie' ? m.jouer('effets/pluie', { gain: 0.35 }) : souci === 'chapeau' ? m.jouer('effets/vent', { gain: 0.4 }) : null;
        if (souci === 'chapeau' && objet) { api.tween(objet.groupe.position, { y: 2.3 }, 2.6, 'entreeSortie'); api.tween(objet.groupe.rotation, { y: 9 }, 2.6); }
        if (souci === 'bruit') objet?.jouer('Saut');
        await lire(`souci-${souci}`);
        bruit?.arreter(1);
        // 4. l'idée
        vider();
        await poser(IDEES[idee][2], 0, 0.05, 1.8, 0.65);
        h.mode(idee === 'questions' ? 'repos' : 'danse'); a.mode(idee === 'questions' ? 'repos' : 'danse');
        await lire(`idee-${idee}`);
        // 5. tout s'arrange
        vider();
        const cadeau = await poser(SUITES[souci], 0, souci === 'chapeau' ? 2.3 : 0.05, souci === 'chapeau' ? 0.8 : 1.8, 0.7);
        if (souci === 'chapeau' && cadeau) { cadeau.groupe.position.x = -0.72; api.tween(cadeau.groupe.position, { y: 1.3 }, 2.4, 'entreeSortie'); } else cadeau?.jouer('Danse');
        if (souci === 'cle') await poser('chocolat', 0.75, 0.05, 1.9, 0.6);
        if (souci === 'pluie') arcEnCiel();
        api.etinceler(new api.THREE.Vector3(0, 1.4, 0.9));
        h.mode('saute'); a.mode('saute');
        await lire(`suite-${souci}`);
        // 6. la fin
        vider();
        if (fin === 'dodo') {
          for (const o of decorFixe.splice(0)) api.scene.remove(o);
          api.scene.background.set('#1B2547'); sol?.material.color.set(lieu === 'espace' ? SOLS.espace : '#3E7257');
          etoiler();
        }
        await poser(FINS[fin][2], 0, 0.05, 1.8, 0.75);
        if (fin === 'gouter') await poser('pain', 0.75, 0.05, 1.9, 0.5);
        h.mode(fin === 'dodo' ? 'dort' : 'danse'); a.mode(fin === 'dodo' ? 'dort' : 'danse');
        const fete = fin === 'fete' ? m.jouer('boucles/batterie-3.ogg', { boucle: true, gain: 0.25 }) : null;
        if (fin !== 'dodo') { h.tourner(1); a.tourner(1); }
        await lire(`fin-${fin}`, 1.6);
        fond.arreter(1); fete?.arreter(1);
        return () => { h.retirer(); a.retirer(); };
      }, `Ton histoire avec ${heros.nom} et ${ami.nom} est prête : bravo, l’artiste !`, 'Une histoire a un héros, un souci, une idée et une fin. Raconte la tienne à quelqu’un !');
    };

    const studio={mode:null,rimes:0,repetitions:0,phase:'choix'};window.__fabriqueStudio=studio;
    const partie = async () => {
      hud.consigne('Aucun micro : personne ne t’enregistre');
      hud.question('Que veux-tu créer aujourd’hui ?');
      m.panneau(boutons({ chanson: 'Ma chanson', comptine: 'Ma comptine', histoire: 'Mon histoire animée' }, ['#7754BC', '#D2600F', '#2E8B57'], { chanson: 'trouve les rimes', comptine: 'choisis tes personnages', histoire: 'invente et regarde' }));
      const quoi = await m.clic(null, () => souhait(['chanson', 'comptine', 'histoire']))
      studio.mode=quoi;
      if (quoi === 'comptine') return comptine();
      if (quoi === 'histoire') return histoire();
      return chanson();
    };

    const chanson = async () => {
      hud.consigne('1. Le thème');
      hud.question('De quoi parle ta chanson ?');
      m.panneau(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:1">${Object.entries(THEMES).map(([k, t]) => `<button class="mb grand" style="--c:${t.c}" data-k="${k}">${t.nom}</button>`).join('')}</div>`);
      const theme=THEMES[await m.clic(null,()=>souhait(Object.keys(THEMES)))];studio.phase='rimes';
      const paroles = [];
      let justes = 0;
      for (const [i, [un, deux, rime, ...autres]] of theme.vers.entries()) {
        hud.consigne(`2. Les rimes : ${i + 1} / 4`);
        hud.temps(i / 4);
        hud.question('Quel mot rime avec le premier vers ?');
        const mots = api.melanger([rime, ...autres]);
        m.panneau(`<div class="carte" style="flex:1;display:flex;flex-direction:column;justify-content:center;font-size:23px"><div>${un}</div><div>${deux} <b style="color:#E8731A">……</b></div></div><div class="rang">${mots.map((x) => `<button class="mb" data-k="${x}">${x}</button>`).join('')}</div>`);
        let premier = true;
        for (;;) {
          const k = await m.clic(null, rime);
          if (k === rime) break;
          premier = false;
          m.bouton(k).disabled = true;
          m.verdict(false, `« ${k} » ne finit pas par le même son. Lis les deux vers à voix haute.`);
        }
        if (premier) hud.score(++justes);studio.rimes=justes;
        m.bouton(rime).classList.add('juste');
        m.verdict(true, `${un.replace(/,$/, '')}… ${rime} : ça rime !`);
        paroles.push(un, `${deux} ${rime}.`);
        await api.attendre(1.6);
      }
      studio.phase='arrangement';hud.consigne('3. Le rythme');
      hud.question('Quel rythme pour ta chanson ? Écoute, puis valide.');
      const rythme = await essayer(RYTHMES, ['#C0392B', '#D2600F', '#A97400']);
      hud.consigne('4. La mélodie');
      hud.question('Quel instrument joue l’air ? Écoute, puis valide.');
      const air = await essayer(MELODIES, ['#7754BC', '#2864B7', '#2E8B57']);

      studio.phase='cartes';const danseurs = [await cartes.choisir('Qui danse sur ta chanson ?'), await cartes.choisir('Et qui danse avec ?')];

      hud.consigne('Ta chanson');
      hud.question('Chante tes paroles avec la musique !');
      m.zone.style.setProperty('--haut', '30vh');
      api.cadrer({ debout: [[0, 1.4, 6.4], [0, 0.4, 0]], couche: [[1.9, 1.7, 6.2], [1.9, 1.25, 0]] });
      api.renard.groupe.position.set(0, 0.04, -0.9);
      for (const [i, d] of danseurs.entries()) (await cartes.personnage(d, { x: i ? 0.95 : -0.95, z: 0.5, taille: 1.2 })).mode('danse');
      for(;;){studio.phase='spectacle';studio.repetitions++;
      m.panneau('<div class="carte" id="vers" style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:8px;font-size:21px"></div>');
      api.jouer('Bubble_Dance');
      const t0 = m.heure() + 0.1;
      const pistes = [[rythme, 0.8], ['basse-1', 0.8], ['accords-guitare', 0.6], [air, 0.7]].map(([b, gain]) => m.jouer(`boucles/${b}.ogg`, { boucle: true, gain, quand: t0 }));
      for (let v = 0; v < 8; v++) {
        const d = v - (v % 2);
        m.zone.querySelector('#vers').innerHTML = [0, 1].map((k) => `<div style="${d + k === v ? 'color:#E8731A;font-size:26px' : 'opacity:.6'}">${paroles[d + k]}</div>`).join('');
        hud.temps((v + 1) / 8);
        await api.attendre(PAS);
      }
      pistes.forEach((p) => p.arreter(0.8));
      studio.phase='fin';m.panneau('<div class="rang"><button class="mb grand" style="--c:#7754BC" data-k="revoir">Rejouer</button><button class="mb grand" style="--c:#2E8B57" data-k="fini">J’ai fini</button></div>');
      if(await m.clic(null,'fini')==='fini')break;
      }
      m.finir(justes === 4 ? 3 : justes >= 2 ? 2 : 1, `Ta chanson « ${theme.nom} » est prête : ${justes} rimes trouvées du premier coup !`, 'Une rime, c’est le même son à la fin de deux vers.');
    };
    /** Écouter autant qu'on veut, puis valider. */
    const essayer = async (choix, couleurs, entendre = (k) => m.jouer(`boucles/${k}.ogg`, { boucle: true })) => {
      m.panneau(`${boutons(choix, couleurs)}<div class="rang" style="flex:none;height:64px"><button class="mb" style="--c:#23324A" data-k="ok" disabled>Je garde celui-là</button></div>`);
      let son = null, garde = null;
      for (;;) {
        const k = await m.clic(null, () => (garde ? 'ok' : souhait(Object.keys(choix))));
        son?.arreter();
        if (k === 'ok') return garde;
        if (garde) m.bouton(garde).classList.remove('choisi');
        garde = k;
        m.bouton(k).classList.add('choisi');
        m.bouton('ok').disabled = false;
        son = entendre(k);
      }
    };
    return m.lancer(partie, cartes.maj);
  },
};
