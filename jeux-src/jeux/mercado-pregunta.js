// Jeu — El mercado (espagnol CM2, « acheter »). On demande poliment, on comprend le prix, on paie.
import { niveau, direEs, cleEs } from '../langues.js';
import { creerPanneau, boutons } from '../panneau.js';

const NOMBRES = { 2: 'dos', 3: 'tres', 4: 'cuatro', 5: 'cinco', 6: 'seis', 7: 'siete', 8: 'ocho', 9: 'nueve', 10: 'diez' };
const PRODUITS = [
  ['un kilo d’oranges', 'un kilo de naranjas', 'las naranjas'], ['un kilo de tomates', 'un kilo de tomates', 'los tomates'], ['un kilo de bananes', 'un kilo de plátanos', 'los plátanos'],
  ['un kilo de fraises', 'un kilo de fresas', 'las fresas'], ['un kilo de citrons', 'un kilo de limones', 'los limones'],
];

export default {
  id: 'mercado-pregunta',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'fraise', 0.9], sol: '#D2600F', haut: 50 });
    const {THREE,scene}=api;
    // Cagettes et fruits colorés, sans substituer les assets de personnages.
    const mat=color=>new THREE.MeshLambertMaterial({color});const bois=mat('#C49569');
    const poser=(geo,ma,x,y,z)=>{const o=new THREE.Mesh(geo,ma);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o;};
    for(let i=0;i<2;i++){const x=i?1.8:-1.8;poser(new THREE.BoxGeometry(.6,.30,.40),bois,x,.19,-.74);for(let j=0;j<3;j++)poser(new THREE.SphereGeometry(.12,12,8),mat(i?'#F0CA41':'#D46137'),x+(j-1)*.18,.41,-.74);}
    const clients = api.melanger(PRODUITS).slice(0, 3), prix = api.melanger([3, 4, 6, 7, 8, 9]), TOTAL = 9;
    const bulle = (es, fr = '', lu = es) => `<div class="carte" data-son="${cleEs(es)}" style="cursor:pointer;flex:1;display:flex;flex-direction:column;justify-content:center;font-size:25px"><b style="color:#D2600F">🔊 ${lu}</b><small style="font-size:17px">${fr}</small></div>`;
    // CP au CE2 : le français sous chaque phrase ; CM1 : moins d'aide ; CM2 et 6e : on comprend le prix à l'oreille
    const niv = niveau(api), aide = (fr) => (niv >= 4 ? '' : fr), sousTitre = (es, fr) => (niv && niv < 4 ? `${es}<br><small>${fr}</small>` : es);
    m.zone.addEventListener('pointerdown', (e) => { const c = e.target.closest('[data-son]'); if (c) api.ecouter(c.dataset.son); });
    return m.lancer(async () => {
      hud.consigne('El mercado');
      hud.question('¡Hola! Au marché, on demande poliment, on écoute le prix, puis on paie.');
      await m.bouton1('¡Vamos!');
      direEs(api, '¡Vamos!');
      await api.attendre(0.8);
      for (const [i, produit] of clients.entries()) {
        const [fr, es, pluriel] = produit, euros = prix[i];
        hud.consigne(`Achat ${i + 1} / ${clients.length}`);
        hud.question(`Le vendeur te parle. Tu veux ${fr}.`);
        const autres = api.melanger(PRODUITS.filter((p) => p !== produit)).slice(0, 2);
        direEs(api, '¡Hola! ¿Qué quieres?');
        m.panneau(bulle('¡Hola! ¿Qué quieres?', aide('Que veux-tu ?')) + boutons(api.melanger([[`p${es}`, es], ...autres.map((p) => [`p${p[1]}`, p[1]])]).map(([k, t]) => [k, sousTitre(`Quisiera ${t}, por favor.`, `Je voudrais ${PRODUITS.find((p) => p[1] === t)[0]}.`)]), { colonnes: 1, hauteur: 56, taille: 18 }));
        m.manche(await m.reponse(`p${es}`, (k) => `« ${k.slice(1)} », c’est ${PRODUITS.find((p) => p[1] === k.slice(1))[0]}.`), TOTAL);
        m.verdict(true, `« Quisiera ${es} » : je voudrais ${fr}.`);
        direEs(api, `Quisiera ${es}, por favor.`, 1.1);
        await api.attendre(4);

        hud.question('Demande le prix.');
        direEs(api, '¡Muy bien!');
        m.panneau(bulle('¡Muy bien!', aide('Très bien !')) + boutons(api.melanger([['bon', sousTitre(`¿Cuánto cuestan ${pluriel}?`, 'Combien coûtent-ils ?')], ['algo', sousTitre('¿Algo más?', 'Autre chose ?')], ['nada', sousTitre('Nada más, gracias.', 'Rien d’autre, merci.')]]), { colonnes: 1, hauteur: 56, taille: 19 }));
        m.manche(await m.reponse('bon', (k) => (k === 'algo' ? '« ¿Algo más? » : le vendeur demande « autre chose ? ».' : '« Nada más, gracias » veut dire « rien d’autre, merci ».')), TOTAL);
        m.verdict(true, '« ¿Cuánto cuestan? » : combien coûtent-ils ? On l’utilise pour plusieurs choses.');
        direEs(api, `¿Cuánto cuestan ${pluriel}?`, 1.1);
        await api.attendre(3.6);

        let somme = 0, bien = true;const pieces=[];
        hud.question(niv >= 5 ? 'Écoute bien le prix : combien dois-tu payer ?' : 'Lis bien le prix : combien dois-tu payer ?');
        direEs(api, `Son ${NOMBRES[euros]} euros.`);
        const montrer = () => m.panneau(bulle(`Son ${NOMBRES[euros]} euros.`, `Dans ta main : ${somme} €${niv && niv < 3 ? ` · ${NOMBRES[euros]} = ${euros}` : ''}<br><span style="display:inline-flex;flex-wrap:wrap;justify-content:center;gap:3px">${pieces.map(n=>`<span style="border:2px solid #A97400;background:#F7D577;color:#23324A;border-radius:50%;width:26px;height:26px;font-size:12px;line-height:22px">${n}€</span>`).join('')}</span>`, niv >= 5 ? '¿Cuánto es?' : undefined) + boutons([['1', '+ 1 €', '#A97400'], ['2', '+ 2 €', '#A97400'], ['5', '+ 5 €', '#0E7490']], { hauteur: 62, taille: 23 }) + boutons([['vide', 'Vider', '#6B7480'], ['retirer','Retirer','#7754BC'], ['payer', 'Pagar', '#2E8B57']], { hauteur: 53, taille: 16 }));
        const piece = () => { const d = euros - somme; if (d < 0) return 'vide'; return d === 0 ? 'payer' : String([5, 2, 1].find((n) => n <= d)); };
        montrer();
        for (;;) {
          const k = await m.clic(null, piece());
          if (k === 'payer') {
            if (somme === euros) break;
            bien = false;
            m.verdict(false, `« ${NOMBRES[euros]} », c’est ${euros}. Tu as ${somme} € dans la main.`);
            continue;
          }
          if(k==='vide')pieces.length=0;else if(k==='retirer')pieces.pop();else if(somme+Number(k)<=20)pieces.push(Number(k));somme=pieces.reduce((a,b)=>a+b,0);
          montrer();
        }
        m.manche(bien, TOTAL);
        direEs(api, '¡Gracias!', 1.1);
        m.verdict(true, `¡Gracias! ${NOMBRES[euros]} euros, c’est ${euros} €.`);
        await api.attendre(2.4);
      }
      m.finir(m.etoiles(TOTAL), `${m.points()} bonnes réponses sur ${TOTAL} du premier coup. ¡Adiós!`, '« Quisiera… por favor » : je voudrais… s’il vous plaît. C’est poli !');
    });
  },
};
