// jeux/matieres-objets.js
// Jeu — De quoi c'est fait ? (technologie, après la leçon 278). Un objet officiel arrive sur la colline : l'enfant
// touche le matériau dont il est fait (bois, métal, plastique, tissu). Le tableau montre l'aspect du matériau.
import { scenePlanches, partiePlanches, ecrire, vitrine } from '../planches.js';

export const MATERIAUX = ['bois', 'métal', 'plastique', 'tissu'];
export const OBJETS = [
  { id: 'table', nom: 'La table', m: 0, ex: 'Cette table est en bois : le bois vient des arbres.', t: 0.7 },
  { id: 'cle', nom: 'La clé', m: 1, ex: 'La clé est en métal : il est suffisamment dur pour actionner sa serrure.', t: 0.6 },
  { id: 'pantalon', nom: 'Le pantalon', m: 3, ex: 'Le pantalon est en tissu : c\'est souple et doux.', t: 0.75 },
  { id: 'bonnet', nom: 'Le bonnet', m: 3, ex: 'Ce bonnet est en textile : ses fibres retiennent de l’air et tiennent chaud.', t: 0.6 },
  { id: 'ciseaux', nom: 'Les lames des ciseaux', m: 1, ex: 'Les lames des ciseaux sont en métal, pour bien couper.', t: 0.6 },
  { id: 'regle', nom: 'La règle', m: 2, ex: 'Cette règle est en plastique : ce matériau peut être léger et ne rouille pas.', t: 0.65 },
  { id: 'robot', nom: 'La partie brillante du robot', m: 1, ex: 'Dans ce modèle, les parties brillantes représentent du métal. Un robot peut réunir plusieurs matériaux.', t: 0.7 },
  { id: 'coffre', nom: 'Le coffre', m: 0, ex: 'Ce coffre est fait de planches de bois.', t: 0.65 },
];
function echantillon(g, l, h, m) {
  g.fillStyle = '#FFF8EC';
  g.fillRect(0, 0, l, h);
  const cases = [
    (x, y, w, hh) => { g.fillStyle = '#B98352'; g.fillRect(x, y, w, hh); g.strokeStyle = '#8A5A33'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x, y + 15 + i * 28); g.bezierCurveTo(x + w / 3, y + 5 + i * 28, x + w * 2 / 3, y + 30 + i * 28, x + w, y + 15 + i * 28); g.stroke(); } },
    (x, y, w, hh) => { const d = g.createLinearGradient(x, y, x + w, y + hh); d.addColorStop(0, '#E8ECEF'); d.addColorStop(0.5, '#9AA4AE'); d.addColorStop(1, '#D8DDE2'); g.fillStyle = d; g.fillRect(x, y, w, hh); },
    (x, y, w, hh) => { g.fillStyle = '#2EA3D6'; g.fillRect(x, y, w, hh); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(x + 10, y + 10, w / 3, 14); },
    (x, y, w, hh) => { g.fillStyle = '#C8553D'; g.fillRect(x, y, w, hh); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; for (let i = 0; i < w; i += 12) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + hh); g.stroke(); } for (let j = 0; j < hh; j += 12) { g.beginPath(); g.moveTo(x, y + j); g.lineTo(x + w, y + j); g.stroke(); } },
  ];
  MATERIAUX.forEach((nom, i) => {
    const x = 30 + (i % 2) * 300, y = 20 + Math.floor(i / 2) * 190;
    g.globalAlpha = m < 0 || m === i ? 1 : 0.3;
    cases[i](x, y, 280, 130);
    ecrire(g, nom, x + 140, y + 160, 260, 40, '#23324A');
  });
  g.globalAlpha = 1;
}

export default {
  id: 'matieres-objets',
  async creer(api) {
    const decor=scenePlanches(api,{fond:'#E5F0E8',herbe:'#B4CFBF'});
    const {THREE,scene}=api;
    // FabLab : deux étagères d'échantillons, socle d'observation et signal de résultat.
    const boite=(w,h,d,x,y,z,c)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;scene.add(a);return a;};
    boite(11,7,.14,0,3.5,-1.7,'#DFECE5');
    for(const x of [-3.1,3.1]){
      boite(1.55,4.65,.12,x,3.45,-1.50,'#FFF8EC');
      for(const y of [1.32,2.5,3.7,4.88])boite(1.6,.1,.48,x,y,-1.22,'#1F5B45');
      for(let k=0;k<4;k++){
        const c=document.createElement('canvas');c.width=640;c.height=400;
        echantillon(c.getContext('2d'),640,400,k);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
        const card=new THREE.Mesh(new THREE.PlaneGeometry(.98,.61),new THREE.MeshBasicMaterial({map:tex}));
        card.position.set(x,1.68+k*1.18,-.93);scene.add(card);
      }
    }
    const socle=new THREE.Mesh(new THREE.CylinderGeometry(.63,.75,.13,32),new THREE.MeshLambertMaterial({color:'#3A6C59'}));
    socle.position.set(.9,2.06,3);socle.receiveShadow=true;scene.add(socle);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.61,.025,8,36),new THREE.MeshBasicMaterial({color:'#C7E4D0'}));
    ring.rotation.x=Math.PI/2;ring.position.set(.9,2.13,3);scene.add(ring);
    const v = vitrine(api,[.9,2.13,3]);
    const manches = api.melanger(OBJETS).slice(0, 8).map((o) => ({
      question: `${o.nom} : de quoi est-ce fait ?`,
      dire: `Regarde bien. ${o.nom} : de quoi est-ce fait ?`,
      choix: MATERIAUX, bon: o.m, explication: o.ex,
      dessin(g, l, h) { echantillon(g, l, h, -1); },
      async avant() { ring.material.color.set('#C7E4D0'); await v.montrer('objet', o.id, { taille: o.t }); },
      async apres(ok) {
        v.ami?.reagir(ok);
        ring.material.color.set(ok?'#2E8B57':'#E8731A'); api.etinceler(new THREE.Vector3(.9,2.4,3.15),'#F2B33D');
        decor.effacer(); echantillon(decor.g, 640, 400, o.m); decor.maj();
      },
    }));
    partiePlanches(api, {
      id: 'matieres-objets', decor, manches,
      consigne: 'Objet',
      idee: 'Chaque objet est fait d\'un matériau choisi pour son usage : bois, métal, plastique, tissu…',
      intro: 'De quoi c\'est fait ? On choisit le matériau d\'un objet selon ce qu\'on veut en faire. Regarde chaque objet et touche son matériau.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Bois, métal, plastique, tissu : chacun son usage.`,
        dire: `${j} sur ${t} ! Le bois, le métal, le plastique et le tissu : on choisit le matériau selon l'usage de l'objet.`,
      }),
    });
    return () => {};
  },
};
