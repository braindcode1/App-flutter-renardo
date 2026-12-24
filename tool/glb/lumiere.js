// Lumière douce de dessin animé : soleil chaud, ciel, contre-jour doré, reflets dans les yeux.
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
let env
export function eclairer(T, s, r, { soleil = '#ffe2b0', ciel = '#dfeaff', sol = '#c9a77a', bord = '#ffc870', force = 1, ombre = 1024 } = {}) {
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
  if (!env) env = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture
  s.environment = env; s.environmentIntensity = .42 * force
  const h = new T.HemisphereLight(ciel, sol, 1.0 * force), a = new T.DirectionalLight(soleil, 2.5 * force), b = new T.DirectionalLight(bord, 2.6 * force)
  a.position.set(-1.6, 2.6, 2.4); a.castShadow = true; a.shadow.mapSize.set(ombre, ombre); Object.assign(a.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -1, near: .1, far: 9 }); a.shadow.bias = -.0006; a.shadow.normalBias = .012; a.shadow.radius = 5
  b.position.set(1.8, 1.9, -2.4); s.add(h, a, b); return { h, a, b }
}
