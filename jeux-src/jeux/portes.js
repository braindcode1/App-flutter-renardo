import { courseStudio } from '../decor-studio.js';
import { boutonsVraiFaux, portesVraiFaux, passerPorte } from './portes-communes.js';
// Jeu 3 — Les portes du vrai et du faux : les phrases du livre (api.config.questions).
export default {
  id: 'portes',
  async creer(api) {
    const { renard, hud, COULOIRS } = api;
    const questions = api.config.questions?.length ? api.config.questions : [
      {phrase:'Une pomme est un fruit.',vrai:true},{phrase:'Un triangle a quatre côtés.',vrai:false},{phrase:'Le jour et la nuit alternent.',vrai:true}
    ];
    const decor=courseStudio(api,'portes');
    renard.groupe.rotation.y = Math.PI;
    api.cadrer({ debout: [[0, 5.6, 8.4], [0, 0.2, -4]], couche: [[0, 3.4, 6.2], [0, 1.1, -5]] });
    api.jouer('Running');
    let couloir = 1,attenteChoix=false;
    boutonsVraiFaux(api, (c) => { couloir = c;if(attenteChoix){attenteChoix=false;api.jouer('Running');hud.consigne(`Question ${n+1} / ${questions.length}`);} });
    const { vrai, faux } = portesVraiFaux(api,0,{studio:true});
    let n = -1, z = 0, attente = 0, juste = 0, passe = false;
    const poser = () => {
      n++;
      if (n >= questions.length) {
        api.jouer('Victory_Cheer');
        renard.groupe.rotation.y = 0;
        vrai.visible = faux.visible = false;
        hud.question(null);
        return api.terminer(juste === questions.length ? 3 : juste >= questions.length - 2 ? 2 : 1, `${juste} bonnes réponses sur ${questions.length} !`);
      }
      z = -46; passe = false; couloir = 1;attenteChoix=false;
      hud.question(questions[n].phrase);
      hud.consigne(`Question ${n + 1} / ${questions.length}`);
      hud.temps(1 - n / questions.length);
      api.dire(questions[n].phrase);
    };
    poser();
    return (dt) => {
      if (attente > 0) { attente -= dt; if (attente <= 0) { api.jouer('Running'); poser(); } return; }
      if(location.search.includes('vite'))window.__portes={n,total:questions.length,choix:attenteChoix,vrai:questions[n]?.vrai};
      if(attenteChoix)return;
      if(z>=-6&&couloir===1&&!passe){attenteChoix=true;hud.consigne('Prends ton temps. Choisis Vrai ou Faux.');api.jouer('Listening_Gesture');return;}
      const dz = 6.2 * dt;
      decor.defiler(dz);
      z += dz;
      vrai.position.z = faux.position.z = z;
      renard.groupe.position.x += (COULOIRS[couloir] - renard.groupe.position.x) * Math.min(1, dt * 10);
      if (!passe && z >= -0.2) {
        passe = true;
        const ok = passerPorte(api, couloir, questions[n].vrai, () => hud.score(++juste));
        attente = ok ? 1.1 : 1.9;
        vrai.position.z = faux.position.z = 30;
      }
    };
  },
};
