// Une partie complète ; la 2e et la 6e phrase sont d'abord ratées exprès, la 3e se joue en touchant le bloc.
module.exports = require('./francais-scenario.cjs')('grue-phrases', { erreurs: [1, 5], touches: [2] });
