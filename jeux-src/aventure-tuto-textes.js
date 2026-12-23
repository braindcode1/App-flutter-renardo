// Les phrases du tutoriel de l'aventure (aventure-tuto.js).
/** `v` : une voix déjà enregistrée ; sinon contes/tuto-<id>. `montre` : le geste animé à l'écran. */
export const ETAPES = [
  { id: 'marcher', montre: 'manche', t: 'Pose ton doigt ici, en bas à gauche, et pousse vers le haut. Renardeau avance !' },
  { id: 'tourner', montre: 'tour', t: 'Fais tourner ton doigt en rond : il marche dans toutes les directions. Attrape les trois étoiles !' },
  { id: 'courir', montre: 'bord', t: 'Pousse jusqu\'au bord du rond, et garde le doigt : il court !' },
  { id: 'regarder', montre: 'vue', t: 'Glisse un doigt à droite de l\'écran pour regarder autour de toi.' },
  { id: 'sauter', montre: 'sauter', v: 'jeu-saut', t: 'Appuie sur le gros bouton pour sauter. Attrape les étoiles !' },
  { id: 'grand-saut', montre: 'garder', t: 'Garde le doigt appuyé : c\'est un grand saut !' },
  { id: 'agir', montre: 'agir', t: 'Approche-toi de l\'écureuil. Un bouton rond apparaît : touche-le pour lui parler.' },
  { id: 'kart', montre: 'kart', t: 'Touche le bouton rouge : voilà ton kart ! Pousse le rond vers la gauche ou la droite pour tourner.' },
  { id: 'fin', v: 'bravo-1', t: 'Bravo ! Tu sais tout faire. Choisis une arche, et pars à l\'aventure !' },
];
export const voixTuto = (e) => e.v || `contes/tuto-${e.id}`;
