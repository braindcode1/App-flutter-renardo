// Une partie complète ; le 2e et le 10e envoi sont d'abord ratés exprès, le 4e se fait en touchant le port.
module.exports = require('./francais-scenario.cjs')('ports-complements', { erreurs: [1, 9], touches: [3] });
