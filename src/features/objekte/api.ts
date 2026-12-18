import { getSupabase } from "@/lib/supabase";
import { mitDateien, mitTitelbild } from "./dateien";
import { demoObjekte } from "./demo";
import { ART, type Objekt, type ObjektArt } from "./types";

type Row = {
  id: string;
  created_at: string;
  titel: string;
  status: Objekt["status"];
  objekttyp: Objekt["objekttyp"];
  strasse: string | null;
  plz: string;
  ort: string;
  bezirk: string | null;
  preis: number | string;
  wohnflaeche: number | string;
  zimmer: number;
  freiflaechen: Objekt["freiflaechen"];
  parken: Objekt["parken"];
  /** Fehlt, solange Migration 003 noch nicht ausgeführt wurde */
  ausstattung?: Objekt["ausstattung"] | null;
  /** Fehlt, solange Migration 005 noch nicht ausgeführt wurde */
  zustand?: Objekt["zustand"];
  /** Fehlt, solange Migration 009 noch nicht ausgeführt wurde */
  miete?: number | string | null;
  beschreibung: string | null;
  /** Fehlt, solange Migration 014 noch nicht ausgeführt wurde */
  fotos?: string[] | null;
  /** Fehlt, solange Migration 015 noch nicht ausgeführt wurde */
  expose?: string | null;
};

const fromRow = (r: Row): Objekt => ({
  id: r.id,
  titel: r.titel,
  status: r.status,
  objekttyp: r.objekttyp,
  strasse: r.strasse,
  plz: r.plz,
  ort: r.ort,
  bezirk: r.bezirk,
  preis: Number(r.preis),
  wohnflaeche: Number(r.wohnflaeche),
  zimmer: r.zimmer,
  freiflaechen: r.freiflaechen ?? [],
  parken: r.parken ?? [],
  ausstattung: r.ausstattung ?? [],
  zustand: r.zustand ?? null,
  miete: r.miete == null ? null : Number(r.miete),
  beschreibung: r.beschreibung,
  fotos: r.fotos ?? [],
  expose: r.expose ?? null,
  createdAt: r.created_at,
});

export type LoadResult = {
  objekte: Objekt[];
  /** true = Tabelle fehlt noch, es werden Beispieldaten angezeigt */
  demo: boolean;
  error: string | null;
};

// PostgREST: Tabelle nicht gefunden (PGRST205) bzw. Postgres undefined_table (42P01)
const isMissingTable = (code?: string) => code === "PGRST205" || code === "42P01";

export async function loadObjekte(art: ObjektArt): Promise<LoadResult> {
  const supabase = getSupabase();
  if (!supabase) return { objekte: [], demo: false, error: "Supabase ist nicht konfiguriert." };

  const { data, error } = await supabase
    .from(ART[art].tabelle)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    // Beispieldaten gibt es nur für die eigenen Objekte
    if (isMissingTable(error.code)) return { objekte: art === "eigen" ? demoObjekte : [], demo: true, error: null };
    return { objekte: [], demo: false, error: "Objekte konnten nicht geladen werden." };
  }
  return { objekte: await mitTitelbild(supabase, (data as Row[]).map(fromRow)), demo: false, error: null };
}

export async function loadObjekt(id: string, art: ObjektArt): Promise<Objekt | null> {
  if (id.startsWith("demo-")) return demoObjekte.find((o) => o.id === id) ?? null;
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.from(ART[art].tabelle).select("*").eq("id", id).maybeSingle();
  return data ? mitDateien(supabase, fromRow(data as Row)) : null;
}

/** Mehrere Objekte einer Art auf einmal (mit Titelbild), z. B. für die Subverwaltungs-Liste. */
export async function loadObjekteByIds(art: ObjektArt, ids: string[]): Promise<Objekt[]> {
  const supabase = getSupabase();
  if (!supabase || ids.length === 0) return [];
  const { data, error } = await supabase.from(ART[art].tabelle).select("*").in("id", ids);
  if (error || !data) return [];
  return mitTitelbild(supabase, (data as Row[]).map(fromRow));
}

/** Setzt den Status eines Objekts (z. B. "verkauft" bei Übernahme in die Subverwaltung). */
export async function setObjektStatus(art: ObjektArt, id: string, status: Objekt["status"]): Promise<boolean> {
  const { error } = (await getSupabase()?.from(ART[art].tabelle).update({ status }).eq("id", id)) ?? { error: true };
  return !error;
}
