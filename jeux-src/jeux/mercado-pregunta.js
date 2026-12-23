// Jeu — El mercado (espagnol CM2, « acheter »). On demande poliment, on comprend le prix, on paie.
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
    const clients = api.melanger(PRODUITS).slice(0, 3), prix = api.melanger([3, 4, 6, 7, 8, 9]), TOTAL = 9;
    const bulle = (es, fr = '') => `<div class="carte" style="flex:1;display:flex;flex-direction:column;justify-content:center;font-size:25px"><b style="color:#D2600F">${es}</b><small style="font-size:17px">${fr}</small></div>`;
    return m.lancer(async () => {
      hud.consigne('El mercado');
      hud.question('¡Hola! Au marché, on demande poliment, on écoute le prix, puis on paie.');
      await m.bouton1('¡Vamos!');
      for (const [i, produit] of clients.entries()) {
        const [fr, es, pluriel] = produit, euros = prix[i];
        hud.consigne(`Achat ${i + 1} / ${clients.length}`);
        hud.question(`Le vendeur te parle. Tu veux ${fr}.`);
        const autres = api.melanger(PRODUITS.filter((p) => p !== produit)).slice(0, 2);
        m.panneau(bulle('¡Hola! ¿Qué quieres?', 'Que veux-tu ?') + boutons(api.melanger([[`p${es}`, es], ...autres.map((p) => [`p${p[1]}`, p[1]])]).map(([k, t]) => [k, `Quisiera ${t}, por favor.`]), { colonnes: 1, hauteur: 56, taille: 18 }));
        m.manche(await m.reponse(`p${es}`, (k) => `« ${k.slice(1)} », c’est ${PRODUITS.find((p) => p[1] === k.slice(1))[0]}.`), TOTAL);
        m.verdict(true, `« Quisiera ${es} » : je voudrais ${fr}.`);
        await api.attendre(2.2);

        hud.question('Demande le prix.');
        m.panneau(bulle('¡Muy bien!', 'Très bien !') + boutons(api.melanger([['bon', `¿Cuánto cuestan ${pluriel}?`], ['algo', '¿Algo más?'], ['nada', 'Nada más, gracias.']]), { colonnes: 1, hauteur: 56, taille: 19 }));
        m.manche(await m.reponse('bon', (k) => (k === 'algo' ? '« ¿Algo más? » : le vendeur demande « autre chose ? ».' : '« Nada más, gracias » veut dire « rien d’autre, merci ».')), TOTAL);
        m.verdict(true, '« ¿Cuánto cuestan? » : combien coûtent-ils ? On l’utilise pour plusieurs choses.');
        await api.attendre(2.2);

        let somme = 0, bien = true;
        hud.question('Lis bien le prix : combien dois-tu payer ?');
        const montrer = () => m.panneau(bulle(`Son ${NOMBRES[euros]} euros.`, `Dans ta main : ${somme} €`) + boutons([['1', '+ 1 €', '#A97400'], ['2', '+ 2 €', '#A97400'], ['5', '+ 5 €', '#0E7490']], { hauteur: 62, taille: 23 }) + boutons([['vide', 'Recommencer', '#6B7480'], ['payer', 'Pagar', '#2E8B57']], { hauteur: 62, taille: 21 }));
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
          somme = k === 'vide' ? 0 : Math.min(20, somme + Number(k));
          montrer();
        }
        m.manche(bien, TOTAL);
        m.verdict(true, `¡Gracias! ${NOMBRES[euros]} euros, c’est ${euros} €.`);
        await api.attendre(2.4);
      }
      m.finir(m.etoiles(TOTAL), `${m.points()} bonnes réponses sur ${TOTAL} du premier coup. ¡Adiós!`, '« Quisiera… por favor » : je voudrais… s’il vous plaît. C’est poli !');
    });
  },
};
