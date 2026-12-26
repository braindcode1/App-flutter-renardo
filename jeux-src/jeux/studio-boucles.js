// Jeu — Le studio des boucles (musique, « Créer un morceau sur ordinateur »). Douze boucles de quatre mesures, toutes
// au même tempo : elles se superposent. Cinq missions, puis création libre.
import { decorBoucles } from '../decor-musique-studio.js';
import { creerMusique } from '../musique.js';

const PISTES = [
  { nom: 'Batterie', c: '#C0392B', b: { 'batterie-1': 'Simple', 'batterie-2': 'Danse', 'batterie-3': 'Soleil' } },
  { nom: 'Basse', c: '#2864B7', b: { 'basse-1': 'Régulière', 'basse-2': 'Sautée', 'basse-3': 'Longue' } },
  { nom: 'Accords', c: '#2E8B57', b: { 'accords-guitare': 'Guitare', 'accords-piano': 'Piano', 'accords-harpe': 'Harpe' } },
  { nom: 'Mélodie', c: '#7754BC', b: { 'melodie-xylophone': 'Xylophone', 'melodie-flute': 'Flûte', 'melodie-accordeon': 'Accordéon' } },
];
const VOLUME = [0.8, 0.85, 0.6, 0.7];

export default {
  id: 'studio-boucles',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['objet', 'robot', 1.1], sol: '#23324A' });
    decorBoucles(api);
    const boucles = PISTES.flatMap((p) => Object.keys(p.b));
    await m.charger(boucles.map((b) => `boucles/${b}.ogg`));
    const actif=[null,null,null,null],sons={};
    const voyants=PISTES.map((p,i)=>{const a=new api.THREE.Mesh(new api.THREE.SphereGeometry(.11,12,8),new api.THREE.MeshBasicMaterial({color:'#3e4b59'}));a.position.set(-.75+i*.5,2.13,-2.61);api.scene.add(a);return a;});
    window.__bouclesStudio=()=>({actif:[...actif],changements,libre});
    let changements = 0;

    const dessiner = (fini = false) => {
      m.panneau(`${PISTES.map((p, i) => `<div class="rang"><div style="width:64px;display:grid;place-items:center;font-size:15px;color:#fff;background:${p.c};border-radius:16px">${p.nom}</div>${Object.entries(p.b).map(([k, n]) => `<button class="mb${actif[i] === k ? ' choisi' : ''}" style="font-size:14px;padding:2px;--c:${actif[i] === k ? p.c : '#6b7688'}" data-k="${k}" aria-pressed="${actif[i]===k}">${n}</button>`).join('')}</div>`).join('')}${fini ? '<div class="rang" style="flex:none;height:56px"><button class="mb" style="--c:#E8731A" data-k="fini">J’ai fini mon morceau</button></div>' : ''}`);
    };
    let libre = false;
    const changer = (k) => {
      const i = PISTES.findIndex((p) => k in p.b);
      if (i < 0) return;
      const avant = actif[i];
      if (avant) sons[avant].regler(0);
      actif[i] = avant === k ? null : k;
      if (actif[i]) sons[k].regler(VOLUME[i]);
      changements++;voyants[i].material.color.set(actif[i]?PISTES[i].c:'#3e4b59');
      dessiner(libre);
    };
    const n = () => actif.filter(Boolean).length;

    const partie = async () => {
      hud.consigne('Le studio des boucles');
      hud.question('Une boucle, c’est un petit morceau de musique qui recommence. Empile-les !');
      await m.bouton1('Ouvrir le studio');
      // toutes les boucles partent ensemble, sans volume : elles restent toujours en mesure
      const t0 = m.heure() + 0.1;
      for (const b of boucles) sons[b] = m.jouer(`boucles/${b}.ogg`, { boucle: true, gain: 0, quand: t0 });
      dessiner();
      m.toucher(changer);
      const missions = [
        ['Mets une batterie : elle donne la pulsation.', () => actif[0], () => 'batterie-1'],
        ['Ajoute une basse : ce sont les notes graves.', () => actif[1], () => 'basse-2'],
        ['Ajoute des accords : plusieurs notes ensemble.', () => actif[2], () => 'accords-piano'],
        ['Ajoute une mélodie : c’est l’air qu’on retient.', () => actif[3], () => 'melodie-flute'],
        ['Touche la batterie allumée pour l’enlever. Écoute ce qui change !', () => !actif[0], () => actif[0]],
      ];
      for (const [i, [texte, ok, aide]] of missions.entries()) {
        hud.consigne(`Mission ${i + 1} / ${missions.length}`);
        hud.question(texte);
        m.aider(aide);
        while (!ok()) await api.attendre(0.15);
        m.aider(null);
        hud.score(i + 1);
        hud.temps((i + 1) / missions.length);
        hud.bandeau('Bravo !');
        api.jouer(i % 2 ? 'Hop_with_Arms_Raised' : 'Clapping_Run', { boucle: false, puis: 'Bubble_Dance' });
        await api.attendre(3);
      }
      hud.consigne('Création libre');
      hud.question('À toi ! Change les boucles et compose ton morceau.');
      libre = true;
      changements = 0;
      dessiner(true);
      const fin = m.clic(['fini']);
      m.aider(()=>changements===0?'batterie-3':changements===1?'basse-1':'fini');
      await fin;
      Object.values(sons).forEach(s=>s.arreter(1));voyants.forEach(v=>v.material.color.set('#3e4b59'));
      m.finir(changements >= 2 && n() >= 2 ? 3 : 2, `Ton morceau a ${n()} piste${n() > 1 ? 's' : ''}. Tu es compositeur ou compositrice !`, 'Beaucoup de morceaux sont faits de boucles posées les unes sur les autres.');
    };
    return m.lancer(partie);
  },
};
