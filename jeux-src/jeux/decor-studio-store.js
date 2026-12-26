// Petits matériaux de décor, générés localement. Pas de modèle ni d'image externe.
// Des textures 128² partagées et des géométries simples : pas de post-traitement ni de GPU supplémentaire.
export function textureMatiere(THREE, couleur, type='tissu', repeat=[1,1]){
  const n=128, c=document.createElement('canvas');c.width=c.height=n;
  const g=c.getContext('2d'),image=g.createImageData(n,n);
  const h=parseInt(couleur.replace('#',''),16),rgb=[h>>16,(h>>8)&255,h&255];
  let seed=0x5b327;const bruit=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296-.5;};
  // Bruit de valeur périodique : de vrais petits îlots irréguliers plutôt
  // qu'une trame sinusoïdale visible au sol. Les bords de texture se rejoignent.
  const grille=k=>({k,a:Float32Array.from({length:k*k},bruit)});
  const [gros,fin,grain]=[grille(5),grille(13),grille(29)];
  const bruit2=(g,x,y)=>{
    const u=x*g.k/n,v=y*g.k/n,i=Math.floor(u),j=Math.floor(v),t=u-i,s=v-j;
    const a=t*t*(3-2*t),b=s*s*(3-2*s),l=(x,y)=>g.a[(y%g.k)*g.k+x%g.k];
    return (1-b)*((1-a)*l(i,j)+a*l(i+1,j))+b*((1-a)*l(i,j+1)+a*l(i+1,j+1));
  };
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let f=0, b=bruit();
    if(type==='bois')f=.051*Math.sin(x*.31+1.4*Math.sin(y*.055))+.025*Math.sin(x*1.05+y*.07)+.042*b;
    else if(type==='tissu')f=.036*Math.sin(x*Math.PI/2)*Math.sin(y*Math.PI/2)+.052*b;
    else if(type==='herbe')f=.12*bruit2(gros,x,y)+.095*bruit2(fin,x,y)+.045*bruit2(grain,x,y)+.05*b;
    else if(type==='pierre')f=.07*bruit2(gros,x,y)+.06*bruit2(fin,x,y)+.04*b;
    else if(type==='fruit')f=.06*b+.04*bruit2(fin,x,y);
    else f=.025*b;
    const i=(y*n+x)*4;
    for(let k=0;k<3;k++)image.data[i+k]=Math.max(0,Math.min(255,Math.round(rgb[k]*(1+f))));
    image.data[i+3]=255;
  }
  g.putImageData(image,0,0);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=2;
  return t;
}
export function matiere(THREE,couleur,type='tissu',repeat=[1,1],roughness=.83){
  const t=textureMatiere(THREE,couleur,type,repeat);
  return new THREE.MeshStandardMaterial({map:t,color:0xffffff,roughness,metalness:0,bumpMap:type==='herbe'?null:t,bumpScale:type==='herbe'?0:type==='bois'?.012:type==='fruit'?.017:.006});
}
export function solPrairie(api,couleur='#729e63'){
  const {THREE,scene}=api;
  const sol=scene.children.find(o=>o.isMesh&&o.geometry?.parameters?.width===140&&o.geometry?.parameters?.height===140);
  if(sol)sol.material=matiere(THREE,couleur,'herbe',[18,18],.97);
}
export function eclairage(api,{ciel='#bfdbeb',sol='#a1b47d',soleil='#fff0d6',amb=.95,key=1.5}={}){
  const {THREE,scene}=api;
  scene.traverse(o=>{if(o.isHemisphereLight){o.color.set(ciel);o.groundColor.set(sol);o.intensity=amb;}else if(o.isDirectionalLight){o.color.set(soleil);o.intensity=key;}});
}
export function anneau(THREE,r,ep,couleur,y=0,metal=0){
  const m=new THREE.Mesh(new THREE.TorusGeometry(r,ep,8,28),new THREE.MeshStandardMaterial({color:couleur,metalness:metal,roughness:.48}));
  m.rotation.x=Math.PI/2;m.position.y=y;m.receiveShadow=true;return m;
}
export function galets(api,positions,couleurs=['#7b8b81','#a0a092','#72847a']){
  const {THREE,scene}=api,g=new THREE.IcosahedronGeometry(1,1),mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
  const m=new THREE.InstancedMesh(g,mat,positions.length),o=new THREE.Object3D();
  positions.forEach(([x,z,r],i)=>{o.position.set(x,r*.30,z);o.scale.set(r,r*.43,r*.72);o.rotation.set(.16*i,i*1.8,.25*i);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new THREE.Color(couleurs[i%couleurs.length]));});
  m.receiveShadow=true;m.instanceMatrix.needsUpdate=true;scene.add(m);return m;
}
export function pastille(api,texte,w=.7,h=.35,fg='#23324A',bg='#FFF8EC'){
  const {THREE}=api,c=document.createElement('canvas');c.width=256;c.height=128;
  const g=c.getContext('2d');g.fillStyle=bg;g.beginPath();g.roundRect(5,5,246,118,22);g.fill();g.strokeStyle=fg;g.lineWidth=5;g.stroke();
  g.textAlign='center';g.textBaseline='middle';g.font='800 61px Baloo2, sans-serif';g.fillStyle=fg;g.fillText(texte,128,65);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
}
