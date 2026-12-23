// Jeu — Le karaoké de la forêt (musique). Sept airs traditionnels, du domaine public ou originaux. Les syllabes
// s'allument au bon moment ; l'enfant chante et touche le gros bouton à chaque syllabe. Aucun micro.
import { creerMusique } from '../musique.js';

export default {
  id: 'karaoke',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['objet', 'nuage', 0.8], sol: '#7754BC' });
    const { karaoke } = await fetch('/musique/sons.json').then((r) => r.json());
    let chanson = null, son = null, depart = 0, ligne = -1, touches = 0;
    const position = () => (m.heure() - depart) * m.vitesse;
    const lignes = () => chanson.syllabes.reduce((t, s, i) => { (t[s.ligne] ||= []).push({ ...s, i }); return t; }, []);
    let texte = [];

    const ecrire = (n) => {
      const mots = (l) => (l || []).map((s) => `<span data-i="${s.i}">${s.texte}</span>${s.lie ? '' : ' '}`).join('');
      m.zone.querySelector('#vers').innerHTML = `<div style="font-size:30px;line-height:1.15">${mots(texte[n])}</div><div style="font-size:19px;opacity:.55;margin-top:6px">${(texte[n + 1] || []).map((s) => s.texte + (s.lie ? '' : ' ')).join('')}</div>`;
    };
    const maj = () => {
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
    };
    /** La syllabe visée par un appui : la plus proche, avec une marge pour le retard du doigt et du haut-parleur. */
    const visee = () => {
      const t = position() - 0.1;
      let mieux = null, d = 0.32;
      for (const s of chanson.syllabes) { const e = Math.abs(t - s.debut); if (!s.touchee && e < d) { d = e; mieux = s; } }
      return mieux;
    };

    const partie = async () => {
      hud.consigne('Aucun micro : personne ne t’enregistre');
      hud.question('Quelle chanson veux-tu chanter ?');
      const teintes = ['#C0392B', '#2864B7', '#2E8B57', '#7754BC', '#A97400', '#0E7490', '#D2600F'];
      m.panneau(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:1;min-height:0">${karaoke.map((k, i) => `<button class="mb" style="font-size:18px;--c:${teintes[i]}${i === 6 ? ';grid-column:1/3' : ''}" data-k="${k.id}">${k.titre.replace(/ \(.*/, '')}</button>`).join('')}</div>`);
      const choix = await m.clic(null, 'frere-jacques');
      chanson = karaoke.find((k) => k.id === choix);
      hud.question(`${chanson.titre.replace(/ \(.*/, '')} : avec la mélodie pour t’aider ?`);
      m.panneau('<div class="rang" style="margin-top:auto;flex:none;height:120px"><button class="mb" style="--c:#2E8B57" data-k="fichier">Avec la mélodie<small>pour apprendre</small></button><button class="mb" style="--c:#C0392B" data-k="sans_melodie">Sans la mélodie<small>comme un artiste</small></button></div>');
      const fichier = chanson[await m.clic(null, 'fichier')];
      hud.question('Prépare ta voix…');
      m.panneau('');
      await m.charger([fichier, 'effets/compte-a-rebours']);
      m.jouer('effets/compte-a-rebours');
      for (const n of [4, 3, 2, 1]) {
        m.panneau(`<div class="carte" style="margin-top:auto;height:138px;display:grid;place-items:center;font-size:84px;color:#E8731A">${n}</div>`);
        await api.attendre(0.6);
      }
      texte = lignes().filter(Boolean);
      m.panneau('<div class="carte" id="vers" style="flex:none;height:138px;display:flex;flex-direction:column;justify-content:center"></div><div class="rang"><button class="mb grand" style="--c:#E8731A" data-k="tap">Touche<small>à chaque syllabe</small></button></div>');
      hud.question('Chante, et touche le bouton à chaque syllabe !');
      api.jouer('Bubble_Dance');
      m.copain?.jouer('Danse');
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
      son = null;
      const total = chanson.syllabes.length;
      m.finir(touches >= total * 0.6 ? 3 : touches >= total * 0.3 ? 2 : 1, `Tu as suivi ${touches} syllabes sur ${total} de « ${chanson.titre.replace(/ \(.*/, '')} ».`, 'Chanter, c’est suivre ensemble les mots, l’air et le rythme.');
    };
    return m.lancer(partie, maj);
  },
};
