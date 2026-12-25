// Décors originaux légers pour les jeux. Aucun asset réseau ; pas de physique
// ni de cible interactive ici. Les décors ont un budget de maillages borné.
function bruit(seed=1){let s=seed>>>0;return ()=>((s=(1664525*s+1013904223)>>>0)/4294967296);}
function carte(THREE, dessiner, largeur=256, hauteur=256){
  const c=document.createElement('canvas');c.width=largeur;c.height=hauteur;dessiner(c.getContext('2d'),largeur,hauteur);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
export function textureSol(THREE,base,traits,genre='grain'){
  const t=carte(THREE,(c,w,h)=>{
    const rand=bruit(85231);c.fillStyle=base;c.fillRect(0,0,w,h);
    for(let i=0;i<2300;i++){const x=rand()*w,y=rand()*h;
      c.globalAlpha=.07+rand()*.16;c.fillStyle=traits;
      if(genre==='bois')c.fillRect(x,y,3+rand()*22,.5+rand());
      else{c.beginPath();c.ellipse(x,y,.4+rand()*1.8,.4+rand()*1.2,0,0,Math.PI*2);c.fill();}
    }
    c.globalAlpha=1;
    if(genre==='bois'){c.strokeStyle='#c09966';c.lineWidth=1.5;for(let i=0;i<8;i++){const y=i*h/8;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}}
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function cadre(THREE,scene,w,h,d,x,y,z,couleur,mat=null){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat||new THREE.MeshStandardMaterial({color:couleur,roughness:.82}));
  m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;
}
export function enseigne(THREE,scene,texte,x,y,z,w=2,h=.5,couleur='#31516b'){
  const tex=carte(THREE,(c,W,H)=>{c.fillStyle='#f9f2da';c.fillRect(0,0,W,H);c.strokeStyle='#c7a77b';c.lineWidth=8;c.strokeRect(4,4,W-8,H-8);c.fillStyle=couleur;c.textAlign='center';c.textBaseline='middle';c.font='bold '+(texte.length<11?74:55)+'px sans-serif';c.fillText(texte,W/2,H/2,W-18);},512,128);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);scene.add(m);return m;
}
export function laboStudio(api,titre,theme='#6e9aaf'){
  const {THREE,scene}=api;scene.background=new THREE.Color('#dbe8e9');scene.fog=new THREE.Fog('#dbe8e9',13,26);
  const bois=textureSol(THREE,'#dcc4a1','#9d7951','bois');bois.repeat.set(5,5);
  const sol=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.MeshStandardMaterial({map:bois,roughness:.78}));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;scene.add(sol);
  cadre(THREE,scene,15,5.6,.18,0,2.8,-5.4,'#e1ece6');
  cadre(THREE,scene,15,.20,.25,0,.1,-5.25,'#b3b19d');
  // Deux grandes fenêtres, fond lumineux et montants bois non interactifs.
  for(const x of [-4.5,4.5]){
    cadre(THREE,scene,2.6,2.7,.11,x,3.0,-5.20,'#fff6d8');
    cadre(THREE,scene,2.4,2.5,.06,x,3.0,-5.10,'#b9dce6');
    cadre(THREE,scene,.08,2.5,.10,x,3,-5.04,'#fff6d8');
    cadre(THREE,scene,2.4,.08,.10,x,3,-5.04,'#fff6d8');
  }
  cadre(THREE,scene,4.2,1.8,.1,0,3.25,-5.14,theme);
  enseigne(THREE,scene,titre,0,3.6,-5.06,3.9,.76);
  // Étagères et pots à l'arrière ; l'espace de manipulation reste libre.
  for(const x of [-3.6,3.6]){
    cadre(THREE,scene,1.6,.12,.65,x,1.4,-3.9,'#b38e61');
    for(let j=0;j<3;j++){const h=.26+j*.08;cadre(THREE,scene,.20,h,.25,x-.45+j*.30,1.49+h/2,-3.9,['#d08159','#5d8791','#a8b66d'][j]);}
  }
}
export function bacStudio(api,x,z,couleur,texte){
  const {THREE,scene}=api;const groupe=new THREE.Group();groupe.position.set(x,0,z);scene.add(groupe);
  const mat=new THREE.MeshStandardMaterial({color:couleur,roughness:.7,side:THREE.DoubleSide});
  const bac=new THREE.Mesh(new THREE.CylinderGeometry(.95,.74,.72,32,1,true),mat);bac.position.y=.36;bac.castShadow=true;bac.receiveShadow=true;groupe.add(bac);
  const fond=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.055,32),mat);fond.position.y=.04;groupe.add(fond);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.95,.045,8,36),new THREE.MeshStandardMaterial({color:'#efe1c9',roughness:.8}));rim.rotation.x=-Math.PI/2;rim.position.y=.72;groupe.add(rim);
  enseigne(THREE,scene,texte,x,.5,z+.985,1.32,.34,couleur);
  return groupe;
}
export function courseStudio(api,theme='course'){
  const {THREE,scene}=api;
  scene.background=carte(THREE,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#86bfdc');g.addColorStop(.58,'#bfe4e1');g.addColorStop(1,'#eee4c4');c.fillStyle=g;c.fillRect(0,0,w,h);for(const [x,y,r] of [[85,70,43],[177,36,32]]){c.globalAlpha=.23;c.fillStyle='#fffdf2';c.beginPath();c.ellipse(x,y,r,12,0,0,Math.PI*2);c.fill();}},256,256);
  scene.fog=new THREE.Fog('#c8e1d7',25,70);
  const terres=textureSol(THREE,theme==='portes'?'#86b78d':'#7fba72','#3f744c');terres.repeat.set(20,25);
  const sables=textureSol(THREE,theme==='portes'?'#e4d4b6':'#e6c594','#8d7254');sables.repeat.set(2,34);
  const sol=new THREE.Mesh(new THREE.PlaneGeometry(100,140),new THREE.MeshStandardMaterial({map:terres,roughness:1}));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;scene.add(sol);
  const piste=new THREE.Mesh(new THREE.PlaneGeometry(4.6,140),new THREE.MeshStandardMaterial({map:sables,roughness:.93}));piste.rotation.x=-Math.PI/2;piste.position.y=.012;piste.receiveShadow=true;scene.add(piste);
  const o=new THREE.Object3D(),rand=bruit(3417),chunks=[];
  for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(16+i*2,14+rand()*12,7),new THREE.MeshStandardMaterial({color:'#759e88',roughness:1}));m.position.set(-32+i*15,4,-78-rand()*12);scene.add(m);}
  const base=(geo,mat,n,g,fn)=>{const mesh=new THREE.InstancedMesh(geo,mat,n);for(let i=0;i<n;i++){o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);fn(o,i);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);}mesh.receiveShadow=true;g.add(mesh);return mesh;};
  const matTronc=new THREE.MeshStandardMaterial({color:'#77513c',roughness:1}),matFeuilles=new THREE.MeshStandardMaterial({color:'#457e4d',roughness:.96}),matPousse=new THREE.MeshStandardMaterial({color:'#729c65',roughness:1}),matFleur=new THREE.MeshStandardMaterial({color:'#e4c876',roughness:.82});
  for(let k=0;k<4;k++){
    const g=new THREE.Group();g.position.z=6-k*24;scene.add(g);chunks.push(g);
    const trees=Array.from({length:8},(_,i)=>({x:(i%2?1:-1)*(3.6+rand()*4),z:-i*2.9,h:1.75+rand()*1.3}));
    base(new THREE.CylinderGeometry(.12,.2,1,8),matTronc,trees.length,g,(o,i)=>{const t=trees[i];o.position.set(t.x,t.h*.45,t.z);o.scale.y=t.h*.9;}).castShadow=true;
    base(new THREE.IcosahedronGeometry(1,2),matFeuilles,trees.length,g,(o,i)=>{const t=trees[i];o.position.set(t.x,t.h,t.z);o.scale.set(.75+t.h*.17,t.h*.75,.7+t.h*.15);}).castShadow=true;
    base(new THREE.IcosahedronGeometry(1,0),matPousse,32,g,(o,i)=>{o.position.set((i%2?1:-1)*(2.65+rand()*2.9),.16,-rand()*24);o.scale.set(.18+rand()*.17,.12+rand()*.19,.16+rand()*.16);});
    base(new THREE.IcosahedronGeometry(.075,1),matFleur,20,g,(o,i)=>{o.position.set((i%2?1:-1)*(2.5+rand()*1.15),.22,-rand()*24);});
    base(new THREE.PlaneGeometry(.082,1.25),new THREE.MeshBasicMaterial({color:'#fff8e4',transparent:true,opacity:.85}),16,g,(o,i)=>{o.position.set(i%2?.68:-.68,.024,-Math.floor(i/2)*3);o.rotation.x=-Math.PI/2;});
  }
  return {defiler(dz){terres.offset.y-=dz/5.6;sables.offset.y-=dz/4.12;for(const g of chunks){g.position.z+=dz;if(g.position.z>30)g.position.z-=96;}}};
}
export function jardinDesLampions(api){
  const {THREE,scene}=api;const rand=bruit(965);
  scene.background=carte(THREE,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#283957');g.addColorStop(.7,'#68889a');g.addColorStop(1,'#a8b7b0');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<70;i++){c.globalAlpha=.30+rand()*.45;c.fillStyle='#ffefd0';c.beginPath();c.arc(rand()*w,rand()*h*.60,.45+rand()*.65,0,6.283);c.fill();}},256,256);
  scene.fog=new THREE.Fog('#899fac',12,28);
  const soltex=textureSol(THREE,'#78917d','#4b6759');soltex.repeat.set(7,7);
  const sol=new THREE.Mesh(new THREE.PlaneGeometry(22,22),new THREE.MeshStandardMaterial({map:soltex,roughness:.96}));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;scene.add(sol);
  const patio=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.3,.12,48),new THREE.MeshStandardMaterial({color:'#b8b2a1',roughness:.82}));patio.position.y=-.015;patio.receiveShadow=true;scene.add(patio);
  const bancMat=new THREE.MeshStandardMaterial({color:'#9b7559',roughness:.82});
  for(const x of [-3.6,3.6]){
    cadre(THREE,scene,1.9,.13,.55,x,.45,-2.5,null,bancMat);
    cadre(THREE,scene,1.9,.42,.12,x,.7,-2.78,null,bancMat);
    cadre(THREE,scene,.13,.46,.13,x-.68,.225,-2.5,'#4e555c');
    cadre(THREE,scene,.13,.46,.13,x+.68,.225,-2.5,'#4e555c');
  }
  const pierre=new THREE.MeshStandardMaterial({color:'#a7a9a0',roughness:1});
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.15,1),pierre);m.position.set(3.36*Math.cos(a),.08,3.36*Math.sin(a));m.scale.set(1.7,.65,1.1);scene.add(m);}
}
