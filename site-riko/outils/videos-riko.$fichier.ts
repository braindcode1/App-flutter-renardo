import { createFileRoute } from "@tanstack/react-router";

/**
 * Vidéos de L'école de Riko : /videos-riko/lecon-1-chat.mp4
 * GitHub les range dans la version « videos-riko », mais les envoie comme un fichier à télécharger.
 * Cette page les relaie en vraies vidéos, morceau par morceau (Range), pour avancer et reculer.
 */
const SOURCE = "https://github.com/braindcode1/App-flutter-renardo/releases/download/videos-riko/";
/** Seuls ces noms passent : la page ne relaie rien d'autre. */
const NOM = /^(?:lecon-\d{1,4}|tuto-[a-z0-9-]{1,60})-[a-z]{2,20}\.mp4$/;
const PLAGE = /^bytes=(?:\d+-\d*|-\d+)$/;

async function relayer(fichier: string, request: Request): Promise<Response> {
  if (!NOM.test(fichier)) return new Response("Vidéo inconnue", { status: 404 });
  // GitHub refuse HEAD : on demande alors un seul octet et on ne renvoie que les en-têtes.
  const tete = request.method === "HEAD";
  const demande = request.headers.get("range");
  const plage = demande && PLAGE.test(demande) ? demande : null;
  const range = tete ? "bytes=0-0" : plage;
  const amont = await fetch(SOURCE + fichier, {
    headers: range ? { range } : {},
    redirect: "follow",
    signal: request.signal,
  });
  if (amont.status === 416) {
    return new Response(null, {
      status: 416,
      headers: { "content-range": amont.headers.get("content-range") ?? "bytes */*" },
    });
  }
  if (!amont.ok) {
    await amont.body?.cancel();
    return new Response("Vidéo indisponible", { status: amont.status === 404 ? 404 : 502 });
  }
  const headers = new Headers({
    "content-type": "video/mp4",
    "content-disposition": "inline",
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=86400",
  });
  if (tete) {
    await amont.body?.cancel();
    const total = amont.headers.get("content-range")?.split("/")[1];
    if (total) headers.set("content-length", total);
    return new Response(null, { status: 200, headers });
  }
  for (const nom of ["content-length", "content-range", "etag", "last-modified"]) {
    const valeur = amont.headers.get(nom);
    if (valeur) headers.set(nom, valeur);
  }
  return new Response(amont.body, { status: amont.status, headers });
}

export const Route = createFileRoute("/videos-riko/$fichier")({
  server: {
    handlers: {
      GET: ({ params, request }) => relayer(params.fichier, request),
      HEAD: ({ params, request }) => relayer(params.fichier, request),
    },
  },
});
