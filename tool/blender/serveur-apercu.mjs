// Petit serveur d'aperçu de la carte « Mon école », mêmes adresses que lib/jeux/serveur.dart.
// Usage : node serveur-apercu.mjs <dossier du dépôt> <port>
import http from 'http'; import fs from 'fs'; import path from 'path';
const [racine, port] = process.argv.slice(2);
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', glb: 'model/gltf-binary', ttf: 'font/ttf', json: 'application/json', webp: 'image/webp' };
function fichier(c) {
  if (c.includes('..')) return null;
  if (c === '/carte') return 'assets/jeux/carte.html';
  if (c === '/scene-carte.bundle.js') return 'assets/jeux/scene-carte.bundle.js';
  if (c === '/polices/Baloo2-ExtraBold.ttf') return 'assets/fonts/Baloo2-800.ttf';
  if (c === '/3d/bouche.json') return 'assets/3d/bouche.json';
  if (/^\/3d\/(objets\/|animaux\/|objets-anim\/|carte\/|circuit\/)?[a-z0-9-]+\.glb$/.test(c)) return 'assets' + c;
  return null;
}
http.createServer((q, r) => {
  const c = new URL(q.url, 'http://x').pathname;
  if (c === '/3d/carte/liste.json') {
    const noms = fs.readdirSync(path.join(racine, 'assets/3d/carte')).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4));
    r.writeHead(200, { 'content-type': types.json }); return r.end(JSON.stringify(noms));
  }
  const f = fichier(c);
  if (!f || !fs.existsSync(path.join(racine, f))) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(path.join(racine, f)).pipe(r);
}).listen(+port, '127.0.0.1', () => console.log('apercu prêt sur', port));
