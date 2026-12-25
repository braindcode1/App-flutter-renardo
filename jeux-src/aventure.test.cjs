// Essaie le monde des éléments dans Chromium : node aventure.test.cjs <son|conduite|amis> ; VUE=1 : garde des captures dans captures-test/.
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict');
const { donnees } = require('./scene-aventure-donnees.cjs'),
  essai = process.argv[2] || 'son',
  A = path.join(__dirname, '../assets'),
  C = path.join(__dirname, 'captures-test');
fs.mkdirSync(C, { recursive: true });
const T = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.glb': 'model/gltf-binary',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.json': 'application/json',
};
const F = new Map(fs.readdirSync(A, { recursive: true }).map((f) => [f.split(path.sep).join('/'), path.join(A, f)])),
  lire = (n) => fs.readFileSync(F.get(`3d/${n}.bin`));
const demande = (p) =>
    p === '/'
      ? 'jeux/aventure.html'
      : p.startsWith('/polices/')
        ? 'fonts/Baloo2-800.ttf'
        : /^\/(3d|renardeau|voix)\//.test(p)
          ? p.slice(1)
          : p === '/missions.json'
            ? 'data/missions.json'
            : p.startsWith('/musique/')
              ? `musique/aventure${p.slice(8)}`
              : `jeux${p}`,
  dites = [];
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'),
    id = u.searchParams.get('perso') || 'riko';
  if (u.pathname.startsWith('/voix/')) dites.push(u.pathname);
  if (u.pathname === '/3d/renardeau.glb') {
    r.writeHead(200, { 'content-type': T['.glb'] });
    return r.end(
      Buffer.concat(
        F.has(`3d/eleves/${id}.bin`) ? [lire(`eleves/${id}`), lire('eleves/pull-2'), lire('eleves/commun')] : [lire(`profs/${id}`), lire('profs/gestes')],
      ),
    );
  }
  const f = F.get(demande(decodeURI(u.pathname)));
  if (!f) {
    r.writeHead(404);
    return r.end();
  }
  r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
const index = JSON.parse(fs.readFileSync(path.join(A, 'voix/index.json'))),
  clipDe = Object.fromEntries(Object.entries(index).map(([k, t]) => [t, k]));
srv.listen(0, '127.0.0.1', async () => {
  // l'application permet le son sans toucher (lib/widgets/scene_web.dart) ; SANS_SON=1 : comme un navigateur qui l'interdit
  const nav = await chromium.launch({
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
        `--autoplay-policy=${process.env.SANS_SON ? 'user-gesture-required' : 'no-user-gesture-required'}`,
      ],
    }),
    erreurs = [];
  const vue = !!process.env.VUE,
    W = Number(process.env.LARGEUR || 390),
    H = Number(process.env.HAUTEUR || 780);
  const ouvrir = async (plus = {}) => {
    const p = await (await nav.newContext({ viewport: { width: W, height: H }, hasTouch: true })).newPage();
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => erreurs.push(String(e.stack).slice(0, 500)));
    p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && erreurs.push(m.text().slice(0, 300)));
    await p.addInitScript((vue) => {
      window.__voix = [];
      const d = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...a) {
        if (!this.loop && this.buffer.duration > 0.45 && this.context.__v !== 0) window.__voix.push([+this.buffer.duration.toFixed(2), this.context.state]);
        return d.apply(this, a);
      };
      const g = AudioContext.prototype.createGain;
      window.__gains = [];
      AudioContext.prototype.createGain = function () {
        const x = g.call(this);
        window.__gains.push(x);
        return x;
      };
      if (!vue) for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[f] = () => {};
    }, vue);
    await p.goto(`http://127.0.0.1:${srv.address().port}/`);
    await p.waitForFunction(() => (window.__messages || []).some((m) => /"type":"(pret|erreur)"/.test(m)));
    await p.evaluate((d) => {
      void window.aventure.maj(d);
    }, donnees(plus));
    await p.waitForFunction(() => window.aventure.etat()?.monde && document.querySelector('#attente').classList.contains('fini'));
    return p;
  };
  const photo = async (p, n) => vue && p.screenshot({ path: `${C}/monde-${n}.png` }),
    messages = (p, t) => p.evaluate((t) => window.__messages.map((m) => JSON.parse(m)).filter((m) => m.type === t), t);
  const pas = (p, ms) => p.waitForTimeout(ms);
  try {
    if (essai === 'son') {
      // première visite, bruitages coupés : le conte parle quand même
      const p = await ouvrir({ monde: 'terre', sac: { vu: true, tuto: true, contes: [] }, reglages: { voix: 1, musique: 0, fond: 0 } });
      await p.waitForFunction(() => window.aventure.cinema().etat()?.plan >= 0);
      await pas(p, 1200);
      const v = await p.evaluate(() => window.__voix);
      console.log('voix du conte :', v);
      assert.ok(v.length >= 1);
      if (!process.env.SANS_SON) assert.equal(v[0][1], 'running');
      await photo(p, 'conte');
      await p.click('#reglage');
      await pas(p, 400);
      await photo(p, 'reglages');
      assert.ok(await p.evaluate(() => window.aventure.reglages().ouvert()));
      await p.locator('input[data-k=musique]').fill('60');
      await p.click('button[data-coupe=voix]');
      await pas(p, 600);
      let r = (await messages(p, 'reglages')).at(-1).reglages;
      assert.equal(r.musique, 0.6);
      assert.equal(r.voix, 0);
      await p.click('button[data-coupe=voix]');
      await pas(p, 600);
      assert.equal((await messages(p, 'reglages')).at(-1).reglages.voix, 1);
      await p.click('#rfermer');
      await p.click('#passer');
      await pas(p, 1500);
      assert.deepEqual(await p.evaluate(() => window.aventure.cinema().actif()), false);
      // une phrase enregistrée est demandée à l'application, et dite
      const phrase = Object.entries(index).find(([k]) => k.startsWith('quiz-'))[1];
      await p.evaluate((t) => {
        window.__voix.length = 0;
        window.__fin = null;
        void window.aventure.essaiDialogue('Le Brumeux', t, ['Vrai', 'Faux']).then((x) => {
          window.__fin = x;
        });
      }, phrase);
      await pas(p, 300);
      const dit = (await messages(p, 'dit')).at(-1);
      assert.equal(dit.texte, phrase);
      await p.evaluate(([c, t]) => window.aventure.voix(c, t), [clipDe[phrase], phrase]);
      await pas(p, 500);
      assert.equal((await p.evaluate(() => window.__voix)).length, 1, 'la question est dite');
      await photo(p, 'dialogue');
      await p.click('#choix button');
      await pas(p, 200);
      assert.equal(await p.evaluate(() => window.__fin), 0);
      console.log('demandées :', [...new Set(dites)].slice(0, 12).join(' '));
    }
    if (essai === 'conduite') {
      const p = await ouvrir({ monde: 'terre', reglages: { voix: 1, musique: 1, fond: 1 } }),
        doigt = (t, x, y) =>
          p.evaluate(
            ([t, x, y]) => document.querySelector('#scene').dispatchEvent(new PointerEvent(t, { pointerId: 1, clientX: x, clientY: y, bubbles: true })),
            [t, x, y],
          ),
        etat = () => p.evaluate(() => ({ ...window.aventure.etat(), objets: 0, cam: window.aventure.camera(), cap: window.aventure.cap() })),
        pencher = (beta, gamma) =>
          p.evaluate(
            ([beta, gamma]) => {
              for (let i = 0; i < 12; i++) dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta, gamma }));
            },
            [beta, gamma],
          );
      await p.evaluate(() => {
        SVGElement.prototype.setPointerCapture = Element.prototype.setPointerCapture = () => {};
      });
      await photo(p, 'debut');
      const x = 90,
        y = H - 110,
        a = await etat();
      await doigt('pointerdown', x, y);
      await doigt('pointermove', x, y - 80);
      await pas(p, 900);
      await photo(p, 'manche');
      const b = await etat();
      assert.ok(Math.hypot(b.x - a.x, b.z - a.z) > 0.4, 'il marche');
      await doigt('pointerup', x, y - 80);
      await pas(p, 300);
      await p.click('#kart');
      await p.waitForFunction(() => window.aventure.etat().kart);
      await pas(p, 400);
      assert.ok(await p.isVisible('#bvue'));
      await photo(p, 'kart');
      await p.click('#bvue');
      await pas(p, 700);
      let c = await etat();
      assert.ok(c.cam.yeux);
      assert.ok(Math.hypot(c.cam.x - c.x, c.cam.z - c.z) < 0.6, 'la caméra est à sa place');
      await photo(p, 'conducteur');
      await p.click('#bpencher');
      await pas(p, 200);
      await pencher(35, 0);
      const piste = await p.evaluate(() => window.aventure.piste().sur(6));
      await p.evaluate(([x, z, cap]) => window.aventure.placer(x, z, cap), [piste.x, piste.z, piste.cap]);
      const cap = () => p.evaluate(() => window.aventure.jeu && window.aventure.capJoueur());
      await doigt('pointerdown', x, y);
      await doigt('pointermove', x, y - 80);
      await pas(p, 1200);
      const c0 = await cap();
      await pencher(35, 28);
      await pas(p, 700);
      await photo(p, 'penche');
      const c1 = await cap();
      if (process.env.DEBUG)
        console.log(
          c0,
          c1,
          (await etat()).vitesse,
          await p.evaluate(() => [window.aventure.reglages().volant(0.1), window.aventure.reglages().valeurs, window.aventure.manche()]),
        );
      assert.ok(c1 < c0 - 0.05, `penché à droite, il tourne à droite (${c0} → ${c1})`);
      await pencher(35, -28);
      await pas(p, 900);
      const c2 = await cap();
      assert.ok(c2 > c1 + 0.02, `à gauche (${c1} → ${c2})`);
      await doigt('pointermove', x, y + 160);
      await pas(p, 1500);
      assert.ok((await etat()).vitesse < 1.5, 'tirer le rond freine');
      await doigt('pointerup', x, y);
      await p.click('#bvue');
      await pas(p, 500);
      c = await etat();
      assert.ok(!c.cam.yeux && Math.hypot(c.cam.x - c.x, c.cam.z - c.z) > 2);
      await p.click('#kart');
      await pas(p, 300);
      assert.ok(!(await p.isVisible('#bvue')));
      const r = (await messages(p, 'reglages')).at(-1).reglages;
      assert.equal(r.pencher, true);
      assert.equal(r.vue, false);
      await p.evaluate(() => {
        const v = window.aventure.reglages();
        v.lire({ gauche: true });
      });
      await pas(p, 200);
      await photo(p, 'gaucher');
    }
    if (essai === 'amis') {
      const [p, q] = await Promise.all([ouvrir({ monde: 'arbre' }), ouvrir({ monde: 'arbre' })]),
        mots = [
          { id: 'salut', texte: 'Salut !' },
          { id: 'super', texte: 'Super !' },
        ];
      let fini = false;
      for (const [x, n, qui, nom] of [
        [p, 1, 'lina', 'Lina'],
        [q, 0, 'wei', 'Weï'],
      ])
        await x.evaluate(
          ([n, qui, nom, mots]) => {
            window.aventure.amis({ t: 'debut', mots });
            window.aventure.amis({ t: 'la', n, p: qui, u: '', nom, voix: 'fille' });
          },
          [n, qui, nom, mots],
        );
      const relais = (async () => {
        const vus = new Map([
          [p, 0],
          [q, 0],
        ]);
        while (!fini) {
          for (const [de, vers, n] of [
            [p, q, 0],
            [q, p, 1],
          ]) {
            const l = await de.evaluate((k) => window.__messages.slice(k), vus.get(de));
            vus.set(de, vus.get(de) + l.length);
            for (const m of l.map((x) => JSON.parse(x))) {
              if (m.type === 'pos') await vers.evaluate((x) => window.aventure.amis(x), { t: 'e', n, e: m.e });
              if (m.type === 'mot') await vers.evaluate((x) => window.aventure.amis(x), { t: 'mot', n, id: m.id, texte: 'Salut !' });
            }
          }
          await pas(p, 60);
        }
      })();
      await p.waitForFunction(() => window.aventure.lesAmis().liste()[0]?.pret && window.aventure.lesAmis().liste()[0]?.vu);
      const j = await q.evaluate(() => {
        const e = window.aventure.etat();
        return { x: e.x, z: e.z };
      });
      await p.evaluate(([x, z]) => window.aventure.placer(x + 2.2, z - 3, 0), [j.x, j.z]);
      await pas(p, 1500);
      const l = await p.evaluate(() => window.aventure.lesAmis().liste());
      console.log(l);
      assert.equal(l[0].monde, 'arbre');
      assert.ok(Math.hypot(l[0].x - j.x, l[0].z - j.z) < 0.5);
      await photo(p, 'amis');
      await q.click('#kart');
      await p.waitForFunction(() => window.aventure.lesAmis().liste()[0].kart);
      await p.click('#amis');
      await pas(p, 500);
      await photo(p, 'amis-liste');
      await p.click('.motsamis button');
      await pas(q, 1200);
      await photo(q, 'amis-mot');
      assert.ok(dites.includes('/voix/avatar-fille-salut.mp3'));
      fini = true;
      await relais;
      await p.evaluate(() => window.aventure.amis({ t: 'fin' }));
      assert.equal((await p.evaluate(() => window.aventure.lesAmis().liste())).length, 0);
    }
    assert.deepEqual(erreurs, []);
    console.log(`${essai} : ok`);
  } catch (e) {
    console.log('ÉCHEC', e.message, erreurs);
    process.exitCode = 1;
  }
  await nav.close();
  srv.close();
});
