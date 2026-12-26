// Dix lieux distincts pour les jeux 96–105. Décors de fond non interactifs,
// ressources dessinées localement, pas de requête distante, pas de collision.
import { materiauGrain } from './decor-sciences-studio.js';
import { enseigne } from './decor-studio.js';
export function decorApprentissage(api,id){
 const {THREE:T,scene}=api;
 const mat=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const mesh=(g,m,x,y,z)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;scene.add(o);return o;};
 const box=(w,h,d,x,y,z,m)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
 const cyl=(r,r2,h,x,y,z,m,n=14)=>mesh(new T.CylinderGeometry(r,r2,h,n),m,x,y,z);
 const orb=(r,x,y,z,m,s=[1,1,1])=>{let o=mesh(new T.IcosahedronGeometry(r,1),m,x,y,z);o.scale.set(...s);return o;};
 const floor=(base,grain,type='grain')=>{let o=mesh(new T.PlaneGeometry(25,25),materiauGrain(T,base,grain,type,10,10),0,-.02,0);o.rotation.x=-Math.PI/2;};
 const bg=(c)=>{scene.background=new T.Color(c);scene.fog=new T.Fog(c,18,40);};
 const wall=(color,accent,z=-6)=>{box(18,9,.2,0,4.5,z,materiauGrain(T,color,'#b3b0a7','grain',3,2));box(18,.22,.21,0,.12,z+.14,mat(accent));};
 const plaque=(title,color,y=5.1,z=-5.73)=>{box(5.5,.84,.12,0,y,z,mat(color));enseigne(T,scene,title,0,y,z+.08,5.25,.62,color);};
 const window=(x,y,z,trim='#d9c9ad',glass='#b5dae0')=>{box(2.2,2.1,.12,x,y,z,mat(trim));box(2.03,1.93,.11,x,y,z+.09,mat(glass,.3));box(.08,1.93,.16,x,y,z+.17,mat(trim));box(2.03,.08,.16,x,y,z+.17,mat(trim));};
 const tree=(x,z,h=1.6,f='#698c5f')=>{cyl(.11,.18,h,x,h/2,z,mat('#886745'));orb(.85,x,h+.5,z,mat(f),[1.1,1.4,1]);};
 const fence=(z,c='#ab906a')=>{for(let i=0;i<9;i++)box(.15,.83,.15,-6+i*1.5,.42,z,mat(c));for(const y of [.23,.64])box(12,.11,.08,0,y,z,mat(c));};
 const plant=(x,z)=>{cyl(.27,.2,.4,x,.2,z,mat('#a76d4b'));for(let i=0;i<5;i++){const a=i*2.4;let l=orb(.25,x+Math.sin(a)*.23,.47+(i%3)*.10,z+Math.cos(a)*.23,mat(i%2?'#65945c':'#80a56a'),[.48,1.5,.55]);l.rotation.z=Math.sin(a)*.7;}};
 const room=(mur,accent,sol='#c9bbaa')=>{bg(mur);floor(sol,'#8e8578');wall(mur,accent);for(const x of [-4.6,4.6])window(x,3.8,-5.75);};
 switch(id){
 case 'puzzle-images':{
  room('#dae6e7','#487683','#c1ccca');plaque('ATELIER PIXELS','#427480',5.8);
  for(const [x,c] of [[-3.6,'#efa64b'],[3.6,'#52a591']]){box(1.25,1.15,.42,x,.58,-3.6,mat('#56707a'));box(1.18,.92,.07,x,.65,-3.34,mat('#263e52'));for(let i=0;i<9;i++)box(.23,.23,.04,x-.35+(i%3)*.35,.35+Math.floor(i/3)*.29,-3.28,mat(i%3===0?c:['#6d9db3','#f5d485'][i%2]));}
  break;}
 case 'mercado-comida':{
  bg('#b8dce2');floor('#d7ba8a','#a58b64');wall('#edcf9f','#ac7751',-7);for(const x of [-4.5,4.5]){window(x,3.7,-6.8,'#975f43','#c2d7d5');for(let i=0;i<4;i++){let p=box(.44,.12,1.1,x-.66+i*.44,2.65,-6.3,mat(i%2?'#f3d9b2':'#b64f45'));p.rotation.x=.18;}plant(x,-3.8);}for(let i=0;i<6;i++)box(.64,.36,.55,-5.2+i*.5,.18,-4.7,mat('#a4774d'));
  break;}
 case 'jardinier-plante':{
  bg('#b6dadd');floor('#a7bb87','#6c8c58');for(const x of [-3.1,3.1]){box(.10,3.4,.1,x,1.7,-3.9,mat('#557e68'));box(1.65,.12,.58,x,.72,-3.7,mat('#b79660'));for(let i=0;i<3;i++){cyl(.19,.13,.3,x-.48+i*.48,.92,-3.7,mat('#b77a57'));orb(.19,x-.48+i*.48,1.19,-3.7,mat('#62965e'),[.8,1.5,.8]);}}
  for(let i=0;i<5;i++){box(.08,3.1,.07,-3.2+i*1.6,1.55,-4.4,mat('#739783'));}box(6.6,.09,.13,0,3.12,-4.4,mat('#739783'));break;}
 case 'metamorphose':{
  bg('#c5ddd8');floor('#afc78e','#74936c');fence(-5);for(let i=0;i<5;i++)tree(-6+i*3,-6,1.5+(i%2)*.7);let pond=mesh(new T.CircleGeometry(1.75,40),mat('#6a9ca5',.25),3.7,-.008,-3.7);pond.rotation.x=-Math.PI/2;for(let i=0;i<8;i++){let r=orb(.13,2.5+i*.3,.1,-3.2+Math.sin(i)*.45,mat('#839275'),[1.5,.6,1]);}break;}
 case 'voyage-pomme':{
  room('#dce6e2','#678c91','#c6d1cd');plaque('LABORATOIRE DU CORPS','#567c83',7.9);
  for(const x of [-4.1,4.1]){box(1.2,.1,.6,x,1.35,-4.4,mat('#a1b7b2'));for(let i=0;i<3;i++){cyl(.12,.18,.4+i*.1,x-.4+i*.4,1.6+i*.05,-4.4,mat(['#aebeb5','#799eab','#d6ab85'][i],.38));}}break;}
 case 'tri-dechets':{
  room('#d7ddcb','#456e67','#aeb4a3');plaque('ATELIER DE RECYCLAGE','#486e62',5.5);for(const x of [-4.2,4.2]){box(1.75,2.15,.72,x,1.07,-4.65,mat('#6d817c'));for(let i=0;i<3;i++){box(1.58,.59,.07,x,.36+i*.68,-4.24,mat(i%2?'#aab6ab':'#879b94'));box(.43,.055,.05,x,.37+i*.68,-4.17,mat('#4b635d'));}}
  for(let i=0;i<11;i++)box(.34,.035,.28,-1.7+i*.34,.006,-4,mat(i%2?'#e7c970':'#67766b'));break;}
 case 'appel-112':{
  bg('#bddde2');floor('#a9c48e','#799565');let path=mesh(new T.PlaneGeometry(4.2,15),materiauGrain(T,'#dbc69e','#a18f72','grain',3,10),0,-.008,0);path.rotation.x=-Math.PI/2;for(let i=0;i<5;i++)tree(-5.4+i*2.7,-5.7,1.7+(i%2)*.4);fence(-4.7);for(const x of [-3.1,3.1]){cyl(.06,.09,2.3,x,1.15,-3.4,mat('#526d64'));orb(.17,x,2.37,-3.4,mat('#fbebbd',.25));}break;}
 case 'atelier-formes':{
  room('#ecdfd2','#9e6f67','#c7aa83');plaque('ATELIER DES ARTISTES','#9d7268',5.6);for(const x of [-3.6,3.6]){box(1.55,.14,.67,x,1.2,-4,mat('#986f49'));for(let i=0;i<5;i++){cyl(.11,.09,.32,x-.57+i*.28,1.43,-4,mat(['#cb776a','#6e9a97','#b59a55','#8d86a9','#d39e67'][i],.43));}box(.8,.7,.07,x,2.66,-5.5,mat('#f8eadd'));box(.40,.27,.08,x,2.66,-5.42,mat(x<0?'#84a4b2':'#d18b75'));}break;}
 case 'rampe-inclinee':{
  room('#c5d4ce','#627975','#a9aea5');plaque('QUAI DES INVENTIONS','#536c69',5.5);for(const x of [-4.25,4.25]){box(1.55,1.12,.85,x,.56,-4,mat('#a8875d'));for(let i=0;i<3;i++)box(1.58,.075,.09,x,.20+i*.35,-3.51,mat('#755c41'));}for(let i=0;i<12;i++)box(.28,.02,.28,-1.54+i*.28,.004,-3.4,mat(i%2?'#e0c366':'#6d7974'));break;}
 case 'paquets-de-dix':{
  bg('#c2dedc');floor('#a8c388','#72905d');fence(-4.9);for(let i=0;i<5;i++){const x=-5.5+i*2.75;tree(x,-5.8,1.7,'#6d9156');for(let j=0;j<4;j++)orb(.12,x-.44+j*.28,2.35+Math.sin(j)*.25,-5.1,mat('#b94b3f'));}for(const x of [-3.9,3.9]){box(1.0,.62,.75,x,.31,-3.4,mat('#a38552'));for(let j=0;j<3;j++)box(1.04,.05,.05,x,.13+j*.17,-2.98,mat('#775b3e'));}break;}
 default:throw Error(`Décor inconnu ${id}`);
 }
}
