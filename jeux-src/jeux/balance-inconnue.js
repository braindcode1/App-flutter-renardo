// Jeu — La balance du nombre mystère (maths CM1 à 6e). On enlève la même chose des deux côtés.
import { creerPanneau, dessin, boutons } from '../panneau.js';

export function balance({ boites, gauche, droite }, penche = 0) {
  const plateau = (x, y, corps) => `<path d="M${x - 78} ${y}h156l-16 14h-124z" fill="#D2600F"/>${corps}`;
  const caisse = (x, y) => `<rect x="${x - 21}" y="${y - 44}" width="42" height="42" rx="6" fill="#7754BC"/><text x="${x}" y="${y - 14}" font-size="26" font-weight="800" fill="#fff">?</text>`;
  const poids = (x, y, n) => (n ? `<rect x="${x - 27}" y="${y - 40}" width="54" height="38" rx="9" fill="#23324A"/><text x="${x}" y="${y - 13}" font-size="24" font-weight="800" fill="#fff">${n}</text>` : '');
  const yg = 96 + penche, yd = 96 - penche;
  const g = boites === 2 ? caisse(42, yg) + caisse(88, yg) + poids(140, yg, gauche) : caisse(66, yg) + poids(120, yg, gauche);
  return `<path d="M180 88L150 168h60z" fill="#1F5B45"/><line x1="92" y1="${yg + 14}" x2="268" y2="${yd + 14}" stroke="#23324A" stroke-width="7" stroke-linecap="round"/><circle cx="180" cy="110" r="9" fill="#F2B33D"/>${plateau(92, yg, g)}${plateau(268, yd, poids(268, yd, droite))}`;
}

export function retirer(e,n){if(![1,5,10].includes(n)||n>e.gauche)return null;return {...e,gauche:e.gauche-n,droite:e.droite-n};}
export function valeurBoite(e){return (e.droite-e.gauche)/e.boites;}
export default {
  id: 'balance-inconnue',
  async creer(api) {
    const { hud,THREE,scene } = api;
    const m = await creerPanneau(api, { ami: ['animal', 'blaireau', 1], sol: '#2864B7', haut: 43 });
    // Atelier de pesée : table de bois, poids étalons et balance physique au fond.
    const mat=c=>new THREE.MeshLambertMaterial({color:c});const bloc=(w,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,p),mat(c));o.position.set(x,y,z);scene.add(o);return o;};
    bloc(6.5,3.2,.15,'#DCE5E9',0,1.6,-1.5);for(let i=0;i<7;i++)bloc(.095,3,.06,'#B3C4CC',-2.8+i*.9,1.5,-1.38);bloc(3.9,.13,.7,'#A98256',0,.95,-1.1);for(const x of [-1.6,1.6])bloc(.18,.88,.2,'#8F704E',x,.46,-1.12);
    const socle=new THREE.Mesh(new THREE.ConeGeometry(.38,.76,4),mat('#426B76'));socle.position.set(0,1.4,-1.1);scene.add(socle);const balancier=bloc(2.4,.09,.13,'#23324A',0,1.87,-1.07);for(const x of [-1.15,1.15]){bloc(.04,.48,.04,'#23324A',x,1.61,-1.07);bloc(.83,.1,.4,'#C5A26F',x,1.36,-1.07);}
    window.__balance={phase:'intro'};
    const entre = (a, b) => a + api.hasard(b - a + 1);
    const manches = [[1, entre(4, 9), entre(3, 9)], [1, entre(11, 18), entre(12, 19)], [1, entre(21, 38), entre(21, 29)], [2, entre(3, 6), entre(2, 5)], [2, entre(7, 12), entre(11, 14)]];
    const ecrire = (e) => { const x = e.boites === 2 ? '? + ?' : '?'; return `${x}${e.gauche ? ` + ${e.gauche}` : ''} = ${e.droite}`; };

    return m.lancer(async () => {
      hud.consigne('Le nombre mystère');
      hud.question('La balance est en équilibre. Enlève la même chose des deux côtés pour laisser les boîtes seules.');
      await m.bouton1('Commencer');
      for (const [i, [boites, x, plus]] of manches.entries()) {
        const e = { boites, gauche: plus, droite: boites * x + plus };
        const depart = ecrire(e);
        let bien = true;const retirees=[];
        window.__balance={phase:"retirer",i,e:{...e},x,retirees:[...retirees]};
        hud.consigne(`Boîte ${i + 1} / ${manches.length}`);
        hud.question(`${depart}. Combien enlever de chaque côté ?`);
        const montrer = () => {window.__balance={phase:'retirer',i,e:{...e},x,retirees:[...retirees]};m.panneau(dessin('0 0 360 172', balance(e)) + `<div class="carte" style="flex:none;padding:5px;font-size:15px">${retirees.length?'Retiré de chaque côté : '+retirees.reduce((a,b)=>a+b,0)+' (dernier −'+retirees.at(-1)+')':'Même retrait des deux côtés'}</div>` + boutons([[10, '− 10<small>des deux côtés</small>'], [5, '− 5<small>des deux côtés</small>'], [1, '− 1<small>des deux côtés</small>']], { hauteur: 78, taille: 25 }));};
        montrer();
        while (e.gauche) {
          const suivant = [10, 5, 1].find((n) => n <= e.gauche);
          const n = Number(await m.clic(null, String(suivant)));
          const prochain=retirer(e,n);if (!prochain) { bien = false; m.verdict(false, `Il n’y a que ${e.gauche} à gauche : tu ne peux pas enlever ${n}.`); continue; }
          Object.assign(e,prochain);retirees.push(n);
          montrer();
          hud.question(`${ecrire(e)}. La balance reste en équilibre.`);
        }
        hud.question(boites === 2 ? `Deux boîtes pareilles valent ${e.droite}. Et une seule ?` : 'La boîte est seule ! Que contient-elle ?');
        window.__balance={phase:"valeur",i,e:{...e},x,retirees:[...retirees]};
        const choix = [...new Set([x, boites * x + plus, plus, 2 * x, x + 1, x + 2])].slice(0, 3);
        m.panneau(dessin('0 0 360 172', balance(e)) + boutons(api.melanger(choix).map((v) => [`v${v}`, String(v)]), { hauteur: 78, taille: 30 }));
        const juste = await m.reponse(`v${x}`, (k) => {
          const v = Number(k.slice(1));
          m.zone.querySelector('svg').innerHTML = balance(e, boites * v > e.droite ? 12 : -12);balancier.rotation.z=boites*v>e.droite?.13:-.13;
          return `Avec ${v}, la balance penche. ${boites === 2 ? `Partage ${e.droite} en deux.` : 'Regarde l’autre plateau.'}`;
        });
        m.zone.querySelector('svg').innerHTML = balance(e);balancier.rotation.z=0;
        m.verdict(true, `On vérifie : ${depart.replaceAll('?', x)}. C’est juste !`);
        m.manche(bien && juste, manches.length);
        await api.attendre(2.8);
      }
      m.finir(m.etoiles(manches.length), `Tu as ouvert ${m.points()} boîtes sur ${manches.length} du premier coup.`, 'Pour trouver un nombre caché, fais la même chose des deux côtés.');
    });
  },
};
