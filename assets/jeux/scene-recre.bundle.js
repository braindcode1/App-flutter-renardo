(()=>{var kd=0,Ql=1,zd=2;var Na=1,oc=2,Ir=3,mi=0,tn=1,xn=2,Fs=0,Dr=1,eu=2,tu=3,nu=4,Gd=5;var Ns=100,Hd=101,Vd=102,Wd=103,qd=104,Xd=200,jd=201,Kd=202,Jd=203,iu=204,su=205,Yd=206,Zd=207,$d=208,Qd=209,ef=210,tf=211,nf=212,sf=213,rf=214,Fo=0,No=1,Uo=2,dr=3,Oo=4,Bo=5,ko=6,zo=7,cc=0,af=1,of=2,gi=0,ru=1,au=2,ou=3,Ua=4,cu=5,lu=6,uu=7,Vl="attached",cf="detached",hu=300,Us=301,Lr=302,lc=303,uc=304,qn=1e3,Vn=1001,fr=1002,Dt=1003,hc=1004;var Os=1005;var Lt=1006,Fr=1007;var En=1008;var An=1009,du=1010,fu=1011,Nr=1012,dc=1013,si=1014,On=1015,ri=1016,fc=1017,pc=1018,Bs=1020,pu=35902,mu=35899,gu=1021,bu=1022,wn=1023,Ni=1026,Vi=1027,mc=1028,gc=1029,rs=1030,bc=1031;var xc=1033,Oa=33776,Ba=33777,ka=33778,za=33779,_c=35840,vc=35841,yc=35842,Mc=35843,Sc=36196,Tc=37492,Ec=37496,Ac=37488,wc=37489,Ga=37490,Rc=37491,Cc=37808,Pc=37809,Ic=37810,Dc=37811,Lc=37812,Fc=37813,Nc=37814,Uc=37815,Oc=37816,Bc=37817,kc=37818,zc=37819,Gc=37820,Hc=37821,Vc=36492,Wc=36494,qc=36495,Xc=36283,jc=36284,Ha=36285,Kc=36286,Jc=2200,Va=2201,lf=2202,vs=2300,ys=2301,Do=2302,Wl=2303,bs=2400,xs=2401,ua=2402,Yc=2500,uf=2501,xu=0,Wa=1,Ur=2,hf=3200;var qa=0,df=1,Wi="",wt="srgb",gn="srgb-linear",ha="linear",ut="srgb";var Lo=7680;var ff=519,pf=512,mf=513,gf=514,_u=515,bf=516,xf=517,vu=518,yu=519,Mu=35044;var Su="300 es",Wn=2e3,pr=2001;function hm(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function dm(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function mr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function _f(){let i=mr("canvas");return i.style.display="block",i}var Zh={},gr=null;function da(...i){let e="THREE."+i.shift();gr?gr("log",e,...i):console.log(e,...i)}function vf(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ce(...i){i=vf(i);let e="THREE."+i.shift();if(gr)gr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function ze(...i){i=vf(i);let e="THREE."+i.shift();if(gr)gr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function _s(...i){let e=i.join(" ");e in Zh||(Zh[e]=!0,Ce(...i))}function yf(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Mf={[Fo]:Fo,[Uo]:ko,[Oo]:Oo,[dr]:Bo,[No]:No,[ko]:Uo,[zo]:zo,[Bo]:dr},ei=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],$h=1234567,ca=Math.PI/180,Ms=180/Math.PI;function bi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(cn[i&255]+cn[i>>8&255]+cn[i>>16&255]+cn[i>>24&255]+"-"+cn[e&255]+cn[e>>8&255]+"-"+cn[e>>16&15|64]+cn[e>>24&255]+"-"+cn[t&63|128]+cn[t>>8&255]+"-"+cn[t>>16&255]+cn[t>>24&255]+cn[n&255]+cn[n>>8&255]+cn[n>>16&255]+cn[n>>24&255]).toLowerCase()}function $e(i,e,t){return Math.max(e,Math.min(t,i))}function Tu(i,e){return(i%e+e)%e}function fm(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function pm(i,e,t){return i!==e?(t-i)/(e-i):0}function la(i,e,t){return(1-t)*i+t*e}function mm(i,e,t,n){return la(i,e,1-Math.exp(-t*n))}function gm(i,e=1){return e-Math.abs(Tu(i,e*2)-e)}function bm(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function xm(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function _m(i,e){return i+Math.floor(Math.random()*(e-i+1))}function vm(i,e){return i+Math.random()*(e-i)}function ym(i){return i*(.5-Math.random())}function Mm(i){i!==void 0&&($h=i);let e=$h+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Sm(i){return i*ca}function Tm(i){return i*Ms}function Em(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Am(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Eu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function wm(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),c=a(t/2),u=r((e+n)/2),h=a((e+n)/2),d=r((e-n)/2),f=a((e-n)/2),x=r((n-e)/2),v=a((n-e)/2);switch(s){case"XYX":i.set(o*h,c*d,c*f,o*u);break;case"YZY":i.set(c*f,o*h,c*d,o*u);break;case"ZXZ":i.set(c*d,c*f,o*h,o*u);break;case"XZX":i.set(o*h,c*v,c*x,o*u);break;case"YXY":i.set(c*x,o*h,c*v,o*u);break;case"ZYZ":i.set(c*v,c*x,o*h,o*u);break;default:Ce("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Zc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Au(i,e){if(e.constructor===Float32Array)return i;let t=Zc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function wu(i,e){if(e.constructor===Float32Array)return i;let t=Zc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var ks={DEG2RAD:ca,RAD2DEG:Ms,generateUUID:bi,clamp:$e,euclideanModulo:Tu,mapLinear:fm,inverseLerp:pm,lerp:la,damp:mm,pingpong:gm,smoothstep:bm,smootherstep:xm,randInt:_m,randFloat:vm,randFloatSpread:ym,seededRandom:Mm,degToRad:Sm,radToDeg:Tm,isPowerOfTwo:Em,ceilPowerOfTwo:Am,floorPowerOfTwo:Eu,setQuaternionFromProperEuler:wm,normalize:wu,denormalize:Au},Du=class Du{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Du.prototype.isVector2=!0;var ke=Du,ct=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],u=n[s+1],h=n[s+2],d=n[s+3],f=r[a+0],x=r[a+1],v=r[a+2],S=r[a+3];if(d!==S||c!==f||u!==x||h!==v){let g=c*f+u*x+h*v+d*S;g<0&&(f=-f,x=-x,v=-v,S=-S,g=-g);let b=1-o;if(g<.9995){let _=Math.acos(g),y=Math.sin(_);b=Math.sin(b*_)/y,o=Math.sin(o*_)/y,c=c*b+f*o,u=u*b+x*o,h=h*b+v*o,d=d*b+S*o}else{c=c*b+f*o,u=u*b+x*o,h=h*b+v*o,d=d*b+S*o;let _=1/Math.sqrt(c*c+u*u+h*h+d*d);c*=_,u*=_,h*=_,d*=_}}e[t]=c,e[t+1]=u,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],u=n[s+2],h=n[s+3],d=r[a],f=r[a+1],x=r[a+2],v=r[a+3];return e[t]=o*v+h*d+c*x-u*f,e[t+1]=c*v+h*f+u*d-o*x,e[t+2]=u*v+h*x+o*f-c*d,e[t+3]=h*v-o*d-c*f-u*x,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,u=o(n/2),h=o(s/2),d=o(r/2),f=c(n/2),x=c(s/2),v=c(r/2);switch(a){case"XYZ":this._x=f*h*d+u*x*v,this._y=u*x*d-f*h*v,this._z=u*h*v+f*x*d,this._w=u*h*d-f*x*v;break;case"YXZ":this._x=f*h*d+u*x*v,this._y=u*x*d-f*h*v,this._z=u*h*v-f*x*d,this._w=u*h*d+f*x*v;break;case"ZXY":this._x=f*h*d-u*x*v,this._y=u*x*d+f*h*v,this._z=u*h*v+f*x*d,this._w=u*h*d-f*x*v;break;case"ZYX":this._x=f*h*d-u*x*v,this._y=u*x*d+f*h*v,this._z=u*h*v-f*x*d,this._w=u*h*d+f*x*v;break;case"YZX":this._x=f*h*d+u*x*v,this._y=u*x*d+f*h*v,this._z=u*h*v-f*x*d,this._w=u*h*d-f*x*v;break;case"XZY":this._x=f*h*d-u*x*v,this._y=u*x*d-f*h*v,this._z=u*h*v+f*x*d,this._w=u*h*d+f*x*v;break;default:Ce("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],u=t[2],h=t[6],d=t[10],f=n+o+d;if(f>0){let x=.5/Math.sqrt(f+1);this._w=.25/x,this._x=(h-c)*x,this._y=(r-u)*x,this._z=(a-s)*x}else if(n>o&&n>d){let x=2*Math.sqrt(1+n-o-d);this._w=(h-c)/x,this._x=.25*x,this._y=(s+a)/x,this._z=(r+u)/x}else if(o>d){let x=2*Math.sqrt(1+o-n-d);this._w=(r-u)/x,this._x=(s+a)/x,this._y=.25*x,this._z=(c+h)/x}else{let x=2*Math.sqrt(1+d-n-o);this._w=(a-s)/x,this._x=(r+u)/x,this._y=(c+h)/x,this._z=.25*x}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($e(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,u=t._z,h=t._w;return this._x=n*h+a*o+s*u-r*c,this._y=s*h+a*c+r*o-n*u,this._z=r*h+a*u+n*c-s*o,this._w=a*h-n*o-s*c-r*u,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let u=Math.acos(o),h=Math.sin(u);c=Math.sin(c*u)/h,t=Math.sin(t*u)/h,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Lu=class Lu{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Qh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Qh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,u=2*(a*s-o*n),h=2*(o*t-r*s),d=2*(r*n-a*t);return this.x=t+c*u+a*d-o*h,this.y=n+c*h+o*u-r*d,this.z=s+c*d+r*h-a*u,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return _l.copy(this).projectOnVector(e),this.sub(_l)}reflect(e){return this.sub(_l.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Lu.prototype.isVector3=!0;var F=Lu,_l=new F,Qh=new ct,Fu=class Fu{constructor(e,t,n,s,r,a,o,c,u){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,u)}set(e,t,n,s,r,a,o,c,u){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=u,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],u=n[1],h=n[4],d=n[7],f=n[2],x=n[5],v=n[8],S=s[0],g=s[3],b=s[6],_=s[1],y=s[4],M=s[7],E=s[2],p=s[5],l=s[8];return r[0]=a*S+o*_+c*E,r[3]=a*g+o*y+c*p,r[6]=a*b+o*M+c*l,r[1]=u*S+h*_+d*E,r[4]=u*g+h*y+d*p,r[7]=u*b+h*M+d*l,r[2]=f*S+x*_+v*E,r[5]=f*g+x*y+v*p,r[8]=f*b+x*M+v*l,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],u=e[7],h=e[8];return t*a*h-t*o*u-n*r*h+n*o*c+s*r*u-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],u=e[7],h=e[8],d=h*a-o*u,f=o*c-h*r,x=u*r-a*c,v=t*d+n*f+s*x;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let S=1/v;return e[0]=d*S,e[1]=(s*u-h*n)*S,e[2]=(o*n-s*a)*S,e[3]=f*S,e[4]=(h*t-s*c)*S,e[5]=(s*r-o*t)*S,e[6]=x*S,e[7]=(n*c-u*t)*S,e[8]=(a*t-n*r)*S,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),u=Math.sin(r);return this.set(n*c,n*u,-n*(c*a+u*o)+a+e,-s*u,s*c,-s*(-u*a+c*o)+o+t,0,0,1),this}scale(e,t){return _s("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(vl.makeScale(e,t)),this}rotate(e){return _s("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(vl.makeRotation(-e)),this}translate(e,t){return _s("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(vl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Fu.prototype.isMatrix3=!0;var Ge=Fu,vl=new Ge,ed=new Ge().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),td=new Ge().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Rm(){let i={enabled:!0,workingColorSpace:gn,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ut&&(s.r=Fi(s.r),s.g=Fi(s.g),s.b=Fi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ut&&(s.r=hr(s.r),s.g=hr(s.g),s.b=hr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Wi?ha:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[gn]:{primaries:e,whitePoint:n,transfer:ha,toXYZ:ed,fromXYZ:td,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:wt},outputColorSpaceConfig:{drawingBufferColorSpace:wt}},[wt]:{primaries:e,whitePoint:n,transfer:ut,toXYZ:ed,fromXYZ:td,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:wt}}}),i}var je=Rm();function Fi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function hr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Zs,Go=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement=="undefined")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Zs===void 0&&(Zs=mr("canvas")),Zs.width=e.width,Zs.height=e.height;let s=Zs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Zs}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement!="undefined"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&e instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&e instanceof ImageBitmap){let t=mr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Fi(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Fi(t[n]/255)*255):t[n]=Fi(t[n]);return{data:t,width:e.width,height:e.height}}else return Ce("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Cm=0,br=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Cm++}),this.uuid=bi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement!="undefined"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame!="undefined"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(yl(s[a].image)):r.push(yl(s[a]))}else r=yl(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function yl(i){return typeof HTMLImageElement!="undefined"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&i instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&i instanceof ImageBitmap?Go.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ce("Texture: Unable to serialize Texture."),{})}var Pm=0,Ml=new F,Ht=class i extends ei{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Vn,s=Vn,r=Lt,a=En,o=wn,c=An,u=i.DEFAULT_ANISOTROPY,h=Wi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Pm++}),this.uuid=bi(),this.name="",this.source=new br(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=u,this.format=o,this.internalFormat=null,this.type=c,this.offset=new ke(0,0),this.repeat=new ke(1,1),this.center=new ke(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ge,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ml).x}get height(){return this.source.getSize(Ml).y}get depth(){return this.source.getSize(Ml).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ce(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ce(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==hu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case qn:e.x=e.x-Math.floor(e.x);break;case Vn:e.x=e.x<0?0:1;break;case fr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case qn:e.y=e.y-Math.floor(e.y);break;case Vn:e.y=e.y<0?0:1;break;case fr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ht.DEFAULT_IMAGE=null;Ht.DEFAULT_MAPPING=hu;Ht.DEFAULT_ANISOTROPY=1;var Nu=class Nu{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,u=c[0],h=c[4],d=c[8],f=c[1],x=c[5],v=c[9],S=c[2],g=c[6],b=c[10];if(Math.abs(h-f)<.01&&Math.abs(d-S)<.01&&Math.abs(v-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+S)<.1&&Math.abs(v+g)<.1&&Math.abs(u+x+b-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(u+1)/2,M=(x+1)/2,E=(b+1)/2,p=(h+f)/4,l=(d+S)/4,m=(v+g)/4;return y>M&&y>E?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=p/n,r=l/n):M>E?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=p/s,r=m/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=l/r,s=m/r),this.set(n,s,r,t),this}let _=Math.sqrt((g-v)*(g-v)+(d-S)*(d-S)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(g-v)/_,this.y=(d-S)/_,this.z=(f-h)/_,this.w=Math.acos((u+x+b-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this.w=$e(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this.w=$e(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Nu.prototype.isVector4=!0;var mt=Nu,Ho=class extends ei{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Lt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new mt(0,0,e,t),this.scissorTest=!1,this.viewport=new mt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Ht({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Lt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new br(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Nn=class extends Ho{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},fa=class extends Ht{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Vn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Vo=class extends Ht{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Vn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var ac=class ac{constructor(e,t,n,s,r,a,o,c,u,h,d,f,x,v,S,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,u,h,d,f,x,v,S,g)}set(e,t,n,s,r,a,o,c,u,h,d,f,x,v,S,g){let b=this.elements;return b[0]=e,b[4]=t,b[8]=n,b[12]=s,b[1]=r,b[5]=a,b[9]=o,b[13]=c,b[2]=u,b[6]=h,b[10]=d,b[14]=f,b[3]=x,b[7]=v,b[11]=S,b[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ac().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/$s.setFromMatrixColumn(e,0).length(),r=1/$s.setFromMatrixColumn(e,1).length(),a=1/$s.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),u=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let f=a*h,x=a*d,v=o*h,S=o*d;t[0]=c*h,t[4]=-c*d,t[8]=u,t[1]=x+v*u,t[5]=f-S*u,t[9]=-o*c,t[2]=S-f*u,t[6]=v+x*u,t[10]=a*c}else if(e.order==="YXZ"){let f=c*h,x=c*d,v=u*h,S=u*d;t[0]=f+S*o,t[4]=v*o-x,t[8]=a*u,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=x*o-v,t[6]=S+f*o,t[10]=a*c}else if(e.order==="ZXY"){let f=c*h,x=c*d,v=u*h,S=u*d;t[0]=f-S*o,t[4]=-a*d,t[8]=v+x*o,t[1]=x+v*o,t[5]=a*h,t[9]=S-f*o,t[2]=-a*u,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let f=a*h,x=a*d,v=o*h,S=o*d;t[0]=c*h,t[4]=v*u-x,t[8]=f*u+S,t[1]=c*d,t[5]=S*u+f,t[9]=x*u-v,t[2]=-u,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let f=a*c,x=a*u,v=o*c,S=o*u;t[0]=c*h,t[4]=S-f*d,t[8]=v*d+x,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-u*h,t[6]=x*d+v,t[10]=f-S*d}else if(e.order==="XZY"){let f=a*c,x=a*u,v=o*c,S=o*u;t[0]=c*h,t[4]=-d,t[8]=u*h,t[1]=f*d+S,t[5]=a*h,t[9]=x*d-v,t[2]=v*d-x,t[6]=o*h,t[10]=S*d+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Im,e,Dm)}lookAt(e,t,n){let s=this.elements;return Dn.subVectors(e,t),Dn.lengthSq()===0&&(Dn.z=1),Dn.normalize(),Ji.crossVectors(n,Dn),Ji.lengthSq()===0&&(Math.abs(n.z)===1?Dn.x+=1e-4:Dn.z+=1e-4,Dn.normalize(),Ji.crossVectors(n,Dn)),Ji.normalize(),ao.crossVectors(Dn,Ji),s[0]=Ji.x,s[4]=ao.x,s[8]=Dn.x,s[1]=Ji.y,s[5]=ao.y,s[9]=Dn.y,s[2]=Ji.z,s[6]=ao.z,s[10]=Dn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],u=n[12],h=n[1],d=n[5],f=n[9],x=n[13],v=n[2],S=n[6],g=n[10],b=n[14],_=n[3],y=n[7],M=n[11],E=n[15],p=s[0],l=s[4],m=s[8],A=s[12],T=s[1],C=s[5],I=s[9],k=s[13],L=s[2],q=s[6],j=s[10],V=s[14],ie=s[3],K=s[7],O=s[11],B=s[15];return r[0]=a*p+o*T+c*L+u*ie,r[4]=a*l+o*C+c*q+u*K,r[8]=a*m+o*I+c*j+u*O,r[12]=a*A+o*k+c*V+u*B,r[1]=h*p+d*T+f*L+x*ie,r[5]=h*l+d*C+f*q+x*K,r[9]=h*m+d*I+f*j+x*O,r[13]=h*A+d*k+f*V+x*B,r[2]=v*p+S*T+g*L+b*ie,r[6]=v*l+S*C+g*q+b*K,r[10]=v*m+S*I+g*j+b*O,r[14]=v*A+S*k+g*V+b*B,r[3]=_*p+y*T+M*L+E*ie,r[7]=_*l+y*C+M*q+E*K,r[11]=_*m+y*I+M*j+E*O,r[15]=_*A+y*k+M*V+E*B,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],u=e[13],h=e[2],d=e[6],f=e[10],x=e[14],v=e[3],S=e[7],g=e[11],b=e[15],_=c*x-u*f,y=o*x-u*d,M=o*f-c*d,E=a*x-u*h,p=a*f-c*h,l=a*d-o*h;return t*(S*_-g*y+b*M)-n*(v*_-g*E+b*p)+s*(v*y-S*E+b*l)-r*(v*M-S*p+g*l)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],u=e[6],h=e[10];return t*(a*h-o*u)-n*(r*h-o*c)+s*(r*u-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],u=e[7],h=e[8],d=e[9],f=e[10],x=e[11],v=e[12],S=e[13],g=e[14],b=e[15],_=t*o-n*a,y=t*c-s*a,M=t*u-r*a,E=n*c-s*o,p=n*u-r*o,l=s*u-r*c,m=h*S-d*v,A=h*g-f*v,T=h*b-x*v,C=d*g-f*S,I=d*b-x*S,k=f*b-x*g,L=_*k-y*I+M*C+E*T-p*A+l*m;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let q=1/L;return e[0]=(o*k-c*I+u*C)*q,e[1]=(s*I-n*k-r*C)*q,e[2]=(S*l-g*p+b*E)*q,e[3]=(f*p-d*l-x*E)*q,e[4]=(c*T-a*k-u*A)*q,e[5]=(t*k-s*T+r*A)*q,e[6]=(g*M-v*l-b*y)*q,e[7]=(h*l-f*M+x*y)*q,e[8]=(a*I-o*T+u*m)*q,e[9]=(n*T-t*I-r*m)*q,e[10]=(v*p-S*M+b*_)*q,e[11]=(d*M-h*p-x*_)*q,e[12]=(o*A-a*C-c*m)*q,e[13]=(t*C-n*A+s*m)*q,e[14]=(S*y-v*E-g*_)*q,e[15]=(h*E-d*y+f*_)*q,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,u=r*a,h=r*o;return this.set(u*a+n,u*o-s*c,u*c+s*o,0,u*o+s*c,h*o+n,h*c-s*a,0,u*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,u=r+r,h=a+a,d=o+o,f=r*u,x=r*h,v=r*d,S=a*h,g=a*d,b=o*d,_=c*u,y=c*h,M=c*d,E=n.x,p=n.y,l=n.z;return s[0]=(1-(S+b))*E,s[1]=(x+M)*E,s[2]=(v-y)*E,s[3]=0,s[4]=(x-M)*p,s[5]=(1-(f+b))*p,s[6]=(g+_)*p,s[7]=0,s[8]=(v+y)*l,s[9]=(g-_)*l,s[10]=(1-(f+S))*l,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=$s.set(s[0],s[1],s[2]).length(),o=$s.set(s[4],s[5],s[6]).length(),c=$s.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Zn.copy(this);let u=1/a,h=1/o,d=1/c;return Zn.elements[0]*=u,Zn.elements[1]*=u,Zn.elements[2]*=u,Zn.elements[4]*=h,Zn.elements[5]*=h,Zn.elements[6]*=h,Zn.elements[8]*=d,Zn.elements[9]*=d,Zn.elements[10]*=d,t.setFromRotationMatrix(Zn),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=Wn,c=!1){let u=this.elements,h=2*r/(t-e),d=2*r/(n-s),f=(t+e)/(t-e),x=(n+s)/(n-s),v,S;if(c)v=r/(a-r),S=a*r/(a-r);else if(o===Wn)v=-(a+r)/(a-r),S=-2*a*r/(a-r);else if(o===pr)v=-a/(a-r),S=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return u[0]=h,u[4]=0,u[8]=f,u[12]=0,u[1]=0,u[5]=d,u[9]=x,u[13]=0,u[2]=0,u[6]=0,u[10]=v,u[14]=S,u[3]=0,u[7]=0,u[11]=-1,u[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Wn,c=!1){let u=this.elements,h=2/(t-e),d=2/(n-s),f=-(t+e)/(t-e),x=-(n+s)/(n-s),v,S;if(c)v=1/(a-r),S=a/(a-r);else if(o===Wn)v=-2/(a-r),S=-(a+r)/(a-r);else if(o===pr)v=-1/(a-r),S=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return u[0]=h,u[4]=0,u[8]=0,u[12]=f,u[1]=0,u[5]=d,u[9]=0,u[13]=x,u[2]=0,u[6]=0,u[10]=v,u[14]=S,u[3]=0,u[7]=0,u[11]=0,u[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};ac.prototype.isMatrix4=!0;var Oe=ac,$s=new F,Zn=new Oe,Im=new F(0,0,0),Dm=new F(1,1,1),Ji=new F,ao=new F,Dn=new F,nd=new Oe,id=new ct,Xn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],u=s[5],h=s[9],d=s[2],f=s[6],x=s[10];switch(t){case"XYZ":this._y=Math.asin($e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,x),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,u),this._z=0);break;case"YXZ":this._x=Math.asin(-$e(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,x),this._z=Math.atan2(c,u)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin($e(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,x),this._z=Math.atan2(-a,u)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-$e(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,x),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,u));break;case"YZX":this._z=Math.asin($e(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,u),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,x));break;case"XZY":this._z=Math.asin(-$e(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,u),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,x),this._y=0);break;default:Ce("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return nd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(nd,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return id.setFromEuler(this),this.setFromQuaternion(id,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Xn.DEFAULT_ORDER="XYZ";var xr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Lm=0,sd=new F,Qs=new ct,Ri=new Oe,oo=new F,Qr=new F,Fm=new F,Nm=new ct,rd=new F(1,0,0),ad=new F(0,1,0),od=new F(0,0,1),cd={type:"added"},Um={type:"removed"},er={type:"childadded",child:null},Sl={type:"childremoved",child:null},Mt=class i extends ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Lm++}),this.uuid=bi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new F,t=new Xn,n=new ct,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Oe},normalMatrix:{value:new Ge}}),this.matrix=new Oe,this.matrixWorld=new Oe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new xr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Qs.setFromAxisAngle(e,t),this.quaternion.multiply(Qs),this}rotateOnWorldAxis(e,t){return Qs.setFromAxisAngle(e,t),this.quaternion.premultiply(Qs),this}rotateX(e){return this.rotateOnAxis(rd,e)}rotateY(e){return this.rotateOnAxis(ad,e)}rotateZ(e){return this.rotateOnAxis(od,e)}translateOnAxis(e,t){return sd.copy(e).applyQuaternion(this.quaternion),this.position.add(sd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(rd,e)}translateY(e){return this.translateOnAxis(ad,e)}translateZ(e){return this.translateOnAxis(od,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ri.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?oo.copy(e):oo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Qr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ri.lookAt(Qr,oo,this.up):Ri.lookAt(oo,Qr,this.up),this.quaternion.setFromRotationMatrix(Ri),s&&(Ri.extractRotation(s.matrixWorld),Qs.setFromRotationMatrix(Ri),this.quaternion.premultiply(Qs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ze("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(cd),er.child=e,this.dispatchEvent(er),er.child=null):ze("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Um),Sl.child=e,this.dispatchEvent(Sl),Sl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ri.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ri.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ri),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(cd),er.child=e,this.dispatchEvent(er),er.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Qr,e,Fm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Qr,Nm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let u=0,h=c.length;u<h;u++){let d=c[u];r(e.shapes,d)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,u=this.material.length;c<u;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),u=a(e.textures),h=a(e.images),d=a(e.shapes),f=a(e.skeletons),x=a(e.animations),v=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),u.length>0&&(n.textures=u),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),x.length>0&&(n.animations=x),v.length>0&&(n.nodes=v)}return n.object=s,n;function a(o){let c=[];for(let u in o){let h=o[u];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Mt.DEFAULT_UP=new F(0,1,0);Mt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var kt=class extends Mt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Om={type:"move"},_r=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new kt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new kt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new kt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,u=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(u&&e.hand){a=!0;for(let S of e.hand.values()){let g=t.getJointPose(S,n),b=this._getHandJoint(u,S);g!==null&&(b.matrix.fromArray(g.transform.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale),b.matrixWorldNeedsUpdate=!0,b.jointRadius=g.radius),b.visible=g!==null}let h=u.joints["index-finger-tip"],d=u.joints["thumb-tip"],f=h.position.distanceTo(d.position),x=.02,v=.005;u.inputState.pinching&&f>x+v?(u.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!u.inputState.pinching&&f<=x-v&&(u.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Om)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),u!==null&&(u.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new kt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Sf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yi={h:0,s:0,l:0},co={h:0,s:0,l:0};function Tl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var De=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=wt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,je.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=je.workingColorSpace){return this.r=e,this.g=t,this.b=n,je.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=je.workingColorSpace){if(e=Tu(e,1),t=$e(t,0,1),n=$e(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Tl(a,r,e+1/3),this.g=Tl(a,r,e),this.b=Tl(a,r,e-1/3)}return je.colorSpaceToWorking(this,s),this}setStyle(e,t=wt){function n(r){r!==void 0&&parseFloat(r)<1&&Ce("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ce("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ce("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=wt){let n=Sf[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ce("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Fi(e.r),this.g=Fi(e.g),this.b=Fi(e.b),this}copyLinearToSRGB(e){return this.r=hr(e.r),this.g=hr(e.g),this.b=hr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=wt){return je.workingToColorSpace(ln.copy(this),e),Math.round($e(ln.r*255,0,255))*65536+Math.round($e(ln.g*255,0,255))*256+Math.round($e(ln.b*255,0,255))}getHexString(e=wt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=je.workingColorSpace){je.workingToColorSpace(ln.copy(this),t);let n=ln.r,s=ln.g,r=ln.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,u,h=(o+a)/2;if(o===a)c=0,u=0;else{let d=a-o;switch(u=h<=.5?d/(a+o):d/(2-a-o),a){case n:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-n)/d+2;break;case r:c=(n-s)/d+4;break}c/=6}return e.h=c,e.s=u,e.l=h,e}getRGB(e,t=je.workingColorSpace){return je.workingToColorSpace(ln.copy(this),t),e.r=ln.r,e.g=ln.g,e.b=ln.b,e}getStyle(e=wt){je.workingToColorSpace(ln.copy(this),e);let t=ln.r,n=ln.g,s=ln.b;return e!==wt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Yi),this.setHSL(Yi.h+e,Yi.s+t,Yi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Yi),e.getHSL(co);let n=la(Yi.h,co.h,t),s=la(Yi.s,co.s,t),r=la(Yi.l,co.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ln=new De;De.NAMES=Sf;var pa=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new De(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ss=class extends Mt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Xn,this.environmentIntensity=1,this.environmentRotation=new Xn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},$n=new F,Ci=new F,El=new F,Pi=new F,tr=new F,nr=new F,ld=new F,Al=new F,wl=new F,Rl=new F,Cl=new mt,Pl=new mt,Il=new mt,ts=class i{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),$n.subVectors(e,t),s.cross($n);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){$n.subVectors(s,t),Ci.subVectors(n,t),El.subVectors(e,t);let a=$n.dot($n),o=$n.dot(Ci),c=$n.dot(El),u=Ci.dot(Ci),h=Ci.dot(El),d=a*u-o*o;if(d===0)return r.set(0,0,0),null;let f=1/d,x=(u*c-o*h)*f,v=(a*h-o*c)*f;return r.set(1-x-v,v,x)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Pi)===null?!1:Pi.x>=0&&Pi.y>=0&&Pi.x+Pi.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Pi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Pi.x),c.addScaledVector(a,Pi.y),c.addScaledVector(o,Pi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Cl.setScalar(0),Pl.setScalar(0),Il.setScalar(0),Cl.fromBufferAttribute(e,t),Pl.fromBufferAttribute(e,n),Il.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Cl,r.x),a.addScaledVector(Pl,r.y),a.addScaledVector(Il,r.z),a}static isFrontFacing(e,t,n,s){return $n.subVectors(n,t),Ci.subVectors(e,t),$n.cross(Ci).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return $n.subVectors(this.c,this.b),Ci.subVectors(this.a,this.b),$n.cross(Ci).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;tr.subVectors(s,n),nr.subVectors(r,n),Al.subVectors(e,n);let c=tr.dot(Al),u=nr.dot(Al);if(c<=0&&u<=0)return t.copy(n);wl.subVectors(e,s);let h=tr.dot(wl),d=nr.dot(wl);if(h>=0&&d<=h)return t.copy(s);let f=c*d-h*u;if(f<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),t.copy(n).addScaledVector(tr,a);Rl.subVectors(e,r);let x=tr.dot(Rl),v=nr.dot(Rl);if(v>=0&&x<=v)return t.copy(r);let S=x*u-c*v;if(S<=0&&u>=0&&v<=0)return o=u/(u-v),t.copy(n).addScaledVector(nr,o);let g=h*v-x*d;if(g<=0&&d-h>=0&&x-v>=0)return ld.subVectors(r,s),o=(d-h)/(d-h+(x-v)),t.copy(s).addScaledVector(ld,o);let b=1/(g+S+f);return a=S*b,o=f*b,t.copy(n).addScaledVector(tr,a).addScaledVector(nr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},un=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Qn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Qn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Qn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Qn):Qn.fromBufferAttribute(r,a),Qn.applyMatrix4(e.matrixWorld),this.expandByPoint(Qn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),lo.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),lo.copy(n.boundingBox)),lo.applyMatrix4(e.matrixWorld),this.union(lo)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Qn),Qn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ea),uo.subVectors(this.max,ea),ir.subVectors(e.a,ea),sr.subVectors(e.b,ea),rr.subVectors(e.c,ea),Zi.subVectors(sr,ir),$i.subVectors(rr,sr),fs.subVectors(ir,rr);let t=[0,-Zi.z,Zi.y,0,-$i.z,$i.y,0,-fs.z,fs.y,Zi.z,0,-Zi.x,$i.z,0,-$i.x,fs.z,0,-fs.x,-Zi.y,Zi.x,0,-$i.y,$i.x,0,-fs.y,fs.x,0];return!Dl(t,ir,sr,rr,uo)||(t=[1,0,0,0,1,0,0,0,1],!Dl(t,ir,sr,rr,uo))?!1:(ho.crossVectors(Zi,$i),t=[ho.x,ho.y,ho.z],Dl(t,ir,sr,rr,uo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Qn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Qn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ii[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ii[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ii[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ii[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ii[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ii[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ii[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ii[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ii),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ii=[new F,new F,new F,new F,new F,new F,new F,new F],Qn=new F,lo=new un,ir=new F,sr=new F,rr=new F,Zi=new F,$i=new F,fs=new F,ea=new F,uo=new F,ho=new F,ps=new F;function Dl(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ps.fromArray(i,r);let o=s.x*Math.abs(ps.x)+s.y*Math.abs(ps.y)+s.z*Math.abs(ps.z),c=e.dot(ps),u=t.dot(ps),h=n.dot(ps);if(Math.max(-Math.max(c,u,h),Math.min(c,u,h))>o)return!1}return!0}var Ot=new F,fo=new ke,Bm=0,lt=class extends ei{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Bm++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Mu,this.updateRanges=[],this.gpuType=On,this.version=0,this._normalizationScale=e!==void 0?Zc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)fo.fromBufferAttribute(this,t),fo.applyMatrix3(e),this.setXY(t,fo.x,fo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyMatrix3(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyMatrix4(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyNormalMatrix(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.transformDirection(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Au(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):wu(e,this.array)}};var ma=class extends lt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var ga=class extends lt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var nt=class extends lt{constructor(e,t,n){super(new Float32Array(e),t,n)}},km=new un,ta=new F,Ll=new F,Mn=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):km.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ta.subVectors(e,this.center);let t=ta.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(ta,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ll.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ta.copy(e.center).add(Ll)),this.expandByPoint(ta.copy(e.center).sub(Ll))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},zm=0,Hn=new Oe,Fl=new Mt,ar=new F,Ln=new un,na=new un,Jt=new F,Rt=class i extends ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:zm++}),this.uuid=bi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(hm(e)?ga:ma)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ge().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Hn.makeRotationFromQuaternion(e),this.applyMatrix4(Hn),this}rotateX(e){return Hn.makeRotationX(e),this.applyMatrix4(Hn),this}rotateY(e){return Hn.makeRotationY(e),this.applyMatrix4(Hn),this}rotateZ(e){return Hn.makeRotationZ(e),this.applyMatrix4(Hn),this}translate(e,t,n){return Hn.makeTranslation(e,t,n),this.applyMatrix4(Hn),this}scale(e,t,n){return Hn.makeScale(e,t,n),this.applyMatrix4(Hn),this}lookAt(e){return Fl.lookAt(e),Fl.updateMatrix(),this.applyMatrix4(Fl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ar).negate(),this.translate(ar.x,ar.y,ar.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new nt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ce("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new un);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Ln.setFromBufferAttribute(r),this.morphTargetsRelative?(Jt.addVectors(this.boundingBox.min,Ln.min),this.boundingBox.expandByPoint(Jt),Jt.addVectors(this.boundingBox.max,Ln.max),this.boundingBox.expandByPoint(Jt)):(this.boundingBox.expandByPoint(Ln.min),this.boundingBox.expandByPoint(Ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ze('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Mn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ze("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(Ln.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];na.setFromBufferAttribute(o),this.morphTargetsRelative?(Jt.addVectors(Ln.min,na.min),Ln.expandByPoint(Jt),Jt.addVectors(Ln.max,na.max),Ln.expandByPoint(Jt)):(Ln.expandByPoint(na.min),Ln.expandByPoint(na.max))}Ln.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Jt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Jt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let u=0,h=o.count;u<h;u++)Jt.fromBufferAttribute(o,u),c&&(ar.fromBufferAttribute(e,u),Jt.add(ar)),s=Math.max(s,n.distanceToSquared(Jt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ze('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ze("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new lt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],u=new Uint8Array(n.count);for(let A=0;A<n.count;A++)o[A]=new F,c[A]=new F;let h=new F,d=new F,f=new F,x=new ke,v=new ke,S=new ke,g=new F,b=new F;function _(A,T,C){u[A]=u[T]=u[C]=1,h.fromBufferAttribute(n,A),d.fromBufferAttribute(n,T),f.fromBufferAttribute(n,C),x.fromBufferAttribute(r,A),v.fromBufferAttribute(r,T),S.fromBufferAttribute(r,C),d.sub(h),f.sub(h),v.sub(x),S.sub(x);let I=1/(v.x*S.y-S.x*v.y);isFinite(I)&&(g.copy(d).multiplyScalar(S.y).addScaledVector(f,-v.y).multiplyScalar(I),b.copy(f).multiplyScalar(v.x).addScaledVector(d,-S.x).multiplyScalar(I),o[A].add(g),o[T].add(g),o[C].add(g),c[A].add(b),c[T].add(b),c[C].add(b))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let A=0,T=y.length;A<T;++A){let C=y[A],I=C.start,k=C.count;for(let L=I,q=I+k;L<q;L+=3)_(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let M=new F,E=new F,p=new F,l=new F;function m(A){p.fromBufferAttribute(s,A),l.copy(p);let T=o[A];M.copy(T),M.sub(p.multiplyScalar(p.dot(T))).normalize(),E.crossVectors(l,T);let I=E.dot(c[A])<0?-1:1;a.setXYZW(A,M.x,M.y,M.z,I)}for(let A=0,T=n.count;A<T;++A)u[A]&&m(A);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new lt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,x=n.count;f<x;f++)n.setXYZ(f,0,0,0);let s=new F,r=new F,a=new F,o=new F,c=new F,u=new F,h=new F,d=new F;if(e)for(let f=0,x=e.count;f<x;f+=3){let v=e.getX(f+0),S=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,v),r.fromBufferAttribute(t,S),a.fromBufferAttribute(t,g),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,v),c.fromBufferAttribute(n,S),u.fromBufferAttribute(n,g),o.add(h),c.add(h),u.add(h),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(S,c.x,c.y,c.z),n.setXYZ(g,u.x,u.y,u.z)}else for(let f=0,x=t.count;f<x;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Jt.fromBufferAttribute(e,t),Jt.normalize(),e.setXYZ(t,Jt.x,Jt.y,Jt.z)}toNonIndexed(){function e(o,c){let u=o.array,h=o.itemSize,d=o.normalized,f=new u.constructor(c.length*h),x=0,v=0;for(let S=0,g=c.length;S<g;S++){o.isInterleavedBufferAttribute?x=c[S]*o.data.stride+o.offset:x=c[S]*h;for(let b=0;b<h;b++)f[v++]=u[x++]}return new lt(f,h,d)}if(this.index===null)return Ce("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],u=e(c,n);t.setAttribute(o,u)}let r=this.morphAttributes;for(let o in r){let c=[],u=r[o];for(let h=0,d=u.length;h<d;h++){let f=u[h],x=e(f,n);c.push(x)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let u=a[o];t.addGroup(u.start,u.count,u.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let u in c)c[u]!==void 0&&(e[u]=c[u]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let u=n[c];e.data.attributes[c]=u.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let u=this.morphAttributes[c],h=[];for(let d=0,f=u.length;d<f;d++){let x=u[d];h.push(x.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let u in s){let h=s[u];this.setAttribute(u,h.clone(t))}let r=e.morphAttributes;for(let u in r){let h=[],d=r[u];for(let f=0,x=d.length;f<x;f++)h.push(d[f].clone(t));this.morphAttributes[u]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let u=0,h=a.length;u<h;u++){let d=a[u];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},vr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Mu,this.updateRanges=[],this.version=0,this.uuid=bi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ud(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ud(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function ud(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=bi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var mn=new F,yr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Zc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyMatrix4(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyNormalMatrix(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.transformDirection(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){da("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new lt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){da("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Au(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):wu(e,this.data.array)}},Nl=new F,Gm=new F,Hm=new Ge,Fn=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Nl.subVectors(n,t).cross(Gm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Nl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Hm.getNormalMatrix(e),s=this.coplanarPoint(Nl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Vm=0,bn=class extends ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Vm++}),this.uuid=bi(),this.name="",this.type="Material",this.blending=Dr,this.side=mi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=iu,this.blendDst=su,this.blendEquation=Ns,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new De(0,0,0),this.blendAlpha=0,this.depthFunc=dr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ff,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Lo,this.stencilZFail=Lo,this.stencilZPass=Lo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ce(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ce(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new De().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Fn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ke().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ke().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Di=new F,Ul=new F,po=new F,mo=new F,ns=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Di)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Di.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Di.copy(this.origin).addScaledVector(this.direction,t),Di.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Ul.copy(e).add(t).multiplyScalar(.5),po.copy(t).sub(e).normalize(),mo.copy(this.origin).sub(Ul);let r=e.distanceTo(t)*.5,a=-this.direction.dot(po),o=mo.dot(this.direction),c=-mo.dot(po),u=mo.lengthSq(),h=Math.abs(1-a*a),d,f,x,v;if(h>0)if(d=a*c-o,f=a*o-c,v=r*h,d>=0)if(f>=-v)if(f<=v){let S=1/h;d*=S,f*=S,x=d*(d+a*f+2*o)+f*(a*d+f+2*c)+u}else f=r,d=Math.max(0,-(a*f+o)),x=-d*d+f*(f+2*c)+u;else f=-r,d=Math.max(0,-(a*f+o)),x=-d*d+f*(f+2*c)+u;else f<=-v?(d=Math.max(0,-(-a*r+o)),f=d>0?-r:Math.min(Math.max(-r,-c),r),x=-d*d+f*(f+2*c)+u):f<=v?(d=0,f=Math.min(Math.max(-r,-c),r),x=f*(f+2*c)+u):(d=Math.max(0,-(a*r+o)),f=d>0?r:Math.min(Math.max(-r,-c),r),x=-d*d+f*(f+2*c)+u);else f=a>0?-r:r,d=Math.max(0,-(a*f+o)),x=-d*d+f*(f+2*c)+u;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Ul).addScaledVector(po,f),x}intersectSphere(e,t){if(e.radius<0)return null;Di.subVectors(e.center,this.origin);let n=Di.dot(this.direction),s=Di.dot(Di)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,u=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return u>=0?(n=(e.min.x-f.x)*u,s=(e.max.x-f.x)*u):(n=(e.max.x-f.x)*u,s=(e.min.x-f.x)*u),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-f.z)*d,c=(e.max.z-f.z)*d):(o=(e.max.z-f.z)*d,c=(e.min.z-f.z)*d),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Di)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,u=o.y,h=o.z,d=e.x-a.x,f=e.y-a.y,x=e.z-a.z,v=t.x-a.x,S=t.y-a.y,g=t.z-a.z,b=n.x-a.x,_=n.y-a.y,y=n.z-a.z,M=Math.abs(c),E=Math.abs(u),p=Math.abs(h),l,m,A,T,C,I,k,L,q,j,V,ie;if(M>=E&&M>=p?(A=c,I=d,q=v,ie=b,c>=0?(l=u,m=h,T=f,C=x,k=S,L=g,j=_,V=y):(l=h,m=u,T=x,C=f,k=g,L=S,j=y,V=_)):E>=p?(A=u,I=f,q=S,ie=_,u>=0?(l=h,m=c,T=x,C=d,k=g,L=v,j=y,V=b):(l=c,m=h,T=d,C=x,k=v,L=g,j=b,V=y)):(A=h,I=x,q=g,ie=y,h>=0?(l=c,m=u,T=d,C=f,k=v,L=S,j=b,V=_):(l=u,m=c,T=f,C=d,k=S,L=v,j=_,V=b)),A===0)return null;let K=l/A,O=m/A,B=1/A,le=T-K*I,xe=C-O*I,X=k-K*q,ee=L-O*q,ae=j-K*ie,Se=V-O*ie,ce=ae*ee-Se*X,te=le*Se-xe*ae,Le=X*xe-ee*le;if(s){if(ce<0||te<0||Le<0)return null}else if((ce<0||te<0||Le<0)&&(ce>0||te>0||Le>0))return null;let ne=ce+te+Le;if(ne===0)return null;let Ne=B*(ce*I+te*q+Le*ie);return(ne>0?Ne<0:Ne>0)?null:this.at(Ne/ne,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},St=class extends bn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new De(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xn,this.combine=cc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},hd=new Oe,ms=new ns,go=new Mn,dd=new F,bo=new F,xo=new F,_o=new F,Ol=new F,vo=new F,fd=new F,yo=new F,Ke=class extends Mt{constructor(e=new Rt,t=new St){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){vo.set(0,0,0);for(let c=0,u=r.length;c<u;c++){let h=o[c],d=r[c];h!==0&&(Ol.fromBufferAttribute(d,e),a?vo.addScaledVector(Ol,h):vo.addScaledVector(Ol.sub(t),h))}t.add(vo)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),go.copy(n.boundingSphere),go.applyMatrix4(r),ms.copy(e.ray).recast(e.near),!(go.containsPoint(ms.origin)===!1&&(ms.intersectSphere(go,dd)===null||ms.origin.distanceToSquared(dd)>(e.far-e.near)**2))&&(hd.copy(r).invert(),ms.copy(e.ray).applyMatrix4(hd),!(n.boundingBox!==null&&ms.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ms)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,u=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,x=r.drawRange;if(o!==null)if(Array.isArray(a))for(let v=0,S=f.length;v<S;v++){let g=f[v],b=a[g.materialIndex],_=Math.max(g.start,x.start),y=Math.min(o.count,Math.min(g.start+g.count,x.start+x.count));for(let M=_,E=y;M<E;M+=3){let p=o.getX(M),l=o.getX(M+1),m=o.getX(M+2);s=Mo(this,b,e,n,u,h,d,p,l,m),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let v=Math.max(0,x.start),S=Math.min(o.count,x.start+x.count);for(let g=v,b=S;g<b;g+=3){let _=o.getX(g),y=o.getX(g+1),M=o.getX(g+2);s=Mo(this,a,e,n,u,h,d,_,y,M),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let v=0,S=f.length;v<S;v++){let g=f[v],b=a[g.materialIndex],_=Math.max(g.start,x.start),y=Math.min(c.count,Math.min(g.start+g.count,x.start+x.count));for(let M=_,E=y;M<E;M+=3){let p=M,l=M+1,m=M+2;s=Mo(this,b,e,n,u,h,d,p,l,m),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let v=Math.max(0,x.start),S=Math.min(c.count,x.start+x.count);for(let g=v,b=S;g<b;g+=3){let _=g,y=g+1,M=g+2;s=Mo(this,a,e,n,u,h,d,_,y,M),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function Wm(i,e,t,n,s,r,a,o){let c;if(e.side===tn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===mi,o),c===null)return null;yo.copy(o),yo.applyMatrix4(i.matrixWorld);let u=t.ray.origin.distanceTo(yo);return u<t.near||u>t.far?null:{distance:u,point:yo.clone(),object:i}}function Mo(i,e,t,n,s,r,a,o,c,u){i.getVertexPosition(o,bo),i.getVertexPosition(c,xo),i.getVertexPosition(u,_o);let h=Wm(i,e,t,n,bo,xo,_o,fd);if(h){let d=new F;ts.getBarycoord(fd,bo,xo,_o,d),s&&(h.uv=ts.getInterpolatedAttribute(s,o,c,u,d,new ke)),r&&(h.uv1=ts.getInterpolatedAttribute(r,o,c,u,d,new ke)),a&&(h.normal=ts.getInterpolatedAttribute(a,o,c,u,d,new F),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:c,c:u,normal:new F,materialIndex:0};ts.getNormal(bo,xo,_o,f.normal),h.face=f,h.barycoord=d}return h}var ia=new mt,pd=new mt,md=new mt,qm=new mt,gd=new Oe,So=new F,Bl=new Mn,bd=new Oe,kl=new ns,Ts=class extends Ke{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Vl,this.bindMatrix=new Oe,this.bindMatrixInverse=new Oe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new un),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,So),this.boundingBox.expandByPoint(So)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Mn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,So),this.boundingSphere.expandByPoint(So)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Bl.copy(this.boundingSphere),Bl.applyMatrix4(s),e.ray.intersectsSphere(Bl)!==!1&&(bd.copy(s).invert(),kl.copy(e.ray).applyMatrix4(bd),!(this.boundingBox!==null&&kl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,kl)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new mt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Vl?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===cf?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ce("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;pd.fromBufferAttribute(s.attributes.skinIndex,e),md.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(ia.copy(t),t.set(0,0,0,0)):(ia.set(t.x,t.y,t.z,1),t.set(0,0,0)),ia.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=md.getComponent(r);if(a!==0){let o=pd.getComponent(r);gd.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(qm.copy(ia).applyMatrix4(gd),a)}}return t.isVector4&&(t.w=ia.w),t.applyMatrix4(this.bindMatrixInverse)}},Mr=class extends Mt{constructor(){super(),this.isBone=!0,this.type="Bone"}},is=class extends Ht{constructor(e=null,t=1,n=1,s,r,a,o,c,u=Dt,h=Dt,d,f){super(null,a,o,c,u,h,s,r,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},xd=new Oe,Xm=new Oe,ba=class i{constructor(e=[],t=[]){this.uuid=bi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Ce("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Oe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Oe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:Xm;xd.multiplyMatrices(o,t[r]),xd.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new is(t,e,e,wn,On);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(Ce("Skeleton: No bone found with UUID:",r),a=new Mr),this.bones.push(a),this.boneInverses.push(new Oe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},Ui=class extends lt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},or=new Oe,_d=new Oe,To=[],vd=new un,jm=new Oe,sa=new Ke,ra=new Mn,Es=class extends Ke{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ui(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,jm)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new un),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,or),vd.copy(e.boundingBox).applyMatrix4(or),this.boundingBox.union(vd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Mn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,or),ra.copy(e.boundingSphere).applyMatrix4(or),this.boundingSphere.union(ra)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(sa.geometry=this.geometry,sa.material=this.material,sa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ra.copy(this.boundingSphere),ra.applyMatrix4(n),e.ray.intersectsSphere(ra)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,or),_d.multiplyMatrices(n,or),sa.matrixWorld=_d,sa.raycast(e,To);for(let a=0,o=To.length;a<o;a++){let c=To[a];c.instanceId=r,c.object=this,t.push(c)}To.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ui(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new is(new Float32Array(s*this.count),s,this.count,mc,On));let r=this.morphTexture.source.data.data,a=0;for(let u=0;u<n.length;u++)a+=n[u];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},gs=new Mn,Km=new ke(.5,.5),Eo=new F,ss=class{constructor(e=new Fn,t=new Fn,n=new Fn,s=new Fn,r=new Fn,a=new Fn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Wn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],u=r[3],h=r[4],d=r[5],f=r[6],x=r[7],v=r[8],S=r[9],g=r[10],b=r[11],_=r[12],y=r[13],M=r[14],E=r[15];if(s[0].setComponents(u-a,x-h,b-v,E-_).normalize(),s[1].setComponents(u+a,x+h,b+v,E+_).normalize(),s[2].setComponents(u+o,x+d,b+S,E+y).normalize(),s[3].setComponents(u-o,x-d,b-S,E-y).normalize(),n)s[4].setComponents(c,f,g,M).normalize(),s[5].setComponents(u-c,x-f,b-g,E-M).normalize();else if(s[4].setComponents(u-c,x-f,b-g,E-M).normalize(),t===Wn)s[5].setComponents(u+c,x+f,b+g,E+M).normalize();else if(t===pr)s[5].setComponents(c,f,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),gs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),gs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(gs)}intersectsSprite(e){gs.center.set(0,0,0);let t=Km.distanceTo(e.center);return gs.radius=.7071067811865476+t,gs.applyMatrix4(e.matrixWorld),this.intersectsSphere(gs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Eo.x=s.normal.x>0?e.max.x:e.min.x,Eo.y=s.normal.y>0?e.max.y:e.min.y,Eo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Eo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},yd=new Oe,Wo=class i{constructor(){this.coordinateSystem=Wn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];yd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ss),n[s].setFromProjectionMatrix(yd,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ss),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Sr=class extends bn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new De(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},qo=new F,Xo=new F,Md=new Oe,aa=new ns,Ao=new Mn,zl=new F,Sd=new F,As=class extends Mt{constructor(e=new Rt,t=new Sr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)qo.fromBufferAttribute(t,s-1),Xo.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=qo.distanceTo(Xo);e.setAttribute("lineDistance",new nt(n,1))}else Ce("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ao.copy(n.boundingSphere),Ao.applyMatrix4(s),Ao.radius+=r,e.ray.intersectsSphere(Ao)===!1)return;Md.copy(s).invert(),aa.copy(e.ray).applyMatrix4(Md);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,u=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let x=Math.max(0,a.start),v=Math.min(h.count,a.start+a.count);for(let S=x,g=v-1;S<g;S+=u){let b=h.getX(S),_=h.getX(S+1),y=wo(this,e,aa,c,b,_,S);y&&t.push(y)}if(this.isLineLoop){let S=h.getX(v-1),g=h.getX(x),b=wo(this,e,aa,c,S,g,v-1);b&&t.push(b)}}else{let x=Math.max(0,a.start),v=Math.min(f.count,a.start+a.count);for(let S=x,g=v-1;S<g;S+=u){let b=wo(this,e,aa,c,S,S+1,S);b&&t.push(b)}if(this.isLineLoop){let S=wo(this,e,aa,c,v-1,x,v-1);S&&t.push(S)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function wo(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(qo.fromBufferAttribute(o,s),Xo.fromBufferAttribute(o,r),t.distanceSqToSegment(qo,Xo,zl,Sd)>n)return;zl.applyMatrix4(i.matrixWorld);let u=e.ray.origin.distanceTo(zl);if(!(u<e.near||u>e.far))return{distance:u,point:Sd.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Td=new F,Ed=new F,xa=class extends As{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Td.fromBufferAttribute(t,s),Ed.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Td.distanceTo(Ed);e.setAttribute("lineDistance",new nt(n,1))}else Ce("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},_a=class extends As{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Tr=class extends bn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new De(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ad=new Oe,ql=new ns,Ro=new Mn,Co=new F,va=class extends Mt{constructor(e=new Rt,t=new Tr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ro.copy(n.boundingSphere),Ro.applyMatrix4(s),Ro.radius+=r,e.ray.intersectsSphere(Ro)===!1)return;Ad.copy(s).invert(),ql.copy(e.ray).applyMatrix4(Ad);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,u=n.index,d=n.attributes.position;if(u!==null){let f=Math.max(0,a.start),x=Math.min(u.count,a.start+a.count);for(let v=f,S=x;v<S;v++){let g=u.getX(v);Co.fromBufferAttribute(d,g),wd(Co,g,c,s,e,t,this)}}else{let f=Math.max(0,a.start),x=Math.min(d.count,a.start+a.count);for(let v=f,S=x;v<S;v++)Co.fromBufferAttribute(d,v),wd(Co,v,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function wd(i,e,t,n,s,r,a){let o=ql.distanceSqToPoint(i);if(o<t){let c=new F;ql.closestPointToPoint(i,c),c.applyMatrix4(n);let u=s.ray.origin.distanceTo(c);if(u<s.near||u>s.far)return;r.push({distance:u,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ya=class extends Ht{constructor(e=[],t=Us,n,s,r,a,o,c,u,h){super(e,t,n,s,r,a,o,c,u,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ws=class extends Ht{constructor(e,t,n,s,r,a,o,c,u){super(e,t,n,s,r,a,o,c,u),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Oi=class extends Ht{constructor(e,t,n=si,s,r,a,o=Dt,c=Dt,u,h=Ni,d=1){if(h!==Ni&&h!==Vi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:d};super(f,s,r,a,o,c,h,n,u),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new br(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ma=class extends Oi{constructor(e,t=si,n=Us,s,r,a=Dt,o=Dt,c,u=Ni){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,c,u),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Sa=class extends Ht{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Un=class i extends Rt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],u=[],h=[],d=[],f=0,x=0;v("z","y","x",-1,-1,n,t,e,a,r,0),v("z","y","x",1,-1,n,t,-e,a,r,1),v("x","z","y",1,1,e,n,t,s,a,2),v("x","z","y",1,-1,e,n,-t,s,a,3),v("x","y","z",1,-1,e,t,n,s,r,4),v("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new nt(u,3)),this.setAttribute("normal",new nt(h,3)),this.setAttribute("uv",new nt(d,2));function v(S,g,b,_,y,M,E,p,l,m,A){let T=M/l,C=E/m,I=M/2,k=E/2,L=p/2,q=l+1,j=m+1,V=0,ie=0,K=new F;for(let O=0;O<j;O++){let B=O*C-k;for(let le=0;le<q;le++){let xe=le*T-I;K[S]=xe*_,K[g]=B*y,K[b]=L,u.push(K.x,K.y,K.z),K[S]=0,K[g]=0,K[b]=p>0?1:-1,h.push(K.x,K.y,K.z),d.push(le/l),d.push(1-O/m),V+=1}}for(let O=0;O<m;O++)for(let B=0;B<l;B++){let le=f+B+q*O,xe=f+B+q*(O+1),X=f+(B+1)+q*(O+1),ee=f+(B+1)+q*O;c.push(le,xe,ee),c.push(xe,X,ee),ie+=6}o.addGroup(x,ie,A),x+=ie,f+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Er=class i extends Rt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],u=new F,h=new ke;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let d=0,f=3;d<=t;d++,f+=3){let x=n+d/t*s;u.x=e*Math.cos(x),u.y=e*Math.sin(x),a.push(u.x,u.y,u.z),o.push(0,0,1),h.x=(a[f]/e+1)/2,h.y=(a[f+1]/e+1)/2,c.push(h.x,h.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new nt(a,3)),this.setAttribute("normal",new nt(o,3)),this.setAttribute("uv",new nt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},ti=class i extends Rt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let u=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],f=[],x=[],v=0,S=[],g=n/2,b=0;_(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new nt(d,3)),this.setAttribute("normal",new nt(f,3)),this.setAttribute("uv",new nt(x,2));function _(){let M=new F,E=new F,p=0,l=(t-e)/n;for(let m=0;m<=r;m++){let A=[],T=m/r,C=T*(t-e)+e;for(let I=0;I<=s;I++){let k=I/s,L=k*c+o,q=Math.sin(L),j=Math.cos(L);E.x=C*q,E.y=-T*n+g,E.z=C*j,d.push(E.x,E.y,E.z),M.set(q,l,j).normalize(),f.push(M.x,M.y,M.z),x.push(k,1-T),A.push(v++)}S.push(A)}for(let m=0;m<s;m++)for(let A=0;A<r;A++){let T=S[A][m],C=S[A+1][m],I=S[A+1][m+1],k=S[A][m+1];(e>0||A!==0)&&(h.push(T,C,k),p+=3),(t>0||A!==r-1)&&(h.push(C,I,k),p+=3)}u.addGroup(b,p,0),b+=p}function y(M){let E=v,p=new ke,l=new F,m=0,A=M===!0?e:t,T=M===!0?1:-1;for(let I=1;I<=s;I++)d.push(0,g*T,0),f.push(0,T,0),x.push(.5,.5),v++;let C=v;for(let I=0;I<=s;I++){let L=I/s*c+o,q=Math.cos(L),j=Math.sin(L);l.x=A*j,l.y=g*T,l.z=A*q,d.push(l.x,l.y,l.z),f.push(0,T,0),p.x=q*.5+.5,p.y=j*.5*T+.5,x.push(p.x,p.y),v++}for(let I=0;I<s;I++){let k=E+I,L=C+I;M===!0?h.push(L,L+1,k):h.push(L+1,L,k),m+=3}u.addGroup(b,m,M===!0?1:2),b+=m}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Ta=class i extends ti{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},jo=class i extends Rt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),u(n),h(),this.setAttribute("position",new nt(r,3)),this.setAttribute("normal",new nt(r.slice(),3)),this.setAttribute("uv",new nt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let y=new F,M=new F,E=new F;for(let p=0;p<t.length;p+=3)x(t[p+0],y),x(t[p+1],M),x(t[p+2],E),c(y,M,E,_)}function c(_,y,M,E){let p=E+1,l=[];for(let m=0;m<=p;m++){l[m]=[];let A=_.clone().lerp(M,m/p),T=y.clone().lerp(M,m/p),C=p-m;for(let I=0;I<=C;I++)I===0&&m===p?l[m][I]=A:l[m][I]=A.clone().lerp(T,I/C)}for(let m=0;m<p;m++)for(let A=0;A<2*(p-m)-1;A++){let T=Math.floor(A/2);A%2===0?(f(l[m][T+1]),f(l[m+1][T]),f(l[m][T])):(f(l[m][T+1]),f(l[m+1][T+1]),f(l[m+1][T]))}}function u(_){let y=new F;for(let M=0;M<r.length;M+=3)y.x=r[M+0],y.y=r[M+1],y.z=r[M+2],y.normalize().multiplyScalar(_),r[M+0]=y.x,r[M+1]=y.y,r[M+2]=y.z}function h(){let _=new F;for(let y=0;y<r.length;y+=3){_.x=r[y+0],_.y=r[y+1],_.z=r[y+2];let M=g(_)/2/Math.PI+.5,E=b(_)/Math.PI+.5;a.push(M,1-E)}v(),d()}function d(){for(let _=0;_<a.length;_+=6){let y=a[_+0],M=a[_+2],E=a[_+4],p=Math.max(y,M,E),l=Math.min(y,M,E);p>.9&&l<.1&&(y<.2&&(a[_+0]+=1),M<.2&&(a[_+2]+=1),E<.2&&(a[_+4]+=1))}}function f(_){r.push(_.x,_.y,_.z)}function x(_,y){let M=_*3;y.x=e[M+0],y.y=e[M+1],y.z=e[M+2]}function v(){let _=new F,y=new F,M=new F,E=new F,p=new ke,l=new ke,m=new ke;for(let A=0,T=0;A<r.length;A+=9,T+=6){_.set(r[A+0],r[A+1],r[A+2]),y.set(r[A+3],r[A+4],r[A+5]),M.set(r[A+6],r[A+7],r[A+8]),p.set(a[T+0],a[T+1]),l.set(a[T+2],a[T+3]),m.set(a[T+4],a[T+5]),E.copy(_).add(y).add(M).divideScalar(3);let C=g(E);S(p,T+0,_,C),S(l,T+2,y,C),S(m,T+4,M,C)}}function S(_,y,M,E){E<0&&_.x===1&&(a[y]=_.x-1),M.x===0&&M.z===0&&(a[y]=E/2/Math.PI+.5)}function g(_){return Math.atan2(_.z,-_.x)}function b(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var Ea=class i extends jo{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Sn=class i extends Rt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),u=o+1,h=c+1,d=e/o,f=t/c,x=[],v=[],S=[],g=[];for(let b=0;b<h;b++){let _=b*f-a;for(let y=0;y<u;y++){let M=y*d-r;v.push(M,-_,0),S.push(0,0,1),g.push(y/o),g.push(1-b/c)}}for(let b=0;b<c;b++)for(let _=0;_<o;_++){let y=_+u*b,M=_+u*(b+1),E=_+1+u*(b+1),p=_+1+u*b;x.push(y,M,p),x.push(M,E,p)}this.setIndex(x),this.setAttribute("position",new nt(v,3)),this.setAttribute("normal",new nt(S,3)),this.setAttribute("uv",new nt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Rs=class i extends Rt{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],c=[],u=[],h=[],d=e,f=(t-e)/s,x=new F,v=new ke;for(let S=0;S<=s;S++){for(let g=0;g<=n;g++){let b=r+g/n*a;x.x=d*Math.cos(b),x.y=d*Math.sin(b),c.push(x.x,x.y,x.z),u.push(0,0,1),v.x=(x.x/t+1)/2,v.y=(x.y/t+1)/2,h.push(v.x,v.y)}d+=f}for(let S=0;S<s;S++){let g=S*(n+1);for(let b=0;b<n;b++){let _=b+g,y=_,M=_+n+1,E=_+n+2,p=_+1;o.push(y,M,p),o.push(M,E,p)}}this.setIndex(o),this.setAttribute("position",new nt(c,3)),this.setAttribute("normal",new nt(u,3)),this.setAttribute("uv",new nt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Ar=class i extends Rt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),u=0,h=[],d=new F,f=new F,x=[],v=[],S=[],g=[];for(let b=0;b<=n;b++){let _=[],y=b/n,M=a+y*o,E=e*Math.cos(M),p=Math.sqrt(e*e-E*E),l=0;b===0&&a===0?l=.5/t:b===n&&c===Math.PI&&(l=-.5/t);for(let m=0;m<=t;m++){let A=m/t,T=s+A*r;d.x=-p*Math.cos(T),d.y=E,d.z=p*Math.sin(T),v.push(d.x,d.y,d.z),f.copy(d).normalize(),S.push(f.x,f.y,f.z),g.push(A+l,1-y),_.push(u++)}h.push(_)}for(let b=0;b<n;b++)for(let _=0;_<t;_++){let y=h[b][_+1],M=h[b][_],E=h[b+1][_],p=h[b+1][_+1];(b!==0||a>0)&&x.push(y,M,p),(b!==n-1||c<Math.PI)&&x.push(M,E,p)}this.setIndex(x),this.setAttribute("position",new nt(v,3)),this.setAttribute("normal",new nt(S,3)),this.setAttribute("uv",new nt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var wr=class i extends Rt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let c=[],u=[],h=[],d=[],f=new F,x=new F,v=new F;for(let S=0;S<=n;S++){let g=a+S/n*o;for(let b=0;b<=s;b++){let _=b/s*r;x.x=(e+t*Math.cos(g))*Math.cos(_),x.y=(e+t*Math.cos(g))*Math.sin(_),x.z=t*Math.sin(g),u.push(x.x,x.y,x.z),f.x=e*Math.cos(_),f.y=e*Math.sin(_),v.subVectors(x,f).normalize(),h.push(v.x,v.y,v.z),d.push(b/s),d.push(S/n)}}for(let S=1;S<=n;S++)for(let g=1;g<=s;g++){let b=(s+1)*S+g-1,_=(s+1)*(S-1)+g-1,y=(s+1)*(S-1)+g,M=(s+1)*S+g;c.push(b,_,M),c.push(_,y,M)}this.setIndex(c),this.setAttribute("position",new nt(u,3)),this.setAttribute("normal",new nt(h,3)),this.setAttribute("uv",new nt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function zs(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Rd(s))s.isRenderTargetTexture?(Ce("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Rd(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function hn(i){let e={};for(let t=0;t<i.length;t++){let n=zs(i[t]);for(let s in n)e[s]=n[s]}return e}function Rd(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Jm(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Ru(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:je.workingColorSpace}var Tf={clone:zs,merge:hn},Ym=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Zm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,di=class extends bn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ym,this.fragmentShader=Zm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=zs(e.uniforms),this.uniformsGroups=Jm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new De().setHex(s.value);break;case"v2":this.uniforms[n].value=new ke().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new mt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Ge().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Oe().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ko=class extends di{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Qt=class extends bn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new De(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new De(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qa,this.normalScale=new ke(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},en=class extends Qt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ke(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return $e(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new De(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new De(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new De(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return _s('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){_s('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Aa=class extends bn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new De(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new De(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qa,this.normalScale=new ke(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xn,this.combine=cc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Jo=class extends bn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=hf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Yo=class extends bn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function es(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function oa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function $m(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function Cd(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let c=0;c!==e;++c)s[a++]=i[o+c]}return s}function Qm(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var fi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Zo=class extends fi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:bs,endingEnd:bs}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case xs:r=e,o=2*t-n;break;case ua:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case xs:a=e,c=2*n-t;break;case ua:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let u=(n-t)*.5,h=this.valueSize;this._weightPrev=u/(t-o),this._weightNext=u/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,u=c-o,h=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,x=this._weightNext,v=(n-t)/(s-t),S=v*v,g=S*v,b=-f*g+2*f*S-f*v,_=(1+f)*g+(-1.5-2*f)*S+(-.5+f)*v+1,y=(-1-x)*g+(1.5+x)*S+.5*v,M=x*g-x*S;for(let E=0;E!==o;++E)r[E]=b*a[h+E]+_*a[u+E]+y*a[c+E]+M*a[d+E];return r}},wa=class extends fi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,u=c-o,h=(n-t)/(s-t),d=1-h;for(let f=0;f!==o;++f)r[f]=a[u+f]*d+a[c+f]*h;return r}},$o=class extends fi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Qo=class extends fi{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,u=c-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let v=(n-t)/(s-t),S=1-v;for(let g=0;g!==o;++g)r[g]=a[u+g]*S+a[c+g]*v;return r}let f=o*2,x=e-1;for(let v=0;v!==o;++v){let S=a[u+v],g=a[c+v],b=x*f+v*2,_=d[b],y=d[b+1],M=e*f+v*2,E=h[M],p=h[M+1],l=t0(n,t,_,E,s);r[v]=Ef(l,S,y,p,g)}return r}};function Ef(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function e0(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function t0(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Ef(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=e0(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Tn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=es(t,this.TimeBufferType),this.values=es(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:es(e.times,Array),values:es(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),oa(e.settings)&&(n.settings={inTangents:es(e.settings.inTangents,Array),outTangents:es(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new $o(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new wa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Zo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Qo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case vs:t=this.InterpolantFactoryMethodDiscrete;break;case ys:t=this.InterpolantFactoryMethodLinear;break;case Do:t=this.InterpolantFactoryMethodSmooth;break;case Wl:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ce("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return vs;case this.InterpolantFactoryMethodLinear:return ys;case this.InterpolantFactoryMethodSmooth:return Do;case this.InterpolantFactoryMethodBezier:return Wl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;oa(this.settings)&&(Pd(this.settings.inTangents,e),Pd(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;oa(this.settings)&&(Id(this.settings.inTangents,e),Id(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ze("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(ze("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){ze("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){ze("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&dm(s))for(let o=0,c=s.length;o!==c;++o){let u=s[o];if(isNaN(u)){ze("KeyframeTrack: Value is not a valid number.",this,o,u),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Do,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,u=e[o],h=e[o+1];if(u!==h&&(o!==1||u!==e[0]))if(s)c=!0;else{let d=o*n,f=d-n,x=d+n;for(let v=0;v!==n;++v){let S=t[d+v];if(S!==t[f+v]||S!==t[x+v]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let d=o*n,f=a*n;for(let x=0;x!==n;++x)t[f+x]=t[d+x]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,u=0;u!==n;++u)t[c+u]=t[o+u];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,oa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Pd(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Id(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Tn.prototype.ValueTypeName="";Tn.prototype.TimeBufferType=Float32Array;Tn.prototype.ValueBufferType=Float32Array;Tn.prototype.DefaultInterpolation=ys;var Bi=class extends Tn{constructor(e,t,n){super(e,t,n)}};Bi.prototype.ValueTypeName="bool";Bi.prototype.ValueBufferType=Array;Bi.prototype.DefaultInterpolation=vs;Bi.prototype.InterpolantFactoryMethodLinear=void 0;Bi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ra=class extends Tn{constructor(e,t,n,s){super(e,t,n,s)}};Ra.prototype.ValueTypeName="color";var ki=class extends Tn{constructor(e,t,n,s){super(e,t,n,s)}};ki.prototype.ValueTypeName="number";var ec=class extends fi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),u=e*o;for(let h=u+o;u!==h;u+=4)ct.slerpFlat(r,0,a,u-o,a,u,c);return r}},ni=class extends Tn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new ec(this.times,this.values,this.getValueSize(),e)}};ni.prototype.ValueTypeName="quaternion";ni.prototype.InterpolantFactoryMethodSmooth=void 0;var zi=class extends Tn{constructor(e,t,n){super(e,t,n)}};zi.prototype.ValueTypeName="string";zi.prototype.ValueBufferType=Array;zi.prototype.DefaultInterpolation=vs;zi.prototype.InterpolantFactoryMethodLinear=void 0;zi.prototype.InterpolantFactoryMethodSmooth=void 0;var ii=class extends Tn{constructor(e,t,n,s){super(e,t,n,s)}};ii.prototype.ValueTypeName="vector";var Gi=class{constructor(e="",t=-1,n=[],s=Yc){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=bi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(i0(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(Tn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let c=[],u=[];c.push((o+r-1)%r,o,(o+1)%r),u.push(0,1,0);let h=$m(c);c=Cd(c,1,h),u=Cd(u,1,h),!s&&c[0]===0&&(c.push(r),u.push(u[0])),a.push(new ki(".morphTargetInfluences["+t[o].name+"]",c,u).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,c=e.length;o<c;o++){let u=e[o],h=u.name.match(r);if(h&&h.length>1){let d=h[1],f=s[d];f||(s[d]=f=[]),f.push(u)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function n0(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return ki;case"vector":case"vector2":case"vector3":case"vector4":return ii;case"color":return Ra;case"quaternion":return ni;case"bool":case"boolean":return Bi;case"string":return zi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function i0(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=n0(i.type);if(i.times===void 0){let n=[],s=[];Qm(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),oa(i.settings)&&(t.settings={inTangents:es(i.settings.inTangents,Float32Array),outTangents:es(i.settings.outTangents,Float32Array)}),t}var hi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(Dd(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!Dd(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Dd(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var tc=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,u=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return u.push(h,d),this},this.removeHandler=function(h){let d=u.indexOf(h);return d!==-1&&u.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=u.length;d<f;d+=2){let x=u[d],v=u[d+1];if(x.global&&(x.lastIndex=0),x.test(h))return v}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Af=new tc,pi=class{constructor(e){this.manager=e!==void 0?e:Af,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};pi.DEFAULT_MATERIAL_NAME="__DEFAULT";var Li={},Xl=class extends Error{constructor(e,t){super(e),this.response=t}},Rr=class extends pi{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=hi.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Li[e]!==void 0){Li[e].push({onLoad:t,onProgress:n,onError:s});return}Li[e]=[],Li[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,c=this.responseType;fetch(a).then(u=>{if(u.status===200||u.status===0){if(u.status===0&&Ce("FileLoader: HTTP Status 0 received."),typeof ReadableStream=="undefined"||u.body===void 0||u.body.getReader===void 0)return u;let h=Li[e],d=u.body.getReader(),f=u.headers.get("X-File-Size")||u.headers.get("Content-Length"),x=f?parseInt(f):0,v=x!==0,S=0,g=new ReadableStream({start(b){_();function _(){d.read().then(({done:y,value:M})=>{if(y)b.close();else{S+=M.byteLength;let E=new ProgressEvent("progress",{lengthComputable:v,loaded:S,total:x});for(let p=0,l=h.length;p<l;p++){let m=h[p];m.onProgress&&m.onProgress(E)}b.enqueue(M),_()}},y=>{b.error(y)})}}});return new Response(g)}else throw new Xl(`fetch for "${u.url}" responded with ${u.status}: ${u.statusText}`,u)}).then(u=>{switch(c){case"arraybuffer":return u.arrayBuffer();case"blob":return u.blob();case"document":return u.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return u.json();default:if(o==="")return u.text();{let d=/charset="?([^;"\s]*)"?/i.exec(o),f=d&&d[1]?d[1].toLowerCase():void 0,x=new TextDecoder(f);return u.arrayBuffer().then(v=>x.decode(v))}}}).then(u=>{hi.add(`file:${e}`,u);let h=Li[e];delete Li[e];for(let d=0,f=h.length;d<f;d++){let x=h[d];x.onLoad&&x.onLoad(u)}}).catch(u=>{let h=Li[e];if(h===void 0)throw this.manager.itemError(e),u;delete Li[e];for(let d=0,f=h.length;d<f;d++){let x=h[d];x.onError&&x.onError(u)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var cr=new WeakMap,nc=class extends pi{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=hi.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let d=cr.get(a);d===void 0&&(d=[],cr.set(a,d)),d.push({onLoad:t,onError:s})}return a}let o=mr("img");function c(){h(),t&&t(this);let d=cr.get(this)||[];for(let f=0;f<d.length;f++){let x=d[f];x.onLoad&&x.onLoad(this)}cr.delete(this),r.manager.itemEnd(e)}function u(d){h(),s&&s(d),hi.remove(`image:${e}`);let f=cr.get(this)||[];for(let x=0;x<f.length;x++){let v=f[x];v.onError&&v.onError(d)}cr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",u,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",u,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),hi.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var Ca=class extends pi{constructor(e){super(e)}load(e,t,n,s){let r=new Ht,a=new nc(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Cs=class extends Mt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new De(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Pa=class extends Cs{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new De(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Gl=new Oe,Ld=new F,Fd=new F,Cr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ke(512,512),this.mapType=An,this.map=null,this.mapPass=null,this.matrix=new Oe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ss,this._frameExtents=new ke(1,1),this._viewportCount=1,this._viewports=[new mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ld.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ld),Fd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Fd),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Gl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Gl,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,u=s?s.y/r.y:0;e.coordinateSystem===pr||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+u,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+u,0,0,.5,.5,0,0,0,1),t.multiply(Gl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Po=new F,Io=new ct,ui=new F,Ia=class extends Mt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Oe,this.projectionMatrix=new Oe,this.projectionMatrixInverse=new Oe,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Po,Io,ui),ui.x===1&&ui.y===1&&ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Po,Io,ui.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Po,Io,ui),ui.x===1&&ui.y===1&&ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Po,Io,ui.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Qi=new F,Nd=new ke,Ud=new ke,Bt=class extends Ia{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ms*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ca*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ms*2*Math.atan(Math.tan(ca*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z),Qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z)}getViewSize(e,t){return this.getViewBounds(e,Nd,Ud),t.subVectors(Ud,Nd)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ca*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,u=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/u,s*=a.width/c,n*=a.height/u}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},jl=class extends Cr{constructor(){super(new Bt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Ms*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Da=class extends Cs{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new jl}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Kl=class extends Cr{constructor(){super(new Bt(90,1,.5,500)),this.isPointLightShadow=!0}},Ps=class extends Cs{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Kl}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Is=class extends Ia{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let u=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=u*this.view.offsetX,a=r+u*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Jl=class extends Cr{constructor(){super(new Is(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ds=class extends Cs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.shadow=new Jl}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Hi=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Hl=new WeakMap,La=class extends pi{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap=="undefined"&&Ce("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch=="undefined"&&Ce("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=hi.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(u=>{Hl.has(a)===!0?(s&&s(Hl.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(u),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let c=fetch(e,o).then(function(u){return u.blob()}).then(function(u){return createImageBitmap(u,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(u){return hi.add(`image-bitmap:${e}`,u),t&&t(u),r.manager.itemEnd(e),u}).catch(function(u){s&&s(u),Hl.set(c,u),hi.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});hi.add(`image-bitmap:${e}`,c),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var lr=-90,ur=1,Pr=class extends Mt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Bt(lr,ur,e,t);s.layers=this.layers,this.add(s);let r=new Bt(lr,ur,e,t);r.layers=this.layers,this.add(r);let a=new Bt(lr,ur,e,t);a.layers=this.layers,this.add(a);let o=new Bt(lr,ur,e,t);o.layers=this.layers,this.add(o);let c=new Bt(lr,ur,e,t);c.layers=this.layers,this.add(c);let u=new Bt(lr,ur,e,t);u.layers=this.layers,this.add(u)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let u of t)this.remove(u);if(e===Wn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===pr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let u of t)this.add(u),u.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,u,h]=this.children,d=e.getRenderTarget(),f=e.getActiveCubeFace(),x=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;let S=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),n.texture.mipmapsAutoUpdate=S,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,f,x),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},ic=class extends Bt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var sc=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let s,r,a;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:s=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,s=this.valueSize,r=e*s+s,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==s;++o)n[r+o]=n[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(n,r,0,o,s)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,s=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,s=e*t+t,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let c=t*this._origIndex;this._mixBufferRegion(n,s,c,1-r,t)}a>0&&this._mixBufferRegionAdditive(n,s,this._addIndex*t,1,t);for(let c=t,u=t+t;c!==u;++c)if(n[c]!==n[c+t]){o.setValue(n,s);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,s=n*this._origIndex;e.getValue(t,s);for(let r=n,a=s;r!==a;++r)t[r]=t[s+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,s,r){if(s>=.5)for(let a=0;a!==r;++a)e[t+a]=e[n+a]}_slerp(e,t,n,s){ct.slerpFlat(e,t,e,t,e,n,s)}_slerpAdditive(e,t,n,s,r){let a=this._workIndex*r;ct.multiplyQuaternionsFlat(e,a,e,t,e,n),ct.slerpFlat(e,t,e,t,e,a,s)}_lerp(e,t,n,s,r){let a=1-s;for(let o=0;o!==r;++o){let c=t+o;e[c]=e[c]*a+e[n+o]*s}}_lerpAdditive(e,t,n,s,r){for(let a=0;a!==r;++a){let o=t+a;e[o]=e[o]+e[n+a]*s}}},Cu="\\[\\]\\.:\\/",s0=new RegExp("["+Cu+"]","g"),Pu="[^"+Cu+"]",r0="[^"+Cu.replace("\\.","")+"]",a0=/((?:WC+[\/:])*)/.source.replace("WC",Pu),o0=/(WCOD+)?/.source.replace("WCOD",r0),c0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Pu),l0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Pu),u0=new RegExp("^"+a0+o0+c0+l0+"$"),h0=["material","materials","bones","map"],Yl=class{constructor(e,t,n){let s=n||gt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},gt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(s0,"")}static parseTrackName(e){let t=u0.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);h0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ce("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let u=t.objectIndex;switch(n){case"materials":if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ze("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ze("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===u){u=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ze("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ze("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){ze("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(u!==void 0){if(e[u]===void 0){ze("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[u]}}let a=e[s];if(a===void 0){let u=t.nodeName;ze("PropertyBinding: Trying to update property for track: "+u+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ze("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};gt.Composite=Yl;gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};gt.prototype.GetterByBindingType=[gt.prototype._getValue_direct,gt.prototype._getValue_array,gt.prototype._getValue_arrayElement,gt.prototype._getValue_toArray];gt.prototype.SetterByBindingTypeAndVersioning=[[gt.prototype._setValue_direct,gt.prototype._setValue_direct_setNeedsUpdate,gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_array,gt.prototype._setValue_array_setNeedsUpdate,gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_arrayElement,gt.prototype._setValue_arrayElement_setNeedsUpdate,gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_fromArray,gt.prototype._setValue_fromArray_setNeedsUpdate,gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var rc=class{constructor(e,t,n=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=s;let r=t.tracks,a=r.length,o=new Array(a),c={endingStart:bs,endingEnd:bs};for(let u=0;u!==a;++u){let h=r[u].createInterpolant(null);o[u]=h,h.settings=c}this._interpolantSettings=c,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=Va,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let s=this._clip.duration,r=e._clip.duration,a=r/s,o=s/r;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let s=this._mixer,r=s.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=s._lendControlInterpolant(),this._timeScaleInterpolant=o);let c=o.parameterPositions,u=o.sampleValues;return c[0]=r,c[1]=r+n,u[0]=e/a,u[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,s){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let c=(e-r)*n;c<0||n===0?t=0:(this._startTime=null,t=n*c)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let c=this._interpolants,u=this._propertyBindings;switch(this.blendMode){case uf:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(a),u[h].accumulateAdditive(o);break;case Yc:default:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(a),u[h].accumulate(s,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,s=this.time+e,r=this._loopCount,a=n===lf;if(e===0)return r===-1?s:a&&(r&1)===1?t-s:s;if(n===Jc){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),s>=t||s<0){let o=Math.floor(s/t);s-=t*o,r+=Math.abs(o);let c=this.repetitions-r;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(c===1){let u=e<0;this._setEndings(u,!u,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=r,this.time=s;if(a&&(r&1)===1)return t-s}return s}_setEndings(e,t,n){let s=this._interpolantSettings;n?(s.endingStart=xs,s.endingEnd=xs):(e?s.endingStart=this.zeroSlopeAtStart?xs:bs:s.endingStart=ua,t?s.endingEnd=this.zeroSlopeAtEnd?xs:bs:s.endingEnd=ua)}_scheduleFading(e,t,n){let s=this._mixer,r=s.time,a=this._weightInterpolant;a===null&&(a=s._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,c=a.sampleValues;return o[0]=r,c[0]=t,o[1]=r+e,c[1]=n,this}},d0=new Float32Array(1),Ls=class extends ei{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let n=e._localRoot||this._root,s=e._clip.tracks,r=s.length,a=e._propertyBindings,o=e._interpolants,c=n.uuid,u=this._bindingsByRootAndName,h=u[c];h===void 0&&(h={},u[c]=h);for(let d=0;d!==r;++d){let f=s[d],x=f.name,v=h[x];if(v!==void 0)++v.referenceCount,a[d]=v;else{if(v=a[d],v!==void 0){v._cacheIndex===null&&(++v.referenceCount,this._addInactiveBinding(v,c,x));continue}let S=t&&t._propertyBindings[d].binding.parsedPath;v=new sc(gt.create(n,x,S),f.ValueTypeName,f.getValueSize()),++v.referenceCount,this._addInactiveBinding(v,c,x),a[d]=v}o[d].resultBuffer=v.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip[s];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,n)}let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let s=this._actions,r=this._actionsByClip,a=r[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=s.length,s.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],s=e._cacheIndex;n._cacheIndex=s,t[s]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,a=this._actionsByClip,o=a[r],c=o.knownActions,u=c[c.length-1],h=e._byClipCacheIndex;u._byClipCacheIndex=h,c[h]=u,c.pop(),e._byClipCacheIndex=null;let d=o.actionByRoot,f=(e._localRoot||this._root).uuid;delete d[f],c.length===0&&delete a[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let s=this._bindingsByRootAndName,r=this._bindings,a=s[t];a===void 0&&(a={},s[t]=a),a[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,s=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[s],c=t[t.length-1],u=e._cacheIndex;c._cacheIndex=u,t[u]=c,t.pop(),delete o[r],Object.keys(o).length===0&&delete a[s]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new wa(new Float32Array(2),new Float32Array(2),1,d0),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let s=t||this._root,r=s.uuid,a=typeof e=="string"?Gi.findByName(s,e):e,o=a!==null?a.uuid:e,c=this._actionsByClip[o],u=null;if(n===void 0&&(a!==null?n=a.blendMode:n=Yc),c!==void 0){let d=c.actionByRoot[r];if(d!==void 0&&d.blendMode===n)return d;u=c.knownActions[0],a===null&&(a=u._clip)}if(a===null)return null;let h=new rc(this,a,t,n);return this._bindAction(h,u),this._addInactiveAction(h,o,r),h}existingAction(e,t){let n=t||this._root,s=n.uuid,r=typeof e=="string"?Gi.findByName(n,e):e,a=r?r.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[s]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,s=this.time+=e,r=Math.sign(e),a=this._accuIndex^=1;for(let u=0;u!==n;++u)t[u]._update(s,e,r,a);let o=this._bindings,c=this._nActiveBindings;for(let u=0;u!==c;++u)o[u].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,s=this._actionsByClip,r=s[n];if(r!==void 0){let a=r.knownActions;for(let o=0,c=a.length;o!==c;++o){let u=a[o];this._deactivateAction(u);let h=u._cacheIndex,d=t[t.length-1];u._cacheIndex=null,u._byClipCacheIndex=null,d._cacheIndex=h,t[h]=d,t.pop(),this._removeInactiveBindingsForAction(u)}delete s[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,c=o[t];c!==void 0&&(this._deactivateAction(c),this._removeInactiveAction(c))}let s=this._bindingsByRootAndName,r=s[t];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var Od=new Oe,Fa=class{constructor(e,t,n=0,s=1/0){this.ray=new ns(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new xr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):ze("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Od.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Od),this}intersectObject(e,t=!0,n=[]){return Zl(e,this,n,t),n.sort(Bd),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Zl(e[s],this,n,t);return n.sort(Bd),n}};function Bd(i,e){return i.distance-e.distance}function Zl(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Zl(r[a],e,t,!0)}}var Uu=class Uu{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};Uu.prototype.isMatrix2=!0;var $l=Uu;function Iu(i,e,t,n){let s=f0(n);switch(t){case gu:return i*e;case mc:return i*e/s.components*s.byteLength;case gc:return i*e/s.components*s.byteLength;case rs:return i*e*2/s.components*s.byteLength;case bc:return i*e*2/s.components*s.byteLength;case bu:return i*e*3/s.components*s.byteLength;case wn:return i*e*4/s.components*s.byteLength;case xc:return i*e*4/s.components*s.byteLength;case Oa:case Ba:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ka:case za:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case vc:case Mc:return Math.max(i,16)*Math.max(e,8)/4;case _c:case yc:return Math.max(i,8)*Math.max(e,8)/2;case Sc:case Tc:case Ac:case wc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ec:case Ga:case Rc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Cc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Pc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ic:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Dc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Lc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Fc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Nc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Uc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Oc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Bc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case kc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case zc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Gc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Hc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Vc:case Wc:case qc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Xc:case jc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Ha:case Kc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function f0(i){switch(i){case An:case du:return{byteLength:1,components:1};case Nr:case fu:case ri:return{byteLength:2,components:1};case fc:case pc:return{byteLength:2,components:4};case si:case dc:case On:return{byteLength:4,components:1};case pu:case mu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window!="undefined"&&(window.__THREE__?Ce("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Kf(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function m0(i){let e=new WeakMap;function t(o,c){let u=o.array,h=o.usage,d=u.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,u,h),o.onUploadCallback();let x;if(u instanceof Float32Array)x=i.FLOAT;else if(typeof Float16Array!="undefined"&&u instanceof Float16Array)x=i.HALF_FLOAT;else if(u instanceof Uint16Array)o.isFloat16BufferAttribute?x=i.HALF_FLOAT:x=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)x=i.SHORT;else if(u instanceof Uint32Array)x=i.UNSIGNED_INT;else if(u instanceof Int32Array)x=i.INT;else if(u instanceof Int8Array)x=i.BYTE;else if(u instanceof Uint8Array)x=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)x=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:x,bytesPerElement:u.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,c,u){let h=c.array,d=c.updateRanges;if(i.bindBuffer(u,o),d.length===0)i.bufferSubData(u,0,h);else{d.sort((x,v)=>x.start-v.start);let f=0;for(let x=1;x<d.length;x++){let v=d[f],S=d[x];S.start<=v.start+v.count+1?v.count=Math.max(v.count,S.start+S.count-v.start):(++f,d[f]=S)}d.length=f+1;for(let x=0,v=d.length;x<v;x++){let S=d[x];i.bufferSubData(u,S.start*h.BYTES_PER_ELEMENT,h,S.start,S.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let u=e.get(o);if(u===void 0)e.set(o,t(o,c));else if(u.version<o.version){if(u.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,o,c),u.version=o.version}}return{get:s,remove:r,update:a}}var g0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,b0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,x0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,_0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,v0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,y0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,M0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,S0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,T0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,E0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,A0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,w0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,R0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,C0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,P0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,I0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,D0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,L0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,F0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,N0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,U0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,O0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,B0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,k0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,z0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,G0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,H0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,V0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,W0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,q0="gl_FragColor = linearToOutputTexel( gl_FragColor );",X0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,j0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,K0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,J0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Y0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Z0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,$0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Q0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,eg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,tg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ng=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,ig=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,sg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,rg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ag=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,og=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,cg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ug=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,hg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,dg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,fg=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,pg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,mg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,gg=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,bg=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,xg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,_g=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Mg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Sg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Tg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Eg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ag=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,wg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Rg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Cg=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Pg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ig=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Dg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Lg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Fg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Ng=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ug=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Og=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Bg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,kg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,zg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Gg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Hg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Vg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Wg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,qg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Xg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,jg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Kg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Jg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Yg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Zg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,$g=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Qg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,eb=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,tb=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,nb=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,ib=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,sb=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,rb=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ab=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ob=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,cb=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,lb=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ub=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,hb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,db=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,fb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,pb=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,mb=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,gb=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,xb=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_b=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,vb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Mb=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Sb=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Tb=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Eb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ab=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wb=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Rb=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Cb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Pb=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ib=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Db=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lb=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Fb=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nb=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ub=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ob=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Bb=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kb=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,zb=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gb=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hb=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vb=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Wb=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,qb=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xb=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jb=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Kb=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xe={alphahash_fragment:g0,alphahash_pars_fragment:b0,alphamap_fragment:x0,alphamap_pars_fragment:_0,alphatest_fragment:v0,alphatest_pars_fragment:y0,aomap_fragment:M0,aomap_pars_fragment:S0,batching_pars_vertex:T0,batching_vertex:E0,begin_vertex:A0,beginnormal_vertex:w0,bsdfs:R0,iridescence_fragment:C0,bumpmap_pars_fragment:P0,clipping_planes_fragment:I0,clipping_planes_pars_fragment:D0,clipping_planes_pars_vertex:L0,clipping_planes_vertex:F0,color_fragment:N0,color_pars_fragment:U0,color_pars_vertex:O0,color_vertex:B0,common:k0,defaultnormal_vertex:z0,displacementmap_pars_vertex:G0,displacementmap_vertex:H0,emissivemap_fragment:V0,emissivemap_pars_fragment:W0,colorspace_fragment:q0,colorspace_pars_fragment:X0,envmap_fragment:j0,envmap_common_pars_fragment:K0,envmap_pars_fragment:J0,envmap_pars_vertex:Y0,envmap_physical_pars_fragment:og,envmap_vertex:Z0,fog_vertex:$0,fog_pars_vertex:Q0,fog_fragment:eg,fog_pars_fragment:tg,gradientmap_pars_fragment:ng,lightmap_pars_fragment:ig,lights_lambert_fragment:sg,lights_lambert_pars_fragment:rg,lights_pars_begin:ag,lights_toon_fragment:cg,lights_toon_pars_fragment:lg,lights_phong_fragment:ug,lights_phong_pars_fragment:hg,lights_physical_fragment:dg,lights_physical_pars_fragment:fg,lights_fragment_begin:pg,lights_fragment_maps:mg,lights_fragment_end:gg,lightprobes_pars_fragment:bg,logdepthbuf_fragment:xg,logdepthbuf_pars_fragment:_g,logdepthbuf_pars_vertex:vg,logdepthbuf_vertex:yg,map_fragment:Mg,map_pars_fragment:Sg,map_particle_fragment:Tg,map_particle_pars_fragment:Eg,metalnessmap_fragment:Ag,metalnessmap_pars_fragment:wg,morphinstance_vertex:Rg,morphcolor_vertex:Cg,morphnormal_vertex:Pg,morphtarget_pars_vertex:Ig,morphtarget_vertex:Dg,normal_fragment_begin:Lg,normal_fragment_maps:Fg,normal_pars_fragment:Ng,normal_pars_vertex:Ug,normal_vertex:Og,normalmap_pars_fragment:Bg,clearcoat_normal_fragment_begin:kg,clearcoat_normal_fragment_maps:zg,clearcoat_pars_fragment:Gg,iridescence_pars_fragment:Hg,opaque_fragment:Vg,packing:Wg,premultiplied_alpha_fragment:qg,project_vertex:Xg,dithering_fragment:jg,dithering_pars_fragment:Kg,roughnessmap_fragment:Jg,roughnessmap_pars_fragment:Yg,shadowmap_pars_fragment:Zg,shadowmap_pars_vertex:$g,shadowmap_vertex:Qg,shadowmask_pars_fragment:eb,skinbase_vertex:tb,skinning_pars_vertex:nb,skinning_vertex:ib,skinnormal_vertex:sb,specularmap_fragment:rb,specularmap_pars_fragment:ab,tonemapping_fragment:ob,tonemapping_pars_fragment:cb,transmission_fragment:lb,transmission_pars_fragment:ub,uv_pars_fragment:hb,uv_pars_vertex:db,uv_vertex:fb,worldpos_vertex:pb,background_vert:mb,background_frag:gb,backgroundCube_vert:bb,backgroundCube_frag:xb,cube_vert:_b,cube_frag:vb,depth_vert:yb,depth_frag:Mb,distance_vert:Sb,distance_frag:Tb,equirect_vert:Eb,equirect_frag:Ab,linedashed_vert:wb,linedashed_frag:Rb,meshbasic_vert:Cb,meshbasic_frag:Pb,meshlambert_vert:Ib,meshlambert_frag:Db,meshmatcap_vert:Lb,meshmatcap_frag:Fb,meshnormal_vert:Nb,meshnormal_frag:Ub,meshphong_vert:Ob,meshphong_frag:Bb,meshphysical_vert:kb,meshphysical_frag:zb,meshtoon_vert:Gb,meshtoon_frag:Hb,points_vert:Vb,points_frag:Wb,shadow_vert:qb,shadow_frag:Xb,sprite_vert:jb,sprite_frag:Kb},ve={common:{diffuse:{value:new De(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ge}},envmap:{envMap:{value:null},envMapRotation:{value:new Ge},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ge}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ge}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ge},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ge},normalScale:{value:new ke(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ge},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ge}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ge}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ge}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new De(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new De(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0},uvTransform:{value:new Ge}},sprite:{diffuse:{value:new De(16777215)},opacity:{value:1},center:{value:new ke(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}}},_i={basic:{uniforms:hn([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:hn([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new De(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:hn([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new De(0)},specular:{value:new De(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:hn([ve.common,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.roughnessmap,ve.metalnessmap,ve.fog,ve.lights,{emissive:{value:new De(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:hn([ve.common,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.gradientmap,ve.fog,ve.lights,{emissive:{value:new De(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:hn([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:hn([ve.points,ve.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:hn([ve.common,ve.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:hn([ve.common,ve.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:hn([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:hn([ve.sprite,ve.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ge},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ge}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:hn([ve.common,ve.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:hn([ve.lights,ve.fog,{color:{value:new De(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};_i.physical={uniforms:hn([_i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ge},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ge},clearcoatNormalScale:{value:new ke(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ge},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ge},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ge},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ge},sheen:{value:0},sheenColor:{value:new De(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ge},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ge},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ge},transmissionSamplerSize:{value:new ke},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ge},attenuationDistance:{value:0},attenuationColor:{value:new De(0)},specularColor:{value:new De(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ge},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ge},anisotropyVector:{value:new ke},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ge}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};var $c={r:0,b:0,g:0},Jb=new Oe,Jf=new Ge;Jf.set(-1,0,0,0,1,0,0,0,1);function Yb(i,e,t,n,s,r){let a=new De(0),o=s===!0?0:1,c,u,h=null,d=0,f=null;function x(_){let y=_.isScene===!0?_.background:null;if(y&&y.isTexture){let M=_.backgroundBlurriness>0;y=e.get(y,M)}return y}function v(_){let y=!1,M=x(_);M===null?g(a,o):M&&M.isColor&&(g(M,1),y=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||y)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function S(_,y){let M=x(y);M&&M.isCubeTexture?(u===void 0&&(u=new Ke(new Un(1,1,1),new di({name:"BackgroundCubeMaterial",uniforms:zs(_i.backgroundCube.uniforms),vertexShader:_i.backgroundCube.vertexShader,fragmentShader:_i.backgroundCube.fragmentShader,side:tn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(E,p,l){this.matrixWorld.copyPosition(l.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(u)),u.material.uniforms.envMap.value=M,u.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(Jb.makeRotationFromEuler(y.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&u.material.uniforms.backgroundRotation.value.premultiply(Jf),u.material.toneMapped=je.getTransfer(M.colorSpace)!==ut,(h!==M||d!==M.version||f!==i.toneMapping)&&(u.material.needsUpdate=!0,h=M,d=M.version,f=i.toneMapping),u.layers.enableAll(),_.unshift(u,u.geometry,u.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new Ke(new Sn(2,2),new di({name:"BackgroundMaterial",uniforms:zs(_i.background.uniforms),vertexShader:_i.background.vertexShader,fragmentShader:_i.background.fragmentShader,side:mi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=je.getTransfer(M.colorSpace)!==ut,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||d!==M.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=M,d=M.version,f=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function g(_,y){_.getRGB($c,Ru(i)),t.buffers.color.setClear($c.r,$c.g,$c.b,y,r)}function b(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,y=1){a.set(_),o=y,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,g(a,o)},render:v,addToRenderList:S,dispose:b}}function Zb(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(C,I,k,L,q){let j=!1,V=d(C,L,k,I);r!==V&&(r=V,u(r.object)),j=x(C,L,k,q),j&&v(C,L,k,q),q!==null&&e.update(q,i.ELEMENT_ARRAY_BUFFER),(j||a)&&(a=!1,M(C,I,k,L),q!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function c(){return i.createVertexArray()}function u(C){return i.bindVertexArray(C)}function h(C){return i.deleteVertexArray(C)}function d(C,I,k,L){let q=L.wireframe===!0,j=n[I.id];j===void 0&&(j={},n[I.id]=j);let V=C.isInstancedMesh===!0?C.id:0,ie=j[V];ie===void 0&&(ie={},j[V]=ie);let K=ie[k.id];K===void 0&&(K={},ie[k.id]=K);let O=K[q];return O===void 0&&(O=f(c()),K[q]=O),O}function f(C){let I=[],k=[],L=[];for(let q=0;q<t;q++)I[q]=0,k[q]=0,L[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:k,attributeDivisors:L,object:C,attributes:{},index:null}}function x(C,I,k,L){let q=r.attributes,j=I.attributes,V=0,ie=k.getAttributes();for(let K in ie)if(ie[K].location>=0){let B=q[K],le=j[K];if(le===void 0&&(K==="instanceMatrix"&&C.instanceMatrix&&(le=C.instanceMatrix),K==="instanceColor"&&C.instanceColor&&(le=C.instanceColor)),B===void 0||B.attribute!==le||le&&B.data!==le.data)return!0;V++}return r.attributesNum!==V||r.index!==L}function v(C,I,k,L){let q={},j=I.attributes,V=0,ie=k.getAttributes();for(let K in ie)if(ie[K].location>=0){let B=j[K];B===void 0&&(K==="instanceMatrix"&&C.instanceMatrix&&(B=C.instanceMatrix),K==="instanceColor"&&C.instanceColor&&(B=C.instanceColor));let le={};le.attribute=B,B&&B.data&&(le.data=B.data),q[K]=le,V++}r.attributes=q,r.attributesNum=V,r.index=L}function S(){let C=r.newAttributes;for(let I=0,k=C.length;I<k;I++)C[I]=0}function g(C){b(C,0)}function b(C,I){let k=r.newAttributes,L=r.enabledAttributes,q=r.attributeDivisors;k[C]=1,L[C]===0&&(i.enableVertexAttribArray(C),L[C]=1),q[C]!==I&&(i.vertexAttribDivisor(C,I),q[C]=I)}function _(){let C=r.newAttributes,I=r.enabledAttributes;for(let k=0,L=I.length;k<L;k++)I[k]!==C[k]&&(i.disableVertexAttribArray(k),I[k]=0)}function y(C,I,k,L,q,j,V){V===!0?i.vertexAttribIPointer(C,I,k,q,j):i.vertexAttribPointer(C,I,k,L,q,j)}function M(C,I,k,L){S();let q=L.attributes,j=k.getAttributes(),V=I.defaultAttributeValues;for(let ie in j){let K=j[ie];if(K.location>=0){let O=q[ie];if(O===void 0&&(ie==="instanceMatrix"&&C.instanceMatrix&&(O=C.instanceMatrix),ie==="instanceColor"&&C.instanceColor&&(O=C.instanceColor)),O!==void 0){let B=O.normalized,le=O.itemSize,xe=e.get(O);if(xe===void 0)continue;let X=xe.buffer,ee=xe.type,ae=xe.bytesPerElement,Se=ee===i.INT||ee===i.UNSIGNED_INT||O.gpuType===dc;if(O.isInterleavedBufferAttribute){let ce=O.data,te=ce.isInterleavedBuffer===!0?ce.stride:ce.itemSize,Le=O.offset;if(ce.isInstancedInterleavedBuffer||ce.isInstancedBufferAttribute){for(let ne=0;ne<K.locationSize;ne++)b(K.location+ne,ce.meshPerAttribute);C.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let ne=0;ne<K.locationSize;ne++)g(K.location+ne);i.bindBuffer(i.ARRAY_BUFFER,X);for(let ne=0;ne<K.locationSize;ne++)y(K.location+ne,le/K.locationSize,ee,B,te*ae,(Le+le/K.locationSize*ne)*ae,Se)}else{if(O.isInstancedBufferAttribute){for(let ce=0;ce<K.locationSize;ce++)b(K.location+ce,O.meshPerAttribute);C.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=O.meshPerAttribute*O.count)}else for(let ce=0;ce<K.locationSize;ce++)g(K.location+ce);i.bindBuffer(i.ARRAY_BUFFER,X);for(let ce=0;ce<K.locationSize;ce++)y(K.location+ce,le/K.locationSize,ee,B,le*ae,le/K.locationSize*ce*ae,Se)}}else if(V!==void 0){let B=V[ie];if(B!==void 0)switch(B.length){case 2:i.vertexAttrib2fv(K.location,B);break;case 3:i.vertexAttrib3fv(K.location,B);break;case 4:i.vertexAttrib4fv(K.location,B);break;default:i.vertexAttrib1fv(K.location,B)}}}}_()}function E(){A();for(let C in n){let I=n[C];for(let k in I){let L=I[k];for(let q in L){let j=L[q];for(let V in j)h(j[V].object),delete j[V];delete L[q]}}delete n[C]}}function p(C){if(n[C.id]===void 0)return;let I=n[C.id];for(let k in I){let L=I[k];for(let q in L){let j=L[q];for(let V in j)h(j[V].object),delete j[V];delete L[q]}}delete n[C.id]}function l(C){for(let I in n){let k=n[I];for(let L in k){let q=k[L];if(q[C.id]===void 0)continue;let j=q[C.id];for(let V in j)h(j[V].object),delete j[V];delete q[C.id]}}}function m(C){for(let I in n){let k=n[I],L=C.isInstancedMesh===!0?C.id:0,q=k[L];if(q!==void 0){for(let j in q){let V=q[j];for(let ie in V)h(V[ie].object),delete V[ie];delete q[j]}delete k[L],Object.keys(k).length===0&&delete n[I]}}}function A(){T(),a=!0,r!==s&&(r=s,u(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:A,resetDefaultState:T,dispose:E,releaseStatesOfGeometry:p,releaseStatesOfObject:m,releaseStatesOfProgram:l,initAttributes:S,enableAttribute:g,disableUnusedAttributes:_}}function $b(i,e,t){let n;function s(c){n=c}function r(c,u){i.drawArrays(n,c,u),t.update(u,n,1)}function a(c,u,h){h!==0&&(i.drawArraysInstanced(n,c,u,h),t.update(u,n,h))}function o(c,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,u,0,h);let f=0;for(let x=0;x<h;x++)f+=u[x];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Qb(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let l=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(l.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(l){return!(l!==wn&&n.convert(l)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(l){let m=l===ri&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(l!==An&&l!==On&&!m&&n.convert(l)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(l){if(l==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";l="mediump"}return l==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let u=t.precision!==void 0?t.precision:"highp",h=c(u);h!==u&&(Ce("WebGLRenderer:",u,"not supported, using",h,"instead."),u=h);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Ce("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Ce("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let x=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),b=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),p=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:u,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:x,maxVertexTextures:v,maxTextureSize:S,maxCubemapSize:g,maxAttributes:b,maxVertexUniforms:_,maxVaryings:y,maxFragmentUniforms:M,maxSamples:E,samples:p}}function ex(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Fn,o=new Ge,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let x=d.length!==0||f||n!==0||s;return s=f,n=d.length,x},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){t=h(d,f,0)},this.setState=function(d,f,x){let v=d.clippingPlanes,S=d.clipIntersection,g=d.clipShadows,b=i.get(d);if(!s||v===null||v.length===0||r&&!g)r?h(null):u();else{let _=r?0:n,y=_*4,M=b.clippingState||null;c.value=M,M=h(v,f,y,x);for(let E=0;E!==y;++E)M[E]=t[E];b.clippingState=M,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=_}};function u(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,f,x,v){let S=d!==null?d.length:0,g=null;if(S!==0){if(g=c.value,v!==!0||g===null){let b=x+S*4,_=f.matrixWorldInverse;o.getNormalMatrix(_),(g===null||g.length<b)&&(g=new Float32Array(b));for(let y=0,M=x;y!==S;++y,M+=4)a.copy(d[y]).applyMatrix4(_,o),a.normal.toArray(g,M),g[M+3]=a.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=S,e.numIntersection=0,g}}var Ka=class extends Nn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ya(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Un(5,5,5),r=new di({name:"CubemapFromEquirect",uniforms:zs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:tn,blending:Fs});r.uniforms.tEquirect.value=t;let a=new Ke(s,r),o=t.minFilter;return t.minFilter===En&&(t.minFilter=Lt),new Pr(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},wf=256,tx=3,nx=20,Yf=256,Zf=16,ix=3,sx=new F,rx=new De,Br=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Pr(1,10,null),this._boxMesh=new Ke(new Un(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=sx}=r,c=this._renderer;this._setSize(a);let u=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let d=c.autoClear,f=c.autoClearColor,x=c.autoClearDepth,v=c.autoClearStencil,S=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,S===null&&(e.background=c.getClearColor(rx));let g=new Pr(n,s,h);return g.position.copy(o),g.update(c,e),c.autoClear=d,c.autoClearColor=f,c.autoClearDepth=x,c.autoClearStencil=v,e.background=S,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(u,t)),this._applyPMREM(u),u}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Pf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Cf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(wf,Eu(e))}_fromTexture(e,t){e.mapping===Us||e.mapping===Lr?this._setSize(e.image.length===0?wf:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Rf(e,!1,!1),n=Math.log2(e)-tx;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Rf(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Us||e.mapping===Lr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Pf()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Cf()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=ax(),this._integrationMaterial=ox());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Zf);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-ix)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(Yf*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=cx());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function Rf(i,e,t){return new Ka(i,{minFilter:En,generateMipmaps:e,type:ri,colorSpace:gn,depthBuffer:t})}function Ja(i,e,t){return new di({name:i,uniforms:e,vertexShader:Xe.cube_vert,fragmentShader:t,side:tn,blending:Fs,depthTest:!1,depthWrite:!1})}function ax(){return Ja("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Yf}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ox(){return Ja("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Zf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function cx(){return Ja("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${nx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Cf(){return Ja("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Pf(){return Ja("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function lx(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,x=!1){return f==null?null:x?a(f):r(f)}function r(f){if(f&&f.isTexture){let x=f.mapping;if(x===lc||x===uc)if(e.has(f)){let v=e.get(f).texture;return o(v,f.mapping)}else{let v=f.image;if(v&&v.height>0){let S=new Ka(v.height);return S.fromEquirectangularTexture(i,f),e.set(f,S),f.addEventListener("dispose",u),o(S.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let x=f.mapping,v=x===lc||x===uc,S=x===Us||x===Lr;if(v||S){let g=t.get(f),b=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==b)return n===null&&(n=new Br(i)),g=v?n.fromEquirectangular(f,g):n.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),g.texture;if(g!==void 0)return g.texture;{let _=f.image;return v&&_&&_.height>0||S&&_&&c(_)?(n===null&&(n=new Br(i)),g=v?n.fromEquirectangular(f):n.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),f.addEventListener("dispose",h),g.texture):null}}}return f}function o(f,x){return x===lc?f.mapping=Us:x===uc&&(f.mapping=Lr),f}function c(f){let x=0,v=6;for(let S=0;S<v;S++)f[S]!==void 0&&x++;return x===v}function u(f){let x=f.target;x.removeEventListener("dispose",u);let v=e.get(x);v!==void 0&&(e.delete(x),v.dispose())}function h(f){let x=f.target;x.removeEventListener("dispose",h);let v=t.get(x);v!==void 0&&(t.delete(x),v.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function ux(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&_s("WebGLRenderer: "+n+" extension not supported."),s}}}function hx(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(v=>delete s[v]);function o(v){c(v.target)}function c(v){v.index!==null&&e.remove(v.index);for(let g in v.attributes)e.remove(v.attributes[g]);v.removeEventListener("dispose",o),delete s[v.id],a.unregister(v);let S=r.get(v);S&&(e.remove(S),r.delete(v)),n.releaseStatesOfGeometry(v),v.isInstancedBufferGeometry===!0&&delete v._maxInstanceCount,t.memory.geometries--}function u(v,S){return s[S.id]!==void 0||(S.addEventListener("dispose",o),s[S.id]=new WeakRef(S),a.register(S,S.id,S),t.memory.geometries++),S}function h(v){let S=v.attributes;for(let g in S)e.update(S[g],i.ARRAY_BUFFER)}function d(v){let S=v.index,g=v.attributes.position,b=0;if(g===void 0)return;let _=S!==null?S.array.length:g.array.length/3-1,y=g.count>=65535?ga:ma,M=new y(Math.ceil(_/3)*6,1),E=M.array;if(S!==null){let l=S.array;b=S.version;for(let m=0,A=0;m<_;m+=3){let T=l[m+0],C=l[m+1],I=l[m+2];E[A++]=T,E[A++]=C,E[A++]=C,E[A++]=I,E[A++]=I,E[A++]=T}}else{b=g.version;for(let l=0,m=0;l<_;l+=3){let A=l+0,T=l+1,C=l+2;E[m++]=A,E[m++]=T,E[m++]=T,E[m++]=C,E[m++]=C,E[m++]=A}}M.version=b;let p=r.get(v);p&&e.remove(p),r.set(v,M)}function f(v){let S=r.get(v);if(S){let g=v.index;g!==null&&S.version<g.version&&d(v)}else d(v);return r.get(v)}function x(){for(let v in s){let S=s[v].deref();S!==void 0&&c(S)}}return{get:u,update:h,getWireframeAttribute:f,dispose:x}}function dx(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,f){i.drawElements(n,f,r,d*a),t.update(f,n,1)}function u(d,f,x){x!==0&&(i.drawElementsInstanced(n,f,r,d*a,x),t.update(f,n,x))}function h(d,f,x){if(x===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,x);let S=0;for(let g=0;g<x;g++)S+=f[g];t.update(S,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=u,this.renderMultiDraw=h}function fx(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:ze("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function px(i,e,t){let n=new WeakMap,s=new mt;function r(a,o,c){let u=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==d){let A=function(){l.dispose(),n.delete(o),o.removeEventListener("dispose",A)};f!==void 0&&f.texture.dispose();let x=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,S=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],b=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],y=0;x===!0&&(y=1),v===!0&&(y=2),S===!0&&(y=3);let M=o.attributes.position.count*y,E=1;M>e.maxTextureSize&&(E=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let p=new Float32Array(M*E*4*d),l=new fa(p,M,E,d);l.type=On,l.needsUpdate=!0;let m=y*4;for(let T=0;T<d;T++){let C=g[T],I=b[T],k=_[T],L=M*E*4*T;for(let q=0;q<C.count;q++){let j=q*m;x===!0&&(s.fromBufferAttribute(C,q),p[L+j+0]=s.x,p[L+j+1]=s.y,p[L+j+2]=s.z,p[L+j+3]=0),v===!0&&(s.fromBufferAttribute(I,q),p[L+j+4]=s.x,p[L+j+5]=s.y,p[L+j+6]=s.z,p[L+j+7]=0),S===!0&&(s.fromBufferAttribute(k,q),p[L+j+8]=s.x,p[L+j+9]=s.y,p[L+j+10]=s.z,p[L+j+11]=k.itemSize===4?s.w:1)}}f={count:d,texture:l,size:new ke(M,E)},n.set(o,f),o.addEventListener("dispose",A)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let x=0;for(let S=0;S<u.length;S++)x+=u[S];let v=o.morphTargetsRelative?1:1-x;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",u)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function mx(i,e,t,n,s){let r=new WeakMap;function a(u){let h=s.render.frame,d=u.geometry,f=e.get(u,d);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),u.isInstancedMesh&&(u.hasEventListener("dispose",c)===!1&&u.addEventListener("dispose",c),r.get(u)!==h&&(t.update(u.instanceMatrix,i.ARRAY_BUFFER),u.instanceColor!==null&&t.update(u.instanceColor,i.ARRAY_BUFFER),r.set(u,h))),u.isSkinnedMesh){let x=u.skeleton;r.get(x)!==h&&(x.update(),r.set(x,h))}return f}function o(){r=new WeakMap}function c(u){let h=u.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var gx={[ru]:"LINEAR_TONE_MAPPING",[au]:"REINHARD_TONE_MAPPING",[ou]:"CINEON_TONE_MAPPING",[Ua]:"ACES_FILMIC_TONE_MAPPING",[lu]:"AGX_TONE_MAPPING",[uu]:"NEUTRAL_TONE_MAPPING",[cu]:"CUSTOM_TONE_MAPPING"};function bx(i,e,t,n,s,r){let a=new Nn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,u=null,h=new Rt;h.setAttribute("position",new nt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new nt([0,2,0,0,2,0],2));let d=new Ko({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Ke(h,d),x=new Is(-1,1,1,-1,0,1),v=null,S=null,g=!1,b,_=null,y=[],M=!1;this.setSize=function(E,p){a.setSize(E,p),o!==null&&o.setSize(E,p),c!==null&&c.setSize(E,p);for(let l=0;l<y.length;l++){let m=y[l];m.setSize&&m.setSize(E,p)}},this.setEffects=function(E){y=E,M=y.length>0&&y[0].isRenderPass===!0;let p=a.width,l=a.height;y.length>0&&o===null&&(o=new Nn(p,l,{type:ri,depthBuffer:!1,stencilBuffer:!1}),c=new Nn(p,l,{type:ri,depthBuffer:!1,stencilBuffer:!1}));let m=s===!0&&y.some(A=>A.needsDepthTexture===!0);m!==(a.depthTexture!==null)&&(m===!0&&u===null&&(u=new Oi(p,l),r===!0&&(u.format=Vi,u.type=Bs)),a.dispose(),a.depthTexture=m?u:null,a.resolveDepthBuffer=m,a.storeMultisampledDepthBuffer=m);for(let A=0;A<y.length;A++){let T=y[A];T.setSize&&T.setSize(p,l),m&&T.needsDepthTexture===!0&&T.setDepthTexture&&T.setDepthTexture(u)}},this.begin=function(E,p){if(g||E.toneMapping===gi&&y.length===0)return!1;if(_=p,p!==null){let l=p.width,m=p.height;(a.width!==l||a.height!==m)&&this.setSize(l,m)}return M===!1&&E.setRenderTarget(a),b=E.toneMapping,E.toneMapping=gi,!0},this.hasRenderPass=function(){return M},this.end=function(E,p){E.toneMapping=b,g=!0;let l=a,m=o;for(let A=0;A<y.length;A++){let T=y[A];T.enabled!==!1&&(T.render(E,m,l,p),T.needsSwap!==!1&&(l=m,m=m===o?c:o))}if(v!==E.outputColorSpace||S!==E.toneMapping){v=E.outputColorSpace,S=E.toneMapping,d.defines={},je.getTransfer(v)===ut&&(d.defines.SRGB_TRANSFER="");let A=gx[S];A&&(d.defines[A]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=l.texture,E.setRenderTarget(_),E.render(f,x),_=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var $f=new Ht,Qf=new Oi(1,1),ep=new Ma(1),tp=new fa,np=new Vo,ip=new ya,If=[],Df=[],Lf=new Float32Array(16),Ff=new Float32Array(9),Nf=new Float32Array(4);function kr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=If[s];if(r===void 0&&(r=new Float32Array(s),If[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Vt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Wt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function tl(i,e){let t=Df[e];t===void 0&&(t=new Int32Array(e),Df[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function xx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function _x(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Vt(t,e))return;i.uniform2fv(this.addr,e),Wt(t,e)}}function vx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Vt(t,e))return;i.uniform3fv(this.addr,e),Wt(t,e)}}function yx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Vt(t,e))return;i.uniform4fv(this.addr,e),Wt(t,e)}}function Mx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Vt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Wt(t,e)}else{if(Vt(t,n))return;Nf.set(n),i.uniformMatrix2fv(this.addr,!1,Nf),Wt(t,n)}}function Sx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Vt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Wt(t,e)}else{if(Vt(t,n))return;Ff.set(n),i.uniformMatrix3fv(this.addr,!1,Ff),Wt(t,n)}}function Tx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Vt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Wt(t,e)}else{if(Vt(t,n))return;Lf.set(n),i.uniformMatrix4fv(this.addr,!1,Lf),Wt(t,n)}}function Ex(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Ax(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Vt(t,e))return;i.uniform2iv(this.addr,e),Wt(t,e)}}function wx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Vt(t,e))return;i.uniform3iv(this.addr,e),Wt(t,e)}}function Rx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Vt(t,e))return;i.uniform4iv(this.addr,e),Wt(t,e)}}function Cx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Px(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Vt(t,e))return;i.uniform2uiv(this.addr,e),Wt(t,e)}}function Ix(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Vt(t,e))return;i.uniform3uiv(this.addr,e),Wt(t,e)}}function Dx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Vt(t,e))return;i.uniform4uiv(this.addr,e),Wt(t,e)}}function nl(i){return i.version===0&&(i.compareFunction=yu,i.needsUpdate=!0),i}function Lx(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=nl(Qf):r=$f,t.setTexture2D(e||r,s)}function Fx(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||np,s)}function Nx(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=nl(ep):r=ip,t.setTextureCube(e||r,s)}function Ux(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||tp,s)}function Ox(i){switch(i){case 5126:return xx;case 35664:return _x;case 35665:return vx;case 35666:return yx;case 35674:return Mx;case 35675:return Sx;case 35676:return Tx;case 5124:case 35670:return Ex;case 35667:case 35671:return Ax;case 35668:case 35672:return wx;case 35669:case 35673:return Rx;case 5125:return Cx;case 36294:return Px;case 36295:return Ix;case 36296:return Dx;case 35678:case 36198:case 36298:case 36306:case 35682:return Lx;case 35679:case 36299:case 36307:return Fx;case 35680:case 36300:case 36308:case 36293:return Nx;case 36289:case 36303:case 36311:case 36292:return Ux}}function Bx(i,e){i.uniform1fv(this.addr,e)}function kx(i,e){let t=kr(e,this.size,2);i.uniform2fv(this.addr,t)}function zx(i,e){let t=kr(e,this.size,3);i.uniform3fv(this.addr,t)}function Gx(i,e){let t=kr(e,this.size,4);i.uniform4fv(this.addr,t)}function Hx(i,e){let t=kr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Vx(i,e){let t=kr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Wx(i,e){let t=kr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function qx(i,e){i.uniform1iv(this.addr,e)}function Xx(i,e){i.uniform2iv(this.addr,e)}function jx(i,e){i.uniform3iv(this.addr,e)}function Kx(i,e){i.uniform4iv(this.addr,e)}function Jx(i,e){i.uniform1uiv(this.addr,e)}function Yx(i,e){i.uniform2uiv(this.addr,e)}function Zx(i,e){i.uniform3uiv(this.addr,e)}function $x(i,e){i.uniform4uiv(this.addr,e)}function Qx(i,e,t){let n=this.cache,s=e.length,r=tl(t,s);Vt(n,r)||(i.uniform1iv(this.addr,r),Wt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=nl(Qf):a=$f;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function e_(i,e,t){let n=this.cache,s=e.length,r=tl(t,s);Vt(n,r)||(i.uniform1iv(this.addr,r),Wt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||np,r[a])}function t_(i,e,t){let n=this.cache,s=e.length,r=tl(t,s);Vt(n,r)||(i.uniform1iv(this.addr,r),Wt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=nl(ep):a=ip;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function n_(i,e,t){let n=this.cache,s=e.length,r=tl(t,s);Vt(n,r)||(i.uniform1iv(this.addr,r),Wt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||tp,r[a])}function i_(i){switch(i){case 5126:return Bx;case 35664:return kx;case 35665:return zx;case 35666:return Gx;case 35674:return Hx;case 35675:return Vx;case 35676:return Wx;case 5124:case 35670:return qx;case 35667:case 35671:return Xx;case 35668:case 35672:return jx;case 35669:case 35673:return Kx;case 5125:return Jx;case 36294:return Yx;case 36295:return Zx;case 36296:return $x;case 35678:case 36198:case 36298:case 36306:case 35682:return Qx;case 35679:case 36299:case 36307:return e_;case 35680:case 36300:case 36308:case 36293:return t_;case 36289:case 36303:case 36311:case 36292:return n_}}var ku=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ox(t.type)}},zu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=i_(t.type)}},Gu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Ou=/(\w+)(\])?(\[|\.)?/g;function Uf(i,e){i.seq.push(e),i.map[e.id]=e}function s_(i,e,t){let n=i.name,s=n.length;for(Ou.lastIndex=0;;){let r=Ou.exec(n),a=Ou.lastIndex,o=r[1],c=r[2]==="]",u=r[3];if(c&&(o=o|0),u===void 0||u==="["&&a+2===s){Uf(t,u===void 0?new ku(o,i,e):new zu(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new Gu(o),Uf(t,d)),t=d}}}var Or=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);s_(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Of(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var r_=37297,a_=0;function o_(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Bf=new Ge;function c_(i){je._getMatrix(Bf,je.workingColorSpace,i);let e=`mat3( ${Bf.elements.map(t=>t.toFixed(4))} )`;switch(je.getTransfer(i)){case ha:return[e,"LinearTransferOETF"];case ut:return[e,"sRGBTransferOETF"];default:return Ce("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function kf(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+o_(i.getShaderSource(e),o)}else return r}function l_(i,e){let t=c_(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var u_={[ru]:"Linear",[au]:"Reinhard",[ou]:"Cineon",[Ua]:"ACESFilmic",[lu]:"AgX",[uu]:"Neutral",[cu]:"Custom"};function h_(i,e){let t=u_[e];return t===void 0?(Ce("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Qc=new F;function d_(){je.getLuminanceCoefficients(Qc);let i=Qc.x.toFixed(4),e=Qc.y.toFixed(4),t=Qc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function f_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ja).join(`
`)}function p_(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function m_(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ja(i){return i!==""}function zf(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Gf(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var g_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Hu(i){return i.replace(g_,b_)}function b_(i,e){let t=Xe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Hu(t)}var x_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hf(i){return i.replace(x_,__)}function __(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Vf(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var v_={[Na]:"SHADOWMAP_TYPE_PCF",[Ir]:"SHADOWMAP_TYPE_VSM"};function y_(i){return v_[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var M_={[Lr]:"ENVMAP_MODE_REFRACTION"};function S_(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":M_[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var T_={[cc]:"ENVMAP_BLENDING_MULTIPLY",[af]:"ENVMAP_BLENDING_MIX",[of]:"ENVMAP_BLENDING_ADD"};function E_(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":T_[i.combine]||"ENVMAP_BLENDING_NONE"}function A_(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=y_(t),u=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=S_(t),d=E_(t),f=f_(t),x=p_(r),v=s.createProgram(),S,g,b=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(S=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(ja).join(`
`),S.length>0&&(S+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(ja).join(`
`),g.length>0&&(g+=`
`)):(S=[Vf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ja).join(`
`),g=[Vf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==gi?"#define TONE_MAPPING":"",t.toneMapping!==gi?Xe.tonemapping_pars_fragment:"",t.toneMapping!==gi?h_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,l_("linearToOutputTexel",t.outputColorSpace),d_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ja).join(`
`)),a=Hu(a),a=zf(a,t),a=Gf(a,t),o=Hu(o),o=zf(o,t),o=Gf(o,t),a=Hf(a),o=Hf(o),t.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,S=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,g=["#define varying in",t.glslVersion===Su?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Su?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let _=b+S+a,y=b+g+o,M=Of(s,s.VERTEX_SHADER,_),E=Of(s,s.FRAGMENT_SHADER,y);s.attachShader(v,M),s.attachShader(v,E),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function p(T){if(i.debug.checkShaderErrors){let C=s.getProgramInfoLog(v)||"",I=s.getShaderInfoLog(M)||"",k=s.getShaderInfoLog(E)||"",L=C.trim(),q=I.trim(),j=k.trim(),V=!0,ie=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,M,E);else{let K=kf(s,M,"vertex"),O=kf(s,E,"fragment");ze("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+L+`
`+K+`
`+O)}else L!==""?Ce("WebGLProgram: Program Info Log:",L):(q===""||j==="")&&(ie=!1);ie&&(T.diagnostics={runnable:V,programLog:L,vertexShader:{log:q,prefix:S},fragmentShader:{log:j,prefix:g}})}s.deleteShader(M),s.deleteShader(E),l=new Or(s,v),m=m_(s,v)}let l;this.getUniforms=function(){return l===void 0&&p(this),l};let m;this.getAttributes=function(){return m===void 0&&p(this),m};let A=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return A===!1&&(A=s.getProgramParameter(v,r_)),A},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=a_++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=M,this.fragmentShader=E,this}var w_=0,Vu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Wu(e),t.set(e,n)),n}},Wu=class{constructor(e){this.id=w_++,this.code=e,this.usedTimes=0}};function R_(i){return i===rs||i===Ga||i===Ha}function C_(i,e,t,n,s,r){let a=new xr,o=new Vu,c=new Set,u=[],h=new Map,d=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(l){return c.add(l),l===0?"uv":`uv${l}`}function v(l,m,A,T,C,I){let k=T.fog,L=C.geometry,q=l.isMeshStandardMaterial||l.isMeshLambertMaterial||l.isMeshPhongMaterial?T.environment:null,j=l.isMeshStandardMaterial||l.isMeshLambertMaterial&&!l.envMap||l.isMeshPhongMaterial&&!l.envMap,V=e.get(l.envMap||q,j),ie=f[l.type],K=n.precision;l.precision!==null&&(K=n.getMaxPrecision(l.precision),K!==l.precision&&Ce("WebGLProgram.getParameters:",l.precision,"not supported, using",K,"instead."));let O=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,B=O!==void 0?O.length:0,le=0;L.morphAttributes.position!==void 0&&(le=1),L.morphAttributes.normal!==void 0&&(le=2),L.morphAttributes.color!==void 0&&(le=3);let xe,X,ee,ae;if(ie){let _e=_i[ie];xe=_e.vertexShader,X=_e.fragmentShader}else{xe=l.vertexShader,X=l.fragmentShader;let _e=o.getVertexShaderStage(l),pt=o.getFragmentShaderStage(l);o.update(l,_e,pt),ee=_e.id,ae=pt.id}let Se=i.getRenderTarget(),ce=i.state.buffers.depth.getReversed(),te=C.isInstancedMesh===!0,Le=C.isBatchedMesh===!0,ne=!!l.map,Ne=!!l.matcap,Te=!!V,Me=Te&&V.isPMREMTexture===!0,Ze=!!l.aoMap,dt=!!l.lightMap,It=!!l.bumpMap&&l.wireframe===!1,rt=!!l.normalMap,Ue=!!l.displacementMap,tt=!!l.emissiveMap,bt=!!l.metalnessMap,Xt=!!l.roughnessMap,rn=l.anisotropy>0,U=l.clearcoat>0,Zt=l.diffuseRoughness>0,ft=l.dispersion>0,Ye=l.retroreflectivity>0,de=l.iridescence>0,vt=l.sheen>0,Pe=l.transmission>0,Be=rn&&!!l.anisotropyMap,P=U&&!!l.clearcoatMap,w=U&&!!l.clearcoatNormalMap,z=U&&!!l.clearcoatRoughnessMap,se=Zt&&!!l.diffuseRoughnessMap,Q=de&&!!l.iridescenceMap,ue=de&&!!l.iridescenceThicknessMap,ge=vt&&!!l.sheenColorMap,Y=vt&&!!l.sheenRoughnessMap,Z=!!l.specularMap,fe=!!l.specularColorMap,D=!!l.specularIntensityMap,$=Pe&&!!l.transmissionMap,J=Pe&&!!l.thicknessMap,pe=!!l.gradientMap,oe=!!l.alphaMap,he=l.alphaTest>0,Ie=!!l.alphaHash,qe=!!l.extensions,re=gi;l.toneMapped&&(Se===null||Se.isXRRenderTarget===!0)&&(re=i.toneMapping);let Fe=Me?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,We={shaderID:ie,shaderType:l.type,shaderName:l.name,vertexShader:xe,fragmentShader:X,defines:l.defines,customVertexShaderID:ee,customFragmentShaderID:ae,isRawShaderMaterial:l.isRawShaderMaterial===!0,glslVersion:l.glslVersion,precision:K,batching:Le,batchingColor:Le&&C._colorsTexture!==null,instancing:te,instancingColor:te&&C.instanceColor!==null,instancingMorph:te&&C.morphTexture!==null,outputColorSpace:Se===null?i.outputColorSpace:Se.isXRRenderTarget===!0?Se.texture.colorSpace:je.workingColorSpace,alphaToCoverage:!!l.alphaToCoverage,map:ne,matcap:Ne,envMap:Te,envMapMode:Te&&V.mapping,envMapPMREM:Me,envMapMaxLod:Me?Fe.length-1:null,envMapSize:Me?Fe[0].width:null,aoMap:Ze,lightMap:dt,bumpMap:It,normalMap:rt,displacementMap:Ue,emissiveMap:tt,normalMapObjectSpace:rt&&l.normalMapType===df,normalMapTangentSpace:rt&&l.normalMapType===qa,packedNormalMap:rt&&l.normalMapType===qa&&R_(l.normalMap.format),metalnessMap:bt,roughnessMap:Xt,anisotropy:rn,anisotropyMap:Be,clearcoat:U,clearcoatMap:P,clearcoatNormalMap:w,clearcoatRoughnessMap:z,diffuseRoughness:Zt,diffuseRoughnessMap:se,dispersion:ft,retroreflection:Ye,iridescence:de,iridescenceMap:Q,iridescenceThicknessMap:ue,sheen:vt,sheenColorMap:ge,sheenRoughnessMap:Y,specularMap:Z,specularColorMap:fe,specularIntensityMap:D,transmission:Pe,transmissionMap:$,thicknessMap:J,gradientMap:pe,opaque:l.transparent===!1&&l.blending===Dr&&l.alphaToCoverage===!1,alphaMap:oe,alphaTest:he,alphaHash:Ie,combine:l.combine,mapUv:ne&&x(l.map.channel),aoMapUv:Ze&&x(l.aoMap.channel),lightMapUv:dt&&x(l.lightMap.channel),bumpMapUv:It&&x(l.bumpMap.channel),normalMapUv:rt&&x(l.normalMap.channel),displacementMapUv:Ue&&x(l.displacementMap.channel),emissiveMapUv:tt&&x(l.emissiveMap.channel),metalnessMapUv:bt&&x(l.metalnessMap.channel),roughnessMapUv:Xt&&x(l.roughnessMap.channel),anisotropyMapUv:Be&&x(l.anisotropyMap.channel),clearcoatMapUv:P&&x(l.clearcoatMap.channel),clearcoatNormalMapUv:w&&x(l.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&x(l.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:se&&x(l.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&x(l.iridescenceMap.channel),iridescenceThicknessMapUv:ue&&x(l.iridescenceThicknessMap.channel),sheenColorMapUv:ge&&x(l.sheenColorMap.channel),sheenRoughnessMapUv:Y&&x(l.sheenRoughnessMap.channel),specularMapUv:Z&&x(l.specularMap.channel),specularColorMapUv:fe&&x(l.specularColorMap.channel),specularIntensityMapUv:D&&x(l.specularIntensityMap.channel),transmissionMapUv:$&&x(l.transmissionMap.channel),thicknessMapUv:J&&x(l.thicknessMap.channel),alphaMapUv:oe&&x(l.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(rt||rn),vertexNormals:!!L.attributes.normal,vertexColors:l.vertexColors,vertexAlphas:l.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!L.attributes.uv&&(ne||oe),fog:!!k,useFog:l.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:l.wireframe===!1&&(l.flatShading===!0||L.attributes.normal===void 0&&rt===!1&&(l.isMeshLambertMaterial||l.isMeshPhongMaterial||l.isMeshStandardMaterial||l.isMeshPhysicalMaterial)),sizeAttenuation:l.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ce,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:B,morphTextureStride:le,numSunLights:m.sun.length,numDirLights:m.directional.length,numPointLights:m.point.length,numSpotLights:m.spot.length,numSpotLightMaps:m.spotLightMap.length,numRectAreaLights:m.rectArea.length,numHemiLights:m.hemi.length,numSunLightShadows:m.sunShadowMap.length,numDirLightShadows:m.directionalShadowMap.length,numPointLightShadows:m.pointShadowMap.length,numSpotLightShadows:m.spotShadowMap.length,numSpotLightShadowsWithMaps:m.numSpotLightShadowsWithMaps,numLightProbes:m.numLightProbes,numLightProbeGrids:I.filter(_e=>_e.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:l.dithering,shadowMapEnabled:i.shadowMap.enabled&&A.length>0,shadowMapType:i.shadowMap.type,toneMapping:re,decodeVideoTexture:ne&&l.map.isVideoTexture===!0&&je.getTransfer(l.map.colorSpace)===ut,decodeVideoTextureEmissive:tt&&l.emissiveMap.isVideoTexture===!0&&je.getTransfer(l.emissiveMap.colorSpace)===ut,premultipliedAlpha:l.premultipliedAlpha,doubleSided:l.side===xn,flipSided:l.side===tn,useDepthPacking:l.depthPacking>=0,depthPacking:l.depthPacking||0,index0AttributeName:l.index0AttributeName,extensionClipCullDistance:qe&&l.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(qe&&l.extensions.multiDraw===!0||Le)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:l.customProgramCacheKey()};return We.vertexUv1s=c.has(1),We.vertexUv2s=c.has(2),We.vertexUv3s=c.has(3),c.clear(),We}function S(l){let m=[];if(l.shaderID?m.push(l.shaderID):(m.push(l.customVertexShaderID),m.push(l.customFragmentShaderID)),l.defines!==void 0)for(let A in l.defines)m.push(A),m.push(l.defines[A]);return l.isRawShaderMaterial===!1&&(g(m,l),b(m,l),m.push(i.outputColorSpace)),m.push(l.customProgramCacheKey),m.join()}function g(l,m){l.push(m.precision),l.push(m.outputColorSpace),l.push(m.envMapMode),l.push(m.envMapPMREM),l.push(m.envMapMaxLod),l.push(m.envMapSize),l.push(m.mapUv),l.push(m.alphaMapUv),l.push(m.lightMapUv),l.push(m.aoMapUv),l.push(m.bumpMapUv),l.push(m.normalMapUv),l.push(m.displacementMapUv),l.push(m.emissiveMapUv),l.push(m.metalnessMapUv),l.push(m.roughnessMapUv),l.push(m.anisotropyMapUv),l.push(m.clearcoatMapUv),l.push(m.clearcoatNormalMapUv),l.push(m.clearcoatRoughnessMapUv),l.push(m.diffuseRoughnessMapUv),l.push(m.iridescenceMapUv),l.push(m.iridescenceThicknessMapUv),l.push(m.sheenColorMapUv),l.push(m.sheenRoughnessMapUv),l.push(m.specularMapUv),l.push(m.specularColorMapUv),l.push(m.specularIntensityMapUv),l.push(m.transmissionMapUv),l.push(m.thicknessMapUv),l.push(m.combine),l.push(m.fogExp2),l.push(m.sizeAttenuation),l.push(m.morphTargetsCount),l.push(m.numSunLights),l.push(m.numDirLights),l.push(m.numPointLights),l.push(m.numSpotLights),l.push(m.numSpotLightMaps),l.push(m.numHemiLights),l.push(m.numRectAreaLights),l.push(m.numSunLightShadows),l.push(m.numDirLightShadows),l.push(m.numPointLightShadows),l.push(m.numSpotLightShadows),l.push(m.numSpotLightShadowsWithMaps),l.push(m.numLightProbes),l.push(m.numLightProbeGrids),l.push(m.shadowMapType),l.push(m.toneMapping),l.push(m.numClippingPlanes),l.push(m.numClipIntersection),l.push(m.depthPacking)}function b(l,m){a.disableAll(),m.instancing&&a.enable(0),m.instancingColor&&a.enable(1),m.instancingMorph&&a.enable(2),m.matcap&&a.enable(3),m.envMap&&a.enable(4),m.normalMapObjectSpace&&a.enable(5),m.normalMapTangentSpace&&a.enable(6),m.clearcoat&&a.enable(7),m.iridescence&&a.enable(8),m.alphaTest&&a.enable(9),m.vertexColors&&a.enable(10),m.vertexAlphas&&a.enable(11),m.vertexUv1s&&a.enable(12),m.vertexUv2s&&a.enable(13),m.vertexUv3s&&a.enable(14),m.vertexTangents&&a.enable(15),m.anisotropy&&a.enable(16),m.alphaHash&&a.enable(17),m.batching&&a.enable(18),m.dispersion&&a.enable(19),m.retroreflection&&a.enable(24),m.diffuseRoughness&&a.enable(25),m.batchingColor&&a.enable(20),m.gradientMap&&a.enable(21),m.packedNormalMap&&a.enable(22),m.vertexNormals&&a.enable(23),l.push(a.mask),a.disableAll(),m.fog&&a.enable(0),m.useFog&&a.enable(1),m.flatShading&&a.enable(2),m.logarithmicDepthBuffer&&a.enable(3),m.reversedDepthBuffer&&a.enable(4),m.skinning&&a.enable(5),m.morphTargets&&a.enable(6),m.morphNormals&&a.enable(7),m.morphColors&&a.enable(8),m.premultipliedAlpha&&a.enable(9),m.shadowMapEnabled&&a.enable(10),m.doubleSided&&a.enable(11),m.flipSided&&a.enable(12),m.useDepthPacking&&a.enable(13),m.dithering&&a.enable(14),m.transmission&&a.enable(15),m.sheen&&a.enable(16),m.opaque&&a.enable(17),m.pointsUvs&&a.enable(18),m.decodeVideoTexture&&a.enable(19),m.decodeVideoTextureEmissive&&a.enable(20),m.alphaToCoverage&&a.enable(21),m.numLightProbeGrids>0&&a.enable(22),m.hasPositionAttribute&&a.enable(23),l.push(a.mask)}function _(l){let m=f[l.type],A;if(m){let T=_i[m];A=Tf.clone(T.uniforms)}else A=l.uniforms;return A}function y(l,m){let A=h.get(m);return A!==void 0?++A.usedTimes:(A=new A_(i,m,l,s),u.push(A),h.set(m,A)),A}function M(l){if(--l.usedTimes===0){let m=u.indexOf(l);u[m]=u[u.length-1],u.pop(),h.delete(l.cacheKey),l.destroy()}}function E(l){o.remove(l)}function p(){o.dispose()}return{getParameters:v,getProgramCacheKey:S,getUniforms:_,acquireProgram:y,releaseProgram:M,releaseShaderCache:E,programs:u,dispose:p}}function P_(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function I_(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Wf(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function qf(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(f){let x=0;return f.isInstancedMesh&&(x+=2),f.isSkinnedMesh&&(x+=1),x}function o(f,x,v,S,g,b){let _=i[e];return _===void 0?(_={id:f.id,object:f,geometry:x,material:v,materialVariant:a(f),groupOrder:S,renderOrder:f.renderOrder,z:g,group:b},i[e]=_):(_.id=f.id,_.object=f,_.geometry=x,_.material=v,_.materialVariant=a(f),_.groupOrder=S,_.renderOrder=f.renderOrder,_.z=g,_.group=b),e++,_}function c(f,x,v,S,g,b,_){_.reversedDepth===!0&&(g=-g);let y=o(f,x,v,S,g,b);v.transmission>0?n.push(y):v.transparent===!0?s.push(y):t.push(y)}function u(f,x,v,S,g,b){let _=o(f,x,v,S,g,b);v.transmission>0?n.unshift(_):v.transparent===!0?s.unshift(_):t.unshift(_)}function h(f,x){t.length>1&&t.sort(f||I_),n.length>1&&n.sort(x||Wf),s.length>1&&s.sort(x||Wf)}function d(){for(let f=e,x=i.length;f<x;f++){let v=i[f];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:u,finish:d,sort:h}}function D_(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new qf,i.set(n,[a])):s>=r.length?(a=new qf,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function L_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new De};break;case"SpotLight":t={position:new F,direction:new F,color:new De,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new De,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new De,groundColor:new De};break;case"RectAreaLight":t={color:new De,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function F_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var N_=0;function U_(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function O_(i){let e=new L_,t=F_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let u=0;u<9;u++)n.probe.push(new F);let s=new F,r=new Oe,a=new Oe;function o(u){let h=0,d=0,f=0;for(let I=0;I<9;I++)n.probe[I].set(0,0,0);let x=0,v=0,S=0,g=0,b=0,_=0,y=0,M=0,E=0,p=0,l=0,m=0,A=0,T=0;u.sort(U_);for(let I=0,k=u.length;I<k;I++){let L=u[I],q=L.color,j=L.intensity,V=L.distance,ie=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===rs?ie=L.shadow.map.texture:ie=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=q.r*j,d+=q.g*j,f+=q.b*j;else if(L.isLightProbe){for(let K=0;K<9;K++)n.probe[K].addScaledVector(L.sh.coefficients[K],j);T++}else if(L.isSunLight){let K=e.get(L);if(K.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let O=L.shadow,B=t.get(L);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize.copy(O.mapSize).multiply(O.getFrameExtents()),n.sunShadow[v]=B,n.sunShadowMap[v]=ie;let le=O.getViewportCount();for(let xe=0;xe<le;xe++)n.sunShadowMatrix[S+xe]=O.getMatrix(xe),n.sunShadowCascade[S+xe]=O._cascadeData[xe];S+=le,v++}n.sun[x]=K,x++}else if(L.isDirectionalLight){let K=e.get(L);if(K.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let O=L.shadow,B=t.get(L);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize=O.mapSize,n.directionalShadow[g]=B,n.directionalShadowMap[g]=ie,n.directionalShadowMatrix[g]=L.shadow.matrix,E++}n.directional[g]=K,g++}else if(L.isSpotLight){let K=e.get(L);K.position.setFromMatrixPosition(L.matrixWorld),K.color.copy(q).multiplyScalar(j),K.distance=V,K.coneCos=Math.cos(L.angle),K.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),K.decay=L.decay,n.spot[_]=K;let O=L.shadow;if(L.map&&(n.spotLightMap[m]=L.map,m++,O.updateMatrices(L),L.castShadow&&A++),n.spotLightMatrix[_]=O.matrix,L.castShadow){let B=t.get(L);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize=O.mapSize,n.spotShadow[_]=B,n.spotShadowMap[_]=ie,l++}_++}else if(L.isRectAreaLight){let K=e.get(L);K.color.copy(q).multiplyScalar(j),K.halfWidth.set(L.width*.5,0,0),K.halfHeight.set(0,L.height*.5,0),n.rectArea[y]=K,y++}else if(L.isPointLight){let K=e.get(L);if(K.color.copy(L.color).multiplyScalar(L.intensity),K.distance=L.distance,K.decay=L.decay,L.castShadow){let O=L.shadow,B=t.get(L);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize=O.mapSize,B.shadowCameraNear=O.camera.near,B.shadowCameraFar=O.camera.far,n.pointShadow[b]=B,n.pointShadowMap[b]=ie,n.pointShadowMatrix[b]=L.shadow.matrix,p++}n.point[b]=K,b++}else if(L.isHemisphereLight){let K=e.get(L);K.skyColor.copy(L.color).multiplyScalar(j),K.groundColor.copy(L.groundColor).multiplyScalar(j),n.hemi[M]=K,M++}}y>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ve.LTC_FLOAT_1,n.rectAreaLTC2=ve.LTC_FLOAT_2):(n.rectAreaLTC1=ve.LTC_HALF_1,n.rectAreaLTC2=ve.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=f;let C=n.hash;(C.sunLength!==x||C.directionalLength!==g||C.pointLength!==b||C.spotLength!==_||C.rectAreaLength!==y||C.hemiLength!==M||C.numSunShadows!==v||C.numDirectionalShadows!==E||C.numPointShadows!==p||C.numSpotShadows!==l||C.numSpotMaps!==m||C.numLightProbes!==T)&&(n.sun.length=x,n.directional.length=g,n.spot.length=_,n.rectArea.length=y,n.point.length=b,n.hemi.length=M,n.sunShadow.length=v,n.sunShadowMap.length=v,n.sunShadowMatrix.length=S,n.sunShadowCascade.length=S,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=p,n.pointShadowMap.length=p,n.pointShadowMatrix.length=p,n.spotShadow.length=l,n.spotShadowMap.length=l,n.spotLightMatrix.length=l+m-A,n.spotLightMap.length=m,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=T,C.sunLength=x,C.directionalLength=g,C.pointLength=b,C.spotLength=_,C.rectAreaLength=y,C.hemiLength=M,C.numSunShadows=v,C.numDirectionalShadows=E,C.numPointShadows=p,C.numSpotShadows=l,C.numSpotMaps=m,C.numLightProbes=T,n.version=N_++)}function c(u,h){let d=0,f=0,x=0,v=0,S=0,g=0,b=h.matrixWorldInverse;for(let _=0,y=u.length;_<y;_++){let M=u[_];if(M.isSunLight){let E=n.sun[d];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(b),d++}else if(M.isDirectionalLight){let E=n.directional[f];E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(b),f++}else if(M.isSpotLight){let E=n.spot[v];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(b),E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(b),v++}else if(M.isRectAreaLight){let E=n.rectArea[S];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(b),a.identity(),r.copy(M.matrixWorld),r.premultiply(b),a.extractRotation(r),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),S++}else if(M.isPointLight){let E=n.point[x];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(b),x++}else if(M.isHemisphereLight){let E=n.hemi[g];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(b),g++}}}return{setup:o,setupView:c,state:n}}function Xf(i){let e=new O_(i),t=[],n=[],s=[];function r(d){h.camera=d,t.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){n.push(d)}function c(){e.setup(t),s.sort((d,f)=>d.priority-f.priority||d.id-f.id)}function u(d){e.setupView(t,d)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:u,pushLight:a,pushShadow:o}}function B_(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Xf(i),e.set(s,[o])):r>=a.length?(o=new Xf(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var k_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,z_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,G_=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],H_=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],jf=new Oe,Xa=new F,Bu=new F;function V_(i,e,t){let n=new ss,s=new ke,r=new ke,a=new mt,o=new Jo,c=new Yo,u={},h=t.maxTextureSize,d={[mi]:tn,[tn]:mi,[xn]:xn},f=new di({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ke},radius:{value:4}},vertexShader:k_,fragmentShader:z_}),x=f.clone();x.defines.HORIZONTAL_PASS=1;let v=new Rt;v.setAttribute("position",new lt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new Ke(v,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Na;let b=this.type;this.render=function(p,l,m){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||p.length===0)return;this.type===oc&&(Ce("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Na);let A=i.getRenderTarget(),T=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),I=i.state;I.setBlending(Fs),I.buffers.depth.getReversed()===!0?I.buffers.color.setClear(0,0,0,0):I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);let k=b!==this.type;k&&l.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(q=>q.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,q=p.length;L<q;L++){let j=p[L],V=j.shadow;if(V===void 0){Ce("WebGLShadowMap:",j,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let ie=V.getFrameExtents();s.multiply(ie),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ie.x),s.x=r.x*ie.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ie.y),s.y=r.y*ie.y,V.mapSize.y=r.y));let K=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=K,V.map===null||k===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Ir){if(j.isPointLight){Ce("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Nn(s.x,s.y,{format:rs,type:ri,minFilter:Lt,magFilter:Lt,generateMipmaps:!1}),V.map.texture.name=j.name+".shadowMap",V.map.depthTexture=new Oi(s.x,s.y,On),V.map.depthTexture.name=j.name+".shadowMapDepth",V.map.depthTexture.format=Ni,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Dt,V.map.depthTexture.magFilter=Dt}else j.isPointLight?(V.map=new Ka(s.x),V.map.depthTexture=new Ma(s.x,si)):(V.map=new Nn(s.x,s.y),V.map.depthTexture=new Oi(s.x,s.y,si)),V.map.depthTexture.name=j.name+".shadowMap",V.map.depthTexture.format=Ni,this.type===Na?(V.map.depthTexture.compareFunction=K?vu:_u,V.map.depthTexture.minFilter=Lt,V.map.depthTexture.magFilter=Lt):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Dt,V.map.depthTexture.magFilter=Dt);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let O=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();j.isPointLight!==!0&&V.updateMatrices(j,m);let B=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:m.layers;for(let le=0;le<O;le++){let xe=V.getCamera(le);if(j.isPointLight){let X=V.camera,ee=V.matrix,ae=j.distance||X.far;ae!==X.far&&(X.far=ae,X.updateProjectionMatrix()),Xa.setFromMatrixPosition(j.matrixWorld),X.position.copy(Xa),Bu.copy(X.position),Bu.add(G_[le]),X.up.copy(H_[le]),X.lookAt(Bu),X.updateMatrixWorld(),ee.makeTranslation(-Xa.x,-Xa.y,-Xa.z),jf.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),V._frustum.setFromProjectionMatrix(jf,X.coordinateSystem,X.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,le),i.clear();else{le===0&&(i.setRenderTarget(V.map),i.clear());let X=V.getViewport(le);a.set(r.x*X.x,r.y*X.y,r.x*X.z,r.y*X.w),I.viewport(a)}n=V.getFrustum(le),M(l,m,xe,j,B,this.type)}V.isPointLightShadow!==!0&&this.type===Ir&&_(V,m),V.needsUpdate=!1}b=this.type,g.needsUpdate=!1,i.setRenderTarget(A,T,C)};function _(p,l){let m=e.update(S);f.defines.VSM_SAMPLES!==p.blurSamples&&(f.defines.VSM_SAMPLES=p.blurSamples,x.defines.VSM_SAMPLES=p.blurSamples,f.needsUpdate=!0,x.needsUpdate=!0),p.mapPass===null?p.mapPass=new Nn(s.x,s.y,{format:rs,type:ri}):(p.mapPass.width!==p.map.width||p.mapPass.height!==p.map.height)&&p.mapPass.setSize(p.map.width,p.map.height),f.uniforms.shadow_pass.value=p.map.depthTexture,f.uniforms.resolution.value.set(p.map.width,p.map.height),f.uniforms.radius.value=p.radius,i.setRenderTarget(p.mapPass),i.clear(),i.renderBufferDirect(l,null,m,f,S,null),x.uniforms.shadow_pass.value=p.mapPass.texture,x.uniforms.resolution.value.set(p.map.width,p.map.height),x.uniforms.radius.value=p.radius,i.setRenderTarget(p.map),i.clear(),i.renderBufferDirect(l,null,m,x,S,null)}function y(p,l,m,A){let T=null,C=m.isPointLight===!0?p.customDistanceMaterial:p.customDepthMaterial;if(C!==void 0)T=C;else if(T=m.isPointLight===!0?c:o,i.localClippingEnabled&&l.clipShadows===!0&&Array.isArray(l.clippingPlanes)&&l.clippingPlanes.length!==0||l.displacementMap&&l.displacementScale!==0||l.alphaMap&&l.alphaTest>0||l.map&&l.alphaTest>0||l.alphaToCoverage===!0){let I=T.uuid,k=l.uuid,L=u[I];L===void 0&&(L={},u[I]=L);let q=L[k];q===void 0&&(q=T.clone(),L[k]=q,l.addEventListener("dispose",E)),T=q}if(T.visible=l.visible,T.wireframe=l.wireframe,A===Ir?T.side=l.shadowSide!==null?l.shadowSide:l.side:T.side=l.shadowSide!==null?l.shadowSide:d[l.side],T.alphaMap=l.alphaMap,T.alphaTest=l.alphaToCoverage===!0?.5:l.alphaTest,T.map=l.map,T.clipShadows=l.clipShadows,T.clippingPlanes=l.clippingPlanes,T.clipIntersection=l.clipIntersection,T.displacementMap=l.displacementMap,T.displacementScale=l.displacementScale,T.displacementBias=l.displacementBias,T.wireframeLinewidth=l.wireframeLinewidth,T.linewidth=l.linewidth,m.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let I=i.properties.get(T);I.light=m}return T}function M(p,l,m,A,T,C){if(p.visible===!1)return;if(p.layers.test(T)&&(p.isMesh||p.isLine||p.isPoints)&&(p.castShadow||p.receiveShadow&&C===Ir)&&(!p.frustumCulled||p.intersectsFrustum(n))){p.modelViewMatrix.multiplyMatrices(m.matrixWorldInverse,p.matrixWorld);let L=e.update(p),q=p.material;if(Array.isArray(q)){let j=L.groups;for(let V=0,ie=j.length;V<ie;V++){let K=j[V],O=q[K.materialIndex];if(O&&O.visible){let B=y(p,O,A,C);p.onBeforeShadow(i,p,l,m,L,B,K),i.renderBufferDirect(m,null,L,B,p,K),p.onAfterShadow(i,p,l,m,L,B,K)}}}else if(q.visible){let j=y(p,q,A,C);p.onBeforeShadow(i,p,l,m,L,j,null),i.renderBufferDirect(m,null,L,j,p,null),p.onAfterShadow(i,p,l,m,L,j,null)}}let k=p.children;for(let L=0,q=k.length;L<q;L++)M(k[L],l,m,A,T,C)}function E(p){p.target.removeEventListener("dispose",E);for(let m in u){let A=u[m],T=p.target.uuid;T in A&&(A[T].dispose(),delete A[T])}}}function W_(i,e){function t(){let D=!1,$=new mt,J=null,pe=new mt(0,0,0,0);return{setMask:function(oe){J!==oe&&!D&&(i.colorMask(oe,oe,oe,oe),J=oe)},setLocked:function(oe){D=oe},setClear:function(oe,he,Ie,qe,re){re===!0&&(oe*=qe,he*=qe,Ie*=qe),$.set(oe,he,Ie,qe),pe.equals($)===!1&&(i.clearColor(oe,he,Ie,qe),pe.copy($))},reset:function(){D=!1,J=null,pe.set(-1,0,0,0)}}}function n(){let D=!1,$=!1,J=null,pe=null,oe=null;return{setReversed:function(he){if($!==he){let Ie=e.get("EXT_clip_control");he?Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.ZERO_TO_ONE_EXT):Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.NEGATIVE_ONE_TO_ONE_EXT),$=he;let qe=oe;oe=null,this.setClear(qe)}},getReversed:function(){return $},setTest:function(he){he?ce(i.DEPTH_TEST):te(i.DEPTH_TEST)},setMask:function(he){J!==he&&!D&&(i.depthMask(he),J=he)},setFunc:function(he){if($&&(he=Mf[he]),pe!==he){switch(he){case Fo:i.depthFunc(i.NEVER);break;case No:i.depthFunc(i.ALWAYS);break;case Uo:i.depthFunc(i.LESS);break;case dr:i.depthFunc(i.LEQUAL);break;case Oo:i.depthFunc(i.EQUAL);break;case Bo:i.depthFunc(i.GEQUAL);break;case ko:i.depthFunc(i.GREATER);break;case zo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}pe=he}},setLocked:function(he){D=he},setClear:function(he){oe!==he&&(oe=he,$&&(he=1-he),i.clearDepth(he))},reset:function(){D=!1,J=null,pe=null,oe=null,$=!1}}}function s(){let D=!1,$=null,J=null,pe=null,oe=null,he=null,Ie=null,qe=null,re=null;return{setTest:function(Fe){D||(Fe?ce(i.STENCIL_TEST):te(i.STENCIL_TEST))},setMask:function(Fe){$!==Fe&&!D&&(i.stencilMask(Fe),$=Fe)},setFunc:function(Fe,We,_e){(J!==Fe||pe!==We||oe!==_e)&&(i.stencilFunc(Fe,We,_e),J=Fe,pe=We,oe=_e)},setOp:function(Fe,We,_e){(he!==Fe||Ie!==We||qe!==_e)&&(i.stencilOp(Fe,We,_e),he=Fe,Ie=We,qe=_e)},setLocked:function(Fe){D=Fe},setClear:function(Fe){re!==Fe&&(i.clearStencil(Fe),re=Fe)},reset:function(){D=!1,$=null,J=null,pe=null,oe=null,he=null,Ie=null,qe=null,re=null}}}let r=new t,a=new n,o=new s,c={},u=new WeakMap,h={},d={},f={},x=new WeakMap,v=[],S=null,g=!1,b=null,_=null,y=null,M=null,E=null,p=null,l=null,m=new De(0,0,0),A=0,T=!1,C=null,I=null,k=null,L=null,q=null,j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,ie=0,K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(ie=parseFloat(/^WebGL (\d)/.exec(K)[1]),V=ie>=1):K.indexOf("OpenGL ES")!==-1&&(ie=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),V=ie>=2);let O=null,B={},le=i.getParameter(i.SCISSOR_BOX),xe=i.getParameter(i.VIEWPORT),X=new mt().fromArray(le),ee=new mt().fromArray(xe);function ae(D,$,J,pe){let oe=new Uint8Array(4),he=i.createTexture();i.bindTexture(D,he),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ie=0;Ie<J;Ie++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D($,0,i.RGBA,1,1,pe,0,i.RGBA,i.UNSIGNED_BYTE,oe):i.texImage2D($+Ie,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,oe);return he}let Se={};Se[i.TEXTURE_2D]=ae(i.TEXTURE_2D,i.TEXTURE_2D,1),Se[i.TEXTURE_CUBE_MAP]=ae(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Se[i.TEXTURE_2D_ARRAY]=ae(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Se[i.TEXTURE_3D]=ae(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ce(i.DEPTH_TEST),a.setFunc(dr),It(!1),rt(Ql),ce(i.CULL_FACE),Ze(Fs);function ce(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function te(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function Le(D,$){return f[D]!==$?(i.bindFramebuffer(D,$),f[D]=$,D===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=$),D===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=$),!0):!1}function ne(D,$){let J=v,pe=!1;if(D){J=x.get($),J===void 0&&(J=[],x.set($,J));let oe=D.textures;if(J.length!==oe.length||J[0]!==i.COLOR_ATTACHMENT0){for(let he=0,Ie=oe.length;he<Ie;he++)J[he]=i.COLOR_ATTACHMENT0+he;J.length=oe.length,pe=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,pe=!0);pe&&i.drawBuffers(J)}function Ne(D){return S!==D?(i.useProgram(D),S=D,!0):!1}let Te={[Ns]:i.FUNC_ADD,[Hd]:i.FUNC_SUBTRACT,[Vd]:i.FUNC_REVERSE_SUBTRACT};Te[Wd]=i.MIN,Te[qd]=i.MAX;let Me={[Xd]:i.ZERO,[jd]:i.ONE,[Kd]:i.SRC_COLOR,[iu]:i.SRC_ALPHA,[ef]:i.SRC_ALPHA_SATURATE,[$d]:i.DST_COLOR,[Yd]:i.DST_ALPHA,[Jd]:i.ONE_MINUS_SRC_COLOR,[su]:i.ONE_MINUS_SRC_ALPHA,[Qd]:i.ONE_MINUS_DST_COLOR,[Zd]:i.ONE_MINUS_DST_ALPHA,[tf]:i.CONSTANT_COLOR,[nf]:i.ONE_MINUS_CONSTANT_COLOR,[sf]:i.CONSTANT_ALPHA,[rf]:i.ONE_MINUS_CONSTANT_ALPHA};function Ze(D,$,J,pe,oe,he,Ie,qe,re,Fe){if(D===Fs){g===!0&&(te(i.BLEND),g=!1);return}if(g===!1&&(ce(i.BLEND),g=!0),D!==Gd){if(D!==b||Fe!==T){if((_!==Ns||E!==Ns)&&(i.blendEquation(i.FUNC_ADD),_=Ns,E=Ns),Fe)switch(D){case Dr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case eu:i.blendFunc(i.ONE,i.ONE);break;case tu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case nu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ze("WebGLState: Invalid blending: ",D);break}else switch(D){case Dr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case eu:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case tu:ze("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case nu:ze("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ze("WebGLState: Invalid blending: ",D);break}y=null,M=null,p=null,l=null,m.set(0,0,0),A=0,b=D,T=Fe}return}oe=oe||$,he=he||J,Ie=Ie||pe,($!==_||oe!==E)&&(i.blendEquationSeparate(Te[$],Te[oe]),_=$,E=oe),(J!==y||pe!==M||he!==p||Ie!==l)&&(i.blendFuncSeparate(Me[J],Me[pe],Me[he],Me[Ie]),y=J,M=pe,p=he,l=Ie),(qe.equals(m)===!1||re!==A)&&(i.blendColor(qe.r,qe.g,qe.b,re),m.copy(qe),A=re),b=D,T=!1}function dt(D,$){D.side===xn?te(i.CULL_FACE):ce(i.CULL_FACE);let J=D.side===tn;$&&(J=!J),It(J),D.blending===Dr&&D.transparent===!1?Ze(Fs):Ze(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let pe=D.stencilWrite;o.setTest(pe),pe&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),tt(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ce(i.SAMPLE_ALPHA_TO_COVERAGE):te(i.SAMPLE_ALPHA_TO_COVERAGE)}function It(D){C!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),C=D)}function rt(D){D!==kd?(ce(i.CULL_FACE),D!==I&&(D===Ql?i.cullFace(i.BACK):D===zd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):te(i.CULL_FACE),I=D}function Ue(D){D!==k&&(V&&i.lineWidth(D),k=D)}function tt(D,$,J){D?(ce(i.POLYGON_OFFSET_FILL),(L!==$||q!==J)&&(L=$,q=J,a.getReversed()&&($=-$,J=-J),i.polygonOffset($,J))):te(i.POLYGON_OFFSET_FILL)}function bt(D){D?ce(i.SCISSOR_TEST):te(i.SCISSOR_TEST)}function Xt(D){D===void 0&&(D=i.TEXTURE0+j-1),O!==D&&(i.activeTexture(D),O=D)}function rn(D,$,J){J===void 0&&(O===null?J=i.TEXTURE0+j-1:J=O);let pe=B[J];pe===void 0&&(pe={type:void 0,texture:void 0},B[J]=pe),(pe.type!==D||pe.texture!==$)&&(O!==J&&(i.activeTexture(J),O=J),i.bindTexture(D,$||Se[D]),pe.type=D,pe.texture=$)}function U(){let D=B[O];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Zt(){try{i.compressedTexImage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function ft(){try{i.compressedTexImage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function Ye(){try{i.texSubImage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function de(){try{i.texSubImage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function vt(){try{i.compressedTexSubImage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function Pe(){try{i.compressedTexSubImage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function Be(){try{i.texStorage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function P(){try{i.texStorage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function w(){try{i.texImage2D(...arguments)}catch(D){ze("WebGLState:",D)}}function z(){try{i.texImage3D(...arguments)}catch(D){ze("WebGLState:",D)}}function se(D){return d[D]!==void 0?d[D]:i.getParameter(D)}function Q(D,$){d[D]!==$&&(i.pixelStorei(D,$),d[D]=$)}function ue(D){X.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),X.copy(D))}function ge(D){ee.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),ee.copy(D))}function Y(D,$){let J=u.get($);J===void 0&&(J=new WeakMap,u.set($,J));let pe=J.get(D);pe===void 0&&(pe=i.getUniformBlockIndex($,D.name),i.uniformBlockBinding($,pe,pe),J.set(D,pe))}function Z(D,$,J){let oe=u.get($).get(D);c[oe]!==J&&(i.bindBufferBase(i.UNIFORM_BUFFER,oe,J),c[oe]=J)}function fe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},O=null,B={},f={},c={},x=new WeakMap,v=[],S=null,g=!1,b=null,_=null,y=null,M=null,E=null,p=null,l=null,m=new De(0,0,0),A=0,T=!1,C=null,I=null,k=null,L=null,q=null,X.set(0,0,i.canvas.width,i.canvas.height),ee.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ce,disable:te,bindFramebuffer:Le,drawBuffers:ne,useProgram:Ne,setBlending:Ze,setMaterial:dt,setFlipSided:It,setCullFace:rt,setLineWidth:Ue,setPolygonOffset:tt,setScissorTest:bt,activeTexture:Xt,bindTexture:rn,unbindTexture:U,compressedTexImage2D:Zt,compressedTexImage3D:ft,texImage2D:w,texImage3D:z,pixelStorei:Q,getParameter:se,updateUBOMapping:Y,uniformBlockBinding:Z,texStorage2D:Be,texStorage3D:P,texSubImage2D:Ye,texSubImage3D:de,compressedTexSubImage2D:vt,compressedTexSubImage3D:Pe,scissor:ue,viewport:ge,reset:fe}}function q_(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),u=new ke,h=new WeakMap,d=new Set,f,x=new WeakMap,v=new Set,S=new FinalizationRegistry(P=>v.delete(P)),g=!1;try{g=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function b(P,w){return g?new OffscreenCanvas(P,w):mr("canvas")}function _(P,w,z){let se=1,Q=Be(P);if((Q.width>z||Q.height>z)&&(se=z/Math.max(Q.width,Q.height)),se<1)if(typeof HTMLImageElement!="undefined"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&P instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&P instanceof ImageBitmap||typeof VideoFrame!="undefined"&&P instanceof VideoFrame){let ue=Math.floor(se*Q.width),ge=Math.floor(se*Q.height);f===void 0&&(f=b(ue,ge));let Y=w?b(ue,ge):f;return Y.width=ue,Y.height=ge,Y.getContext("2d").drawImage(P,0,0,ue,ge),Ce("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+ue+"x"+ge+")."),Y}else return"data"in P&&Ce("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),P;return P}function y(P){return P.generateMipmaps}function M(P){i.generateMipmap(P)}function E(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function p(P,w,z,se,Q,ue=!1){if(P!==null){if(i[P]!==void 0)return i[P];Ce("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let ge;se&&(ge=e.get("EXT_texture_norm16"),ge||Ce("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=w;if(w===i.RED&&(z===i.FLOAT&&(Y=i.R32F),z===i.HALF_FLOAT&&(Y=i.R16F),z===i.UNSIGNED_BYTE&&(Y=i.R8),z===i.UNSIGNED_SHORT&&ge&&(Y=ge.R16_EXT),z===i.SHORT&&ge&&(Y=ge.R16_SNORM_EXT)),w===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.R8UI),z===i.UNSIGNED_SHORT&&(Y=i.R16UI),z===i.UNSIGNED_INT&&(Y=i.R32UI),z===i.BYTE&&(Y=i.R8I),z===i.SHORT&&(Y=i.R16I),z===i.INT&&(Y=i.R32I)),w===i.RG&&(z===i.FLOAT&&(Y=i.RG32F),z===i.HALF_FLOAT&&(Y=i.RG16F),z===i.UNSIGNED_BYTE&&(Y=i.RG8),z===i.UNSIGNED_SHORT&&ge&&(Y=ge.RG16_EXT),z===i.SHORT&&ge&&(Y=ge.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RG8UI),z===i.UNSIGNED_SHORT&&(Y=i.RG16UI),z===i.UNSIGNED_INT&&(Y=i.RG32UI),z===i.BYTE&&(Y=i.RG8I),z===i.SHORT&&(Y=i.RG16I),z===i.INT&&(Y=i.RG32I)),w===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),z===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),z===i.UNSIGNED_INT&&(Y=i.RGB32UI),z===i.BYTE&&(Y=i.RGB8I),z===i.SHORT&&(Y=i.RGB16I),z===i.INT&&(Y=i.RGB32I)),w===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),z===i.UNSIGNED_INT&&(Y=i.RGBA32UI),z===i.BYTE&&(Y=i.RGBA8I),z===i.SHORT&&(Y=i.RGBA16I),z===i.INT&&(Y=i.RGBA32I)),w===i.RGB&&(z===i.UNSIGNED_SHORT&&ge&&(Y=ge.RGB16_EXT),z===i.SHORT&&ge&&(Y=ge.RGB16_SNORM_EXT),z===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),z===i.UNSIGNED_INT_10F_11F_11F_REV&&(Y=i.R11F_G11F_B10F)),w===i.RGBA){let Z=ue?ha:je.getTransfer(Q);z===i.FLOAT&&(Y=i.RGBA32F),z===i.HALF_FLOAT&&(Y=i.RGBA16F),z===i.UNSIGNED_BYTE&&(Y=Z===ut?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT&&ge&&(Y=ge.RGBA16_EXT),z===i.SHORT&&ge&&(Y=ge.RGBA16_SNORM_EXT),z===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function l(P,w){let z;return P?w===null||w===si||w===Bs?z=i.DEPTH24_STENCIL8:w===On?z=i.DEPTH32F_STENCIL8:w===Nr&&(z=i.DEPTH24_STENCIL8,Ce("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===si||w===Bs?z=i.DEPTH_COMPONENT24:w===On?z=i.DEPTH_COMPONENT32F:w===Nr&&(z=i.DEPTH_COMPONENT16),z}function m(P,w){return y(P)===!0||P.isFramebufferTexture&&P.minFilter!==Dt&&P.minFilter!==Lt?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function A(P){let w=new WeakRef(P);n.get(P).__ref=w,v.add(w),S.register(P,w,w)}function T(P){let w=n.get(P).__ref;w!==void 0&&(v.delete(w),S.unregister(w))}function C(P){k(P.target)}function I(P){L(P.target)}function k(P){P.removeEventListener("dispose",C),T(P),j(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&d.delete(P)}function L(P){P.removeEventListener("dispose",I),T(P),ie(P)}function q(){for(let P of v){let w=P.deref();w!==void 0&&(w.isRenderTarget===!0?L(w):k(w))}v.clear(),d.clear()}function j(P){let w=n.get(P);if(w.__webglInit===void 0)return;let z=P.source,se=x.get(z);if(se){let Q=se[w.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&V(P),Object.keys(se).length===0&&x.delete(z)}n.remove(P)}function V(P){let w=n.get(P);i.deleteTexture(w.__webglTexture);let z=P.source,se=x.get(z);delete se[w.__cacheKey],a.memory.textures--}function ie(P){let w=n.get(P);w.__depthDisposeCallback&&w.__depthDisposeCallback();let z=P.depthTexture;if(z&&z.renderTarget===P&&k(z),P.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(w.__webglFramebuffer[Q]))for(let ue=0;ue<w.__webglFramebuffer[Q].length;ue++)i.deleteFramebuffer(w.__webglFramebuffer[Q][ue]);else i.deleteFramebuffer(w.__webglFramebuffer[Q]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[Q])}else{if(Array.isArray(w.__webglFramebuffer))for(let Q=0;Q<w.__webglFramebuffer.length;Q++)i.deleteFramebuffer(w.__webglFramebuffer[Q]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let Q=0;Q<w.__webglColorRenderbuffer.length;Q++)w.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[Q]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let se=P.textures;for(let Q=0,ue=se.length;Q<ue;Q++){let ge=n.get(se[Q]);ge.__webglTexture&&(i.deleteTexture(ge.__webglTexture),a.memory.textures--),n.remove(se[Q])}n.remove(P)}let K=0;function O(){K=0}function B(){return K}function le(P){K=P}function xe(){let P=K;return P>=s.maxTextures&&Ce("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),K+=1,P}function X(P){let w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.mipmapsAutoUpdate),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function ee(P,w){let z=n.get(P);if(P.isVideoTexture&&vt(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&z.__version!==P.version){let se=P.image;if(se===null)Ce("WebGLRenderer: Texture marked for update but no image data found.");else if(se.complete===!1)Ce("WebGLRenderer: Texture marked for update but image is incomplete");else{dt(z,P,w);return}}else P.isExternalTexture&&(z.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+w)}function ae(P,w){let z=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&z.__version!==P.version){dt(z,P,w);return}else P.isExternalTexture&&(z.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+w)}function Se(P,w){let z=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&z.__version!==P.version){dt(z,P,w);return}t.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+w)}function ce(P,w){let z=n.get(P);if(P.version>0&&z.__version!==P.version){It(z,P,w);return}t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+w)}let te={[qn]:i.REPEAT,[Vn]:i.CLAMP_TO_EDGE,[fr]:i.MIRRORED_REPEAT},Le={[Dt]:i.NEAREST,[hc]:i.NEAREST_MIPMAP_NEAREST,[Os]:i.NEAREST_MIPMAP_LINEAR,[Lt]:i.LINEAR,[Fr]:i.LINEAR_MIPMAP_NEAREST,[En]:i.LINEAR_MIPMAP_LINEAR},ne={[pf]:i.NEVER,[yu]:i.ALWAYS,[mf]:i.LESS,[_u]:i.LEQUAL,[gf]:i.EQUAL,[vu]:i.GEQUAL,[bf]:i.GREATER,[xf]:i.NOTEQUAL};function Ne(P,w){if(w.type===On&&e.has("OES_texture_float_linear")===!1&&(w.magFilter===Lt||w.magFilter===Fr||w.magFilter===Os||w.magFilter===En||w.minFilter===Lt||w.minFilter===Fr||w.minFilter===Os||w.minFilter===En)&&Ce("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,te[w.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,te[w.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,te[w.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,Le[w.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,Le[w.minFilter]),w.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,ne[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Dt||w.minFilter!==Os&&w.minFilter!==En||w.type===On&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(P,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function Te(P,w){let z=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",C),A(w));let se=w.source,Q=x.get(se);Q===void 0&&(Q={},x.set(se,Q));let ue=X(w);if(ue!==P.__cacheKey){Q[ue]===void 0&&(Q[ue]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,z=!0),Q[ue].usedTimes++;let ge=Q[P.__cacheKey];ge!==void 0&&(Q[P.__cacheKey].usedTimes--,ge.usedTimes===0&&V(w)),P.__cacheKey=ue,P.__webglTexture=Q[ue].texture}return z}function Me(P,w,z){return Math.floor(Math.floor(P/z)/w)}function Ze(P,w,z,se){let ue=P.updateRanges;if(ue.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,z,se,w.data);else{ue.sort((D,$)=>D.start-$.start);let ge=0;for(let D=1;D<ue.length;D++){let $=ue[ge],J=ue[D],pe=$.start+$.count,oe=Me(J.start,w.width,4),he=Me($.start,w.width,4);J.start<=pe+1&&oe===he&&Me(J.start+J.count-1,w.width,4)===oe?$.count=Math.max($.count,J.start+J.count-$.start):(++ge,ue[ge]=J)}ue.length=ge+1;let Y=t.getParameter(i.UNPACK_ROW_LENGTH),Z=t.getParameter(i.UNPACK_SKIP_PIXELS),fe=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let D=0,$=ue.length;D<$;D++){let J=ue[D],pe=Math.floor(J.start/4),oe=Math.ceil(J.count/4),he=pe%w.width,Ie=Math.floor(pe/w.width),qe=oe,re=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,he),t.pixelStorei(i.UNPACK_SKIP_ROWS,Ie),t.texSubImage2D(i.TEXTURE_2D,0,he,Ie,qe,re,z,se,w.data)}P.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,Y),t.pixelStorei(i.UNPACK_SKIP_PIXELS,Z),t.pixelStorei(i.UNPACK_SKIP_ROWS,fe)}}function dt(P,w,z){let se=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(se=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(se=i.TEXTURE_3D);let Q=Te(P,w),ue=w.source;t.bindTexture(se,P.__webglTexture,i.TEXTURE0+z);let ge=n.get(ue);if(ue.version!==ge.__version||Q===!0){if(t.activeTexture(i.TEXTURE0+z),(typeof ImageBitmap!="undefined"&&w.image instanceof ImageBitmap)===!1){let re=je.getPrimaries(je.workingColorSpace),Fe=w.colorSpace===Wi?null:je.getPrimaries(w.colorSpace),We=w.colorSpace===Wi||re===Fe?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,We)}t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let Z=_(w.image,!1,s.maxTextureSize);Z=Pe(w,Z);let fe=r.convert(w.format,w.colorSpace),D=r.convert(w.type),$=p(w.internalFormat,fe,D,w.normalized,w.colorSpace,w.isVideoTexture);Ne(se,w);let J,pe=w.mipmaps,oe=w.isVideoTexture!==!0,he=ge.__version===void 0||Q===!0,Ie=ue.dataReady,qe=m(w,Z);if(w.isDepthTexture)$=l(w.format===Vi,w.type),he&&(oe?t.texStorage2D(i.TEXTURE_2D,1,$,Z.width,Z.height):t.texImage2D(i.TEXTURE_2D,0,$,Z.width,Z.height,0,fe,D,null));else if(w.isDataTexture)if(pe.length>0){oe&&he&&t.texStorage2D(i.TEXTURE_2D,qe,$,pe[0].width,pe[0].height);for(let re=0,Fe=pe.length;re<Fe;re++)J=pe[re],oe?Ie&&t.texSubImage2D(i.TEXTURE_2D,re,0,0,J.width,J.height,fe,D,J.data):t.texImage2D(i.TEXTURE_2D,re,$,J.width,J.height,0,fe,D,J.data);w.generateMipmaps=!1}else oe?(he&&t.texStorage2D(i.TEXTURE_2D,qe,$,Z.width,Z.height),Ie&&Ze(w,Z,fe,D)):t.texImage2D(i.TEXTURE_2D,0,$,Z.width,Z.height,0,fe,D,Z.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){oe&&he&&t.texStorage3D(i.TEXTURE_2D_ARRAY,qe,$,pe[0].width,pe[0].height,Z.depth);for(let re=0,Fe=pe.length;re<Fe;re++)if(J=pe[re],w.format!==wn)if(fe!==null)if(oe){if(Ie)if(w.layerUpdates.size>0){let We=Iu(J.width,J.height,w.format,w.type);for(let _e of w.layerUpdates){let pt=J.data.subarray(_e*We/J.data.BYTES_PER_ELEMENT,(_e+1)*We/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,re,0,0,_e,J.width,J.height,1,fe,pt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,re,0,0,0,J.width,J.height,Z.depth,fe,J.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,re,$,J.width,J.height,Z.depth,0,J.data,0,0);else Ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else oe?Ie&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,re,0,0,0,J.width,J.height,Z.depth,fe,D,J.data):t.texImage3D(i.TEXTURE_2D_ARRAY,re,$,J.width,J.height,Z.depth,0,fe,D,J.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{oe&&he&&t.texStorage2D(i.TEXTURE_2D,qe,$,pe[0].width,pe[0].height);for(let re=0,Fe=pe.length;re<Fe;re++)J=pe[re],w.format!==wn?fe!==null?oe?Ie&&t.compressedTexSubImage2D(i.TEXTURE_2D,re,0,0,J.width,J.height,fe,J.data):t.compressedTexImage2D(i.TEXTURE_2D,re,$,J.width,J.height,0,J.data):Ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):oe?Ie&&t.texSubImage2D(i.TEXTURE_2D,re,0,0,J.width,J.height,fe,D,J.data):t.texImage2D(i.TEXTURE_2D,re,$,J.width,J.height,0,fe,D,J.data)}else if(w.isDataArrayTexture)if(oe){if(he&&t.texStorage3D(i.TEXTURE_2D_ARRAY,qe,$,Z.width,Z.height,Z.depth),Ie)if(w.layerUpdates.size>0){let re=Iu(Z.width,Z.height,w.format,w.type);for(let Fe of w.layerUpdates){let We=Z.data.subarray(Fe*re/Z.data.BYTES_PER_ELEMENT,(Fe+1)*re/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Fe,Z.width,Z.height,1,fe,D,We)}w.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,fe,D,Z.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,$,Z.width,Z.height,Z.depth,0,fe,D,Z.data);else if(w.isData3DTexture)oe?(he&&t.texStorage3D(i.TEXTURE_3D,qe,$,Z.width,Z.height,Z.depth),Ie&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,fe,D,Z.data)):t.texImage3D(i.TEXTURE_3D,0,$,Z.width,Z.height,Z.depth,0,fe,D,Z.data);else if(w.isFramebufferTexture){if(he)if(oe)t.texStorage2D(i.TEXTURE_2D,qe,$,Z.width,Z.height);else{let re=Z.width,Fe=Z.height;for(let We=0;We<qe;We++)t.texImage2D(i.TEXTURE_2D,We,$,re,Fe,0,fe,D,null),re>>=1,Fe>>=1}}else if(w.isHTMLTexture){if("texElementImage2D"in i){let re=i.canvas;if(re.hasAttribute("layoutsubtree")||re.setAttribute("layoutsubtree","true"),Z.parentNode!==re){re.appendChild(Z),d.add(w),re.onpaint=Fe=>{let We=Fe.changedElements;for(let _e of d)We.includes(_e.image)&&(_e.needsUpdate=!0)},re.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,Z);else{let We=i.RGBA,_e=i.RGBA,pt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,We,_e,pt,Z)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(pe.length>0){if(oe&&he){let re=Be(pe[0]);t.texStorage2D(i.TEXTURE_2D,qe,$,re.width,re.height)}for(let re=0,Fe=pe.length;re<Fe;re++)J=pe[re],oe?Ie&&t.texSubImage2D(i.TEXTURE_2D,re,0,0,fe,D,J):t.texImage2D(i.TEXTURE_2D,re,$,fe,D,J);w.generateMipmaps=!1}else if(oe){if(he){let re=Be(Z);t.texStorage2D(i.TEXTURE_2D,qe,$,re.width,re.height)}Ie&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,fe,D,Z)}else t.texImage2D(i.TEXTURE_2D,0,$,fe,D,Z);y(w)&&w.mipmapsAutoUpdate===!0&&M(se),ge.__version=ue.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function It(P,w,z){if(w.image.length!==6)return;let se=Te(P,w),Q=w.source;t.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+z);let ue=n.get(Q);if(Q.version!==ue.__version||se===!0){t.activeTexture(i.TEXTURE0+z);let ge=je.getPrimaries(je.workingColorSpace),Y=w.colorSpace===Wi?null:je.getPrimaries(w.colorSpace),Z=w.colorSpace===Wi||ge===Y?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let fe=w.isCompressedTexture||w.image[0].isCompressedTexture,D=w.image[0]&&w.image[0].isDataTexture,$=[];for(let _e=0;_e<6;_e++)!fe&&!D?$[_e]=_(w.image[_e],!0,s.maxCubemapSize):$[_e]=D?w.image[_e].image:w.image[_e],$[_e]=Pe(w,$[_e]);let J=$[0],pe=r.convert(w.format,w.colorSpace),oe=r.convert(w.type),he=p(w.internalFormat,pe,oe,w.normalized,w.colorSpace),Ie=w.isVideoTexture!==!0,qe=ue.__version===void 0||se===!0,re=Q.dataReady,Fe=m(w,J);Ne(i.TEXTURE_CUBE_MAP,w);let We;if(w.isDepthTexture){if(he=l(w.format===Vi,w.type),qe)if(Ie)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,he,J.width,J.height);else for(let _e=0;_e<6;_e++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,he,J.width,J.height,0,pe,oe,null)}else if(fe){Ie&&qe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Fe,he,J.width,J.height);for(let _e=0;_e<6;_e++){We=$[_e].mipmaps;for(let pt=0;pt<We.length;pt++){let jt=We[pt];w.format!==wn?pe!==null?Ie?re&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,pt,0,0,jt.width,jt.height,pe,jt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,pt,he,jt.width,jt.height,0,jt.data):Ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ie?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,pt,0,0,jt.width,jt.height,pe,oe,jt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,pt,he,jt.width,jt.height,0,pe,oe,jt.data)}}}else{if(We=w.mipmaps,Ie&&qe){We.length>0&&Fe++;let _e=Be($[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Fe,he,_e.width,_e.height)}for(let _e=0;_e<6;_e++)if(D){Ie?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,$[_e].width,$[_e].height,pe,oe,$[_e].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,he,$[_e].width,$[_e].height,0,pe,oe,$[_e].data);for(let pt=0;pt<We.length;pt++){let ji=We[pt].image[_e].image;Ie?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,pt+1,0,0,ji.width,ji.height,pe,oe,ji.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,pt+1,he,ji.width,ji.height,0,pe,oe,ji.data)}}else{Ie?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,pe,oe,$[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,he,pe,oe,$[_e]);for(let pt=0;pt<We.length;pt++){let jt=We[pt];Ie?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,pt+1,0,0,pe,oe,jt.image[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,pt+1,he,pe,oe,jt.image[_e])}}}y(w)&&w.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),ue.__version=Q.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function rt(P,w,z,se,Q,ue){let ge=r.convert(z.format,z.colorSpace),Y=r.convert(z.type),Z=p(z.internalFormat,ge,Y,z.normalized,z.colorSpace),fe=n.get(w),D=n.get(z);if(D.__renderTarget=w,!fe.__hasExternalTextures){let $=Math.max(1,w.width>>ue),J=Math.max(1,w.height>>ue);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,ue,Z,$,J,w.depth,0,ge,Y,null):t.texImage2D(Q,ue,Z,$,J,0,ge,Y,null)}t.bindFramebuffer(i.FRAMEBUFFER,P),de(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,se,Q,D.__webglTexture,0,Ye(w)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,se,Q,D.__webglTexture,ue),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ue(P,w,z){if(i.bindRenderbuffer(i.RENDERBUFFER,P),w.depthBuffer){let se=w.depthTexture,Q=se&&se.isDepthTexture?se.type:null,ue=l(w.stencilBuffer,Q),ge=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;de(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ye(w),ue,w.width,w.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ye(w),ue,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,ue,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ge,i.RENDERBUFFER,P)}else{let se=w.textures;for(let Q=0;Q<se.length;Q++){let ue=se[Q],ge=r.convert(ue.format,ue.colorSpace),Y=r.convert(ue.type),Z=p(ue.internalFormat,ge,Y,ue.normalized,ue.colorSpace);de(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ye(w),Z,w.width,w.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ye(w),Z,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,Z,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function tt(P,w,z){let se=w.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q=n.get(w.depthTexture);Q.__renderTarget=w;let ue=se?w.depthTexture.image[0]:w.depthTexture.image;(!Q.__webglTexture||ue.width!==w.width||ue.height!==w.height)&&(ue.width=w.width,ue.height=w.height,w.depthTexture.needsUpdate=!0),se?ce(w.depthTexture,0):ee(w.depthTexture,0);let ge=Q.__webglTexture,Y=Ye(w),Z=se?i.TEXTURE_CUBE_MAP_POSITIVE_X+z:i.TEXTURE_2D,fe=w.depthTexture.format===Vi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===Ni)de(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,fe,Z,ge,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,fe,Z,ge,0);else if(w.depthTexture.format===Vi)de(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,fe,Z,ge,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,fe,Z,ge,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function bt(P){let w=n.get(P),z=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){let se=P.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),se){let Q=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,se.removeEventListener("dispose",Q)};se.addEventListener("dispose",Q),w.__depthDisposeCallback=Q}w.__boundDepthTexture=se}if(P.depthTexture&&!w.__autoAllocateDepthBuffer)if(z)for(let se=0;se<6;se++)tt(w.__webglFramebuffer[se],P,se);else P.texture.mipmaps.length>0?tt(w.__webglFramebuffer[0],P,0):tt(w.__webglFramebuffer,P,0);else if(z){w.__webglDepthbuffer=[];for(let se=0;se<6;se++)if(t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[se]),w.__webglDepthbuffer[se]===void 0)w.__webglDepthbuffer[se]=i.createRenderbuffer(),Ue(w.__webglDepthbuffer[se],P,!1);else{let Q=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ue=w.__webglDepthbuffer[se];i.bindRenderbuffer(i.RENDERBUFFER,ue),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,ue)}}else if(P.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),Ue(w.__webglDepthbuffer,P,!1);else{let Q=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ue=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ue),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,ue)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Xt(P,w,z){let se=n.get(P);w!==void 0&&rt(se.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&bt(P)}function rn(P){let w=P.texture,z=n.get(P),se=n.get(w);P.addEventListener("dispose",I),A(P);let Q=P.textures,ue=P.isWebGLCubeRenderTarget===!0,ge=Q.length>1;if(ge||(se.__webglTexture===void 0&&(se.__webglTexture=i.createTexture()),se.__version=w.version,a.memory.textures++),ue){z.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(w.mipmaps.length>0){z.__webglFramebuffer[Y]=[];for(let Z=0;Z<w.mipmaps.length;Z++)z.__webglFramebuffer[Y][Z]=i.createFramebuffer()}else z.__webglFramebuffer[Y]=i.createFramebuffer()}else{if(w.mipmaps.length>0){z.__webglFramebuffer=[];for(let Y=0;Y<w.mipmaps.length;Y++)z.__webglFramebuffer[Y]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(ge)for(let Y=0,Z=Q.length;Y<Z;Y++){let fe=n.get(Q[Y]);fe.__webglTexture===void 0&&(fe.__webglTexture=i.createTexture(),a.memory.textures++)}if(P.samples>0&&de(P)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let Y=0;Y<Q.length;Y++){let Z=Q[Y];z.__webglColorRenderbuffer[Y]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[Y]);let fe=r.convert(Z.format,Z.colorSpace),D=r.convert(Z.type),$=p(Z.internalFormat,fe,D,Z.normalized,Z.colorSpace,P.isXRRenderTarget===!0),J=Ye(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,J,$,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Y,i.RENDERBUFFER,z.__webglColorRenderbuffer[Y])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),Ue(z.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ue){t.bindTexture(i.TEXTURE_CUBE_MAP,se.__webglTexture),Ne(i.TEXTURE_CUBE_MAP,w);for(let Y=0;Y<6;Y++)if(w.mipmaps.length>0)for(let Z=0;Z<w.mipmaps.length;Z++)rt(z.__webglFramebuffer[Y][Z],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Z);else rt(z.__webglFramebuffer[Y],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);y(w)?M(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}else if(ge){for(let Y=0,Z=Q.length;Y<Z;Y++){let fe=Q[Y],D=n.get(fe),$=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&($=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture($,D.__webglTexture),Ne($,fe),rt(z.__webglFramebuffer,P,fe,i.COLOR_ATTACHMENT0+Y,$,0),y(fe)&&M($)}t.unbindTexture()}else{let Y=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Y=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Y,se.__webglTexture),Ne(Y,w),w.mipmaps.length>0)for(let Z=0;Z<w.mipmaps.length;Z++)rt(z.__webglFramebuffer[Z],P,w,i.COLOR_ATTACHMENT0,Y,Z);else rt(z.__webglFramebuffer,P,w,i.COLOR_ATTACHMENT0,Y,0);y(w)?M(Y):w.mipmaps.length>0&&i.texParameteri(Y,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}P.depthBuffer&&bt(P)}function U(P){let w=P.textures;for(let z=0,se=w.length;z<se;z++){let Q=w[z];if(y(Q)&&Q.mipmapsAutoUpdate===!0){let ue=E(P),ge=n.get(Q).__webglTexture;t.bindTexture(ue,ge),M(ue),t.unbindTexture()}}}let Zt=[];function ft(P){if(P.samples>0){if(de(P)===!1){let w=P.textures,z=P.width,se=P.height,Q=i.COLOR_BUFFER_BIT,ue=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=n.get(P),Y=w.length>1;if(Y)for(let fe=0;fe<w.length;fe++)t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+fe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+fe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ge.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ge.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ge.__webglFramebuffer);for(let fe=0;fe<w.length;fe++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),Y){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ge.__webglColorRenderbuffer[fe]);let D=n.get(w[fe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,D,0)}i.blitFramebuffer(0,0,z,se,0,0,z,se,Q,i.NEAREST),c===!0&&(Zt.length=0,Zt.push(i.COLOR_ATTACHMENT0+fe),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&Zt.push(ue),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Zt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Y)for(let fe=0;fe<w.length;fe++){t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+fe,i.RENDERBUFFER,ge.__webglColorRenderbuffer[fe]);let D=n.get(w[fe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+fe,i.TEXTURE_2D,D,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ge.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&c){let w=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Ye(P){return Math.min(s.maxSamples,P.samples)}function de(P){let w=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function vt(P){let w=a.render.frame;h.get(P)!==w&&(h.set(P,w),P.update())}function Pe(P,w){let z=P.colorSpace,se=P.format,Q=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||z!==gn&&z!==Wi&&(je.getTransfer(z)===ut?(se!==wn||Q!==An)&&Ce("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ze("WebGLTextures: Unsupported texture color space:",z)),w}function Be(P){return typeof HTMLImageElement!="undefined"&&P instanceof HTMLImageElement?(u.width=P.naturalWidth||P.width,u.height=P.naturalHeight||P.height):typeof VideoFrame!="undefined"&&P instanceof VideoFrame?(u.width=P.displayWidth,u.height=P.displayHeight):(u.width=P.width,u.height=P.height),u}this.allocateTextureUnit=xe,this.resetTextureUnits=O,this.getTextureUnits=B,this.setTextureUnits=le,this.setTexture2D=ee,this.setTexture2DArray=ae,this.setTexture3D=Se,this.setTextureCube=ce,this.rebindTextures=Xt,this.setupRenderTarget=rn,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=ft,this.setupDepthRenderbuffer=bt,this.setupFrameBufferTexture=rt,this.useMultisampledRTT=de,this.dispose=q}function X_(i,e){function t(n,s=Wi){let r,a=je.getTransfer(s);if(n===An)return i.UNSIGNED_BYTE;if(n===fc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===pc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===pu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===mu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===du)return i.BYTE;if(n===fu)return i.SHORT;if(n===Nr)return i.UNSIGNED_SHORT;if(n===dc)return i.INT;if(n===si)return i.UNSIGNED_INT;if(n===On)return i.FLOAT;if(n===ri)return i.HALF_FLOAT;if(n===gu)return i.ALPHA;if(n===bu)return i.RGB;if(n===wn)return i.RGBA;if(n===Ni)return i.DEPTH_COMPONENT;if(n===Vi)return i.DEPTH_STENCIL;if(n===mc)return i.RED;if(n===gc)return i.RED_INTEGER;if(n===rs)return i.RG;if(n===bc)return i.RG_INTEGER;if(n===xc)return i.RGBA_INTEGER;if(n===Oa||n===Ba||n===ka||n===za)if(a===ut)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Oa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ba)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===za)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Oa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ba)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===za)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===_c||n===vc||n===yc||n===Mc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===_c)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===vc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===yc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Mc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Sc||n===Tc||n===Ec||n===Ac||n===wc||n===Ga||n===Rc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Sc||n===Tc)return a===ut?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ec)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ac)return r.COMPRESSED_R11_EAC;if(n===wc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ga)return r.COMPRESSED_RG11_EAC;if(n===Rc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Cc||n===Pc||n===Ic||n===Dc||n===Lc||n===Fc||n===Nc||n===Uc||n===Oc||n===Bc||n===kc||n===zc||n===Gc||n===Hc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Cc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Pc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ic)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Dc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Lc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Fc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Nc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Uc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Oc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Bc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===kc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===zc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Gc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Hc)return a===ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Vc||n===Wc||n===qc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Vc)return a===ut?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Wc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===qc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Xc||n===jc||n===Ha||n===Kc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Xc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===jc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ha)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Kc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Bs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var j_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,K_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,qu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Sa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new di({vertexShader:j_,fragmentShader:K_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ke(new Sn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Xu=class extends ei{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,u=null,h=null,d=null,f=null,x=null,v=null,S=typeof XRWebGLBinding!="undefined",g=new qu,b={},_=t.getContextAttributes(),y=null,M=null,E=[],p=[],l=new ke,m=null,A=null,T=new Bt;T.viewport=new mt;let C=new Bt;C.viewport=new mt;let I=[T,C],k=new ic,L=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let ee=E[X];return ee===void 0&&(ee=new _r,E[X]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(X){let ee=E[X];return ee===void 0&&(ee=new _r,E[X]=ee),ee.getGripSpace()},this.getHand=function(X){let ee=E[X];return ee===void 0&&(ee=new _r,E[X]=ee),ee.getHandSpace()};function j(X){let ee=p.indexOf(X.inputSource);if(ee===-1)return;let ae=E[ee];ae!==void 0&&(ae.update(X.inputSource,X.frame,u||a),ae.dispatchEvent({type:X.type,data:X.inputSource}))}function V(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",ie);for(let X=0;X<E.length;X++){let ee=p[X];ee!==null&&(p[X]=null,E[X].disconnect(ee))}L=null,q=null,g.reset();for(let X in b)delete b[X];if(e.setRenderTarget(y),x=null,f=null,d=null,s=null,M=null,xe.stop(),n.isPresenting=!1,e.setPixelRatio(m),e.setSize(l.width,l.height,!1),A!==null){let X=A.camera;X.fov=A.fov,X.zoom=A.zoom,X.updateProjectionMatrix(),A=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&Ce("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,n.isPresenting===!0&&Ce("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return u||a},this.setReferenceSpace=function(X){u=X},this.getBaseLayer=function(){return f!==null?f:x},this.getBinding=function(){return d===null&&S&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return v},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",V),s.addEventListener("inputsourceschange",ie),_.xrCompatible!==!0&&await t.makeXRCompatible(),m=e.getPixelRatio(),e.getSize(l),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let ae=null,Se=null,ce=null;_.depth&&(ce=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ae=_.stencil?Vi:Ni,Se=_.stencil?Bs:si);let te={colorFormat:t.RGBA8,depthFormat:ce,scaleFactor:r};d=this.getBinding(),f=d.createProjectionLayer(te),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),M=new Nn(f.textureWidth,f.textureHeight,{format:wn,type:An,depthTexture:new Oi(f.textureWidth,f.textureHeight,Se,void 0,void 0,void 0,void 0,void 0,void 0,ae),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let ae={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};x=new XRWebGLLayer(s,t,ae),s.updateRenderState({baseLayer:x}),e.setPixelRatio(1),e.setSize(x.framebufferWidth,x.framebufferHeight,!1),M=new Nn(x.framebufferWidth,x.framebufferHeight,{format:wn,type:An,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:x.ignoreDepthValues===!1,resolveStencilBuffer:x.ignoreDepthValues===!1,storeMultisampledDepthBuffer:x.ignoreDepthValues===!1,storeMultisampledStencilBuffer:x.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),u=null,a=await s.requestReferenceSpace(o),xe.setContext(s),xe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ie(X){for(let ee=0;ee<X.removed.length;ee++){let ae=X.removed[ee],Se=p.indexOf(ae);Se>=0&&(p[Se]=null,E[Se].disconnect(ae))}for(let ee=0;ee<X.added.length;ee++){let ae=X.added[ee],Se=p.indexOf(ae);if(Se===-1){for(let te=0;te<E.length;te++)if(te>=p.length){p.push(ae),Se=te;break}else if(p[te]===null){p[te]=ae,Se=te;break}if(Se===-1)break}let ce=E[Se];ce&&ce.connect(ae)}}function K(X,ee){ee===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(ee.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let ee=X.near,ae=X.far;g.texture!==null&&(g.depthNear>0&&(ee=g.depthNear),g.depthFar>0&&(ae=g.depthFar)),k.near=C.near=T.near=ee,k.far=C.far=T.far=ae,(L!==k.near||q!==k.far)&&(s.updateRenderState({depthNear:k.near,depthFar:k.far}),L=k.near,q=k.far),k.layers.mask=X.layers.mask|6,T.layers.mask=k.layers.mask&-5,C.layers.mask=k.layers.mask&-3;let Se=X.parent,ce=k.cameras;K(k,Se);for(let te=0;te<ce.length;te++)K(ce[te],Se);k.projectionMatrix.copy(T.projectionMatrix),k.projectionMatrixInverse.copy(T.projectionMatrixInverse),A===null&&X.isPerspectiveCamera&&(A={camera:X,fov:X.fov,zoom:X.zoom}),O(X,k,Se)};function O(X,ee,ae){ae===null?X.matrix.copy(ee.matrixWorld):(X.matrix.copy(ae.matrixWorld),X.matrix.invert(),X.matrix.multiply(ee.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(ee.projectionMatrix),X.projectionMatrixInverse.copy(ee.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Ms*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(!(f===null&&x===null))return c},this.setFoveation=function(X){c=X,f!==null&&(f.fixedFoveation=X),x!==null&&x.fixedFoveation!==void 0&&(x.fixedFoveation=X)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(k)},this.getCameraTexture=function(X){return b[X]};let B=null;function le(X,ee){if(h=ee.getViewerPose(u||a),v=ee,h!==null){let ae=h.views;x!==null&&(e.setRenderTargetFramebuffer(M,x.framebuffer),e.setRenderTarget(M));let Se=!1;ae.length!==k.cameras.length&&(k.cameras.length=0,Se=!0);for(let ne=0;ne<ae.length;ne++){let Ne=ae[ne],Te=null;if(x!==null)Te=x.getViewport(Ne);else{let Ze=d.getViewSubImage(f,Ne);Te=Ze.viewport,ne===0&&(e.setRenderTargetTextures(M,Ze.colorTexture,Ze.depthStencilTexture),e.setRenderTarget(M))}let Me=I[ne];Me===void 0&&(Me=new Bt,Me.layers.enable(ne),Me.viewport=new mt,I[ne]=Me),Me.matrix.fromArray(Ne.transform.matrix),Me.matrix.decompose(Me.position,Me.quaternion,Me.scale),Me.projectionMatrix.fromArray(Ne.projectionMatrix),Me.projectionMatrixInverse.copy(Me.projectionMatrix).invert(),Me.viewport.set(Te.x,Te.y,Te.width,Te.height),ne===0&&(k.matrix.copy(Me.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),Se===!0&&k.cameras.push(Me)}let ce=s.enabledFeatures;if(ce&&ce.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&S){d=n.getBinding();let ne=d.getDepthInformation(ae[0]);ne&&ne.isValid&&ne.texture&&g.init(ne,s.renderState)}if(ce&&ce.includes("camera-access")&&S){e.state.unbindTexture(),d=n.getBinding();for(let ne=0;ne<ae.length;ne++){let Ne=ae[ne].camera;if(Ne){let Te=b[Ne];Te||(Te=new Sa,b[Ne]=Te);let Me=d.getCameraImage(Ne);Te.sourceTexture=Me}}}}for(let ae=0;ae<E.length;ae++){let Se=p[ae],ce=E[ae];Se!==null&&ce!==void 0&&ce.update(Se,ee,u||a)}B&&B(X,ee),ee.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ee}),v=null}let xe=new Kf;xe.setAnimationLoop(le),this.setAnimationLoop=function(X){B=X},this.dispose=function(){}}},J_=new Oe,sp=new Ge;sp.set(-1,0,0,0,1,0,0,0,1);function Y_(i,e){function t(g,b){g.matrixAutoUpdate===!0&&g.updateMatrix(),b.value.copy(g.matrix)}function n(g,b){b.color.getRGB(g.fogColor.value,Ru(i)),b.isFog?(g.fogNear.value=b.near,g.fogFar.value=b.far):b.isFogExp2&&(g.fogDensity.value=b.density)}function s(g,b,_,y,M){b.isNodeMaterial?b.uniformsNeedUpdate=!1:b.isMeshBasicMaterial?r(g,b):b.isMeshLambertMaterial?(r(g,b),b.envMap&&(g.envMapIntensity.value=b.envMapIntensity)):b.isMeshToonMaterial?(r(g,b),d(g,b)):b.isMeshPhongMaterial?(r(g,b),h(g,b),b.envMap&&(g.envMapIntensity.value=b.envMapIntensity)):b.isMeshStandardMaterial?(r(g,b),f(g,b),b.isMeshPhysicalMaterial&&x(g,b,M)):b.isMeshMatcapMaterial?(r(g,b),v(g,b)):b.isMeshDepthMaterial?r(g,b):b.isMeshDistanceMaterial?(r(g,b),S(g,b)):b.isMeshNormalMaterial?r(g,b):b.isLineBasicMaterial?(a(g,b),b.isLineDashedMaterial&&o(g,b)):b.isPointsMaterial?c(g,b,_,y):b.isSpriteMaterial?u(g,b):b.isShadowMaterial?(g.color.value.copy(b.color),g.opacity.value=b.opacity):b.isShaderMaterial&&(b.uniformsNeedUpdate=!1)}function r(g,b){g.opacity.value=b.opacity,b.color&&g.diffuse.value.copy(b.color),b.emissive&&g.emissive.value.copy(b.emissive).multiplyScalar(b.emissiveIntensity),b.map&&(g.map.value=b.map,t(b.map,g.mapTransform)),b.alphaMap&&(g.alphaMap.value=b.alphaMap,t(b.alphaMap,g.alphaMapTransform)),b.bumpMap&&(g.bumpMap.value=b.bumpMap,t(b.bumpMap,g.bumpMapTransform),g.bumpScale.value=b.bumpScale,b.side===tn&&(g.bumpScale.value*=-1)),b.normalMap&&(g.normalMap.value=b.normalMap,t(b.normalMap,g.normalMapTransform),g.normalScale.value.copy(b.normalScale),b.side===tn&&g.normalScale.value.negate()),b.displacementMap&&(g.displacementMap.value=b.displacementMap,t(b.displacementMap,g.displacementMapTransform),g.displacementScale.value=b.displacementScale,g.displacementBias.value=b.displacementBias),b.emissiveMap&&(g.emissiveMap.value=b.emissiveMap,t(b.emissiveMap,g.emissiveMapTransform)),b.specularMap&&(g.specularMap.value=b.specularMap,t(b.specularMap,g.specularMapTransform)),b.alphaTest>0&&(g.alphaTest.value=b.alphaTest);let _=e.get(b),y=_.envMap,M=_.envMapRotation;y&&(g.envMap.value=y,g.envMapRotation.value.setFromMatrix4(J_.makeRotationFromEuler(M)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(sp),g.reflectivity.value=b.reflectivity,g.ior.value=b.ior,g.refractionRatio.value=b.refractionRatio),b.lightMap&&(g.lightMap.value=b.lightMap,g.lightMapIntensity.value=b.lightMapIntensity,t(b.lightMap,g.lightMapTransform)),b.aoMap&&(g.aoMap.value=b.aoMap,g.aoMapIntensity.value=b.aoMapIntensity,t(b.aoMap,g.aoMapTransform))}function a(g,b){g.diffuse.value.copy(b.color),g.opacity.value=b.opacity,b.map&&(g.map.value=b.map,t(b.map,g.mapTransform))}function o(g,b){g.dashSize.value=b.dashSize,g.totalSize.value=b.dashSize+b.gapSize,g.scale.value=b.scale}function c(g,b,_,y){g.diffuse.value.copy(b.color),g.opacity.value=b.opacity,g.size.value=b.size*_,g.scale.value=y*.5,b.map&&(g.map.value=b.map,t(b.map,g.uvTransform)),b.alphaMap&&(g.alphaMap.value=b.alphaMap,t(b.alphaMap,g.alphaMapTransform)),b.alphaTest>0&&(g.alphaTest.value=b.alphaTest)}function u(g,b){g.diffuse.value.copy(b.color),g.opacity.value=b.opacity,g.rotation.value=b.rotation,b.map&&(g.map.value=b.map,t(b.map,g.mapTransform)),b.alphaMap&&(g.alphaMap.value=b.alphaMap,t(b.alphaMap,g.alphaMapTransform)),b.alphaTest>0&&(g.alphaTest.value=b.alphaTest)}function h(g,b){g.specular.value.copy(b.specular),g.shininess.value=Math.max(b.shininess,1e-4)}function d(g,b){b.gradientMap&&(g.gradientMap.value=b.gradientMap)}function f(g,b){g.metalness.value=b.metalness,b.metalnessMap&&(g.metalnessMap.value=b.metalnessMap,t(b.metalnessMap,g.metalnessMapTransform)),g.roughness.value=b.roughness,b.roughnessMap&&(g.roughnessMap.value=b.roughnessMap,t(b.roughnessMap,g.roughnessMapTransform)),b.envMap&&(g.envMapIntensity.value=b.envMapIntensity)}function x(g,b,_){g.ior.value=b.ior,b.diffuseRoughness>0&&(g.diffuseRoughness.value=b.diffuseRoughness,b.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=b.diffuseRoughnessMap,t(b.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),b.sheen>0&&(g.sheenColor.value.copy(b.sheenColor).multiplyScalar(b.sheen),g.sheenRoughness.value=b.sheenRoughness,b.sheenColorMap&&(g.sheenColorMap.value=b.sheenColorMap,t(b.sheenColorMap,g.sheenColorMapTransform)),b.sheenRoughnessMap&&(g.sheenRoughnessMap.value=b.sheenRoughnessMap,t(b.sheenRoughnessMap,g.sheenRoughnessMapTransform))),b.clearcoat>0&&(g.clearcoat.value=b.clearcoat,g.clearcoatRoughness.value=b.clearcoatRoughness,b.clearcoatMap&&(g.clearcoatMap.value=b.clearcoatMap,t(b.clearcoatMap,g.clearcoatMapTransform)),b.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=b.clearcoatRoughnessMap,t(b.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),b.clearcoatNormalMap&&(g.clearcoatNormalMap.value=b.clearcoatNormalMap,t(b.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(b.clearcoatNormalScale),b.side===tn&&g.clearcoatNormalScale.value.negate())),b.dispersion>0&&(g.dispersion.value=b.dispersion),b.retroreflectivity>0&&(g.retroreflectivity.value=b.retroreflectivity),b.iridescence>0&&(g.iridescence.value=b.iridescence,g.iridescenceIOR.value=b.iridescenceIOR,g.iridescenceThicknessMinimum.value=b.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=b.iridescenceThicknessMaximum,b.iridescenceMap&&(g.iridescenceMap.value=b.iridescenceMap,t(b.iridescenceMap,g.iridescenceMapTransform)),b.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=b.iridescenceThicknessMap,t(b.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),b.transmission>0&&(g.transmission.value=b.transmission,g.transmissionSamplerMap.value=_.texture,g.transmissionSamplerSize.value.set(_.width,_.height),b.transmissionMap&&(g.transmissionMap.value=b.transmissionMap,t(b.transmissionMap,g.transmissionMapTransform)),g.thickness.value=b.thickness,b.thicknessMap&&(g.thicknessMap.value=b.thicknessMap,t(b.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=b.attenuationDistance,g.attenuationColor.value.copy(b.attenuationColor)),b.anisotropy>0&&(g.anisotropyVector.value.set(b.anisotropy*Math.cos(b.anisotropyRotation),b.anisotropy*Math.sin(b.anisotropyRotation)),b.anisotropyMap&&(g.anisotropyMap.value=b.anisotropyMap,t(b.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=b.specularIntensity,g.specularColor.value.copy(b.specularColor),b.specularColorMap&&(g.specularColorMap.value=b.specularColorMap,t(b.specularColorMap,g.specularColorMapTransform)),b.specularIntensityMap&&(g.specularIntensityMap.value=b.specularIntensityMap,t(b.specularIntensityMap,g.specularIntensityMapTransform))}function v(g,b){b.matcap&&(g.matcap.value=b.matcap)}function S(g,b){let _=e.get(b).light;g.referencePosition.value.setFromMatrixPosition(_.matrixWorld),g.nearDistance.value=_.shadow.camera.near,g.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Z_(i,e,t,n){let s={},r={};function a(_,y){let M=y.program;n.uniformBlockBinding(_,M,s[_.id])}function o(_,y){let M=s[_.id];M===void 0&&(v(_),M=c(_),s[_.id]=M,_.addEventListener("dispose",g));let E=y.program;n.updateUBOMapping(_,E);let p=e.render.frame;r[_.id]!==p&&(u(_),r[_.id]=p)}function c(_){let y=i.createBuffer(),M=_.__size,E=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,M,E),i.bindBuffer(i.UNIFORM_BUFFER,null),y}function u(_){let y=s[_.id],M=_.uniforms,E=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let p=0,l=M.length;p<l;p++){let m=M[p];if(Array.isArray(m))for(let A=0,T=m.length;A<T;A++)h(m[A],p,A,E);else h(m,p,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(_,y,M,E){if(f(_,y,M,E)===!0){let p=_.__offset,l=_.value;if(Array.isArray(l)){let m=0;for(let A=0;A<l.length;A++){let T=l[A],C=S(T,!0);d(T,_.__data,m),m+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else d(l,_.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,p,_.__data)}}function d(_,y,M){typeof _=="number"||typeof _=="boolean"?y[M]=_:_.isMatrix3?(y[M]=_.elements[0],y[M+1]=_.elements[1],y[M+2]=_.elements[2],y[M+3]=0,y[M+4]=_.elements[3],y[M+5]=_.elements[4],y[M+6]=_.elements[5],y[M+7]=0,y[M+8]=_.elements[6],y[M+9]=_.elements[7],y[M+10]=_.elements[8],y[M+11]=0):ArrayBuffer.isView(_)?y.set(_.subarray(0,y.length-M),M):_.toArray(y,M)}function f(_,y,M,E){let p=_.value,l=y+"_"+M;if(Array.isArray(p)){E[l]===void 0&&(E[l]=[]);let m=E[l],A=!1;for(let T=0;T<p.length;T++)x(p[T],m,T)===!0&&(A=!0);return A}return x(p,E,l)}function x(_,y,M){if(y[M]===void 0)return typeof _=="number"||typeof _=="boolean"?y[M]=_:ArrayBuffer.isView(_)?y[M]=_.slice():y[M]=_.clone(),!0;{let E=y[M];if(typeof _=="number"||typeof _=="boolean"){if(E!==_)return y[M]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(E.equals(_)===!1)return E.copy(_),!0}}return!1}function v(_){let y=_.uniforms,M=0,E=16;for(let l=0,m=y.length;l<m;l++){let A=Array.isArray(y[l])?y[l]:[y[l]];for(let T=0,C=A.length;T<C;T++){let I=A[T],k=Array.isArray(I.value)?I.value:[I.value],L=Array.isArray(y[l])||Array.isArray(I.value),q=M;for(let V=0,ie=k.length;V<ie;V++){let K=k[V],O=S(K,L),B=M%E,le=B%O.boundary,xe=B+le;M+=le,xe!==0&&E-xe<O.storage&&(M+=E-xe),V===0&&(q=M),M+=O.storage}let j=I.type==="int"?Int32Array:I.type==="uint"?Uint32Array:Float32Array;I.__data=new j((M-q)/Float32Array.BYTES_PER_ELEMENT),I.__offset=q}}let p=M%E;return p>0&&(M+=E-p),_.__size=M,_.__cache={},this}function S(_,y){let M={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(M.boundary=4,M.storage=4):_.isVector2?(M.boundary=8,M.storage=8):_.isVector3||_.isColor?(M.boundary=16,M.storage=12):_.isVector4?(M.boundary=16,M.storage=16):_.isMatrix3?(M.boundary=16,M.storage=48):_.isMatrix4?(M.boundary=16,M.storage=64):_.isTexture?Ce("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(M.boundary=16,M.storage=_.byteLength):Ce("WebGLRenderer: Unsupported uniform value type.",_),y===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function g(_){let y=_.target;y.removeEventListener("dispose",g),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function b(){for(let _ in s)i.deleteBuffer(s[_]);s={},r={}}return{bind:a,update:o,dispose:b}}var $_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),xi=null;function Q_(){return xi===null&&(xi=new is($_,16,16,rs,ri),xi.name="DFG_LUT",xi.minFilter=Lt,xi.magFilter=Lt,xi.wrapS=Vn,xi.wrapT=Vn,xi.generateMipmaps=!1,xi.needsUpdate=!0),xi}var el=class{constructor(e={}){let{canvas:t=_f(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:u=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:x=An}=e;this.isWebGLRenderer=!0;let v;if(n!==null){if(typeof WebGLRenderingContext!="undefined"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=n.getContextAttributes().alpha}else v=a;let S=x,g=new Set([xc,bc,gc]),b=new Set([An,si,Nr,Bs,fc,pc]),_=new Uint32Array(4),y=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},E=null,p=null,l=[],m=[],A=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=gi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,C=!1,I=null,k=null,L=null,q=null;this._outputColorSpace=wt;let j=0,V=0,ie=null,K=-1,O=null,B=new mt,le=new mt,xe=null,X=new De(0),ee=0,ae=t.width,Se=t.height,ce=1,te=null,Le=null,ne=new mt(0,0,ae,Se),Ne=new mt(0,0,ae,Se),Te=!1,Me=new ss,Ze=new Wo,dt=!1,It=!1,rt=new Oe,Ue=new F,tt=new mt,bt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Xt=!1;function rn(){return ie===null?ce:1}let U=n;function Zt(R,N){return t.getContext(R,N)}let ft,Ye,de,vt,Pe,Be,P,w,z,se,Q,ue,ge,Y,Z,fe,D,$,J,pe,oe,he,Ie;try{let R={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:u,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Fe,!1),t.addEventListener("webglcontextrestored",We,!1),t.addEventListener("webglcontextcreationerror",_e,!1),U===null){let N="webgl2";if(U=Zt(N,R),U===null)throw Zt(N)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}qe()}catch(R){throw t.removeEventListener("webglcontextlost",Fe,!1),t.removeEventListener("webglcontextrestored",We,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),ze("WebGLRenderer: "+R.message),R}function qe(){ft=new ux(U),ft.init(),oe=new X_(U,ft),Ye=new Qb(U,ft,e,oe),de=new W_(U,ft),Ye.reversedDepthBuffer&&f&&de.buffers.depth.setReversed(!0),k=U.createFramebuffer(),L=U.createFramebuffer(),q=U.createFramebuffer(),vt=new fx(U),Pe=new P_,Be=new q_(U,ft,de,Pe,Ye,oe,vt),P=new lx(T),w=new m0(U),he=new Zb(U,w),z=new hx(U,w,vt,he),se=new mx(U,z,w,he,vt),$=new px(U,Ye,Be),Z=new ex(Pe),Q=new C_(T,P,ft,Ye,he,Z),ue=new Y_(T,Pe),ge=new D_,Y=new B_(ft),D=new Yb(T,P,de,se,v,c),fe=new V_(T,se,Ye),Ie=new Z_(U,vt,Ye,de),J=new $b(U,ft,vt),pe=new dx(U,ft,vt),vt.programs=Q.programs,T.capabilities=Ye,T.extensions=ft,T.properties=Pe,T.renderLists=ge,T.shadowMap=fe,T.state=de,T.info=vt}S!==An&&(A=new bx(S,t.width,t.height,o,s,r));let re=new Xu(T,U);this.xr=re,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let R=ft.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=ft.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return ce},this.setPixelRatio=function(R){R!==void 0&&(ce=R,this.setSize(ae,Se,!1))},this.getSize=function(R){return R.set(ae,Se)},this.setSize=function(R,N,W=!0){if(re.isPresenting){Ce("WebGLRenderer: Can't change size while VR device is presenting.");return}ae=R,Se=N,t.width=Math.floor(R*ce),t.height=Math.floor(N*ce),W===!0&&(t.style.width=R+"px",t.style.height=N+"px"),A!==null&&A.setSize(t.width,t.height),this.setViewport(0,0,R,N)},this.getDrawingBufferSize=function(R){return R.set(ae*ce,Se*ce).floor()},this.setDrawingBufferSize=function(R,N,W){ae=R,Se=N,ce=W,t.width=Math.floor(R*W),t.height=Math.floor(N*W),this.setViewport(0,0,R,N)},this.setEffects=function(R){if(S===An){ze("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let N=0;N<R.length;N++)if(R[N].isOutputPass===!0){Ce("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(B)},this.getViewport=function(R){return R.copy(ne)},this.setViewport=function(R,N,W,G){R.isVector4?ne.set(R.x,R.y,R.z,R.w):ne.set(R,N,W,G),de.viewport(B.copy(ne).multiplyScalar(rn()).round())},this.getScissor=function(R){return R.copy(Ne)},this.setScissor=function(R,N,W,G){R.isVector4?Ne.set(R.x,R.y,R.z,R.w):Ne.set(R,N,W,G),de.scissor(le.copy(Ne).multiplyScalar(rn()).round())},this.getScissorTest=function(){return Te},this.setScissorTest=function(R){de.setScissorTest(Te=R)},this.setOpaqueSort=function(R){te=R},this.setTransparentSort=function(R){Le=R},this.getClearColor=function(R){return R.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(R=!0,N=!0,W=!0){let G=0;if(R){let H=!1;if(ie!==null){let be=ie.texture.format;H=g.has(be)}if(H){let be=ie.texture.type,Ee=b.has(be),me=D.getClearColor(),ye=D.getClearAlpha(),Re=me.r,He=me.g,Qe=me.b;Ee?(_[0]=Re,_[1]=He,_[2]=Qe,_[3]=ye,U.clearBufferuiv(U.COLOR,0,_)):(y[0]=Re,y[1]=He,y[2]=Qe,y[3]=ye,U.clearBufferiv(U.COLOR,0,y))}else G|=U.COLOR_BUFFER_BIT}N&&(G|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(G|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&U.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),I=R},this.dispose=function(){t.removeEventListener("webglcontextlost",Fe,!1),t.removeEventListener("webglcontextrestored",We,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),D.dispose(),ge.dispose(),Y.dispose(),Be.dispose(),Pe.dispose(),P.dispose(),se.dispose(),z.dispose(),he.dispose(),Ie.dispose(),Q.dispose(),re.dispose(),re.removeEventListener("sessionstart",Gh),re.removeEventListener("sessionend",Hh),us.stop()};function Fe(R){R.preventDefault(),da("WebGLRenderer: Context Lost."),C=!0}function We(){da("WebGLRenderer: Context Restored."),C=!1;let R=vt.autoReset,N=fe.enabled,W=fe.autoUpdate,G=fe.needsUpdate,H=fe.type;qe(),vt.autoReset=R,fe.enabled=N,fe.autoUpdate=W,fe.needsUpdate=G,fe.type=H}function _e(R){ze("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function pt(R){let N=R.target;N.removeEventListener("dispose",pt),jt(N)}function jt(R){ji(R),Pe.remove(R)}function ji(R){let N=Pe.get(R).programs;N!==void 0&&(N.forEach(function(W){Q.releaseProgram(W)}),R.isShaderMaterial&&Q.releaseShaderCache(R))}this.renderBufferDirect=function(R,N,W,G,H,be){N===null&&(N=bt);let Ee=H.isMesh&&H.matrixWorld.determinantAffine()<0,me=cm(R,N,W,G,H);de.setMaterial(G,Ee);let ye=W.index,Re=1;if(G.wireframe===!0){if(ye=z.getWireframeAttribute(W),ye===void 0)return;Re=2}let He=W.drawRange,Qe=W.attributes.position,Ae=He.start*Re,et=(He.start+He.count)*Re;be!==null&&(Ae=Math.max(Ae,be.start*Re),et=Math.min(et,(be.start+be.count)*Re)),ye!==null?(Ae=Math.max(Ae,0),et=Math.min(et,ye.count)):Qe!=null&&(Ae=Math.max(Ae,0),et=Math.min(et,Qe.count));let Ut=et-Ae;if(Ut<0||Ut===1/0)return;he.setup(H,G,me,W,ye);let yt,xt=J;if(ye!==null&&(yt=w.get(ye),xt=pe,xt.setIndex(yt)),H.isMesh)G.wireframe===!0?(de.setLineWidth(G.wireframeLinewidth*rn()),xt.setMode(U.LINES)):xt.setMode(U.TRIANGLES);else if(H.isLine){let an=G.linewidth;an===void 0&&(an=1),de.setLineWidth(an*rn()),H.isLineSegments?xt.setMode(U.LINES):H.isLineLoop?xt.setMode(U.LINE_LOOP):xt.setMode(U.LINE_STRIP)}else H.isPoints?xt.setMode(U.POINTS):H.isSprite&&xt.setMode(U.TRIANGLES);if(H.isBatchedMesh)if(ft.get("WEBGL_multi_draw"))xt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let an=H._multiDrawStarts,we=H._multiDrawCounts,pn=H._multiDrawCount,ot=ye?w.get(ye).bytesPerElement:1,hs=Pe.get(G).currentProgram.getUniforms();for(let on=0;on<pn;on++)hs.setValue(U,"_gl_DrawID",on),xt.render(an[on]/ot,we[on])}else if(H.isInstancedMesh)xt.renderInstances(Ae,Ut,H.count);else if(W.isInstancedBufferGeometry){let an=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,we=Math.min(W.instanceCount,an);xt.renderInstances(Ae,Ut,we)}else xt.render(Ae,Ut)};function zh(R,N,W,G){I!==null&&R.isNodeMaterial&&I.setObject(G,R),dt===!0&&Z.setState(R,W,!1),R.transparent===!0&&R.side===xn&&R.forceSinglePass===!1?(R.side=tn,R.needsUpdate=!0,$r(R,N,G),R.side=mi,R.needsUpdate=!0,$r(R,N,G),R.side=xn):$r(R,N,G)}this.compile=function(R,N,W=null){W===null&&(W=R),I!==null&&I.renderStart(R,N,W),p=Y.get(W),p.init(N),m.push(p),W.traverseVisible(function(H){H.isLight&&H.layers.test(N.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),R!==W&&R.traverseVisible(function(H){H.isLight&&H.layers.test(N.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),p.setupLights(),I!==null&&I.updateLights(p.state.lightsArray),It=this.localClippingEnabled,dt=Z.init(this.clippingPlanes,It),dt===!0&&Z.setGlobalState(this.clippingPlanes,N),I!==null&&fe.render(p.state.shadowsArray,W,N);let G=new Set;return R.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let be=H.material;if(be)if(Array.isArray(be))for(let Ee=0;Ee<be.length;Ee++){let me=be[Ee];zh(me,W,N,H),G.add(me)}else zh(be,W,N,H),G.add(be)}),p=m.pop(),I!==null&&I.renderEnd(),G},this.compileAsync=function(R,N,W=null){let G=this.compile(R,N,W);return new Promise(H=>{function be(){if(G.forEach(function(Ee){let ye=Pe.get(Ee).currentProgram;(ye===void 0||ye.isReady())&&G.delete(Ee)}),G.size===0){H(R);return}setTimeout(be,10)}ft.get("KHR_parallel_shader_compile")!==null?be():setTimeout(be,10)})};let bl=null;function am(R){bl&&bl(R)}function Gh(){us.stop()}function Hh(){us.start()}let us=new Kf;us.setAnimationLoop(am),typeof self!="undefined"&&us.setContext(self),this.setAnimationLoop=function(R){bl=R,re.setAnimationLoop(R),R===null?us.stop():us.start()},re.addEventListener("sessionstart",Gh),re.addEventListener("sessionend",Hh),this.render=function(R,N){if(N!==void 0&&N.isCamera!==!0){ze("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;I!==null&&I.renderStart(R,N);let W=re.enabled===!0&&re.isPresenting===!0,G=A!==null&&(ie===null||W)&&A.begin(T,ie);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),re.enabled===!0&&re.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(re.cameraAutoUpdate===!0&&re.updateCamera(N),N=re.getCamera()),R.isScene===!0&&R.onBeforeRender(T,R,N,ie),p=Y.get(R,m.length),p.init(N),p.state.textureUnits=Be.getTextureUnits(),m.push(p),rt.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),N.isArrayCamera?Ze.setFromArrayCamera(N):Me.setFromProjectionMatrix(rt,Wn,N.reversedDepth),It=this.localClippingEnabled,dt=Z.init(this.clippingPlanes,It),E=ge.get(R,l.length),E.init(),l.push(E),this.info.render.frame++,re.enabled===!0&&re.isPresenting===!0){let Ee=T.xr.getDepthSensingMesh();Ee!==null&&xl(Ee,N,-1/0,T.sortObjects)}xl(R,N,0,T.sortObjects),E.finish(),I!==null&&I.updateLights(p.state.lightsArray),T.sortObjects===!0&&E.sort(te,Le),Xt=re.enabled===!1||re.isPresenting===!1||re.hasDepthSensing()===!1,Xt&&D.addToRenderList(E,R),this.info.autoReset===!0&&this.info.reset(),dt===!0&&Z.beginShadows();let H=p.state.shadowsArray;if(fe.render(H,R,N),dt===!0&&Z.endShadows(),(G&&A.hasRenderPass())===!1){let Ee=E.opaque,me=E.transmissive;if(p.setupLights(),N.isArrayCamera){let ye=N.cameras;if(me.length>0)for(let Re=0,He=ye.length;Re<He;Re++){let Qe=ye[Re];Wh(Ee,me,R,Qe)}Xt&&D.render(R);for(let Re=0,He=ye.length;Re<He;Re++){let Qe=ye[Re];Vh(E,R,Qe,Qe.viewport)}}else me.length>0&&Wh(Ee,me,R,N),Xt&&D.render(R),Vh(E,R,N)}ie!==null&&V===0&&(Be.updateMultisampleRenderTarget(ie),Be.updateRenderTargetMipmap(ie)),G&&A.end(T),R.isScene===!0&&R.onAfterRender(T,R,N),he.resetDefaultState(),K=-1,O=null,m.pop(),m.length>0?(p=m[m.length-1],Be.setTextureUnits(p.state.textureUnits),dt===!0&&Z.setGlobalState(T.clippingPlanes,p.state.camera)):p=null,l.pop(),l.length>0?E=l[l.length-1]:E=null,I!==null&&I.renderEnd()};function xl(R,N,W,G){if(R.visible===!1)return;if(R.layers.test(N.layers)){if(R.isGroup)W=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(N);else if(R.isLight)p.pushLight(R),R.castShadow&&p.pushShadow(R);else if(R.isSprite){let Ee=N.isArrayCamera?Ze:Me;if(!R.frustumCulled||R.intersectsFrustum(Ee)){G&&tt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(rt);let me=se.update(R),ye=R.material;ye.visible&&E.push(R,me,ye,W,tt.z,null,N)}}else if(R.isMesh||R.isLine||R.isPoints){let Ee=N.isArrayCamera?Ze:Me;if(!R.frustumCulled||R.intersectsFrustum(Ee)){let me=se.update(R),ye=R.material;if(G&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),tt.copy(R.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),tt.copy(me.boundingSphere.center)),tt.applyMatrix4(R.matrixWorld).applyMatrix4(rt)),Array.isArray(ye)){let Re=me.groups;for(let He=0,Qe=Re.length;He<Qe;He++){let Ae=Re[He],et=ye[Ae.materialIndex];et&&et.visible&&E.push(R,me,et,W,tt.z,Ae,N)}}else ye.visible&&E.push(R,me,ye,W,tt.z,null,N)}}}let be=R.children;for(let Ee=0,me=be.length;Ee<me;Ee++)xl(be[Ee],N,W,G)}function Vh(R,N,W,G){let{opaque:H,transmissive:be,transparent:Ee}=R;p.setupLightsView(W),dt===!0&&Z.setGlobalState(T.clippingPlanes,W),G&&de.viewport(B.copy(G)),H.length>0&&so(H,N,W),be.length>0&&so(be,N,W),Ee.length>0&&so(Ee,N,W),de.buffers.depth.setTest(!0),de.buffers.depth.setMask(!0),de.buffers.color.setMask(!0),de.setPolygonOffset(!1)}function Wh(R,N,W,G){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(p.state.transmissionRenderTarget[G.id]===void 0){let Ae=ft.has("EXT_color_buffer_half_float")||ft.has("EXT_color_buffer_float");p.state.transmissionRenderTarget[G.id]=new Nn(1,1,{generateMipmaps:!0,type:Ae?ri:An,minFilter:En,samples:Math.max(4,Ye.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:je.workingColorSpace})}let be=p.state.transmissionRenderTarget[G.id],Ee=G.viewport||B;be.setSize(Ee.z*T.transmissionResolutionScale,Ee.w*T.transmissionResolutionScale);let me=T.getRenderTarget(),ye=T.getActiveCubeFace(),Re=T.getActiveMipmapLevel();T.setRenderTarget(be),T.getClearColor(X),ee=T.getClearAlpha(),ee<1&&T.setClearColor(16777215,.5),T.clear(),Xt&&D.render(W);let He=T.toneMapping;T.toneMapping=gi;let Qe=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),p.setupLightsView(G),dt===!0&&Z.setGlobalState(T.clippingPlanes,G),so(R,W,G),Be.updateMultisampleRenderTarget(be),Be.updateRenderTargetMipmap(be),ft.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let et=0,Ut=N.length;et<Ut;et++){let yt=N[et],{object:xt,geometry:an,material:we,group:pn}=yt;if(we.side===xn&&xt.layers.test(G.layers)){let ot=we.side;we.side=tn,we.needsUpdate=!0,qh(xt,W,G,an,we,pn),we.side=ot,we.needsUpdate=!0,Ae=!0}}Ae===!0&&(Be.updateMultisampleRenderTarget(be),Be.updateRenderTargetMipmap(be))}T.setRenderTarget(me,ye,Re),T.setClearColor(X,ee),Qe!==void 0&&(G.viewport=Qe),T.toneMapping=He}function so(R,N,W){let G=N.isScene===!0?N.overrideMaterial:null;for(let H=0,be=R.length;H<be;H++){let Ee=R[H],{object:me,geometry:ye,group:Re}=Ee,He=Ee.material;He.allowOverride===!0&&G!==null&&(He=G),me.layers.test(W.layers)&&qh(me,N,W,ye,He,Re)}}function qh(R,N,W,G,H,be){I!==null&&H.isNodeMaterial&&I.setObject(R,H),R.onBeforeRender(T,N,W,G,H,be),R.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),H.onBeforeRender(T,N,W,G,R,be),H.transparent===!0&&H.side===xn&&H.forceSinglePass===!1?(H.side=tn,H.needsUpdate=!0,T.renderBufferDirect(W,N,G,H,R,be),H.side=mi,H.needsUpdate=!0,T.renderBufferDirect(W,N,G,H,R,be),H.side=xn):T.renderBufferDirect(W,N,G,H,R,be),R.onAfterRender(T,N,W,G,H,be)}function Xh(R){let N=0;for(let W of R)W.texture!==null&&N++;return N}function $r(R,N,W){N.isScene!==!0&&(N=bt);let G=Pe.get(R),H=p.state.lights,be=p.state.shadowsArray,Ee=H.state.version,me=Q.getParameters(R,H.state,be,N,W,p.state.lightProbeGridArray),ye=Q.getProgramCacheKey(me),Re=G.programs;G.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?N.environment:null,G.fog=N.fog;let He=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;G.envMap=P.get(R.envMap||G.environment,He),G.envMapRotation=G.environment!==null&&R.envMap===null?N.environmentRotation:R.envMapRotation,Re===void 0&&(R.addEventListener("dispose",pt),Re=new Map,G.programs=Re,G.programVariants=new Map);let Qe=Re.get(ye);if(Qe!==void 0){if(G.currentProgram===Qe&&G.lightsStateVersion===Ee)return Kh(R,me),Qe}else me.uniforms=Q.getUniforms(R),I!==null&&R.isNodeMaterial&&I.build(R,W,me),R.onBeforeCompile(me,T),Qe=Q.acquireProgram(me,ye),Re.set(ye,Qe),G.uniforms=me.uniforms;let Ae=G.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Ae.clippingPlanes=Z.uniform),Kh(R,me),G.needsLights=um(R),G.lightsStateVersion=Ee,G.needsLights&&(Ae.ambientLightColor.value=H.state.ambient,Ae.lightProbe.value=H.state.probe,Ae.sunLights.value=H.state.sun,Ae.sunLightShadows.value=H.state.sunShadow,Ae.directionalLights.value=H.state.directional,Ae.directionalLightShadows.value=H.state.directionalShadow,Ae.spotLights.value=H.state.spot,Ae.spotLightShadows.value=H.state.spotShadow,Ae.rectAreaLights.value=H.state.rectArea,Ae.ltc_1.value=H.state.rectAreaLTC1,Ae.ltc_2.value=H.state.rectAreaLTC2,Ae.pointLights.value=H.state.point,Ae.pointLightShadows.value=H.state.pointShadow,Ae.hemisphereLights.value=H.state.hemi,Ae.sunShadowMatrix.value=H.state.sunShadowMatrix,Ae.sunShadowCascade.value=H.state.sunShadowCascade,Ae.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Ae.spotLightMatrix.value=H.state.spotLightMatrix,Ae.spotLightMap.value=H.state.spotLightMap,Ae.pointShadowMatrix.value=H.state.pointShadowMatrix),G.numLightProbeGrids=Xh(p.state.lightProbeGridArray),G.currentProgram=Qe,G.uniformsList=null,Qe}function om(R,N,W,G,H){let be=Pe.get(R),Ee=be.currentProgram.id+","+G+","+H,me=be.programVariants.get(Ee);return me===void 0?(me=$r(R,N,W),be.programVariants.set(Ee,me)):(be.currentProgram=me,be.uniformsList=null,be.outputColorSpace=G,be.toneMapping=H),me}function jh(R){if(R.uniformsList===null){let N=R.currentProgram.getUniforms();R.uniformsList=Or.seqWithValue(N.seq,R.uniforms)}return R.uniformsList}function Kh(R,N){let W=Pe.get(R);W.outputColorSpace=N.outputColorSpace,W.batching=N.batching,W.batchingColor=N.batchingColor,W.instancing=N.instancing,W.instancingColor=N.instancingColor,W.instancingMorph=N.instancingMorph,W.skinning=N.skinning,W.morphTargets=N.morphTargets,W.morphNormals=N.morphNormals,W.morphColors=N.morphColors,W.morphTargetsCount=N.morphTargetsCount,W.numClippingPlanes=N.numClippingPlanes,W.numIntersection=N.numClipIntersection,W.vertexAlphas=N.vertexAlphas,W.vertexTangents=N.vertexTangents,W.toneMapping=N.toneMapping}function cm(R,N,W,G,H){N.isScene!==!0&&(N=bt),Be.resetTextureUnits();let be=N.fog,Ee=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?N.environment:null,me=ie===null?T.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:je.workingColorSpace,ye=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,Re=P.get(G.envMap||Ee,ye),He=G.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Qe=!!W.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Ae=!!W.morphAttributes.position,et=!!W.morphAttributes.normal,Ut=!!W.morphAttributes.color,yt=gi;G.toneMapped&&(ie===null||ie.isXRRenderTarget===!0)&&(yt=T.toneMapping);let xt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,an=xt!==void 0?xt.length:0,we=Pe.get(G),pn=p.state.lights;if(dt===!0&&(It===!0||R!==O)){let Ct=R===O&&G.id===K;Z.setState(G,R,Ct)}let ot=!1,hs=!1;G.version===we.__version?we.needsLights&&we.lightsStateVersion!==pn.state.version||H.isBatchedMesh&&we.batching===!1||!H.isBatchedMesh&&we.batching===!0||H.isBatchedMesh&&we.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&we.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&we.instancing===!1||!H.isInstancedMesh&&we.instancing===!0||H.isSkinnedMesh&&we.skinning===!1||!H.isSkinnedMesh&&we.skinning===!0||H.isInstancedMesh&&we.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&we.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&we.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&we.instancingMorph===!1&&H.morphTexture!==null||we.envMap!==Re||G.fog===!0&&we.fog!==be||we.numClippingPlanes!==void 0&&(we.numClippingPlanes!==Z.numPlanes||we.numIntersection!==Z.numIntersection)||we.vertexAlphas!==He||we.vertexTangents!==Qe||we.morphTargets!==Ae||we.morphNormals!==et||we.morphColors!==Ut||we.morphTargetsCount!==an||we.numLightProbeGrids!==Xh(p.state.lightProbeGridArray)?ot=!0:(we.outputColorSpace!==me||we.toneMapping!==yt)&&(hs=!0):(ot=!0,we.__version=G.version);let on=we.currentProgram;(ot===!0||hs===!0)&&(on=hs===!0?om(G,N,H,me,yt):$r(G,N,H),I&&G.isNodeMaterial&&I.onUpdateProgram(G,on,we));let ro=!1,Ki=!1,ds=!1,at=on.getUniforms(),$t=we.uniforms;if(de.useProgram(on.program)&&(ro=!0,Ki=!0,ds=!0),G.id!==K&&(K=G.id,Ki=!0),ro||O!==R){de.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),at.setValue(U,"projectionMatrix",R.projectionMatrix),at.setValue(U,"viewMatrix",R.matrixWorldInverse);let Kt=at.map.cameraPosition;Kt!==void 0&&Kt.setValue(U,Ue.setFromMatrixPosition(R.matrixWorld)),Ye.logarithmicDepthBuffer&&at.setValue(U,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&at.setValue(U,"isOrthographic",R.isOrthographicCamera===!0),O!==R&&(O=R,Ki=!0,ds=!0)}if(we.needsLights&&(pn.state.sunShadowMap.length>0&&at.setValue(U,"sunShadowMap",pn.state.sunShadowMap,Be),pn.state.directionalShadowMap.length>0&&at.setValue(U,"directionalShadowMap",pn.state.directionalShadowMap,Be),pn.state.spotShadowMap.length>0&&at.setValue(U,"spotShadowMap",pn.state.spotShadowMap,Be),pn.state.pointShadowMap.length>0&&at.setValue(U,"pointShadowMap",pn.state.pointShadowMap,Be)),H.isSkinnedMesh){at.setOptional(U,H,"bindMatrix"),at.setOptional(U,H,"bindMatrixInverse");let Ct=H.skeleton;Ct&&(Ct.boneTexture===null&&Ct.computeBoneTexture(),at.setValue(U,"boneTexture",Ct.boneTexture,Be))}H.isBatchedMesh&&(at.setOptional(U,H,"batchingTexture"),at.setValue(U,"batchingTexture",H._matricesTexture,Be),at.setOptional(U,H,"batchingIdTexture"),at.setValue(U,"batchingIdTexture",H._indirectTexture,Be),at.setOptional(U,H,"batchingColorTexture"),H._colorsTexture!==null&&at.setValue(U,"batchingColorTexture",H._colorsTexture,Be));let Yn=W.morphAttributes;if((Yn.position!==void 0||Yn.normal!==void 0||Yn.color!==void 0)&&$.update(H,W,on),(Ki||we.receiveShadow!==H.receiveShadow)&&(we.receiveShadow=H.receiveShadow,at.setValue(U,"receiveShadow",H.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&N.environment!==null&&($t.envMapIntensity.value=N.environmentIntensity),$t.dfgLUT!==void 0&&($t.dfgLUT.value=Q_()),Ki){if(at.setValue(U,"toneMappingExposure",T.toneMappingExposure),we.needsLights&&lm($t,ds),be&&G.fog===!0&&ue.refreshFogUniforms($t,be),ue.refreshMaterialUniforms($t,G,ce,Se,p.state.transmissionRenderTarget[R.id]),we.needsLights&&we.numLightProbeGrids>0){let Ct=M,Kt=0;for(let wi of p.state.lightProbeGridArray)wi.texture!==null&&(Ct.textures[Kt]=wi.texture,Ct.min[Kt]=wi.boundingBox.min,Ct.max[Kt]=wi.boundingBox.max,Ct.resolution[Kt]=wi.resolution,Kt++);for(let wi in Ct)Ct[wi].length=Kt;$t.probesSH.value=Ct.textures,$t.probesMin.value=Ct.min,$t.probesMax.value=Ct.max,$t.probesResolution.value=Ct.resolution}Or.upload(U,jh(we),$t,Be)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Or.upload(U,jh(we),$t,Be),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&at.setValue(U,"center",H.center),at.setValue(U,"modelViewMatrix",H.modelViewMatrix),at.setValue(U,"normalMatrix",H.normalMatrix),at.setValue(U,"modelMatrix",H.matrixWorld),G.uniformsGroups!==void 0){let Ct=G.uniformsGroups;for(let Kt=0,wi=Ct.length;Kt<wi;Kt++){let Yh=Ct[Kt];Ie.update(Yh,on),Ie.bind(Yh,on)}}return on}function lm(R,N){R.ambientLightColor.needsUpdate=N,R.lightProbe.needsUpdate=N,R.sunLights.needsUpdate=N,R.sunLightShadows.needsUpdate=N,R.directionalLights.needsUpdate=N,R.directionalLightShadows.needsUpdate=N,R.pointLights.needsUpdate=N,R.pointLightShadows.needsUpdate=N,R.spotLights.needsUpdate=N,R.spotLightShadows.needsUpdate=N,R.rectAreaLights.needsUpdate=N,R.hemisphereLights.needsUpdate=N}function um(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return ie},this.setRenderTargetTextures=function(R,N,W){let G=Pe.get(R);G.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),Pe.get(R.texture).__webglTexture=N,Pe.get(R.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:W,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,N){let W=Pe.get(R);W.__webglFramebuffer=N,W.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(R,N=0,W=0){ie=R,j=N,V=W;let G=null,H=!1,be=!1;if(R){let me=Pe.get(R);if(me.__useDefaultFramebuffer!==void 0){de.bindFramebuffer(U.FRAMEBUFFER,me.__webglFramebuffer),B.copy(R.viewport),le.copy(R.scissor),xe=R.scissorTest,de.viewport(B),de.scissor(le),de.setScissorTest(xe),K=-1;return}else if(me.__webglFramebuffer===void 0)Be.setupRenderTarget(R);else if(me.__hasExternalTextures)Be.rebindTextures(R,Pe.get(R.texture).__webglTexture,Pe.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let He=R.depthTexture;if(me.__boundDepthTexture!==He){if(He!==null&&Pe.has(He)&&(R.width!==He.image.width||R.height!==He.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Be.setupDepthRenderbuffer(R)}}let ye=R.texture;(ye.isData3DTexture||ye.isDataArrayTexture||ye.isCompressedArrayTexture)&&(be=!0);let Re=Pe.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Re[N])?G=Re[N][W]:G=Re[N],H=!0):R.samples>0&&Be.useMultisampledRTT(R)===!1?G=Pe.get(R).__webglMultisampledFramebuffer:Array.isArray(Re)?G=Re[W]:G=Re,B.copy(R.viewport),le.copy(R.scissor),xe=R.scissorTest}else B.copy(ne).multiplyScalar(ce).floor(),le.copy(Ne).multiplyScalar(ce).floor(),xe=Te;if(W!==0&&(G=k),de.bindFramebuffer(U.FRAMEBUFFER,G)&&de.drawBuffers(R,G),de.viewport(B),de.scissor(le),de.setScissorTest(xe),H){let me=Pe.get(R.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+N,me.__webglTexture,W)}else if(be){let me=N;for(let ye=0;ye<R.textures.length;ye++){let Re=Pe.get(R.textures[ye]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+ye,Re.__webglTexture,W,me)}}else if(R!==null&&W!==0){let me=Pe.get(R.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,me.__webglTexture,W)}K=-1};function Jh(R){let N=Pe.get(R);return(N.__readFormat!==R.format||N.__readType!==R.type)&&(N.__readFormat=R.format,N.__readType=R.type,N.__formatReadable=Ye.textureFormatReadable(R.format),N.__typeReadable=Ye.textureTypeReadable(R.type)),N}this.readRenderTargetPixels=function(R,N,W,G,H,be,Ee,me=0){if(!(R&&R.isWebGLRenderTarget)){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ye=Pe.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ee!==void 0&&(ye=ye[Ee],Array.isArray(ye)&&(ye=ye[0])),ye){de.bindFramebuffer(U.FRAMEBUFFER,ye);try{let Re=R.textures[me],He=Re.format,Qe=Re.type;R.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+me);let Ae=Jh(Re);if(Ae.__formatReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ae.__typeReadable===!1){ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=R.width-G&&W>=0&&W<=R.height-H&&U.readPixels(N,W,G,H,oe.convert(He),oe.convert(Qe),be)}finally{let Re=ie!==null?Pe.get(ie).__webglFramebuffer:null;de.bindFramebuffer(U.FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(R,N,W,G,H,be,Ee,me=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ye=Pe.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ee!==void 0&&(ye=ye[Ee],Array.isArray(ye)&&(ye=ye[0])),ye)if(N>=0&&N<=R.width-G&&W>=0&&W<=R.height-H){de.bindFramebuffer(U.FRAMEBUFFER,ye);let Re=R.textures[me],He=Re.format,Qe=Re.type;R.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+me);let Ae=Jh(Re);if(Ae.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ae.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let et=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,et),U.bufferData(U.PIXEL_PACK_BUFFER,be.byteLength,U.STREAM_READ),U.readPixels(N,W,G,H,oe.convert(He),oe.convert(Qe),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null);let Ut=ie!==null?Pe.get(ie).__webglFramebuffer:null;de.bindFramebuffer(U.FRAMEBUFFER,Ut);let yt=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await yf(U,yt,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,et),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,be),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(et),U.deleteSync(yt),be}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,N=null,W=0){let G=Math.pow(2,-W),H=Math.floor(R.image.width*G),be=Math.floor(R.image.height*G),Ee=N!==null?N.x:0,me=N!==null?N.y:0;Be.setTexture2D(R,0),U.copyTexSubImage2D(U.TEXTURE_2D,W,0,0,Ee,me,H,be),de.unbindTexture()},this.copyTextureToTexture=function(R,N,W=null,G=null,H=0,be=0){let Ee,me,ye,Re,He,Qe,Ae,et,Ut,yt=R.isCompressedTexture?R.mipmaps[be]:R.image;if(W!==null)Ee=W.max.x-W.min.x,me=W.max.y-W.min.y,ye=W.isBox3?W.max.z-W.min.z:1,Re=W.min.x,He=W.min.y,Qe=W.isBox3?W.min.z:0;else{let at=Math.pow(2,-H);Ee=Math.floor(yt.width*at),me=Math.floor(yt.height*at),R.isDataArrayTexture?ye=yt.depth:R.isData3DTexture?ye=Math.floor(yt.depth*at):ye=1,Re=0,He=0,Qe=0}G!==null?(Ae=G.x,et=G.y,Ut=G.z):(Ae=0,et=0,Ut=0);let xt=oe.convert(N.format),an=oe.convert(N.type),we;N.isData3DTexture?(Be.setTexture3D(N,0),we=U.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(Be.setTexture2DArray(N,0),we=U.TEXTURE_2D_ARRAY):(Be.setTexture2D(N,0),we=U.TEXTURE_2D),de.activeTexture(U.TEXTURE0),de.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,N.flipY),de.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),de.pixelStorei(U.UNPACK_ALIGNMENT,N.unpackAlignment);let pn=de.getParameter(U.UNPACK_ROW_LENGTH),ot=de.getParameter(U.UNPACK_IMAGE_HEIGHT),hs=de.getParameter(U.UNPACK_SKIP_PIXELS),on=de.getParameter(U.UNPACK_SKIP_ROWS),ro=de.getParameter(U.UNPACK_SKIP_IMAGES);de.pixelStorei(U.UNPACK_ROW_LENGTH,yt.width),de.pixelStorei(U.UNPACK_IMAGE_HEIGHT,yt.height),de.pixelStorei(U.UNPACK_SKIP_PIXELS,Re),de.pixelStorei(U.UNPACK_SKIP_ROWS,He),de.pixelStorei(U.UNPACK_SKIP_IMAGES,Qe);let Ki=R.isDataArrayTexture||R.isData3DTexture,ds=N.isDataArrayTexture||N.isData3DTexture;if(R.isDepthTexture){let at=Pe.get(R),$t=Pe.get(N),Yn=Pe.get(at.__renderTarget),Ct=Pe.get($t.__renderTarget);de.bindFramebuffer(U.READ_FRAMEBUFFER,Yn.__webglFramebuffer),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let Kt=0;Kt<ye;Kt++)Ki&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Pe.get(R).__webglTexture,H,Qe+Kt),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Pe.get(N).__webglTexture,be,Ut+Kt)),U.blitFramebuffer(Re,He,Re+Ee,He+me,Ae,et,Ae+Ee,et+me,U.DEPTH_BUFFER_BIT,U.NEAREST);de.bindFramebuffer(U.READ_FRAMEBUFFER,null),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(H!==0||R.isRenderTargetTexture||Pe.has(R)){let at=Pe.get(R),$t=Pe.get(N);de.bindFramebuffer(U.READ_FRAMEBUFFER,L),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,q);for(let Yn=0;Yn<ye;Yn++)Ki?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,at.__webglTexture,H,Qe+Yn):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,at.__webglTexture,H),ds?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,$t.__webglTexture,be,Ut+Yn):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,$t.__webglTexture,be),H!==0?U.blitFramebuffer(Re,He,Re+Ee,He+me,Ae,et,Ae+Ee,et+me,U.COLOR_BUFFER_BIT,U.NEAREST):ds?U.copyTexSubImage3D(we,be,Ae,et,Ut+Yn,Re,He,Ee,me):U.copyTexSubImage2D(we,be,Ae,et,Re,He,Ee,me);de.bindFramebuffer(U.READ_FRAMEBUFFER,null),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else ds?R.isDataTexture||R.isData3DTexture?U.texSubImage3D(we,be,Ae,et,Ut,Ee,me,ye,xt,an,yt.data):N.isCompressedArrayTexture?U.compressedTexSubImage3D(we,be,Ae,et,Ut,Ee,me,ye,xt,yt.data):U.texSubImage3D(we,be,Ae,et,Ut,Ee,me,ye,xt,an,yt):R.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,be,Ae,et,Ee,me,xt,an,yt.data):R.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,be,Ae,et,yt.width,yt.height,xt,yt.data):U.texSubImage2D(U.TEXTURE_2D,be,Ae,et,Ee,me,xt,an,yt);de.pixelStorei(U.UNPACK_ROW_LENGTH,pn),de.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ot),de.pixelStorei(U.UNPACK_SKIP_PIXELS,hs),de.pixelStorei(U.UNPACK_SKIP_ROWS,on),de.pixelStorei(U.UNPACK_SKIP_IMAGES,ro),be===0&&N.generateMipmaps===!0&&N.mipmapsAutoUpdate===!0&&U.generateMipmap(we),de.unbindTexture()},this.initRenderTarget=function(R){Pe.get(R).__webglFramebuffer===void 0&&Be.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?Be.setTextureCube(R,0):R.isData3DTexture?Be.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?Be.setTexture2DArray(R,0):Be.setTexture2D(R,0),de.unbindTexture()},this.resetState=function(){j=0,V=0,ie=null,de.reset(),he.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=je._getDrawingBufferColorSpace(e),t.unpackColorSpace=je._getUnpackColorSpace()}};var il=class extends Ss{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new Un;e.deleteAttribute("uv");let t=new Qt({side:tn}),n=new Qt,s=new Ps(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new Ke(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new Es(e,n,6),o=new Mt;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let c=new Ke(e,zr(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let u=new Ke(e,zr(50));u.position.set(-16.109,18.021,-8.207),u.scale.set(.1,2.425,2.751),this.add(u);let h=new Ke(e,zr(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let d=new Ke(e,zr(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let f=new Ke(e,zr(20));f.position.set(3.235,11.486,-12.541),f.scale.set(2.5,2,.1),this.add(f);let x=new Ke(e,zr(100));x.position.set(0,20,0),x.scale.set(1,.1,1),this.add(x)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function zr(i){return new Aa({color:0,emissive:16777215,emissiveIntensity:i})}function rp({doux:i,monte:e,palier:t,onde:n,vers:s,HANCHE:r,OUVERTE:a,VENTRE:o,POING_HAUT:c,DOIGTS:u,JOIE:h,RIRE:d}){let{sin:f,cos:x,PI:v,max:S,min:g,abs:b}=Math,_={p:[21,33,12],f:[.1,-1,.1],n:[-1,0,0],d:.25,c:[.6,-.3,-.7]},y=(p,l=.15)=>l+.4*S(0,n(p,2.6,-.1)),M=(p,l,m,A={},T=r)=>{let C=t(p,0,.4,l-.5,l);return{D:s(_,m,C),G:s(_,T,C),...A}},E=(p,l,m,A={})=>{let T=t(p,0,.4,l-.5,l);return{mains:s(_,m,T),...A}};return{Saluer:{duree:2.4,mot:"Salut !",visage:p=>({...h,ouvert:y(p,.3)}),corps:p=>{let l=n(p,2.4);return M(p,2.4,{p:[27+l*4,88,14],f:[.05+l*.4,1,.05],n:[0,0,1],d:.03,c:[1,-.8,0]},{tete:[-2,0,7+l*2],dos:[0,0,4],bassin:[0,b(l)*1.2-1,0]})}},AuRevoir:{duree:2.8,mot:"Au revoir !",visage:p=>({sourire:.9,ouvert:y(p),hausse:.3}),corps:p=>{let l=n(p,1.6),m=t(p,0,.45,2.3,2.8);return{mains:s(_,{p:[30,87,14],f:[.15+l*.45,1,.05],n:[0,0,1],d:[0,.1+.3*S(0,l),.1,.1,.1],c:[1,-.6,0]},m),tete:[0,0,l*6*m],dos:[0,0,l*3*m]}}},Merci:{duree:2.6,mot:"Merci !",visage:p=>({sourire:1,ouvert:y(p),hautG:.5*t(p,.4,.6,1,1.2),hautD:.5*t(p,.4,.6,1,1.2)}),corps:p=>{let l=t(p,0,.4,2.1,2.6),m=e(p,.95,1.5);return{D:s(_,s({p:[2,57,26],f:[-1,.25,0],n:[0,0,-1],d:.05,c:[1,-.6,0]},{p:[17,58,36],f:[.2,.15,1],n:[-.1,1,0],d:.05,c:[.8,-1,0]},m),l),tete:[(12-8*m)*l,0,4*l],dos:[(9-4*m)*l,0,0]}}},SilTePlait:{duree:2.6,mot:"S'il te pla\xEEt !",visage:p=>({sourire:.5,peine:.8,hausse:.5,ouvert:y(p)}),corps:p=>{let l=n(p,1.8);return E(p,2.6,{p:[1.4,60+l,31],f:[0,.95,.3],n:[-1,0,0],d:0,c:[1,-.6,0]},{tete:[6,0,8+l*2],dos:[6,0,0],bassin:[0,-2+l*.6,0]})}},Pardon:{duree:2.8,mot:"Pardon\u2026",visage:p=>({triste:.6,peine:1,ouvert:y(p,.05),hautG:.2,hautD:.2}),corps:p=>{let l=t(p,.2,.8,1.9,2.6);return E(p,2.8,{p:[3,42,26],f:[-.5,-.8,.2],n:[-.6,.2,-.7],d:.3,c:[1,-.6,0]},{tete:[16*l,0,5],dos:[14*l,0,0],bassin:[0,-1,-1.5*l]})}},OuiOui:{duree:2,mot:"Oui !",visage:p=>({sourire:1,ouvert:y(p,.2),hausse:.4}),corps:p=>{let l=n(p,1.6);return M(p,2,{...c,p:[23,72+l*3,24],n:[-1,0,0],f:[0,1,.2]},{tete:[6+l*11,0,0],bassin:[0,l-.8,0]})}},NonNon:{duree:2.2,mot:"Non, non !",visage:p=>({moue:.4,hausse:.5,ouvert:y(p,.1)}),corps:p=>{let l=n(p,2);return M(p,2.2,{p:[16+l*4,76,30],f:[l*.45,1,0],n:[0,0,1],d:u[0],c:[1,-.8,0]},{tete:[2,-l*14,0]})}},JeNeSaisPas:{duree:2.4,mot:"Je ne sais pas !",visage:p=>({moue:.6,hausse:.9,ouvert:y(p,.05)}),corps:p=>{let l=t(p,.1,.5,1.7,2.3);return E(p,2.4,{p:[31,58+5*l,20],f:[.8,.15,.55],n:[0,1,.1],d:.12,c:[.3,-1,-.2]},{tete:[-2,0,13*l],dos:[-2,0,-3*l],bassin:[0,1.5*l-1,0]})}},CestSuper:{duree:2.4,mot:"C'est super !",visage:{...d,ouvert:.55},corps:p=>{let l=b(n(p,.85));return E(p,2.4,{p:[17,66+l*3,33],f:[-.4,.05,.9],n:[-.95,0,-.35],d:[0,1,1,1,1],c:[1,-.7,-.2]},{saut:l*7,tete:[-5,0,n(p,.85)*7]})}},Attends:{duree:2.2,mot:"Attends !",visage:p=>({hausse:.7,ouvert:y(p,.2),sourire:.3}),corps:p=>{let l=f(g(1,p/.5)*v);return M(p,2.2,{p:[10,72,37+l*3],f:[0,1,-.12],n:[0,0,1],d:.02,c:[1,-.6,0]},{tete:[2,0,0],dos:[4,6,0],bassin:[0,-1,1.5*l]})}},ViensIci:{duree:2.6,mot:"Viens avec moi !",visage:p=>({...h,ouvert:y(p,.3)}),corps:p=>{let l=(1-x(p*2*v*1.5))/2;return M(p,2.6,{p:[15-l*4,60+l*9,36-l*8],f:[-.15,.25+l*.8,1-l*.9],n:[0,1-l*.8,-.3-l*.7],d:.1+l*.35,c:[1,-1,0]},{tete:[-4+l*5,0,7],dos:[3-l*5,-8,0]})}},OnYVa:{duree:2.2,mot:"On y va !",visage:{...h,ouvert:.6},corps:p=>{let l=t(p,.35,.7,1.6,2.1);return{D:s(_,s({...c,p:[14,62,24]},{p:[31,84,22],f:[.55,.65,.55],n:[-.5,-.4,.7],d:u[0],c:[1,-.5,0]},l),t(p,0,.3,1.8,2.2)),G:r,tete:[-6*l,-16*l,0],dos:[-3*l,-10*l,5*l],bassin:[0,-2+2*l,0],piedG:10*l}}},OnJoue:{duree:2.4,mot:"On joue ?",visage:p=>({sourire:1,hausse:.6,ouvert:y(p,.25)}),corps:p=>{let l=(1+x(p*2*v*1.7))/2;return M(p,2.4,{p:[19,40+l*13,27],f:[-.1,-.15,1],n:[0,-1,0],d:.25,c:[1,-.5,-.5]},{tete:[9-l*5,0,6],dos:[9,0,0],bassin:[0,-4+l*2,0]})}},CopainCopain:{duree:2.8,mot:"On devient copains ?",visage:p=>({sourire:.9,hausse:.6,ouvert:y(p)}),corps:p=>{let l=1-t(p,.7,1.1,2,2.3)+.12*b(n(p,1.4));return E(p,2.8,{p:[9+l*12,59,30],f:[-.95,.1,.25],n:[0,0,-1],d:u[0],c:[1,-.4,0]},{tete:[3,0,n(p,.7)*8],bassin:[n(p,.7)*1.5,-.5,0]})}},TapeLa:{duree:2.2,mot:"Tape l\xE0 !",visage:{...h,ouvert:.5},corps:p=>{let l=t(p,.8,.98,1,1.35);return M(p,2.2,{p:[11,60,28+l*10],f:[-.15,0,1],n:[0,-1,0],d:1,c:[1,-.6,-.3]},{tete:[-2,0,5],dos:[3+5*l,10*l,0]})}},JaiFaim:{duree:2.6,mot:"J'ai faim !",visage:p=>({sourire:.6,ouvert:y(p,.1),langue:.7*t(p,1.3,1.5,2,2.2)}),corps:p=>{let l=p*2*v*1.3;return M(p,2.6,{p:[4+f(l)*5,47+x(l)*4,25],f:[-1,.05,0],n:[0,0,-1],d:.08,c:[1,-.4,.2]},{tete:[9,0,6],dos:[-3,0,0]})}},JaiSoif:{duree:2.8,mot:"J'ai soif !",visage:p=>({sourire:.4,ouvert:y(p,.1)*(1-t(p,1,1.2,1.9,2.1)),rond:.8*t(p,1,1.2,1.9,2.1)}),corps:p=>{let l=t(p,.7,1.15,1.9,2.3);return M(p,2.8,s({p:[13,58,32],f:[-.7,.2,.6],n:[-.7,0,-.7],d:[.3,.6,.6,.6,.6],c:[1,-.5,0]},{tete:!0,p:[6,72,37],f:[-.75,.5,-.1],n:[-.3,.1,-1],d:[.3,.6,.6,.6,.6],c:[1,-.1,0]},l),{tete:[-17*l,0,0],dos:[-5*l,0,0]})}},JaiFroid:{duree:2.6,mot:"Brrr, j'ai froid !",visage:p=>({peine:.6,etire:.7,ouvert:.12+.12*n(p,8)}),corps:p=>{let l=n(p,2.2),m=n(p,9)*.8;return E(p,2.6,{p:[-9,56+l*4,21],f:[-.8,.45,-.3],n:[-.35,0,-.95],d:.15,c:[.8,-.8,.3]},{tete:[9,m,0],dos:[6,m,0],bassin:[m*.6,-2.5,0]})}},JaiChaud:{duree:2.6,mot:"J'ai chaud !",visage:p=>({ouvert:.35+.15*n(p,3),langue:.4,peine:.5,hautG:.3,hautD:.3}),corps:p=>{let l=n(p,3.2);return M(p,2.6,{p:[19+l*3,74,27],f:[-.25+l*.35,1,0],n:[-.8,0,-.6-l*.2],d:.04,c:[1,-.8,0]},{tete:[-7,0,9],dos:[-4,0,3]})}},JaiPeur:{duree:2.4,mot:"Oh, j'ai peur !",visage:p=>({peine:1,hausse:1,ouvert:.4+.12*n(p,7),rond:.4}),corps:p=>{let l=n(p,8)*.7,m=t(p,0,.35,1.8,2.3);return E(p,2.4,{tete:!0,p:[9,66,32],f:[-.45,.85,.1],n:[-.2,0,-1],d:.35,c:[.7,-1,0]},{tete:[4,l*2,0],dos:[-9*m,l,0],bassin:[l*.5,-4*m,-3*m]})}},JaiGagne:{duree:2.8,mot:"J'ai gagn\xE9 !",visage:{...d,ouvert:.8},corps:p=>{let l=n(p,1.8),m=b(n(p,.9)),A=t(p,0,.3,2.3,2.8);return{G:s(_,{...c,p:[25,92+l*6,12]},A),D:s(_,{...c,p:[25,92-l*6,12]},A),tete:[-6,0,l*8],dos:[0,0,l*7*A],bassin:[l*2.5*A,-1,0],saut:m*5*A}}},BonneNuit:{duree:3,mot:"Bonne nuit !",visage:p=>{let l=t(p,.9,1.4,2.4,2.8);return{sourire:.8,hautG:l,hautD:l,ouvert:y(p,.05)*(1-l)}},corps:p=>{let l=t(p,0,.5,2.4,3);return{G:s(_,{tete:!0,p:[23,70,13],f:[-.15,.85,.35],n:[-.95,.25,-.1],d:.08,c:[1,-1,0]},l),D:s(_,{tete:!0,p:[-25,69,14],f:[.15,.85,.35],n:[-.95,-.2,.1],d:.08,c:[.6,-1,.5]},l),tete:[6*l,0,17*l],dos:[3*l,0,5*l]}}},Ecoute:{duree:2.6,mot:"Je t'\xE9coute !",visage:p=>({sourire:.6,hausse:.8,ouvert:y(p,.05)}),corps:p=>M(p,2.6,{tete:!0,p:[25,73,14],f:[.05,.95,.3],n:[-.35,0,1],d:.22,c:[1,-.4,-.2]},{tete:[2,16,12],dos:[6,10,6],bassin:[0,-1,1]})},Regarde:{duree:2.6,mot:"Regarde l\xE0-bas !",visage:p=>({sourire:.6,hausse:.6,ouvert:y(p,.15)}),corps:p=>{let l=n(p,.42);return M(p,2.6,{tete:!0,p:[9,90,31],f:[-.95,.12,.2],n:[0,-1,-.15],d:.04,c:[1,.1,0]},{tete:[0,l*24,0],dos:[5,l*10,0]})}},Telephone:{duree:2.6,mot:"All\xF4 ?",visage:p=>({sourire:.8,hausse:.4,ouvert:y(p,.15)}),corps:p=>M(p,2.6,{tete:!0,p:[24,73,14],f:[-.1,1,.15],n:[-1,0,.1],d:[0,1,1,1,0],c:[1,-.8,0]},{tete:[0,0,-9+n(p,.8)*3],dos:[0,0,-3],bassin:[n(p,.8),-.5,0]})},Robot:{duree:3.2,mot:"Bip, bip ! Je suis un robot !",visage:p=>({etire:.5,ouvert:.35*(n(p,2.5)>0?1:0)}),corps:p=>{let l=Math.floor(p/.55),m=i((p/.55-l)/.35),A=k=>k%2?1:-1,T=A(l-1)+(A(l)-A(l-1))*m,C=t(p,0,.35,2.8,3.2),I=k=>({p:[21,56+k*16,27],f:[0,k*.95,1-b(k)*.6],n:[-1,0,0],d:0,c:[.6,-1,-.3]});return{G:s(_,I(T),C),D:s(_,I(-T),C),tete:[0,T*18*C,0],dos:[0,-T*9*C,0],bassin:[0,-1.5*C*b(T),0]}}},Avion:{duree:3,mot:"Je vole !",visage:{...d,ouvert:.6},corps:p=>{let l=n(p,.67),m=t(p,0,.45,2.5,3);return{G:s(_,{p:[42,66+l*9,7],f:[1,l*.3,0],n:[0,-1,.1],d:.03,c:[0,-1,-.4]},m),D:s(_,{p:[42,66-l*9,7],f:[1,-l*.3,0],n:[0,-1,.1],d:.03,c:[0,-1,-.4]},m),tete:[-10*m,0,-l*8],dos:[15*m,0,-l*15],bassin:[0,-3*m+b(l),0]}}},SuperHeros:{duree:2.6,mot:"Super-h\xE9ros !",visage:{sourire:.8,fronce:.35,ouvert:.4},corps:p=>{let l=t(p,.35,.6,2.1,2.6),m=f(g(1,S(0,(p-.35)/.5))*v);return{D:s(_,s({...c,p:[13,56,24]},{...c,p:[18,104,17]},l),t(p,0,.3,2.2,2.6)),G:r,tete:[-9*l,-10*l,0],dos:[-5*l,-8*l,0],saut:m*9}}},Guitare:{duree:3,mot:"Du rock !",visage:p=>({...h,ouvert:.4+.3*n(p,1.7),langue:.4}),corps:p=>{let l=n(p,3.4),m=t(p,0,.4,2.5,3);return{D:s(_,{p:[6,44+l*6,27],f:[-.7,-.5,.2],n:[0,0,-1],d:.5,c:[1,-.1,0]},m),G:s(_,{p:[30,62+n(p,.6)*2,24],f:[-.3,.75,.5],n:[-.4,.4,-.8],d:.6,c:[.5,-1,0]},m),tete:[8+n(p,1.7)*9,8,0],dos:[-4,0,-6],bassin:[0,n(p,1.7)-2,0]}}},TirAuBut:{duree:2,mot:"But !",visage:p=>({sourire:.6+.4*e(p,.9,1.2),fronce:.4*(1-e(p,.8,1)),ouvert:.7*e(p,.85,1.05)}),corps:p=>{let l=t(p,.1,.5,.5,.72),m=t(p,.52,.76,.9,1.35),A=t(p,0,.35,1.6,2);return{G:s(_,{...a,p:[36,60+m*6,10+m*10]},A),D:s(_,{...a,p:[35,58,6-m*12]},A),tirD:[2*m,8*l+15*m,-17*l+27*m],piedD:-20*l+18*m,tete:[5-8*m,0,0],dos:[8*l-12*m,14*m-10*l,0],bassin:[1.5*A,-2.5*A,-2*m]}}},CoupDeRaquette:{duree:1.9,mot:"Et hop !",visage:p=>({sourire:.8,ouvert:.5*t(p,.6,.75,1.1,1.4),fronce:.3*(1-e(p,.6,.8))}),corps:p=>{let l=t(p,.05,.45,.5,.74),m=e(p,.5,.78),A=t(p,0,.3,1.4,1.9);return{D:s(_,s({p:[37,60,0],f:[.75,.45,-.3],n:[.2,0,1],d:[.5,.95,.95,.95,.95],c:[.5,-1,-.4]},{p:[-3,78,33],f:[-.7,.6,.35],n:[-.6,-.2,-.6],d:[.5,.95,.95,.95,.95],c:[1,-.4,.2]},m),A),G:s(_,{...a,p:[28,60,24]},A),tete:[0,8*l-6*m*A,0],dos:[4*A,-22*l+20*m*A,0],bassin:[0,-3*A,2*m*A]}}},CoucouCache:{duree:2.8,mot:"Coucou, c'est moi !",visage:p=>({...h,hautG:1-e(p,.95,1.1),hautD:1-e(p,.95,1.1),ouvert:.7*t(p,1,1.2,2,2.5)}),corps:p=>{let l=e(p,.95,1.25),m=t(p,0,.35,2.3,2.8),A=n(p,2)*l;return{mains:s(_,s({tete:!0,p:[6,87,33],f:[-.25,1,0],n:[0,0,-1],d:.03,c:[1,-.8,0]},{tete:!0,p:[27+A*2,86,24],f:[.45,1,.1],n:[0,0,1],d:.02,c:[1,-.7,0]},l),m),tete:[10*(1-l)*m-5*l*m,0,A*6],dos:[7*(1-l)*m,0,A*2],bassin:[0,-3*(1-l)*m,0],saut:6*f(g(1,S(0,(p-.95)/.4))*v)}}},Gateau:{duree:3,mot:"Joyeux anniversaire !",visage:p=>{let l=t(p,1.1,1.3,2,2.2);return{sourire:1-l,rond:l,ouvert:.35*l+y(p)*(1-l),hausse:.6,joues:l}},corps:p=>{let l=t(p,.6,1.1,1.2,1.5),m=t(p,1.1,1.4,2,2.4);return E(p,3,{p:[11,50,34],f:[-.2,.05,1],n:[-.25,1,0],d:.12,c:[.8,-1,-.2]},{tete:[-9*l+15*m,0,0],dos:[-6*l+12*m,0,0],bassin:[0,-1.5*m,0]})}},Manger:{duree:2.8,mot:"Bon app\xE9tit !",visage:p=>{let l=S(0,n(p,1,-.25));return{sourire:.8,ouvert:.65*l,langue:.3*l,hausse:.4}},corps:p=>{let l=(1+n(p,1,-.25))/2,m=t(p,0,.35,2.4,2.8);return{D:s(_,s({p:[9,45,30],f:[-.5,-.2,.85],n:[-.6,-.4,-.5],d:[.4,.75,.85,.9,.9],c:[1,-.4,0]},{p:[9,72,34],f:[-.85,.4,-.1],n:[-.3,.2,-1],d:[.4,.75,.85,.9,.9],c:[1,-.2,0]},l),m),G:s(_,{p:[6,43,30],f:[-.5,0,.9],n:[-.2,1,0],d:.3,c:[1,-.6,0]},m),tete:[8-6*l,0,4],dos:[4*(1-l),0,0]}}},JaiCompris:{duree:2.4,mot:"Ah, j'ai compris !",visage:p=>{let l=e(p,.6,.8);return{sourire:.3+.7*l,hausse:.9*l,ouvert:y(p,.1)+.2*l}},corps:p=>{let l=t(p,.25,.55,.62,.78),m=t(p,0,.35,1.9,2.4);return{G:s(_,{p:[3,52,31],f:[-.6,.1,.8],n:[-.1,1,0],d:.08,c:[1,-.6,0]},m),D:s(_,{p:[-1,57+13*l,31],f:[-.5,0,.85],n:[-.8,-.3,-.2],d:1,c:[1,-.3,0]},m),tete:[6-12*e(p,.7,.9)*m,0,6*m],dos:[4*l,0,0],saut:4*f(g(1,S(0,(p-.75)/.35))*v)}}},SeGratterLaTete:{duree:2.6,mot:"Je n'ai pas compris.",visage:p=>({moue:.5,fronce:.35,peine:.4,ouvert:y(p,.05)}),corps:p=>{let l=n(p,4)*1.6;return M(p,2.6,{tete:!0,p:[15+l,101,12],f:[-.7,.45,-.2],n:[-.5,-.85,0],d:[.2,.45,.45,.5,.5],c:[1,.1,0]},{tete:[4,-8,12],dos:[0,-4,3],bassin:[0,-.8,0]})}},AppelerAide:{duree:2.6,mot:"Tu peux m'aider ?",visage:p=>({peine:.6,hausse:.8,ouvert:y(p,.2)}),corps:p=>{let l=n(p,1.5);return E(p,2.6,{p:[31+l*6,96,12],f:[.25+l*.5,1,.1],n:[0,0,1],d:.04,c:[1,0,0]},{tete:[-6,0,0],dos:[-3,0,n(p,.75)*4],bassin:[0,b(l)*1.6-1,0]})}},CacheYeux:{duree:3,mot:"Je me cache !",visage:p=>{let l=t(p,1.7,1.9,2.3,2.5);return{sourire:.6+.4*l,hautG:1-l,hautD:1,ouvert:y(p,.1)}},corps:p=>{let l=t(p,0,.4,2.5,3),m=t(p,1.7,1.9,2.3,2.5),A={tete:!0,p:[6,87,33],f:[-.3,1,0],n:[0,0,-1],d:.03,c:[1,-.8,0]};return{D:s(_,A,l),G:s(_,s(A,{...A,p:[17,84,30],f:[.15,1,0]},m),l),tete:[9*l,-10*m,5*m],dos:[9*l,0,0],bassin:[0,-2.5*l,0]}}},Courir:{duree:2.4,mot:"Attrape-moi !",visage:p=>({...h,ouvert:y(p,.35)}),corps:p=>{let l=t(p,0,.3,2,2.4),m=n(p,2.5),A=T=>({p:[19,54+T*10,14+T*13],f:[-.15,.35+T*.3,.9],n:[-1,0,0],d:.85,c:[.5,-.6,-.9]});return{G:s(_,A(-m),l),D:s(_,A(m),l),tirG:[0,15*S(0,m)*l,7*m*l],tirD:[0,15*S(0,-m)*l,-7*m*l],piedG:18*S(0,-m)*l,piedD:18*S(0,m)*l,dos:[8*l,m*9*l,0],tete:[-6*l,-m*6*l,0],bassin:[0,(b(m)*2.2-1.5)*l,0]}}},Danser:{duree:3.2,mot:"On danse !",visage:{...d,ouvert:.5},corps:p=>{let l=t(p,0,.35,2.8,3.2),m=n(p,.94),A=i((m+1)/2),T=n(p,1.88),C={p:[31,100,13],f:[.4,1,.15],n:[-.3,0,1],d:u[0],c:[1,-.2,0]},I={p:[-7,42,28],f:[-.75,-.6,.3],n:[0,0,-1],d:u[0],c:[1,-.3,0]};return{D:s(_,s(I,C,A),l),G:s(_,r,l),dos:[0,m*-7*l,m*8*l],tete:[-6*A*l,-m*9*l,m*6*l],bassin:[-m*4*l,(b(T)*2-2)*l,0]}}},Sauter:{duree:2.6,mot:"Saute avec moi !",visage:{...d,ouvert:.65},corps:p=>{let l=t(p,.1,.35,2.2,2.6),m=(p-.2)*1.25,A=b(f(m*v))*l,T=i(A);return{mains:s(_,s({p:[24,42,14],f:[.2,-.9,.3],n:[-1,0,0],d:.2,c:[.6,-.4,-.7]},{p:[35,98,10],f:[.45,1,.05],n:[0,0,1],d:.03,c:[1,0,0]},T),l),tirG:[9*T,0,0],tirD:[9*T,0,0],saut:A*15,bassin:[0,-5*(1-A)*l,0],tete:[-7*T,0,0],dos:[6*(1-T)*l,0,0]}}},CordeASauter:{duree:2.8,mot:"La corde \xE0 sauter !",visage:{...h,ouvert:.4},corps:p=>{let l=t(p,0,.3,2.4,2.8),m=p*2*v*1.8,A=S(0,f(m));return{mains:s(_,{p:[33+x(m)*3,47+f(m)*4,15+x(m)*3],f:[.75,-.1,.6],n:[-.3,-.8,.3],d:.9,c:[.3,-.7,-.9]},l),saut:A*8*l,bassin:[0,-1.5*(1-A)*l,0],tete:[-3,0,0],dos:[2,0,0]}}},TirBasket:{duree:2.4,mot:"Et hop, panier !",visage:p=>({sourire:.5+.5*e(p,1.2,1.5),hausse:.6,ouvert:y(p,.1)+.3*e(p,1.2,1.4)}),corps:p=>{let l=t(p,0,.3,1.9,2.4),m=e(p,.55,.95),A=t(p,.2,.55,.6,.8),T=e(p,.88,1.02);return{D:s(_,s({p:[9,62,28],f:[-.1,.85,.3],n:[-.35,.2,1],d:.2,c:[.8,-1,0]},{p:[24,104,18],f:[0,1-1.3*T,.3+.8*T],n:[0,-.3-.6*T,1-.7*T],d:.12,c:[1,-.3,0]},m),l),G:s(_,s({p:[9,61,30],f:[-.1,1,.3],n:[-1,0,0],d:.15,c:[1,-.8,0]},{p:[31,88,20],f:[.1,1,.2],n:[-1,0,0],d:.1,c:[1,-.4,0]},m),l),saut:11*f(g(1,S(0,(p-.65)/.55))*v),bassin:[0,-6*A,0],tete:[-11*l,0,0],dos:[8*A-4*m*l,0,0]}}},Depart:{duree:3,mot:"\xC0 vos marques, pr\xEAts, partez !",visage:p=>({fronce:.5*(1-e(p,1.9,2.1)),sourire:.5+.5*e(p,1.9,2.1),ouvert:y(p,.15)}),corps:p=>{let l=t(p,0,.5,2.6,3),m=e(p,1.9,2.15),A=T=>({p:[18,T?58:48,T?28:-2],f:[-.1,T?.6:-.3,T?.7:-.6],n:[-1,0,0],d:.85,c:[.5,-.5,-.9]});return{G:s(_,s(A(!0),A(!1),m),l),D:s(_,s(A(!1),A(!0),m),l),tirG:[0,0,9*l],tirD:[0,13*m*l,(-9+20*m)*l],piedD:-14*(1-m)*l,dos:[(17-9*m)*l,0,0],tete:[(-13+6*m)*l,0,0],bassin:[0,(-7+6*m)*l,2*m]}}},MalAuVentre:{duree:2.8,mot:"J'ai mal au ventre\u2026",visage:p=>({peine:1,triste:.5,ouvert:y(p,.05),hautG:.35,hautD:.35}),corps:p=>{let l=n(p,.7);return E(p,2.8,{...o,p:[3,46,23]},{tete:[13,0,8+l*4],dos:[15,0,l*4],bassin:[l,-3,-2]})}},Respirer:{duree:4,mot:"Je respire, tout va bien.",visage:p=>{let l=t(p,.3,1.6,1.9,3.3);return{sourire:.7,hautG:.95*t(p,.4,.9,3.1,3.6),hautD:.95*t(p,.4,.9,3.1,3.6),rond:.6*t(p,1.9,2.2,3,3.3),ouvert:.2*t(p,1.9,2.2,3,3.3)+.05*l}},corps:p=>{let l=t(p,.3,1.7,1.9,3.5),m=t(p,0,.5,3.4,4);return{mains:s(_,{p:[12+12*l,41+33*l,27-6*l],f:[-.75+l*.5,.1,.6],n:[0,(l>.5&&p<1.9,1),0],d:.1,c:[1,-.6,-.2]},m),dos:[-6*l,0,0],tete:[-7*l,0,0],bassin:[0,1.6*l-.8,0]}}},Ecrire:{duree:3,mot:"J'\xE9cris mon pr\xE9nom.",visage:p=>({sourire:.5,langue:.5*t(p,.6,.9,2.2,2.5),ouvert:y(p,.05),hautG:.2,hautD:.2}),corps:p=>{let l=t(p,0,.4,2.5,3),m=p%1.5/1.5;return{G:s(_,{p:[4,50,30],f:[-.75,.2,.6],n:[-.1,.9,-.4],d:.08,c:[1,-.7,0]},l),D:s(_,{p:[5-m*8+4,57+n(p,3.2)*1.5,31],f:[-.55,-.45,.6],n:[-.6,-.3,-.5],d:[.55,.6,.7,.9,.95],c:[1,-.3,0]},l),tete:[15*l,-4*m,5*l],dos:[6*l,0,0]}}},CEstMoi:{duree:2.4,mot:"C'est moi qui l'ai fait !",visage:p=>({sourire:1,hausse:.5,ouvert:y(p,.15),hautG:.25,hautD:.25}),corps:p=>{let l=b(n(p,1))*t(p,.4,.6,1.6,1.9);return M(p,2.4,{p:[9,59,27-l*3],f:[-.95,.1,.2],n:[.05,-.95,-.2],d:[0,1,1,1,1],c:[1,0,0]},{tete:[-8,0,5],dos:[-7,0,0],bassin:[0,.6,1]})}},Lion:{duree:2.8,mot:"Grrr ! Je suis un lion !",visage:p=>({fronce:.8,etire:.6,ouvert:.35+.55*t(p,.4,.6,1.2,1.6)}),corps:p=>{let l=t(p,.3,.55,1.1,1.5),m=n(p,1.6);return E(p,2.8,{p:[19,74-m*2,27+l*8],f:[0,.85,.6],n:[0,-.5,1],d:[.4,.55,.55,.55,.55],c:[1,-.3,0]},{tete:[-7*l,0,m*5],dos:[9*l+3,m*5,0],bassin:[0,-3,2*l]})}},Singe:{duree:2.8,mot:"Ouh ouh, ah ah !",visage:p=>({rond:.6*S(0,n(p,1.2)),etire:.5*S(0,-n(p,1.2)),ouvert:.3+.35*b(n(p,2.4)),hausse:.8}),corps:p=>{let l=n(p,1.2),m=n(p,4)*2;return E(p,2.8,{p:[18,50+m,12],f:[-.7,.65,-.1],n:[-.8,-.2,-.4],d:.55,c:[1,.25,0]},{tete:[5,0,l*9],dos:[10,0,l*9],bassin:[l*3,-6+b(l)*2,0],saut:b(l)*3})}},Poule:{duree:2.8,mot:"Cot cot, codec !",visage:p=>({rond:.5,ouvert:.45*S(0,n(p,2.4)),hausse:.9}),corps:p=>{let l=n(p,2.2),m=S(0,n(p,1.1));return E(p,2.8,{p:[15+l*1.5,59+l*3,15],f:[-.75,-.1,.4],n:[-.4,-.8,-.2],d:.85,c:[1,.35+l*.7,-.2]},{tete:[-6+24*m,0,0],dos:[6+9*m,0,0],bassin:[0,-4-2*m,-1]})}},Grenouille:{duree:2.8,mot:"Co\xE2, co\xE2 !",visage:p=>({etire:.9,ouvert:.5*S(0,n(p,1.4)),hausse:.8}),corps:p=>{let l=t(p,0,.35,2.4,2.8),m=S(0,f((p-.35)*v*1.1)),A=m*m*l;return{mains:s(_,{p:[17+A*14,33+A*42,27-A*6],f:[.25,-.5+A*1.3,.8],n:[0,-.8+A*.4,.5],d:.03,c:[1,-.1,-.2]},l),tirG:[6*l,0,0],tirD:[6*l,0,0],bassin:[0,-13*(1-A)*l,-2*l],saut:17*A,dos:[15*(1-A)*l,0,0],tete:[-15*(1-A)*l,0,0]}}},Lapin:{duree:2.6,mot:"Hop hop, un petit lapin !",visage:p=>({...h,moue:.3*S(0,n(p,4)),ouvert:y(p,.1)}),corps:p=>{let l=b(n(p,1.1)),m=S(0,n(p,2.2));return E(p,2.6,{tete:!0,p:[9,109,10],f:[.12,1,-.05+m*.25],n:[0,0,1],d:[.9,m*.35,m*.35,.9,.9],c:[1,.1,0]},{saut:l*9,bassin:[0,-2*(1-l),0],tete:[0,0,n(p,1.1)*6]})}},Fantome:{duree:3,mot:"Bouh, un fant\xF4me !",visage:p=>({rond:.8,ouvert:.4+.3*n(p,1),hausse:1}),corps:p=>{let l=n(p,.67),m=n(p,1.33);return E(p,3,{p:[21,66+m*4,37],f:[.05,-.55+m*.35,.8],n:[0,-.8,-.55],d:.12,c:[1,0,0]},{tete:[-3,0,l*11],dos:[4,l*7,l*6],bassin:[l*4,m*1.4-1,0]})}},Magicien:{duree:2.8,mot:"Abracadabra !",visage:p=>({sourire:.7,hausse:.5+.5*e(p,1.4,1.6),fronce:.3*(1-e(p,1.3,1.5)),ouvert:y(p,.2)}),corps:p=>{let l=e(p,1.35,1.6),m=p*2*v*1.4,A=t(p,0,.35,2.3,2.8),T=[.6,.15,.9,1,1];return{D:s(_,s({p:[19+x(m)*6,76+f(m)*6,28],f:[-.2+x(m)*.3,.7+f(m)*.3,.6],n:[-.7,0,.4],d:T,c:[1,-.6,0]},{p:[13,70,39],f:[0,.15,1],n:[-.6,-.8,0],d:T,c:[1,-.6,0]},l),A),G:s(_,s(r,{...a,p:[35,74,16]},l),A),tete:[-3,-6*l,6*(1-l)],dos:[5*l,9*l,0],bassin:[0,-1.5,1.5*l]}}},ChefOrchestre:{duree:3.2,mot:"Et un, et deux, en musique !",visage:p=>({sourire:.8,hautG:.5,hautD:.5,ouvert:y(p,.1),hausse:.5}),corps:p=>{let l=t(p,0,.35,2.7,3.2),m=p*2*v*.94,A=f(m),T=b(x(m));return{mains:s(_,{p:[21+A*8,64+T*17,29],f:[-.2+A*.35,.65,.6],n:[-.3,-.8,.4],d:[.4,.2,.5,.5,.35],c:[1,-.4,0]},l),tete:[-3-5*T,0,A*7],dos:[2,0,A*5],bassin:[A*1.5,T-1,0]}}},Batterie:{duree:3,mot:"Boum, tchak, boum !",visage:p=>({...h,ouvert:.3+.3*b(n(p,1.9)),fronce:.2}),corps:p=>{let l=t(p,0,.3,2.6,3),m=n(p,1.9),A=t(p,2,2.15,2.25,2.5),T=(C,I)=>({p:[14+14*I,48+13*S(0,C)+30*I,32-5*I],f:[-.25+.6*I,.1+.5*S(0,C)+.3*I,.9],n:[-.3,-1,0],d:.85,c:[1,-.6,0]});return{G:s(_,T(m,0),l),D:s(_,T(-m,A),l),tete:[7+6*b(m)-9*A,0,0],dos:[6*l,m*4-6*A,0],bassin:[0,-5*l+b(m),0]}}},Nager:{duree:3,mot:"Je nage comme un poisson !",visage:p=>({sourire:.5,rond:.6*S(0,n(p,.8)),ouvert:.35*S(0,n(p,.8))+.1,joues:.4*S(0,-n(p,.8))}),corps:p=>{let l=t(p,0,.4,2.6,3),m=p*.8%1,A=m<.35?i(m/.35):1-i((m-.35)/.65),T=m<.35?0:f((m-.35)/.65*v);return{mains:s(_,{p:[4+32*T,61,23+17*A],f:[-.1+T*.9,.1,.9-T*.4],n:[.2,-.9+T*.3,-T*.7],d:.02,c:[1,-.2,-.3]},l),dos:[15*l,0,0],tete:[(-14+6*T)*l,0,0],bassin:[0,(-3+2*T)*l,-2*l]}}},Karate:{duree:2.8,mot:"Hi-ya ! Karat\xE9 !",visage:p=>({fronce:.7*(1-e(p,2,2.3)),sourire:.4+.5*e(p,2,2.3),ouvert:.75*t(p,.5,.65,.9,1.1)+.7*t(p,1.3,1.45,1.7,1.9)}),corps:p=>{let l=t(p,0,.3,2.3,2.8),m=t(p,.45,.6,.8,1.1),A=t(p,1.2,1.45,1.62,2),T={p:[10,62,27],f:[-.3,.9,.35],n:[-1,0,.1],d:1,c:[.8,-1,0]};return{D:s(_,s(T,{p:[3,66,43],f:[0,0,1],n:[0,-1,0],d:1,c:[1,-.6,0]},m),l),G:s(_,{...T,p:[9,55,24]},l),tirG:[3*l,0,6*l*(1-A)],tirD:[(4+3*A)*l,25*A,(-6+34*A)*l],piedD:25*A,dos:[4*m-13*A,15*m+5*A,0],tete:[6*A,-10*m,0],bassin:[-2.5*A,-4*l*(1-A),0]}}},Equilibre:{duree:3.4,mot:"Je tiens en \xE9quilibre.",visage:p=>({sourire:.6,hautG:.55,hautD:.55,ouvert:y(p,.05)}),corps:p=>{let l=t(p,.1,.9,2.7,3.3),m=n(p,.6)*l;return{mains:s(_,{p:[1.4,60,30],f:[0,.95,.3],n:[-1,0,0],d:0,c:[1,-.3,0]},l),tirD:[-6*l,18*l,4*l],piedD:-12*l,bassin:[2.6*l,0,0],dos:[0,0,2.5*m-2*l],tete:[-2,0,-2*m]}}},Elephant:{duree:2.8,mot:"Pou\xEAt ! Un \xE9l\xE9phant !",visage:p=>({joues:.6*t(p,.8,1,1.5,1.7),rond:.7,ouvert:y(p,.15),hausse:.6}),corps:p=>{let l=t(p,.7,1.05,1.6,2),m=n(p,.9),A=t(p,0,.35,2.3,2.8);return{D:s(_,s({p:[2+m*5,46,36],f:[-.15+m*.3,-.85,.4],n:[-.6,0,-.6],d:.3,c:[1,.2,.3]},{p:[4,97,35],f:[0,.85,.6],n:[-.6,-.3,.6],d:.3,c:[1,0,.3]},l),A),G:s(_,{p:[-7,61,27],f:[-.85,.35,.1],n:[0,-.2,-1],d:.3,c:[1,-.3,0]},A),tete:[6-16*l,0,m*4],dos:[7-10*l,0,m*5],bassin:[m*2,-2,0]}}}}}var ap=["BoireVerre","MangerCuillere","BrosserDents","SeCoiffer","NouerLacets","EnfilerSac","OuvrirPorte","FermerPorte","SAsseoir","SeRelever","MarcherSurPlace","Trottiner","MonterMarche","DescendreMarche","AttraperObjet","PoserObjet","RamasserObjet","PorterCarton","OuvrirLivre","TournerPage","TaperClavier","PrendrePhoto","EcrireTableau","EffacerTableau","LeverVerre","SecherMains","EcouterAttentif","SeConcentrer","Etonnement","Rassurer","EchangerObjet","Reverie"];function op({palier:i,onde:e,vers:t,monte:n,HANCHE:s,VENTRE:r,OUVERTE:a,DOIGTS:o,JOIE:c}){let{sin:u,cos:h,PI:d,max:f,min:x,abs:v}=Math,S={p:[22,34,13],f:[0,-1,.1],n:[-.6,0,-.8],d:.15,c:[1,-.4,0]},g=(l,m=[0,1,.1],A=[-.3,0,1],T=.15,C=[1,-.5,0])=>({p:l,f:m,n:A,d:T,c:C}),b=(l,m,A)=>t(S,A,i(l,0,.4,m-.46,m)),_=(l,m)=>i(l,.25,.7,m-.8,m-.12),y=l=>.22+.18*f(0,e(l,1.1)),M=l=>.15+.35*f(0,e(l,2.1)),E=(l,m,A,T,C)=>t(T,C,n(l,m,A)),p=(l,m,A=!1)=>{let T=2*d*l*(A?1.5:1),C=u(T),I=h(T),k=A?17:11,L=A?12:7,q=j=>[1.2*v(j),L*f(0,j),k*j];return{tirD:q(C),tirG:q(-C),D:g([23,40-2*I,16-7*C],[0,-.96,.28],[-1,0,0],.2),G:g([23,40+2*I,16+7*C],[0,-.96,.28],[-1,0,0],.2),bassin:[2*C,A?2*v(I)-1:.9*v(I)-1,0],dos:[A?9:2,5*C,2*C],tete:[-3,-3*C,1.5*C]}};return{BoireVerre:{duree:3.4,mot:"Boire un verre d\u2019eau",visage:l=>({sourire:.35,ronde:.4*i(l,.95,1.2,2,2.25),hautG:.6*i(l,1.1,1.2,1.5,1.7),hautD:.6*i(l,1.1,1.2,1.5,1.7)}),corps:l=>{let m=i(l,.5,1.1,2.1,2.8);return{D:b(l,3.4,E(l,.5,1.1,g([16,48,29],[0,1,.1],[-1,0,0],.78),g([7,72,34],[-.1,.95,.1],[-1,0,0],.8))),G:s,tete:[-10*m,0,2],dos:[-3*m,0,0]}}},MangerCuillere:{duree:3.3,mot:"Manger \xE0 la cuill\xE8re",visage:l=>({sourire:.55,ouvert:.75*i(l,.95,1.2,1.5,1.75),rond:.2}),corps:l=>{let m=i(l,.55,1.15,1.65,2.3);return{D:b(l,3.3,t(g([13,49,32],[-.2,.25,.9],[-1,0,0],.65),g([8,72,34],[-.5,.4,.7],[-.6,0,-.5],.65),m)),G:b(l,3.3,g([10,45,25],[.3,.15,.9],[0,1,0],.6)),tete:[7*m,0,-2],dos:[3*m,0,0]}}},BrosserDents:{duree:3.4,mot:"Se brosser les dents",visage:l=>({ouvert:.4,etire:.4,hausse:.4}),corps:l=>{let m=e(l,3);return{D:b(l,3.4,g([8+4*m,72+1.5*m,35],[-.6,.1,.7],[0,0,-1],.72)),G:s,tete:[2,0,3*m],dos:[3,0,0]}}},SeCoiffer:{duree:3.1,mot:"Se coiffer",visage:l=>({sourire:.65,hausse:.3}),corps:l=>{let m=(1+e(l,1.4))/2;return{D:b(l,3.1,{...g([20-7*m,94-9*m,17],[.4,.8,.2],[-.3,0,-1],.55),tete:!0}),G:s,tete:[2,0,-7],dos:[0,0,0]}}},NouerLacets:{duree:4.2,mot:"Nouer ses lacets",visage:{sourire:.35,fronce:.45},corps:l=>{let m=_(l,4.2),A=e(l,1.8)*m;return{mains:b(l,4.2,g([9+2*A,44-20*m,25+5*m],[.2,-.8,.4],[-1,0,.2],[.4,.4,.8,.8,.8])),dos:[29*m,0,0],tete:[18*m,0,0],bassin:[0,-14*m,4*m],tirG:[3,0,5*m]}}},EnfilerSac:{duree:3.5,mot:"Mettre son sac \xE0 dos",visage:l=>({sourire:.8,ouvert:y(l)}),corps:l=>{let m=_(l,3.5),A=e(l,1.6);return{mains:b(l,3.5,g([22,69+3*A,20],[0,1,.1],[-1,0,0],.7)),dos:[6*m,0,3*A*m],tete:[0,0,-4*A],bassin:[A*m,-2*m,0]}}},OuvrirPorte:{duree:3.2,mot:"Ouvrir une porte",visage:{sourire:.55,hausse:.3},corps:l=>{let m=i(l,.6,1.3,2.1,2.75);return{D:b(l,3.2,g([16+18*m,54,30-8*m],[.6,.1,.8],[-1,0,0],.85)),G:r,dos:[4,21*m,0],tete:[0,17*m,0],bassin:[-2*m,-1,0],tirD:[2,0,6*m]}}},FermerPorte:{duree:3.1,mot:"Fermer une porte",visage:{sourire:.4,ouvert:.14},corps:l=>{let m=i(l,.6,1.25,2.1,2.65);return{D:b(l,3.1,g([32-18*m,55,18+12*m],[.3,.1,.9],[-1,0,0],.8)),G:r,dos:[4,18*(1-m),0],tete:[0,15*(1-m),0],bassin:[2*m,-1,0]}}},SAsseoir:{duree:3.6,maintenirFin:!0,mot:"S\u2019asseoir sur une chaise",visage:{sourire:.55,ouvert:.1},corps:l=>{let m=n(l,.2,1.55);return{mains:t(S,g([16,45,30],[.4,-.3,.75],[0,-1,0],.2),m),bassin:[0,-22*m,-9*m],dos:[20*m,0,0],tete:[-8*m,0,0],tirD:[2,0,8*m],tirG:[2,0,8*m]}}},SeRelever:{duree:3.4,maintenirDebut:!0,mot:"Se relever",visage:l=>({sourire:.4+.5*n(l,1.4,2),ouvert:.2}),corps:l=>{let m=1-n(l,.4,1.65);return{mains:t(S,g([16,45,30],[.4,-.3,.75],[0,-1,0],.2),m),bassin:[0,-22*m,-9*m],dos:[20*m,0,0],tete:[-8*m,0,0],tirD:[2,0,8*m],tirG:[2,0,8*m]}}},MarcherSurPlace:{duree:4,boucle:!0,mot:"Marcher naturellement",visage:{sourire:.5,ouvert:.1},corps:l=>p(l,4)},Trottiner:{duree:4,boucle:!0,mot:"Trottiner",visage:{sourire:.75,ouvert:.4},corps:l=>p(l,4,!0)},MonterMarche:{duree:3.4,mot:"Monter une marche",visage:{sourire:.5,hausse:.45},corps:l=>{let m=i(l,.4,1,1.8,2.5),A=i(l,1.6,2.1,2.6,3.2);return{tirD:[3,10*m,13*m],tirG:[3,7*A,11*A],bassin:[-2*m+2*A,-3*m+3*A,0],D:b(l,3.4,g([25,48-7*m,16+9*m],[0,-.8,.5],[-1,0,0],.25)),G:b(l,3.4,g([25,48+6*m,16-8*m],[0,-.8,.5],[-1,0,0],.25)),dos:[7*m,0,0],tete:[2,0,0]}}},DescendreMarche:{duree:3.4,mot:"Descendre une marche",visage:{sourire:.4,hausse:.45},corps:l=>{let m=i(l,.4,1,1.8,2.5),A=i(l,1.6,2.1,2.6,3.2);return{tirD:[3,4*m,15*m],tirG:[3,5*A,12*A],bassin:[2*m-2*A,-7*m-3*A,0],mains:b(l,3.4,g([28,56,22],[.6,.1,.7],[0,1,0],.12)),dos:[10*m,0,0],tete:[8*m,0,0]}}},AttraperObjet:{duree:2.9,mot:"Attraper un objet",visage:l=>({sourire:.6,hausse:.7*n(l,.5,.75),ouvert:.15}),corps:l=>{let m=i(l,.35,.8,1.9,2.5);return{D:b(l,2.9,g([14,57,27+13*m],[.2,.1,.95],[-1,0,0],.15+.7*n(l,.85,1.1))),G:s,dos:[10*m,0,0],tete:[4*m,-6*m,0]}}},PoserObjet:{duree:3,mot:"Poser un objet",visage:{sourire:.55,ouvert:.13},corps:l=>{let m=_(l,3);return{mains:b(l,3,g([12,58-14*m,28+7*m],[.25,.1,.9],[0,1,0],.8-.6*n(l,1.45,1.8))),dos:[12*m,0,0],bassin:[0,-3*m,0],tete:[8*m,0,0]}}},RamasserObjet:{duree:3.8,mot:"Ramasser un objet",visage:{sourire:.5,fronce:.25},corps:l=>{let m=i(l,.35,1.2,1.9,3.15);return{D:b(l,3.8,g([10,43-18*m,29+4*m],[0,-.9,.2],[0,0,-1],.25+.55*n(l,1.25,1.65))),G:b(l,3.8,g([25,49-4*m,24],[.2,.1,.8],[0,1,0],.2)),bassin:[-2*m,-17*m,3*m],dos:[33*m,0,-3*m],tete:[12*m,0,0]}}},PorterCarton:{duree:4,boucle:!0,mot:"Porter un carton",visage:l=>({sourire:.3,ouvert:y(l),fronce:.2}),corps:l=>{let m=e(l,1);return{mains:g([14,51+1.3*m,30],[.2,.1,.9],[0,1,0],.7),bassin:[m,-2+.5*v(m),0],dos:[5,0,2*m],tete:[-2,0,0]}}},OuvrirLivre:{duree:3.2,mot:"Ouvrir un livre",visage:l=>({sourire:.65,hausse:.5,ouvert:y(l)}),corps:l=>{let m=i(l,.5,1.05,2.4,2.95);return{mains:b(l,3.2,g([4+12*m,53,30],[.4,.1,.85],[0,1,0],.4)),tete:[14*m,0,0],dos:[7*m,0,0]}}},TournerPage:{duree:3.3,mot:"Tourner une page",visage:{sourire:.5,hausse:.3},corps:l=>{let m=i(l,.5,1.2,1.8,2.5);return{D:b(l,3.3,g([9-5*m,57+9*m,31],[-.4,.4,.8],[0,-1,0],[.4,.2,.6,.7,.7])),G:b(l,3.3,g([13,51,28],[.4,.1,.85],[0,1,0],.6)),tete:[13,0,3*m],dos:[7,0,0]}}},TaperClavier:{duree:4,boucle:!0,mot:"Taper au clavier",visage:l=>({sourire:.4,ouvert:.08,fronce:.3}),corps:l=>{let m=e(l,3.75),A=e(l,3.75,.4),T=C=>g([11,51+1.5*C,33],[.1,-.35,.9],[0,-1,0],[.1,.25+.2*C,.25-.2*C,.35,.5]);return{D:T(m),G:T(A),dos:[7,0,0],tete:[11,0,1.8*e(l,.5)],bassin:[0,-2,0]}}},PrendrePhoto:{duree:3.3,mot:"Prendre une photo",visage:l=>({sourire:.45,hausse:.75,hautG:.7*i(l,1.25,1.4,1.6,1.75)}),corps:l=>{let m=_(l,3.3);return{mains:b(l,3.3,g([9,55+19*m,34],[.2,1,.1],[-1,0,0],[.35,.2,.7,.7,.7])),tete:[0,-3,3*m],dos:[2,0,0]}}},EcrireTableau:{duree:4,mot:"\xC9crire au tableau",visage:l=>({sourire:.55,ouvert:M(l),hausse:.3}),corps:l=>{let m=e(l,1.8);return{D:b(l,4,g([24+6*e(l,.65),69+5*m,30],[.35,.7,.4],[-1,0,0],[.5,.25,.85,.85,.85])),G:s,tete:[0,-8,3*m],dos:[0,-8,0]}}},EffacerTableau:{duree:3.6,mot:"Effacer le tableau",visage:l=>({sourire:.55,ouvert:y(l)}),corps:l=>{let m=e(l,1.6);return{D:b(l,3.6,g([24+8*m,76+4*e(l,1.1),29],[.2,.9,.15],[0,0,1],.55)),G:s,tete:[-2,-7,4*m],dos:[0,-8,5*m]}}},LeverVerre:{duree:3.2,mot:"Lever son verre",visage:l=>({...c,ouvert:M(l)}),corps:l=>{let m=_(l,3.2);return{D:b(l,3.2,g([17,55+20*m,32],[.1,1,0],[-1,0,0],.78)),G:s,tete:[-3*m,0,5],dos:[-2*m,0,0]}}},SecherMains:{duree:3.2,mot:"Se s\xE9cher les mains",visage:l=>({sourire:.7,ouvert:y(l)}),corps:l=>{let m=e(l,2.4);return{D:b(l,3.2,g([9+5*m,49,30],[.6,.1,.8],[0,-1,0],.6)),G:b(l,3.2,g([9-5*m,47,30],[.6,.1,.8],[0,1,0],.3)),tete:[7,0,0],dos:[5,0,0]}}},EcouterAttentif:{duree:4,boucle:!0,mot:"\xC9couter attentivement",visage:l=>({sourire:.35,hausse:.6,ouvert:.06,hautD:.2*f(0,e(l,.5))}),corps:l=>({D:S,G:g([19,76,15],[.1,.9,.1],[0,0,1],.1),tete:[2+3*e(l,.5),0,8],dos:[0,0,2],bassin:[.6*e(l,.5),-1,0]})},SeConcentrer:{duree:4,boucle:!0,mot:"Se concentrer",visage:l=>({fronce:.45,peine:.2,moue:.2,ouvert:.08,sourire:.1}),corps:l=>({D:{...g([9,70,30],[-.3,.7,.5],[0,0,-1],[.2,.25,.9,.9,.9]),tete:!0},G:s,tete:[9,4*e(l,.5),4],dos:[4,0,0]})},Etonnement:{duree:2.7,mot:"\xCAtre \xE9tonn\xE9",visage:l=>{let m=i(l,.3,.6,1.7,2.35);return{hausse:.7*m,ouvert:.48*m,rond:.36*m,sourire:.2*(1-m)}},corps:l=>{let m=_(l,2.7);return{mains:b(l,2.7,g([25,73,28],[.4,.85,.2],[0,0,1],.08)),tete:[-9*m,0,3],dos:[-8*m,0,0],bassin:[0,2*m,-2*m]}}},Rassurer:{duree:3.6,mot:"Rassurer un ami",visage:l=>({sourire:.8,peine:.3,ouvert:M(l)}),corps:l=>{let m=_(l,3.6);return{D:b(l,3.6,g([14,55+6*m,36],[.2,.25,.9],[0,1,0],.08)),G:b(l,3.6,g([8,54,26],[-.7,.1,.4],[0,0,-1],.1)),tete:[5,0,-7*m],dos:[4*m,0,0]}}},EchangerObjet:{duree:3.4,mot:"Donner ou recevoir un objet",visage:l=>({sourire:.7,ouvert:M(l)}),corps:l=>{let m=_(l,3.4);return{mains:b(l,3.4,g([10,53+4*m,27+12*m],[.2,.15,.9],[0,1,0],.55-.35*n(l,1.45,1.8))),tete:[4*m,0,3],dos:[7*m,0,0],bassin:[0,-1,2*m]}}},Reverie:{duree:4,boucle:!0,mot:"R\xEAvasser doucement",visage:l=>({sourire:.4,hausse:.35,ouvert:.07,hautG:.5*f(0,e(l,.5)),hautD:.5*f(0,e(l,.5))}),corps:l=>({D:S,G:s,tete:[-9,11*e(l,.25),5*e(l,.25,.25)],dos:[-2,0,2*e(l,.25)],bassin:[.6*e(l,.25),-.7,0]})}}}var XM=["Fouetter","Melanger","Gouter","LaverMains","PlanterGraine","Arroser","ObserverLoupe","ObserverCiel","Mesurer","Peindre","DecouperPapier","ClapCinema","PresenterProjet","Filmer","SaluerPublic","RespirerCalme",...ap];function cp({palier:i,onde:e,vers:t,monte:n,HANCHE:s,VENTRE:r,OUVERTE:a,DOIGTS:o,JOIE:c}){let{sin:u,cos:h,PI:d,max:f,min:x,abs:v}=Math,S={p:[23,34,13],f:[0,-1,.1],n:[-.6,0,-.8],d:.15,c:[1,-.4,0]},g=(y,M,E)=>t(S,E,i(y,0,.42,M-.48,M)),b=(y,M=[0,1,.1],E=[-.3,0,1],p=.15,l=[1,-.5,0])=>({p:y,f:M,n:E,d:p,c:l}),_=y=>.25+.3*f(0,e(y,2.4));return{...op({palier:i,onde:e,vers:t,monte:n,HANCHE:s,VENTRE:r,OUVERTE:a,DOIGTS:o,JOIE:c}),Fouetter:{duree:3.2,mot:"Fouetter la p\xE2te",visage:y=>({sourire:.65,ouvert:_(y),hausse:.4}),corps:y=>{let M=y*d*3.4;return{D:g(y,3.2,b([14+4*u(M),49+2*h(M),29+3*h(M)],[0,-.9,.35],[-1,0,0],.72)),G:g(y,3.2,b([9,47,26],[.4,.15,.8],[0,1,0],.65)),tete:[12,0,e(y,1.7)*3],dos:[8,0,0]}}},Melanger:{duree:3.4,mot:"M\xE9langer d\xE9licatement",visage:y=>({sourire:.7,ouvert:_(y)}),corps:y=>{let M=y*d*1.7;return{D:g(y,3.4,b([13+6*u(M),50+3*h(M),29+5*h(M)],[-.3,-.65,.4],[-1,0,.2],.65)),G:g(y,3.4,b([9,47,27],[.6,0,.8],[0,1,0],.6)),tete:[10,0,3],dos:[6,0,u(M)*3]}}},Gouter:{duree:3,mot:"Go\xFBter et sourire",visage:y=>({sourire:.65+.35*n(y,1.8,2.1),ouvert:.5*i(y,.9,1.1,1.45,1.7),rond:.2,hausse:n(y,1.7,2)}),corps:y=>{let M=t(b([15,48,30],[0,1,0],[-1,0,0],.8),b([8,72,35],[-.65,.4,.6],[-.5,0,-.7],.78),i(y,.5,1,1.6,2.2));return{D:g(y,3,M),G:s,tete:[5,0,-4],dos:[2,0,0]}}},LaverMains:{duree:3.3,mot:"Se laver les mains",visage:y=>({sourire:.8,ouvert:_(y)}),corps:y=>{let M=e(y,2.2);return{D:g(y,3.3,b([3+2*M,50,31],[.6,.1,.75],[0,-1,0],.12)),G:g(y,3.3,b([3-2*M,47.5,31],[.6,.1,.75],[0,1,0],.12)),tete:[9,0,0],dos:[5,0,0]}}},PlanterGraine:{duree:3.4,mot:"Planter une graine",visage:{sourire:.8,hausse:.3},corps:y=>{let M=i(y,.4,1,2.1,2.9);return{D:g(y,3.4,b([8,44-17*M,32],[0,-.9,.2],[0,0,1],[.3,.3,.85,.85,.85])),G:g(y,3.4,b([14,47,23],[.5,.3,.6],[0,1,0],.25)),bassin:[0,-9*M,0],dos:[20*M,0,0],tete:[13*M,0,0]}}},Arroser:{duree:3.4,mot:"Arroser la plante",visage:y=>({sourire:.75,ouvert:_(y)}),corps:y=>{let M=i(y,.5,1,2.35,2.9);return{D:g(y,3.4,b([24,54,30+5*M],[.3,-.66-.2*M,.54],[-1,0,0],.78)),G:g(y,3.4,b([9,52,29],[0,.1,.9],[0,1,0],.75)),dos:[8*M,10*M,0],tete:[8*M,0,-5]}}},ObserverLoupe:{duree:3,mot:"Observer \xE0 la loupe",visage:y=>({hausse:.75,sourire:.4,ouvert:.2,hautD:.2*i(y,.6,.9,1.9,2.3)}),corps:y=>{let M=i(y,.4,.85,2.1,2.65);return{D:g(y,3,b([15,68+10*M,36],[-.25,.8,.2],[-1,0,0],.8)),G:s,tete:[8,-9*M,6*M],dos:[4*M,0,0]}}},ObserverCiel:{duree:3.2,mot:"Observer le ciel",visage:y=>({hausse:.8,ouvert:.2+.2*n(y,.8,1.1),sourire:.6}),corps:y=>{let M=i(y,.25,.7,2.5,3.1);return{D:g(y,3.2,b([18,86,26],[.04,1,.1],[0,0,1],o[0])),G:s,tete:[-17*M,-9*M,3],dos:[-7*M,0,0]}}},Mesurer:{duree:3.2,mot:"Mesurer une longueur",visage:y=>({sourire:.7,ouvert:_(y)}),corps:y=>{let M=i(y,.5,1,2.4,2.95);return{mains:g(y,3.2,b([8+19*M,58,27],[0,1,0],[-1,0,0],[.5,.3,.9,.9,.9])),tete:[5,0,e(y,.8)*5],dos:[2,0,0]}}},Peindre:{duree:3.6,mot:"Peindre un dessin",visage:y=>({sourire:.75,ouvert:.2,hausse:.4}),corps:y=>{let M=y*d*2;return{D:g(y,3.6,b([20+5*u(M),68+9*h(M),33],[.4,.65,.25],[-1,0,0],[.5,.3,.85,.85,.85])),G:g(y,3.6,b([11,51,26],[.2,.3,.8],[0,1,0],.6)),tete:[4,-7,u(M)*4],dos:[2,0,0]}}},DecouperPapier:{duree:3.2,mot:"D\xE9couper du papier",visage:{sourire:.65,hausse:.35},corps:y=>{let M=.5+.5*e(y,2.1);return{D:g(y,3.2,b([10+6*(y/3.2),53,30],[-.3,.1,.9],[-1,0,0],[.15,M,1,1,1])),G:g(y,3.2,b([8,50,26],[.2,.3,.8],[0,1,0],.5)),tete:[13,0,0],dos:[8,0,0]}}},ClapCinema:{duree:2.8,mot:"Clap, action !",visage:y=>({sourire:.85,hausse:.6,ouvert:_(y)}),corps:y=>{let M=i(y,.35,.7,1.15,1.4);return{D:g(y,2.8,b([7,64+12*M,30],[.4,.25,.9],[0,-1,0],.08)),G:g(y,2.8,b([8,62,29],[.4,.1,.9],[0,1,0],.12)),tete:[-2,0,4],dos:[0,0,0]}}},PresenterProjet:{duree:3.8,mot:"Pr\xE9senter mon projet",visage:y=>({...c,ouvert:_(y),hausse:.55}),corps:y=>{let M=i(y,.4,.85,2.7,3.55);return{D:g(y,3.8,t(r,a,M)),G:g(y,3.8,b([26,59+3*e(y,.7),25],[.8,.15,.25],[0,1,.3],.1)),tete:[-1,e(y,.45)*9,3],dos:[0,0,e(y,.45)*3]}}},Filmer:{duree:3.2,mot:"Cadrer une vid\xE9o",visage:y=>({sourire:.55,hausse:.7,hautG:.6*i(y,.9,1.15,1.65,1.9)}),corps:y=>{let M=i(y,.4,.8,2.4,2.9);return{mains:g(y,3.2,b([12,58+14*M,35],[0,1,.1],[-1,0,0],[.15,.1,.85,.85,.85])),tete:[0,0,e(y,.5)*4],dos:[3,0,0]}}},SaluerPublic:{duree:3.2,mot:"Saluer le public",visage:y=>({...c,ouvert:_(y)}),corps:y=>{let M=i(y,.5,1.1,1.9,2.6);return{D:g(y,3.2,b([8,58,29],[-.6,.2,.6],[0,0,-1],.05)),G:g(y,3.2,a),tete:[16*M,0,0],dos:[25*M,0,0],bassin:[0,-3*M,0]}}},RespirerCalme:{duree:4.4,mot:"Respirer pour se concentrer",visage:y=>({sourire:.3,ouvert:.06,rond:.15,hautG:.7*i(y,.6,1,3.2,3.8),hautD:.7*i(y,.6,1,3.2,3.8)}),corps:y=>{let M=u(d*y/4.4);return{mains:g(y,4.4,b([10,42+7*M,25],[-.7,.3,.55],[0,0,-1],.08)),tete:[-3*M,0,0],dos:[-5*M,0,0],bassin:[0,M*2,0]}}}}}var Gs=i=>new F(...i),{sin:vi,cos:dp,PI:nn,max:jn,min:Kn,abs:Hs}=Math,Hr=i=>{let e=Kn(1,jn(0,i));return e*e*(3-2*e)},Rn=(i,e,t)=>Hr((i-e)/(t-e)),it=(i,e,t,n,s)=>Rn(i,e,t)*(1-Rn(i,n,s)),Ve=(i,e,t=0)=>vi((i*e+t)*2*nn),ev=(i,e,t)=>Array.isArray(i)?i.map((n,s)=>n+(e[s]-n)*t):i+(e-i)*t,tv=i=>Array.isArray(i)?i:[i,i,i,i,i],Tt=(i,e,t)=>({de:i,a:e,k:t}),nv=[.6,-1,-.5],Ft={p:[19,40,13],f:[-.6,-.6,.45],n:[-.8,0,-.5],d:.35,c:[1,.1,-.5]},Za={p:[27,88,12],f:[.05,1,.1],n:[-.4,0,1],d:1,c:[1,-.4,.1]},$a={p:[38,63,17],f:[1,.1,.35],n:[-.1,.75,.65],d:[0,.05,.1,.15,.2],c:[.2,-1,-.3]},_n={p:[7,47,23],f:[-1,.1,.1],n:[0,.1,-1],d:.2,c:[1,-.3,.2]},Vs=[[1,0,1,1,1],[1,0,0,1,1],[0,0,0,1,1],[1,0,0,0,0],[0,0,0,0,0]],sl={sourire:1,ouvert:.8,basG:.68,basD:.68,hautG:.36,hautD:.36,hausse:.4},Ws={sourire:1,ouvert:.65,hausse:.5},as={LeverLesBras:{duree:2.6,visage:Ws,corps:i=>{let e=it(i,0,.45,2.1,2.6),t=Ve(i,1.6);return{mains:Tt($a,{p:[27+t*2,101,9],f:[.35+t*.15,1,.05],n:[-.1,0,1],d:.05,c:[1,0,-.2]},e),tete:[-8*e,0,t*4],dos:[-5*e,0,t*3],bassin:[0,-1.5+Hs(t)*2,0]}}},LeverLaMain:{duree:2.8,visage:{sourire:.8,hausse:.8,ouvert:.25},corps:i=>{let e=it(i,0,.4,2.3,2.8),t=Ve(i,2.2)*e;return{D:Tt(_n,{p:[24+t*2.5,99,10],f:[.05,1,.1+t*.1],n:[0,0,1],d:[.3,0,0,.05,.1],c:[1,0,0]},e),G:Ft,tete:[-6*e,0,5*e],dos:[-2,0,7*e],bassin:[0,Hs(t)*1.2,0]}}},Applaudir:{duree:2.4,visage:i=>({...Ws,basG:.3,basD:.3,ouvert:.5+.2*Ve(i,1.25)}),corps:i=>{let e=(1-dp(i*2*nn*3.75))/2,t=Ve(i,1.25);return{mains:{p:[2.6+e*9,60+e*1.5,31],f:[.1+e*.25,.75,.65],n:[-1,0,.12*e],d:[.05,.05,.05,.08,.1],c:[1,-.7,0]},tete:[3,0,t*6],dos:[2,0,t*3],bassin:[t*1.2,Hs(t)*.8-.8,0]}}},Grimace:{duree:3,visage:i=>({ouvert:.55,langue:.85+.15*Ve(i,3),sourire:.5,hautG:.55,basD:.25,fronce:.3,hausse:.3}),corps:i=>{let e=it(i,0,.35,2.6,3),t=Ve(i,1.33),n=[0,1,2,3].map(s=>.25+.25*Ve(i,2.7,s*.17));return{mains:Tt(_n,{tete:!0,p:[27,90,9],f:[.55,.85,.15],n:[.05,-.1,1],d:[0,...n],c:[1,-.3,0]},e),tete:[4,0,t*11*e],dos:[6*e,0,-t*4*e],bassin:[t*1.5,-1,0]}}},GrimaceJoues:{duree:2.8,visage:i=>{let e=it(i,.3,.7,2.2,2.6);return{etire:e,ouvert:.35*e,langue:.7*e,moue:.5*Ve(i,1.4)*e,hautG:.75*e,hautD:.75*e,basG:.1*e,basD:.1*e,peine:.6*e}},corps:i=>{let e=it(i,0,.5,2.3,2.8),t=Ve(i,1.4)*e,n=Rn(i,.4,.8)*(1-Rn(i,2.1,2.4));return{mains:Tt(_n,{tete:!0,p:[17+n*3,72,25-n*3],f:[-.45,.8,.1],n:[-.6,.1,-.8],d:[.2,.25,.5,.8,.9],c:[1,-.6,0]},e),tete:[5*e,t*6,t*6],dos:[5*e,0,0]}}},JouesGonflees:{duree:2.6,visage:i=>{let e=it(i,.1,.9,1.7,1.85),t=it(i,1.75,1.9,2.2,2.5);return{joues:e,hausse:e*.8,rond:t,ouvert:t*.4,basG:t*.5,basD:t*.5}},corps:i=>{let e=it(i,0,.8,1.7,1.9);return{mains:Ft,tete:[-4*e+8*it(i,1.75,1.9,2.1,2.5),0,0],dos:[-5*e,0,0],bassin:[0,1.2*e-1,0]}}},PresenterAGauche:{duree:3.2,boucle:!0,visage:{sourire:1,ouvert:.25,hausse:.4},corps:i=>lp("G","D",Ve(i,1/3.2),Ve(i,1/1.6))},PresenterADroite:{duree:3.2,boucle:!0,visage:{sourire:1,ouvert:.25,hausse:.4},corps:i=>lp("D","G",Ve(i,1/3.2),Ve(i,1/1.6))},PresenterEcran:{duree:3,boucle:!0,visage:{sourire:1,ouvert:.3,hausse:.6},corps:i=>{let e=Ve(i,.3333333333333333);return{mains:{p:[35,78+e,12],f:[.75,.75,.1],n:[-.55,.45,.7],d:[0,.03,.06,.1,.15],c:[.6,-1,0]},tete:[-9+e*2,0,e*3],dos:[-4,0,e*1.5]}}},MontrerEnHaut:{duree:2.6,visage:{sourire:.8,hausse:.8,ouvert:.35},corps:i=>{let e=it(i,0,.4,2.1,2.6),t=Ve(i,2)*e;return{D:Tt(_n,{p:[28,92+t*2,13],f:[.05,1,.1],n:[-.3,0,1],d:Vs[0],c:[1,-.3,0]},e),G:Ft,tete:[-12*e,-8*e,0],dos:[-3*e,0,0]}}},MontrerEnBas:{duree:2.6,visage:{sourire:.8,hausse:.3,ouvert:.3},corps:i=>{let e=it(i,0,.4,2.1,2.6),t=Ve(i,2)*e;return{D:Tt(_n,{p:[13,45-t*2,33],f:[-.15,-.75,.6],n:[-.2,-.6,-.75],d:Vs[0],c:[1,-.1,-.3]},e),G:Ft,tete:[13*e,0,4*e],dos:[9*e,0,0]}}},PouceLeve:{duree:2.4,visage:i=>({sourire:1,ouvert:.2,hautG:it(i,.6,.72,1.1,1.25),basG:.3*it(i,.6,.72,1.1,1.25)}),corps:i=>{let e=it(i,0,.4,1.9,2.4),t=vi(Kn(1,jn(0,(i-.35)/.4))*nn);return{D:Tt(_n,{p:[15,64+t*2,34+t*2],f:[-.45,.05,.9],n:[-.95,0,-.35],d:[0,1,1,1,1],c:[1,-.8,-.2]},e),G:Ft,tete:[2,0,7*e],dos:[3*e,0,0]}}},DeuxPouces:{duree:2.4,visage:{...sl,ouvert:.45},corps:i=>{let e=it(i,0,.4,1.9,2.4),t=Hs(Ve(i,1))*e;return{mains:Tt(_n,{p:[15,63+t*3,33],f:[-.45,.05,.9],n:[-.95,0,-.35],d:[0,1,1,1,1],c:[1,-.8,-.2]},e),tete:[-3,0,0],bassin:[0,t*2-1.5,0]}}},Compter:{duree:4.4,visage:i=>({sourire:.7,hausse:.4,ouvert:.15+.4*jn(0,Ve(i,1/.75,-.1))}),corps:i=>{let e=it(i,0,.35,3.95,4.4),t=Kn(4,jn(0,(i-.35)/.75)),n=Math.floor(t),s=ev(Vs[jn(0,n-1)],Vs[n],Rn(t-n,0,.22));return{D:Tt(_n,{p:[32,77+1.6*vi(Kn(1,(t-n)/.3)*nn),24],f:[.05,1,.05],n:[-.1,0,1],d:s,c:[1,-.8,0]},e),G:Ft,tete:[0,-9*e,4*e]}}},Idee:{duree:2.6,visage:i=>{let e=Rn(i,.5,.7);return{moue:.5*(1-e),hausse:e,ouvert:.6*e,sourire:.8*e,fronce:.4*(1-e)}},corps:i=>{let e=Rn(i,.4,.65)*(1-Rn(i,2.2,2.6)),t=vi(Kn(1,jn(0,(i-.45)/.45))*nn);return{D:Tt({tete:!0,p:[5,66,30],f:[-.5,.75,.1],n:[0,.4,-.9],d:[0,.3,.8,.9,.9],c:[1,-1,0]},{p:[28,90,15],f:[0,1,.1],n:[-.3,0,1],d:Vs[0],c:[1,-.4,0]},e),G:Ft,tete:[-6*e,-6,6-6*e],bassin:[0,3*t-1,0],saut:t*5}}},Surpris:{duree:2.4,visage:i=>{let e=it(i,.05,.25,1.9,2.3);return{rond:.9*e,ouvert:.65*e,hausse:e}},corps:i=>{let e=it(i,0,.3,1.9,2.4),t=vi(Kn(1,i/.4)*nn);return{mains:Tt(_n,{tete:!0,p:[20.5,73,20],f:[-.2,.95,.1],n:[-.8,0,-.55],d:.12,c:[1,-.8,0]},e),tete:[-5*e,0,0],dos:[-7*e,0,0],bassin:[0,t*2-.5,-1.5*e],saut:t*6}}},Rire:{duree:2.8,visage:i=>({...sl,ouvert:.75+.25*Ve(i,5)}),corps:i=>{let e=Hs(Ve(i,2.5)),t=Ve(i,.36);return{mains:{..._n,p:[6,47+e,24]},tete:[-10+e*5,0,t*8],dos:[-7+e*5,0,t*4],bassin:[0,e*1.4-1.6,0]}}},Chatouilles:{duree:2.4,visage:i=>({...sl,ouvert:.8+.2*Ve(i,6),peine:.4}),corps:i=>{let e=it(i,0,.25,2,2.4),t=Ve(i,2.5)*e;return{mains:{p:[12,52,22],f:[-.75,-.35,.3],n:[-.6,0,-.8],d:.6,c:[.3,-1,.1]},tete:[4-8*e,0,t*12],dos:[7*e,t*8,-t*9],bassin:[t*2.5,-2*e+Hs(t),0]}}},Coeur:{duree:2.8,visage:{sourire:1,ouvert:.2,basG:.45,basD:.45,hausse:.3},corps:i=>{let e=it(i,0,.5,2.3,2.8),t=Ve(i,1.4);return{mains:Tt(_n,{p:[6,59+t*.8,35],f:[-.4,.88,.2],n:[-.75,-.55,0],d:[0,.62,.66,.7,.75],c:[1,-.5,0]},e),tete:[3,0,t*6],dos:[0,0,t*3]}}},Bisou:{duree:2.6,visage:i=>{let e=it(i,.3,.5,.95,1.15),t=Rn(i,1.1,1.4);return{rond:e,hautG:e,hautD:e,sourire:t,basG:.4*t,basD:.4*t}},corps:i=>{let e=it(i,0,.45,2.2,2.6),t=Rn(i,.95,1.75);return{D:Tt(_n,Tt({tete:!0,p:[3,71,32],f:[-.25,.95,.1],n:[0,0,-1],d:.1,c:[1,-.8,0]},{p:[20,68,36],f:[.2,.35,.95],n:[-.1,1,-.3],d:.05,c:[.8,-1,0]},t),e),G:Ft,tete:[5*(1-t),0,6*t],dos:[5*t,0,0]}}},Chut:{duree:2.4,visage:{rond:.75,hausse:.5},corps:i=>{let e=it(i,0,.4,1.9,2.4);return{D:Tt(_n,{tete:!0,p:[2.6,67.5,34.5],f:[-.12,1,-.05],n:[-.85,0,-.45],d:[.7,0,1,1,1],c:[1,-.9,0]},e),G:Ft,tete:[6*e,0,5*e],dos:[8*e,0,0],bassin:[0,-1.5*e,0]}}},Reflechir:{duree:3.2,boucle:!0,visage:i=>({moue:.6,hausse:.35,fronce:.35,hautG:.15+.1*Ve(i,1/3.2),hautD:.15}),corps:i=>{let e=Ve(i,.3125);return{D:{tete:!0,p:[4.5,66,30],f:[-.5,.75,.1],n:[0,.45,-.9],d:[0,.25+.15*jn(0,Ve(i,1/.8)),.8,.9,.9],c:[1,-1,0]},G:{p:[-2,47,22],f:[-1,.1,.1],n:[0,0,-1],d:.3,c:[1,-.6,0]},tete:[-7,10+e*5,8],dos:[-2,0,2*e]}}},Triste:{duree:3.6,boucle:!0,visage:{triste:1,peine:1,hautG:.35,hautD:.35},corps:i=>{let e=Ve(i,.2777777777777778);return{mains:{p:[15,31,19],f:[-.1,-1,.1],n:[-1,0,0],d:.4},tete:[17+e*2,0,Ve(i,1/3.6,.25)*4],dos:[11+e,0,0],bassin:[0,-1.5,0]}}},Fache:{duree:2,boucle:!0,visage:{fronce:1,triste:.7,hautG:.22,hautD:.22},corps:i=>{let e=jn(0,Ve(i,1.5));return{G:{p:[-6,53,25],f:[-1,.25,-.1],n:[0,-.2,-1],d:.3,c:[1,-.7,.2]},D:{p:[-6,49,29],f:[-1,.2,-.2],n:[0,-.2,-1],d:.3,c:[1,-.8,.3]},tete:[5,14,4],dos:[-4,0,0],piedD:e*14}}},Fort:{duree:2.6,visage:{sourire:.8,etire:.5,ouvert:.15,fronce:.5},corps:i=>{let e=it(i,0,.45,2.1,2.6),t=Ve(i,1.5)*e;return{mains:Tt(Ft,{...Za,p:[30-t*1.5,82+t,13],n:[-.8,0,.3],f:[-.25,1,0]},e),tete:[-3,Ve(i,.4)*14*e,0],dos:[-5*e,0,0]}}},Hourra:{duree:2.4,visage:Ws,corps:i=>{let e=Hs(Ve(i,.83)),t=it(i,0,.3,2,2.4);return{G:Tt(Ft,{...Za,p:[23,95+7*e,9]},t),D:Tt(Ft,{...Za,p:[23,102-5*e,9]},t),tete:[-8*t,0,0],dos:[-3*t,0,0],bassin:[0,-3*(1-e)*t,0],saut:e*13*t}}},Reverence:{duree:3,visage:i=>{let e=it(i,.5,.9,1.7,2.1);return{sourire:1,hautG:e,hautD:e}},corps:i=>{let e=it(i,.4,1.05,1.7,2.4),t=it(i,0,.5,2.4,3);return{D:Tt($a,{p:[-3,48,24],f:[-1,.1,0],n:[0,0,-1],d:.15,c:[1,-.5,0]},t),G:Tt(Ft,{p:[33,60,-3],f:[.95,.2,-.35],n:[-.1,.8,.5],d:.1,c:[.5,-1,-.5]},t),tete:[12*e,0,0],dos:[38*e,0,0],bassin:[0,-2*e,-5*e]}}},Bailler:{duree:3.4,visage:i=>{let e=it(i,.3,1,2.2,2.8);return{ouvert:e,rond:.45*e,hautG:e,hautD:e,peine:.5*e,langue:0}},corps:i=>{let e=it(i,.1,1,2.3,3.2);return{G:Tt(Ft,{...Za,p:[29,92,2],f:[.3,1,-.2]},e),D:Tt(Ft,{tete:!0,p:[6,73,36],f:[-.75,.6,0],n:[-.1,0,-1],d:.15,c:[1,-.6,0]},e),tete:[-12*e,0,5*e],dos:[-8*e,0,4*e]}}},Dormir:{duree:4,boucle:!0,visage:i=>({hautG:1,hautD:1,sourire:.5,ouvert:.12+.1*Ve(i,.25),rond:.3}),corps:i=>{let e=Ve(i,.25);return{G:{tete:!0,p:[21,73,16],f:[-.15,.85,.35],n:[-.95,.25,-.1],d:.1,c:[1,-1,0]},D:{tete:!0,p:[-23,72,17],f:[.15,.85,.35],n:[-.95,-.2,.1],d:.1,c:[.6,-1,.5]},tete:[9+e*2,0,19+e],dos:[5+e*1.5,0,6],bassin:[0,-1.5,0]}}},Lire:{duree:4,boucle:!0,visage:i=>({sourire:.6,hausse:.4,hautG:.18,hautD:.18,ouvert:.12+.1*Ve(i,1.25)}),corps:i=>({mains:{p:[9.5,54,33],f:[-.3,.5,.8],n:[-.4,.8,-.45],d:[0,.1,.1,.12,.15],c:[1,-1,-.2]},tete:[15,Ve(i,.25)*8,0],dos:[3,0,0]})},TopLa:{duree:2.6,visage:{...Ws,ouvert:.5},corps:i=>{let e=it(i,0,.45,2.1,2.6),t=it(i,.9,1.05,1.05,1.3);return{D:Tt(Ft,{p:[15,76,32+t*5],f:[0,1,.05],n:[0,0,1],d:.03,c:[1,-.8,0]},e),G:Ft,tete:[0,-6,5*e],dos:[4*e+4*t,0,0]}}},Timide:{duree:3.2,boucle:!0,visage:i=>({sourire:.8,peine:.5,hautG:.3+.15*Ve(i,1/1.6),hautD:.3+.15*Ve(i,1/1.6)}),corps:i=>{let e=Ve(i,.3125);return{mains:{p:[2.8,38,27],f:[-.45,-.85,.2],n:[-.85,.3,-.3],d:.35,c:[1,-.5,0]},tete:[11,e*9,8],dos:[3,e*8,0],bassin:[e*1.5,-.5,0]}}},Tourner:{duree:1.8,visage:Ws,corps:i=>{let e=it(i,0,.3,1.4,1.8);return{mains:Tt(Ft,{p:[41,66,7],f:[1,.25,0],n:[0,-.8,.6],d:.05},e),tour:360*Rn(i,.15,1.45),saut:vi(Kn(1,jn(0,(i-.2)/1.1))*nn)*7,tete:[-4,0,0]}}}};Object.assign(as,rp({doux:Hr,monte:Rn,palier:it,onde:Ve,vers:Tt,HANCHE:Ft,OUVERTE:$a,VENTRE:_n,POING_HAUT:Za,DOIGTS:Vs,JOIE:Ws,RIRE:sl}));Object.assign(as,cp({doux:Hr,monte:Rn,palier:it,onde:Ve,vers:Tt,HANCHE:Ft,OUVERTE:$a,VENTRE:_n,DOIGTS:Vs,JOIE:Ws}));function lp(i,e,t,n){let s=i==="G"?1:-1;return{[i]:{...$a,p:[35,66+t*1.5,20+n*.6]},[e]:Ft,tete:[-2,s*(15+t*9),s*-4],dos:[0,s*9,s*-3],bassin:[-s*1.2,0,0]}}var up={Head:.03,HandThumb:.03,HandIndex:.04,HandMiddle:.055,HandRing:.07,HandPinky:.085},iv=i=>{let e=Object.keys(up).find(t=>i.includes(t)&&(t!=="Head"||i==="Head"));return e?up[e]+(/[2-4]$/.test(i)?.025:0):0};function sv(i,e,t,n){let s=new Float32Array(i.length),r=new ct,a=new ct,o=(c,u)=>c.fromArray(i,(n?(u+e-1)%(e-1):jn(0,u))*4);for(let c=0;c<e;c++){let u=c-t,h=Math.floor(u);if(o(r,h).slerp(o(a,h+1),u-h).toArray(s,c*4),c){let d=0;for(let f=0;f<4;f++)d+=s[c*4+f]*s[c*4-4+f];if(d<0)for(let f=0;f<4;f++)s[c*4+f]*=-1}}return s}var ju=["Thumb","Index","Middle","Ring","Pinky"],Gr=nn/180,rv=[.25,35.42,7.87];function fp(i,e,t={}){let n={},s=null;return{clip(r){var a;return Object.hasOwn(as,r)?(s!=null||(s=av(i,e,t)),(a=n[r])!=null||(n[r]=s(r)),n[r]):null}}}function hp(i,e,t,n,s){let r=Math.ceil(n*2.5),a=new Float32Array(i.length),o=s?e-1:e;for(let c=0;c<e;c++){let u=0,h=s?r:Kn(r,c,e-1-c);for(let f=-h;f<=h;f++){let x=Math.exp(-(f*f)/(2*n*n)),v=(s?(c+f+o*8)%o:c+f)*t,S=1;if(t===4){let g=0;for(let b=0;b<4;b++)g+=i[v+b]*i[c*4+b];g<0&&(S=-1)}for(let g=0;g<t;g++)a[c*t+g]+=i[v+g]*x*S;u+=x}let d=t===4?Math.hypot(...a.subarray(c*4,c*4+4)):u;for(let f=0;f<t;f++)a[c*t+f]/=d}return a}function av(i,e,{ips:t=24,doux:n=0}={}){let s=24/t,r=i.getObjectByName("mixamorigHips"),a=new kt,o=r.clone(!0),c=null;i.traverse(O=>{O.isSkinnedMesh&&(c!=null||(c=O.skeleton))}),a.add(o);let u={};o.traverse(O=>{u[O.name.replace("mixamorig","")]=O});let h=new Oe().copy(c.boneInverses[c.bones.indexOf(r)]).invert(),d={};c.bones.forEach((O,B)=>{d[O.name.replace("mixamorig","")]=new Oe().copy(c.boneInverses[B]).invert()});let f=1/new F().setFromMatrixColumn(h,1).length(),x=Gs(rv).sub(new F().setFromMatrixPosition(h).multiplyScalar(f)),v=O=>{let B=new F,le=new ct,xe=new F;return d[O].decompose(B,le,xe),{p:B.multiplyScalar(f).add(x),q:le}},S=Object.fromEntries(Object.keys(u).filter(O=>d[O]).map(O=>[O,v(O)])),g=new Ls(a);g.clipAction(e).play(),g.setTime(0);let b=Object.values(u).map(O=>[O,O.position.clone(),O.quaternion.clone()]),_=[...new Set(e.tracks.map(O=>O.name.split(".")[0].replace("mixamorig","")))].filter(O=>u[O]),y=Object.keys(u).filter(O=>/Hand(Thumb|Index|Middle|Ring|Pinky)/.test(O)),M=Object.fromEntries(Object.entries(u).map(([O,B])=>[O,B.quaternion.clone()])),E=o.position.clone(),p=[...new Set([..._,...y])],l=new ct,m=new ct,A=new Oe,T=O=>O.getWorldQuaternion(new ct),C=O=>new F().setFromMatrixPosition(O.matrixWorld),I=(O,B)=>{O.quaternion.copy(T(O.parent).invert().multiply(B)),O.updateWorldMatrix(!1,!0)},k=(O,[B,le,xe],X=1)=>{l.setFromEuler(new Xn(B*Gr*X,le*Gr*X,-xe*Gr*X,"YXZ")),I(O,l.clone().multiply(T(O)))};function L(O,B,le,xe,X,ee){let ae=C(O),Se=C(B).distanceTo(ae),ce=C(le).distanceTo(C(B)),te=xe.clone().sub(ae),Le=Kn(te.length(),(Se+ce)*.998);te.normalize();let ne=(Se*Se-ce*ce+Le*Le)/(2*Le),Ne=Math.sqrt(jn(0,Se*Se-ne*ne)),Te=X.clone().addScaledVector(te,-X.dot(te)).normalize(),Me=ae.clone().addScaledVector(te,ne).addScaledVector(Te,Ne),Ze=ae.clone().addScaledVector(te,Le);for(let[dt,It,rt,Ue]of[[O,ae,Me,ee[0]],[B,Me,Ze,ee[1]]]){let tt=new F(0,1,0).applyQuaternion(Ue);I(dt,new ct().setFromUnitVectors(tt,rt.clone().sub(It).normalize()).multiply(Ue))}}let q={};for(let[O,B,le]of[["G","Left",1],["D","Right",-1]]){let xe=S[`${B}Hand`].q.clone().invert(),X=S[`${B}HandIndex1`].p.clone().sub(S[`${B}HandPinky1`].p).applyQuaternion(xe),ee=new F(0,1,0),ae=ee.clone().cross(X).multiplyScalar(le).normalize(),Se=new ct().setFromRotationMatrix(A.makeBasis(ee.clone().cross(ae),ee,ae)),ce=["Shoulder","Arm","ForeArm","Hand",...ju.flatMap(te=>[`Hand${te}1`,`Hand${te}2`])].map(te=>u[B+te]).filter(Boolean).map(te=>({o:te,r:te.quaternion.clone()}));q[O]={nom:B,s:le,paume:ae,cadre:Se,chaine:ce,q0:[S[`${B}Arm`].q,S[`${B}ForeArm`].q]}}function j(O,B,le){if(!B.de){K(O,B,le);return}if(B.k<=0||B.k>=1){j(O,B.k<=0?B.de:B.a,le);return}let{chaine:xe}=q[O];j(O,B.de,le);let X=xe.map(({o:ee})=>ee.quaternion.clone());j(O,B.a,le),xe.forEach(({o:ee},ae)=>ee.quaternion.copy(X[ae].slerp(ee.quaternion,B.k))),xe[0].o.updateWorldMatrix(!1,!0)}let V={G:0,D:0},ie={G:0,D:0};function K(O,B,le){var de;let{nom:xe,s:X,paume:ee,cadre:ae,q0:Se,chaine:ce}=q[O];for(let{o:vt,r:Pe}of ce)vt.quaternion.copy(Pe);ce[0].o.updateWorldMatrix(!1,!0);let{place:te,sens:Le}=B.tete?le.tete:le.torse,ne=Gs([B.p[0]*X,B.p[1],B.p[2]]),Ne=Gs([B.f[0]*X,B.f[1],B.f[2]]).normalize(),Te=Gs([B.n[0]*X,B.n[1],B.n[2]]),Me=ne.applyMatrix4(te);if(Ne.applyQuaternion(Le),Te.applyQuaternion(Le),Te.addScaledVector(Ne,-Te.dot(Ne)),Te.lengthSq()<1e-5){let vt=Math.abs(Ne.y)<.8?new F(0,1,0):new F(0,0,1);Te.copy(vt.addScaledVector(Ne,-vt.dot(Ne)))}Te.normalize();let Ze=Gs(B.c||nv);Ze.x*=X;let dt=u[`${xe}Shoulder`],It=u[`${xe}Arm`],rt=u[`${xe}ForeArm`],Ue=u[`${xe}Hand`],tt=Me.clone().addScaledVector(Ne,-7).addScaledVector(Te,-2.2),bt=Rn(tt.y-C(It).y,0,26);I(dt,new ct().setFromAxisAngle(new F(0,0,1),X*bt*.42).multiply(T(dt))),L(It,rt,Ue,tt,Ze.applyQuaternion(Le).normalize(),Se);let Xt=new ct().setFromRotationMatrix(A.makeBasis(Ne.clone().cross(Te),Ne,Te)).multiply(ae.clone().invert()),rn=T(rt).multiply(Se[1].clone().invert()).multiply(S[`${xe}Hand`].q),U=Xt.clone().multiply(rn.invert()),Zt=new F(0,1,0).applyQuaternion(T(rt)),ft=2*Math.atan2(Zt.dot(new F(U.x,U.y,U.z)),U.w),Ye=Math.atan2(vi(ft),dp(ft));for(;Ye-V[O]>nn;)Ye-=2*nn;for(;Ye-V[O]<-nn;)Ye+=2*nn;Ye=Math.max(-nn*.79,Math.min(nn*.79,Ye)),Ye=V[O]+Math.max(-.37*s,Math.min(.37*s,Ye-V[O])),ie[O]=Ye,I(rt,l.setFromAxisAngle(Zt,Ye*.5).clone().multiply(T(rt))),I(Ue,Xt),tv((de=B.d)!=null?de:.15).forEach((vt,Pe)=>{for(let Be of[1,2]){let P=u[`${xe}Hand${ju[Pe]}${Be}`];if(!P)continue;P.quaternion.copy(M[`${xe}Hand${ju[Pe]}${Be}`]),P.updateWorldMatrix(!1,!0);let w=new F(0,1,0).applyQuaternion(T(P)),z=ee.clone().applyQuaternion(T(Ue)),se=w.clone().cross(z).normalize();I(P,l.setFromAxisAngle(se,vt*(Pe?[1.5,1.65]:[.75,.9])[Be-1]).clone().multiply(T(P)))}})}return O=>{let B=as[O],le=1/t,xe=Math.round(B.duree/le)+1,X=new Float32Array(xe),ee=Object.fromEntries(p.map(te=>[te,new Float32Array(xe*4)])),ae=new Float32Array(xe*3),Se=Object.fromEntries(_.filter(te=>te!=="Hips").map(te=>[te,null]));V.G=V.D=ie.G=ie.D=0;for(let te=0;te<xe;te++){let Le=Kn(B.duree,te*le),ne=B.corps(Le,B.duree);X[te]=Le;for(let[Ue,tt,bt]of b)Ue.position.copy(tt),Ue.quaternion.copy(bt);a.updateWorldMatrix(!0,!0);let Ne=["Left","Right"].map(Ue=>({p:Ue,ou:C(u[`${Ue}Foot`]),sens:T(u[`${Ue}Foot`])})),[Te,Me,Ze]=ne.bassin||[0,0,0],dt=ne.saut||0;if(o.position.add(Gs([Te,Me+dt+vi(Le/B.duree*2*nn*jn(1,Math.round(B.duree/3)))*.25,Ze])),a.updateWorldMatrix(!0,!0),ne.dos){k(o,ne.dos,.22);for(let Ue of["Spine","Spine1","Spine2"])k(u[Ue],ne.dos,.26)}k(u.Spine1,[.65*vi(2*nn*Le/B.duree),0,.22*vi(4*nn*Le/B.duree)]),ne.tete&&(k(u.Neck,ne.tete,.35),k(u.Head,ne.tete,.65));for(let{p:Ue,ou:tt,sens:bt}of Ne){tt.y+=dt;let[Xt,rn,U]=ne[Ue==="Left"?"tirG":"tirD"]||[0,0,0];tt.add(Gs([Ue==="Left"?Xt:-Xt,rn,U]));let Zt=u[`${Ue}UpLeg`],ft=u[`${Ue}Leg`],Ye=u[`${Ue}Foot`];L(Zt,ft,Ye,tt,new F(Ue==="Left"?.35:-.35,0,1),[S[`${Ue}UpLeg`].q,S[`${Ue}Leg`].q]);let de=dt?Kn(28,dt*3):-(Ue==="Right"?ne.piedD||0:ne.piedG||0);I(Ye,m.setFromAxisAngle(new F(1,0,0),de*Gr).clone().multiply(bt))}let It=Ue=>{let tt=T(u[Ue]).multiply(S[Ue].q.clone().invert());return{sens:tt,place:new Oe().compose(C(u[Ue]),tt,new F(1,1,1)).multiply(new Oe().makeTranslation(S[Ue].p.clone().negate()))}},rt={tete:It("Head"),torse:It("Spine2")};(ne.G||ne.mains)&&j("G",ne.G||ne.mains,rt),(ne.D||ne.mains)&&j("D",ne.D||ne.mains,rt),V.G=ie.G,V.D=ie.D,ne.tour&&(l.setFromAxisAngle(new F(0,1,0),ne.tour*Gr),o.quaternion.premultiply(l),o.position.applyQuaternion(l));for(let Ue of p)if(u[Ue].quaternion.toArray(ee[Ue],te*4),te){let tt=0;for(let bt=0;bt<4;bt++)tt+=ee[Ue][te*4+bt]*ee[Ue][te*4-4+bt];if(tt<0)for(let bt=0;bt<4;bt++)ee[Ue][te*4+bt]*=-1}if(o.position.toArray(ae,te*3),!te)for(let Ue of Object.keys(Se))Se[Ue]=u[Ue].position.toArray()}for(let te of p){let Le=iv(te);Le&&(ee[te]=sv(ee[te],xe,Le/le,B.boucle))}if(!B.boucle){let te=Math.min(.18,B.duree*.1),Le=Math.min(.24,B.duree*.13);for(let ne=0;ne<xe;ne++){let Ne=X[ne],Te=(B.maintenirDebut?1:Hr(Ne/te))*(B.maintenirFin?1:Hr((B.duree-Ne)/Le));if(!(Te>=.9999)){for(let Me of p)l.fromArray(ee[Me],ne*4),m.copy(M[Me]).slerp(l,Te),ne&&m.dot(l.fromArray(ee[Me],(ne-1)*4))<0&&m.set(-m.x,-m.y,-m.z,-m.w),m.toArray(ee[Me],ne*4);ae[ne*3]=E.x+(ae[ne*3]-E.x)*Te,ae[ne*3+1]=E.y+(ae[ne*3+1]-E.y)*Te,ae[ne*3+2]=E.z+(ae[ne*3+2]-E.z)*Te}}}for(let te of p){if(!/Hand|ForeArm|Arm|Shoulder|Head|UpLeg|Leg|Foot|Neck/.test(te))continue;let Le=ee[te],ne=(/Hand|ForeArm/.test(te)?23:20)*Gr*s,Ne=(Te,Me)=>{l.fromArray(Le,Te*4),m.fromArray(Le,Me*4);let Ze=l.angleTo(m);Ze>ne&&l.slerp(m,ne/Ze).toArray(Le,Me*4)};if(B.boucle){let Te=xe-1;for(let Me=0;Me<6;Me++){for(let Ze=0;Ze<Te;Ze++)Ne((Ze+Te-1)%Te,Ze);for(let Ze=Te-1;Ze>=0;Ze--)Ne((Ze+1)%Te,Ze)}Le.set(Le.subarray(0,4),(xe-1)*4)}else for(let Te=0;Te<3;Te++){for(let Me=1;Me<xe;Me++)Ne(Me-1,Me);for(let Me=xe-2;Me>=0;Me--)Ne(Me+1,Me)}for(let Te=1;Te<xe;Te++)if(l.fromArray(Le,Te*4),m.fromArray(Le,(Te-1)*4),l.dot(m)<0)for(let Me=0;Me<4;Me++)Le[Te*4+Me]*=-1}if(n){if(B.boucle)for(let te=0;te<xe;te++){let Le=Hr(1-(xe-1-te)*le/Kn(.3,B.duree*.12));if(Le){for(let ne of p)l.fromArray(ee[ne],te*4).slerp(m.fromArray(ee[ne],0),Le).toArray(ee[ne],te*4);for(let ne=0;ne<3;ne++)ae[te*3+ne]+=(ae[ne]-ae[te*3+ne])*Le}}for(let te of p)ee[te]=hp(ee[te],xe,4,n/le,B.boucle);ae.set(hp(ae,xe,3,n/le,B.boucle))}let ce=p.map(te=>new ni(`${u[te].name}.quaternion`,X,ee[te]));ce.push(new ii(`${o.name}.position`,X,ae));for(let[te,Le]of Object.entries(Se))ce.push(new ii(`${u[te].name}.position`,[0],Le));return new Gi(O,B.duree,ce)}}var al=.6,gp=[.00746133447,.600000071,0],rl=i=>{let e=Math.max(0,Math.min(1,i));return e*e*(3-2*e)},Et=i=>Math.exp(-i*i);function ov(i,e,t){let[n,s,r]=i,a=n-e,o=s-t;if(r<.15||Math.abs(a)>.28||o<-.25||o>.2)return i.slice();let c=rl((r-.225)/.06),u=Et(a/.034)*Et(o/.03)*c,h=Et(a/.027)*Et((o-.025)/.041)*c,d=Et((Math.abs(a)-.029)/.015)*Et((o+.013)/.022)*c,f=Et((Math.abs(a)-.018)/.011)*Et((o+.018)/.009)*c,x=Et((Math.abs(a)-.115)/.042)*Et((o+.032)/.029)*rl((r-.15)/.085),v=Et(a/.09)*Et((o+.095)/.045)*rl((r-.18)/.08);return[n+Math.sign(a)*.006*d-a*.032*v,s-.006*v,r+.022*u+.01*h+.007*d-.005*f+.008*x]}var pp=i=>i.map((e,t)=>e*al+gp[t]),cv=i=>i.map((e,t)=>(e-gp[t])/al),Vr=(i,e)=>[i.getX(e),i.getY(e),i.getZ(e)],lv=(i,e)=>i.reduce((t,n,s)=>t+n*e[s],0),Ku=(i,e)=>[i[1]*e[2]-i[2]*e[1],i[2]*e[0]-i[0]*e[2],i[0]*e[1]-i[1]*e[0]],Ju=i=>{let e=Math.hypot(...i);return e>1e-10?i.map(t=>t/e):i};function uv(i,e,t){return[0,1,2].map(n=>{let s=i.slice(),r=i.slice();s[n]+=t,r[n]-=t;let a=e(s),o=e(r);return a.map((c,u)=>(c-o[u])/(2*t))})}function mp(i,e){return[0,1,2].map(t=>i[0][t]*e[0]+i[1][t]*e[1]+i[2][t]*e[2])}function bp(i,e,t,n){var v,S;let s=i.geometry,r=s.attributes.position,a=s.attributes.normal,o=s.attributes.tangent;if(!r||!a)return 0;let c=new Float32Array(r.count*3),u=new Float32Array(r.count*3),h=o?new Float32Array(r.count*4):null,d=s.morphAttributes.position||[],f=d.map(g=>new Float32Array(g.count*3)),x=0;for(let g=0;g<r.count;g++){let b=Vr(r,g),_=e(b),y=_.map((p,l)=>p-b[l]),M=Vr(a,g),E=o?Vr(o,g):null;if(Math.max(...y.map(Math.abs))>n){x++;let p=uv(b,e,t),l=[Ku(p[1],p[2]),Ku(p[2],p[0]),Ku(p[0],p[1])];if(M=Ju(mp(l,M)),E){let m=mp(p,E),A=lv(m,M);E=Ju(m.map((T,C)=>T-A*M[C]))}}c.set(_,g*3),u.set(M,g*3),h&&h.set([...E,o.getW(g)],g*4),d.forEach((p,l)=>{let m=Vr(p,g),A=s.morphTargetsRelative?b.map((C,I)=>C+m[I]):m,T=e(A);f[l].set(s.morphTargetsRelative?T.map((C,I)=>C-_[I]):T,g*3)})}return(x||d.length)&&(s.setAttribute("position",new lt(c,3)),s.setAttribute("normal",new lt(u,3)),h&&s.setAttribute("tangent",new lt(h,4)),d.length&&(s.morphAttributes.position=f.map((g,b)=>{let _=new lt(g,3);return _.name=d[b].name,_})),s.computeBoundingBox(),s.computeBoundingSphere(),(v=i.computeBoundingBox)==null||v.call(i),(S=i.computeBoundingSphere)==null||S.call(i)),x}function hv(i){let[e,t,n]=i,s=e+.012,r=rl((n-.35)/.09);if(r===0||Math.abs(s)>.45||t<0||t>.7)return i.slice();let a=Et(s/.113)*Et((t-.309)/.066)*r,o=Et(s/.058)*Et((t-.355)/.034)*r,c=Et(s/.04)*Et((t-.388)/.04)*r,u=Et(s/.037)*Et((t-.356)/.024)*r,h=Et((Math.abs(s)-.035)/.021)*Et((t-.342)/.027)*r,d=Et((Math.abs(s)-.024)/.01)*Et((t-.337)/.009)*r,f=Et((Math.abs(s)-.165)/.068)*Et((t-.292)/.055)*r;return[e+s*.045*a+Math.sign(s)*.003*h,t-.004*a+.003*u,n+.014*a+.016*o+.007*c+.01*u+.006*h+.009*f-.011*d]}function xp(i,e){if(i.userData.rikoMuseauDynamiqueSculpte)return 0;let t=!1;if(i.traverse(s=>{var r;s.isSkinnedMesh&&((r=s.material)==null?void 0:r.name)==="Riko_Moustaches"&&(t=!0)}),!t)return 0;let n=0;for(let s of e)s.isSkinnedMesh&&s.geometry&&(n+=bp(s,hv,7e-4,1e-5));return n&&(i.userData.rikoMuseauDynamiqueSculpte=!0),n}var dv=new Set(["aubergine","brocoli","carotte","champignon","citron","citrouille","fraise","myrtille","orange","petitpois","poire","pomme","tomate"]);function fv(i){let n=new Float32Array(32768),s=new Uint8Array(128*256*4),r=90323+i.length*199,a=()=>(r^=r<<13,r^=r>>>17,r^=r<<5,(r>>>0)/4294967296-.5);for(let u=0;u<256;u++)for(let h=0;h<128;h++){let d=h/128,f=u/256;i==="fur"?n[u*128+h]=.57*Math.sin(2*Math.PI*(d*46+.48*Math.sin(f*12)))+.21*Math.sin(2*Math.PI*(d*67-.42*Math.sin(f*17))):i==="leaf"?n[u*128+h]=.36*Math.sin(2*Math.PI*(d*12+Math.sin(f*18)*.65))+.15*Math.sin(2*Math.PI*(d*24+f*3)):n[u*128+h]=.11*a()}if(i==="fruit")for(let u=0;u<1250;u++){let h=(a()+.5)*128,d=(a()+.5)*256,f=.58+(a()+.5)*1.3,x=.16+(a()+.5)*.24;for(let v=Math.floor(d)-3;v<=Math.floor(d)+3;v++)for(let S=Math.floor(h)-3;S<=Math.floor(h)+3;S++){let g=((S-h)**2+(v-d)**2)/(f*f);n[(v+256)%256*128+(S+128)%128]-=x*Math.exp(-g)}}let o=(u,h)=>n[(h+256)%256*128+(u+128)%128];for(let u=0;u<256;u++)for(let h=0;h<128;h++){let d=.29*(o(h+1,u)-o(h-1,u)),f=.29*(o(h,u+1)-o(h,u-1)),x=Ju([-d,-f,1]),v=(u*128+h)*4;s.set([...x.map(S=>Math.round((S*.5+.5)*255)),255],v)}let c=new is(s,128,256,wn);return c.wrapS=c.wrapT=qn,c.magFilter=Lt,c.minFilter=En,c.generateMipmaps=!0,c.needsUpdate=!0,c}function pv(i,e){let t=new Map;i.traverse(n=>{var S;let s=n.material,r=n.geometry;if(!n.isSkinnedMesh||!r||!((S=s==null?void 0:s.name)!=null&&S.startsWith("Accessoire"))||s.normalMap)return;let a=r.attributes.position;if(!a||a.count<20)return;let o=s.color,c=dv.has(e),u=o.g>o.r*1.16&&o.g>o.b*1.2,h=c?u?"leaf":"fruit":"fur";t.has(h)||t.set(h,fv(h));let d=new Float32Array(a.count*2),f=new Float32Array(a.count*3),x=1/0,v=-1/0;for(let g=0;g<a.count;g++){let b=a.getY(g);x=Math.min(x,b),v=Math.max(v,b)}for(let g=0;g<a.count;g++){let[b,_,y]=Vr(a,g),M=(_-x)/Math.max(.001,v-x);d.set([b*2.7+y*.88,_*2.7],2*g);let E=.019*Math.sin(b*56+_*37)*Math.sin(y*45-_*21),p=.92+.1*M+E;f.set([p,p*(.99+.01*M),p*(.98+.02*M)],3*g)}r.attributes.uv||r.setAttribute("uv",new lt(d,2)),r.attributes.color||(r.setAttribute("color",new lt(f,3)),s.vertexColors=!0),s.normalMap=t.get(h),s.normalScale.set(h==="fruit"?.43:.56,h==="fruit"?.43:.56),s.metalness=0,s.roughness=h==="fur"?.82:h==="leaf"?.69:.58,s.needsUpdate=!0})}function _p(i){if(i.userData.rikoFinitionProf)return 0;let e;if(i.traverse(h=>{var d,f;h.isSkinnedMesh&&((d=h.material)==null?void 0:d.name)==="Material_0"&&((f=h.geometry)==null?void 0:f.attributes.position.count)===21611&&h.skeleton.bones.some(x=>x.name==="mixamorigHead"||x.name==="mixamorig:Head")&&(e=h)}),!e)return 0;let t=e.geometry.attributes.position,n=[];for(let h=0;h<t.count;h++){let d=pp(Vr(t,h));Math.abs(d[0]+.003)<.075&&d[1]>.769&&d[1]<.984&&d[2]>.1&&n.push(d)}if(n.length<10)return 0;n.sort((h,d)=>d[2]-h[2]);let s=n.slice(0,10),r=s.reduce((h,d)=>h+d[0],0)/10,a=s.reduce((h,d)=>h+d[1],0)/10;if(Math.abs(r)>.015||a<.79||a>.84)return 0;let o=new Set,c=new Set,u=0;return i.traverse(h=>{if(!h.isSkinnedMesh||h.skeleton!==e.skeleton)return;let d=h.geometry;if(!d||o.has(d))return;o.add(d),u+=bp(h,x=>cv(ov(pp(x),r,a)),4e-4/al,1e-6/al);let f=h.material;(f==null?void 0:f.name)==="Material_0"&&!c.has(f)&&(c.add(f),f.metalness*=.7,f.roughness*=.94,f.normalMap&&f.normalScale.multiplyScalar(.78))}),u&&(i.userData.rikoFinitionProf=!0,i.userData.rikoProfId&&pv(i,i.userData.rikoProfId)),u}var ol=i=>Uint8Array.from(atob(i),e=>e.charCodeAt(0)),vp=({max:i,b64:e})=>Float32Array.from(new Int16Array(ol(e).buffer),t=>t/32767*i);function mv(i){let e=new Rt,t=(n,s,r)=>r&&e.setAttribute(n,new lt(vp(r),s));return t("position",3,i.position),t("normal",3,i.normal),t("tangent",4,i.tangent),t("uv",2,i.uv),t("color",3,i.couleur),e.setAttribute("skinIndex",new lt(ol(i.os),4)),e.setAttribute("skinWeight",new lt(new Uint16Array(ol(i.poids).buffer),4,!0)),e.setIndex(new lt(new Uint16Array(ol(i.index).buffer),1)),e.morphAttributes.position=Object.values(i.formes).map(n=>new lt(vp(n),3)),e.morphTargetsRelative=!0,e}function gv(i,e,t){let r=Object.assign(document.createElement("canvas"),{width:512,height:512}).getContext("2d",{willReadFrequently:!0});r.drawImage(t,0,0,512,512);let a=r.getImageData(0,0,512,512).data,o=e.attributes.uv,c=i.attributes.color,u=_=>_.sort((y,M)=>y-M)[_.length>>1],h=[[],[],[]],d=new De;for(let _=0;_<o.count;_++){let y=Math.floor((o.getX(_)-Math.floor(o.getX(_)))*512),M=Math.floor((o.getY(_)-Math.floor(o.getY(_)))*512),E=(M*512+y)*4;d.setRGB(a[E]/255,a[E+1]/255,a[E+2]/255,wt),h[0].push(d.r),h[1].push(d.g),h[2].push(d.b)}let f=(_,y,M)=>.2126*_+.7152*y+.0722*M,x=Array.from({length:c.count},(_,y)=>f(c.getX(y),c.getY(y),c.getZ(y))),[v,S,g]=h.map(u),b=u([...x])||1;x.forEach((_,y)=>{let M=Math.min(1.25,_/b);c.setXYZ(y,Math.min(1,v*M),Math.min(1,S*M),Math.min(1,g*M))})}function bv(i){let e=[];return i.traverse(t=>{t.isMesh&&t.morphTargetDictionary&&e.push(t)}),e.some(t=>"clignement"in t.morphTargetDictionary)?t=>{let n=a=>t[a]||0,s=.75*Math.min(n("sourire"),n("ouvert")),r={rire:s,ouverte:.85*n("ouvert")-s,ronde:.72*n("rond"),large:.8*n("etire"),sourire:.45*n("sourire")*(1-s),triste:n("triste")*.75,sourcils_haut:n("hausse"),sourcils_fronses:n("fronce"),regard_g:n("regardG"),regard_d:n("regardD"),regard_haut:n("regardH"),regard_bas:n("regardB"),clignement:Math.max(n("hautG"),n("hautD"))>.45?1:0,clin_g:n("hautG")>.45?1:0,clin_d:n("hautD")>.45?1:0};for(let a of e)for(let[o,c]of Object.entries(a.morphTargetDictionary))a.morphTargetInfluences[c]=o==="clignement"&&"clin_g"in a.morphTargetDictionary?0:r[o]||0}:null}async function Mp(i,e="/3d/bouche.json"){let t=bv(i);if(t)return t;let n;try{let v=await fetch(e);if(!v.ok)return null;n=await v.json()}catch{return null}let s=null;if(i.traverse(v=>{v.isSkinnedMesh&&v.geometry.attributes.position.count===n.source.sommets&&v.geometry.index.count===n.source.indices&&(s=v)}),!s)return null;let r=new Set(n.retirer),a=s.geometry.index.array,o=new a.constructor(a.length-r.size*3);for(let v=0,S=0;v<a.length/3;v++)r.has(v)||(o[S++]=a[v*3],o[S++]=a[v*3+1],o[S++]=a[v*3+2]);let c=new Rt;for(let[v,S]of Object.entries(s.geometry.attributes))c.setAttribute(v,S);c.setIndex(new lt(o,1)),s.geometry=c;let u=Object.entries({visage:s.material,interieur:new St({vertexColors:!0,side:xn}),langue:new Qt({color:"#e8707c",roughness:.55}),front:s.material,paupieres:new Qt({vertexColors:!0,roughness:.8,side:xn})}).map(([v,S])=>{let g=new Ts(mv(n[v]),S);return g.name=v,g.userData.formes=Object.keys(n[v].formes),g.frustumCulled=!1,g.castShadow=g.receiveShadow=S===s.material&&s.castShadow,g.position.copy(s.position),g.quaternion.copy(s.quaternion),g.scale.copy(s.scale),s.parent.add(g),g.bind(s.skeleton,s.bindMatrix),g}),[,h,d,f,x]=u;try{gv(x.geometry,f.geometry,s.material.map.image)}catch{}return i.userData.rikoProfHistorique?_p(i):xp(i,u),v=>{let S=g=>v[g]||0;for(let g of u)g.userData.formes.forEach((b,_)=>{g.morphTargetInfluences[_]=S(b)});h.visible=d.visible=S("ouvert")+S("rond")+S("etire")+S("langue")>.03,x.visible=Math.max(S("hautG"),S("hautD"),S("basG"),S("basD"))>.02}}var xv="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",_v=20,vv={Victory_Cheer:{sourire:1,ouvert:.75,hausse:.5,basG:.3,basD:.3},Motivational_Cheer:{sourire:.9,ouvert:.45,hausse:.4},Hop_with_Arms_Raised:{sourire:1,ouvert:.8,hausse:.6},Bubble_Dance:{sourire:1,ouvert:.35,basG:.5,basD:.5},Clapping_Run:{sourire:1,ouvert:.5},Wave_One_Hand:{sourire:.9,ouvert:.3,hausse:.5},Agree_Gesture:{sourire:.8,basG:.3,basD:.3},Listening_Gesture:{sourire:.4,hausse:.6},Confused_Scratch:{moue:.6,hausse:.2,fronce:.4,hautG:.2}},Yu=["ouvert","rond","etire","sourire","triste","moue","joues","langue"],Sp=["hausse","fronce","peine","hautG","hautD","basG","basD","regardG","regardD","regardH","regardB"],yv=[...Yu,...Sp],yp=.17;function Mv(i,e){var n,s;let t=(s=(n=as[i])==null?void 0:n.visage)!=null?s:vv[i];return typeof t=="function"?t(e):t||{}}function Tp(i){let e=Object.fromEntries(yv.map(f=>[f,0])),t={...e},n=null,s=0,r=0,a=1.5,o=1.1,c=0,u=0;function h(){let f=(Date.now()-s)/1e3*_v;if(f>=n.length)return null;if(f<0)return[0,0];let x=b=>{let _=xv.indexOf(n[Math.min(b,n.length-1)]);return[(_>>3)/7,(_&7)/3.5-1]},[v,S]=[x(Math.floor(f)),x(Math.floor(f)+1)],g=f%1;return[v[0]+(S[0]-v[0])*g,v[1]+(S[1]-v[1])*g]}let d=()=>[Math.abs(Math.sin(r*11.5))*(.45+.35*Math.sin(r*5.3+1))*(Math.sin(r*1.7)>-.85?1:.1),Math.sin(r*7.1)*.7];return{parler(f,x){n=f||null,s=x},taire(){n=null},maj(f,{parle:x,nom:v,ou:S=0,gaiete:g}){r+=f;let b=null;x&&(b=n?h():d());let _={sourire:.25+g*.5,...Mv(v,S)};r>o&&(o=r+1.6+Math.random()*1.8,c=(Math.random()-.5)*.8,u=(Math.random()-.5)*.45);let y=/Ciel|MontrerEnHaut/.test(v||""),M=/Fouetter|Melanger|Ecrire|Planter|Ramasser|Nouer|Taper|ObserverLoupe/.test(v||""),E=c,p=y?.65:M?-.5:u;if(_.regardG=Math.max(0,E),_.regardD=Math.max(0,-E),_.regardH=Math.max(0,p),_.regardB=Math.max(0,-p),b){for(let k of Yu)_[k]=0;_.hausse=Math.max(_.hausse||0,.25+.25*Math.sin(r*1.9));let[T,C]=b,I=Math.min(1,T*3);_.ouvert=Math.min(1,T*1.15),_.rond=Math.max(0,-C)*I*.9,_.etire=Math.max(0,C)*I*.7,_.sourire=(.3+g*.4)*(1-_.rond)}let l=1-Math.exp(-f*(b?28:9)),m=1-Math.exp(-f*16);for(let T of Yu)e[T]+=((_[T]||0)-e[T])*l;for(let T of Sp)e[T]+=((_[T]||0)-e[T])*m;r>a+yp&&(a=r+2+Math.random()*3);let A=r>a?Math.sin((r-a)/yp*Math.PI):0;Object.assign(t,e);for(let T of["hautG","hautD"])t[T]=Math.max(e[T],A*(1-.6*e[T.replace("haut","bas")]));i(t)}}}function Zu(i,e){if(e===xu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Ur||e===Wa){let t=i.getIndex();if(t===null){let r=[],a=i.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===Ur)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function Ep(i){let e=new Map,t=new Map,n=i.clone();return Ap(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(c){return t.get(c)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Ap(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)Ap(i.children[n],e.children[n],t)}var cl=class extends pi{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new sh(t)}),this.register(function(t){return new rh(t)}),this.register(function(t){return new ah(t)}),this.register(function(t){return new mh(t)}),this.register(function(t){return new gh(t)}),this.register(function(t){return new bh(t)}),this.register(function(t){return new ch(t)}),this.register(function(t){return new lh(t)}),this.register(function(t){return new uh(t)}),this.register(function(t){return new hh(t)}),this.register(function(t){return new ih(t)}),this.register(function(t){return new dh(t)}),this.register(function(t){return new oh(t)}),this.register(function(t){return new ph(t)}),this.register(function(t){return new fh(t)}),this.register(function(t){return new th(t)}),this.register(function(t){return new ll(t,Je.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new ll(t,Je.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new xh(t)})}load(e,t,n,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let u=Hi.extractUrlBase(e);a=Hi.resolveURL(u,this.path)}else a=Hi.extractUrlBase(e);this.manager.itemStart(e);let o=function(u){s?s(u):console.error(u),r.manager.itemError(e),r.manager.itemEnd(e)},c=new Rr(this.manager);c.setPriority(this.priority),c.setCache(this.cache),c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(u){try{r.parse(u,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,a={},o={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===Ip){try{a[Je.KHR_BINARY_GLTF]=new _h(e)}catch(d){s&&s(d);return}r=JSON.parse(a[Je.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let u=new Ah(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});u.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let d=this.pluginCallbacks[h](u);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[d.name]=d,a[d.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let d=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(d){case Je.KHR_MATERIALS_UNLIT:a[d]=new nh;break;case Je.KHR_DRACO_MESH_COMPRESSION:a[d]=new vh(r,this.dracoLoader);break;case Je.KHR_TEXTURE_TRANSFORM:a[d]=new yh;break;case Je.KHR_MESH_QUANTIZATION:a[d]=new Mh;break;default:f.indexOf(d)>=0&&o[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}u.setExtensions(a),u.setPlugins(o),u.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function Sv(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function Pt(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var Je={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},th=class{constructor(e){this.parser=e,this.name=Je.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],u,h=new De(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],gn);let d=c.range!==void 0?c.range:0;switch(c.type){case"directional":u=new Ds(h),u.target.position.set(0,0,-1),u.add(u.target);break;case"point":u=new Ps(h),u.distance=d;break;case"spot":u=new Da(h),u.distance=d,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,u.angle=c.spot.outerConeAngle,u.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,u.target.position.set(0,0,-1),u.add(u.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return u.position.set(0,0,0),yi(u,c),c.intensity!==void 0&&(u.intensity=c.intensity),u.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(u),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(c){return n._getNodeRef(t.cache,o,c)})}},nh=class{constructor(){this.name=Je.KHR_MATERIALS_UNLIT}getMaterialType(){return St}extendParams(e,t,n){let s=[];e.color=new De(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],gn),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,wt))}return Promise.all(s)}},ih=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},sh=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ke(r,r)}return Promise.all(s)}},rh=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},ah=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},oh=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},ch=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_SHEEN}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new De(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],gn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,wt)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},lh=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},uh=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_VOLUME}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new De().setRGB(r[0],r[1],r[2],gn),Promise.all(s)}},hh=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_IOR}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},dh=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new De().setRGB(r[0],r[1],r[2],gn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,wt)),Promise.all(s)}},fh=class{constructor(e){this.parser=e,this.name=Je.EXT_MATERIALS_BUMP}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},ph=class{constructor(e){this.parser=e,this.name=Je.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Pt(this.parser,e,this.name)!==null?en:null}extendMaterialParams(e,t){let n=Pt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},mh=class{constructor(e){this.parser=e,this.name=Je.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},gh=class{constructor(e){this.parser=e,this.name=Je.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let u=n.options.manager.getHandler(o.uri);u!==null&&(c=u)}return n.loadTextureImage(e,a.source,c)}},bh=class{constructor(e){this.parser=e,this.name=Je.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let u=n.options.manager.getHandler(o.uri);u!==null&&(c=u)}return n.loadTextureImage(e,a.source,c)}},ll=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let c=s.byteOffset||0,u=s.byteLength||0,h=s.count,d=s.byteStride,f=new Uint8Array(o,c,u);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,d,f,s.mode,s.filter).then(function(x){return x.buffer}):a.ready.then(function(){let x=new ArrayBuffer(h*d);return a.decodeGltfBuffer(new Uint8Array(x),h,d,f,s.mode,s.filter),x})})}else return null}},xh=class{constructor(e){this.name=Je.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let u of s.primitives)if(u.mode!==Jn.TRIANGLES&&u.mode!==Jn.TRIANGLE_STRIP&&u.mode!==Jn.TRIANGLE_FAN&&u.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],c={};for(let u in a)o.push(this.parser.getDependency("accessor",a[u]).then(h=>(c[u]=h,c[u])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(u=>{let h=u.pop(),d=h.isGroup?h.children:[h],f=u[0].count,x=[];for(let v of d){let S=new Oe,g=new F,b=new ct,_=new F(1,1,1),y=new Es(v.geometry,v.material,f);for(let E=0;E<f;E++)c.TRANSLATION&&g.fromBufferAttribute(c.TRANSLATION,E),c.ROTATION&&b.fromBufferAttribute(c.ROTATION,E),c.SCALE&&_.fromBufferAttribute(c.SCALE,E),y.setMatrixAt(E,S.compose(g,b,_));let M=null;for(let E in c)if(E==="_COLOR_0"){let p=c[E];y.instanceColor=new Ui(p.array,p.itemSize,p.normalized)}else if(E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"){if(M===null){let l=y.geometry;M=new Rt,M.name=l.name;for(let m in l.attributes)M.setAttribute(m,l.attributes[m]);for(let m in l.morphAttributes)M.morphAttributes[m]=l.morphAttributes[m];l.index!==null&&M.setIndex(l.index),M.morphTargetsRelative=l.morphTargetsRelative;for(let m of l.groups)M.addGroup(m.start,m.count,m.materialIndex);l.boundingBox!==null&&(M.boundingBox=l.boundingBox.clone()),l.boundingSphere!==null&&(M.boundingSphere=l.boundingSphere.clone()),M.drawRange.start=l.drawRange.start,M.drawRange.count=l.drawRange.count,M.userData=Object.assign({},l.userData),y.geometry=M}let p=c[E];M.setAttribute(E,new Ui(p.array,p.itemSize,p.normalized))}Mt.prototype.copy.call(y,v),this.parser.assignFinalMaterial(y),x.push(y)}return h.isGroup?(h.clear(),h.add(...x),h):x[0]}))}},Ip="glTF",Qa=12,wp={JSON:1313821514,BIN:5130562},_h=class{constructor(e){this.name=Je.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Qa),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Ip)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Qa,r=new DataView(e,Qa),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let c=r.getUint32(a,!0);if(a+=4,c===wp.JSON){let u=new Uint8Array(e,Qa+a,o);this.content=n.decode(u)}else if(c===wp.BIN){let u=Qa+a;this.body=e.slice(u,u+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},vh=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Je.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},c={},u={};for(let h in a){let d=Th[h]||h.toLowerCase();o[d]=a[h]}for(let h in e.attributes){let d=Th[h]||h.toLowerCase();if(a[h]!==void 0){let f=n.accessors[e.attributes[h]],x=Wr[f.componentType];u[d]=x.name,c[d]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(d,f){s.decodeDracoFile(h,function(x){for(let v in x.attributes){let S=x.attributes[v],g=c[v];g!==void 0&&(S.normalized=g)}d(x)},o,u,gn,f)})})}},yh=class{constructor(){this.name=Je.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Mh=class{constructor(){this.name=Je.KHR_MESH_QUANTIZATION}},ul=class extends fi{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=o*2,u=o*3,h=s-t,d=(n-t)/h,f=d*d,x=f*d,v=e*u,S=v-u,g=-2*x+3*f,b=x-f,_=1-g,y=b-f+d;for(let M=0;M!==o;M++){let E=a[S+M+o],p=a[S+M+c]*h,l=a[v+M+o],m=a[v+M]*h;r[M]=_*E+y*p+g*l+b*m}return r}},Tv=new ct,Sh=class extends ul{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return Tv.fromArray(r).normalize().toArray(r),r}},Jn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Wr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Rp={9728:Dt,9729:Lt,9984:hc,9985:Fr,9986:Os,9987:En},Cp={33071:Vn,33648:fr,10497:qn},$u={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Th={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},os={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Ev={CUBICSPLINE:void 0,LINEAR:ys,STEP:vs},Qu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Av(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Qt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:mi})),i.DefaultMaterial}function qs(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function yi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function wv(i,e,t){let n=!1,s=!1,r=!1;for(let u=0,h=e.length;u<h;u++){let d=e[u];if(d.POSITION!==void 0&&(n=!0),d.NORMAL!==void 0&&(s=!0),d.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let a=[],o=[],c=[];for(let u=0,h=e.length;u<h;u++){let d=e[u];if(n){let f=d.POSITION!==void 0?t.getDependency("accessor",d.POSITION):i.attributes.position;a.push(f)}if(s){let f=d.NORMAL!==void 0?t.getDependency("accessor",d.NORMAL):i.attributes.normal;o.push(f)}if(r){let f=d.COLOR_0!==void 0?t.getDependency("accessor",d.COLOR_0):i.attributes.color;c.push(f)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c)]).then(function(u){let h=u[0],d=u[1],f=u[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=d),r&&(i.morphAttributes.color=f),i.morphTargetsRelative=!0,i})}function Rv(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Cv(i){let e,t=i.extensions&&i.extensions[Je.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+eh(t.attributes):e=i.indices+":"+eh(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+eh(i.targets[n]);return e}function eh(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Eh(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Pv(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Iv=new Oe,Ah=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Sv,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,a=-1;if(typeof navigator!="undefined"&&typeof navigator.userAgent!="undefined"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let c=o.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap=="undefined"||n&&s<17||r&&a<98?(this.textureLoader=new Ca(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new La(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Rr(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return qs(r,o,s),yi(o,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(o)})).then(function(){for(let c of o.scenes)c.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,c=a.length;o<c;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(a,o)=>{let c=this.associations.get(a);c!=null&&this.associations.set(o,c);for(let[u,h]of a.children.entries())r(h,o.children[u])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Je.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){n.load(Hi.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=$u[s.type],o=Wr[s.componentType],c=s.normalized===!0,u=new o(s.count*a);return Promise.resolve(new lt(u,a,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],c=$u[s.type],u=Wr[s.componentType],h=u.BYTES_PER_ELEMENT,d=h*c,f=s.byteOffset||0,x=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,v=s.normalized===!0,S,g;if(x&&x!==d){let b=Math.floor(f/x),_="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+b+":"+s.count,y=t.cache.get(_);y||(S=new u(o,b*x,s.count*x/h),y=new vr(S,x/h),t.cache.add(_,y)),g=new yr(y,c,f%x/h,v)}else o===null?S=new u(s.count*c):S=new u(o,f,s.count*c),g=new lt(S,c,v);if(s.sparse!==void 0){let b=$u.SCALAR,_=Wr[s.sparse.indices.componentType],y=s.sparse.indices.byteOffset||0,M=s.sparse.values.byteOffset||0,E=new _(a[1],y,s.sparse.count*b),p=new u(a[2],M,s.sparse.count*c);o!==null&&(g=new lt(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let l=0,m=E.length;l<m;l++){let A=E[l];if(g.setX(A,p[l*c]),c>=2&&g.setY(A,p[l*c+1]),c>=3&&g.setZ(A,p[l*c+2]),c>=4&&g.setW(A,p[l*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=v}return g})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let c=n.manager.getHandler(a.uri);c!==null&&(o=c)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let s=this,r=this.json,a=r.textures[e],o=r.images[t],c=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[c])return this.textureCache[c];let u=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let f=(r.samplers||{})[a.sampler]||{};return h.magFilter=Rp[f.magFilter]||Lt,h.minFilter=Rp[f.minFilter]||En,h.wrapS=Cp[f.wrapS]||qn,h.wrapT=Cp[f.wrapT]||qn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Dt&&h.minFilter!==Lt,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=u,u}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let a=s.images[e],o=self.URL||self.webkitURL,c=a.uri||"",u=!1,h;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)h=n.getDependency("bufferView",a.bufferView).then(function(f){return new Promise(function(x,v){t.parse(f,x,v)})});else{if(a.bufferView!==void 0)c=n.getDependency("bufferView",a.bufferView).then(function(f){u=!0;let x=new Blob([f],{type:a.mimeType});return c=o.createObjectURL(x),c});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(c).then(function(f){return new Promise(function(x,v){let S=x;t.isImageBitmapLoader===!0&&(S=function(g){let b=new Ht(g);b.needsUpdate=!0,x(b)}),t.load(Hi.resolveURL(f,r.path),S,void 0,v)})})}let d=h.then(function(f){return u===!0&&o.revokeObjectURL(c),yi(f,a),f.userData.mimeType=a.mimeType||Pv(a.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),f});return this.sourceCache[e]=d,d}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[Je.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[Je.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let c=r.associations.get(a);a=r.extensions[Je.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,c)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Tr,bn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(o,c)),n=c}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Sr,bn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(o,c)),n=c}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let c=this.cache.get(o);c||(c=n.clone(),r&&(c.vertexColors=!0),a&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(o,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Qt}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],a,o={},c=r.extensions||{},u=[];if(c[Je.KHR_MATERIALS_UNLIT]){let d=s[Je.KHR_MATERIALS_UNLIT];a=d.getMaterialType(),u.push(d.extendParams(o,r,t))}else{let d=r.pbrMetallicRoughness||{};if(o.color=new De(1,1,1),o.opacity=1,Array.isArray(d.baseColorFactor)){let f=d.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],gn),o.opacity=f[3]}d.baseColorTexture!==void 0&&u.push(t.assignTexture(o,"map",d.baseColorTexture,wt)),o.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,o.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(u.push(t.assignTexture(o,"metalnessMap",d.metallicRoughnessTexture)),u.push(t.assignTexture(o,"roughnessMap",d.metallicRoughnessTexture))),a=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),u.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=xn);let h=r.alphaMode||Qu.OPAQUE;if(h===Qu.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Qu.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==St&&(u.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new ke(1,1),r.normalTexture.scale!==void 0)){let d=r.normalTexture.scale;o.normalScale.set(d,d)}if(r.occlusionTexture!==void 0&&a!==St&&(u.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==St){let d=r.emissiveFactor;o.emissive=new De().setRGB(d[0],d[1],d[2],gn)}return r.emissiveTexture!==void 0&&a!==St&&u.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,wt)),Promise.all(u).then(function(){let d=new a(o);return r.name&&(d.name=r.name),yi(d,r),t.associations.set(d,{materials:e}),r.extensions&&qs(s,d,r),d})}createUniqueName(e){let t=gt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[Je.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(c){return Pp(c,o,t)})}let a=[];for(let o=0,c=e.length;o<c;o++){let u=e[o],h=Cv(u),d=s[h];if(d)a.push(d.promise);else{let f;u.extensions&&u.extensions[Je.KHR_DRACO_MESH_COMPRESSION]?f=r(u):f=Pp(new Rt,u,t),u.mode===Jn.TRIANGLE_STRIP?f=f.then(x=>Zu(x,Wa)):u.mode===Jn.TRIANGLE_FAN&&(f=f.then(x=>Zu(x,Ur))),s[h]={primitive:u,promise:f},a.push(f)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let c=0,u=a.length;c<u;c++){let h=a[c].material===void 0?Av(this.cache):this.getDependency("material",a[c].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(c){let u=c.slice(0,c.length-1),h=c[c.length-1],d=[];for(let x=0,v=h.length;x<v;x++){let S=h[x],g=a[x],b,_=u[x];if(g.mode===Jn.TRIANGLES||g.mode===Jn.TRIANGLE_STRIP||g.mode===Jn.TRIANGLE_FAN||g.mode===void 0){let y=r.isSkinnedMesh===!0,M=S.hasAttribute("skinIndex")&&S.hasAttribute("skinWeight");y&&M===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),b=y&&M?new Ts(S,_):new Ke(S,_),b.isSkinnedMesh===!0&&b.normalizeSkinWeights()}else if(g.mode===Jn.LINES)b=new xa(S,_);else if(g.mode===Jn.LINE_STRIP)b=new As(S,_);else if(g.mode===Jn.LINE_LOOP)b=new _a(S,_);else if(g.mode===Jn.POINTS)b=new va(S,_);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(b.geometry.morphAttributes).length>0&&Rv(b,r),b.name=t.createUniqueName(r.name||"mesh_"+e),yi(b,r),g.extensions&&qs(s,b,g),t.assignFinalMaterial(b),d.push(b)}for(let x=0,v=d.length;x<v;x++)t.associations.set(d[x],{meshes:e,primitives:x});if(d.length===1)return r.extensions&&qs(s,d[0],r),d[0];let f=new kt;r.extensions&&qs(s,f,r),t.associations.set(f,{meshes:e});for(let x=0,v=d.length;x<v;x++)f.add(d[x]);return f})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Bt(ks.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Is(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),yi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),a=s,o=[],c=[];for(let u=0,h=a.length;u<h;u++){let d=a[u];if(d){o.push(d);let f=new Oe;r!==null&&f.fromArray(r.array,u*16),c.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[u])}return new ba(o,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],c=[],u=[],h=[];for(let d=0,f=s.channels.length;d<f;d++){let x=s.channels[d],v=s.samplers[x.sampler],S=x.target,g=S.node,b=s.parameters!==void 0?s.parameters[v.input]:v.input,_=s.parameters!==void 0?s.parameters[v.output]:v.output;S.node!==void 0&&(a.push(this.getDependency("node",g)),o.push(this.getDependency("accessor",b)),c.push(this.getDependency("accessor",_)),u.push(v),h.push(S))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c),Promise.all(u),Promise.all(h)]).then(function(d){let f=d[0],x=d[1],v=d[2],S=d[3],g=d[4],b=[];for(let y=0,M=f.length;y<M;y++){let E=f[y],p=x[y],l=v[y],m=S[y],A=g[y];if(E===void 0)continue;E.updateMatrix&&E.updateMatrix();let T=n._createAnimationTracks(E,p,l,m,A);if(T)for(let C=0;C<T.length;C++)b.push(T[C])}let _=new Gi(r,void 0,b);return yi(_,s),_})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let c=0,u=s.weights.length;c<u;c++)o.morphTargetInfluences[c]=s.weights[c]}),a})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let u=0,h=o.length;u<h;u++)a.push(n.getDependency("node",o[u]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),c]).then(function(u){let h=u[0],d=u[1],f=u[2];f!==null&&h.traverse(function(x){x.isSkinnedMesh&&x.bind(f,Iv)});for(let x=0,v=d.length;x<v;x++)h.add(d[x]);if(h.userData.pivot!==void 0&&d.length>0){let x=h.userData.pivot,v=d[0];h.pivot=new F().fromArray(x),h.position.x-=x[0],h.position.y-=x[1],h.position.z-=x[2],v.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],c=s._invokeOne(function(u){return u.createNodeMesh&&u.createNodeMesh(e)});return c&&o.push(c),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(u){return s._getNodeRef(s.cameraCache,r.camera,u)})),s._invokeAll(function(u){return u.createNodeAttachment&&u.createNodeAttachment(e)}).forEach(function(u){o.push(u)}),this.nodeCache[e]=Promise.all(o).then(function(u){let h;if(r.isBone===!0?h=new Mr:u.length>1?h=new kt:u.length===1?h=u[0]:h=new Mt,h!==u[0])for(let d=0,f=u.length;d<f;d++)h.add(u[d]);if(r.name&&(h.userData.name=r.name,h.name=a),yi(h,r),r.extensions&&qs(n,h,r),r.matrix!==void 0){let d=new Oe;d.fromArray(r.matrix),h.applyMatrix4(d)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let d=s.associations.get(h);s.associations.set(h,{...d})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new kt;n.name&&(r.name=s.createUniqueName(n.name)),yi(r,n),n.extensions&&qs(t,r,n);let a=n.nodes||[],o=[];for(let c=0,u=a.length;c<u;c++)o.push(s.getDependency("node",a[c]));return Promise.all(o).then(function(c){for(let h=0,d=c.length;h<d;h++){let f=c[h];f.parent!==null?r.add(Ep(f)):r.add(f)}let u=h=>{let d=new Map;for(let[f,x]of s.associations)(f instanceof bn||f instanceof Ht)&&d.set(f,x);return h.traverse(f=>{let x=s.associations.get(f);x!=null&&d.set(f,x)}),d};return s.associations=u(r),r})}_createAnimationTracks(e,t,n,s,r){let a=[],o=e.name?e.name:e.uuid,c=[];function u(x){x.morphTargetInfluences&&c.push(x.name?x.name:x.uuid)}os[r.path]===os.weights?(u(e),e.isGroup&&e.children.forEach(u)):c.push(o);let h;switch(os[r.path]){case os.weights:h=ki;break;case os.rotation:h=ni;break;case os.translation:case os.scale:h=ii;break;default:switch(n.itemSize){case 1:h=ki;break;case 2:case 3:default:h=ii;break}break}let d=s.interpolation!==void 0?Ev[s.interpolation]:ys,f=this._getArrayFromAccessor(n);for(let x=0,v=c.length;x<v;x++){let S=new h(c[x]+"."+os[r.path],t.array,f,d);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(S),a.push(S)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Eh(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof ni?Sh:ul;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Dv(i,e,t){let n=e.attributes,s=new un;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],c=o.min,u=o.max;if(c!==void 0&&u!==void 0){if(s.set(new F(c[0],c[1],c[2]),new F(u[0],u[1],u[2])),o.normalized){let h=Eh(Wr[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new F,c=new F;for(let u=0,h=r.length;u<h;u++){let d=r[u];if(d.POSITION!==void 0){let f=t.json.accessors[d.POSITION],x=f.min,v=f.max;if(x!==void 0&&v!==void 0){if(c.setX(Math.max(Math.abs(x[0]),Math.abs(v[0]))),c.setY(Math.max(Math.abs(x[1]),Math.abs(v[1]))),c.setZ(Math.max(Math.abs(x[2]),Math.abs(v[2]))),f.normalized){let S=Eh(Wr[f.componentType]);c.multiplyScalar(S)}o.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;let a=new Mn;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function Pp(i,e,t){let n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(c){i.setAttribute(o,c)})}for(let a in n){let o=Th[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){let a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return je.workingColorSpace!==gn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${je.workingColorSpace}" not supported.`),yi(i,e),Dv(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?wv(i,e.targets,t):i})}var Dp=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq:VZkdbk:XYi5ud9:du8Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCabaOad2fhXaAcethQaxaDfhiaOaeaoaeao6E9RhLalcl4cifcd4hKazcj;cbfaAfhYcbh8AazcjdfhEaHh3incbh5dnawTmbaxa8Acd4fRbbh5kcbh8Eazcj;cbfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcj;cbfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcj;cbfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaK6mva8FaKfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasa8Acd4fRbbgociGPlbedrbkaATmdaza8Afh8Fazcj;cbfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeaza8Afhaazcj;cbfhhcbhoceh8EaYh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaLaocefgofmbka8FaQfh8FcdhoaacdfhaahaQfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8Eaza8AfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaYhainazcj;cbfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3a8Aclfg8Aad6mbkaXazcjdfaAad2z:jjjjb8AazazcjdfaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaok:ysezu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhldnaeTmbcmcsaDceSEhkcbhxcbhmcbhrcbhicbhoindnalaq9nmbc9:hoxikdndnawRbbgDc;Ve0mbavc;abfaoaDcu7gPcl4fcsGcitfgsydlhzasydbhHdndnaDcsGgsak9pmbavaiaPfcsGcdtfydbaxasEhDaxasTgOfhxxekdndnascsSmbcehOasc987asamffcefhDxekalcefhDal8SbbgscFeGhPdndnascu9mmbaDhlxekalcvfhlaPcFbGhPcrhsdninaD8SbbgOcFbGastaPVhPaOcu9kmeaDcefhDascrfgsc8J9hmbxdkkaDcefhlkcehOaPce4cbaPceG9R7amfhDkaDhmkavc;abfaocitfgsaDBdbasazBdlavaicdtfaDBdbavc;abfaocefcsGcitfgsaHBdbasaDBdlaocdfhoaOaifhidnadcd9hmbabarcetfgsaH87ebasclfaD87ebascdfaz87ebxdkabarcdtfgsaHBdbascwfaDBdbasclfazBdbxekdnaDcpe0mbavaiaqaDcsGfRbbgscl4gP9RcsGcdtfydbaxcefgOaPEhDavaias9RcsGcdtfydbaOaPTgzfgOascsGgPEhsaPThPdndnadcd9hmbabarcetfgHax87ebaHclfas87ebaHcdfaD87ebxekabarcdtfgHaxBdbaHcwfasBdbaHclfaDBdbkavaicdtfaxBdbavc;abfaocitfgHaDBdbaHaxBdlavaicefgicsGcdtfaDBdbavc;abfaocefcsGcitfgHasBdbaHaDBdlavaiazfgicsGcdtfasBdbavc;abfaocdfcsGcitfgDaxBdbaDasBdlaocifhoaiaPfhiaOaPfhxxekaxcbalRbbgsEgHaDc;:eSgDfhOascsGhAdndnascl4gCmbaOcefhzxekaOhzavaiaC9RcsGcdtfydbhOkdndnaAmbazcefhxxekazhxavaias9RcsGcdtfydbhzkdndnaDTmbalcefhDxekalcdfhDal8SbegPcFeGhsdnaPcu9kmbalcofhHascFbGhscrhldninaD8SbbgPcFbGaltasVhsaPcu9kmeaDcefhDalcrfglc8J9hmbkaHhDxekaDcefhDkasce4cbasceG9R7amfgmhHkdndnaCcsSmbaDhsxekaDcefhsaD8SbbglcFeGhPdnalcu9kmbaDcvfhOaPcFbGhPcrhldninas8SbbgDcFbGaltaPVhPaDcu9kmeascefhsalcrfglc8J9hmbkaOhsxekascefhskaPce4cbaPceG9R7amfgmhOkdndnaAcsSmbashlxekascefhlas8SbbgDcFeGhPdnaDcu9kmbascvfhzaPcFbGhPcrhDdninal8SbbgscFbGaDtaPVhPascu9kmealcefhlaDcrfgDc8J9hmbkazhlxekalcefhlkaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabarcetfgDaH87ebaDclfaz87ebaDcdfaO87ebxekabarcdtfgDaHBdbaDcwfazBdbaDclfaOBdbkavc;abfaocitfgDaOBdbaDaHBdlavaicdtfaHBdbavc;abfaocefcsGcitfgDazBdbaDaOBdlavaicefgicsGcdtfaOBdbavc;abfaocdfcsGcitfgDaHBdbaDazBdlavaiaCTaCcsSVfgicsGcdtfazBdbaiaATaAcsSVfhiaocifhokawcefhwaocsGhoaicsGhiarcifgrae6mbkkcbc99alaqSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:W9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:JBl8Aud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fhOaPaDfhAasaeaH9RaHasfae6EgCcsfgocl4cifcd4hXavcj;cbfaoc9WGgQcetfhLavcj;cbfaQci2fhKavcj;cbfaQfhYcbh8Aaoc;ab6hEincbh3dnawTmbaPa8Acd4fRbbh3kcbh5avcj;cbfh8Eindndndndna3a5cet4ciGgoc9:fPdebdkaxaA9RaQ6mwdnaQTmbavcj;cbfa5aQ2faAaQ;8qbbkaAaCfhAxdkaQTmeavcj;cbfa5aQ2fcbaQ;8kbxekaxaA9RaX6moaoclVcbawEhraAaXfhocbhidnaEmbaxao9Rc;Gb6mbcbhlina8EalfhidndndndndndnaAalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLg8Fcdp:mea8FpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogapxiiiiiiiiiiiiiiiip8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Nghcitpbi:q:G:cjbahRb:q:W:cjbghpsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spklbahaoclffagRb:q:W:cjbfhoxikaiaopbbwaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogapxssssssssssssssssp8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Nghcitpbi:q:G:cjbahRb:q:W:cjbghpsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spklbahaocwffagRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbghcitpbi:q:G:cjbahRb:q:W:cjbghpsaoRbeggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbahaocdffagRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLg8Fcdp:mea8FpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogapxiiiiiiiiiiiiiiiip8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Nghcitpbi:q:G:cjbahRb:q:W:cjbghpsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spklbahaoclffagRb:q:W:cjbfhoxikaiczfaopbbwaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogapxssssssssssssssssp8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Nghcitpbi:q:G:cjbahRb:q:W:cjbghpsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spklbahaocwffagRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbghcitpbi:q:G:cjbahRb:q:W:cjbghpsaoRbeggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbahaocdffagRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLg8Fcdp:mea8FpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogapxiiiiiiiiiiiiiiiip8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Nghcitpbi:q:G:cjbahRb:q:W:cjbghpsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spklbahaoclffagRb:q:W:cjbfhoxikaicafaopbbwaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogapxssssssssssssssssp8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Nghcitpbi:q:G:cjbahRb:q:W:cjbghpsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spklbahaocwffagRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbghcitpbi:q:G:cjbahRb:q:W:cjbghpsaoRbeggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbahaocdffagRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLg8Fcdp:mea8FpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogapxiiiiiiiiiiiiiiiip8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogapxssssssssssssssssp8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaQ0meaihlaxao9Rc;Fb0mbkkdnaiaQ9pmbaici4hlinaxao9RcK6mwa8EaifhqdndndndndndnaAaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLg8Fcdp:mea8FpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogapxiiiiiiiiiiiiiiiip8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Nghcitpbi:q:G:cjbahRb:q:W:cjbghpsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spkbbahaoclffagRb:q:W:cjbfhoxikaqaopbbwaopbbbg8Fclp:mea8FpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogapxssssssssssssssssp8Jg8Fp5b9cjF;8;4;W;G;ab9:9cU1:Nghcitpbi:q:G:cjbahRb:q:W:cjbghpsa8Fp5e9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPaaa8Fp9spkbbahaocwffagRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbghcitpbi:q:G:cjbahRb:q:W:cjbghpsaoRbeggcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbahaocdffagRb:q:W:cjbfhokalcdfhlaiczfgiaQ6mbkkaohAaoTmoka8EaQfh8Ea5cefg5cl9hmbkdndndndnawTmbaza8Acd4fRbbglciGPlbedwbkaQTmdavcjdfa8Afhlava8Afpbdbh8Jcbhoinalavcj;cbfaofpblbg8KaYaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaLaofpblbg8NaKaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLg8Fcep9Ta8Fpxeeeeeeeeeeeeeeeegap9op9Hp9rg8Fa8Jp9Ug8Jp9Abbbaladfgla8Ja8Fa8Fpmlvorlvorlvorlvorp9Ug8Jp9Abbbaladfgla8Ja8Fa8FpmwDqkwDqkwDqkwDqkp9Ug8Jp9Abbbaladfgla8Ja8Fa8FpmxmPsxmPsxmPsxmPsp9Ug8Jp9Abbbaladfgla8Ja8Ma8PpmwDKYqk8AExm35Ps8E8Fg8Fcep9Ta8Faap9op9Hp9rg8Fp9Ug8Jp9Abbbaladfgla8Ja8Fa8Fpmlvorlvorlvorlvorp9Ug8Jp9Abbbaladfgla8Ja8Fa8FpmwDqkwDqkwDqkwDqkp9Ug8Jp9Abbbaladfgla8Ja8Fa8FpmxmPsxmPsxmPsxmPsp9Ug8Jp9Abbbaladfgla8Ja8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLg8Fcep9Ta8Faap9op9Hp9rg8Fp9Ug8Jp9Abbbaladfgla8Ja8Fa8Fpmlvorlvorlvorlvorp9Ug8Jp9Abbbaladfgla8Ja8Fa8FpmwDqkwDqkwDqkwDqkp9Ug8Jp9Abbbaladfgla8Ja8Fa8FpmxmPsxmPsxmPsxmPsp9Ug8Jp9Abbbaladfgla8Ja8Ka8LpmwDKYqk8AExm35Ps8E8Fg8Fcep9Ta8Faap9op9Hp9rg8Fp9Ugap9Abbbaladfglaaa8Fa8Fpmlvorlvorlvorlvorp9Ugap9Abbbaladfglaaa8Fa8FpmwDqkwDqkwDqkwDqkp9Ugap9Abbbaladfglaaa8Fa8FpmxmPsxmPsxmPsxmPsp9Ug8Jp9AbbbaladfhlaoczfgoaQ6mbxikkaQTmeavcjdfa8Afhlava8Afpbdbh8Jcbhoinalavcj;cbfaofpblbg8KaYaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaLaofpblbg8NaKaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLg8Fcep:nea8Fpxebebebebebebebebgap9op:bep9rg8Fa8Jp:oeg8Jp9Abbbaladfgla8Ja8Fa8Fpmlvorlvorlvorlvorp:oeg8Jp9Abbbaladfgla8Ja8Fa8FpmwDqkwDqkwDqkwDqkp:oeg8Jp9Abbbaladfgla8Ja8Fa8FpmxmPsxmPsxmPsxmPsp:oeg8Jp9Abbbaladfgla8Ja8Ma8PpmwDKYqk8AExm35Ps8E8Fg8Fcep:nea8Faap9op:bep9rg8Fp:oeg8Jp9Abbbaladfgla8Ja8Fa8Fpmlvorlvorlvorlvorp:oeg8Jp9Abbbaladfgla8Ja8Fa8FpmwDqkwDqkwDqkwDqkp:oeg8Jp9Abbbaladfgla8Ja8Fa8FpmxmPsxmPsxmPsxmPsp:oeg8Jp9Abbbaladfgla8Ja8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLg8Fcep:nea8Faap9op:bep9rg8Fp:oeg8Jp9Abbbaladfgla8Ja8Fa8Fpmlvorlvorlvorlvorp:oeg8Jp9Abbbaladfgla8Ja8Fa8FpmwDqkwDqkwDqkwDqkp:oeg8Jp9Abbbaladfgla8Ja8Fa8FpmxmPsxmPsxmPsxmPsp:oeg8Jp9Abbbaladfgla8Ja8Ka8LpmwDKYqk8AExm35Ps8E8Fg8Fcep:nea8Faap9op:bep9rg8Fp:oegap9Abbbaladfglaaa8Fa8Fpmlvorlvorlvorlvorp:oegap9Abbbaladfglaaa8Fa8FpmwDqkwDqkwDqkwDqkp:oegap9Abbbaladfglaaa8Fa8FpmxmPsxmPsxmPsxmPsp:oeg8Jp9AbbbaladfhlaoczfgoaQ6mbxdkkaQTmbcbhocbalcl4gl9Rc8FGhiavcjdfa8Afhrava8Afpbdbhainaravcj;cbfaofpblbg8JaYaofpblbg8KpmbzeHdOiAlCvXoQrLg8LaLaofpblbg8MaKaofpblbg8NpmbzeHdOiAlCvXoQrLgypmbezHdiOAlvCXorQLg8Faip:Rea8Falp:Tep9qg8Faap9rgap9Abbbaradfgraaa8Fa8Fpmlvorlvorlvorlvorp9rgap9Abbbaradfgraaa8Fa8FpmwDqkwDqkwDqkwDqkp9rgap9Abbbaradfgraaa8Fa8FpmxmPsxmPsxmPsxmPsp9rgap9Abbbaradfgraaa8LaypmwDKYqk8AExm35Ps8E8Fg8Faip:Rea8Falp:Tep9qg8Fp9rgap9Abbbaradfgraaa8Fa8Fpmlvorlvorlvorlvorp9rgap9Abbbaradfgraaa8Fa8FpmwDqkwDqkwDqkwDqkp9rgap9Abbbaradfgraaa8Fa8FpmxmPsxmPsxmPsxmPsp9rgap9Abbbaradfgraaa8Ja8KpmwKDYq8AkEx3m5P8Es8Fg8Ja8Ma8NpmwKDYq8AkEx3m5P8Es8Fg8KpmbezHdiOAlvCXorQLg8Faip:Rea8Falp:Tep9qg8Fp9rgap9Abbbaradfgraaa8Fa8Fpmlvorlvorlvorlvorp9rgap9Abbbaradfgraaa8Fa8FpmwDqkwDqkwDqkwDqkp9rgap9Abbbaradfgraaa8Fa8FpmxmPsxmPsxmPsxmPsp9rgap9Abbbaradfgraaa8Ja8KpmwDKYqk8AExm35Ps8E8Fg8Faip:Rea8Falp:Tep9qg8Fp9rgap9Abbbaradfgraaa8Fa8Fpmlvorlvorlvorlvorp9rgap9Abbbaradfgraaa8Fa8FpmwDqkwDqkwDqkwDqkp9rgap9Abbbaradfgraaa8Fa8FpmxmPsxmPsxmPsxmPsp9rgap9AbbbaradfhraoczfgoaQ6mbkka8Aclfg8Aad6mbkdnaCad2goTmbaOavcjdfao;8qbbkdnammbavavcjdfaCcufad2fad;8qbbkaCaHfhHc9:hoaAhPaAmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkNsezu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhldnaeTmbcmcsaDceSEhkcbhxcbhmcbhrcbhicbhoindnalaq9nmbc9:hoxikdndnawRbbgDc;Ve0mbavc;abfaoaDcu7gPcl4fcsGcitfgsydlhzasydbhHdndnaDcsGgsak9pmbavaiaPfcsGcdtfydbaxasEhDaxasTgOfhxxekdndnascsSmbcehOasc987asamffcefhDxekalcefhDal8SbbgscFeGhPdndnascu9mmbaDhlxekalcvfhlaPcFbGhPcrhsdninaD8SbbgOcFbGastaPVhPaOcu9kmeaDcefhDascrfgsc8J9hmbxdkkaDcefhlkcehOaPce4cbaPceG9R7amfhDkaDhmkavc;abfaocitfgsaDBdbasazBdlavaicdtfaDBdbavc;abfaocefcsGcitfgsaHBdbasaDBdlaocdfhoaOaifhidnadcd9hmbabarcetfgsaH87ebasclfaD87ebascdfaz87ebxdkabarcdtfgsaHBdbascwfaDBdbasclfazBdbxekdnaDcpe0mbavaiaqaDcsGfRbbgscl4gP9RcsGcdtfydbaxcefgOaPEhDavaias9RcsGcdtfydbaOaPTgzfgOascsGgPEhsaPThPdndnadcd9hmbabarcetfgHax87ebaHclfas87ebaHcdfaD87ebxekabarcdtfgHaxBdbaHcwfasBdbaHclfaDBdbkavaicdtfaxBdbavc;abfaocitfgHaDBdbaHaxBdlavaicefgicsGcdtfaDBdbavc;abfaocefcsGcitfgHasBdbaHaDBdlavaiazfgicsGcdtfasBdbavc;abfaocdfcsGcitfgDaxBdbaDasBdlaocifhoaiaPfhiaOaPfhxxekaxcbalRbbgsEgHaDc;:eSgDfhOascsGhAdndnascl4gCmbaOcefhzxekaOhzavaiaC9RcsGcdtfydbhOkdndnaAmbazcefhxxekazhxavaias9RcsGcdtfydbhzkdndnaDTmbalcefhDxekalcdfhDal8SbegPcFeGhsdnaPcu9kmbalcofhHascFbGhscrhldninaD8SbbgPcFbGaltasVhsaPcu9kmeaDcefhDalcrfglc8J9hmbkaHhDxekaDcefhDkasce4cbasceG9R7amfgmhHkdndnaCcsSmbaDhsxekaDcefhsaD8SbbglcFeGhPdnalcu9kmbaDcvfhOaPcFbGhPcrhldninas8SbbgDcFbGaltaPVhPaDcu9kmeascefhsalcrfglc8J9hmbkaOhsxekascefhskaPce4cbaPceG9R7amfgmhOkdndnaAcsSmbashlxekascefhlas8SbbgDcFeGhPdnaDcu9kmbascvfhzaPcFbGhPcrhDdninal8SbbgscFbGaDtaPVhPascu9kmealcefhlaDcrfgDc8J9hmbkazhlxekalcefhlkaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabarcetfgDaH87ebaDclfaz87ebaDcdfaO87ebxekabarcdtfgDaHBdbaDcwfazBdbaDclfaOBdbkavc;abfaocitfgDaOBdbaDaHBdlavaicdtfaHBdbavc;abfaocefcsGcitfgDazBdbaDaOBdlavaicefgicsGcdtfaOBdbavc;abfaocdfcsGcitfgDaHBdbaDazBdlavaiaCTaCcsSVfgicsGcdtfazBdbaiaATaAcsSVfhiaocifhokawcefhwaocsGhoaicsGhiarcifgrae6mbkkcbc99alaqSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?o(e):o(i),r,a=WebAssembly.instantiate(s,{}).then(function(b){r=b.instance,r.exports.__wasm_call_ctors()});function o(b){for(var _=new Uint8Array(b.length),y=0;y<b.length;++y){var M=b.charCodeAt(y);_[y]=M>96?M-97:M>64?M-39:M+4}for(var E=0,y=0;y<b.length;++y)_[E++]=_[y]<60?n[_[y]]:(_[y]-60)*64+_[++y];return _.buffer.slice(0,E)}function c(b,_,y,M,E,p,l){var m=b.exports.sbrk,A=M+3&-4,T=m(A*E),C=m(p.length),I=new Uint8Array(b.exports.memory.buffer);I.set(p,C);var k=_(T,M,E,C,p.length);if(k==0&&l&&l(T,A,E),y.set(I.subarray(T,T+M*E)),m(T-m(0)),k!=0)throw new Error("Malformed buffer data: "+k)}var u={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},d=[],f=0;function x(b){var _={object:new Worker(b),pending:0,requests:{}};return _.object.onmessage=function(y){var M=y.data;_.pending-=M.count,_.requests[M.id][M.action](M.value),delete _.requests[M.id]},_}function v(b){for(var _="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(s)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+g.name+";"+c.toString()+g.toString(),y=new Blob([_],{type:"text/javascript"}),M=URL.createObjectURL(y),E=d.length;E<b;++E)d[E]=x(M);for(var E=b;E<d.length;++E)d[E].object.postMessage({});d.length=b,URL.revokeObjectURL(M)}function S(b,_,y,M,E){for(var p=d[0],l=1;l<d.length;++l)d[l].pending<p.pending&&(p=d[l]);return new Promise(function(m,A){var T=new Uint8Array(y),C=++f;p.pending+=b,p.requests[C]={resolve:m,reject:A},p.object.postMessage({id:C,count:b,size:_,source:T,mode:M,filter:E},[T.buffer])})}function g(b){var _=b.data;self.ready.then(function(y){if(!_.id)return self.close();try{var M=new Uint8Array(_.count*_.size);c(y,y.exports[_.mode],M,_.count,_.size,_.source,y.exports[_.filter]),self.postMessage({id:_.id,count:_.count,action:"resolve",value:M},[M.buffer])}catch(E){self.postMessage({id:_.id,count:_.count,action:"reject",value:E})}})}return{ready:a,supported:!0,useWorkers:function(b){v(b)},decodeVertexBuffer:function(b,_,y,M,E){c(r,r.exports.meshopt_decodeVertexBuffer,b,_,y,M,r.exports[u[E]])},decodeIndexBuffer:function(b,_,y,M){c(r,r.exports.meshopt_decodeIndexBuffer,b,_,y,M)},decodeIndexSequence:function(b,_,y,M){c(r,r.exports.meshopt_decodeIndexSequence,b,_,y,M)},decodeGltfBuffer:function(b,_,y,M,E,p){c(r,r.exports[h[E]],b,_,y,M,r.exports[u[p]])},decodeGltfBufferAsync:function(b,_,y,M,E){return d.length>0?S(b,_,y,h[M],u[E]):a.then(function(){var p=new Uint8Array(b*_);return c(r,r.exports[h[M]],p,b,_,y,r.exports[u[E]]),p})}}})();var qi=(i,e={})=>{let t=JSON.stringify({type:i,...e});window.Renardeau&&window.Renardeau.postMessage(t),(window.__messages||(window.__messages=[])).push(t)},Lv=new cl().setMeshoptDecoder(Dp),Fp=i=>new Promise((e,t)=>Lv.load(i,e,void 0,t));function Np(i,e,t=!1){let n=new un().setFromObject(i).getSize(new F);i.scale.multiplyScalar(e/Math.max(t?Math.max(n.x,n.z):n.y,.001));let s=new un().setFromObject(i),r=s.getCenter(new F);i.position.x-=r.x,i.position.z-=r.z,i.position.y-=s.min.y;let a=new kt;return a.add(i),i.traverse(o=>{o.isMesh&&(o.castShadow=!0,o.frustumCulled=!1)}),a}function Up(i,{alpha:e=!1,exposition:t=1.05}={}){let n=new el({canvas:i,antialias:!0,alpha:e,powerPreference:"high-performance"});return n.setPixelRatio(Math.min(devicePixelRatio,2)),e&&n.setClearColor(0,0),n.outputColorSpace=wt,n.toneMapping=Ua,n.toneMappingExposure=t,n.shadowMap.enabled=!0,n.shadowMap.type=oc,n}function Op(i,e=null){let t=[1.75,1.5,1.3,1.1,.9],n=0,s=null,r=0,a=0,o=0,c=0,u=!1,h=()=>{let d=Math.min(devicePixelRatio,t[n]);d!==i.getPixelRatio()&&i.setPixelRatio(d)};return h(),d=>{if(u)return;if(s===null||d-s>250){s=r=d,a=0;return}if(s=d,++a<30||d-r<900)return;let f=(d-r)/a;if(r=d,a=0,f<20.5){o=0;return}c=o&&f>o*.94?c+1:0,o=f,c>=3?(n=Math.max(0,n-3),u=!0):n<t.length-1?n++:(u=!0,e&&(e.shadow.autoUpdate=!1,e.shadow.intensity=0)),h()}}function wh(i=1.5,e=1.1){let t=document.createElement("canvas");t.width=t.height=128;let n=t.getContext("2d"),s=n.createRadialGradient(64,64,0,64,64,64);s.addColorStop(0,"rgba(35,50,74,0.45)"),s.addColorStop(1,"rgba(35,50,74,0)"),n.fillStyle=s,n.fillRect(0,0,128,128);let r=new Ke(new Sn(i,e),new St({map:new ws(t),transparent:!0,depthWrite:!1}));return r.rotation.x=-Math.PI/2,r.position.y=.002,r}function Bp(){let i=[];return{animer:(e,t)=>new Promise(n=>i.push({duree:e,t:0,fn:t,ok:n})),maj(e){for(let t=i.length-1;t>=0;t--){let n=i[t];n.t+=e,n.fn(Math.min(1,n.t/n.duree)),n.t>=n.duree&&(i.splice(t,1),n.ok())}}}}var Cn="Idle_11",hl=["Talk_with_Hands_Open","Talk_with_Left_Hand_Raised","Talk_with_Right_Hand_Open"],Fv=new Set([Cn,"Walking","Running","Listening_Gesture",...hl]),Nv=new F(1,0,0),Uv=new F(0,1,0),Ov=new F(0,0,1),Bv=["Grimace","Rire","Surpris","GrimaceJoues","Coeur","Bisou","TopLa","JouesGonflees","Chatouilles","LeverLaMain","Hop_with_Arms_Raised","Agree_Gesture"],kv=["LeverLaMain","Reflechir","Idee","PouceLeve","Timide","Bailler","JouesGonflees"],kp={Victory_Cheer:["Victory_Cheer","Applaudir","LeverLesBras","Hourra"],Motivational_Cheer:["Motivational_Cheer","PouceLeve","Fort"]},zv=i=>{let e=kp[i];return e?e[Math.floor(Math.random()*e.length)]:i},Gv=new Set(kp.Victory_Cheer),Hv=new Set([...Gv,"Motivational_Cheer","Hop_with_Arms_Raised","Bubble_Dance","Wave_One_Hand","Clapping_Run","LeverLaMain","Rire","Chatouilles","DeuxPouces","TopLa","Tourner","Grimace"]);function Vv(i){i.updateWorldMatrix(!0,!0);let e=i.getWorldQuaternion(new ct).invert(),t={};for(let g of["Tail1","Tail2","Tail3","LeftEar1","LeftEar2","RightEar1","RightEar2","Jaw","Head"]){let b=i.getObjectByName(g)||i.getObjectByName(`mixamorig${g}`);if(!b)continue;let _=e.clone().multiply(b.getWorldQuaternion(new ct)).invert();t[g]={o:b,pose:b.quaternion.clone(),x:Nv.clone().applyQuaternion(_),y:Uv.clone().applyQuaternion(_),z:Ov.clone().applyQuaternion(_)}}let n=new ct,s=(g,b,_)=>{let y=t[g];y&&y.o.quaternion.multiply(n.setFromAxisAngle(y[b],_))},r=0,a=0,o=0,c=0,u=0,h=0,d=2,f="Left",x=1,v=new ke,S=new ke;return{levres:null,regarder(g,b,_=2.5){v.set(ks.clamp(Number(g)||0,-1,1),ks.clamp(Number(b)||0,-1,1)),h=r+_},egayer(){c=1},avant(){for(let g of Object.values(t))g.o.quaternion.copy(g.pose)},apres(g,b="",_=!1,y=0){var A;let M=hl.includes(b),E=Hv.has(b);r+=g,t.Head&&t.Head.pose.copy(t.Head.o.quaternion),c=Math.max(0,c-g/2.5),o+=(Math.max(E?1:0,c)-o)*Math.min(1,g*4),a+=g*(1.9+o*8);let p=.13+o*.17+(M?.04:0);for(let[T,C]of["Tail1","Tail2","Tail3"].entries())s(C,"y",Math.sin(a-T*.7)*p*(.8+T*.3)),s(C,"x",Math.sin(r*1.1-T*.5)*.04);r>d&&(x=0,f=Math.random()<.5?"Left":"Right",d=r+2.5+Math.random()*4),x=Math.min(1,x+g/.45);let l=Math.sin(x*Math.PI*4)*(1-x)*.3;for(let T of["Left","Right"]){let C=T==="Left"?1:-1,I=(T===f?l:0)+Math.sin(r*1.3+C)*.025+o*.09*Math.sin(a*.5);s(`${T}Ear1`,"z",C*I),s(`${T}Ear2`,"z",C*I*.8)}(A=this.levres)==null||A.maj(g,{parle:_,nom:b,ou:y,gaiete:o});let m=Math.abs(Math.sin(r*11.5))*(.55+.45*Math.sin(r*5.3+1))*(Math.sin(r*1.7)>-.85?1:.1);u+=((M?m:o*.35)-u)*Math.min(1,g*22),this.levres||s("Jaw","x",u*.16),r>h&&v.set(0,0),S.lerp(v,Math.min(1,g*5)),s("Head","y",S.x*.5),s("Head","x",-S.y*.28)}}}function zp(i,{fondu:e=.35,vivant:t=!1}={}){let n=new Ls(i.scene),s=Vv(i.scene),r={};for(let l of i.animations)r[l.name]=n.clipAction(l);if(!r[Cn])throw new Error(`animation ${Cn} absente`);let a=fp(i.scene,r[Cn].getClip()),o=l=>{if(Object.hasOwn(r,l))return r[l];let m=a.clip(l);return m?r[l]=n.clipAction(m):null},c=null,u="",h="",d=0,f=0,x=0,v=null,S=12,g=(l,m)=>{let A=l.filter(T=>T!==m);return A[Math.floor(Math.random()*A.length)]},b=()=>{let l=c==null?void 0:c.getClip().name;return hl.includes(l)||l&&l===v},_=[];function y(l,m){let A=o(l);return A?(S=x+9+Math.random()*9,A===c&&m||(A.reset(),A.setLoop(m?Va:Jc,1/0),A.clampWhenFinished=!m,A.setEffectiveWeight(1),A.play(),c&&c!==A&&c.crossFadeTo(A,e,!1),c=A,qi("animation",{nom:l})),!0):!1}function M(){u=v&&u!==v?v:g(hl,u),y(u,!1)}let E=()=>{for(;_.length;)if(y(_.shift(),!1))return;y(Cn,!0)};n.addEventListener("finished",l=>{l.action===c&&(x<d?M():E())});let p=()=>c&&c.loop===Va;return{actions:r,lancer:y,jouer(l,{boucle:m}={}){var A,T;d=0,(A=s.levres)==null||A.taire(),_.length=0,y(l,m!=null?m:Fv.has(l)||!!((T=as[l])!=null&&T.boucle))},presenter(l){v=l&&o(l)?l:null},parler(l,m=[],A=!1,{piste:T,debut:C}={}){var I;(I=s.levres)==null||I.parler(T,C),d=x+Math.max(0,Number(l)||0),_.length=0,_.push(...m),d<=x?p()&&E():(A||p())&&M()},dire(l,{piste:m,debut:A}={}){var T;(T=s.levres)==null||T.parler(m,A),f=x+l},enchainer(l){d=0,_.length=0,_.push(...l),E()},set levres(l){s.levres=l},reagir(l){y(zv(l?"Victory_Cheer":"Motivational_Cheer"),!1)},regarder:s.regarder,toucher(){s.egayer(),(c==null?void 0:c.getClip().name)===Cn&&(h=g(Bv,h),y(h,!1))},get courante(){return c==null?void 0:c.getClip().name},maj(l){x+=l,s.avant(),n.update(l),s.apres(l,c==null?void 0:c.getClip().name,x<Math.max(d,f),c==null?void 0:c.time),t&&x>S&&c===r[Cn]&&y(g(kv),!1),d&&x>=d&&b()&&(d=0,E())}}}function Lp(i=.05){let e=null,t=1/60,n=0;return s=>{let r=e===null?.016666666666666666:s-e>400?i:Math.max(0,(s-e)/1e3);(e===null||s-e>400)&&(t=r,n=0),e=s,t+=(r-t)*.15,n+=r;let a=Math.min(i,Math.max(.001,t+(n-t)*.2));return n=Math.min(.1,n-a),a}}function Wv(i,e){let t=!!window.__dort,n=!1,s=()=>{let r=!t&&!document.hidden;r!==n&&(n=r,r?i():e())};window.dormir=r=>{t=window.__dort=!!r,s()},document.addEventListener("visibilitychange",s),s()}function Gp(i,e,t=.05,n=null){let s=Lp(t);Wv(()=>{s=Lp(t),i.setAnimationLoop(r=>{n==null||n(r),e(s(r))})},()=>i.setAnimationLoop(null))}var Hp=["fille","garcon","douce","homme","geant","rigolote","robot"],Vp=i=>i[Math.floor(Math.random()*i.length)];function Wp({contexte:i,noms:e,levres:t,muet:n=!1}){let s=e.map((S,g)=>Hp.includes(S)?S:Hp[g]),r=new Map,a={},o=null,c=0,u=0;n||fetch("/voix/bouches.json").then(S=>S.json()).then(S=>{a=S}).catch(()=>{});let h=S=>(r.has(S)||r.set(S,fetch(`/voix/${S}.mp3`).then(g=>{if(!g.ok)throw new Error(S);return g.arrayBuffer()}).then(g=>i().decodeAudioData(g)).catch(()=>null)),r.get(S)),d=(S,g,b=!1)=>{let _=i(),y=_.createBufferSource(),M=_.createGain();return y.buffer=S,y.loop=b,M.gain.value=g,y.connect(M).connect(_.destination),y.start(),y},f=S=>new Promise(g=>{setTimeout(g,S)}),x=(S,g)=>S==="arbitre"?`recre-arbitre-${g}`:`recre-${s[S]}-${g}`;async function v(S,g,{patience:b=900}={}){let _=await h(S);if(!_||i().state!=="running")return;let y=c-Date.now();if(y>b)return;c=Date.now()+Math.max(0,y)+_.duration*1e3+90,y>0&&await f(y),d(_,1),g!=="arbitre"&&t(g,a[S],Date.now(),_.duration)}return{dire(S,g,{chance:b=1,..._}={}){!n&&Math.random()<b&&v(x(S,Vp([].concat(g))),S,_)},async suite(S){if(n)return;let g=++u;for(let[b,_,y=1]of S){if(g!==u)return;Math.random()<y&&(await v(x(b,Vp([].concat(_))),b),await f(Math.max(0,c-Date.now())))}},mot(S,g){n||v(`avatar-${s[S]}-${g}`,S,{patience:3e3})},async foule(S,g=.5){if(n)return;let b=await h(`recre-foule-${S}`);b&&i().state==="running"&&d(b,g)},async cour(S=.16){if(n||o)return;o=!0;let g=await h("recre-cour");g&&d(g,S,!0)},preparer(S){if(!n)for(let[g,b]of S)for(let _ of b)h(x(g,_))},sons:r}}var qp={large:2.4,haut:1.95,z:-6},eo=5,dl=5,Xp=(i,e,t)=>Math.abs(i-t)<(e>1.5?.55:.95),jp=i=>Math.abs(i-.5)<.09,vn={R:1.45,r:.085,C:.115,vmax:5.2,frein:1.55,depart:2.05};function Kp(){let i=[{x:0,z:0}];for(let e=0;e<6;e++){let[t,n]=[[1,0],[.5,.866],[-.5,.866],[-1,0],[-.5,-.866],[.5,-.866]][e];i.push({x:t*.52,z:n*.52})}return i.map(e=>({...e,vx:0,vz:0,r:vn.r,m:1,la:!0}))}function Jp(i,e=1/240){let t=!1;for(let n of i){if(!n.la)continue;let s=Math.sqrt(n.vx*n.vx+n.vz*n.vz);if(s<.02){n.vx=n.vz=0;continue}t=!0;let r=Math.max(0,s-vn.frein*e)/s;n.vx*=r,n.vz*=r,n.x+=n.vx*e,n.z+=n.vz*e}for(let n=0;n<i.length;n++)for(let s=n+1;s<i.length;s++){let r=i[n],a=i[s];if(!r.la||!a.la)continue;let o=a.x-r.x,c=a.z-r.z,u=Math.sqrt(o*o+c*c),h=r.r+a.r;if(u>=h||u===0)continue;let d=o/u,f=c/u,x=r.m+a.m,v=h-u;r.x-=d*v*a.m/x,r.z-=f*v*a.m/x,a.x+=d*v*r.m/x,a.z+=f*v*r.m/x;let S=(r.vx-a.vx)*d+(r.vz-a.vz)*f;if(S<=0)continue;let g=1.92*S/x;r.vx-=g*a.m*d,r.vz-=g*a.m*f,a.vx+=g*r.m*d,a.vz+=g*r.m*f}return t}var Yp=i=>i.x*i.x+i.z*i.z>vn.R*vn.R,Zp={pingpong:{L:1.45,l:.85,y:.8,Z:1.95,filet:.17,balle:.045,portee:.42,temps:[1.75,1.05],marge:1.25,haut:.42,frappe:1.05},tennis:{L:6,l:2.6,y:0,Z:6.6,filet:.85,balle:.09,portee:.85,temps:[2.2,1.35],marge:3.1,haut:1.9,frappe:.95}};function fl(i,e,t,n){let s=e?-1:1,r=i.Z*s*.96,a=-i.L*s*.62,o=-r,c=(r-a)/(r-o);return{za:r,zb:a,zc:o,k:c,xc:t+(n-t)/c}}function $p(i,e,t,n,s){let{za:r,zb:a,zc:o,k:c,xc:u}=fl(i,e,t,n),h=(f,x,v,S)=>f+(x-f)*S+4*v*S*(1-S);if(s<c){let f=s/c;return{x:t+(n-t)*f,y:h(i.frappe,i.y+i.balle,i.haut,f),z:r+(a-r)*f}}let d=(s-c)/(1-c);return{x:n+(u-n)*d,y:h(i.y+i.balle,i.frappe,i.haut*.35,d),z:a+(o-a)*d}}var yn=new URLSearchParams(location.search),fn=i=>document.querySelector(i),{min:Mi,max:ls,abs:to,sin:js,PI:Yt,random:Gt}=Math,qr=yn.get("jeu")||"cour",_t=yn.get("mode")||"solo",sn=_t==="ligne"&&Number(yn.get("cote"))||0,Rh=yn.has("vite")?4:1,Gn=[yn.get("na")||"Moi",yn.get("nb")||"Copain"],Si=i=>_t==="deux"||i===sn,ai=i=>_t==="solo"&&i===1,Nt=(i,e,t)=>ls(e,Mi(t,i)),oi,ht,kn,Xi,qt=null,Ti=[0,0],Ei=!1;var st=[null,null],Xs=Bp(),Ai=i=>Xs.animer(i,()=>{}),Jr=new F,Yr=new F,pl=new F,ci=null,Lh=()=>ci||(ci=new AudioContext);function li(i,e=.09,t="sine",n=.12,s=i){try{let r=Lh().currentTime,a=ci.createOscillator(),o=ci.createGain();a.type=t,a.frequency.setValueAtTime(i,r),a.frequency.exponentialRampToValueAtTime(s,r+e),o.gain.setValueAtTime(n,r),o.gain.exponentialRampToValueAtTime(.001,r+e),a.connect(o).connect(ci.destination),a.start(r),a.stop(r+e)}catch{}}var At=Wp({contexte:Lh,noms:[yn.get("va"),yn.get("vb")],levres:(i,e,t,n)=>{var s;return(s=st[i])==null?void 0:s.pilote.dire(n,{piste:e,debut:t})},muet:qr==="cour"||yn.has("vite")}),Ch=!1;function Fh(){if(Lh().state!=="running"){Ch=!0;return}Ch=!1,At.cour(),At.suite([["arbitre",qr]])}var nm=()=>[523,659,784].forEach((i,e)=>setTimeout(()=>li(i,.18,"triangle",.12),e*90)),zn=(i,e={})=>new Qt({color:i,roughness:.85,...e}),dn=(i,e,t=0,n=0,s=0,r=ht)=>{let a=new Ke(i,e);return a.position.set(t,n,s),a.castShadow=a.receiveShadow=!0,r.add(a),a},Bn=(i,e,t,n,s,r,a,o)=>dn(new Un(i,e,t),zn(n),s,r,a,o),Xr=(i,e,t,n,s=ht)=>{let r=new F(...i),a=new F(...e),o=dn(new ti(t,t,r.distanceTo(a),10),n,0,0,0,s);return o.position.copy(r).lerp(a,.5),o.quaternion.setFromUnitVectors(new F(0,1,0),a.clone().sub(r).normalize()),o},Pn=(i,e,t,n,s=16777215,r=.012)=>{let a=new Ke(new Sn(i,e),new St({color:s}));return a.rotation.x=-Yt/2,a.position.set(t,r,n),ht.add(a),a},Ks=(i,e,t)=>{let n=document.createElement("canvas");n.width=i,n.height=e,t(n.getContext("2d"));let s=new ws(n);return s.colorSpace=wt,s.anisotropy=4,s};function qv(){ht.background=new De("#bfe6ff"),ht.fog=new pa("#cfeaf7",24,60);let i=Ks(512,512,o=>{o.fillStyle="#8fcf6a",o.fillRect(0,0,512,512);for(let c=0;c<2600;c++)o.fillStyle=`hsla(${95+Gt()*20},48%,${50+Gt()*16}%,.35)`,o.fillRect(Gt()*512,Gt()*512,3,7)});i.wrapS=i.wrapT=qn,i.repeat.set(16,16);let e=new Ke(new Sn(90,90),new Qt({map:i,roughness:1}));e.rotation.x=-Yt/2,e.position.y=-.01,e.receiveShadow=!0,ht.add(e);for(let o of[-1,1]){let c=new kt;c.position.set(o*1.5,0,o*19),c.rotation.y=o>0?Yt:0,ht.add(c),Bn(17,4.6,4,16177576,0,2.3,0,c),Bn(17.6,.5,4.6,12999220,0,4.8,0,c),Bn(4,6,4.8,15911306,0,3,.1,c);let u=dn(new Ta(3.4,1.8,4),zn(12999220),0,6.9,.1,c);u.rotation.y=Yt/4;for(let d=-3;d<=3;d++)if(d)for(let f of[1.3,3.2])Bn(1.5,1.2,.1,16777215,d*2.15,f,2.02,c),Bn(1.26,.96,.12,8373480,d*2.15,f,2.04,c);Bn(1.7,2.4,.12,3111108,0,1.2,2.5,c);let h=new Ke(new Sn(3.6,.9),new St({transparent:!0,map:Ks(720,180,d=>{d.fillStyle="#23324a",d.font="800 104px Baloo2,sans-serif",d.textAlign="center",d.fillText("L'\xE9cole de Riko",360,126)})}));h.position.set(0,4.2,2.52),c.add(h)}let t=zn(8016434),n=[4168267,5746767,3050327].map(o=>zn(o)),s=new Ea(1,2);for(let[o,[c,u]]of[[-8,-10],[9,-11],[-10,3],[10,5],[-9,12],[8.5,13],[-11.5,-4],[11.5,-4]].entries()){dn(new ti(.2,.28,2,8),t,c,1,u);for(let[h,d,f,x]of[[0,2.9,0,1.4],[.8,2.4,.3,.95],[-.8,2.5,-.2,1]])dn(s,n[o%3],c+h,d,u+f).scale.setScalar(x)}let r=zn(15246683),a=zn(16777215);for(let o of[-7.4,7.4]){for(let c=-9;c<=9;c+=1.5)dn(new Un(.12,.9,.12),a,o,.45,c);Bn(.08,.1,18,16777215,o,.7,0),Bn(.08,.1,18,16777215,o,.35,0)}for(let o of[-1,1]){let c=new kt;c.position.set(o*6.1,0,o*2),c.rotation.y=-o*Yt/2,ht.add(c),dn(new Un(2.2,.1,.5),r,0,.5,0,c),dn(new Un(2.2,.4,.08),r,0,.85,-.24,c);for(let u of[-.9,.9])Bn(.1,.5,.4,5333114,u,.25,0,c)}}var jr=(i,e,t=14256730)=>{let n=dn(new Sn(i,e),zn(t,{roughness:1}),0,.002,0);return n.rotation.x=-Yt/2,n.castShadow=!1,n};function Nh(i,e){let t=Ks(512,256,n=>{if(i==="foot"){n.fillStyle="#fff",n.fillRect(0,0,512,256),n.fillStyle="#23324a";for(let s=0;s<4;s++)for(let r=0;r<6;r++){n.beginPath();for(let a=0;a<5;a++)n.lineTo(r*85+s%2*42+20*js(a*1.257),32+s*64-20*Math.cos(a*1.257));n.fill()}}else if(i==="basket"){n.fillStyle="#e8731a",n.fillRect(0,0,512,256),n.strokeStyle="#5a2c10",n.lineWidth=7;for(let s of[64,192,320,448])n.beginPath(),n.moveTo(s,0),n.lineTo(s,256),n.stroke();n.beginPath(),n.moveTo(0,128),n.lineTo(512,128),n.stroke()}else if(n.fillStyle=i==="tennis"?"#d8f04a":"#ffffff",n.fillRect(0,0,512,256),i==="tennis"){n.strokeStyle="#fff",n.lineWidth=12,n.beginPath();for(let s=0;s<=512;s+=8)n.lineTo(s,128+70*js(s/40.7));n.stroke()}});return dn(new Ar(e,28,18),new Qt({map:t,roughness:i==="pingpong"?.4:.75}))}async function Ph(i,e,t=""){let n=await Fp(`/3d/renardeau.glb?perso=${encodeURIComponent(e)}${t?`&tenue=${encodeURIComponent(t)}`:""}`);st[i]&&ht.remove(st[i].groupe);let s=new kt,r=Np(n.scene,1.7),a=wh(1.1,.9);s.add(r,a),s.rotation.y=i?0:Yt,ht.add(s);let o=await Mp(n.scene).catch(()=>null),c=zp(n,{vivant:!0});o&&(c.levres=Tp(o)),c.lancer(Cn,!0);let u=n.scene.getObjectByName("mixamorigRightHand")||n.scene.getObjectByName("RightHand");return st[i]={id:e,groupe:s,corps:r,pilote:c,mainDroite:u}}var In=(i,e)=>{var t;return(t=st[i])==null?void 0:t.pilote.jouer(e,{boucle:!1})};function Qp(i,e){let t=st[i],n=new kt,s=zn(i?3111108:13975595,{roughness:.6}),r=zn(13210197);if(e==="pingpong"){let o=dn(new ti(.1,.1,.022,28),s,0,.17,0,n);o.rotation.x=Yt/2,dn(new ti(.016,.018,.13,10),r,0,.02,0,n)}else{dn(new wr(.14,.014,8,32),s,0,.42,0,n).scale.y=1.25,dn(new ti(.018,.02,.27,10),r,0,.1,0,n);let o=new Ke(new Er(.14,28),new St({side:2,transparent:!0,map:Ks(128,128,c=>{c.strokeStyle="#ffffffdd",c.lineWidth=2;for(let u=4;u<128;u+=11)c.beginPath(),c.moveTo(u,0),c.lineTo(u,128),c.moveTo(0,u),c.lineTo(128,u),c.stroke()})}));o.position.y=.42,o.scale.y=1.25,n.add(o)}let a=new F;t.mainDroite.updateWorldMatrix(!0,!1),t.mainDroite.getWorldScale(a),n.scale.setScalar(1/a.x),n.position.y=.07/a.x,n.rotation.x=.5,t.mainDroite.add(n)}var zt=(i="")=>{fn("#consigne").textContent=i},em=0;function Js(i){let e=fn("#annonce");e.textContent=i,e.classList.add("la"),clearTimeout(em),em=setTimeout(()=>e.classList.remove("la"),1100/Rh)}function Ys(i=null){[...fn("#score").children].forEach((e,t)=>{e.children[0].textContent=Gn[t],e.children[1].textContent=Ti[t],e.classList.toggle("joue",i===t)})}function Kr(i=[]){fn("#bas").replaceChildren(...i.map(([e,t])=>{let n=document.createElement("button");return n.textContent=e,n.onclick=()=>{im(),t()},n}))}function im(){(ci==null?void 0:ci.state)==="suspended"&&ci.resume().then(()=>{Ch&&!Ei&&Fh()})}var Uh=0,no=[],Ih=()=>Uh*1e3+qt.manche(),cs=i=>{_t==="ligne"&&qi("envoi",{m:{...i,c:Ih()}})};function sm(){for(;no.length&&!Ei&&no[0].c<=Ih();){let i=no.shift();i.c===Ih()&&qt.recu(i)}}function Oh(i){Ti[i]++,nm(),In(i,Gt()<.5?"Hourra":"JaiGagne"),In(1-i,"Applaudir"),Ys()}var Bh=!1;function gl(){Ei=!0,Kr(),zt(),fn("#jauge").hidden=!0;let[i,e]=Ti,t=i===e?null:i>e?0:1;fn("#fin h1").textContent=t===null?"\xC9galit\xE9 !":_t!=="deux"&&t===sn?"Gagn\xE9, bravo !":`${Gn[t]} gagne !`,fn("#fin p").textContent=`${i} \xE0 ${e}. ${t===null?"Vous \xEAtes aussi forts !":_t==="solo"&&t===1?"Bien jou\xE9 quand m\xEAme. On recommence ?":"Belle partie !"}`,fn("#fin").hidden=!1,t!==null?(In(t,"Bubble_Dance"),In(1-t,"Applaudir")):(In(0,"TapeLa"),In(1,"TapeLa")),At.foule("ouais",.6),At.suite(t===null?[["arbitre","nul"],[1,"egalite"]]:[["arbitre","fin"],[t,"gagne"],[1-t,"bravo"]]),qi("fin",{points:Ti}),Bh&&kh(!0)}function kh(i=!1){Ei&&(Uh++,i||cs({k:"encore"}),Ei=!1,Bh=!1,Ti=[0,0],fn("#fin").hidden=!0,Ys(),qt.debut(),Fh(),qi("encore"))}var ml=new Fa,Xv=new Fn;function io(i,e=[0,1,0],t=0){return ml.setFromCamera({x:i.clientX/innerWidth*2-1,y:1-i.clientY/innerHeight*2},kn),ml.ray.intersectPlane(Xv.set(new F(...e),-t),new F)}function Zr(i,e,t,n,s,r,a=!1){Yr.set(i,e,t),Jr.set(n,s,r),a&&(kn.position.copy(Yr),pl.copy(Jr))}function jv(){let i=Nh("foot",.13),e=new Ke(new Rs(.16,.24,28),new St({color:16764735,side:2}));e.visible=!1,ht.add(e);let t=zn(16777215,{roughness:.4}),{large:n,haut:s,z:r}=qp;for(let p of[-n,n])Xr([p,0,r],[p,s,r],.05,t),Xr([p,0,r-1],[p,s,r],.025,t);Xr([-n,s,r],[n,s,r],.05,t);let a=Ks(256,256,p=>{p.strokeStyle="#fff",p.lineWidth=3;for(let l=0;l<=256;l+=16)p.beginPath(),p.moveTo(l,0),p.lineTo(l,256),p.moveTo(0,l),p.lineTo(256,l),p.stroke()}),o=new Ke(new Sn(2*n,Math.hypot(s,1)),new St({map:a,transparent:!0,opacity:.75,side:2}));o.position.set(0,s/2,r-.5),o.rotation.x=Math.atan2(1,s),ht.add(o),Pn(9,.08,0,r),Pn(.08,5,-4.5,r+2.5),Pn(.08,5,4.5,r+2.5),Pn(9,.08,0,r+5);let c=new Ke(new Er(.12,20),new St({color:16777215}));c.rotation.x=-Yt/2,c.position.y=.013,ht.add(c);let u=0,h=null,d=null,f="",x=0,v=()=>u%2,S=()=>1-u%2,g=()=>_t!=="deux"&&S()===sn;function b(){h=d=null,x=0,f="choix",e.visible=!1,i.position.set(0,.13,0);let p=st[v()],l=st[S()];p.groupe.position.set(-.42,0,.75),p.groupe.rotation.set(0,Yt-.25,0),l.groupe.position.set(0,0,r+.25),l.groupe.rotation.set(0,0,0),p.pilote.lancer(Cn,!0),l.pilote.lancer(Cn,!0),g()?Zr(0,3.7,r-3.6,0,.35,-1.6):Zr(.6,2.35,5.3,0,.75,r),o.visible=!g(),Ys(v()),u===2*eo-2?At.dire("arbitre","derniere"):u&&At.dire(S(),"tire",{chance:.35}),_t==="deux"?(zt(`${Gn[S()]}, choisis ton c\xF4t\xE9 en secret !`),Kr([["Gauche",-1.5],["Milieu",0],["Droite",1.5]].map(([m,A])=>[m,()=>{y(A),Kr(),zt(`${Gn[v()]}, touche le but pour tirer !`)}]))):Si(v())?zt("Touche le but, l\xE0 o\xF9 tu veux tirer !"):ai(v())?(zt("Pr\xE9pare-toi \xE0 plonger !"),Ai(1.7).then(()=>{f==="choix"&&(zt("Touche le c\xF4t\xE9 o\xF9 va le ballon !"),_((Gt()-.5)*4,.25+Gt()*1.35))})):zt("Gardien, touche le c\xF4t\xE9 o\xF9 tu vas plonger !")}function _(p,l){h||(h={x:p,y:l},ai(S())&&(d=Gt()<.42?Nt(p+(Gt()-.5)*.8,-1.9,1.9):Gt()<.5?0:-Math.sign(p)*1.5),M())}function y(p){d===null&&(d=Nt(p,-1.9,1.9)),M()}function M(){f!=="choix"||!h||d===null&&!(_t==="solo"&&S()===0)||(f="elan",Si(v())&&_t!=="deux"&&(e.visible=!0,e.position.set(h.x,h.y,r+.05)),ai(v())||zt(),In(v(),"TirAuBut"),Ai(.62).then(()=>{f="vol",li(130,.12,"triangle",.3,60)}))}function E(){let p=d!==null&&Xp(h.x,h.y,d);if(f="fin",e.visible=!1,zt(),p){At.foule("oh"),At.suite([[S(),"arret"],["arbitre","arret",.5],[v(),["presque","rate"],.4]]),Js("Arr\xEAt\xE9 !"),li(220,.2,"square",.06,110),In(S(),"Fort");let l=i.position.clone();Xs.animer(.7,m=>i.position.set(l.x+l.x*m,ls(.13,l.y+.9*js(m*Yt)-l.y*m),l.z+2.6*m))}else{At.foule("ouais"),At.suite([[v(),["but","but-2"]],["arbitre","but",.5],[S(),["joli","bien-joue"],.35]]),Js("But !"),Oh(v());let l=i.position.clone();Xs.animer(.5,m=>i.position.set(l.x,ls(.13,l.y*(1-m*m)),l.z-.6*m))}Ai(2.3).then(()=>{++u>=2*eo?gl():b()})}return{debut(){u=0,b()},maj(p){let l=st[S()].groupe;if(f==="vol"){x+=p/(_t==="solo"&&S()===0?1.25:.62);let m=Mi(1,x);i.position.set(h.x*m,.13+(h.y-.13)*m+.35*js(m*Yt),(r+.1)*m),i.rotation.x-=p*14,m>=1&&E()}if(f==="vol"||f==="fin"){let m=d!=null?d:0;l.position.x+=(m-l.position.x)*Mi(1,p*7);let A=Nt((m-l.position.x)*1.1+m*.28,-1.1,1.1);l.rotation.z+=(-A-l.rotation.z)*Mi(1,p*8),l.position.y=0,g()&&(Yr.x=Jr.x=l.position.x*.75)}},appui(p){if(g()){if(f==="choix"&&_t==="solo")return;let A=io(p,[0,0,1],r);A&&d===null&&f!=="fin"&&(y(A.x),cs({k:"plonge",x:A.x}),_t==="ligne"&&!h&&zt("Et maintenant, le tir\u2026"));return}if(f!=="choix"||!Si(v())||_t==="deux"&&d===null)return;let l=io(p,[0,0,1],r);if(!l||to(l.x)>n+.4||l.y>s+.5)return;let m={k:"tir",x:Nt(l.x,-2.15,2.15),y:Nt(l.y,.2,1.75)};_(m.x,m.y),cs(m),_t==="ligne"&&d===null&&zt(`${Gn[S()]} choisit son c\xF4t\xE9\u2026`)},recu(p){p.k==="tir"&&v()!==sn&&_(Nt(p.x,-2.15,2.15),Nt(p.y,.2,1.75)),p.k==="plonge"&&S()!==sn&&y(p.x)},manche:()=>u,etat:()=>({n:u,etape:f,tireur:v()})}}function Kv(){jr(8,11,13662794),Pn(3,.07,0,-.4),Pn(.07,4.2,-1.5,-2.5),Pn(.07,4.2,1.5,-2.5),Pn(8,.07,0,-4.6);let i=-3.9,e=2.75,t=zn(5333114,{roughness:.5});Xr([0,0,i-.8],[0,3.1,i-.8],.08,t),Xr([0,3,i-.8],[0,3.1,i-.35],.05,t),Bn(1.7,1.15,.06,16777215,0,3.3,i-.32);for(let[g,b,_,y]of[[.62,.04,0,3.42],[.62,.04,0,3],[.04,.44,-.3,3.21],[.04,.44,.3,3.21]])Bn(g,b,.02,14702379,_,y,i-.28);let n=dn(new wr(.27,.022,10,36),zn(14702379,{roughness:.4}),0,e,i);n.rotation.x=Yt/2;let s=new Ke(new ti(.265,.17,.4,20,4,!0),new St({color:16777215,wireframe:!0,transparent:!0,opacity:.8}));s.position.set(0,e-.21,i),ht.add(s);let r=Nh("basket",.15),a=fn("#jauge i"),o=0,c=0,u="",h=new F,d=()=>o%2,f=()=>.62+Math.floor(o/2)*.1,x=()=>{let g=c*f()%2;return g<1?g:2-g};function v(){let g=d(),b=[0,-.9,.9,-.5,.5][Math.floor(o/2)%5];u="vise",c=0,st[g].groupe.position.set(b,0,.3),st[g].groupe.rotation.set(0,Yt+Math.atan2(b,4.2),0),st[1-g].groupe.position.set(b>0?-2:2,0,-1.2),st[1-g].groupe.rotation.set(0,b>0?1.1:-1.1,0),st[g].pilote.lancer(Cn,!0),h.set(b+.26,1.12,-.1),r.position.copy(h),Zr(b*.5+.9,2.1,4.4,0,1.9,i),Ys(g),fn("#jauge").hidden=!Si(g),o===2*eo-2?At.dire("arbitre","derniere"):o&&At.dire(g,["vise","a-moi"],{chance:.35}),Si(g)?(zt(_t==="deux"?`\xC0 ${Gn[g]} ! Lance quand la barre est dans le vert.`:"Lance quand la barre est dans le vert !"),Kr([["Je lance !",()=>{if(u!=="vise")return;let _=x();S(_),cs({k:"lance",p:_})}]])):(Kr(),zt(`${Gn[g]} se concentre\u2026`),ai(g)&&Ai(1.5).then(()=>S(Nt(.5+(Gt()+Gt()-1)*.24,0,1))))}function S(g){if(u!=="vise")return;u="vol",fn("#jauge").hidden=!0,Kr(),zt(),In(d(),"Hop_with_Arms_Raised"),li(300,.15,"sine",.1,520);let b=jp(g),_=g-.5,y=b?i:i+(_<0?Nt(-_*3.4,.36,1.5):-Nt(_,.16,.2)),M=b?e+.05:_<0?e-.1:e+.45,E=r.position.clone();Xs.animer(1.05,p=>{r.position.set(E.x*(1-p),E.y+(M-E.y)*p+1.5*4*p*(1-p)*.55,E.z+(y-E.z)*p),r.rotation.x-=.14}).then(()=>{let p=r.position.clone();return b?(At.foule("ouais"),At.suite([[d(),["panier","panier-2"]],["arbitre","panier",.4],[1-d(),["joli","bien-joue"],.35]]),Js("Panier !"),li(900,.18,"triangle",.08,400),Oh(d()),s.scale.y=1.25,Xs.animer(.3,l=>{s.scale.y=1.25-.25*l})):(At.foule("oh",.35),At.suite([[d(),_<0?"court":"fort"],["arbitre","rate",.3]]),Js(_<0?"Trop court !":"Trop fort !"),li(160,.14,"square",.06,90)),Xs.animer(.75,l=>r.position.set(p.x,p.y+(.15-p.y)*l*l,p.z+(b?.1:_<0?.3:1.6)*l))}).then(()=>(li(110,.1,"triangle",.2,70),Ai(.9))).then(()=>{++o>=2*eo?gl():v()})}return{debut(){o=0,v()},maj(g){u==="vise"&&(c+=g,a.style.top=`${(1-x())*100}%`,r.position.y=h.y+.03*js(c*5))},appui(){},recu(g){g.k==="lance"&&d()!==sn&&S(Nt(g.p,0,1))},manche:()=>o,etat:()=>({n:o,etape:u,p:x()})}}function Jv(){jr(7,8,14861712);let i=new Ke(new Rs(vn.R-.025,vn.R+.025,72),new St({color:16777215}));i.rotation.x=-Yt/2,i.position.y=.012,ht.add(i);let e=[14702379,3111108,3050327,15314974,9326512,15231634,3582112],t=(_,y)=>dn(new Ar(y,32,20),new en({roughness:.08,clearcoat:1,map:Ks(128,64,M=>{let E=`#${_.toString(16).padStart(6,"0")}`;M.fillStyle=E,M.fillRect(0,0,128,64),M.strokeStyle="#ffffffcc",M.lineWidth=9;for(let p of[14,40]){M.beginPath();for(let l=0;l<=128;l+=4)M.lineTo(l,p+9*js(l/20.4));M.stroke()}})}),0,y,0),n=e.map(_=>t(_,vn.r)),s=[t(16052712,vn.C),t(5333114,vn.C)],r=new Ke(new Rt,new St({color:15233818,side:2}));r.frustumCulled=!1,ht.add(r);let a=0,o="",c=[],u=0,h=null,d=_=>_?-1:1,f=()=>c[7],x=()=>c.slice(0,7).filter(_=>_.la).length;function v(_,y){let M=Math.hypot(_,y),E=f();if(r.visible=M>.3,!r.visible)return;let p=_/M,l=y/M,m=.25+M*.17,A=(T,C)=>[E.x+p*T-l*C,.02,E.z+l*T+p*C];r.geometry.setAttribute("position",new nt([...A(.16,.035),...A(.16,-.035),...A(m,.035),...A(m,.035),...A(.16,-.035),...A(m,-.035),...A(m,.1),...A(m,-.1),...A(m+.17,0)],3)),r.material.color.setHSL(.09-.09*M/vn.vmax,.9,.5)}function S(){let _=a%2;o="vise",h=null,r.visible=!1,c[7]={x:0,z:d(_)*vn.depart,vx:0,vz:0,r:vn.C,m:2.4,la:!0},s.forEach((M,E)=>{M.visible=E===_});for(let M of[0,1])st[M].groupe.position.set(M===_?d(_)*.85:d(M)*1.15,0,d(M)*(M===_?2.45:3.3)),st[M].groupe.rotation.set(0,M?0:Yt,0),st[M].pilote.lancer(Cn,!0);let y=d(_t==="deux"?_:sn);Zr(0,4.3,y*3.9,0,0,y*.35),Ys(_),Si(_)?zt(_t==="deux"?`\xC0 ${Gn[_]} ! Tire ta grosse bille en arri\xE8re, puis l\xE2che.`:"Tire ta grosse bille en arri\xE8re, puis l\xE2che !"):(zt(`${Gn[_]} vise\u2026`),ai(_)&&Ai(1.4).then(()=>{let M=c.slice(0,7).filter(T=>T.la),E=M[Math.floor(Gt()*M.length)],p=E.x+(Gt()-.5)*.3,l=E.z-f().z,m=Math.hypot(p,l),A=3.4+Gt()*1.6;g(p/m*A,l/m*A)}))}function g(_,y){o==="vise"&&(Object.assign(f(),{vx:_,vz:y}),o="roule",u=0,r.visible=!1,zt(),li(700,.05,"triangle",.15))}function b(){let _=a%2,y=c.slice(0,7).filter(M=>M.la&&Yp(M));o="compte";for(let M of y)M.la=!1,Ti[_]++;Ys(_),y.length?(At.foule("ouais",.4),At.suite([[_,y.length>1?"billes":"bille"],[1-_,["joli","bien-joue"],.4]]),nm(),Js(y.length>1?`${y.length} billes !`:"Une bille !"),In(_,"JaiGagne"),In(1-_,"Applaudir")):(At.suite([[_,["rate","presque"]],["arbitre","rate",.25]]),Js("Rat\xE9 !")),Ai(y.length?2:1.2).then(()=>{a++,!x()||a>=20?gl():S()})}return{debut(){a=0,c=Kp(),n.forEach(_=>{_.visible=!0}),S()},maj(_){if(o==="roule"){u+=_;let y=!0;for(;u>0&&y;){let M=c.map(E=>E.vx);y=Jp(c),u-=1/240,c.some((E,p)=>to(E.vx-M[p])>.35)&&li(1500+Gt()*500,.04,"triangle",.1)}y||b()}c.forEach((y,M)=>{let E=M<7?n[M]:s[a%2];if(M<7&&!y.la){E.visible=!1;return}E.position.set(y.x,y.r,y.z),E.rotation.x+=y.vz*_/y.r,E.rotation.z-=y.vx*_/y.r})},appui(_){if(o==="vise"&&Si(a%2)){let y=io(_);y&&(h=y)}},bouge(_){if(h){let y=io(_);if(y){let M=Mi(1,vn.vmax/ls(.01,Math.hypot(h.x-y.x,h.z-y.z)*3.4))*3.4;h.v=[(h.x-y.x)*M,(h.z-y.z)*M],v(...h.v)}}},lache(){let _=h==null?void 0:h.v;h=null,r.visible=!1,_&&Math.hypot(..._)>.6&&(g(..._),cs({k:"bille",x:_[0],z:_[1]}))},recu(_){if(_.k==="bille"&&a%2!==sn){let y=ls(1,Math.hypot(_.x,_.z)/vn.vmax);g(_.x/y,_.z/y)}},manche:()=>a,etat:()=>({tour:a,etape:o,restent:x()})}}function tm(i){let e=Zp[i],t=Nh(i,e.balle),n=i==="tennis";if(n){jr(8.4,17,4163273),jr(2*e.l,2*e.L,3108784).position.y=.006;for(let T of[-e.l,e.l])Pn(.07,2*e.L,T,0);for(let T of[-e.L,e.L])Pn(2*e.l,.07,0,T);for(let T of[-3,3])Pn(2*e.l,.05,0,T);Pn(.05,6,0,0)}else{jr(7,9,10139593),Bn(2*e.l,.06,2*e.L,2060171,0,e.y-.03,0);for(let T of[-e.l+.02,0,e.l-.02])Pn(T?.035:.015,2*e.L,T,0,16777215,e.y+.002);for(let T of[-e.L+.02,e.L-.02])Pn(2*e.l,.035,0,T,16777215,e.y+.002);for(let T of[-.65,.65])for(let C of[-1.1,1.1])Bn(.07,e.y-.06,.07,5333114,T,(e.y-.06)/2,C)}let s=Ks(256,64,T=>{T.strokeStyle="#fffd",T.lineWidth=2;for(let C=0;C<=256;C+=9)T.beginPath(),T.moveTo(C,0),T.lineTo(C,64),T.moveTo(0,C),T.lineTo(256,C),T.stroke();T.fillStyle="#fff",T.fillRect(0,0,256,7)}),r=new Ke(new Sn(2*e.l+(n?.6:.25),e.filet),new St({map:s,transparent:!0,side:2}));r.position.y=e.y+e.filet/2,ht.add(r);for(let T of[-1,1])Xr([T*(e.l+(n?.3:.12)),e.y,0],[T*(e.l+(n?.3:.12)),e.y+e.filet,0],n?.04:.015,zn(5333114));let a=wh(e.balle*5,e.balle*5),o=new Ke(new Rs(e.portee*.5,e.portee*.62,32),new St({color:16764735,transparent:!0,opacity:.9}));o.rotation.x=-Yt/2,o.position.y=.02,ht.add(a,o);let c=T=>T?-1:1,u=[0,0],h=[0,0],d=[0,0],f=0,x=null,v="",S=0,g=0,b=0,_=0;Qp(0,i),Qp(1,i);let y=()=>e.temps[1]+(e.temps[0]-e.temps[1])*Math.exp(-S/7);function M(){v="service",x=null,S=0,_++;let T=c(sn);if(Zr(0,n?5.2:_t==="deux"?4.3:3.75,T*(n?12.2:3.95),0,n?.2:.75,n?-T*.6:-T*.05),Ys(f),st.forEach(C=>C.pilote.lancer(Cn,!0)),Si(f))zt(`${_t==="deux"?Gn[f]+", ":""}touche l'\xE9cran pour servir !`.replace(/^./,C=>C.toUpperCase()));else{zt(`${Gn[f]} va servir\u2026`);let C=_;ai(f)&&Ai(1.1).then(()=>{C===_&&E()})}}function E(){v==="service"&&(v="elan",At.dire(f,"sers",{chance:.45,patience:200}),In(f,"CoupDeRaquette"),Ai(.62).then(()=>{v==="elan"&&p(f,null)}))}function p(T,C){let I=C!=null?C:u[T]+c(T)*e.portee*.35,k=Nt(ai(T)?(Gt()-.5)*1.5*e.l:Nt(d[T],-1,1)*e.l*.72+(Gt()-.5)*e.l*.5,-e.l*.8,e.l*.8),L={k:"frappe",a:I,b:k,T:y()};l(T,L.a,L.b,L.T),cs(L)}function l(T,C,I,k){S===0&&zt(Si(1-T)&&_t==="solo"?"Glisse ton doigt pour suivre la balle !":""),v="jeu",S++,S===6&&(At.foule("allez",.4),At.dire("arbitre","echange")),x={i:T,xa:C,xb:I,T:k,u:0,rebond:!1,swing:!1,k:fl(e,T,C,I).k,xc:fl(e,T,C,I).xc},b=ai(1-T)&&Gt()<.12+S*.012?(Gt()<.5?-1:1)*e.portee*1.7:0,li(n?340:900,.06,"triangle",.2,n?180:700)}function m(T){v==="jeu"&&(v="point",f=1-T,At.foule("ouais",.4),Ti[1-T]+1<dl&&At.suite([[1-T,["point","ouiii"]],Ti[1-T]+1===dl-1?["arbitre","balle-de-match"]:[T,["joli","presque","drole"],.4]]),Js(_t!=="deux"&&T!==sn?"Point pour toi !":`Point : ${Gn[1-T]}`),Oh(1-T),o.visible=!1,Ai(2).then(()=>{Ti[1-T]>=dl?gl():M()}))}return{debut(){f=_=0,u[0]=u[1]=h[0]=h[1]=0,M()},maj(T){for(let C of[0,1]){ai(C)&&(h[C]=x&&x.i!==C?x.xc-c(C)*e.portee*.35+b:h[C]*(1-T));let I=h[C]-u[C],k=ai(C)?n?4.4:2.6:14;u[C]+=Nt(I,-k*T,k*T)*(ai(C)?1:Mi(1,T*18+.25)),d[C]*=1-Mi(1,T*3.5);let L=st[C].groupe;L.position.set(u[C],0,c(C)*e.Z),L.rotation.set(0,C?0:Yt,Nt(-I*.25*c(C)*c(C),-.18,.18))}if(n&&_t!=="deux"&&(Yr.x=Jr.x=u[sn]*.6),(v==="service"||v==="elan")&&(t.position.set(u[f]+c(f)*e.portee*.35,e.frappe+.04*js(performance.now()/180),c(f)*e.Z*.96-c(f)*.1),o.visible=!1),x){x.u+=T/x.T;let C=$p(e,x.i,x.xa,x.xb,Mi(x.u,1)),I=1-x.i;t.position.set(C.x,C.y,C.z),x.u>1&&(t.position.z-=c(x.i)*(x.u-1)*e.Z,t.position.y=ls(e.balle,C.y-(x.u-1)*2)),!x.swing&&(1-x.u)*x.T<.66&&(x.swing=!0,In(I,"CoupDeRaquette")),!x.rebond&&x.u>x.k&&(x.rebond=!0,li(n?170:1200,.04,"sine",.15)),o.visible=Si(I)&&v==="jeu",o.position.set(x.xc-c(I)*e.portee*.35,.02,c(I)*e.Z),v==="jeu"&&x.u>=1&&(_t==="ligne"&&I!==sn||(to(u[I]+c(I)*e.portee*.35-x.xc)<=e.portee?p(I,x.xc):(cs({k:"rate"}),m(I))))}a.position.set(t.position.x,to(t.position.x)<e.l&&to(t.position.z)<e.L?e.y+.006:.006,t.position.z),_t==="ligne"&&(g+=T)>.1&&(g=0,cs({k:"x",x:+u[sn].toFixed(3)}))},appui(T){let C=_t==="deux"?T.clientY<innerHeight*.45?1:0:sn;this.doigts.set(T.pointerId,C),A(C,T),f===C&&E()},doigts:new Map,bouge(T){let C=this.doigts.get(T.pointerId);C!==void 0&&A(C,T)},lache(T){this.doigts.delete(T.pointerId)},recu(T){let C=1-sn;T.k==="x"&&(h[C]=Nt(T.x,-e.marge,e.marge)),T.k==="frappe"&&v!=="point"&&(x?x.i===sn:f===C)&&l(C,Nt(T.a,-e.marge*1.6,e.marge*1.6),Nt(T.b,-e.l,e.l),Nt(T.T,e.temps[1],e.temps[0])),T.k==="rate"&&(x==null?void 0:x.i)===sn&&m(C)},manche:()=>_,etat:()=>({etape:v,sert:f,x:[...u],vol:x&&{i:x.i,u:x.u,xc:x.xc},echange:S})};function A(T,C){let I=io(C,[0,0,1],c(T)*e.Z*.8);if(!I)return;let k=Nt((I.x-(n&&_t!=="deux"?kn.position.x:0))*1.15,-e.marge,e.marge);d[T]=Nt(d[T]+(k-h[T])*(n?.9:2),-1,1),h[T]=k}}function rm(){jr(6,5,15124378).rotation.z=.02;let i=e=>{let t=!!st[1];st[0].groupe.position.set(t?-.62:0,0,0),st[0].groupe.rotation.y=t?.35:0,t&&(st[1].groupe.position.set(.62,0,0),st[1].groupe.rotation.y=-.35);let n=innerWidth/innerHeight;Zr(0,1.45,ls(3.4,(t?2.75:2.1)/n),0,.92,0,e)};return{debut(){i(!0)},placer:i,maj(){},appui(e){ml.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},kn);for(let t of st)if(t&&ml.intersectObject(t.corps,!0).length){t.pilote.toucher();break}},recu(){},manche:()=>0,etat:()=>{var e;return{copain:(e=st[1])==null?void 0:e.id}}}}var Yv={foot:jv,basket:Kv,billes:Jv,pingpong:()=>tm("pingpong"),tennis:()=>tm("tennis"),cour:rm};window.recre={dire(i,e,t=""){var n;(n=st[i])==null||n.pilote.jouer(e,{boucle:!1}),t&&At.mot(i,t)},levres(i,e,t){var n,s;(s=st[i])==null||s.pilote.dire(((n=e==null?void 0:e.length)!=null?n:40)/20,{piste:e,debut:t})},recevoir(i){!i||!qt||(i.k==="encore"?Math.floor(i.c/1e3)>Uh&&(Bh=!Ei,kh(!0)):Number.isFinite(i.c)&&no.length<200&&(no.push(i),sm()))},async inviter(i,e=""){st[1]&&(ht.remove(st[1].groupe),st[1]=null),i&&(Gn[1]=e,await Ph(1,i),st[1].groupe.position.set(3,0,0)),qt.placer(),i&&In(1,"Saluer"),qi("copain",{id:i})},photo(){let i=ht.children.filter(o=>o.isMesh||o.isGroup).filter(o=>o!==st[0].groupe&&o.visible),e=ht.background,t=st[0].groupe,n=t.rotation.y,s=t.position.x;i.forEach(o=>{o.visible=!1}),ht.background=null,t.rotation.y=0,t.position.x=0;let r=new Bt(26,3/4,.1,50);r.position.set(0,1.05,4.6),r.lookAt(0,.86,0),oi.setPixelRatio(1),oi.setSize(660,880,!1),oi.render(ht,r);let a=oi.domElement.toDataURL("image/png");i.forEach(o=>{o.visible=!0}),ht.background=e,t.rotation.y=n,t.position.x=s,Dh(),qi("photo",{image:a})},etat:()=>({points:[...Ti],fini:Ei,...qt.etat()})};function Dh(){oi.setPixelRatio(Mi(devicePixelRatio,1.75)),oi.setSize(innerWidth,innerHeight,!1),kn.aspect=innerWidth/ls(1,innerHeight),kn.fov=kn.aspect<.7?50:40,kn.updateProjectionMatrix(),qr==="cour"&&(qt==null||qt.placer(!0))}async function Zv(){var t;oi=Up(fn("#scene"),{alpha:!0}),ht=new Ss,kn=new Bt(50,1,.1,90),ht.environment=new Br(oi).fromScene(new il,.04).texture,ht.environmentIntensity=.35,ht.add(new Pa("#ffffff","#cfe3a8",1.1)),Xi=new Ds("#fff4e0",2),Xi.position.set(5,11,4),Xi.castShadow=!0,Xi.shadow.mapSize.set(1024,1024),Object.assign(Xi.shadow.camera,{left:-8,right:8,top:9,bottom:-9}),Xi.shadow.bias=-8e-4,Xi.shadow.normalBias=.03,ht.add(Xi),await((t=document.fonts)==null?void 0:t.load("800 20px Baloo2").catch(()=>{})),qv(),await Promise.all([Ph(0,yn.get("a")||"",yn.get("ta")||""),...yn.get("b")?[Ph(1,yn.get("b"),yn.get("tb")||"")]:[]]),qt=(Yv[qr]||rm)(),fn("#score").hidden=qr==="cour",fn("#fin button").onclick=()=>kh(),Dh(),qt.debut(),kn.position.copy(Yr),pl.copy(Jr);let i=fn("#scene");i.addEventListener("pointerdown",n=>{im(),Ei||qt.appui(n)}),i.addEventListener("pointermove",n=>{var s;Ei||(s=qt.bouge)==null||s.call(qt,n)});for(let n of["pointerup","pointercancel"])i.addEventListener(n,s=>{var r;return(r=qt.lache)==null?void 0:r.call(qt,s)});addEventListener("resize",Dh);let e=Op(oi,Xi);Gp(oi,n=>{for(let r=0;r<Rh;r++){Xs.maj(n),Ei||qt.maj(n),sm();for(let a of st)a==null||a.pilote.maj(n)}let s=Mi(1,n*4.5*Rh);kn.position.lerp(Yr,s),pl.lerp(Jr,s),kn.lookAt(pl),oi.render(ht,kn)},.05,e),document.addEventListener("visibilitychange",()=>{ci&&(document.hidden?ci.suspend():ci.resume())}),qi("pret"),qr!=="cour"&&!yn.has("vite")&&(Fh(),At.preparer([[0,["but","panier","point","rate","ouiii"]],[1,["but","panier","point","arret","ouiii"]]]))}Zv().catch(i=>qi("erreur",{message:String((i==null?void 0:i.message)||i)}));})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
