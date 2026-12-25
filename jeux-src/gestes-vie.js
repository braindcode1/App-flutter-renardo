// Gestes du quotidien pour les films. Les trajectoires sont des repères anatomiques
// du personnage ; les mains et pieds sont résolus par IK dans gestes.js.
// Aucun accessoire physique obligatoire, aucun audio nouveau.
export const VIE_NOMS = [
  'BoireVerre','MangerCuillere','BrosserDents','SeCoiffer','NouerLacets','EnfilerSac',
  'OuvrirPorte','FermerPorte','SAsseoir','SeRelever','MarcherSurPlace','Trottiner',
  'MonterMarche','DescendreMarche','AttraperObjet','PoserObjet','RamasserObjet','PorterCarton',
  'OuvrirLivre','TournerPage','TaperClavier','PrendrePhoto','EcrireTableau','EffacerTableau',
  'LeverVerre','SecherMains','EcouterAttentif','SeConcentrer','Etonnement','Rassurer','EchangerObjet','Reverie',
];
export function gestesVie({palier,onde,vers,monte,HANCHE,VENTRE,OUVERTE,DOIGTS,JOIE}) {
  const {sin,cos,PI,max,min,abs}=Math;
  const repos={p:[22,34,13],f:[0,-1,.1],n:[-.6,0,-.8],d:.15,c:[1,-.4,0]};
  const pose=(p,f=[0,1,.1],n=[-.3,0,1],d=.15,c=[1,-.5,0])=>({p,f,n,d,c});
  const m=(t,d,h)=>vers(repos,h,palier(t,0,.4,d-.46,d));
  const k=(t,d)=>palier(t,.25,.7,d-.8,d-.12);
  const respiration=t=>.22+.18*max(0,onde(t,1.1));
  const parole=t=>.15+.35*max(0,onde(t,2.1));
  const chemin=(t,a,b,v1,v2)=>vers(v1,v2,monte(t,a,b));
  const pas=(t,d,rapide=false)=>{
    const a=2*PI*t*(rapide?1.5:1),s=sin(a),c=cos(a),am=rapide?17:11,l=rapide?12:7;
    // Le pied posé reste au sol ; le pied libre dessine un arc. Les bras contrebalancent.
    const pied=v=>[1.2*abs(v),l*max(0,v),am*v];
    return {tirD:pied(s),tirG:pied(-s),D:pose([23,40-2*c,16-7*s],[0,-.96,.28],[-1,0,0],.2),G:pose([23,40+2*c,16+7*s],[0,-.96,.28],[-1,0,0],.2),bassin:[2*s,rapide?2*abs(c)-1:.9*abs(c)-1,0],dos:[rapide?9:2,5*s,2*s],tete:[-3,-3*s,1.5*s]};
  };
  return {
    BoireVerre:{duree:3.4,mot:'Boire un verre d’eau',visage:t=>({sourire:.35,ronde:.4*palier(t,.95,1.2,2,2.25),hautG:.6*palier(t,1.1,1.2,1.5,1.7),hautD:.6*palier(t,1.1,1.2,1.5,1.7)}),corps:t=>{
      const a=palier(t,.5,1.1,2.1,2.8);return {D:m(t,3.4,chemin(t,.5,1.1,pose([16,48,29],[0,1,.1],[-1,0,0],.78),pose([7,72,34],[-.1,.95,.1],[-1,0,0],.8))),G:HANCHE,tete:[-10*a,0,2],dos:[-3*a,0,0]};}},
    MangerCuillere:{duree:3.3,mot:'Manger à la cuillère',visage:t=>({sourire:.55,ouvert:.75*palier(t,.95,1.2,1.5,1.75),rond:.2}),corps:t=>{
      const a=palier(t,.55,1.15,1.65,2.3);return {D:m(t,3.3,vers(pose([13,49,32],[-.2,.25,.9],[-1,0,0],.65),pose([8,72,34],[-.5,.4,.7],[-.6,0,-.5],.65),a)),G:m(t,3.3,pose([10,45,25],[.3,.15,.9],[0,1,0],.6)),tete:[7*a,0,-2],dos:[3*a,0,0]};}},
    BrosserDents:{duree:3.4,mot:'Se brosser les dents',visage:t=>({ouvert:.4,etire:.4,hausse:.4}),corps:t=>{
      const s=onde(t,3);return {D:m(t,3.4,pose([8+4*s,72+1.5*s,35],[-.6,.1,.7],[0,0,-1],.72)),G:HANCHE,tete:[2,0,3*s],dos:[3,0,0]};}},
    SeCoiffer:{duree:3.1,mot:'Se coiffer',visage:t=>({sourire:.65,hausse:.3}),corps:t=>{
      const s=(1+onde(t,1.4))/2;return {D:m(t,3.1,{...pose([20-7*s,94-9*s,17],[.4,.8,.2],[-.3,0,-1],.55),tete:true}),G:HANCHE,tete:[2,0,-7],dos:[0,0,0]};}},
    NouerLacets:{duree:4.2,mot:'Nouer ses lacets',visage:{sourire:.35,fronce:.45},corps:t=>{
      const a=k(t,4.2),s=onde(t,1.8)*a;return {mains:m(t,4.2,pose([9+2*s,44-20*a,25+5*a],[.2,-.8,.4],[-1,0,.2],[.4,.4,.8,.8,.8])),dos:[29*a,0,0],tete:[18*a,0,0],bassin:[0,-14*a,4*a],tirG:[3,0,5*a]};}},
    EnfilerSac:{duree:3.5,mot:'Mettre son sac à dos',visage:t=>({sourire:.8,ouvert:respiration(t)}),corps:t=>{
      const a=k(t,3.5),s=onde(t,1.6);return {mains:m(t,3.5,pose([22,69+3*s,20],[0,1,.1],[-1,0,0],.7)),dos:[6*a,0,3*s*a],tete:[0,0,-4*s],bassin:[s*a,-2*a,0]};}},
    OuvrirPorte:{duree:3.2,mot:'Ouvrir une porte',visage:{sourire:.55,hausse:.3},corps:t=>{
      const a=palier(t,.6,1.3,2.1,2.75);return {D:m(t,3.2,pose([16+18*a,54,30-8*a],[.6,.1,.8],[-1,0,0],.85)),G:VENTRE,dos:[4,21*a,0],tete:[0,17*a,0],bassin:[-2*a,-1,0],tirD:[2,0,6*a]};}},
    FermerPorte:{duree:3.1,mot:'Fermer une porte',visage:{sourire:.4,ouvert:.14},corps:t=>{
      const a=palier(t,.6,1.25,2.1,2.65);return {D:m(t,3.1,pose([32-18*a,55,18+12*a],[.3,.1,.9],[-1,0,0],.8)),G:VENTRE,dos:[4,18*(1-a),0],tete:[0,15*(1-a),0],bassin:[2*a,-1,0]};}},
    SAsseoir:{duree:3.6,maintenirFin:true,mot:'S’asseoir sur une chaise',visage:{sourire:.55,ouvert:.1},corps:t=>{
      const a=monte(t,.2,1.55);return {mains:vers(repos,pose([16,45,30],[.4,-.3,.75],[0,-1,0],.2),a),bassin:[0,-22*a,-9*a],dos:[20*a,0,0],tete:[-8*a,0,0],tirD:[2,0,8*a],tirG:[2,0,8*a]};}},
    SeRelever:{duree:3.4,maintenirDebut:true,mot:'Se relever',visage:t=>({sourire:.4+.5*monte(t,1.4,2.0),ouvert:.2}),corps:t=>{
      const a=1-monte(t,.4,1.65);return {mains:vers(repos,pose([16,45,30],[.4,-.3,.75],[0,-1,0],.2),a),bassin:[0,-22*a,-9*a],dos:[20*a,0,0],tete:[-8*a,0,0],tirD:[2,0,8*a],tirG:[2,0,8*a]};}},
    MarcherSurPlace:{duree:4,boucle:true,mot:'Marcher naturellement',visage:{sourire:.5,ouvert:.1},corps:t=>pas(t,4)},
    Trottiner:{duree:4,boucle:true,mot:'Trottiner',visage:{sourire:.75,ouvert:.4},corps:t=>pas(t,4,true)},
    MonterMarche:{duree:3.4,mot:'Monter une marche',visage:{sourire:.5,hausse:.45},corps:t=>{
      const a=palier(t,.4,1,1.8,2.5),b=palier(t,1.6,2.1,2.6,3.2);return {tirD:[3,10*a,13*a],tirG:[3,7*b,11*b],bassin:[-2*a+2*b,-3*a+3*b,0],D:m(t,3.4,pose([25,48-7*a,16+9*a],[0,-.8,.5],[-1,0,0],.25)),G:m(t,3.4,pose([25,48+6*a,16-8*a],[0,-.8,.5],[-1,0,0],.25)),dos:[7*a,0,0],tete:[2,0,0]};}},
    DescendreMarche:{duree:3.4,mot:'Descendre une marche',visage:{sourire:.4,hausse:.45},corps:t=>{
      const a=palier(t,.4,1,1.8,2.5),b=palier(t,1.6,2.1,2.6,3.2);return {tirD:[3,4*a,15*a],tirG:[3,5*b,12*b],bassin:[2*a-2*b,-7*a-3*b,0],mains:m(t,3.4,pose([28,56,22],[.6,.1,.7],[0,1,0],.12)),dos:[10*a,0,0],tete:[8*a,0,0]};}},
    AttraperObjet:{duree:2.9,mot:'Attraper un objet',visage:t=>({sourire:.6,hausse:.7*monte(t,.5,.75),ouvert:.15}),corps:t=>{
      const a=palier(t,.35,.8,1.9,2.5);return {D:m(t,2.9,pose([14,57,27+13*a],[.2,.1,.95],[-1,0,0],.15+.7*monte(t,.85,1.1))),G:HANCHE,dos:[10*a,0,0],tete:[4*a,-6*a,0]};}},
    PoserObjet:{duree:3,mot:'Poser un objet',visage:{sourire:.55,ouvert:.13},corps:t=>{
      const a=k(t,3);return {mains:m(t,3,pose([12,58-14*a,28+7*a],[.25,.1,.9],[0,1,0],.8-.6*monte(t,1.45,1.8))),dos:[12*a,0,0],bassin:[0,-3*a,0],tete:[8*a,0,0]};}},
    RamasserObjet:{duree:3.8,mot:'Ramasser un objet',visage:{sourire:.5,fronce:.25},corps:t=>{
      const a=palier(t,.35,1.2,1.9,3.15);return {D:m(t,3.8,pose([10,43-18*a,29+4*a],[0,-.9,.2],[0,0,-1],.25+.55*monte(t,1.25,1.65))),G:m(t,3.8,pose([25,49-4*a,24],[.2,.1,.8],[0,1,0],.2)),bassin:[-2*a,-17*a,3*a],dos:[33*a,0,-3*a],tete:[12*a,0,0]};}},
    PorterCarton:{duree:4,boucle:true,mot:'Porter un carton',visage:t=>({sourire:.3,ouvert:respiration(t),fronce:.2}),corps:t=>{
      const s=onde(t,1);return {mains:pose([14,51+1.3*s,30],[.2,.1,.9],[0,1,0],.7),bassin:[s,-2+.5*abs(s),0],dos:[5,0,2*s],tete:[-2,0,0]};}},
    OuvrirLivre:{duree:3.2,mot:'Ouvrir un livre',visage:t=>({sourire:.65,hausse:.5,ouvert:respiration(t)}),corps:t=>{
      const a=palier(t,.5,1.05,2.4,2.95);return {mains:m(t,3.2,pose([4+12*a,53,30],[.4,.1,.85],[0,1,0],.4)),tete:[14*a,0,0],dos:[7*a,0,0]};}},
    TournerPage:{duree:3.3,mot:'Tourner une page',visage:{sourire:.5,hausse:.3},corps:t=>{
      const a=palier(t,.5,1.2,1.8,2.5);return {D:m(t,3.3,pose([9-5*a,57+9*a,31],[-.4,.4,.8],[0,-1,0],[.4,.2,.6,.7,.7])),G:m(t,3.3,pose([13,51,28],[.4,.1,.85],[0,1,0],.6)),tete:[13,0,3*a],dos:[7,0,0]};}},
    TaperClavier:{duree:4,boucle:true,mot:'Taper au clavier',visage:t=>({sourire:.4,ouvert:.08,fronce:.3}),corps:t=>{
      const s=onde(t,3.75),c=onde(t,3.75,.4);const h=(q)=>pose([11,51+1.5*q,33],[.1,-.35,.9],[0,-1,0],[.1,.25+.2*q,.25-.2*q,.35,.5]);return {D:h(s),G:h(c),dos:[7,0,0],tete:[11,0,1.8*onde(t,.5)],bassin:[0,-2,0]};}},
    PrendrePhoto:{duree:3.3,mot:'Prendre une photo',visage:t=>({sourire:.45,hausse:.75,hautG:.7*palier(t,1.25,1.4,1.6,1.75)}),corps:t=>{
      const a=k(t,3.3);return {mains:m(t,3.3,pose([9,55+19*a,34],[.2,1,.1],[-1,0,0],[.35,.2,.7,.7,.7])),tete:[0,-3,3*a],dos:[2,0,0]};}},
    EcrireTableau:{duree:4,mot:'Écrire au tableau',visage:t=>({sourire:.55,ouvert:parole(t),hausse:.3}),corps:t=>{
      const s=onde(t,1.8);return {D:m(t,4,pose([24+6*onde(t,.65),69+5*s,30],[.35,.7,.4],[-1,0,0],[.5,.25,.85,.85,.85])),G:HANCHE,tete:[0,-8,3*s],dos:[0,-8,0]};}},
    EffacerTableau:{duree:3.6,mot:'Effacer le tableau',visage:t=>({sourire:.55,ouvert:respiration(t)}),corps:t=>{
      const s=onde(t,1.6);return {D:m(t,3.6,pose([24+8*s,76+4*onde(t,1.1),29],[.2,.9,.15],[0,0,1],.55)),G:HANCHE,tete:[-2,-7,4*s],dos:[0,-8,5*s]};}},
    LeverVerre:{duree:3.2,mot:'Lever son verre',visage:t=>({...JOIE,ouvert:parole(t)}),corps:t=>{
      const a=k(t,3.2);return {D:m(t,3.2,pose([17,55+20*a,32],[.1,1,0],[-1,0,0],.78)),G:HANCHE,tete:[-3*a,0,5],dos:[-2*a,0,0]};}},
    SecherMains:{duree:3.2,mot:'Se sécher les mains',visage:t=>({sourire:.7,ouvert:respiration(t)}),corps:t=>{
      const s=onde(t,2.4);return {D:m(t,3.2,pose([9+5*s,49,30],[.6,.1,.8],[0,-1,0],.6)),G:m(t,3.2,pose([9-5*s,47,30],[.6,.1,.8],[0,1,0],.3)),tete:[7,0,0],dos:[5,0,0]};}},
    EcouterAttentif:{duree:4,boucle:true,mot:'Écouter attentivement',visage:t=>({sourire:.35,hausse:.6,ouvert:.06,hautD:.2*max(0,onde(t,.5))}),corps:t=>({D:repos,G:pose([19,76,15],[.1,.9,.1],[0,0,1],.1),tete:[2+3*onde(t,.5),0,8],dos:[0,0,2],bassin:[.6*onde(t,.5),-1,0]})},
    SeConcentrer:{duree:4,boucle:true,mot:'Se concentrer',visage:t=>({fronce:.45,peine:.2,moue:.2,ouvert:.08,sourire:.1}),corps:t=>({D:{...pose([9,70,30],[-.3,.7,.5],[0,0,-1],[.2,.25,.9,.9,.9]),tete:true},G:HANCHE,tete:[9,4*onde(t,.5),4],dos:[4,0,0]})},
    Etonnement:{duree:2.7,mot:'Être étonné',visage:t=>{const a=palier(t,.3,.6,1.7,2.35);return {hausse:.7*a,ouvert:.48*a,rond:.36*a,sourire:.2*(1-a)}},corps:t=>{
      const a=k(t,2.7);return {mains:m(t,2.7,pose([25,73,28],[.4,.85,.2],[0,0,1],.08)),tete:[-9*a,0,3],dos:[-8*a,0,0],bassin:[0,2*a,-2*a]};}},
    Rassurer:{duree:3.6,mot:'Rassurer un ami',visage:t=>({sourire:.8,peine:.3,ouvert:parole(t)}),corps:t=>{
      const a=k(t,3.6);return {D:m(t,3.6,pose([14,55+6*a,36],[.2,.25,.9],[0,1,0],.08)),G:m(t,3.6,pose([8,54,26],[-.7,.1,.4],[0,0,-1],.1)),tete:[5,0,-7*a],dos:[4*a,0,0]};}},
    EchangerObjet:{duree:3.4,mot:'Donner ou recevoir un objet',visage:t=>({sourire:.7,ouvert:parole(t)}),corps:t=>{
      const a=k(t,3.4);return {mains:m(t,3.4,pose([10,53+4*a,27+12*a],[.2,.15,.9],[0,1,0],.55-.35*monte(t,1.45,1.8))),tete:[4*a,0,3],dos:[7*a,0,0],bassin:[0,-1,2*a]};}},
    Reverie:{duree:4,boucle:true,mot:'Rêvasser doucement',visage:t=>({sourire:.4,hausse:.35,ouvert:.07,hautG:.5*max(0,onde(t,.5)),hautD:.5*max(0,onde(t,.5))}),corps:t=>({D:repos,G:HANCHE,tete:[-9,11*onde(t,.25),5*onde(t,.25,.25)],dos:[-2,0,2*onde(t,.25)],bassin:[.6*onde(t,.25),-.7,0]})},
  }
}
