// Les gestes de tournage, utilisables sans synthèse vocale et sans accessoire obligatoire.
// Les objets ne sont pas inventés : la vidéo peut les ajouter avec le kit de l'atelier.
import { VIE_NOMS, gestesVie } from './gestes-vie.js';
export const STUDIO_NOMS = [
  'Fouetter','Melanger','Gouter','LaverMains','PlanterGraine','Arroser',
  'ObserverLoupe','ObserverCiel','Mesurer','Peindre','DecouperPapier',
  'ClapCinema','PresenterProjet','Filmer','SaluerPublic','RespirerCalme',
  ...VIE_NOMS,
];
export function gestesStudio({palier,onde,vers,monte,HANCHE,VENTRE,OUVERTE,DOIGTS,JOIE}) {
  const {sin,cos,PI,max,min,abs}=Math;
  const repos={p:[23,34,13],f:[0,-1,.1],n:[-.6,0,-.8],d:.15,c:[1,-.4,0]};
  const main=(t,d,h)=>vers(repos,h,palier(t,0,.42,d-.48,d));
  const pose=(p,f=[0,1,.1],n=[-.3,0,1],d=.15,c=[1,-.5,0])=>({p,f,n,d,c});
  const parle=t=>.25+.30*max(0,onde(t,2.4));
  return {
    ...gestesVie({palier,onde,vers,monte,HANCHE,VENTRE,OUVERTE,DOIGTS,JOIE}),
    Fouetter:{duree:3.2,mot:'Fouetter la pâte',visage:t=>({sourire:.65,ouvert:parle(t),hausse:.4}),corps:t=>{
      const a=t*PI*3.4;return {D:main(t,3.2,pose([14+4*sin(a),49+2*cos(a),29+3*cos(a)],[0,-.9,.35],[-1,0,0],.72)),G:main(t,3.2,pose([9,47,26],[.4,.15,.8],[0,1,0],.65)),tete:[12,0,onde(t,1.7)*3],dos:[8,0,0]};}},
    Melanger:{duree:3.4,mot:'Mélanger délicatement',visage:t=>({sourire:.7,ouvert:parle(t)}),corps:t=>{
      const a=t*PI*1.7;return {D:main(t,3.4,pose([13+6*sin(a),50+3*cos(a),29+5*cos(a)],[-.3,-.65,.4],[-1,0,.2],.65)),G:main(t,3.4,pose([9,47,27],[.6,0,.8],[0,1,0],.6)),tete:[10,0,3],dos:[6,0,sin(a)*3]};}},
    Gouter:{duree:3.0,mot:'Goûter et sourire',visage:t=>({sourire:.65+.35*monte(t,1.8,2.1),ouvert:.5*palier(t,.9,1.1,1.45,1.7),rond:.2,hausse:monte(t,1.7,2.0)}),corps:t=>{
      const h=vers(pose([15,48,30],[0,1,0],[-1,0,0],.8),pose([8,72,35],[-.65,.4,.6],[-.5,0,-.7],.78),palier(t,.5,1.0,1.6,2.2));return {D:main(t,3,h),G:HANCHE,tete:[5,0,-4],dos:[2,0,0]};}},
    LaverMains:{duree:3.3,mot:'Se laver les mains',visage:t=>({sourire:.8,ouvert:parle(t)}),corps:t=>{
      const a=onde(t,2.2);return {D:main(t,3.3,pose([3+2*a,50,31],[.6,.1,.75],[0,-1,0],.12)),G:main(t,3.3,pose([3-2*a,47.5,31],[.6,.1,.75],[0,1,0],.12)),tete:[9,0,0],dos:[5,0,0]};}},
    PlanterGraine:{duree:3.4,mot:'Planter une graine',visage:{sourire:.8,hausse:.3},corps:t=>{
      const k=palier(t,.4,1.0,2.1,2.9);return {D:main(t,3.4,pose([8,44-17*k,32],[0,-.9,.2],[0,0,1],[.3,.3,.85,.85,.85])),G:main(t,3.4,pose([14,47,23],[.5,.3,.6],[0,1,0],.25)),bassin:[0,-9*k,0],dos:[20*k,0,0],tete:[13*k,0,0]};}},
    Arroser:{duree:3.4,mot:'Arroser la plante',visage:t=>({sourire:.75,ouvert:parle(t)}),corps:t=>{
      const k=palier(t,.5,1.0,2.35,2.9);return {D:main(t,3.4,pose([24,54,30+5*k],[.3,-.66-.2*k,.54],[-1,0,0],.78)),G:main(t,3.4,pose([9,52,29],[0,.1,.9],[0,1,0],.75)),dos:[8*k,10*k,0],tete:[8*k,0,-5]};}},
    ObserverLoupe:{duree:3.0,mot:'Observer à la loupe',visage:t=>({hausse:.75,sourire:.4,ouvert:.2,hautD:.2*palier(t,.6,.9,1.9,2.3)}),corps:t=>{
      const k=palier(t,.4,.85,2.1,2.65);return {D:main(t,3,pose([15,68+10*k,36],[-.25,.8,.2],[-1,0,0],.8)),G:HANCHE,tete:[8,-9*k,6*k],dos:[4*k,0,0]};}},
    ObserverCiel:{duree:3.2,mot:'Observer le ciel',visage:t=>({hausse:.8,ouvert:.2+.2*monte(t,.8,1.1),sourire:.6}),corps:t=>{
      const k=palier(t,.25,.7,2.5,3.1);return {D:main(t,3.2,pose([18,86,26],[.04,1,.1],[0,0,1],DOIGTS[0])),G:HANCHE,tete:[-17*k,-9*k,3],dos:[-7*k,0,0]};}},
    Mesurer:{duree:3.2,mot:'Mesurer une longueur',visage:t=>({sourire:.7,ouvert:parle(t)}),corps:t=>{
      const k=palier(t,.5,1,2.4,2.95);return {mains:main(t,3.2,pose([8+19*k,58,27],[0,1,0],[-1,0,0],[.5,.3,.9,.9,.9])),tete:[5,0,onde(t,.8)*5],dos:[2,0,0]};}},
    Peindre:{duree:3.6,mot:'Peindre un dessin',visage:t=>({sourire:.75,ouvert:.2,hausse:.4}),corps:t=>{
      const a=t*PI*2;return {D:main(t,3.6,pose([20+5*sin(a),68+9*cos(a),33],[.4,.65,.25],[-1,0,0],[.5,.3,.85,.85,.85])),G:main(t,3.6,pose([11,51,26],[.2,.3,.8],[0,1,0],.6)),tete:[4,-7,sin(a)*4],dos:[2,0,0]};}},
    DecouperPapier:{duree:3.2,mot:'Découper du papier',visage:{sourire:.65,hausse:.35},corps:t=>{
      const a=.5+.5*onde(t,2.1);return {D:main(t,3.2,pose([10+6*(t/3.2),53,30],[-.3,.1,.9],[-1,0,0],[.15,a,1,1,1])),G:main(t,3.2,pose([8,50,26],[.2,.3,.8],[0,1,0],.5)),tete:[13,0,0],dos:[8,0,0]};}},
    ClapCinema:{duree:2.8,mot:'Clap, action !',visage:t=>({sourire:.85,hausse:.6,ouvert:parle(t)}),corps:t=>{
      const k=palier(t,.35,.7,1.15,1.4);return {D:main(t,2.8,pose([7,64+12*k,30],[.4,.25,.9],[0,-1,0],.08)),G:main(t,2.8,pose([8,62,29],[.4,.1,.9],[0,1,0],.12)),tete:[-2,0,4],dos:[0,0,0]};}},
    PresenterProjet:{duree:3.8,mot:'Présenter mon projet',visage:t=>({...JOIE,ouvert:parle(t),hausse:.55}),corps:t=>{
      const k=palier(t,.4,.85,2.7,3.55);return {D:main(t,3.8,vers(VENTRE,OUVERTE,k)),G:main(t,3.8,pose([26,59+3*onde(t,.7),25],[.8,.15,.25],[0,1,.3],.1)),tete:[-1,onde(t,.45)*9,3],dos:[0,0,onde(t,.45)*3]};}},
    Filmer:{duree:3.2,mot:'Cadrer une vidéo',visage:t=>({sourire:.55,hausse:.7,hautG:.6*palier(t,.9,1.15,1.65,1.9)}),corps:t=>{
      const k=palier(t,.4,.8,2.4,2.9);return {mains:main(t,3.2,pose([12,58+14*k,35],[0,1,.1],[-1,0,0],[.15,.1,.85,.85,.85])),tete:[0,0,onde(t,.5)*4],dos:[3,0,0]};}},
    SaluerPublic:{duree:3.2,mot:'Saluer le public',visage:t=>({...JOIE,ouvert:parle(t)}),corps:t=>{
      const k=palier(t,.5,1.1,1.9,2.6);return {D:main(t,3.2,pose([8,58,29],[-.6,.2,.6],[0,0,-1],.05)),G:main(t,3.2,OUVERTE),tete:[16*k,0,0],dos:[25*k,0,0],bassin:[0,-3*k,0]};}},
    RespirerCalme:{duree:4.4,mot:'Respirer pour se concentrer',visage:t=>({sourire:.3,ouvert:.06,rond:.15,hautG:.7*palier(t,.6,1,3.2,3.8),hautD:.7*palier(t,.6,1,3.2,3.8)}),corps:t=>{
      const k=sin(PI*t/4.4);return {mains:main(t,4.4,pose([10,42+7*k,25],[-.7,.3,.55],[0,0,-1],.08)),tete:[-3*k,0,0],dos:[-5*k,0,0],bassin:[0,k*2,0]};}},
  };
}
