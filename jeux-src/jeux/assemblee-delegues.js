// Jeu — Le conseil des délégués (enseignement moral et civique 6e, « L'intérêt général »).
import { creerPanneau, boutons } from '../panneau.js';

// problème, 3 demandes [prénom, texte], 3 propositions [texte, réponse] ; la première proposition est la bonne
const CONSEILS = [
  ['La cour est petite : que faire à la récréation ?', [['Sami', 'Je veux jouer au foot partout !'], ['Lina', 'J’aimerais lire au calme.'], ['Noé', 'En fauteuil, j’ai peur du ballon.']],
    [['Partager la cour en trois zones', 'Jeux, calme et passage sûr : chacun trouve sa place.'], ['Foot partout, c’est plus amusant', 'C’est l’intérêt de ceux qui jouent. Et Noé, et Lina ?'], ['Interdire tous les jeux', 'Personne n’a demandé ça : on peut protéger sans tout interdire.']]],
  ['Il reste 100 € pour la vie du collège.', [['Zoé', 'Des maillots pour mon équipe !'], ['Adam', 'Des livres neufs pour le CDI.'], ['Inès', 'Des jeux de société pour les jours de pluie.']],
    [['Des livres et des jeux que tous peuvent emprunter', 'Tous les élèves pourront s’en servir, cette année et les suivantes.'], ['Des maillots pour une seule équipe', 'Seule une petite équipe en profiterait.'], ['Partager l’argent entre les délégués', 'Les délégués représentent les autres : ils ne se servent pas.']]],
  ['Il y a trop de bruit à la cantine.', [['Hugo', 'J’aime discuter avec mes amis.'], ['Maya', 'Le bruit me donne mal à la tête.'], ['Le cuisinier', 'On n’entend plus les consignes de sécurité.']],
    [['Parler doucement, avec un signal quand le bruit monte', 'Chacun fait un petit effort, et tout le monde mange mieux.'], ['Faire comme avant, la majorité aime ça', 'La majorité ne suffit pas : Maya souffre du bruit.'], ['Silence total pour tous', 'C’est trop dur : on peut parler sans crier.']]],
  ['Où planter les arbres offerts par la mairie ?', [['Tom', 'Devant ma classe !'], ['Léa', 'Là où il fait très chaud l’été.'], ['Le gardien', 'Pas devant la sortie de secours.']],
    [['Dans la partie la plus chaude, loin de la sortie de secours', 'De l’ombre pour tous, pendant longtemps, et la sécurité est gardée.'], ['Devant la classe de Tom', 'C’est l’intérêt de Tom et de sa classe seulement.'], ['Devant la sortie de secours', 'Dangereux : il faut pouvoir sortir vite.']]],
  ['La sortie de classe : une seule est possible.', [['Jade', 'Le parc d’attractions, même si c’est cher !'], ['Malo', 'Ma famille ne peut pas payer beaucoup.'], ['La professeure', 'Tout le monde doit pouvoir venir.']],
    [['Un musée gratuit, choisi après un débat', 'Personne n’est laissé de côté : toute la classe peut venir.'], ['Le parc, et tant pis pour ceux qui ne peuvent pas', 'Une sortie de classe est pour toute la classe.'], ['Ne rien faire', 'En cherchant ensemble, on trouve une sortie possible pour tous.']]],
];

export default {
  id: 'assemblee-delegues',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['animal', 'herisson', 1], sol: '#2864B7', haut: 46 });
    const {THREE,scene}=api;
    // Trois dossiers de délégués sur un pupitre : chacun a une place.
    const mat=color=>new THREE.MeshLambertMaterial({color});
    const poser=(geo,ma,x,y,z)=>{const o=new THREE.Mesh(geo,ma);o.position.set(x,y,z);scene.add(o);return o;};
    poser(new THREE.BoxGeometry(2.5,.12,.40),mat('#9C6D40'),0,.50,-1.23);
    [-1,0,1].forEach((x,i)=>{poser(new THREE.BoxGeometry(.34,.08,.26),mat(['#2864B7','#7754BC','#0E7490'][i]),x,.60,-1.23);poser(new THREE.CylinderGeometry(.035,.035,.43,8),mat('#967043'),x,.25,-1.23);});
    return m.lancer(async () => {
      hud.consigne('Le conseil des délégués');
      hud.question('Tu es délégué. Écoute chaque demande, puis cherche ce qui est bon pour tous.');
      await m.bouton1('Ouvrir le conseil');
      for (const [i, [probleme, demandes, propositions]] of CONSEILS.entries()) {
        hud.consigne(`Conseil ${i + 1} / ${CONSEILS.length}`);
        hud.question(probleme);
        const lus = new Set();
        const montrer = (dit) => m.panneau(`<div class="carte" style="flex:1;display:flex;flex-direction:column;justify-content:center;font-size:20px;border:3px solid #D3B783;background:linear-gradient(180deg,#FFFCF1,#EADBC1)"><div style="display:flex;justify-content:center;gap:12px;margin-bottom:8px">${demandes.map((_,j)=>`<span style="display:inline-block;width:19px;height:19px;border-radius:50%;background:${lus.has(j)?'#2E8B57':'#C2B49A'};border:2px solid #fff"></span>`).join('')}</div>${dit}</div>${boutons(demandes.map(([nom], j) => [`d${j}`, `${lus.has(j) ? '✓ ' : ''}${nom}`]), { hauteur: 76, taille: 19 })}`);
        montrer('Donne la parole à chacun : touche les prénoms.');
        while (lus.size < 3) {
          const j = Number((await m.clic(null, `d${[0, 1, 2].find((n) => !lus.has(n))}`)).slice(1));
          lus.add(j);
          montrer(`<b style="color:#2864B7">${demandes[j][0]}</b>« ${demandes[j][1]} »`);
          await api.attendre(1.4);
        }
        await api.attendre(0.8);
        hud.question('Quelle décision sert l’intérêt général ?');
        const ordre = api.melanger([0, 1, 2]);
        const voter = () => m.panneau(`${boutons(ordre.map((n) => [`p${n}`, propositions[n][0]]), { colonnes: 1, hauteur: 65, taille: 18 })}${boutons([['carnet','Relire les trois demandes','#7754BC']],{hauteur:48,taille:17})}`);
        voter();let bien=true;
        for(;;){const k=await m.clic(null,'p0');if(k==='p0')break;
          if(k==='carnet'){
            m.panneau(`<div class="carte" style="font-size:15px;overflow:auto;flex:1;border:3px solid #D3B783">${demandes.map(([nom,texte])=>`<div style="padding:3px;border-bottom:1px solid #D5CCB5"><b>${nom}</b> : ${texte}</div>`).join('')}</div>${boutons([['retour','Revenir au vote','#2E8B57']],{hauteur:48,taille:17})}`);
            await m.clic(['retour']);voter();continue;
          }
          bien=false;m.bouton(k).disabled=true;m.verdict(false,propositions[Number(k.slice(1))][1]);
        }
        m.verdict(true, propositions[0][1]);
        m.manche(bien, CONSEILS.length);
        await api.attendre(3.2);
      }
      m.finir(m.etoiles(CONSEILS.length), `${m.points()} décisions pour tous sur ${CONSEILS.length} du premier coup.`, 'L’intérêt général, c’est ce qui est bon pour l’ensemble, sans oublier les plus fragiles.');
    });
  },
};
