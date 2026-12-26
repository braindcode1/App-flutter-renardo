// Jeu — La dictée de rythmes (musique, « Mon premier rythme écrit »). Trois signes d'un temps chacun : la noire (un
// son), les deux croches (deux sons), le soupir (silence). On écoute, puis on écrit.
import { decorDictee } from '../decor-musique-studio.js';
import { creerMusique } from '../musique.js';

const trait = 'stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"';
const SIGNES = {
  noire: ['la noire', 'un son', `<ellipse cx="26" cy="50" rx="9" ry="7" transform="rotate(-20 26 50)" fill="currentColor"/><path d="M34 47V12" ${trait}/>`],
  croches: ['deux croches', 'deux sons', `<ellipse cx="14" cy="50" rx="8" ry="6" transform="rotate(-20 14 50)" fill="currentColor"/><ellipse cx="42" cy="50" rx="8" ry="6" transform="rotate(-20 42 50)" fill="currentColor"/><path d="M21 48V14M49 48V14" ${trait}/><path d="M19 14h32v8H19z" fill="currentColor"/>`],
  soupir: ['le soupir', 'silence', `<path d="M24 10l12 14c-8 7-6 11 2 20c-10-4-16 2-6 12" ${trait} stroke-width="5"/>`],
};
const dessin = (k, t = 60) => `<svg viewBox="0 0 60 64" width="${t}" height="${t}" aria-hidden="true">${SIGNES[k][2]}</svg>`;
const N = 'noire', C = 'croches', S = 'soupir';
const RYTHMES = [[N, N, N], [N, C, N], [C, C, N], [N, S, N, N], [C, N, C, N], [N, C, S, N], [C, C, N, S]];
const TEMPS = 0.8;

export default {
  id: 'dictee-rythmes',
  async creer(api) {
    const { hud } = api;
    const m = await creerMusique(api, { ami: ['objet', 'tambour', 1], sol: '#2864B7' });
    decorDictee(api);
    const PULSE = 'instruments/batterie-baguettes', COUP = 'instruments/batterie-caisse-claire';
    await m.charger([PULSE, COUP]);
    let ecrit = [], attendu = [];
    const dessiner = (allume = -1) => m.panneau(`<div class="rang" style="flex:1.1">${attendu.map((_, i) => `<div style="flex:1;display:grid;place-items:center;border-radius:18px;background:${i === allume ? '#FFE7D1' : '#FFF8EC'};color:#23324A;border:4px ${ecrit[i] ? 'solid #23324A' : 'dashed #9aa3b2'}">${ecrit[i] ? dessin(ecrit[i]) : ''}</div>`).join('')}</div>
<div class="rang" style="flex:1.4">${Object.entries(SIGNES).map(([k, [n, s]], i) => `<button class="mb" style="font-size:17px;--c:${['#C0392B', '#2864B7', '#7754BC'][i]}" data-k="${k}">${dessin(k, 48)}<br>${n}<small>${s}</small></button>`).join('')}</div>
<div class="rang" style="flex:none;height:60px"><button class="mb" style="--c:#E8731A" data-k="encore">Écouter</button><button class="mb" style="--c:#23324A" data-k="efface">Effacer 1</button></div>`);
    /** Joue un rythme : les baguettes marquent chaque temps, la caisse claire dit le rythme. */
    const entendre = async (r) => {
      api.jouer('Listening_Gesture');
      for (const [i, k] of r.entries()) {
        dessiner(i);
        m.jouer(PULSE, { gain: 0.35 });
        if (k !== S) m.jouer(COUP);
        await api.attendre(TEMPS / 2);
        if (k === C) m.jouer(COUP);
        await api.attendre(TEMPS / 2);
      }
      dessiner();
      api.jouer('Idle_11');
    };

    const partie = async () => {
      hud.consigne('Un signe = un temps');
      hud.question('Les baguettes marquent les temps. Écoute le tambour, puis écris le rythme.');
      await m.bouton1('Écouter');
      let justes=0;const studio={rythme:0,justes:0,positions:0};window.__dicteeStudio=studio;
      for (const [i, r] of RYTHMES.entries()) {
        attendu=r;ecrit=[];studio.rythme=i;studio.positions=0;
        hud.consigne(`Rythme ${i + 1} / ${RYTHMES.length} — ${r.length} temps`);
        hud.question('Écoute…');
        await entendre(r);
        hud.question('À toi d’écrire !');
        let premier = true;
        for (;;) {
          const k = await m.clic(null, r[ecrit.length]);
          if (k === 'encore') { await entendre(r); continue; }
          if(k==='efface'){ecrit.pop();studio.positions=ecrit.length;dessiner();continue;}
          ecrit.push(k);studio.positions=ecrit.length;hud.consigne(`Rythme ${i+1}/${RYTHMES.length} · ${ecrit.length}/${r.length} temps`);
          dessiner();
          if (ecrit.length < r.length) continue;
          const f = r.findIndex((x, j) => x !== ecrit[j]);
          if (f < 0) break;
          premier = false;
          m.verdict(false, `Au temps ${f + 1}, on entend ${SIGNES[r[f]][1] === 'silence' ? 'un silence' : SIGNES[r[f]][1]} : ce n’est pas ${SIGNES[ecrit[f]][0]}. Réécoute.`);
          await api.attendre(2.6);
          ecrit=ecrit.slice(0,f);studio.positions=ecrit.length;
          await entendre(r);
        }
        if(premier)hud.score(++justes);studio.justes=justes;
        hud.temps((i + 1) / RYTHMES.length);
        m.verdict(true, 'Le rythme est bien écrit !');
        await api.attendre(1.7);
      }
      m.finir(justes >= 6 ? 3 : justes >= 3 ? 2 : 1, `Tu as écrit ${justes} rythmes sur ${RYTHMES.length} du premier coup.`, 'La noire dure un temps, deux croches aussi, et le silence compte autant que les sons.');
    };
    return m.lancer(partie);
  },
};
