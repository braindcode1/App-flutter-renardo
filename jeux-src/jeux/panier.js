// Jeu — Le goûter qui tombe du ciel : attrape ce qui se mange, laisse tomber le reste.
// Idée sur l'IA : une machine apprend à trier en voyant beaucoup d'exemples de ce qu'il faut garder et laisser.
import { matiere, solPrairie, eclairage, anneau, pastille, galets } from './decor-studio-store.js';

const BON = { pomme: 'Une pomme', bonbon: 'Un bonbon', crepe: 'Une crêpe' };
const PAS_BON = { bille: 'Une bille', crayon: 'Un crayon', domino: 'Un domino' };
const DUREE = 50;
const COLONNES = [-1.45, 0, 1.45];
const Z = 0.6; // les objets tombent juste devant Renardeau, dans la boîte
const HAUT = 6.6; // hauteur de départ (cachée par le haut de l'écran)
const BORD = 0.8; // hauteur du bord de la boîte : c'est là qu'un objet est attrapé

/** Programme de la partie : un objet après l'autre, de plus en plus rapprochés, jamais deux endroits à la fois. */
export function programme(hasard = Math.random) {
  const liste = [];
  for (let t = 3.8; t <= DUREE - 1; t += 2.6 - 1.3 * Math.min(1, t / 38)) {
    liste.push({ arrivee: t, chute: 2.4 - 0.9 * Math.min(1, t / 40) }); // chute : 2,4 s au début, 1,5 s au plus court
  }
  // 6 choses à manger pour 4 qui ne se mangent pas, mélangées ; la première se mange, jamais trois « non » de suite
  const nBon = Math.round(liste.length * 0.6);
  // Construction équilibrée sans boucle de rejet : même avec un générateur
  // déterministe, 60 % de fruits environ, premier bon, jamais 3 intrus de suite.
  const sortes=[true];let resteBon=nBon-1,resteNon=liste.length-nBon,serieNon=0;
  while(resteBon+resteNon){
    let bon;
    if(resteNon===0||serieNon===2)bon=true;
    else if(resteBon===0||resteNon>2*resteBon)bon=false;
    else bon=hasard()<resteBon/(resteBon+resteNon);
    sortes.push(bon);
    if(bon){resteBon--;serieNon=0;}else{resteNon--;serieNon++;}
  }
  let avant = null;
  liste.forEach((o, i) => {
    o.bon = sortes[i];
    const noms = Object.keys(o.bon ? BON : PAS_BON);
    o.nom = noms[Math.floor(hasard() * noms.length)];
    // objets rapprochés : la colonne voisine au plus, pour n'avoir qu'un pas à faire
    const proche = avant && o.arrivee - avant.arrivee < 1.8;
    const choix = [0, 1, 2].filter((c) => !proche || Math.abs(c - avant.colonne) <= 1);
    o.colonne = i === 0 ? 1 : choix[Math.floor(hasard() * choix.length)];
    avant = o;
  });
  return liste;
}

export default {
  id: 'panier',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    await api.chargerObjets([...Object.keys(BON), ...Object.keys(PAS_BON)], 0.78);
    await api.chargerObjets(['boite-ouverte'], 0.8);
    api.foret(false);
    solPrairie(api,'#83A46D');eclairage(api,{ciel:'#E2EDF0',sol:'#A9C08C',soleil:'#FFF3DC',amb:1.04,key:1.58});
    // Aire de goûter en plein air : trois pistes en toile espacées, bord en bois.
    const tableSol=new THREE.Mesh(new THREE.BoxGeometry(4.85,.055,2.10),matiere(THREE,'#AF8250','bois',[6,3]));tableSol.position.set(0,.01,Z);tableSol.receiveShadow=true;scene.add(tableSol);
    galets(api,[[-2.8,-1,.27],[2.8,-1.3,.32],[-3.1,2.4,.33],[3.3,1.8,.26]]);

    api.cadrer({ debout: [[0, 4.3, 8.1], [0, 2.5, 0]], couche: [[0, 3.6, 9], [0, 2.4, 0]] });
    api.jouer('Idle_11');
    const boite = api.copie('boite-ouverte');
    scene.add(boite);
    // trois ronds clairs au sol : les trois colonnes où tombent les objets
    const pistes=COLONNES.map((x,i)=>{
      const g=new THREE.Group(),t=new THREE.Mesh(new THREE.BoxGeometry(1.34,.04,1.58),matiere(THREE,['#DCC6A3','#E4D9BD','#C9D8B7'][i],'tissu',[3,4],.94));
      t.position.y=.045;t.receiveShadow=true;g.add(t);
      const rond=new THREE.Mesh(new THREE.RingGeometry(.49,.57,32),new THREE.MeshBasicMaterial({color:'#FFF8EC',transparent:true,opacity:.8,depthWrite:false}));
      rond.rotation.x=-Math.PI/2;rond.position.y=.072;g.add(rond);
      const num=pastille(api,String(i+1),.32,.22,'#425348','#FFF8EC');num.rotation.x=-Math.PI/2;num.position.set(0,.078,.64);g.add(num);
      g.position.set(x,0,Z);scene.add(g);api.touchable(g,()=>{colonne=i;});return rond;
    });
    const geoOmbre = new THREE.CircleGeometry(0.5, 28);

    const suite = programme();
    const total = suite.filter((o) => o.bon).length;
    const SEUIL3 = Math.ceil(total * 0.8), SEUIL2 = Math.ceil(total * 0.4);
    let temps = 0, prochain = 0, score = 0, vies = 3, colonne = 1, saut = 0, marche = false;
    const tombent = [];
    hud.vies(3);
    hud.consigne('Attrape ce qui se mange !');
    api.dire("Une machine apprend à trier en voyant beaucoup d'exemples : ce qu'on garde, et ce qu'on laisse. À toi ! Attrape ce qui se mange, laisse tomber le reste.");
    const gauche = () => { colonne = Math.max(0, colonne - 1); };
    const droite = () => { colonne = Math.min(2, colonne + 1); };
    api.boutons([{ html: '◀', action: gauche, touche: 'ArrowLeft' }, { html: '▶', action: droite, touche: 'ArrowRight' }]);
    api.glisser((sens) => (sens === 'gauche' ? gauche() : sens === 'droite' ? droite() : null));
    // pour le test automatique seulement (?vite) : ce qui tombe et où est Renardeau
    if (new URLSearchParams(location.search).has('vite')) window.__panier = { tombent, total, colonne: () => colonne };

    const etoiles = () => (score >= SEUIL3 ? 3 : score >= SEUIL2 ? 2 : 1);
    const phraseFin = () => `Tu as attrapé ${score} chose${score > 1 ? 's' : ''} à manger sur ${total}. Avec beaucoup d'exemples comme ça, une machine apprend à trier.`;
    const enlever = (i) => { const ch = tombent[i]; scene.remove(ch.o); scene.remove(ch.ombre); tombent.splice(i, 1); };

    return (dt) => {
      temps += dt;
      hud.temps(1 - temps / DUREE);
      // Renardeau glisse vers sa colonne, penché du côté où il va ; la boîte le suit
      const cible = COLONNES[colonne];
      pistes.forEach((r,i)=>r.material.color.set(i===colonne?'#F2B33D':'#FFF8EC'));
      const g = renard.groupe;
      g.position.x += (cible - g.position.x) * Math.min(1, dt * 11);
      const ecart = cible - g.position.x;
      g.rotation.z = -ecart * 0.2;
      if (Math.abs(ecart) > 0.12 !== marche) { marche = !marche; api.jouer(marche ? 'Walking' : 'Idle_11'); }
      saut = Math.max(0, saut - dt * 3.2);
      boite.position.set(g.position.x, 0.25 + Math.sin(saut * Math.PI) * 0.2, Z);
      boite.rotation.z = g.rotation.z;

      // un nouvel objet part du ciel, avec son ombre au sol
      while (prochain < suite.length && temps >= suite[prochain].arrivee - suite[prochain].chute) {
        const p = suite[prochain++];
        const o = api.copie(p.nom);
        o.position.set(COLONNES[p.colonne], HAUT, Z);
        scene.add(o);
        const ombre = new THREE.Mesh(geoOmbre, new THREE.MeshBasicMaterial({ color: '#23324A', transparent: true, opacity: 0.1, depthWrite: false }));
        ombre.rotation.x = -Math.PI / 2;
        ombre.position.set(COLONNES[p.colonne], 0.03, Z);
        scene.add(ombre);
        tombent.push({ ...p, o, ombre, vitesse: (HAUT - BORD) / p.chute, passe: false });
      }
      for (let i = tombent.length - 1; i >= 0; i--) {
        const ch = tombent[i];
        ch.o.position.y -= ch.vitesse * dt;
        ch.o.rotation.y += dt * 1.6;
        const k = Math.min(1, Math.max(0, (HAUT - ch.o.position.y) / (HAUT - BORD)));
        ch.ombre.scale.setScalar(0.25 + 0.75 * k); // l'ombre grandit : l'objet arrive
        ch.ombre.material.opacity = 0.1 + 0.3 * k;
        if (!ch.passe && ch.o.position.y <= BORD) {
          ch.passe = true;
          if (Math.abs(g.position.x - ch.o.position.x) < 0.6) {
            const ici = new THREE.Vector3(ch.o.position.x, BORD, Z + 0.3);
            enlever(i);
            saut = 1;
            if (ch.bon) {
              hud.score(++score);
              if(score%3===0){hud.bandeau('Bien trié !', '#2E8B57',800);api.jouer('Agree_Gesture',{boucle:false,puis:'Idle_11'});marche=false;}
              api.etinceler(ici);
            } else {
              hud.vies(--vies);
              api.etinceler(ici, '#C0392B');
              hud.bandeau(`${PAS_BON[ch.nom]}, ça ne se mange pas !`, '#C0392B', 1700);
              api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
              marche = false;
              if (vies <= 0) {
                g.rotation.z = 0;
                api.jouer('Motivational_Cheer');
                return api.terminer(etoiles(), phraseFin());
              }
            }
            continue;
          }
        }
        // pas attrapé : l'objet se pose dans l'herbe et disparaît doucement
        if (ch.o.position.y <= 0) {
          ch.o.position.y = 0;
          ch.vitesse = 0;
          ch.o.scale.multiplyScalar(Math.max(0, 1 - dt * 5));
          ch.ombre.material.opacity *= Math.max(0, 1 - dt * 5);
          if (ch.o.scale.x < 0.08) enlever(i);
        }
      }
      if (temps >= DUREE && prochain >= suite.length && tombent.length === 0) {
        g.rotation.z = 0;
        boite.position.y = 0.25;
        boite.rotation.z = 0;
        api.jouer('Victory_Cheer');
        api.terminer(etoiles(), phraseFin());
      }
    };
  },
};
