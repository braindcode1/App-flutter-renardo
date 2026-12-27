// jeux/wolf-time.js
// Jeu d'anglais — What's the time, Mr Wolf? (après la leçon 87).
// Le loup officiel (compagnon drôle, jamais effrayant) répond à « What's the time? » par une heure juste en anglais.
// L'enfant touche la bonne horloge parmi trois (dessinées en code) : Renardeau avance d'un pas vers le loup.
// À la fin : « Dinner time! », le loup saute et rit, Renardeau repart en courant (« Let's run! »).
// Pas de chrono ; une erreur est expliquée en français, puis le loup redit l'heure.
import { niveau } from '../langues.js';
import { partie, outils } from '../anglais.js';
import { POLICE } from '../textes.js';

const TOTAL = 8;
export const MOTS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const heures = (h) => (h === 1 ? '1 heure' : `${h} heures`);
const IDEE = "En anglais, on demande l'heure : What's the time? On répond : It's eight o'clock, il est huit heures.";

export function choixHoraires(h,melange,manuel=false){const wrap=n=>((n-1+12)%12)+1;const autres=manuel?[wrap(h-1),wrap(h+1)]:melange(Array.from({length:12},(_,i)=>i+1).filter(x=>x!==h)).slice(0,2);return melange([h,...autres]);}
export default {
  id: 'wolf-time',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const out = await outils(api);
    api.foret(false);
    api.cadrer({ debout: [[0, 3.2, 10.5], [0, 3.2, 0]], couche: [[0, 3.4, 9.5], [0, 2.9, 0]] });

    // ---------- chemin de pierres entre Renardeau et le loup
    const DEPART = -2.0, ARRIVEE = 0.95, Z = 1.5;
    const PAS = (ARRIVEE - DEPART) / TOTAL;
    const chemin = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.1), new THREE.MeshLambertMaterial({ color: '#f1d9a7' }));
    chemin.rotation.set(-Math.PI / 2, 0, 0);
    chemin.position.set(0, 0.01, Z);
    chemin.receiveShadow = true;
    scene.add(chemin);
    const pierres = [];
    for (let k = 0; k <= TOTAL; k++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.06, 20), new THREE.MeshLambertMaterial({ color: '#D9CDB8' }));
      p.position.set(DEPART + k * PAS, 0.03, Z + 0.25);
      p.receiveShadow = true;
      scene.add(p);
      pierres.push(p);
    }
    pierres[0].material.color.set('#F2B33D');

    // Jardin du loup : haie fleurie, clôture, arches et cadrans de kiosque.
    const decor=new THREE.Group();scene.add(decor);
    for(let i=0;i<11;i++){const x=-4+i*.8;const haie=new THREE.Mesh(new THREE.SphereGeometry(.48,10,8),out.mat(i%2?'#408858':'#37774D'));haie.scale.y=.8;haie.position.set(x,.35,-1.7);decor.add(haie);const p=out.boite(.12,.95,.15,'#DBC8AA');p.position.set(x,.47,-2);decor.add(p);}
    for(const y of [.35,.75]){const r=out.boite(8.6,.12,.12,'#E8D3A5');r.position.set(0,y,-2);decor.add(r);}
    for(const x of [-2.7,2.7]){const t=out.boite(.27,4,.27,'#78503A');t.position.set(x,2,-.55);decor.add(t);const v=out.boite(.65,.22,.65,'#D6A75F');v.position.set(x,4.1,-.55);decor.add(v);}
    const poutre=out.boite(5.8,.22,.42,'#D6A75F');poutre.position.set(0,4.5,-.4);decor.add(poutre);
    // ---------- trois horloges dessinées en code (cadran dans un canvas), sur des poteaux
    const X = [-1.9, 0, 1.9], Y = 3.8, COUL = ['#E8731A', '#2864B7', '#7754BC'];
    const horloges = X.map((x, i) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 320;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
      const plan = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.75), mat);
      const g = new THREE.Group();
      g.add(plan);
      g.position.set(x, Y, 0);
      const poteau = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.1, 12), new THREE.MeshLambertMaterial({ color: '#1F5B45' }));
      poteau.position.set(x, 1.55, -0.06);
      poteau.castShadow = true;
      scene.add(g, poteau);
      return { g, c, tex, mat, h: 0, couleur: COUL[i] };
    });

    const rond = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    /** Dessine une horloge qui montre h heures pile (grande aiguille sur 12), avec l'heure écrite dessous. */
    const dessiner = (k, h, chiffres=true) => {
      const ctx = k.c.getContext('2d');
      ctx.clearRect(0, 0, 256, 320);
      ctx.fillStyle = k.couleur;
      rond(ctx, 128, 128, 124);
      ctx.fillStyle = '#FFF8EC';
      rond(ctx, 128, 128, 106);
      ctx.fillStyle = '#23324A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 28px ${POLICE}`;
      for (let n = 1; n <= 12; n++) {
        const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.fillText(String(n), 128 + Math.cos(a) * 80, 130 + Math.sin(a) * 80);
        rond(ctx, 128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100, 3);
      }
      ctx.lineCap = 'round';
      // grande aiguille (minutes) sur le 12
      ctx.strokeStyle = '#23324A';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128, 42); ctx.stroke();
      // petite aiguille (heures)
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = '#C0392B';
      ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 52); ctx.stroke();
      ctx.fillStyle = '#F2B33D';
      rond(ctx, 128, 128, 9);
      // étiquette « 3 h »
      ctx.fillStyle = '#23324A';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(78, 260, 100, 54, 14); else ctx.rect(78, 260, 100, 54);
      ctx.fill();
      ctx.fillStyle = '#FFF8EC';
      ctx.font = `800 34px ${POLICE}`;
      ctx.fillText(chiffres?`${h} h`:'LIS L’HEURE', 128, 288, 94);
      k.h = h;
      k.tex.needsUpdate = true;
      k.mat.color.set('#ffffff');
    };
    [12, 3, 6].forEach((h, i) => dessiner(horloges[i], h));

    // ---------- Renardeau (personnage principal) et le loup (compagnon)
    renard.groupe.position.set(DEPART, 0, Z);
    renard.groupe.scale.setScalar(0.85);
    renard.groupe.rotation.set(0, 0.6, 0);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    const loup = await api.animal('loup', { taille: 1.5, position: [2.05, 0, 1.3], tourne: -0.6, toucher: true });

    // ---------- les heures de la partie (toutes différentes)
    const reveil = api.hasard(2)
      ? { h: 7, en: "I wake up at 7 o'clock.", clip: 'en-i-wake-up-at-7-oclock', dit: "I wake up at 7 o'clock : je me réveille à 7 heures" }
      : { h: 7, en: 'I wake up at 7 a.m.', clip: 'en-i-wake-up-at-7-am', dit: '7 a.m. : 7 heures du matin' };
    const speciaux = [
      { h: 8, en: "It's eight o'clock.", clip: 'en-its-eight-oclock', dit: "eight o'clock : 8 heures" },
      { h: 12, en: 'I eat lunch at noon.', clip: 'en-i-eat-lunch-at-noon', dit: 'noon : midi, 12 heures' },
      reveil,
    ];
    // CP et CE1 : l'heure est écrite sous l'horloge ; CM1 : deux manches d'aide ; CM2 et 6e : on lit les aiguilles, heures voisines
    const niv = niveau(api), aidees = [4, 8, 6, 4, 2, 0, 0][niv];
    const generiques = api.melanger([1, 2, 3, 4, 5, 6, 9, 10, 11]).slice(0, TOTAL - speciaux.length)
      .map((h) => ({ h, en: `It's ${MOTS[h]} o'clock.`, clip: `en-its-${MOTS[h]}-oclock`, dit: `${MOTS[h]} o'clock : ${heures(h)}` }));
    const tirage = api.melanger([...speciaux, ...generiques]);

    let q = null, choix = [], pas = 0, jeton = 0, premier = true;
    window.__wolfTime={};

    /** Renardeau demande l'heure, puis le loup répond (enregistrement s'il existe, sinon voix anglaise du téléphone). */
    const ecoute = () => {
      const j = ++jeton;
      const r = q;
      const delai = premier ? 2.4 : 0;
      premier = false;
      api.apres(delai, () => {
        if (j !== jeton) return;
        api.ecouter('en-whats-the-time', "What's the time?");
        api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' });
        api.apres(1.8, () => {
          if (j !== jeton) return;
          loup?.jouer('Coucou');
          api.ecouter(r.clip, r.en);
        });
      });
    };

    const avancer = async () => {
      pas = Math.min(TOTAL, pas + 1);window.__wolfTime.pas=pas;
      const nx = DEPART + pas * PAS;
      await api.tween(renard.groupe.rotation, { y: Math.PI / 2 }, 0.2);
      api.jouer('Walking');
      await api.tween(renard.groupe.position, { x: nx }, 0.7, 'entreeSortie');
      api.jouer('Idle_11');
      pierres[pas].material.color.set('#F2B33D');
      await api.tween(renard.groupe.rotation, { y: 0.6 }, 0.2);
    };

    const jeu = partie(api, {
      total: TOTAL,
      titre: 'Mr Wolf',
      idee: IDEE,
      fin: (juste, total) => `${juste} heure${juste > 1 ? 's' : ''} sur ${total} du premier coup. What's the time? It's eight o'clock : il est huit heures !`,
      async manche(m) {
        q = tirage[m];
        choix=choixHoraires(q.h,api.melanger,m>=aidees);
        window.__wolfTime={heure:q.h,choix:[...choix],chiffres:m<aidees,pas};
        horloges.forEach((k, i) => {
          dessiner(k, choix[i],m<aidees);
          k.g.rotation.set(0, 0, 0);
          k.g.scale.setScalar(0.01);
          api.tween(k.g.scale, { x: 1, y: 1, z: 1 }, 0.45, 'rebond');
        });
        await api.attendre(0.3);
        return { consigne: "What's the time, Mr Wolf? Écoute le loup, puis touche la bonne horloge." + (niv === 1 ? ` ${heures(q.h)}` : ''), ecoute };
      },
      boutons(m,rejouer){return [{html:'🔊 Réécouter',classe:'bleu texte',action:rejouer,touche:' '},...horloges.map((k,i)=>({html:String(i+1),action:()=>jeu.toucher(i),touche:String(i+1)}))];},
      verifier(i) {
        const juste = choix[i] === q.h;
        return {
          juste,
          fini: juste,
          explication: juste ? '' : `Cette horloge montre ${heures(choix[i])}. Le loup a dit ${q.dit}. Écoute encore !`,
        };
      },
      async bien(i) {
        jeton++;
        const k = horloges[i];
        api.etinceler(new THREE.Vector3(k.g.position.x, Y + 0.3, 0.4));
        api.tween(k.g.position, { y: Y + 0.25 }, 0.2).then(() => api.tween(k.g.position, { y: Y }, 0.35, 'rebond'));
        loup?.reagir(true);
        await avancer();
      },
      async mal(i) {
        jeton++;
        const k = horloges[i];
        k.mat.color.set('#9AA3AF');
        loup?.jouer('Gigote');
        await api.tween(k.g.rotation, { z: 0.2 }, 0.1);
        await api.tween(k.g.rotation, { z: 0 }, 0.5, 'elastique');
      },
      async reussie(m) {
        if (m !== TOTAL - 1) return;
        // Dinner time! : le loup saute et rit, Renardeau repart en courant
        hud.question("Dinner time! L'heure du dîner… Let's run! On court !");
        loup?.jouer('Saut');
        api.ecouter('en-dinner-time', 'Dinner time!');
        await api.attendre(1.6);
        api.ecouter('en-lets-run', "Let's run!");
        await api.tween(renard.groupe.rotation, { y: -Math.PI / 2 }, 0.25);
        api.jouer('Running');
        await api.tween(renard.groupe.position, { x: DEPART }, 1.4, 'lineaire');
        api.jouer('Idle_11');
        loup?.jouer('FouRire');
        await api.tween(renard.groupe.rotation, { y: 0.3 }, 0.25);
        await api.attendre(0.6);
      },
      points: () => horloges.map((k) => out.centre(k.g)),
      bonne: () => choix.indexOf(q ? q.h : -1),
    });

    horloges.forEach((k, i) => api.touchable(k.g, () => jeu.toucher(i)));

    return () => {};
  },
};
