// Jeu — Le marché des pourcentages (maths 6e, « Pourcentages »). On coupe en parts, puis on calcule.
import { creerPanneau, dessin, boutons } from '../panneau.js';

export const PARTS = { 50: 2, 25: 4, 10: 10 };
const NOM = { 2: 'la moitié', 4: 'le quart', 10: 'le dixième' };

export function barre(total, parts, pris, unite, remise=false) {
  const l = 340 / parts;
  let s = `<text x="180" y="24" font-size="20" font-weight="700" fill="#23324A">100 % = ${total} ${unite}</text>`;
  for (let i = 0; i < parts; i++) s += `<rect x="${10 + i * l}" y="40" width="${l}" height="62" fill="${i < pris ? '#F2B33D' : '#DCEBFA'}" stroke="#23324A" stroke-width="2"/>`;
  return `${s}<rect x="10" y="40" width="340" height="62" rx="4" fill="none" stroke="#23324A" stroke-width="3"/>${pris?`<text x="16" y="123" text-anchor="start" font-size="14" font-weight="700" fill="#9C5C00">${remise?'■ Remise':'■ Part demandée'}</text>${remise?'<text x="344" y="123" text-anchor="end" font-size="14" font-weight="700" fill="#2864B7">■ Reste à payer</text>':''}`:''}`;
}

export function calculPourcentage(p,total,remise=false){const parts=PARTS[p],part=total/parts;return {parts,part,bon:remise?total-part:part};}
export function choixPourcentage(p,total,remise,melange){const {part,bon}=calculPourcentage(p,total,remise);const n=[...new Set([bon,remise?part:total-part,total-p,p,bon+5,bon-5,bon+1,bon-1,Math.floor(total/2),total])].filter(x=>x>0&&x<=total);return melange([bon,...n.filter(x=>x!==bon).slice(0,3)]);}
export default {
  id: 'marche-pourcentages',
  async creer(api) {
    const { hud,THREE,scene } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'panier', 1], sol: '#2E8B57', haut: 38 });
    // Étal couvert : auvent rayé, cagettes au fond et enseigne fictive des pourcentages.
    const mat=c=>new THREE.MeshLambertMaterial({color:c});const bloc=(w,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,p),mat(c));o.position.set(x,y,z);scene.add(o);return o;};
    bloc(6,2.8,.15,'#E8D8B9',0,1.4,-1.5);for(let i=0;i<10;i++)bloc(.58,.2,.53,i%2?'#F3E4C5':'#3A8D64',-2.6+i*.58,2.85,-1.23);for(const x of [-2.4,2.4]){bloc(.13,2.8,.15,'#8E6843',x,1.4,-1.2);for(let i=0;i<3;i++){bloc(.65,.26,.38,'#AA7C4F',x,.25+i*.31,-1.07);}}
    const tc=document.createElement('canvas');tc.width=512;tc.height=96;const tg=tc.getContext('2d');tg.fillStyle='#2D6955';tg.fillRect(0,0,512,96);tg.fillStyle='#FFF8EC';tg.textAlign='center';tg.font='bold 34px sans-serif';tg.fillText('MARCHÉ · PRIX FICTIFS',256,62);const tt=new THREE.CanvasTexture(tc);tt.colorSpace=THREE.SRGBColorSpace;const p=new THREE.Mesh(new THREE.PlaneGeometry(3,.56),new THREE.MeshBasicMaterial({map:tt}));p.position.set(0,2.3,-1.15);scene.add(p);window.__pourcentages={phase:'intro'};
    const [a, b, c] = [api.melanger([40, 60, 80]), api.melanger([20, 40, 80]), api.melanger([30, 50, 70])];
    // pourcentage, total, unité, demande du client, remise (on paie le reste)
    const CLIENTS = [
      [50, a[0], 'pommes', (t) => `Je voudrais 50 % de tes ${t} pommes.`],
      [10, c[0], 'fraises', (t) => `Garde-moi 10 % de tes ${t} fraises.`],
      [25, b[0], 'citrons', (t) => `Je prends 25 % de tes ${t} citrons.`],
      [10, a[1], '€', (t) => `Ce panier coûte ${t} €, avec 10 % de remise. Combien je paie ?`, true],
      [50, c[1], '€', (t) => `Ce chapeau coûte ${t} €, avec 50 % de remise. Combien je paie ?`, true],
      [25, a[2], '€', (t) => `Ce sac coûte ${t} €, avec 25 % de remise. Combien je paie ?`, true],
    ];
    return m.lancer(async () => {
      hud.consigne('Le marché des pourcentages');
      hud.question('50 %, c’est la moitié. 25 %, c’est le quart. 10 %, c’est le dixième.');
      await m.bouton1('Ouvrir le marché');
      for (const [i, [p, total, unite, demande, remise]] of CLIENTS.entries()) {
        const {parts,part,bon}=calculPourcentage(p,total,remise);window.__pourcentages={phase:"couper",i,p,total,parts,part,bon,remise:!!remise};
        hud.consigne(`Client ${i + 1} / ${CLIENTS.length}`);
        hud.question(demande(total));
        m.panneau(dessin('0 0 360 116', barre(total, 1, 0, unite)) + boutons([[2, 'Couper<small>en 2</small>'], [4, 'Couper<small>en 4</small>'], [10, 'Couper<small>en 10</small>']], { hauteur: 84 }));
        const un = await m.reponse(String(parts), () => `${p} %, c’est ${NOM[parts]} : combien de parts égales faut-il ?`);
        const quatre=choixPourcentage(p,total,!!remise,api.melanger);window.__pourcentages.phase='calcul';window.__pourcentages.choix=quatre;
        hud.question(remise ? `La remise est ${NOM[parts]} de ${total} €. Il reste à payer…` : `Une part, c’est ${total} ÷ ${parts}. Combien de ${unite} ?`);
        m.panneau(dessin('0 0 360 138', barre(total, parts, 1, unite,remise)) + boutons(quatre.map((x) => [`r${x}`, `${x} ${unite === '€' ? '€' : ''}`]), { hauteur: 84, taille: 27 }));
        const deux = await m.reponse(`r${bon}`, (k) => (remise && k === `r${part}` ? `${part} €, c’est la remise. Enlève-la du prix !` : `${total} ÷ ${parts} = ${part}.${remise ? ` Puis ${total} − ${part}.` : ''}`));
        m.verdict(true, remise ? `${total} − ${part} = ${bon} €. Merci !` : `${p} % de ${total}, c’est ${total} ÷ ${parts} = ${bon}.`);
        m.manche(un && deux, CLIENTS.length);
        await api.attendre(2.6);
      }
      m.finir(m.etoiles(CLIENTS.length), `Tu as servi ${m.points()} clients sur ${CLIENTS.length} du premier coup.`, 'Un pourcentage est toujours un pourcentage de quelque chose.');
    });
  },
};
