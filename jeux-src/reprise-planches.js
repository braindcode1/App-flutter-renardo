// Reprise pédagogique opt-in pour quatre jeux EMC/sciences.
// Le moteur de planches conserve la notation au premier essai.
export function reprisePlanches(api, id, manches, { decor, consigne }) {
  const etat = window[`__${id}-atelier`] = { decor, reprises:0, ouvert:false, bon:-1 };
  for (const [index,m] of manches.entries()) {
    const apres=m.apres;
    m.apres=async(ok)=>{
      if(!ok){
        await api.attendre(3.2);
        etat.reprises++;etat.ouvert=true;etat.bon=m.bon;etat.manche=index;
        api.hud.question(consigne(m,index));
        api.dire(consigne(m,index));
        await new Promise(resolve=>{
          let ouvert=true;
          const boutons=api.boutons(m.choix.map((nom,i)=>({
            html:`<span style="display:block;font-size:clamp(12px,4vw,19px);line-height:1.04;overflow-wrap:anywhere">${nom}</span>`,
            classe:'texte '+['bleu','violet','vert','orange'][i],touche:String(i+1),
            action:()=>{
              if(!ouvert)return;
              if(i!==m.bon){boutons[i].disabled=true;boutons[i].style.opacity='.35';api.hud.bandeau('Essaie encore','#7754BC',900);return;}
              ouvert=false;etat.ouvert=false;api.boutons([]);api.hud.bandeau('Bien retenu !','#2E8B57',1000);resolve();
            }
          })));
          if(id==='drapeau-tricolore'&&index<3){const couleurs={bleu:'#2864B7',blanc:'#FFFFFF',rouge:'#C0392B'};m.choix.forEach((nom,i)=>{boutons[i].style.background=couleurs[nom];boutons[i].style.color=nom==='blanc'?'#23324A':'#FFFFFF';boutons[i].style.boxShadow='0 6px 0 #738397';});}
        });
        api.hud.question(m.explication);
        await api.attendre(0.7);
      }
      if(apres) await apres(ok);
    };
  }
  return etat;
}
