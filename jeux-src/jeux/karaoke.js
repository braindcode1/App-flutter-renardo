// Jeu — Le karaoké de la forêt (musique). Dix-huit airs traditionnels, du domaine public ou originaux. Les syllabes
// s'allument au bon moment ; l'enfant chante et touche le gros bouton à chaque syllabe. Aucun micro.
import { decorKaraoke } from '../decor-musique-studio.js';
import { creerMusique } from '../musique.js';
import { creerCartes, imageCarte } from '../cartes.js';

// L'ordre du choix, et la carte à collectionner qui danse sur chaque chanson
const CHANSONS = {
  'une-souris-verte': 'carte-4', 'au-clair-de-la-lune': 'carte-318', 'frere-jacques': 'carte-183', 'savez-vous-planter-les-choux': 'vege-34',
  'ainsi-font-font-font': 'carte-26', 'il-etait-un-petit-navire': 'carte-345', 'meunier-tu-dors': 'vege-312', 'un-deux-trois-nous-irons-au-bois': 'vege-7',
  'dansons-la-capucine': 'vege-317', 'alouette': 'carte-244', 'sur-le-pont-d-avignon': 'vege-113', 'nous-n-irons-plus-au-bois': 'vege-57',
  'a-la-claire-fontaine': 'carte-271', 'il-pleut-bergere': 'vege-83', 'le-bon-roi-dagobert': 'vege-52', 'ah-vous-dirai-je-maman': 'carte-319',
  'ode-a-la-joie': 'carte-92', 'la-chanson-de-la-foret': 'carte-377',
};
const PAR_PAGE = 6;

export default {
  id: 'karaoke',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { sol: '#7754BC' });
    decorKaraoke(api);
    const cartes = await creerCartes(api, m);
    const { karaoke } = await fetch('/musique/sons.json').then((r) => r.json());
    let chanson = null, son = null, depart = 0, ligne = -1, touches = 0, danseur = null;
    const position = () => Math.max(0,(m.heure()-depart)*m.vitesse);
    window.__karaokeStudio=()=>({choix:chanson?.id,total:chanson?.syllabes.length||0,touches,temps:son?position():0,lecture:!!son});
    const lignes = () => chanson.syllabes.reduce((t, s, i) => { (t[s.ligne] ||= []).push({ ...s, i }); return t; }, []);
    let texte = [];

    const ecrire = (n) => {
      const mots = (l) => (l || []).map((s) => `<span data-i="${s.i}">${s.texte}</span>${s.lie ? '' : ' '}`).join('');
      m.zone.querySelector('#vers').innerHTML = `<div style="font-size:30px;line-height:1.15">${mots(texte[n])}</div><div style="font-size:19px;opacity:.55;margin-top:6px">${(texte[n + 1] || []).map((s) => s.texte + (s.lie ? '' : ' ')).join('')}</div>`;
    };
    const maj = (dt) => {
      cartes.maj(dt);
      if (!son) return;
      const t = position(), s = chanson.syllabes;
      // on montre la ligne un peu avant qu'elle commence
      let n = 0;
      for (let i = 0; i < texte.length; i++) if (t > texte[i][0].debut - 0.7) n = i;
      if (n !== ligne) { ligne = n; ecrire(n); }
      for (const el of m.zone.querySelectorAll('#vers [data-i]')) {
        const x = s[el.dataset.i], ici = t >= x.debut && t < x.debut + x.duree;
        el.style.color = s[el.dataset.i].touchee ? '#2E8B57' : ici ? '#E8731A' : t >= x.debut ? '#7754BC' : '#23324A';
        el.style.textDecoration = ici ? 'underline' : 'none';
      }
      hud.temps(Math.min(1, t / chanson.duree));
      const p=m.zone.querySelector('#suivi');if(p)p.textContent=`${touches} / ${chanson.syllabes.length} syllabes`;
    };
    /** La syllabe visée par un appui : la plus proche, avec une marge pour le retard du doigt et du haut-parleur. */
    const visee = () => {
      const t = position() - 0.1;
      let mieux=null,d=Infinity;
      for(const s of chanson.syllabes){const e=Math.abs(t-s.debut),marge=Math.max(.24,Math.min(.46,s.duree*.65));if(!s.touchee&&e<marge&&e<d){d=e;mieux=s;}}
      return mieux;
    };

    const partie = async () => {
      hud.consigne('Aucun micro : personne ne t’enregistre');
      hud.question('Quelle chanson veux-tu chanter ?');
      const teintes = ['#C0392B', '#2864B7', '#2E8B57', '#7754BC', '#A97400', '#0E7490'];
      const ids = [...Object.keys(CHANSONS), ...karaoke.map((k) => k.id).filter((id) => !CHANSONS[id])].filter((id) => karaoke.some((k) => k.id === id));
      const pages = Math.ceil(ids.length / PAR_PAGE);
      let choix = null;
      for (let page = 0; !choix; page = (page + 1) % pages) {
        m.panneau(`<div style="display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:8px;flex:1;min-height:0">${ids.slice(page * PAR_PAGE, (page + 1) * PAR_PAGE).map((id, i) => `<button class="mb" style="font-size:17px;--c:${teintes[i]};display:flex;align-items:center;gap:8px;text-align:left;padding:6px 8px 10px" data-k="${id}">${CHANSONS[id] ? `<img src="${imageCarte(CHANSONS[id])}" alt="" style="height:min(100%,62px);aspect-ratio:1;border-radius:12px;pointer-events:none">` : ''}<span style="flex:1;min-width:0">${karaoke.find((k) => k.id === id).titre.replace(/ \(.*/, '')}</span></button>`).join('')}</div><button class="mb" style="--c:#23324A;flex:none;height:52px" data-k="suite">D’autres chansons (${page + 1} / ${pages})</button>`);
        const k = await m.clic(null, () => window.__chanson && ids.indexOf(window.__chanson) >= (page + 1) * PAR_PAGE ? 'suite' : window.__chanson || ids[0]); // __chanson : choix du test
        if (k !== 'suite') choix = k;
      }
      chanson = {...karaoke.find(k=>k.id===choix),syllabes:karaoke.find(k=>k.id===choix).syllabes.map(s=>({...s,touchee:false}))};
      hud.question(`${chanson.titre.replace(/ \(.*/, '')} : avec la mélodie pour t’aider ?`);
      m.panneau('<div class="rang" style="margin-top:auto;flex:none;height:120px"><button class="mb" style="--c:#2E8B57" data-k="fichier">Avec la mélodie<small>pour apprendre</small></button><button class="mb" style="--c:#C0392B" data-k="sans_melodie">Sans la mélodie<small>comme un artiste</small></button></div>');
      const fichier = chanson[await m.clic(null, 'fichier')];
      if (CHANSONS[choix]) {
        api.renard.groupe.position.set(-0.8, 0.04, 0);
        const [sorte, num] = CHANSONS[choix].split('-');
        danseur = await cartes.personnage(cartes.COLLECTIONS[sorte === 'vege' ? 'vege' : 'animaux'].find((c) => c.id === `${sorte}-${num}`), { x: 0.85, z: 0.3, taille: 1.35 });
      }
      hud.question('Prépare ta voix…');
      m.panneau('');
      await m.charger([fichier, 'effets/compte-a-rebours']);
      m.jouer('effets/compte-a-rebours');
      for (const n of [4, 3, 2, 1]) {
        m.panneau(`<div class="carte" style="margin-top:auto;height:138px;display:grid;place-items:center;font-size:84px;color:#E8731A">${n}</div>`);
        await api.attendre(0.6);
      }
      texte = lignes().filter(Boolean);
      m.panneau('<div class="carte" id="vers" style="flex:none;height:138px;display:flex;flex-direction:column;justify-content:center"></div><div class="rang"><button class="mb grand" style="--c:#E8731A" data-k="tap">Touche<small id="suivi">à chaque syllabe</small></button></div>');
      hud.question('Chante, et touche le bouton à chaque syllabe !');
      api.jouer('Bubble_Dance');
      danseur?.mode('danse');
      son = m.jouer(fichier, { taux: m.vitesse });
      depart = m.heure();
      ligne = -1;
      m.toucher(() => {
        const s = visee();
        if (!s) return;
        s.touchee = true;
        touches++;
        hud.score(touches);
        api.etinceler(new api.THREE.Vector3((Math.random() - 0.5) * 2, 1.9, 0.6));
      });
      m.aider(() => (visee() ? 'tap' : null));
      while (position() < chanson.duree - 0.2 && !api.etat.fini) await api.attendre(0.1);
      son?.arreter(.08);son = null;
      danseur?.mode('saute');
      const total = chanson.syllabes.length;
      m.finir(touches >= total * 0.6 ? 3 : touches >= total * 0.3 ? 2 : 1, `Tu as suivi ${touches} syllabes sur ${total} de « ${chanson.titre.replace(/ \(.*/, '')} ».`, 'Chanter, c’est suivre ensemble les mots, l’air et le rythme.');
    };
    return m.lancer(partie, maj);
  },
};
