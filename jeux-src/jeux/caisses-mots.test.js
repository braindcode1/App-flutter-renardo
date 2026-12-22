// Une partie complète ; le 3e et le 9e mot sont d'abord mal rangés exprès, le 5e est rangé en touchant la caisse.
module.exports = require('./francais-scenario.cjs')('caisses-mots', { erreurs: [2, 8], touches: [4] });
