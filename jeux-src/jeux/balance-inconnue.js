// Jeu — La balance du nombre mystère (maths CM1 à 6e). On enlève la même chose des deux côtés.
import { creerPanneau, dessin, boutons } from '../panneau.js';

function balance({ boites, gauche, droite }, penche = 0) {
  const plateau = (x, y, corps) => `<path d="M${x - 78} ${y}h156l-16 14h-124z" fill="#D2600F"/>${corps}`;
  const caisse = (x, y) => `<rect x="${x - 21}" y="${y - 44}" width="42" height="42" rx="6" fill="#7754BC"/><text x="${x}" y="${y - 14}" font-size="26" font-weight="800" fill="#fff">?</text>`;
  const poids = (x, y, n) => (n ? `<rect x="${x - 27}" y="${y - 40}" width="54" height="38" rx="9" fill="#23324A"/><text x="${x}" y="${y - 13}" font-size="24" font-weight="800" fill="#fff">${n}</text>` : '');
  const yg = 96 + penche, yd = 96 - penche;
  const g = boites === 2 ? caisse(42, yg) + caisse(88, yg) + poids(140, yg, gauche) : caisse(66, yg) + poids(120, yg, gauche);
  return `<path d="M180 88L150 168h60z" fill="#1F5B45"/><line x1="92" y1="${yg + 14}" x2="268" y2="${yd + 14}" stroke="#23324A" stroke-width="7" stroke-linecap="round"/><circle cx="180" cy="110" r="9" fill="#F2B33D"/>${plateau(92, yg, g)}${plateau(268, yd, poids(268, yd, droite))}`;
}

export default {
  id: 'balance-inconnue',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['animal', 'blaireau', 1], sol: '#2864B7', haut: 43 });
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
        let bien = true;
        hud.consigne(`Boîte ${i + 1} / ${manches.length}`);
        hud.question(`${depart}. Combien enlever de chaque côté ?`);
        const montrer = () => m.panneau(dessin('0 0 360 172', balance(e)) + boutons([[10, '− 10<small>des deux côtés</small>'], [5, '− 5<small>des deux côtés</small>'], [1, '− 1<small>des deux côtés</small>']], { hauteur: 78, taille: 25 }));
        montrer();
        while (e.gauche) {
          const suivant = [10, 5, 1].find((n) => n <= e.gauche);
          const n = Number(await m.clic(null, String(suivant)));
          if (n > e.gauche) { bien = false; m.verdict(false, `Il n’y a que ${e.gauche} à gauche : tu ne peux pas enlever ${n}.`); continue; }
          e.gauche -= n; e.droite -= n;
          montrer();
          hud.question(`${ecrire(e)}. La balance reste en équilibre.`);
        }
        hud.question(boites === 2 ? `Deux boîtes pareilles valent ${e.droite}. Et une seule ?` : 'La boîte est seule ! Que contient-elle ?');
        const choix = [...new Set([x, boites * x + plus, plus, 2 * x, x + 1, x + 2])].slice(0, 3);
        m.panneau(dessin('0 0 360 172', balance(e)) + boutons(api.melanger(choix).map((v) => [`v${v}`, String(v)]), { hauteur: 78, taille: 30 }));
        const juste = await m.reponse(`v${x}`, (k) => {
          const v = Number(k.slice(1));
          m.zone.querySelector('svg').innerHTML = balance(e, boites * v > e.droite ? 12 : -12);
          return `Avec ${v}, la balance penche. ${boites === 2 ? `Partage ${e.droite} en deux.` : 'Regarde l’autre plateau.'}`;
        });
        m.zone.querySelector('svg').innerHTML = balance(e);
        m.verdict(true, `On vérifie : ${depart.replaceAll('?', x)}. C’est juste !`);
        m.manche(bien && juste, manches.length);
        await api.attendre(2.8);
      }
      m.finir(m.etoiles(manches.length), `Tu as ouvert ${m.points()} boîtes sur ${manches.length} du premier coup.`, 'Pour trouver un nombre caché, fais la même chose des deux côtés.');
    });
  },
};
