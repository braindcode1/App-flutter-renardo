// Le temps qui passe dans le Grand Monde : le jour, le soir, la nuit et ses lanternes, la pluie au pays de l'Eau et l'arc-en-ciel,
// le vent et ses feuilles, les braises, les étincelles, les pétales. Pendant un film ou une course, il fait beau.
import * as THREE from 'three';
import * as M from './aventure-matieres.js';
import { audio, partFond } from './circuit-sons.js';

/** Un jour du jeu dure huit minutes : cinq de jour, deux de nuit, et entre les deux le soir et le matin. */
export const JOUR = 480;
const doux = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** La nuit (0 à 1) et la couleur du soir (0 à 1), selon l'heure (0 = le matin, 1 = le matin suivant). */
export const heure = (h) => ({ nuit: doux(0.6, 0.7, h) * (1 - doux(0.92, 0.99, h)), soir: Math.max(doux(0.53, 0.61, h) * (1 - doux(0.64, 0.72, h)), doux(0.9, 0.94, h) * (1 - doux(0.96, 1, h))) });
/** Ce qui vole dans l'air : [couleurs, vitesse, taille, la nuit seulement ?]. */
const AIR = { terre: [['#ffe98a', '#d8ff8a'], [0.25, 0.1, 0.2], 0.16, true], vent: [['#e8a02c', '#d8642a', '#f3c84a'], [4.2, -0.75, 1.1], 0.24], feu: [['#ff9a3c', '#ffcf5a', '#ff5a2c'], [0.5, 1.1, 0.2], 0.13], air: [['#ffffff', '#c9b4ff', '#a8e4ff'], [0.15, 0.35, 0.1], 0.17], harmonie: [['#ffc4dc', '#ff9cc2', '#ffffff'], [0.9, -0.65, 0.4], 0.21] };

export function creerCiel(V) {
  const { S } = V, { ambiance, soleil } = S.lumieres, brume = new THREE.Color(), nuitC = new THREE.Color('#1c2c5e'), gris = new THREE.Color('#9fb0ba'), orange = new THREE.Color('#ffb27a'), lune = new THREE.Color('#a9bcff');
  const base = { sol: soleil.color.clone(), amb: ambiance.color.clone() }; let h = 0.08, nuit = 0, soir = 0, averse = 0, dansLeau = 0, arc = 0, saut = 0, finPluie = 0, son = null, place = { x: 1e9, z: 1e9 }, genre = '';
  const g = new THREE.Group(); V.monde.groupe.add(g);

  // ---------------------------------------------------------------- la pluie et ce qui vole : une boîte d'air qui suit la caméra
  const centre = { value: new THREE.Vector3() }, force = { value: 0 }, tps = { value: 0 };
  const N = 1100, a = new Float32Array(N * 6), b = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const p = [Math.random(), Math.random(), Math.random()]; a.set(p, i * 6); a.set(p, i * 6 + 3); b[i * 2 + 1] = 1; }
  const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(a, 3)); gp.setAttribute('bout', new THREE.BufferAttribute(b, 1));
  const pluie = new THREE.LineSegments(gp, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { c: centre, f: force, t: tps, nuit: M.nuit },
    vertexShader: 'uniform vec3 c; uniform float t; attribute float bout; varying float v; void main(){ vec3 B = vec3(34.0, 20.0, 34.0), p = position * B + vec3(t * 2.0, -t * 19.0, 0.0) - c; p = mod(p, B) - B * 0.5 + c; p += vec3(-0.09, 0.85, 0.0) * bout; v = bout; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform float f, nuit; varying float v; void main(){ gl_FragColor = vec4(mix(vec3(0.86, 0.94, 1.0), vec3(0.5, 0.62, 0.85), nuit), f * (0.85 - v * 0.6)); }' }));
  pluie.frustumCulled = false; pluie.visible = false; pluie.renderOrder = 5; g.add(S.horsFilm(pluie));
  const n = 150, q = new Float32Array(n * 3), co = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) q[i] = Math.random(); const gv = new THREE.BufferGeometry(); gv.setAttribute('position', new THREE.BufferAttribute(q, 3)); gv.setAttribute('color', new THREE.BufferAttribute(co, 3));
  const vol = new THREE.Points(gv, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, uniforms: { c: centre, t: tps, v: { value: new THREE.Vector3() }, taille: { value: 0.2 }, f: { value: 0 }, h: { value: 800 }, brille: { value: 0 }, nuit: M.nuit },
    vertexShader: 'uniform vec3 c, v; uniform float t, taille, h; varying vec3 k; varying float a; void main(){ vec3 B = vec3(38.0, 13.0, 38.0), p = position * B + v * t + sin(t * 0.7 + position.zxy * 40.0) * 0.8 - c; p = mod(p, B) - B * 0.5 + c; k = color; a = position.x * 6.28 + t * 2.0; vec4 m = viewMatrix * vec4(p, 1.0); gl_PointSize = clamp(taille * h / max(1.0, -m.z), 1.0, 26.0); gl_Position = projectionMatrix * m; }',
    fragmentShader: 'uniform float f, brille, nuit; varying vec3 k; varying float a; void main(){ vec2 p = gl_PointCoord - 0.5; float s = sin(a), o = cos(a); p = mat2(o, s, -s, o) * p; float d = mix(length(p * vec2(1.0, 2.1)), length(p), brille); if (d > 0.48) discard; gl_FragColor = vec4(k * mix(1.0, 0.45, nuit * (1.0 - brille)), f * mix(1.0, smoothstep(0.48, 0.05, d), brille)); }' }));
  vol.frustumCulled = false; vol.renderOrder = 5; g.add(S.horsFilm(vol)); let volPret = '';

  // ---------------------------------------------------------------- l'arc-en-ciel, à l'opposé du soleil, après la pluie
  const ga = new THREE.RingGeometry(44, 54, 72, 7, 0, Math.PI), pa = ga.attributes.position, ca = new Float32Array(pa.count * 3), C = new THREE.Color(); for (let i = 0; i < pa.count; i++) { const k = (Math.hypot(pa.getX(i), pa.getY(i)) - 44) / 10; C.setHSL(0.78 * (1 - k), 0.95, 0.6); ca.set([C.r, C.g, C.b], i * 3); } ga.setAttribute('color', new THREE.BufferAttribute(ca, 3));
  const bow = new THREE.Mesh(ga, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, fog: false, depthWrite: false, side: THREE.DoubleSide })); bow.visible = false; bow.renderOrder = -5; g.add(bow);

  // ---------------------------------------------------------------- les lanternes au bord des routes, et leur lumière sur le sol
  let postes = null, reserve = null; const MAX = 40, carre = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), halo = M.lueur('#fff').material.map, rond = () => new THREE.MeshBasicMaterial({ map: halo, color: '#ffb04a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false });
  const taches = new THREE.InstancedMesh(carre, rond(), MAX); taches.frustumCulled = false; taches.count = 0; taches.renderOrder = 2; g.add(taches);
  const bulbes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: halo, color: '#ffd07a', size: 2.6, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); bulbes.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); bulbes.frustumCulled = false; g.add(bulbes);
  const phare = new THREE.Mesh(carre, rond()); phare.material.color.set('#fff0c0'); phare.scale.set(8, 1, 17); phare.renderOrder = 2; g.add(phare); const petit = new THREE.Mesh(carre, rond()); petit.scale.setScalar(8); petit.renderOrder = 2; g.add(petit);
  void S.sculpte('lanterne', 2.3).then((l) => { if (!l || S.monde !== V.monde) return; l.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissiveMap = m.material.map; m.material.emissive.set('#ffb347'); m.material.emissiveIntensity = 0.35; } }); reserve = new V.Reserve(g, l, MAX); place.x = 1e9; });
  function eclairage() {
    const j = S.joueur; if (!reserve || Math.hypot(j.x - place.x, j.z - place.z) < 14) return; place = { x: j.x, z: j.z }; const P = V.P;
    postes ??= P.routes.filter((r) => !r.circuit).flatMap((r) => { const l = []; for (let s = 14, k = 0; s < r.L - 8; s += 27, k++) { const p = r.sur(s, (k % 2 ? 1 : -1) * (r.large + 2.1)); if (P.proche(p.x, p.z).d > r.large + 1.5 && P.terre(p.x, p.z) > 3 && P.hauteur(p.x, p.z) > P.mer + 1 && !P.circuits.some((c) => Math.abs(c.lire(p.x, p.z).ecart) < 9)) l.push(p); } return l; });
    const l = postes.map((p) => [Math.hypot(p.x - j.x, p.z - j.z), p]).filter((p) => p[0] < 175).sort((x, y) => x[0] - y[0]).slice(0, MAX), o = new THREE.Object3D(), B = bulbes.geometry.attributes.position; reserve.vider();
    l.forEach(([, p], i) => { const y = P.hauteur(p.x, p.z); reserve.poser(p.x, y - 0.05, p.z, p.cap, 1, [1, 1, 1]); o.position.set(p.x, y + 0.09, p.z); o.scale.setScalar(9.5); o.updateMatrix(); taches.setMatrixAt(i, o.matrix); B.setXYZ(i, p.x, y + 1.75, p.z); }); reserve.finir(); taches.count = l.length; taches.instanceMatrix.needsUpdate = true; bulbes.geometry.setDrawRange(0, l.length); B.needsUpdate = true;
  }

  // ---------------------------------------------------------------- le bruit de la pluie et du vent
  const bruits = new Map(); function bruit(nom, volume) {
    if (globalThis.__film) return; const { ctx, actif } = audio(); volume = actif && ctx ? volume * partFond() : 0; if (genre !== nom && volume > 0.01) { taire(); genre = nom; }
    if (volume > 0.01 && ctx && !son) { son = { nom }; const moi = son; if (!bruits.has(nom)) bruits.set(nom, fetch(`/musique/effets/${nom}.mp3`).then((r) => r.arrayBuffer()).then((x) => ctx.decodeAudioData(x)).catch(() => null)); void bruits.get(nom).then((d) => { if (!d || son !== moi) return; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = d; s.loop = true; s.loopStart = 0.12; s.loopEnd = d.duration - 0.12; v.gain.value = 0.0001; s.connect(v).connect(ctx.destination); s.start(); Object.assign(moi, { s, v }); }); }
    if (son?.v) { son.v.gain.setTargetAtTime(Math.max(0.0001, document.hidden ? 0 : volume), ctx.currentTime, 0.7); if (volume <= 0.01) taire(); }
  }
  function taire() { const x = son; son = null; genre = ''; if (x?.s) { const { ctx } = audio(); x.v.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4); x.s.stop(ctx.currentTime + 2); } }

  function maj(t, dt) {
    if (S.monde !== V.monde) return taire(); const calme = S.cinema?.actif() || V.dedans(), pays = V.pays(); tps.value = t; h = (h + dt / JOUR) % 1; if (saut > 0) { const d = Math.min(saut, dt * 0.16); h = (h + d) % 1; saut -= d; }
    const but = calme ? { nuit: 0, soir: 0 } : heure(h), vite = calme ? 1 : Math.min(1, dt * 2.5); nuit += (but.nuit - nuit) * vite; soir += (but.soir - soir) * vite;
    // la pluie : on arrive au pays de l'Eau, elle commence bientôt, puis s'arrête, et revient
    const eau = pays === 'eau' && !S.jeu.enCourse(); dansLeau = eau ? dansLeau + dt : 0; const pleut = eau && !calme && dansLeau % 190 > 18 && dansLeau % 190 < 100, avant = averse; averse = calme ? 0 : Math.min(1, Math.max(0, averse + (pleut ? dt : -dt) * 0.22)); if (avant > 0 && averse === 0 && !calme && nuit < 0.3) { finPluie = t; if (eau) S.bandeau('Un arc-en-ciel !', 'La lumière du soleil traverse les gouttes'); }
    arc += ((finPluie && t - finPluie < 45 && !calme ? 1 : 0) - arc) * Math.min(1, dt * 0.7);
    M.nuit.value = nuit; M.soir.value = soir; M.pluie.value = averse; const c = S.camera().position; centre.value.copy(c); force.value = averse; pluie.visible = averse > 0.02; if (pluie.visible) pluie.geometry.setDrawRange(0, Math.round(N * averse) * 2);
    ambiance.intensity = 0.95 - nuit * 0.33; ambiance.color.copy(base.amb).lerp(lune, nuit * 0.8); soleil.intensity = 3.1 - nuit * 2.35 - averse * 1.3 * (1 - nuit); soleil.color.copy(base.sol).lerp(orange, soir * 0.85).lerp(lune, nuit); S.scene.environmentIntensity = 0.55 - nuit * 0.33;
    S.scene.fog.color.copy(brume).lerp(gris, averse * 0.55).lerp(orange, soir * 0.4).lerp(nuitC, nuit * 0.9);
    // ce qui vole
    const A = AIR[pays]; if (A && volPret !== pays) { if (vol.material.uniforms.f.value < 0.03 || !volPret) { volPret = pays; for (let i = 0; i < n; i++) { C.set(A[0][i % A[0].length]); co.set([C.r, C.g, C.b], i * 3); } gv.attributes.color.needsUpdate = true; vol.material.uniforms.v.value.set(...A[1]); vol.material.uniforms.taille.value = A[2]; vol.material.uniforms.brille.value = ['feu', 'air', 'terre'].includes(pays) ? 1 : 0; } }
    const u = vol.material.uniforms, f = calme || volPret !== pays || !A ? 0 : A[3] ? nuit * 0.9 : 0.85; u.f.value += (f - u.f.value) * Math.min(1, dt * 2); vol.visible = u.f.value > 0.02; u.h.value = innerHeight * 0.9;
    bow.visible = arc > 0.02; if (bow.visible) { bow.position.set(c.x + 110, -3, c.z - 150); bow.lookAt(c.x, -3, c.z); bow.material.opacity = arc * 0.6; }
    if (!V.dedans()) eclairage(); g.visible = !V.dedans(); taches.material.opacity = nuit * 0.62; bulbes.material.opacity = nuit * 0.95; taches.visible = bulbes.visible = nuit > 0.03; const k = S.kart.actif, j = S.joueur; phare.visible = nuit > 0.03 && k; petit.visible = nuit > 0.03 && !j.vehicule;
    if (phare.visible) { phare.material.opacity = nuit * 0.75; phare.position.set(j.x + Math.sin(j.cap) * 9.5, S.sol(j.x + Math.sin(j.cap) * 5, j.z + Math.cos(j.cap) * 5) + 0.12, j.z + Math.cos(j.cap) * 9.5); phare.rotation.y = j.cap; } if (petit.visible) { petit.material.opacity = nuit * 0.3; petit.position.set(j.x, S.sol(j.x, j.z) + 0.1, j.z); }
    bruit(pays === 'vent' ? 'vent' : 'pluie', S.jeu.enCourse() || calme ? 0 : pays === 'vent' ? 0.1 : averse * 0.2);
  }
  function fermer() { taire(); M.nuit.value = M.soir.value = M.pluie.value = 0; ambiance.intensity = 0.95; soleil.intensity = 3.1; S.scene.environmentIntensity = 0.55; }
  return { maj, brume, fermer, nuit: () => nuit, /** Fait passer le temps jusqu'au soir, ou jusqu'au matin. */ avancer() { saut = ((h < 0.6 || h > 0.95 ? 0.72 : 1.02) - h + 1) % 1; }, regler(x, p) { h = x; saut = 0; if (p) { averse = 1; dansLeau = 40; } if (p === 'arc') { averse = 0; dansLeau = 101; finPluie = tps.value || 0.1; arc = 1; } } };
}
