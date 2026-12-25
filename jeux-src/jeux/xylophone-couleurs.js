// Jeu — Le xylophone des couleurs (musique). Une mélodie s'allonge d'une note à chaque tour ; l'enfant la répète.
import { creerMusique, COULEUR_NOTE, nomNote } from '../musique.js';

export const LAMES = ['do5', 're5', 'mi5', 'fa5', 'sol5', 'la5', 'si5', 'do6'];
// des débuts d'airs du domaine public, qui restent agréables quand on les allonge
export const AIRS = ['do5 re5 mi5 do5 do5 re5 mi5 do5', 'mi5 mi5 fa5 sol5 sol5 fa5 mi5 re5', 'do5 do5 sol5 sol5 la5 la5 sol5 fa5'];

export const nomLame=n=>n==='do6'?'do ↑':nomNote(n);
export default {
  id: 'xylophone-couleurs',
  async creer(api) {
    const { hud,THREE,scene } = api;
    const m = await creerMusique(api, { ami: ['animal', 'souris', 0.8], sol: '#D2600F' });
    await m.charger(LAMES.map((n) => `instruments/xylophone-${n}`));
    const frapper = (n) => { m.jouer(`instruments/xylophone-${n}`); m.allumer(n, 0.3); };
    const air = AIRS[api.hasard(AIRS.length)].split(' ');
    // Atelier xylophone : rails en bois, lames métalliques colorées et indicateurs physiques.
    const mat=c=>new THREE.MeshLambertMaterial({color:c});const bloc=(l,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(l,h,p),mat(c));o.position.set(x,y,z);scene.add(o);return o;};
    bloc(6,3.2,.15,'#E7D7C2',0,1.6,-1.5);for(let i=0;i<7;i++)bloc(.09,3,.07,'#C7AE92',-2.7+i*.9,1.5,-1.39);
    for(let i=0;i<8;i++){const x=-1.85+i*.53;bloc(.39,.15,.68-i*.045,COULEUR_NOTE[nomNote(LAMES[i])],x,1.85,-1.25);}
    bloc(4.5,.1,.35,'#825C3C',0,1.72,-1.2);
    const leds=Array.from({length:8},(_,i)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.10,12,8),mat('#879698'));o.position.set(-1.6+i*.46,2.32,-1.24);scene.add(o);return o;});
    const maj=(pos)=>leds.forEach((l,i)=>l.material.color.set(i<pos?'#3ABA79':'#879698'));
    window.__xylo={phase:'intro'};

    const partie = async () => {
      hud.consigne('La mélodie qui grandit');
      hud.question('Écoute la mélodie et répète-la. À chaque tour, une note de plus !');
      await m.bouton1('Commencer');
      const montrer=(long,pos,ecoute)=>{m.panneau(`<div class="carte" style="flex:none;padding:7px;font-size:17px"><b>${ecoute?'ÉCOUTE':'À TOI'}</b> · ${pos}/${long}<div style="display:flex;gap:4px;padding-top:5px">${Array.from({length:long},(_,i)=>`<span style="flex:1;height:8px;border-radius:4px;background:${i<pos?'#2E8B57':'#C9D0D5'}"></span>`).join('')}</div></div><div class="rang" style="align-items:center;gap:4px">${LAMES.map((n,i)=>`<button class="mb net" style="height:${100-i*6}%;font-size:16px;padding:2px;--c:${COULEUR_NOTE[nomNote(n)]}" data-k="${n}" ${ecoute?'disabled':''}>${nomLame(n)}</button>`).join('')}</div><div class="rang" style="flex:none;height:55px"><button class="mb" data-k="encore" ${ecoute?'disabled':''}>Réécouter</button></div>`);maj(pos);};
      let erreurs=0,justes=0,relectures=0;
      for(let long=2;long<=air.length;long++){
        for(let ok=false;!ok;){
          hud.consigne(`Mélodie de ${long} notes`);hud.question('Écoute…');api.jouer('Listening_Gesture');
          montrer(long,0,true);window.__xylo={phase:'ecoute',long,pos:0,erreurs,relectures};await api.attendre(.8);
          for(const [i,n] of air.slice(0,long).entries()){frapper(n);maj(i+1);await api.attendre(.55);}
          hud.question('À toi !');ok=true;
          for(let i=0;i<long;i++){
            montrer(long,i,false);window.__xylo={phase:'jouer',long,pos:i,erreurs,relectures};
            const k=await m.clic([...LAMES,'encore'],air[i]);
            if(k==='encore'){relectures++;ok=false;break;}
            frapper(k);
            if(k===air[i]){maj(i+1);continue;}
            ok=false;erreurs++;m.zone.querySelectorAll('button').forEach(b=>b.disabled=true);m.verdict(false,`La note ${i+1} était ${nomLame(air[i])}. On réécoute.`);await api.attendre(1.8);break;
          }
        }
        justes++;
        hud.score(justes);
        hud.temps(justes / (air.length - 1));
        await api.attendre(0.35);
        if (long === air.length) break;
        hud.bandeau('Bravo !');
        api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
        await api.attendre(1.1);
      }
      window.__xylo={phase:'fin',long:air.length,erreurs,relectures};
      m.verdict(true, 'Quelle mémoire ! Tu as retenu les notes et leur ordre.');
      await api.attendre(1.4);
      m.finir(erreurs <= 1 ? 3 : erreurs <= 4 ? 2 : 1, `Tu as joué une mélodie de ${air.length} notes, avec ${erreurs} erreur${erreurs > 1 ? 's' : ''}.`, 'Pour retenir une mélodie, écoute si elle monte, descend ou répète la même note.');
    };
    return m.lancer(partie);
  },
};
