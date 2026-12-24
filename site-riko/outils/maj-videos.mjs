#!/usr/bin/env node
// Met les nouvelles vidéos (L'école de Riko) dans le site. Voir NOTICE.md.
//   node maj-videos.mjs --app <dossier de l'app> --site <dossier du site> [--essai] [--seulement 1,2,aigu-grave]
//        [--adresses site|github] [--sans-vignettes] [--instant 4] [--paralleles 3]
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

const GITHUB = "https://github.com/braindcode1/App-flutter-renardo/releases/download/videos-riko/";
const NOM = /^(?:lecon-\d{1,4}|tuto-[a-z0-9-]{1,60})-[a-z]{2,20}\.mp4$/;

const { values: o } = parseArgs({
  options: {
    app: { type: "string" },
    site: { type: "string" },
    essai: { type: "boolean", default: false },
    seulement: { type: "string" },
    adresses: { type: "string", default: "site" },
    "sans-vignettes": { type: "boolean", default: false },
    instant: { type: "string", default: "4" },
    paralleles: { type: "string", default: "3" },
  },
});
const stop = (m) => { console.error(`Arrêt : ${m}`); process.exit(2); };
if (!o.app || !o.site) stop("il faut --app et --site.");
if (!["site", "github"].includes(o.adresses)) stop("--adresses vaut « site » ou « github ».");
if (!(Number(o.instant) >= 0) || !(Number(o.paralleles) >= 1)) stop("--instant ou --paralleles n'est pas un nombre.");
const choix = o.seulement ? new Set(o.seulement.split(",").map((x) => x.trim())) : null;

const F = {
  lecons: join(o.site, "src/data/lecons.json"),
  jeux: join(o.site, "src/data/jeux.json"),
  cours: join(o.app, "assets/data/videos-cours.json"),
  tutos: join(o.app, "assets/data/tutos-jeux.json"),
};
for (const f of Object.values(F)) if (!existsSync(f)) stop(`fichier absent : ${f}`);
const relais = join(o.site, "src/routes/videos-riko.$fichier.ts");
if (o.adresses === "site" && !o.essai && !existsSync(relais))
  stop(`il manque la page relais ${relais} (copiez « videos-riko.$fichier.ts », voir NOTICE.md), ou choisissez --adresses github.`);

const lire = (f) => JSON.parse(readFileSync(f, "utf8"));
const lecons = lire(F.lecons), jeux = lire(F.jeux);

// ---------- ce qu'il y a à faire
const travaux = [], alertes = [];
let gardees = 0, deja = 0;
function prevoir(cle, base, entree, media, texte) {
  if (choix && !choix.has(cle)) return;
  const chemin = entree?.chemin ?? "";
  if (!chemin.startsWith(GITHUB)) { gardees++; return; } // pas encore de nouvelle vidéo : on ne touche à rien
  const fichier = chemin.slice(GITHUB.length);
  if (!NOM.test(fichier) || !fichier.startsWith(`${base}-`)) { alertes.push(`${cle} : nom de vidéo inattendu (${fichier})`); return; }
  // l'empreinte dans l'adresse : une vidéo refaite sous le même nom est rechargée par les navigateurs
  const v = /^[0-9a-f]{64}$/.test(entree.sha256 ?? "") ? `?v=${entree.sha256.slice(0, 8)}` : "";
  const video = (o.adresses === "site" ? `/videos-riko/${fichier}` : GITHUB + fichier) + v;
  const image = `/vignettes-riko/${base}.webp`;
  const vignetteFaite = o["sans-vignettes"] || (media.vignette === image + v && existsSync(join(o.site, "public", image)));
  if (media.video === video && vignetteFaite) { deja++; return; }
  travaux.push({ cle, base, entree, media, texte, source: GITHUB + fichier, video, image, v });
}
const cours = lire(F.cours).videos ?? {}, tutos = lire(F.tutos).videos ?? {};
for (const l of lecons) prevoir(String(l.num), `lecon-${l.num}`, cours[l.num], l, "lecons");
for (const j of jeux) if (j.tuto) prevoir(j.id, `tuto-${j.id}`, tutos[j.id], j.tuto, "jeux");

console.log(`${travaux.length} vidéo(s) à changer, ${deja} déjà à jour, ${gardees} gardée(s) telles quelles.`);
if (o.essai) {
  for (const t of travaux) console.log(`  ${t.cle} : ${t.video}`);
  for (const a of alertes) console.log(`  À voir : ${a}`);
  console.log("Essai : rien n'a été écrit.");
  process.exit(alertes.length ? 1 : 0);
}

// ---------- télécharger, vérifier, tirer la vignette
const lancer = (commande, args) => new Promise((ok, non) => {
  const p = spawn(commande, args, { stdio: ["ignore", "pipe", "pipe"] });
  let sortie = "", erreur = "";
  p.stdout.on("data", (d) => { sortie += d; });
  p.stderr.on("data", (d) => { erreur += d; });
  p.on("error", non);
  p.on("close", (code) => (code === 0 ? ok(sortie) : non(new Error(`${commande} : ${erreur.trim().slice(0, 200)}`))));
});
// curl passe par le proxy de la machine s'il y en a un, et reprend tout seul
const telecharger = (url, fichier) => lancer("curl", ["-fsSL", "--retry", "3", "--max-time", "180", "-o", fichier, url]);

const tmp = mkdtempSync(join(tmpdir(), "riko-"));
async function preparer(t) {
  const mp4 = join(tmp, `${t.base}.mp4`);
  try {
    await telecharger(t.source, mp4);
    const { taille, sha256 } = t.entree;
    if (taille && statSync(mp4).size !== taille) throw new Error(`taille ${statSync(mp4).size} au lieu de ${taille}`);
    if (sha256 && createHash("sha256").update(readFileSync(mp4)).digest("hex") !== sha256) throw new Error("empreinte différente de la liste");
    const infos = JSON.parse(await lancer("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name:format=duration", "-of", "json", mp4]));
    if (!infos.streams.some((s) => s.codec_name === "h264")) throw new Error("ce n'est pas une vidéo H.264");
    const duree = Number(infos.format.duration);
    if (!(duree > 0)) throw new Error("durée illisible");
    t.duree = Math.round(duree);
    if (!o["sans-vignettes"]) {
      t.webp = join(tmp, `${t.base}.webp`);
      const instant = Math.min(Number(o.instant), duree / 2);
      await lancer("ffmpeg", ["-v", "error", "-y", "-ss", String(instant), "-i", mp4, "-frames:v", "1", "-vf", "scale=640:360:flags=lanczos", "-c:v", "libwebp", "-quality", "82", t.webp]);
      if (!existsSync(t.webp) || statSync(t.webp).size < 1000) throw new Error("vignette vide");
    }
    t.ok = true;
  } catch (e) {
    alertes.push(`${t.cle} : ${e.message} → ancienne vidéo gardée`);
  } finally {
    rmSync(mp4, { force: true });
  }
}

/** Change une fiche dans le texte du fichier, sans toucher au reste ni à la mise en page. */
function changer(texte, t) {
  const repere = JSON.stringify(t.media.video);
  const i = texte.indexOf(repere);
  if (i < 0 || texte.indexOf(repere, i + 1) >= 0) throw new Error("fiche introuvable ou en double");
  const debut = texte.lastIndexOf("{", i), fin = texte.indexOf("}", i) + 1;
  let fiche = texte.slice(debut, fin);
  const mettre = (cle, valeur) => {
    const re = new RegExp(`("${cle}"\\s*:\\s*)("(?:[^"\\\\]|\\\\.)*"|\\d+)`);
    if (!re.test(fiche)) throw new Error(`champ « ${cle} » absent`);
    fiche = fiche.replace(re, (_, a) => a + JSON.stringify(valeur));
  };
  mettre("video", t.video);
  mettre("duree", t.duree);
  if (t.webp) mettre("vignette", t.image + t.v);
  return texte.slice(0, debut) + fiche + texte.slice(fin);
}

try {
  const file = [...travaux];
  let faites = 0;
  await Promise.all(Array.from({ length: Number(o.paralleles) }, async () => {
    for (let t; (t = file.shift()); ) { await preparer(t); if (++faites % 25 === 0) console.log(`  ${faites}/${travaux.length}`); }
  }));
  const textes = { lecons: readFileSync(F.lecons, "utf8"), jeux: readFileSync(F.jeux, "utf8") };
  const avant = { ...textes };
  let changees = 0;
  if (!o["sans-vignettes"]) mkdirSync(join(o.site, "public/vignettes-riko"), { recursive: true });
  for (const t of travaux.filter((x) => x.ok)) {
    try {
      const nouveau = changer(textes[t.texte], t);
      if (t.webp) writeFileSync(join(o.site, "public", t.image), readFileSync(t.webp));
      textes[t.texte] = nouveau;
      changees++;
    } catch (e) { alertes.push(`${t.cle} : ${e.message} → ancienne vidéo gardée`); }
  }
  // rien ne doit avoir disparu : mêmes fiches, dans le même ordre
  const cle = (x) => x.map((e) => e.num ?? e.id).join();
  if (cle(JSON.parse(textes.lecons)) !== cle(lecons) || cle(JSON.parse(textes.jeux)) !== cle(jeux)) stop("les listes ne correspondent plus, rien n'a été écrit.");
  for (const n of ["lecons", "jeux"]) if (textes[n] !== avant[n]) { writeFileSync(`${F[n]}.tmp`, textes[n]); renameSync(`${F[n]}.tmp`, F[n]); }
  console.log(`${changees} vidéo(s) changée(s).`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
for (const a of alertes) console.log(`À voir : ${a}`);
process.exit(alertes.length ? 1 : 0);
