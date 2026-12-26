// Accessoires de sciences : décors originaux, locaux, sans modifier la logique ni les zones tactiles.
import { textureSol, enseigne } from './decor-studio.js';
const mesh=(THREE,scene,geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;};
export function materiauGrain(THREE,base,traits,genre='grain',x=1,y=1){
 const map=textureSol(THREE,base,traits,genre);map.repeat.set(x,y);return new THREE.MeshStandardMaterial({map,roughness:.91});
}
export function eauOndulee(THREE,base='#376b91'){
 const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d');
 ctx.fillStyle=base;ctx.fillRect(0,0,256,128);ctx.lineWidth=1.6;
 for(let j=0;j<20;j++){ctx.strokeStyle=j%3?'rgba(210,247,255,.26)':'rgba(255,255,255,.52)';ctx.beginPath();
 for(let x=0;x<=256;x+=4){let y=j*6.5+Math.sin(x*.051+j*1.6)*2.1; if(x)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(2,2);
 return tex;
}
export function bancSciences(api,{titre,accent='#537c84',sol='#d1c9b9',mur='#e2e8de',theme='eau'}){
 const {THREE,scene}=api;scene.background=new THREE.Color(mur);scene.fog=new THREE.Fog(mur,18,45);
 const m=(c,metalness=0,roughness=.84)=>new THREE.MeshStandardMaterial({color:c,metalness,roughness});
 const box=(w,h,d,x,y,z,mat)=>mesh(THREE,scene,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
 const dallage=materiauGrain(THREE,sol,'#837d76','grain',10,10);
 const floor=mesh(THREE,scene,new THREE.PlaneGeometry(22,22),dallage,0,-.015,0);floor.rotation.x=-Math.PI/2;
 const plaster=materiauGrain(THREE,mur,'#b3b0a7','grain',4,3);
 box(18,9,.2,0,4.5,-5.7,plaster);
 box(18,.22,.25,0,.11,-5.51,m(accent));
 box(5.3,1.08,.12,0,5.25,-5.50,m(accent));
 enseigne(THREE,scene,titre,0,5.25,-5.41,4.95,.79,accent);
 // Fenêtre opaque stylisée (pas de textures distantes), cadre bois clair et quatre panneaux.
 for(const x of [-4.3,4.3]){
  box(2.6,2.4,.15,x,3.8,-5.50,m('#dbc9a7'));
  box(2.36,2.16,.06,x,3.8,-5.38,m('#a8d1dd',.04,.34));
  box(.08,2.16,.1,x,3.8,-5.31,m('#e4d5ba'));box(2.36,.08,.1,x,3.8,-5.31,m('#e4d5ba'));
 }
 const shelf=materiauGrain(THREE,'#b89b72','#745735','bois');
 for(const x of [-3.45,3.45]){
  box(1.7,.12,.65,x,1.4,-3.9,shelf);
  if(theme==='eau'){
   for(let j=0;j<3;j++){const h=.26+j*.10;const verre=m(['#779dab','#c6d3c3','#8db1bd'][j],.05,.42);
    mesh(THREE,scene,new THREE.CylinderGeometry(.13,.18,h,18),verre,x-.44+j*.44,1.46+h/2,-3.9);}
  }else if(theme==='filtre'){
   for(let j=0;j<3;j++){const c=['#efebe4','#e3c18d','#8a908d'][j];mesh(THREE,scene,new THREE.CylinderGeometry(.2,.2,.4,20),m(c),x-.5+j*.5,1.66,-3.9);}
  }else{
   for(let j=0;j<3;j++){box(.24,.5,.3,x-.48+j*.48,1.71,-3.9,m(['#dbc8ad','#d5dfe2','#e1b979'][j]));box(.26,.06,.33,x-.48+j*.48,1.99,-3.9,m(accent));}
  }
 }
}
