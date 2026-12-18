import { getSupabase } from "@/lib/supabase";
import { imBucket, signieren } from "@/features/objekte/dateien";
import { loadObjekt, loadObjekteByIds, setObjektStatus } from "@/features/objekte/api";
import type { Objekt, ObjektArt } from "@/features/objekte/types";
import type {
  AnhangAnsicht,
  Eintrag,
  EintragInput,
  Subverwaltung,
  SubverwaltungInput,
  SubverwaltungZeile,
} from "./types";

const BUCKET = "objekte";

type Row = {
  id: string;
  created_at: string;
  objekt_art: ObjektArt;
  objekt_id: string;
  kunde_name: string;
  kunde_telefon: string | null;
  kunde_email: string | null;
  preis_monat: number | string;
  beginn: string;
  status: Subverwaltung["status"];
  hausverwaltung: string | null;
  hausverwaltung_kontakt: string | null;
  baujahr: number | null;
  top: string | null;
  betriebskosten: number | string | null;
  ruecklage: number | string | null;
  mieter: string | null;
  notiz: string | null;
};

type EintragRow = {
  id: string;
  subverwaltung_id: string;
  datum: string;
  art: Eintrag["art"];
  titel: string;
  text: string | null;
  erledigt: boolean;
  anhaenge: string[] | null;
};

const num = (v: number | string | null) => (v == null ? null : Number(v));

const fromRow = (r: Row): Subverwaltung => ({
  id: r.id,
  createdAt: r.created_at,
  objektArt: r.objekt_art,
  objektId: r.objekt_id,
  kundeName: r.kunde_name,
  kundeTelefon: r.kunde_telefon,
  kundeEmail: r.kunde_email,
  preisMonat: Number(r.preis_monat),
  beginn: r.beginn,
  status: r.status,
  hausverwaltung: r.hausverwaltung,
  hausverwaltungKontakt: r.hausverwaltung_kontakt,
  baujahr: r.baujahr,
  top: r.top,
  betriebskosten: num(r.betriebskosten),
  ruecklage: num(r.ruecklage),
  mieter: r.mieter,
  notiz: r.notiz,
});

const toRow = (s: Partial<SubverwaltungInput>) => ({
  ...(s.objektArt !== undefined && { objekt_art: s.objektArt }),
  ...(s.objektId !== undefined && { objekt_id: s.objektId }),
  ...(s.kundeName !== undefined && { kunde_name: s.kundeName }),
  ...(s.kundeTelefon !== undefined && { kunde_telefon: s.kundeTelefon }),
  ...(s.kundeEmail !== undefined && { kunde_email: s.kundeEmail }),
  ...(s.preisMonat !== undefined && { preis_monat: s.preisMonat }),
  ...(s.beginn !== undefined && { beginn: s.beginn }),
  ...(s.status !== undefined && { status: s.status }),
  ...(s.hausverwaltung !== undefined && { hausverwaltung: s.hausverwaltung }),
  ...(s.hausverwaltungKontakt !== undefined && { hausverwaltung_kontakt: s.hausverwaltungKontakt }),
  ...(s.baujahr !== undefined && { baujahr: s.baujahr }),
  ...(s.top !== undefined && { top: s.top }),
  ...(s.betriebskosten !== undefined && { betriebskosten: s.betriebskosten }),
  ...(s.ruecklage !== undefined && { ruecklage: s.ruecklage }),
  ...(s.mieter !== undefined && { mieter: s.mieter }),
  ...(s.notiz !== undefined && { notiz: s.notiz }),
});

const eintragFromRow = (r: EintragRow): Eintrag => ({
  id: r.id,
  subverwaltungId: r.subverwaltung_id,
  datum: r.datum,
  art: r.art,
  titel: r.titel,
  text: r.text,
  erledigt: r.erledigt,
  anhaenge: r.anhaenge ?? [],
});

const eintragToRow = (e: Partial<EintragInput>) => ({
  ...(e.datum !== undefined && { datum: e.datum }),
  ...(e.art !== undefined && { art: e.art }),
  ...(e.titel !== undefined && { titel: e.titel }),
  ...(e.text !== undefined && { text: e.text }),
  ...(e.erledigt !== undefined && { erledigt: e.erledigt }),
  ...(e.anhaenge !== undefined && { anhaenge: e.anhaenge }),
});

// PostgREST: Tabelle nicht gefunden bzw. Postgres undefined_table
const isMissing = (code?: string) => code === "PGRST205" || code === "42P01";

export type ListeLoad = { zeilen: SubverwaltungZeile[]; setupNeeded: boolean; error: string | null };

export async function loadSubverwaltungen(): Promise<ListeLoad> {
  const supabase = getSupabase();
  if (!supabase) return { zeilen: [], setupNeeded: false, error: "Supabase ist nicht konfiguriert." };

  const { data, error } = await supabase.from("subverwaltungen").select("*").order("created_at", { ascending: false });
  if (error) {
    if (isMissing(error.code)) return { zeilen: [], setupNeeded: true, error: null };
    return { zeilen: [], setupNeeded: false, error: "Subverwaltungen konnten nicht geladen werden." };
  }
  const svs = (data as Row[]).map(fromRow);

  const idsVon = (art: ObjektArt) => svs.filter((s) => s.objektArt === art).map((s) => s.objektId);
  const [eigene, vermittelt, schaeden] = await Promise.all([
    loadObjekteByIds("eigen", idsVon("eigen")),
    loadObjekteByIds("vermittlung", idsVon("vermittlung")),
    supabase.from("subverwaltung_eintraege").select("subverwaltung_id").eq("art", "schaden").eq("erledigt", false),
  ]);
  const objekte = new Map<string, Objekt>();
  eigene.forEach((o) => objekte.set(`eigen:${o.id}`, o));
  vermittelt.forEach((o) => objekte.set(`vermittlung:${o.id}`, o));

  const offen = new Map<string, number>();
  (schaeden.data as { subverwaltung_id: string }[] | null)?.forEach((e) =>
    offen.set(e.subverwaltung_id, (offen.get(e.subverwaltung_id) ?? 0) + 1),
  );

  return {
    zeilen: svs.map((s) => ({
      ...s,
      objekt: objekte.get(`${s.objektArt}:${s.objektId}`) ?? null,
      offeneSchaeden: offen.get(s.id) ?? 0,
    })),
    setupNeeded: false,
    error: null,
  };
}

export type DetailLoad = { sv: Subverwaltung; objekt: Objekt | null } | null;

export async function loadSubverwaltung(id: string): Promise<DetailLoad> {
  const { data } = (await getSupabase()?.from("subverwaltungen").select("*").eq("id", id).maybeSingle()) ?? {};
  if (!data) return null;
  const sv = fromRow(data as Row);
  return { sv, objekt: await loadObjekt(sv.objektId, sv.objektArt) };
}

/** Subverwaltungs-Id eines Objekts (null = noch nicht übernommen oder Tabelle fehlt). */
export async function findSubverwaltungId(art: ObjektArt, objektId: string): Promise<string | null> {
  const { data } =
    (await getSupabase()
      ?.from("subverwaltungen")
      .select("id")
      .eq("objekt_art", art)
      .eq("objekt_id", objektId)
      .maybeSingle()) ?? {};
  return (data as { id: string } | null)?.id ?? null;
}

export type CreateResult = { id: string | null; error: string | null };

/** Legt das Mandat an und setzt das Objekt auf "verkauft". */
export async function createSubverwaltung(input: SubverwaltungInput): Promise<CreateResult> {
  const { data, error } =
    (await getSupabase()?.from("subverwaltungen").insert(toRow(input)).select("id").single()) ?? {};
  if (error || !data) {
    if (error?.code === "23505") return { id: null, error: "Diese Wohnung ist bereits in der Subverwaltung." };
    if (isMissing(error?.code)) return { id: null, error: "Tabelle fehlt: bitte Migration 017_subverwaltung.sql ausführen." };
    return { id: null, error: "Speichern fehlgeschlagen." };
  }
  await setObjektStatus(input.objektArt, input.objektId, "verkauft");
  return { id: (data as { id: string }).id, error: null };
}

export async function updateSubverwaltung(id: string, patch: Partial<SubverwaltungInput>): Promise<string | null> {
  const { error } = (await getSupabase()?.from("subverwaltungen").update(toRow(patch)).eq("id", id)) ?? {};
  return error ? "Speichern fehlgeschlagen." : null;
}

export async function deleteSubverwaltung(id: string): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return "Supabase ist nicht konfiguriert.";
  // Anhänge im Storage mitlöschen (Datenbankzeilen folgen per ON DELETE CASCADE)
  const { data: eintraege } = await supabase.from("subverwaltung_eintraege").select("anhaenge").eq("subverwaltung_id", id);
  const pfade = ((eintraege as { anhaenge: string[] | null }[] | null) ?? []).flatMap((e) => e.anhaenge ?? []);
  if (pfade.length > 0) await supabase.storage.from(BUCKET).remove(pfade.map(imBucket));
  const { error } = await supabase.from("subverwaltungen").delete().eq("id", id);
  return error ? "Löschen fehlgeschlagen." : null;
}

export async function loadEintraege(subverwaltungId: string): Promise<Eintrag[]> {
  const { data } =
    (await getSupabase()
      ?.from("subverwaltung_eintraege")
      .select("*")
      .eq("subverwaltung_id", subverwaltungId)
      .order("datum", { ascending: false })) ?? {};
  return ((data as EintragRow[] | null) ?? []).map(eintragFromRow);
}

export async function createEintrag(subverwaltungId: string, input: EintragInput, id?: string): Promise<string | null> {
  const { error } =
    (await getSupabase()
      ?.from("subverwaltung_eintraege")
      .insert({ ...(id && { id }), subverwaltung_id: subverwaltungId, ...eintragToRow(input) })) ?? {};
  return error ? "Speichern fehlgeschlagen." : null;
}

export async function updateEintrag(id: string, patch: Partial<EintragInput>): Promise<string | null> {
  const { error } = (await getSupabase()?.from("subverwaltung_eintraege").update(eintragToRow(patch)).eq("id", id)) ?? {};
  return error ? "Speichern fehlgeschlagen." : null;
}

export async function deleteEintrag(eintrag: Eintrag): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return "Supabase ist nicht konfiguriert.";
  if (eintrag.anhaenge.length > 0) await supabase.storage.from(BUCKET).remove(eintrag.anhaenge.map(imBucket));
  const { error } = await supabase.from("subverwaltung_eintraege").delete().eq("id", eintrag.id);
  return error ? "Löschen fehlgeschlagen." : null;
}

const sicherDateiname = (name: string) =>
  name.normalize("NFKD").replace(/[^\w.\-]+/g, "_").replace(/_+/g, "_").slice(-80) || "datei";

/** Lädt eine Datei hoch und gibt den DB-Pfad ("objekte/subverwaltung/…") zurück. */
export async function uploadAnhang(subverwaltungId: string, eintragId: string, file: File): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const pfad = `subverwaltung/${subverwaltungId}/${eintragId}/${Date.now()}-${sicherDateiname(file.name)}`;
  const { error } = await supabase.storage.from(BUCKET).upload(pfad, file, { contentType: file.type || undefined });
  return error ? null : `${BUCKET}/${pfad}`;
}

export async function removeAnhaenge(pfade: string[]): Promise<void> {
  if (pfade.length > 0) await getSupabase()?.storage.from(BUCKET).remove(pfade.map(imBucket));
}

/** Signierte Links für die Anhänge aller Einträge. */
export async function anhangAnsichten(eintraege: Eintrag[]): Promise<Map<string, AnhangAnsicht[]>> {
  const supabase = getSupabase();
  const result = new Map<string, AnhangAnsicht[]>();
  if (!supabase) return result;
  const urls = await signieren(supabase, eintraege.flatMap((e) => e.anhaenge));
  for (const e of eintraege) {
    result.set(
      e.id,
      e.anhaenge.flatMap((pfad) => {
        const url = urls.get(pfad);
        if (!url) return [];
        const name = (pfad.split("/").pop() ?? pfad).replace(/^\d+-/, "");
        return [{ pfad, url, name, bild: /\.(jpe?g|png|webp|gif|heic)$/i.test(pfad) }];
      }),
    );
  }
  return result;
}
