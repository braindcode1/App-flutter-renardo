// Jeu — Le pont de la paix (« Le monde et nous », leçon 643 « Se disputer, puis se réconcilier », CE2).
// Une dispute, trois phrases : celle qui apaise pose une planche du pont. Une phrase qui blesse est expliquée, sans rien casser.
// Le pont fini, Renardeau et le hérisson (modèles officiels) se retrouvent. Pont, rivière et collines sont dessinés en code.
import { creerPanneau, boutons } from '../panneau.js';
import { avecVoix } from '../voix-jeu.js';

// situation, [phrase qui apaise, pourquoi], [phrase qui blesse, pourquoi], [phrase qui blesse, pourquoi]
const DISPUTES = [
  ['La colère monte, monte… Que fais-tu d’abord ?', ['Je respire, on en parle après.', 'On se calme d’abord : on réfléchit mieux ensuite.'], ['Je crie plus fort que toi !', 'Si l’on crie, personne n’écoute plus.'], ['Je ne te parlerai plus jamais !', 'Se taire pour toujours ne règle rien. Une pause suffit.']],
  ['Lou a pris ton ballon sans demander.', ['Je suis triste, je jouais avec.', 'Une phrase avec « je » dit ce que tu ressens. Lou peut comprendre.'], ['Tu es trop méchant !', 'C’est un reproche. Dis plutôt ce que toi, tu ressens.'], ['Je vais casser ton jeu !', 'Se venger, c’est ajouter une deuxième dispute.']],
  ['Zoé t’explique pourquoi elle est fâchée.', ['Je t’écoute jusqu’au bout.', 'Écouter, c’est respecter. Zoé a peut-être vu les choses autrement.'], ['Arrête, tu dis n’importe quoi.', 'Zoé ne se sent pas écoutée. Laisse-la finir.'], ['C’est moi qui parle !', 'Chacun parle à son tour.']],
  ['Vous voulez la même balançoire.', ['Chacun son tour, dix fois.', 'Une bonne solution convient aux deux.'], ['Le plus fort la gagne !', 'La force ne dit pas ce qui est juste.'], ['Alors, personne n’en fera !', 'Tout le monde perd. Cherchez une solution pour deux.']],
  ['Tu as taché le dessin de Sami sans le vouloir.', ['Pardon. Je t’aide à le refaire.', 'Une vraie excuse dit pardon, et cherche à réparer.'], ['Bah, il était déjà raté.', 'Ces mots blessent Sami une deuxième fois.'], ['Ce n’est pas moi !', 'Dire la vérité aide Sami à te faire confiance.']],
  ['Vous cherchez, mais vous n’êtes toujours pas d’accord.', ['On demande de l’aide.', 'Un médiateur ou un adulte écoute les deux, sans choisir de gagnant.'], ['On se bat, on verra bien.', 'Frapper fait mal et ne règle rien.'], ['Je dirai du mal de toi à tous.', 'Les autres n’ont pas à être mêlés. Cela blesse encore plus.']],
  ['Quelqu’un se moque de toi chaque jour.', ['J’en parle vite à un adulte.', 'Ce n’est plus une dispute, et ce n’est pas ta faute. Un adulte doit t’aider.'], ['Je me tais, ça passera.', 'Tu n’as pas à porter cela tout seul. Parles-en.'], ['Je me moque encore plus fort.', 'Se venger fait durer le mal. Un adulte peut l’arrêter.']],
];
/** Tout ce que dit le jeu, pour l'enregistrement (tool/voix/a_enregistrer.py). */
export const PHRASES = ['Deux amis se sont disputés. Chaque phrase qui apaise pose une planche. Aide-les à se retrouver !', ...DISPUTES.flatMap(([s, ...p]) => [s, ...p.map((x) => x[1])]), 'Le pont est fini : ils peuvent se parler et se retrouver.'];
const LARGE = 2.6, H = 0.62; // largeur de la rivière, hauteur des rives

// tenu couché, le panneau prend la droite de l'écran : la caméra se décale pour garder la scène entière à gauche
const decale = (x, distance) => x + 0.29 * distance * (Math.max(innerWidth, innerHeight) / Math.min(innerWidth, innerHeight));

const STYLE = `
@media (max-width: 599px), (max-height: 599px) { #question { font-size: 19px; padding: 9px 12px; } }
/* la dispute reste écrite pendant que l'enfant cherche */
.situation { flex: 1; display: flex; align-items: center; justify-content: center; }
@media (orientation: landscape) and (max-height: 599px) {
  #bandeau { left: 23%; top: 34%; }
  #consigne { left: 46%; top: 52px; font-size: 16px; }
  #question { left: 46%; top: 76px; font-size: 17px; line-height: 1.15; padding: 6px 10px; border-width: 3px; }
  #mus { height: auto; top: 158px; bottom: 8px; gap: 6px; }
  #mus .situation { font-size: 17px; line-height: 1.1; padding: 4px 10px; }
}`;

export default {
  id: 'pont-de-la-paix',
  async creer(api) {
    const { THREE, scene, renard, hud } = api;
    const avant = new Set(scene.children);
    const m = await creerPanneau(api, { ami: ['animal', 'herisson', 0.85], haut: 42, cadre: { debout: [[0, 3.0, 8.6], [0, -0.75, 0]], couche: [[decale(0, 7.4), 2.4, 7.4], [decale(0, 7.4), 0.75, 0]] } });
    const { question } = avecVoix(api, m);
    document.head.append(Object.assign(document.createElement('style'), { textContent: STYLE }));
    // l'estrade ronde laisse la place à la rivière
    for (const o of scene.children.filter((x) => !avant.has(x) && x.geometry?.type === 'CylinderGeometry' && x.geometry.parameters.radiusTop > 2)) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); }

    const lambert = (color) => new THREE.MeshLambertMaterial({ color });
    const poser = (geo, mat, x, y, z, ombre = true) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = true; scene.add(o); return o; };
    // la rivière et ses vaguelettes
    const eau = poser(new THREE.PlaneGeometry(LARGE + 0.5, 40), lambert('#4FA8E0'), 0, 0.03, -8, false);
    eau.rotation.x = -Math.PI / 2;
    const vagueGeo = new THREE.PlaneGeometry(0.5, 0.05).rotateX(-Math.PI / 2), ecume = new THREE.MeshBasicMaterial({ color: '#D9F1FF', transparent: true, opacity: 0.8 });
    const vagues = Array.from({ length: 12 }, (_, i) => poser(vagueGeo, ecume, ((i * 7) % 5) * 0.45 - 0.9, 0.05, 4 - i * 1.1, false));
    // les deux rives
    const terre = lambert('#B98352'), herbe = lambert('#7CC65A');
    for (const s of [-1, 1]) poser(new THREE.CylinderGeometry(1.7, 1.85, H, 40), [terre, herbe, terre], s * (LARGE / 2 + 1.7), H / 2, 0);
    // poteaux et cordes du pont : les planches viennent s'y poser
    const roseau=lambert('#5E8B4F'), tigeRoseau=new THREE.CylinderGeometry(0.018,0.025,0.45,6);
    for(let i=0;i<8;i++){const cote=i%2?1:-1;const r=poser(tigeRoseau,roseau,cote*(1.55+(i%3)*0.12),0.25,-0.95-(i%4)*0.12);r.rotation.z=cote*0.15;}
    const bois = lambert('#8A5A33'), corde = lambert('#E3C28B'), cordeGeo = new THREE.CylinderGeometry(0.025, 0.025, LARGE + 0.2, 8).rotateZ(Math.PI / 2), poteau = new THREE.CylinderGeometry(0.06, 0.07, 0.75, 10);
    for (const z of [-0.5, 0.5]) {
      for (const s of [-1, 1]) poser(poteau, bois, s * (LARGE / 2 + 0.1), H + 0.36, z);
      poser(cordeGeo, corde, 0, H + 0.6, z);
      poser(cordeGeo, corde, 0, H - 0.03, z);
    }
    const pas = LARGE / DISPUTES.length, planche = new THREE.BoxGeometry(pas * 0.9, 0.09, 1.15), clairs = [lambert('#D79A5B'), lambert('#C98A4B')];
    const creux = lambert('#8FC4E4');
    creux.transparent = true; creux.opacity = 0.35;
    const places = DISPUTES.map((_, i) => { const p = poser(planche, creux, -LARGE / 2 + pas * (i + 0.5), H, 0, false); p.scale.set(0.9, 0.3, 0.9); return p; });

    renard.groupe.scale.setScalar(0.72);
    renard.groupe.position.set(-1.72, H, 0.15);
    renard.groupe.rotation.y = 0.75;
    const ami = m.copain?.groupe;
    if (ami) { ami.position.set(1.72, H, 0.15); ami.rotation.y = -0.75; }

    const poserPlanche = async (i) => {
      const p = poser(planche, clairs[i % 2], places[i].position.x, H + 2.2, 0);
      p.rotation.z = 0.5;
      api.tween(p.rotation, { z: 0 }, 0.6, 'sortie');
      await api.tween(p.position, { y: H }, 0.6, 'entreeSortie');
      scene.remove(places[i]);
      api.etinceler(new THREE.Vector3(p.position.x, H + 0.1, 0.5));
    };

    let temps = 0;
    return m.lancer(async () => {
      hud.consigne('Le pont de la paix');
      question('Deux amis se sont disputés. Chaque phrase qui apaise pose une planche. Aide-les à se retrouver !');
      await m.bouton1('Je construis le pont');
      for (const [i, [situation, ...phrases]] of DISPUTES.entries()) {
        hud.consigne(`Planche ${i + 1} / ${DISPUTES.length}`);
        question('Quelle phrase apaise ?', situation);
        m.panneau(`<div class="carte situation">${situation}</div>${boutons(api.melanger([0, 1, 2]).map((n, j) => [`p${n}`, `« ${phrases[n][0]} »`, ['#2864B7', '#7754BC', '#0E7490'][j]]), { colonnes: 1, hauteur: innerWidth > innerHeight ? Math.min(48, innerHeight * 0.10) : Math.min(62, innerHeight * 0.076), taille: 17 })}${boutons([['strategie','Une idée pour s’apaiser','#7754BC']],{hauteur:38,taille:15})}`);
        const indices=['D’abord une pause pour se calmer.','Parle de ce que tu ressens.','Laisse l’autre finir sa phrase.','Une solution doit convenir aux deux.','Reconnais l’erreur et cherche à réparer.','Demande une aide extérieure si besoin.','Quand quelqu’un te fait du mal chaque jour, parles-en vite à un adulte.'];
        let bien=true;for(;;){const k=await m.clic(null,'p0');if(k==='p0')break;
          if(k==='strategie'){hud.question(indices[i]);m.bouton(k).disabled=true;continue;}
          bien=false;m.bouton(k).disabled=true;m.verdict(false,phrases[Number(k.slice(1))][1]);
        }
        m.manche(bien, DISPUTES.length);
        m.verdict(true, phrases[0][1]);
        await poserPlanche(i);
        await m.bouton1(i + 1 < DISPUTES.length ? 'Planche suivante' : 'On traverse !');
      }
      // les deux amis se rejoignent au milieu du pont
      m.zone.innerHTML = '';
      hud.consigne('');
      question('Le pont est fini : ils peuvent se parler et se retrouver.');
      renard.groupe.rotation.y = Math.PI / 2;
      api.jouer('Walking');
      if (ami) { ami.rotation.y = -Math.PI / 2; api.tween(ami.position, { x: 0.5 }, 2, 'lineaire'); }
      await api.tween(renard.groupe.position, { x: -0.45 }, 2, 'lineaire');
      renard.groupe.rotation.y = 0.45;
      if (ami) ami.rotation.y = -0.4;
      m.finir(m.etoiles(DISPUTES.length), `${m.points()} phrases de paix sur ${DISPUTES.length} du premier coup.`, 'Je me calme, je dis « je », j’écoute, et on cherche une solution ensemble.');
    }, (dt) => {
      temps += dt;
      vagues.forEach((v, i) => { v.position.z += dt * 0.35; if (v.position.z > 5) v.position.z -= 13.2; v.scale.x = 0.8 + 0.25 * Math.sin(temps * 1.6 + i); });
    });
  },
};
