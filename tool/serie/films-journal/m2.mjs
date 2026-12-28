// Pour les sous-titres seulement : le film est fait par tool/serie/styles.mjs.
const J = '/tmp/claude-0/s/578755691970/scratchpad/journal'
export default { voix: J + '/voix/m2', scenes: Array.from({ length: 12 }, (_, i) => ({ debut: 0, script: [{ dit: String(i + 1) }] })) }
