// Jeu — Le marché des pourcentages (maths 6e, « Pourcentages »). On coupe en parts, puis on calcule.
import { creerPanneau, dessin, boutons } from '../panneau.js';

const PARTS = { 50: 2, 25: 4, 10: 10 };
const NOM = { 2: 'la moitié', 4: 'le quart', 10: 'le dixième' };

function barre(total, parts, pris, unite) {
  const l = 340 / parts;
  let s = `<text x="180" y="24" font-size="20" font-weight="700" fill="#23324A">100 % = ${total} ${unite}</text>`;
  for (let i = 0; i < parts; i++) s += `<rect x="${10 + i * l}" y="40" width="${l}" height="62" fill="${i < pris ? '#F2B33D' : '#DCEBFA'}" stroke="#23324A" stroke-width="2"/>`;
  return `${s}<rect x="10" y="40" width="340" height="62" rx="4" fill="none" stroke="#23324A" stroke-width="3"/>`;
}

export default {
  id: 'marche-pourcentages',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'panier', 1], sol: '#2E8B57', haut: 38 });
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
        const parts = PARTS[p], part = total / parts, bon = remise ? total - part : part;
        hud.consigne(`Client ${i + 1} / ${CLIENTS.length}`);
        hud.question(demande(total));
        m.panneau(dessin('0 0 360 116', barre(total, 1, 0, unite)) + boutons([[2, 'Couper<small>en 2</small>'], [4, 'Couper<small>en 4</small>'], [10, 'Couper<small>en 10</small>']], { hauteur: 84 }));
        const un = await m.reponse(String(parts), () => `${p} %, c’est ${NOM[parts]} : combien de parts égales faut-il ?`);
        const choix = new Set([bon, remise ? part : total - part, total - p, p]);
        for (let n = 1; choix.size < 4; n++) choix.add(bon + n * 5);
        const quatre = [bon, ...[...choix].filter((x) => x !== bon && x > 0).slice(0, 3)];
        hud.question(remise ? `La remise est ${NOM[parts]} de ${total} €. Il reste à payer…` : `Une part, c’est ${total} ÷ ${parts}. Combien de ${unite} ?`);
        m.panneau(dessin('0 0 360 116', barre(total, parts, 1, unite)) + boutons(api.melanger(quatre).map((x) => [`r${x}`, `${x} ${unite === '€' ? '€' : ''}`]), { hauteur: 84, taille: 27 }));
        const deux = await m.reponse(`r${bon}`, (k) => (remise && k === `r${part}` ? `${part} €, c’est la remise. Enlève-la du prix !` : `${total} ÷ ${parts} = ${part}.${remise ? ` Puis ${total} − ${part}.` : ''}`));
        m.verdict(true, remise ? `${total} − ${part} = ${bon} €. Merci !` : `${p} % de ${total}, c’est ${total} ÷ ${parts} = ${bon}.`);
        m.manche(un && deux, CLIENTS.length);
        await api.attendre(2.6);
      }
      m.finir(m.etoiles(CLIENTS.length), `Tu as servi ${m.points()} clients sur ${CLIENTS.length} du premier coup.`, 'Un pourcentage est toujours un pourcentage de quelque chose.');
    });
  },
};
