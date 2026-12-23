// Jeu — La fabrique à chansons (musique). L'enfant choisit un thème, trouve les rimes, choisit les instruments, puis
// écoute sa chanson et chante ses paroles. Les couplets sont écrits pour le jeu.
import { creerMusique } from '../musique.js';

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
const PAS = 2.4; // une mesure à 100 à la noire
const RYTHMES = { 'batterie-1': 'Tranquille', 'batterie-2': 'Pour danser', 'batterie-3': 'Soleil' };
const MELODIES = { 'melodie-xylophone': 'Xylophone', 'melodie-flute': 'Flûte', 'melodie-accordeon': 'Accordéon' };

export default {
  id: 'fabrique-chanson',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['objet', 'plume', 1], sol: '#E8731A' });
    await m.charger([...Object.keys(RYTHMES), ...Object.keys(MELODIES), 'basse-1', 'accords-guitare'].map((b) => `boucles/${b}.ogg`));
    const boutons = (o, couleurs, sous = {}) => `<div class="rang" style="flex-direction:column">${Object.entries(o).map(([k, n], i) => `<button class="mb grand" style="--c:${couleurs[i]}" data-k="${k}">${n}${sous[k] ? `<small>${sous[k]}</small>` : ''}</button>`).join('')}</div>`;

    const partie = async () => {
      hud.consigne('1. Le thème');
      hud.question('De quoi parle ta chanson ?');
      m.panneau(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:1">${Object.entries(THEMES).map(([k, t]) => `<button class="mb grand" style="--c:${t.c}" data-k="${k}">${t.nom}</button>`).join('')}</div>`);
      const theme = THEMES[await m.clic(null, 'foret')];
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
        if (premier) hud.score(++justes);
        m.bouton(rime).classList.add('juste');
        m.verdict(true, `${un.replace(/,$/, '')}… ${rime} : ça rime !`);
        paroles.push(un, `${deux} ${rime}.`);
        await api.attendre(1.6);
      }
      hud.consigne('3. Le rythme');
      hud.question('Quel rythme pour ta chanson ? Écoute, puis valide.');
      const rythme = await essayer(RYTHMES, ['#C0392B', '#D2600F', '#A97400']);
      hud.consigne('4. La mélodie');
      hud.question('Quel instrument joue l’air ? Écoute, puis valide.');
      const air = await essayer(MELODIES, ['#7754BC', '#2864B7', '#2E8B57']);

      hud.consigne('Ta chanson');
      hud.question('Chante tes paroles avec la musique !');
      m.panneau('<div class="carte" id="vers" style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:8px;font-size:21px"></div>');
      api.jouer('Bubble_Dance');
      m.copain?.jouer('Danse');
      const t0 = m.heure() + 0.1;
      const pistes = [[rythme, 0.8], ['basse-1', 0.8], ['accords-guitare', 0.6], [air, 0.7]].map(([b, gain]) => m.jouer(`boucles/${b}.ogg`, { boucle: true, gain, quand: t0 }));
      for (let v = 0; v < 8; v++) {
        const d = v - (v % 2);
        m.zone.querySelector('#vers').innerHTML = [0, 1].map((k) => `<div style="${d + k === v ? 'color:#E8731A;font-size:26px' : 'opacity:.6'}">${paroles[d + k]}</div>`).join('');
        hud.temps((v + 1) / 8);
        await api.attendre(PAS);
      }
      pistes.forEach((p) => p.arreter(0.8));
      m.finir(justes === 4 ? 3 : justes >= 2 ? 2 : 1, `Ta chanson « ${theme.nom} » est prête : ${justes} rimes trouvées du premier coup !`, 'Une rime, c’est le même son à la fin de deux vers.');
    };
    /** Écouter autant qu'on veut, puis valider. */
    const essayer = async (choix, couleurs) => {
      m.panneau(`${boutons(choix, couleurs)}<div class="rang" style="flex:none;height:64px"><button class="mb" style="--c:#23324A" data-k="ok" disabled>Je garde celui-là</button></div>`);
      let son = null, garde = null;
      for (;;) {
        const k = await m.clic(null, garde ? 'ok' : Object.keys(choix)[0]);
        son?.arreter();
        if (k === 'ok') return garde;
        if (garde) m.bouton(garde).classList.remove('choisi');
        garde = k;
        m.bouton(k).classList.add('choisi');
        m.bouton('ok').disabled = false;
        son = m.jouer(`boucles/${k}.ogg`, { boucle: true });
      }
    };
    return m.lancer(partie);
  },
};
