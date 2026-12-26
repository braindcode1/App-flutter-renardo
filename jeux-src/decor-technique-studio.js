import { materiauGrain } from './decor-sciences-studio.js';
import { enseigne } from './decor-studio.js';
// Décor de technologie : rien n'est ajouté aux cibles interactives.
export function courTechnique(api,theme){
 const {THREE,scene}=api;const campagne=theme==='puits';
 const color=campagne?'#bad9dd':'#c6dfe2';
 scene.background=new THREE.Color(color);scene.fog=new THREE.Fog(color,19,45);
 const sol=new THREE.Mesh(new THREE.PlaneGeometry(25,25),materiauGrain(THREE,campagne?'#8eaa76':'#b0c58c',campagne?'#587746':'#78935e','grain',10,10));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;scene.add(sol);
 const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.92});const bois=materiauGrain(THREE,'#b59262','#765739','bois');
 for(let i=0;i<5;i++){const x=-5.4+i*2.7,z=-5.7+(i%2)*.5;const tronc=new THREE.Mesh(new THREE.CylinderGeometry(.13,.21,1.9,12),bois);tronc.position.set(x,.95,z);scene.add(tronc);const feuillage=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),mat(i%2?'#679163':'#69996a'));feuillage.scale.set(1.05,1.5,1.1);feuillage.position.set(x,2.4,z);scene.add(feuillage);}
 const muret=campagne?materiauGrain(THREE,'#c5bba8','#817a6e'):bois;
 for(let i=0;i<7;i++){const x=-5.1+i*1.7;const p=new THREE.Mesh(new THREE.BoxGeometry(.14,.86,.14),muret);p.position.set(x,.43,-4);scene.add(p);}
 for(const y of [.22,.64]){const r=new THREE.Mesh(new THREE.BoxGeometry(10.3,.12,.08),muret);r.position.set(0,y,-4);scene.add(r);}
 if(campagne){for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.15,1),mat('#b1aaa0'));p.position.set(Math.cos(a)*1.6-.75,.07,Math.sin(a)*1.6);p.scale.set(1.5,.7,1.2);scene.add(p);}}
 else{const tapis=new THREE.Mesh(new THREE.CylinderGeometry(3.35,3.35,.04,48),materiauGrain(THREE,'#cab994','#866f50'));tapis.position.y=-.018;tapis.receiveShadow=true;scene.add(tapis);}
}
export function atelierTechnique(api,titre,theme){
 const {THREE,scene}=api;
 scene.background=new THREE.Color('#d7e3df');scene.fog=new THREE.Fog('#d7e3df',18,45);
 const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8});
 const box=(w,h,d,x,y,z,m)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);a.receiveShadow=true;scene.add(a);return a;};
 const sol=new THREE.Mesh(new THREE.PlaneGeometry(25,25),materiauGrain(THREE,'#b5b4ab','#777e76','grain',12,12));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;scene.add(sol);
 box(18,9,.2,0,4.5,-5.6,materiauGrain(THREE,'#dfdfd1','#b2b4a5','grain',4,4));box(18,.22,.2,0,.12,-5.44,mat('#49686b'));
 const banner=box(5.5,.86,.1,0,6.1,-5.44,mat('#49686b'));enseigne(THREE,scene,titre,0,6.1,-5.37,5.25,.65,'#355d60');
 for(const x of [-4.3,4.3]){box(1.7,2.1,.12,x,3.7,-5.45,mat('#b0ccd1'));box(.07,2.1,.14,x,3.7,-5.35,mat('#e7d4b7'));box(1.7,.07,.14,x,3.7,-5.35,mat('#e7d4b7')); }
 if(theme==='engrenages'){for(const x of [-4,4]){box(1.45,.12,.55,x,1.32,-3.7,mat('#6a665f'));for(let i=0;i<3;i++){const cyl=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.36,20),new THREE.MeshStandardMaterial({color:['#8e846d','#71929b','#c4a26a'][i],metalness:.4,roughness:.45}));cyl.position.set(x-.45+i*.45,1.56,-3.7);scene.add(cyl);}}}
 else{for(const x of [-3.6,3.6]){box(1.25,1.35,.55,x,.68,-3.9,mat('#6c8580'));for(let i=0;i<3;i++){box(1.14,.36,.065,x,.24+i*.41,-3.58,mat(['#aebbb4','#9daea7','#bcc7bf'][i]));box(.28,.055,.05,x,.27+i*.41,-3.52,mat('#405655'));}}}
}
