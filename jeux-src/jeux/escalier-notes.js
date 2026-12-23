// Jeu — L'escalier des notes (musique, « La portée et la clé de sol »). Renardeau monte ou descend selon la note
// entendue ; ensuite l'enfant pose la note sur la portée.
import { creerMusique, COULEUR_NOTE, nomNote } from '../musique.js';

const NOTES = ['do4', 're4', 'mi4', 'fa4', 'sol4'];
const OU = ['sous la portée, sur une petite ligne en plus', 'juste sous la première ligne', 'sur la première ligne, en bas', 'entre la première et la deuxième ligne', 'sur la deuxième ligne, là où s’enroule la clé de sol'];
const y = (i) => 90 - i * 10; // do = 90, ré = 80 … ; lignes à 70, 50, 30, 10, -10

export default {
  id: 'escalier-notes',
  async creer(api) {
    const { hud, THREE, scene, renard } = api;
    const m = await creerMusique(api, { sol: '#2E8B57', cadre: { debout: [[0, 2.2, 7.6], [0, 0.15, 0]], couche: [[2.9, 2.6, 8.4], [2.9, 1.75, 0]] } });
    await m.charger(NOTES.map((n) => `instruments/piano-${n}`));
    const X = (i) => (i - 2) * 0.72, H = (i) => 0.24 * (i + 1);
    NOTES.forEach((n, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, H(i), 1), new THREE.MeshLambertMaterial({ color: COULEUR_NOTE[nomNote(n)] }));
      b.position.set(X(i), H(i) / 2, 0); b.castShadow = b.receiveShadow = true; scene.add(b);
    });
    renard.groupe.scale.setScalar(0.72);
    renard.groupe.rotation.y = 0;
    const poser = (i) => { renard.groupe.position.set(X(i), H(i), 0.1); };
    poser(0);
    const sauter = async (de, a) => {
      const pas = Math.sign(a - de);
      for (let i = de; i !== a; i += pas) {
        const p = renard.groupe.position;
        api.tween(p, { x: X(i + pas) }, 0.28, 'lineaire');
        await api.tween(p, { y: Math.max(H(i), H(i + pas)) + 0.25 }, 0.14);
        await api.tween(p, { y: H(i + pas) }, 0.14, 'lineaire');
      }
    };
    const note = (i) => m.jouer(`instruments/piano-${NOTES[i]}`);
    const portee = (posee = -1) => {
      const colonne = (i) => 88 + i * 38;
      const rond = (i, plein) => `<ellipse cx="${colonne(i)}" cy="${y(i)}" rx="13" ry="9.5" transform="rotate(-18 ${colonne(i)} ${y(i)})" fill="${plein ? COULEUR_NOTE[nomNote(NOTES[i])] : '#fff'}" stroke="#23324A" stroke-width="3" ${plein ? '' : 'stroke-dasharray="5 4"'}/>`;
      m.panneau(`<div class="carte" style="flex:1;padding:6px"><svg viewBox="0 -40 266 160" style="display:block;width:100%;height:100%">
${[70, 50, 30, 10, -10].map((l) => `<path d="M8 ${l}H258" stroke="#23324A" stroke-width="2.5"/>`).join('')}
<path d="M42 58c-11 0-13-15-1-17c17-3 23 18 8 27c-20 11-43-3-38-28c4-23 40-34 38-62c-2-15-16-12-16 8l14 100c2 16-20 18-20 4" transform="translate(4 0)" fill="none" stroke="#23324A" stroke-width="4.5" stroke-linecap="round"/>
<path d="M${colonne(0) - 20} 90h40" stroke="#23324A" stroke-width="2.5"/>${NOTES.map((_, i) => rond(i, i === posee)).join('')}${NOTES.map((_, i) => `<rect data-k="p${i}" x="${colonne(i) - 19}" y="-40" width="38" height="160" fill="transparent"/>`).join('')}</svg></div>`);
    };

    const partie = async () => {
      hud.consigne('L’escalier des notes');
      hud.question('Chaque marche est une note. Plus haut, c’est plus aigu !');
      await m.bouton1('Écouter les marches');
      m.panneau('');
      for (let i = 0; i < 5; i++) { if (i) { sauter(i - 1, i).catch(console.error); } note(i); await api.attendre(0.6); }
      await api.attendre(0.4);
      let ici = 4, justes = 0;
      for (const [j, a] of [0, 3, 1, 2, 4].entries()) {
        hud.consigne(`L’oreille : ${j + 1} / 5`);
        const jouer = async () => { hud.question('Écoute les deux notes…'); note(ici); await api.attendre(0.9); note(a); await api.attendre(0.7); hud.question('La deuxième note est…'); };
        m.panneau('');
        await jouer();
        m.panneau('<div class="rang" style="flex:none;height:64px"><button class="mb" style="--c:#E8731A" data-k="encore">Écouter encore</button></div><div class="rang"><button class="mb grand" style="--c:#2864B7" data-k="bas">Plus grave<small>il descend</small></button><button class="mb grand" style="--c:#7754BC" data-k="haut">Plus aiguë<small>il monte</small></button></div>');
        const bon = a > ici ? 'haut' : 'bas';
        let premier = true;
        for (;;) {
          const k = await m.clic(null, bon);
          if (k === bon) break;
          if (k !== 'encore') { premier = false; m.verdict(false, 'Chante les deux notes : ta voix monte-t-elle ou descend-elle ?'); await api.attendre(1.6); }
          await jouer();
        }
        if (premier) hud.score(++justes);
        hud.temps((j + 1) / 10);
        await sauter(ici, a);
        note(a);
        ici = a;
        m.verdict(true, `Oui ! Renardeau est sur ${nomNote(NOTES[a])}.`);
        await api.attendre(1.5);
      }
      for (const [j, a] of api.melanger([0, 1, 2, 3, 4]).entries()) {
        await sauter(ici, a);
        ici = a;
        note(a);
        hud.consigne(`La portée : ${j + 1} / 5`);
        hud.question(`Où s’écrit ${nomNote(NOTES[a])} ? Touche sa place.`);
        portee();
        let premier = true;
        for (;;) {
          const k = +(await m.clic(null, `p${a}`)).slice(1);
          if (k === a) break;
          premier = false;
          note(k);
          m.verdict(false, `Ici, c’est ${nomNote(NOTES[k])}. ${nomNote(NOTES[a])} s’écrit ${OU[a]}.`);
        }
        if (premier) hud.score(++justes);
        hud.temps((j + 6) / 10);
        portee(a);
        note(a);
        m.verdict(true, `« ${nomNote(NOTES[a])} » s’écrit ${OU[a]}.`);
        await api.attendre(2.4);
      }
      m.finir(justes >= 8 ? 3 : justes >= 5 ? 2 : 1, `Tu as eu ${justes} bonnes réponses sur 10.`, 'Sur la portée, plus une note est écrite haut, plus elle est aiguë.');
    };
    return m.lancer(partie);
  },
};
