// Direction artistique des compagnons : matériaux doux, nuances intégrées au maillage,
// regard expressif et détails de surface portables (glTF 2.0, sans shader propriétaire).
import * as THREE from 'three';
import {deflateSync} from 'node:zlib';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const color=c=>new THREE.Color(c);
const mix=(a,b,t)=>a.clone().lerp(b,clamp(t));
export const sphere=new THREE.SphereGeometry(1,36,24);
export const softCone=new THREE.LatheGeometry([
  [0,-1],[.62,-1],[.87,-.96],[.94,-.87],[.88,-.73],[.72,-.38],
  [.52,.03],[.32,.45],[.15,.77],[.035,.965],[0,1]
].map(([x,y])=>new THREE.Vector2(x,y)),28);
export function role(parent,geometry,c,scale,rough,p){
  let root=parent;while(root?.parent)root=root.parent;
  if(parent?.name?.startsWith('Oeil') || (rough!==undefined&&rough<.35))return 'fini';
  const big=Array.isArray(scale)?Math.max(...scale):scale;
  if(big<.075&&p[2]>.17&&parent?.name==='Tete')return 'fini';
  if(['Cochon','Tortue'].includes(root?.name))return 'peau';
  if(['Poussin','Poule','Canard','Chouette'].includes(root?.name))return 'plumage';
  return 'pelage';
}
function mesh(g,m,p,sc,par,name) {
  const x=new THREE.Mesh(g,m);x.name=name;
  x.position.set(...p);x.scale.set(...(typeof sc==='number'?[sc,sc,sc]:sc));par.add(x);return x;
}
function surface(c,rough=.68,role='pelage'){
  return Object.assign(new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:0}),{name:role+'_'+c.replace('#','')});
}
function baseSurface(material,role){
  const m=material.clone();m.color.set('#ffffff');m.vertexColors=true;
  m.roughness=role==='fini'?.48:.76; m.name=role+'_nuances';return m;
}
function sphereColor(m, shade, role){
  const geom=m.geometry.clone(),p=geom.attributes.position,arr=new Uint8Array(p.count*3),base=m.material.color;
  for(let i=0;i<p.count;i++){
    const v=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i));const c=shade(v,base);
    arr.set([Math.round(255*clamp(c.r)),Math.round(255*clamp(c.g)),Math.round(255*clamp(c.b))],i*3);
  }
  geom.setAttribute('color',new THREE.BufferAttribute(arr,3,true));
  m.geometry=geom;m.material=baseSurface(m.material,role);
}
const matRole=m=>m.material.name.split('_')[0];
export function peintureVentre(R,key){
  if(['tortue','faon','cochon','mouton','vache'].includes(key))return;
  const [body,belly]=R.inner.children.filter(c=>c.isMesh&&c.geometry.type==='SphereGeometry');
  if(!body||!belly||Math.abs(belly.position.x)>.04||belly.position.z<.07||belly.scale.x<.2)return;
  const light=belly.material.color.clone(),r=matRole(body);
  sphereColor(body,(v,c)=>{
    const a=1-Math.hypot(v.x/.76,(v.y+.16)/.80);
    const mask=smooth(-.05,.24,a)*smooth(.12,.58,v.z);
    const nuance=.94+.085*(v.y+1)/2+.023*Math.sin(v.x*33+v.y*18)*Math.sin(v.z*26-v.x*15);
    return mix(c,light,mask*.98).multiplyScalar(nuance);
  },r);
  // L'ovale de ventre est désormais une vraie teinte fondue, sans deux sphères sécantes.
  R.inner.remove(belly);
}
function tube(parent,points,r,c,name,rough=.68){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const segments=16, radial=6, geom=new THREE.TubeGeometry(curve,segments,r,radial,false);
  const a=geom.attributes.position;
  for(let i=0;i<=segments;i++){
    const t=i/segments,center=curve.getPointAt(t),k=.27+.73*Math.pow(Math.sin(Math.PI*t),.60);
    for(let j=0;j<=radial;j++){
      const n=i*(radial+1)+j,p=new THREE.Vector3(a.getX(n),a.getY(n),a.getZ(n)).sub(center).multiplyScalar(k).add(center);
      a.setXYZ(n,p.x,p.y,p.z);
    }
  }
  geom.computeVertexNormals();
  return mesh(geom,surface(c,rough,'fini'),[0,0,0],1,parent,name);
}
const irisCache=new Map();
function iris(eye,size,id,shade){
  let g=irisCache.get(shade);
  if(!g){g=new THREE.SphereGeometry(1,32,18);const pos=g.attributes.position,cs=[];
  const light=color(shade),gold=light.clone().lerp(color('#daab64'),.40),edge=light.clone().lerp(color('#36241f'),.67);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),theta=Math.atan2(y,x),r=Math.hypot(x,y);
    let c=mix(light,gold,smooth(.15,.55,r)*(1-smooth(.70,.96,r)));
    c=mix(c,edge,smooth(.68,.99,r));
    const streak=.87+.10*Math.sin(theta*23+r*12)+.07*Math.sin(theta*37-r*15);
    c.multiplyScalar((z<0?.85:1)*streak);cs.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new THREE.Uint8BufferAttribute(cs.map(v=>Math.round(clamp(v)*255)),3,true));irisCache.set(shade,g);}
  const m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.27,metalness:0});m.name='iris_strie';
  return mesh(g,m,[0,-size*.025,size*.36],[size*.70,size*.82,size*.25],eye,'Iris'+id);
}
export function face(tete, options, grp){
  const {z=.36,y=.04,dx=.17,size=.115,cheek='#ff8fa8',cheekY=-.1,cheekX=.27,browDz=.025}=options;
  // La tête centrale est le plus grand ellipsoïde centré sur x = 0.
  const head=tete.children.filter(m=>m.isMesh&&m.geometry.type==='SphereGeometry'&&Math.abs(m.position.x)<.04)
    .sort((a,b)=>b.scale.x*b.scale.y*b.scale.z-a.scale.x*a.scale.y*a.scale.z)[0];
  const base=head?.material.color||color('#c29366'),r=head?matRole(head):'pelage';
  const species=tete.parent?.parent?.parent?.name||'';
  const hue=['Canard','Tortue','Loup'].includes(species)?'#748537':
    species==='Chouette'?'#ad7939':species==='Souris'?'#7b557f':'#85532f';
  if(head) sphereColor(head,(v,c)=>{
    const px=v.x*head.scale.x+head.position.x,py=v.y*head.scale.y+head.position.y;
    const cheekAmount=cheek?Math.exp(-((Math.abs(px)-cheekX*.91)**2/(.105**2)+(py-(y+cheekY))**2/(.068**2)))*smooth(.25,.68,v.z)*.15:0;
    const bridge=Math.exp(-((px/.15)**2+((py+.025)/.23)**2))*smooth(.2,.8,v.z)*.055;
    const tint=cheek?mix(c,color(cheek),cheekAmount):c.clone();
    return mix(tint,color('#fff1d2'),bridge).multiplyScalar(.95+.065*(v.y+1)/2);
  },r);
  if(head && !['Tortue','Blaireau'].includes(species)){
    const a=head.geometry.attributes.position;
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const jaw=smooth(.15,.95,-y),cheek=Math.exp(-((Math.abs(x)-.54)**2/.14+(y+.27)**2/.10))*smooth(.32,.68,z);
      a.setXYZ(i,x*(1-.055*jaw),y,z+.034*cheek);
    }
    head.geometry.computeVertexNormals();
  }
  const brow=mix(base,color(species==='Cochon'?'#9d455c':'#574237'),.78);
  const browHex='#'+brow.getHexString(),lidHex='#'+mix(base,color('#30251f'),.89).getHexString();
  for(const sx of [-1,1]){
    const id=sx<0?'G':'D',eye=grp('Oeil'+id,[sx*dx,y,z+.004],tete);
    eye.rotation.y=sx*.075;
    mesh(sphere,surface('#fff9ec',.38,'fini'),[0,0,-size*.055],[size*1.03,size*1.04,size*.52],eye,'Sclere'+id);
    iris(eye,size,id,hue);
    mesh(sphere,surface('#251e20',.23,'fini'),[0,-size*.023,size*.535],[size*.47,size*.56,size*.14],eye,'Pupille'+id);
    mesh(sphere,surface('#fffdf3',.28,'fini'),[-size*.21,size*.29,size*.645],size*.134,eye,'Reflet'+id);
    const points=[];
    for(let k=0;k<=14;k++){
      const a=Math.PI*k/14;
      points.push([size*1.012*Math.cos(a),size*(.985*Math.sin(a)-.025),size*(.035+.08*Math.sin(a))]);
    }
    tube(eye,points,size*.056,lidHex,'Paupiere'+id);
    const bpoints=[];
    for(let k=0;k<=8;k++){
      const t=k/8,xx=sx*dx+(t-.5)*size*1.28,yy=y+size*(1.40+.16*Math.sin(Math.PI*t)+(sx<0?.09:-.09)*(t-.5));
      let zz=z-browDz;
      if(head){
        const q=1-((xx-head.position.x)/head.scale.x)**2-((yy-head.position.y)/head.scale.y)**2;
        if(q>0)zz=Math.max(zz,head.position.z+head.scale.z*Math.sqrt(q));
      }
      bpoints.push([xx,yy,zz+.006]);
    }
    tube(tete,bpoints,size*.082,browHex,'Sourcil'+id);
  }
}
export function sourire(tete,y,z,w){
  const points=[];
  for(let k=0;k<=12;k++){
    const u=k/12*2-1;
    points.push([u*w*1.18,y+.017*u*u-.012*(1-u*u),z+.011*(1-u*u)]);
  }
  tube(tete,points,.006,'#67473d','Sourire');
  const species=tete.parent?.parent?.parent?.name;
  if(['Souris','Lapin','Lion','Castor','Ecureuil','Loup'].includes(species)){
    const c=['Lion','Lapin'].includes(species)?'#c2a789':'#8c7865';
    for(const sx of [-1,1])for(let i=0;i<3;i++){
      const ay=y+.045+i*.016,ax=sx*w*.78,az=z-.005, reach=w*(1.9+i*.20);
      tube(tete,[[ax,ay,az],[sx*(Math.abs(ax)+reach*.48),ay+.004*(i-1),az+.018],[sx*(Math.abs(ax)+reach),ay+.022*(i-1),az-.013]],.0018,c,'Moustache'+sx+'_'+i,.75);
    }
  }
}
// Subtle directional micronormal for fur; short microrelief for skin/feathers.
// The texture is baked to portable PNG and appended once per GLB per material category.
function crc32(buf){let c=0xffffffff;for(const b of buf){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function chunk(type,data){const key=Buffer.from(type),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([key,data])));return Buffer.concat([len,key,data,crc]);}
function png(role){
  const n=128,raw=Buffer.alloc(n*(1+n*3)),header=Buffer.alloc(13);header.writeUInt32BE(n,0);header.writeUInt32BE(n,4);header[8]=8;header[9]=2;
  const height=(x,y)=>{
    const a=x/n*Math.PI*2,b=y/n*Math.PI*2;
    if(role==='peau')return .24*Math.sin(a*37+b*41)*Math.sin(a*21-b*29)+.12*Math.cos(a*47+b*17);
    if(role==='plumage')return .38*Math.sin(a*34+1.6*Math.sin(b*7))*Math.sin(b*10)+.15*Math.sin(a*16-b*15);
    return .32*Math.sin(a*46+2.6*Math.sin(b*9))+.16*Math.cos(a*59+b*19)+.13*Math.sin(a*31-b*12);
  };
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let dx=(height(x+1,y)-height(x-1,y))*.62,dy=(height(x,y+1)-height(x,y-1))*.62;
    const d=Math.hypot(dx,dy,1),i=y*(1+n*3)+1+x*3;
    raw[i]=Math.round(127.5*(1-dx/d));raw[i+1]=Math.round(127.5*(1-dy/d));raw[i+2]=Math.round(127.5*(1+1/d));
  }
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
export function finitionGLB(data){
  const file=Buffer.from(data),n=file.readUInt32LE(12),g=JSON.parse(file.subarray(20,20+n).toString('utf8')),raw=file.subarray(28+n),segments=[raw];
  let total=raw.length;
  for(const role of ['pelage','plumage','peau']){
    const mats=g.materials.filter(m=>m.name?.startsWith(role+'_'));
    if(!mats.length)continue;
    const data=png(role),pad=Buffer.alloc((4-total%4)%4);segments.push(pad,data);total+=pad.length;
    const bv=g.bufferViews.length;g.bufferViews.push({buffer:0,byteOffset:total,byteLength:data.length});total+=data.length;
    g.images??=[];g.textures??=[];
    const image=g.images.length,texture=g.textures.length;
    g.images.push({name:'microrelief_'+role,bufferView:bv,mimeType:'image/png'});g.textures.push({name:'microrelief_'+role,source:image});
    for(const m of mats)m.normalTexture={index:texture,scale:role==='peau'?.10:role==='plumage'?.20:.23};
  }
  // No normal texture without texture coordinates (rare decorative primitives).
  const withoutUV=new Set(g.meshes.flatMap(m=>m.primitives).filter(p=>p.attributes.TEXCOORD_0===undefined).map(p=>p.material));
  for(const material of withoutUV)if(g.materials[material])delete g.materials[material].normalTexture;
  segments.push(Buffer.alloc((4-total%4)%4));const bin=Buffer.concat(segments);g.buffers[0].byteLength=bin.length;
  const j=Buffer.from(JSON.stringify(g)),json=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]),h=Buffer.alloc(28);
  h.writeUInt32LE(0x46546c67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+json.length+bin.length,8);h.writeUInt32LE(json.length,12);h.writeUInt32LE(0x4e4f534a,16);h.writeUInt32LE(bin.length,20);h.writeUInt32LE(0x004e4942,24);
  return Buffer.concat([h.subarray(0,20),json,h.subarray(20),bin]);
}

export function details(R,key){
 // Les animaux à truffe ont une forme plus anatomique qu'une bille noire :
 // dessus large, bout inférieur réduit, léger relief des deux ailes nasales.
 if(['souris','lapin','lion','loup','castor','ecureuil','faon','herisson','ours','blaireau'].includes(key)){
   const nose=R.tete.children.filter(m=>m.isMesh&&m.geometry.type==='SphereGeometry'&&Math.abs(m.position.x)<.02&&m.position.z>.27&&m.scale.x<.085&&m.scale.x>.03&&m.scale.y<.075).at(-1);
   if(nose){
     nose.geometry=nose.geometry.clone();const a=nose.geometry.attributes.position;
     for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);a.setXYZ(i,x*(.92+.10*y),y,z*(1+.04*Math.cos(x*Math.PI)));}
     nose.geometry.computeVertexNormals();nose.material=nose.material.clone();nose.material.name='fini_truffe';nose.material.roughness=.43;
   }
 }
 if(!['poule','poussin','canard','chouette'].includes(key))return;
 if(key==='poussin'){
   const feet=R.inner.children.filter(m=>m.isMesh&&m.position.y<.08&&Math.abs(m.position.x)>.1&&m.scale.x>.08);
   for(const foot of feet){
     const shade='#'+foot.material.color.getHexString(),m=surface(shade,.61,'fini');
     mesh(sphere,m,[foot.position.x,.105,foot.position.z-.015],[.052,.085,.062],R.inner,'Patte'+(foot.position.x<0?'G':'D'));
     for(let i=-1;i<=1;i++)mesh(sphere,m,[foot.position.x+i*.047,foot.position.y+.003,foot.position.z+.11],[.034,.036,.074],R.inner,'Doigt'+foot.position.x+'_'+i);
   }
 }
 for(const sx of [-1,1]){
  const wing=R.root.getObjectByName(sx<0?'AileG':'AileD');
  if(!wing)continue;
  const base=wing.children.find(m=>m.isMesh);if(!base)continue;
  const shade=base.material.color.clone().lerp(color('#664b35'),key==='chouette'?.09:.055);
  const c='#'+shade.getHexString(),r=surface(c,.83,'plumage');
  for(let i=0;i<3;i++){
    const feather=mesh(sphere,r,[base.position.x+sx*(.06+i*.022),base.position.y-.035-i*.038,base.position.z+.11-i*.033],[.04,.105-i*.012,.065],wing,'Plume'+i);
    feather.rotation.z=sx*(.42+.13*i);
  }
 }
}
