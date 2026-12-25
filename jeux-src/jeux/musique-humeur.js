// Jeu — La musique et l'humeur (musique, « La musique au cinéma »). L'enfant choisit la musique qui va avec une scène,
// puis règle lui-même la vitesse et la force. Les courts morceaux sont joués avec les instruments de l'application.
import { creerMusique } from '../musique.js';

const P = (s) => s.split(' ').map((n) => (n === '.' ? null : n.split('+').map((x) => (/^[a-z-]+\d$/.test(x) ? `instruments/piano-${x}` : `instruments/${x}`))));
const X = (s) => s.split(' ').map((n) => (n === '.' ? null : n.split('+').map((x) => (/\d$/.test(x) ? `instruments/xylophone-${x}` : `instruments/batterie-${x}`))));
export const MUSIQUES = {
  berceuse: { notes: P('mi4 do4 mi4 sol4 . mi4 do4'), pas: 0.62, gain: 0.45, dit: 'lente et douce' },
  fete: { notes: X('do5+grosse-caisse mi5 sol5+caisse-claire mi5 do6+grosse-caisse sol5 mi5+caisse-claire sol5 do6+cymbale'), pas: 0.22, gain: 0.9, dit: 'rapide et joyeuse' },
  triste: { notes: P('la4 sol4 fa4 . mi4 re4 .'), pas: 0.75, gain: 0.55, dit: 'lente, et en mineur' },
  mystere: { notes: P('do4 do-diese4 do4 do-diese4 do4+batterie-tom-grave do-diese4 do4+batterie-tom-grave do-diese4'), pas: 0.42, gain: 0.6, dit: 'grave, avec deux notes qui se frottent' },
  fanfare: { notes: X('do5+grosse-caisse caisse-claire mi5+grosse-caisse caisse-claire sol5+grosse-caisse caisse-claire do6+grosse-caisse+cymbale .'), pas: 0.42, gain: 1, dit: 'forte et bien marquée' },
  course: { notes: P('do4 re4 mi4 fa4 sol4 fa4 mi4 re4 do4 re4 mi4 fa4 sol4 la4 si4 do5'), pas: 0.15, gain: 0.8, dit: 'très rapide' },
};
export const SCENES = [
  ['Le petit hérisson s’endort.', 'berceuse', 'fanfare'], ['C’est la fête au village !', 'fete', 'triste'],
  ['Le blaireau a perdu son doudou.', 'triste', 'fete'], ['Qui marche là, dans le noir ?', 'mystere', 'fete'],
  ['Le défilé passe dans la rue.', 'fanfare', 'berceuse'], ['Le lapin file à toute vitesse !', 'course', 'berceuse'],
];
export const REGLAGES = [
  ['Une tortue se promène sans bruit.', 'lent', 'doux'], ['Des chevaux galopent, tout près !', 'vite', 'fort'],
  ['Une souris file sur la pointe des pieds.', 'vite', 'doux'], ['Un gros ours marche à pas lourds.', 'lent', 'fort'],
];

export default {
  id: 'musique-humeur',
  async creer(api) {
    const { hud,THREE,scene } = api;
    const m = await creerMusique(api, { ami: ['animal', 'herisson', 0.9], sol: '#C0392B' });
    await m.charger([...new Set(Object.values(MUSIQUES).flatMap((x) => x.notes.flat()).filter(Boolean))]);
    // Studio de cinéma : rideaux en relief, clap, deux projecteurs et témoin d'écoute.
    const mat=c=>new THREE.MeshLambertMaterial({color:c});const bloc=(w,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,p),mat(c));o.position.set(x,y,z);scene.add(o);return o;};
    bloc(6,3.55,.14,'#30364D',0,1.78,-1.5);for(let i=0;i<14;i++){const x=-3+i*.46;const o=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,3.35,12),mat(i%2?'#7B2337':'#9C3546'));o.position.set(x,1.68,-1.35);scene.add(o);}bloc(6,.22,.35,'#D8A75A',0,3.5,-1.25);
    const clap=bloc(.88,.55,.13,'#23324A',0,2.35,-1.03);for(let i=0;i<5;i++){const o=bloc(.13,.13,.025,i%2?'#23324A':'#FFF8EC',-.36+i*.18,2.62,-.94);o.rotation.z=.35;}
    const voyants=[-1.6,1.6].map(x=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),mat('#84939B'));o.position.set(x,2.38,-1.02);scene.add(o);return o;});
    let ecoute = 0;const actifs=[];const stopper=()=>{ecoute++;actifs.splice(0).forEach(s=>s.arreter(.08));voyants.forEach(v=>v.material.color.set('#84939B'));};window.__humeur={phase:'intro'};
    /** Joue un morceau ; un autre morceau lancé entre-temps l'arrête. */
    const entendre = async ({ notes, pas, gain }) => {
      stopper();const moi=ecoute;
      for (const n of notes) {
        if (moi !== ecoute || api.etat.fini) return;
        for (const x of n || []) actifs.push(m.jouer(x, { gain }));
        await api.attendre(pas);
      }
      if(moi===ecoute)return true;return false;
    };

    const partie = async () => {
      hud.consigne('Tu fais la musique du film');
      hud.question('Une musique peut suggérer une humeur. Écoute les deux propositions avant de choisir celle qui correspond à l’intention de la scène !');
      await m.bouton1('Action !', '#C0392B');
      let justes = 0;
      for (const [i, [scene, bon, autre]] of SCENES.entries()) {
        const [a, b] = api.melanger([bon, autre]);
        hud.consigne(`Scène ${i + 1} / 10`);window.__humeur={phase:'choix',i,a,b,bon,entendus:[]};
        hud.question(scene);
        m.panneau(`<div class="rang"><button class="mb" style="--c:#2864B7" data-k="e-${a}">Écouter<small>musique A</small></button><button class="mb" style="--c:#7754BC" data-k="e-${b}">Écouter<small>musique B</small></button></div><div class="rang"><button class="mb grand" style="--c:#2E8B57" data-k="${a}" disabled>Je prends A</button><button class="mb grand" style="--c:#2E8B57" data-k="${b}" disabled>Je prends B</button></div>`);
        let premier = true;
        for (;;) {
          const k = await m.clic(null, m.bouton(bon).disabled ? `e-${m.bouton(autre).dataset.vu ? bon : autre}` : bon);
          if (k.startsWith('e-')) {
            const cle=k.slice(2);m.zone.querySelectorAll('button').forEach(b=>b.disabled=true);
            const j=cle===a?0:1;hud.question(`${scene} · Écoute ${j===0?'A':'B'}…`);
            const lecture=entendre(MUSIQUES[cle]);voyants[j].material.color.set('#F2B33D');await lecture;
            m.bouton(cle).dataset.vu=1;window.__humeur.entendus=[a,b].filter(x=>m.bouton(x).dataset.vu);voyants[j].material.color.set('#2E8B57');
            m.bouton('e-'+a).disabled=false;m.bouton('e-'+b).disabled=false;const vus=m.bouton(a).dataset.vu&&m.bouton(b).dataset.vu;
            m.bouton(a).disabled=!vus||!!m.bouton(a).dataset.non;m.bouton(b).disabled=!vus||!!m.bouton(b).dataset.non;hud.question(scene);

            continue;
          }
          if (k === bon) break;
          premier = false;
          m.bouton(k).disabled = true; m.bouton(k).dataset.non = 1;
          m.verdict(false, `${scene} Cette musique est ${MUSIQUES[k].dit}. Écoute l’autre.`);
        }
        stopper();
        if (premier) hud.score(++justes);
        hud.temps((i + 1) / 10);
        m.verdict(true, `La musique est ${MUSIQUES[bon].dit} : elle va bien avec la scène.`);
        await api.attendre(2.4);
      }
      for (const [i, [scene, tempo, force]] of REGLAGES.entries()) {
        hud.consigne(`Scène ${i + 7} / 10`);window.__humeur={phase:'reglages',i,tempo,force,t:null,f:null};
        hud.question(`${scene} Règle la musique.`);
        let t = null, f = null;
        const dessiner = () => m.panneau(`${[['lent', 'Lente', 'vite', 'Rapide', t], ['doux', 'Douce', 'fort', 'Forte', f]].map(([a, A, b, B, v], j) => `<div class="rang">${[[a, A], [b, B]].map(([k, n]) => `<button class="mb grand${v === k ? ' choisi' : ''}" style="--c:${v === k ? ['#2864B7', '#7754BC'][j] : '#6b7688'}" data-k="${k}">${n}</button>`).join('')}</div>`).join('')}<div class="rang" style="flex:none;height:66px"><button class="mb" style="--c:#2E8B57" data-k="ok" ${t && f ? '' : 'disabled'}>C’est la bonne musique</button></div>`);
        dessiner();
        let premier = true;
        for (;;) {
          const k = await m.clic(null, t !== tempo ? tempo : f !== force ? force : 'ok');
          if (k === 'ok') {
            if (t === tempo && f === force) break;
            premier = false;
            m.verdict(false, `${scene} ${t !== tempo ? (tempo === 'lent' ? 'Il avance lentement : ralentis.' : 'Ça va vite : accélère.') : (force === 'doux' ? 'On ne fait pas de bruit : joue plus doux.' : 'On l’entend de loin : joue plus fort.')}`);
            continue;
          }
          if (k === 'lent' || k === 'vite') t = k; else f = k;window.__humeur.t=t;window.__humeur.f=f;
          dessiner();
          entendre({ notes: P('do4 mi4 sol4 mi4 do4 mi4 sol4 do5'), pas: t === 'vite' ? 0.17 : 0.5, gain: f === 'fort' ? 1 : f === 'doux' ? 0.22 : 0.55 }).catch(console.error);
        }
        stopper();
        if (premier) hud.score(++justes);
        hud.temps((i + 7) / 10);
        m.verdict(true, 'La vitesse s’appelle le tempo, la force s’appelle l’intensité.');
        await api.attendre(2.2);
      }
      stopper();window.__humeur={phase:"fin"};m.finir(justes >= 8 ? 3 : justes >= 5 ? 2 : 1, `Tu as bien choisi ${justes} musiques sur 10 du premier coup.`, 'Au cinéma, la musique nous aide à sentir ce que vivent les personnages.');
    };
    return m.lancer(partie);
  },
};
