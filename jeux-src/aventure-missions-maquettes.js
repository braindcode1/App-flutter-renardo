// Maquettes de l’atelier : des formes géométriques simples, indépendantes des modèles et textures officiels.
// Chaque groupe est le résultat visuel d’une seule bonne décision de montage.
import * as THREE from 'three';
const b = (x,y,z,dx,dy,dz,c='element') => ['box',[dx,dy,dz],[x,y,z],c];
const t = (x,y,z,rt,rb,h,c='element',r=0) => ['cylindre',[rt,rb,h],[x,y,z],c,r];
const s = (x,y,z,r,c='element') => ['sphere',[r],[x,y,z],c];
const base = [b(0,.15,0,1.3,.22,.85,'bois')];
const pieds = [b(-.43,.34,0,.13,.48,.6,'bois'), b(.43,.34,0,.13,.48,.6,'bois')];
export const MAQUETTES = {
  pont: [pieds, [b(0,.66,0,1.3,.14,.62,'bois')], [b(0,.86,-.29,1.3,.12,.07),b(0,.86,.29,1.3,.12,.07)]],
  vitrine: [base, [b(-.54,.56,0,.08,.64,.65),b(.54,.56,0,.08,.64,.65),b(0,.9,0,1.16,.09,.65),b(0,.58,-.32,1.05,.59,.04,'verre')], [b(0,.34,.34,.6,.16,.035,'clair')]],
  lampe: [[t(0,.16,0,.33,.4,.24,'bois')],[t(0,.58,0,.07,.07,.64)],[s(0,1.08,0,.26,'or')]],
  robot: [base,[b(0,.58,0,.55,.65,.38),b(-.38,.58,0,.13,.44,.17),b(.38,.58,0,.13,.44,.17)],[b(0,1.04,0,.47,.35,.36,'clair'),b(-.1,1.09,.19,.065,.065,.035,'sombre'),b(.1,1.09,.19,.065,.065,.035,'sombre')]],
  balise: [[t(0,.16,0,.31,.4,.25,'bois')],[t(0,.63,0,.055,.055,.8)],[b(.21,1.03,0,.46,.25,.045,'or')]],
  support: [base,[b(-.25,.4,0,.08,.38,.55),b(.25,.4,0,.08,.38,.55),b(0,.59,0,.6,.06,.55)],[b(-.2,.72,.24,.28,.18,.04,'clair'),b(.2,.72,.24,.28,.18,.04,'or')]],
  'cerf-volant': [[b(0,.72,0,.06,1.12,.06,'bois'),b(0,.8,0,.85,.06,.06,'bois')],[['losange',[.44,.55],[0,.8,.04],'element']],[b(0,.19,.02,.055,.35,.045,'or'),b(.07,.08,.02,.17,.055,.045,'or')]],
  theatre: [base,[b(0,.69,-.32,1.22,.95,.08),b(-.56,.68,0,.08,.95,.7,'bois'),b(.56,.68,0,.08,.95,.7,'bois')],[b(-.43,.83,.3,.28,.62,.045,'or'),b(.43,.83,.3,.28,.62,.045,'or'),b(0,1.19,.3,1.18,.16,.06,'or')]],
  observatoire: [[t(0,.15,0,.51,.55,.24,'bois')],[t(0,.55,0,.47,.47,.65)],[['dome',[.49],[0,.87,0],'clair']]],
  fusee: [[t(0,.17,0,.31,.4,.26,'bois')],[t(0,.64,0,.23,.23,.78),b(-.25,.35,0,.18,.32,.11,'or'),b(.25,.35,0,.18,.32,.11,'or')],[t(0,1.21,0,0,.24,.4,'or')]],
  banc: [pieds,[b(0,.64,0,1.25,.15,.57,'bois')],[b(0,.96,-.24,1.25,.5,.1)]],
  table: [pieds,[b(0,.64,0,1.38,.15,.84,'bois')],[b(0,.73,0,1.4,.035,.86),b(0,.57,.45,1.4,.28,.035)]],
};

const COULEURS = { bois: '#b7936d', or: '#ffd23d', clair: '#fff8ec', sombre: '#23324a', verre: '#a9dbff' };
function forme([type,dims,pos,couleur,rotation=0], teinte) {
  let g;
  if (type === 'box') g = new THREE.BoxGeometry(...dims);
  else if (type === 'cylindre') g = new THREE.CylinderGeometry(...dims, 12);
  else if (type === 'sphere') g = new THREE.SphereGeometry(...dims, 16, 10);
  else if (type === 'dome') g = new THREE.SphereGeometry(dims[0], 16, 10, 0, Math.PI*2, 0, Math.PI/2);
  else if (type === 'losange') {
    const [x,y]=dims, f=new THREE.Shape(); f.moveTo(0,y); f.lineTo(x,0); f.lineTo(0,-y); f.lineTo(-x,0); f.closePath(); g=new THREE.ShapeGeometry(f);
  } else return null;
  const m = new THREE.Mesh(g,new THREE.MeshBasicMaterial({ color: COULEURS[couleur] || teinte, side: THREE.DoubleSide, transparent: couleur === 'verre', opacity: couleur === 'verre' ? .4 : 1 }));
  m.position.set(...pos); m.rotation.z=rotation; return m;
}
export function construireMaquette(genre, teinte) {
  const groupe=new THREE.Group(), phases=MAQUETTES[genre] || MAQUETTES.table;
  const support=forme(t(0,.015,0,.95,1.04,.04,'bois'),teinte); groupe.add(support);
  const posees=new Set();
  return { groupe, ajouterPiece(i) {
    if (!phases[i] || posees.has(i)) return;
    posees.add(i); for(const spec of phases[i]) { const m=forme(spec,teinte); if(m) groupe.add(m); }
  } };
}
