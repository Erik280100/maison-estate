import type { SupabaseClient } from "@supabase/supabase-js";
import type { Objekt } from "./types";

/** Privater Storage-Bucket; in der DB steht "objekte/<ordner>/<datei>" */
const BUCKET = "objekte";
/** Gültigkeit der signierten Links in Sekunden */
const TTL = 60 * 60;

export const imBucket = (pfad: string) => pfad.replace(/^objekte\//, "");

/** Pfade -> signierte URLs. Fehlende Dateien fallen weg. */
export async function signieren(supabase: SupabaseClient, pfade: string[]): Promise<Map<string, string>> {
  const urls = new Map<string, string>();
  if (pfade.length === 0) return urls;
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(pfade.map(imBucket), TTL);
  data?.forEach((d, i) => {
    if (d.signedUrl) urls.set(pfade[i], d.signedUrl);
  });
  return urls;
}

/** Für die Liste: nur das Titelbild jedes Objekts. */
export async function mitTitelbild(supabase: SupabaseClient, objekte: Objekt[]): Promise<Objekt[]> {
  const urls = await signieren(
    supabase,
    objekte.flatMap((o) => o.fotos?.slice(0, 1) ?? []),
  );
  return objekte.map((o) => {
    const url = urls.get(o.fotos?.[0] ?? "");
    return { ...o, fotos: url ? [url] : [], expose: null };
  });
}

/** Für die Detailseite: alle Fotos und das Exposé als Download-Link. */
export async function mitDateien(supabase: SupabaseClient, o: Objekt): Promise<Objekt> {
  const urls = await signieren(supabase, o.fotos ?? []);
  let expose: string | null = null;
  if (o.expose) {
    const name = `Expose ${o.strasse ?? o.titel}.pdf`.replace(/\//g, "-");
    const { data } = await supabase.storage.from(BUCKET).createSignedUrl(imBucket(o.expose), TTL, { download: name });
    expose = data?.signedUrl ?? null;
  }
  return { ...o, fotos: (o.fotos ?? []).flatMap((f) => urls.get(f) ?? []), expose };
}
