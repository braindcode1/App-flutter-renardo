// jeux/orchestre-chef.js
// Jeu — Chef d'orchestre (arts, leçon 270 « L'orchestre et le chef »).
// Renardeau dirige un petit orchestre de quatre animaux musiciens : le lion au tambour (percussions), le canard à la
// trompette (cuivres), le mouton au violon (cordes) et le cochon à la flûte (bois). Renardeau lit une partition simple
// (« d'abord le tambour, puis la flûte… »). L'enfant touche les musiciens dans l'ordre pour faire jouer le morceau.
// Une erreur est toujours expliquée et l'enfant peut réessayer. Pas de chrono, pas de vies.
// Les instruments, les estrades et le rideau sont dessinés en code ; les musiciens sont les animaux officiels.
export const MUSICIENS = [
  { id: 'tambour', animal: 'lion', qui: 'Le lion', nom: 'le tambour', de: 'du tambour', mot: 'tambour', emoji: '🥁', famille: 'famille des percussions', couleur: '#2E8B57', x: -1.5, z: -1.8, haut: 2.48 },
  { id: 'trompette', animal: 'canard', qui: 'Le canard', nom: 'la trompette', de: 'de la trompette', mot: 'trompette', emoji: '🎺', famille: 'famille des cuivres', couleur: '#7754BC', x: 1.5, z: -1.8, haut: 2.48 },
  { id: 'violon', animal: 'mouton', qui: 'Le mouton', nom: 'le violon', de: 'du violon', mot: 'violon', emoji: '🎻', famille: 'famille des cordes', couleur: '#F2B33D', x: -1.6, z: 0.8, haut: 0.2 },
  { id: 'flute', animal: 'cochon', qui: 'Le cochon', nom: 'la flûte', de: 'de la flûte', mot: 'flûte', emoji: '🎵', famille: 'famille des bois', couleur: '#2864B7', x: 1.6, z: 0.8, haut: 0.2 },
];
export const LONGUEURS = [2, 2, 3, 3, 3, 4, 4, 4];
export function construirePartition(n,hasard){const seq=[];for(let k=0;k<n;k++){const choix=MUSICIENS.map((_,i)=>i).filter(i=>i!==seq[k-1]);seq.push(choix[hasard(choix.length)]);}return seq;}
const MANCHES = LONGUEURS.length;
const IDEE = "Le chef d'orchestre guide les musiciens : il montre à chacun quand jouer, en suivant la partition.";

export default {
  id: 'orchestre-chef',
  async creer(api) {
    const { THREE, scene, camera, renard, hud } = api;
    api.foret(false);scene.background=new THREE.Color('#342A48');
    api.cadrer({ debout: [[0, 4.2, 11.5], [0, 2.2, 0]], couche: [[0, 3.4, 12], [0, 1.9, 0]] });

    const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
    const boite = (l, h, p, c, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(c));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      return m;
    };

    // ---------- la salle de concert : plancher, gradin, rideau, estrade du chef
    boite(6.6, 0.2, 3.2, '#C8955A', 0, 0.1, 0.7);
    boite(6.0, 2.4, 1.8, '#23324A', 0, 1.2, -1.8);
    boite(6.0, 0.08, 1.8, '#C8955A', 0, 2.44, -1.8);
    const pli = new THREE.CylinderGeometry(0.27, 0.27, 6.6, 12);
    for (let i = 0; i < 21; i++) {
      const r = new THREE.Mesh(pli, mat(i % 2 ? '#A93226' : '#C0392B'));
      r.position.set(-5 + i * 0.5, 3.3, -3.0);
      scene.add(r);
    }
    boite(10.6, 0.5, 0.5, '#F2B33D', 0, 6.5, -2.9);
    const estrade = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.65, 0.25, 32), mat('#7754BC'));
    estrade.position.set(0, 0.125, 3.6);
    estrade.castShadow = estrade.receiveShadow = true;
    scene.add(estrade);
    // Proscenium : corniches, plancher de bois et petits projecteurs de scène.
    for(let i=0;i<14;i++)boite(.025,.013,3.2,'#9D6B3B',-3.12+i*.48,.207,.7);
    for(const x of [-3.35,3.35]){
      boite(.30,5.6,.38,'#9B2830',x,2.8,-1.80);
      boite(.40,.16,.50,'#F2B33D',x,5.60,-1.80);
      boite(.40,.16,.50,'#F2B33D',x,.10,-1.80);
    }
    const projecteur=new THREE.PointLight('#FFDDA6',0,4.0);scene.add(projecteur);
    // Son de repère éducatif : une impulsion/une note isolée, synthétique (pas de morceau connu).
    let audio=null;
    const ouvrirAudio=()=>{
      try{const A=window.AudioContext||window.webkitAudioContext;if(A&&!audio)audio=new A();
        if(audio?.state==='suspended')audio.resume().catch(()=>{});
      }catch{}
    };
    const sonRepere=i=>{try{
      ouvrirAudio();if(!audio)return;const t=audio.currentTime;
      const o=audio.createOscillator(),v=audio.createGain(),f=[145,330,440,660][i];
      o.type=['sine','triangle','sawtooth','sine'][i];
      o.frequency.setValueAtTime(f,t);if(i===0)o.frequency.exponentialRampToValueAtTime(54,t+.19);
      v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(i===2?.055:.115,t+.026);
      v.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.34);
      o.onended=()=>{try{o.disconnect();v.disconnect();}catch{}};
    }catch{}};

    // ---------- instruments dessinés en code (formes simples)
    const INSTRUMENTS = {
      tambour: () => {
        const g = new THREE.Group();
        const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.28, 28), mat('#C0392B'));
        corps.position.y = 0.14;
        const peau = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.02, 28), mat('#FFF8EC'));
        peau.position.y = 0.29;
        for (const y of [0.02, 0.27]) {
          const cercle = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.035, 28), mat('#F2B33D'));
          cercle.position.y = y;
          g.add(cercle);
        }
        for (const s of [-1, 1]) {
          const baguette = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), mat('#8A5A33'));
          baguette.position.set(s * 0.08, 0.36, 0.05);
          baguette.rotation.z = s * 1.1;
          g.add(baguette);
        }
        g.add(corps, peau);
        return g;
      },
      trompette: () => {
        const g = new THREE.Group();
        const or = mat('#F2B33D', { side: THREE.DoubleSide });
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.46, 12), or);
        tube.rotation.z = Math.PI / 2;
        tube.position.y = 0.12;
        const pavillon = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 20, 1, true), or);
        pavillon.rotation.z = Math.PI / 2;
        pavillon.position.set(0.32, 0.12, 0);
        const embout = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), or);
        embout.position.set(-0.24, 0.12, 0);
        g.add(tube, pavillon, embout);
        for (const x of [-0.07, 0, 0.07]) {
          const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 10), or);
          piston.position.set(x, 0.2, 0);
          g.add(piston);
        }
        return g;
      },
      violon: () => {
        const g = new THREE.Group();
        const v = new THREE.Group();
        const bois = mat('#9A5524');
        const bas = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), bois);
        bas.scale.set(1, 1.15, 0.4);
        bas.position.y = 0.17;
        const haut = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), bois);
        haut.scale.set(1, 1.1, 0.4);
        haut.position.y = 0.38;
        const manche = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.04), mat('#3A2A1E'));
        manche.position.y = 0.6;
        const tete = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), mat('#3A2A1E'));
        tete.position.y = 0.78;
        v.add(bas, haut, manche, tete);
        v.rotation.z = 0.22;
        v.scale.setScalar(0.85);
        g.add(v);
        return g;
      },
      flute: () => {
        const g = new THREE.Group();
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 14), mat('#D5DBE3'));
        tube.rotation.z = Math.PI / 2;
        tube.position.y = 0.06;
        g.add(tube);
        for (let k = 0; k < 6; k++) {
          const cle = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mat('#5B6472'));
          cle.position.set(-0.15 + k * 0.07, 0.09, 0);
          g.add(cle);
        }
        return g;
      },
    };

    // ---------- les postes des musiciens (disque de couleur + pied + instrument) : c'est ce que l'enfant touche
    const postes = MUSICIENS.map((m, i) => {
      const cote = Math.sign(m.x);
      const g = new THREE.Group();
      g.position.set(m.x, m.haut, m.z);
      const disque = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.08, 36), mat(m.couleur));
      disque.position.y = 0.04;
      disque.receiveShadow = true;
      const dx = -cote * 0.55;
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.6, 10), mat('#5B6472'));
      pied.position.set(dx, 0.38, 0.35);
      const plateau = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 18), mat('#5B6472'));
      plateau.position.set(dx, 0.69, 0.35);
      const inst = INSTRUMENTS[m.id]();
      inst.position.set(dx, 0.72, 0.35);
      g.add(disque,pied,plateau,inst);
      const c=document.createElement('canvas');c.width=320;c.height=100;const cx=c.getContext('2d');
      cx.fillStyle='#FFF8EC';cx.fillRect(0,0,320,100);cx.fillStyle='#23324A';cx.font='bold 44px sans-serif';cx.textAlign='center';cx.fillText(m.mot,160,63,300);
      const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
      const badge=new THREE.Mesh(new THREE.PlaneGeometry(.72,.23),new THREE.MeshBasicMaterial({map:tex}));badge.position.set(0,.18,.81);g.add(badge);
      scene.add(g);
      api.touchable(g, () => choisir(i));
      return { ...m, g, disque, inst, dx, ami: null };
    });

    // les musiciens : animaux officiels (le jeu continue sans eux s'ils ne chargent pas)
    await Promise.all(postes.map(async (p) => {
      try {
        p.ami = await api.animal(p.animal, { taille: 0.85, position: [p.x + Math.sign(p.x) * 0.2, p.haut + 0.08, p.z - 0.1], tourne: 0 });
      } catch(e){p.ami=null;}
      if(p.ami)api.touchable(p.ami.groupe,()=>choisir(postes.indexOf(p)));
    }));

    // ---------- Renardeau, le chef, sur son estrade
    renard.groupe.position.set(0, 0.25, 3.6);
    renard.groupe.scale.setScalar(0.9);
    api.boutons([]);

    let manche=-1,pas=0,seq=[],ouvert=false,faute=false,parfaites=0,temps=0,phase='intro';
    // Pupitre: la partition reste visible et les cases jouées sont cochées.
    const C=document.createElement('canvas');C.width=720;C.height=180;const cx=C.getContext('2d'),tex=new THREE.CanvasTexture(C);tex.colorSpace=THREE.SRGBColorSpace;
    const pupitre=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.60),new THREE.MeshBasicMaterial({map:tex}));
    pupitre.position.set(0,2.35,1.10);scene.add(pupitre);
    const majPartition=()=>{
      cx.fillStyle='#FFF8EC';cx.fillRect(0,0,720,180);
      cx.fillStyle='#23324A';cx.font='bold 32px sans-serif';cx.textAlign='center';cx.fillText('PARTITION DU CHEF',360,40);
      if(!seq.length){cx.font='bold 28px sans-serif';cx.fillText('Écoute, puis joue dans l’ordre !',360,114);}
      else {const w=Math.min(148,650/seq.length);seq.forEach((v,k)=>{
        const x=360-seq.length*w/2+k*w+7,y=58;cx.fillStyle=k<pas?'#2E8B57':MUSICIENS[v].couleur;
        cx.fillRect(x,y,w-14,101);cx.fillStyle='#FFF8EC';cx.font='bold 38px sans-serif';cx.fillText(k<pas?'✓':String(k+1),x+(w-14)/2,y+36);
        cx.font='bold 25px sans-serif';cx.fillText(MUSICIENS[v].mot,x+(w-14)/2,y+81,w-23);
      });}
      tex.needsUpdate=true;
    };majPartition();

    const partition = () => 'Partition : ' + seq.map((i, k) => (k < pas ? '✅' : `${MUSICIENS[i].emoji} ${MUSICIENS[i].mot}`)).join('  ➜  ');
    const lecture = () => 'La partition : ' + seq.map((i, k) => (k === 0 ? "d'abord " : 'puis ') + MUSICIENS[i].nom).join(', ') + '.';

    const exposer = () => {
      window.__orchestreChef = {
        phase,ouvert,manche,pas,seq:[...seq],attendu:seq[pas]??-1,parfaites,
        points: postes.map((p) => {
          const v = new THREE.Vector3(p.x, p.haut + 0.5, p.z).project(camera);
          return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)];
        }),
      };
    };

    // petites notes de musique qui s'envolent (formes simples)
    const geoNote = new THREE.SphereGeometry(0.09, 12, 8);
    const geoTige = new THREE.BoxGeometry(0.025, 0.28, 0.025);
    const notes = (p) => {
      for (let k = 0; k < 3; k++) {
        const m = new THREE.MeshBasicMaterial({ color: p.couleur, transparent: true });
        const n = new THREE.Group();
        const tete = new THREE.Mesh(geoNote, m);
        tete.scale.set(1.2, 0.9, 0.6);
        const tige = new THREE.Mesh(geoTige, m);
        tige.position.set(0.09, 0.14, 0);
        n.add(tete, tige);
        n.position.set(p.x + p.dx + (k - 1) * 0.22, p.haut + 1.0 + k * 0.1, p.z + 0.45);
        scene.add(n);
        api.tween(n.position, { y: n.position.y + 1.2, x: n.position.x + (k - 1) * 0.3 }, 0.9 + k * 0.15, 'sortie');
        api.tween(m,{opacity:0},.9+k*.15,'lineaire').then(()=>{scene.remove(n);m.dispose();});
      }
    };

    /** Le musicien joue : il saute ou danse, son instrument grossit, des notes s'envolent. Renardeau se tourne vers lui. */
    const fairejouer = (i, saut = true) => {
      const p=postes[i];sonRepere(i);projecteur.position.set(p.x,p.haut+1.6,p.z+.4);projecteur.intensity=2.3;
      api.tween(projecteur,{intensity:0},.8,'sortie');p.ami?.jouer(saut ? 'Saut' : 'Danse');
      api.tween(p.inst.scale, { x: 1.35, y: 1.35, z: 1.35 }, 0.12, 'sortie').then(() => api.tween(p.inst.scale, { x: 1, y: 1, z: 1 }, 0.45, 'elastique'));
      api.tween(renard.groupe.rotation, { y: Math.sign(p.x) * 0.4 }, 0.25, 'sortie');
      notes(p);
    };

    const finir = () => {
      phase='fin';ouvert=false;api.boutons([]);
      exposer();
      hud.question(null);
      hud.consigne('');
      hud.temps(1);
      postes.forEach((p, i) => api.apres(i * 0.15, () => fairejouer(i, false)));
      api.tween(renard.groupe.rotation, { y: 0 }, 0.3);
      api.jouer(parfaites >= 4 ? 'Victory_Cheer' : 'Motivational_Cheer', { boucle: false, puis: 'Idle_11' });
      const mot = parfaites > 1 ? 'morceaux' : 'morceau';
      api.terminer(parfaites >= 7 ? 3 : parfaites >= 4 ? 2 : 1, `${parfaites} ${mot} sans faute sur ${MANCHES}. Le chef guide l'orchestre en suivant la partition !`);
    };

    const nouvelle = () => {
      manche++;
      if (manche >= MANCHES) return finir();
      const n = LONGUEURS[manche];
      seq=construirePartition(n,api.hasard);
      pas = 0;
      faute=false;ouvert=false;phase='question';majPartition();
      hud.consigne(`Morceau ${manche + 1} / ${MANCHES} — joue dans l'ordre`);
      hud.question(partition());
      api.dire(lecture());
      api.tween(renard.groupe.rotation, { y: 0 }, 0.3);
      api.jouer('Talk_with_Hands_Open', { boucle: false, puis: 'Idle_11' });
      exposer();
      api.apres(0.8, () => { ouvert = true; exposer(); });
    };

    const choisir = (i) => {
      if(!ouvert||i<0||i>=postes.length)return;
      const a=seq[pas];
      const p = postes[a];
      if (i === a) {
        fairejouer(i);
        pas++;majPartition();
        hud.question(partition());
        if (pas >= seq.length) {
          ouvert = false;
          if (!faute) hud.score(++parfaites);
          hud.temps((manche + 1) / MANCHES);
          api.apres(0.7, () => {
            api.tween(renard.groupe.rotation, { y: 0 }, 0.3);
            if (!faute) {
              hud.bandeau('Bravo, chef !', '#2E8B57', 1300);
              api.dire("Bravo, chef ! L'orchestre a joué dans le bon ordre.");
              api.jouer('Victory_Cheer', { boucle: false, puis: 'Idle_11' });
              for (const q of postes) q.ami?.reagir(true);
              api.etinceler(new THREE.Vector3(0, 2.2, 1.2));
            } else {
              hud.bandeau('Morceau terminé !', '#2864B7', 1300);
              api.dire("Le morceau est fini. Tu as suivi la partition jusqu'au bout.");
              api.jouer('Agree_Gesture', { boucle: false, puis: 'Idle_11' });
            }
            api.apres(3,nouvelle);
          });
        }else{ouvert=false;api.apres(.28,()=>{ouvert=true;exposer();});}
        exposer();
      } else {
        ouvert = false;
        faute = true;
        exposer();
        const f = postes[i];
        f.ami?.reagir(false);
        api.tween(f.inst.rotation, { z: 0.3 }, 0.1, 'sortie').then(() => api.tween(f.inst.rotation, { z: 0 }, 0.5, 'elastique'));
        api.etinceler(new THREE.Vector3(f.x, f.haut + 0.8, f.z + 0.4), '#C0392B');
        hud.bandeau(`C'est au tour ${p.de}`, '#C0392B', 2200);
        api.dire(`Ce n'est pas le tour ${f.de}. Regarde la partition : maintenant, c'est au tour ${p.de}.`);
        api.jouer('Confused_Scratch', { boucle: false, puis: 'Idle_11' });
        // le bon musicien se signale, puis l'enfant réessaie
        api.apres(0.5, () => {
          api.tween(p.disque.scale, { x: 1.15, z: 1.15 }, 0.2, 'sortie').then(() => api.tween(p.disque.scale, { x: 1, z: 1 }, 0.5, 'elastique'));
          api.tween(p.inst.scale, { x: 1.25, y: 1.25, z: 1.25 }, 0.2, 'sortie').then(() => api.tween(p.inst.scale, { x: 1, y: 1, z: 1 }, 0.5, 'elastique'));
        });
        api.apres(2.4, () => { ouvert = true; exposer(); });
      }
    };

    // toucher Renardeau : il relit la partition
    api.touchable(renard.groupe, () => {
      if (ouvert) { api.dire(lecture()); api.jouer('Talk_with_Right_Hand_Open', { boucle: false, puis: 'Idle_11' }); }
    });

    // ---------- présentation : l'idée de la leçon, puis chaque musicien joue une fois
    hud.consigne("Écoute Riko, le chef d'orchestre.");
    hud.question(IDEE);
    hud.temps(0);
    hud.score(0);
    api.dire(`Chef d'orchestre ! ${IDEE}`);
    api.jouer('Wave_One_Hand', { boucle: false, puis: 'Idle_11' });
    exposer();
    const commencer=()=>{
      if(phase!=='intro')return;phase='presentation';ouvrirAudio();
      api.boutons(MUSICIENS.map((m,i)=>({html:m.emoji+' '+m.mot,classe:'texte '+(['vert','violet','','bleu'][i]),action:()=>choisir(i),touche:String(i+1)})));
      api.apres(.4,()=>api.dire('Voici les quatre instruments et leurs sons de repère. Chaque musicien joue quand le chef le demande.'));
      postes.forEach((p,i)=>api.apres(1.0+i*1.35,()=>{fairejouer(i);hud.question(p.emoji+' '+p.qui+' joue '+p.de+' ('+p.famille+').');}));
      api.apres(6.6,nouvelle);exposer();
    };
    api.boutons([{html:'🎼 Diriger l’orchestre',classe:'texte vert',action:commencer}]);
    exposer();

    return (dt) => {
      temps += dt;
      // les instruments flottent un tout petit peu sur leur pied
      postes.forEach((p, i) => { p.inst.position.y = 0.72 + Math.sin(temps * 2 + i) * 0.02; });
    };
  },
};
