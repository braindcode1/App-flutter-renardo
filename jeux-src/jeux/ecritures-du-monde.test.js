// Partie intégrale, vraies interactions tactiles à 360 × 640.
module.exports = require('../test-panneau-studio.js')('ecritures-du-monde', { aides:Number(process.env.CLASSE)>=10?[]:['exemple'],rates:[5,16],photos:[2,5,8,14] });
