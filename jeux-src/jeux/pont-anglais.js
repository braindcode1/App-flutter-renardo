// Jeu — Le pont des mots (anglais, activité 84) : on comprend un mot anglais en l'associant à une image.
// Un mot anglais est joué ; trois pierres flottent, chacune avec une image : la bonne vient s'ajouter au pont et
// Renardeau avance d'un pas. Une manche sur quatre, c'est l'inverse : une image s'allume, trois boutons font entendre
// trois mots, puis l'enfant touche la pierre du bon mot. 8 pierres pour atteindre l'autre rive. Jamais de micro.
import { niveau } from '../langues.js';
import { outils, partie, prefererFaites } from '../anglais.js';
import { textureSol, enseigne } from '../decor-studio.js';

// mots seuls des activités 79, 80, 81, 84, 86, 88, 90 et 95 (sans les nombres) ; act = activité où on les apprend
const MOTS = [
  ['cat', 'le chat', 84], ['dog', 'le chien', 84], ['cow', 'la vache', 84], ['horse', 'le cheval', 84],
  ['brown bear', "l'ours brun", 84], ['red bird', "l'oiseau rouge", 84], ['kangaroo', 'le kangourou', 90],
  ['koala', 'le koala', 90], ['snake', 'le serpent', 90], ['crocodile', 'le crocodile', 90], ['elephant', "l'éléphant", 95],
  ['apple', 'la pomme', 81], ['banana', 'la banane', 81], ['pear', 'la poire', 86], ['plum', 'la prune', 86],
  ['strawberry', 'la fraise', 86], ['head', 'la tête', 80], ['nose', 'le nez', 80], ['eyes', 'les yeux', 80],
  ['knees', 'les genoux', 80], ['red', 'rouge', 79], ['blue', 'bleu', 79], ['green', 'vert', 79],
  ['kitchen', 'la cuisine', 88], ['bedroom', 'la chambre', 88], ['living room', 'le salon', 88],
].map(([en, fr, act]) => ({ en, fr, act, nom: `en-${en.replace(/ /g, '-')}` }));
const PIERRES = 8, PAS = 1.15, BORD = 2.4;
const COULEURS = ['#2864B7', '#E8731A', '#7754BC'];
const CLASSES = ['bleu', '', 'violet'];
const XS = [-1.6, 0, 1.6];
const maj = (t) => t[0].toUpperCase() + t.slice(1);

export default {
  id: 'pont-anglais',
  async creer(api) {
    const { THREE, scene, renard } = api;
    const k = await outils(api);

    // ---------- décor : deux rives d'herbe, la rivière entre les deux, quelques sapins sur l'autre rive
    const plan = (l, p, couleur, z, y = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, p), new THREE.MeshLambertMaterial({ color: couleur }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, y, z);
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    const loin = BORD - 0.6 - (PIERRES - 1) * PAS - 0.6; // début de l'autre rive
    const herbe=textureSol(THREE,'#91bd7a','#547b45');herbe.repeat.set(12,12);
    const rive1=plan(40, 20, '#8fd16a', BORD + 10),rive2=plan(40,30,'#8fd16a',loin-15);
    const vert=new THREE.MeshStandardMaterial({map:herbe,roughness:.95});rive1.material=rive2.material=vert;
    const eau=plan(40,BORD-loin,'#3FA7D6',(BORD+loin)/2,.01);
    const vague=document.createElement('canvas');vague.width=vague.height=128;const ctx=vague.getContext('2d');ctx.fillStyle='#459dc6';ctx.fillRect(0,0,128,128);
    for(let i=0;i<24;i++){ctx.strokeStyle=i%3?'rgba(181,226,228,.22)':'rgba(224,243,235,.35)';ctx.lineWidth=1+(i%2);ctx.beginPath();for(let x=0;x<=128;x+=4){const y=(i*17)%128+Math.sin(x*.09+i)*2.8;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}
    const tEau=new THREE.CanvasTexture(vague);tEau.colorSpace=THREE.SRGBColorSpace;tEau.wrapS=tEau.wrapT=THREE.RepeatWrapping;tEau.repeat.set(16,6);
    eau.material=new THREE.MeshStandardMaterial({map:tEau,color:'#e2eff1',roughness:.38,metalness:.05});
    const galet=new THREE.IcosahedronGeometry(.23,1),matGalet=new THREE.MeshStandardMaterial({color:'#aaa494',roughness:.92});
    for(const z of [BORD,loin])for(let i=0;i<20;i++){const m=new THREE.Mesh(galet,matGalet);m.position.set(-6+i*.63,.045,z+Math.sin(i*2.7)*.09);m.scale.set(1+.2*Math.sin(i),.45,.8);scene.add(m);}
    enseigne(THREE,scene,'WELCOME !',0,1.15,loin-1.6,2.1,.52,'#2864B7');
    for (let i = 0; i < 9; i++) {
      const sapin = new THREE.Group();
      const tronc = k.boite(0.25, 0.8, 0.25, '#8a5a33');
      tronc.position.y = 0.4;
      const cone = new THREE.Mesh(new THREE.IcosahedronGeometry(.85,2),new THREE.MeshStandardMaterial({color:['#56834e','#6b9960','#407450'][i%3],roughness:1}));cone.scale.set(1,1.2,.9);
      cone.position.y = 1.7;
      sapin.add(tronc, cone);
      sapin.position.set(-6 + i * 1.5 + (i % 2) * 0.4, 0, loin - 1.6 - (i % 3) * 1.1);
      scene.add(sapin);
    }

    // ---------- Renardeau, de dos, face à la rivière ; la caméra le suit
    let zr = BORD + 0.6;
    renard.groupe.position.set(0, 0, zr);
    renard.groupe.rotation.y = Math.PI;
    api.jouer('Idle_11');
    const vue = { z: zr };
    const cadrer = () => api.cadrer({ debout: [[0, 5.6, vue.z + 4.6], [0, 0.6, vue.z - 2.4]], couche: [[0, 6, vue.z + 6], [0, 0.4, vue.z - 2.5]] });
    cadrer();

    // ---------- les trois pierres : un disque gris, penché vers l'enfant, avec une image (ou un numéro) dessus
    const pierres = XS.map((x, i) => {
      const g = new THREE.Group();
      const pierre=textureSol(THREE,'#b3b0a5','#777f7b');
      const disque = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.8, 0.22, 32),new THREE.MeshStandardMaterial({map:pierre,roughness:.96}));
      disque.castShadow = true;
      const dessus = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ color: '#FFF8EC' }));
      dessus.rotation.x = -Math.PI / 2;
      dessus.position.y = 0.12;
      const numero = k.etiquette(String(i + 1), 1.1, 1.1, { fond: COULEURS[i], couleur: '#FFFFFF' });
      numero.rotation.x = -Math.PI / 2;
      numero.position.y = 0.125;
      g.add(disque, dessus, numero);
      scene.add(g);
      api.touchable(g, () => jeu.toucher(i));
      return { g, dessus, numero, i, mot: null, x };
    });
    const placer = (p) => {
      p.g.position.set(p.x, 0.6, zr - 3);
      p.g.rotation.set(0.85, 0, 0);
      p.g.visible = true;
      p.flotte = true;
    };

    // image de la manche inverse : un panneau au-dessus des pierres
    const panneau = k.tableau(1.3, '#F2B33D');
    panneau.visible = false;
    scene.add(panneau);

    // Reflets doux des pierres sur l'eau, jamais une cible interactive.
    const reflets=XS.map(x=>{const r=new THREE.Mesh(new THREE.RingGeometry(.69,.78,40),new THREE.MeshBasicMaterial({color:'#d2e7ec',transparent:true,opacity:.45,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(x,.023,0);scene.add(r);return r;});

    // ---------- les mots de la partie : d'abord ceux des activités déjà faites
    // CP : des mots courts, traduits au début ; CM1 et plus : images de la même famille ; CM2 et 6e : surtout trois mots à comparer
    const niv = niveau(api), aEnvers = (m) => (niv === 1 ? false : niv >= 5 ? m % 3 !== 0 : niv === 4 ? m % 2 === 1 : m % 4 === 3);
    const cibles = prefererFaites(api, niv === 1 ? MOTS.filter((x) => x.en.length <= 6 && !x.en.includes(' ')) : MOTS, PIERRES);
    let cible = null, trio = [], inverse = false, pose = 0;
    const ecouterTrio = () => trio.forEach((mot, i) => api.apres(i * 1.7, () => k.ecouter(mot.en)));

    const jeu = partie(api, {
      total: PIERRES,
      titre: 'Pierre',
      idee: 'Écoute le mot anglais, puis touche la bonne image pour construire le pont !',
      fin: (j, t) => `${j} pierre${j > 1 ? 's' : ''} trouvée${j > 1 ? 's' : ''} du premier coup sur ${t}. Une image aide à comprendre un mot anglais !`,
      async manche(m) {
        cible = cibles[m];
        inverse = aEnvers(m);
        const autres = api.melanger(MOTS.filter((x) => x !== cible));
        if (niv >= 4) autres.sort((a, b) => (b.act === cible.act) - (a.act === cible.act));
        else if (niv === 1) autres.sort((a, b) => (a.act === cible.act) - (b.act === cible.act));
        trio = api.melanger([cible, ...autres.slice(0, 2)]);
        pierres.forEach((p, i) => {
          p.mot = trio[i];
          p.dessus.material = k.image(p.mot.nom, p.mot.en);
          p.dessus.visible = !inverse;
          p.numero.visible = inverse;
          placer(p);
          p.g.scale.setScalar(0.01);
          api.tween(p.g.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond');
        });
        panneau.visible = inverse;
        if (inverse) {
          panneau.userData.montrer(cible.nom, cible.en);
          panneau.position.set(0, 2.55, zr - 3.9);
          panneau.rotation.x = -0.5;
        }
        await api.attendre(0.45);
        return inverse
          ? { consigne: 'Écoute les trois mots : touche la pierre portant le bon numéro.', ecoute: ecouterTrio }
          : { consigne: niv === 1 && m < 4 ? `« ${cible.en} » : c'est ${cible.fr}. Touche la bonne image !` : 'Écoute le mot anglais, puis touche la bonne image !', ecoute: () => k.ecouter(cible.en) };
      },
      boutons: (m, ecoute) => (aEnvers(m)
        ? [0, 1, 2].map((i) => ({ html: `🔊 ${i + 1}`, classe: `${CLASSES[i]} texte`, action: () => k.ecouter(trio[i].en), touche: String(i + 1) }))
        : [{ html: '🔊 Réécouter', classe: 'bleu texte', action: ecoute, touche: ' ' }]),
      verifier: (i) => (pierres[i].mot === cible
        ? { juste: true, fini: true }
        : { juste: false, explication: inverse ? `${maj(pierres[i].mot.en)}, c'est ${pierres[i].mot.fr}. L'image, c'est ${cible.en} : ${cible.fr} !` : `${maj(pierres[i].mot.en)}, c'est ${pierres[i].mot.fr}. Écoute encore !` }),
      async bien(i) {
        const p = pierres[i];
        for (const q of pierres) q.flotte = false;
        api.etinceler(p.g.position.clone().add(new THREE.Vector3(0, 0.6, 0)));
        p.dessus.visible = true;
        p.numero.visible = false;
        panneau.visible = false;
        api.intouchable(p.g);
        // la pierre glisse à sa place dans le pont, à plat ; elle y reste
        const z = BORD - 0.6 - pose * PAS;
        pose++;
        api.tween(p.g.rotation, { x: 0 }, 0.6);
        await api.tween(p.g.position, { x: 0, y: 0.02, z }, 0.7, 'entreeSortie');
        // une nouvelle pierre (même rôle, nouvelle image) remplacera celle-ci au prochain tour
        pierres[i] = refaire(p);
        for (const q of pierres) if (q !== pierres[i]) api.tween(q.g.position, { y: -0.6 }, 0.5).then(() => { q.g.visible = false; });
        api.jouer('Walking');
        zr = z;
        api.tween(vue, { z: zr }, 0.9, 'entreeSortie');
        await api.tween(renard.groupe.position, { z: zr }, 0.9, 'entreeSortie');
        api.jouer('Idle_11');
      },
      async mal(i) {
        // la mauvaise pierre coule doucement
        const p = pierres[i];
        p.flotte = false;
        p.dessus.visible = true;
        p.numero.visible = false;
        await api.tween(p.g.position, { y: -0.6 }, 0.9, 'entreeSortie');
        p.g.visible = false;
      },
      async reussie(m) {
        if (m < PIERRES - 1) return;
        // la dernière pierre : Renardeau saute sur l'autre rive
        api.jouer('Hop_with_Arms_Raised');
        api.tween(vue, { z: loin - 0.8 }, 1, 'entreeSortie');
        await api.tween(renard.groupe.position, { z: loin - 0.8 }, 1, 'entreeSortie');
      },
      points: () => pierres.map((p) => (p.flotte ? k.centre(p.dessus) : null)),
      bonne: () => pierres.findIndex((p) => p.mot === cible),
    });

    // remplace une pierre posée dans le pont par une pierre neuve, au même rang dans la rivière
    function refaire(p) {
      const g = p.g.clone(true);
      const dessus = g.children[1], numero = g.children[2];
      dessus.material = p.dessus.material;
      g.visible = false;
      scene.add(g);
      const q = { g, dessus, numero, i: p.i, mot: null, x: p.x };
      api.touchable(g, () => jeu.toucher(p.i));
      return q;
    }

    let t = 0;
    return (dt) => {
      t += dt;
      tEau.offset.x=(t*.025)%1;tEau.offset.y=(t*.01)%1;
      cadrer();
      // les pierres dansent un peu sur l'eau
      pierres.forEach((p, i) => { if (p.flotte) p.g.position.y = 0.6 + Math.sin(t * 2 + i * 2) * 0.04;const r=reflets[i];r.visible=Boolean(p.flotte&&p.g.visible);r.position.z=p.g.position.z;r.position.x=p.g.position.x;r.scale.setScalar(1+Math.sin(t*2+i)*.055);});
    };
  },
};
