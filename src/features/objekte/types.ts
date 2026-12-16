export type Objekttyp = "erdgeschoss" | "dachgeschoss" | "garconniere" | "sonstige";
export type Freiflaeche = "terrasse" | "garten" | "balkon";
export type Parkplatz = "freistellplatz" | "carport" | "garage";
export type ObjektStatus = "verfuegbar" | "reserviert" | "verkauft";
export type Zustand =
  | "erstbezug"
  | "neuwertig"
  | "saniert"
  | "modernisiert"
  | "vollstaendig_renoviert"
  | "renovierungsbeduerftig";
/** "parkplatz" wird nicht gespeichert, sondern aus dem Feld "parken" abgeleitet. */
export type Ausstattung =
  | "lift"
  | "parkplatz"
  | "klimaanlage"
  | "badewanne"
  | "regendusche"
  | "rollstuhlgerecht"
  | "keller"
  | "moebliert";
/** In der Datenbank gespeicherte Ausstattungsmerkmale (ohne abgeleitetes "parkplatz"). */
export type AusstattungGespeichert = Exclude<Ausstattung, "parkplatz">;

type Option<T extends string> = { value: T; label: string };

// Auswahlmöglichkeiten der Filter (Reihenfolge = Anzeige)
export const OBJEKTTYPEN: Option<Exclude<Objekttyp, "sonstige">>[] = [
  { value: "erdgeschoss", label: "Erdgeschoß" },
  { value: "dachgeschoss", label: "Dachgeschoß" },
  { value: "garconniere", label: "Garçonniere" },
];
export const FREIFLAECHEN: Option<Freiflaeche>[] = [
  { value: "terrasse", label: "Terrasse" },
  { value: "garten", label: "Garten" },
  { value: "balkon", label: "Balkon" },
];
export const PARKEN: Option<Parkplatz>[] = [
  { value: "freistellplatz", label: "Freistellplatz" },
  { value: "carport", label: "Carport" },
  { value: "garage", label: "Garage" },
];
export const ZUSTAND: Option<Zustand>[] = [
  { value: "erstbezug", label: "Erstbezug" },
  { value: "neuwertig", label: "Neuwertig" },
  { value: "saniert", label: "Saniert" },
  { value: "modernisiert", label: "Modernisiert" },
  { value: "vollstaendig_renoviert", label: "Vollständig renoviert" },
  { value: "renovierungsbeduerftig", label: "Renovierungsbedürftig" },
];
export const AUSSTATTUNG: Option<Ausstattung>[] = [
  { value: "lift", label: "Lift / Aufzug" },
  { value: "parkplatz", label: "Parkplatz" },
  { value: "klimaanlage", label: "Klimaanlage" },
  { value: "badewanne", label: "Badewanne" },
  { value: "regendusche", label: "Regendusche" },
  { value: "rollstuhlgerecht", label: "Rollstuhlgerecht" },
  { value: "keller", label: "Keller" },
  { value: "moebliert", label: "Möbliert" },
];
export const ZIMMER_OPTIONEN: Option<`${number}`>[] = [
  { value: "1", label: "1 Zimmer" },
  { value: "2", label: "2 Zimmer" },
  { value: "3", label: "3 Zimmer" },
  { value: "4", label: "4 Zimmer" },
  { value: "5", label: "5+ Zimmer" },
];

export const LABELS: Record<string, string> = {
  erdgeschoss: "Erdgeschoß",
  dachgeschoss: "Dachgeschoß",
  garconniere: "Garçonniere",
  sonstige: "Wohnung",
  terrasse: "Terrasse",
  garten: "Garten",
  balkon: "Balkon",
  freistellplatz: "Freistellplatz",
  carport: "Carport",
  garage: "Garage",
  erstbezug: "Erstbezug",
  neuwertig: "Neuwertig",
  saniert: "Saniert",
  modernisiert: "Modernisiert",
  vollstaendig_renoviert: "Vollständig renoviert",
  renovierungsbeduerftig: "Renovierungsbedürftig",
  lift: "Lift / Aufzug",
  parkplatz: "Parkplatz",
  klimaanlage: "Klimaanlage",
  badewanne: "Badewanne",
  regendusche: "Regendusche",
  rollstuhlgerecht: "Rollstuhlgerecht",
  keller: "Keller",
  moebliert: "Möbliert",
  verfuegbar: "Verfügbar",
  reserviert: "Reserviert",
  verkauft: "Verkauft",
};

/** eigen = Tabelle "objekte", vermittlung = Tabelle "vermittlungsobjekte" */
export type ObjektArt = "eigen" | "vermittlung";

export const ART: Record<
  ObjektArt,
  { tabelle: string; titel: string; kurz: string; href: string; migration: string }
> = {
  eigen: {
    tabelle: "objekte",
    titel: "Eigene Objekte",
    kurz: "eigenen Objekte",
    href: "/intern/objekte/eigene/",
    migration: "001_objekte.sql",
  },
  vermittlung: {
    tabelle: "vermittlungsobjekte",
    titel: "Vermittlungsobjekte",
    kurz: "Vermittlungsobjekte",
    href: "/intern/objekte/vermittlung/",
    migration: "012_vermittlungsobjekte.sql",
  },
};

export type Objekt = {
  id: string;
  titel: string;
  status: ObjektStatus;
  objekttyp: Objekttyp;
  strasse: string | null;
  plz: string;
  ort: string;
  bezirk: string | null;
  preis: number;
  wohnflaeche: number;
  zimmer: number;
  freiflaechen: Freiflaeche[];
  parken: Parkplatz[];
  ausstattung: AusstattungGespeichert[];
  zustand: Zustand | null;
  /** Durchschnittlich erzielbare Monatsmiete in € (null = unbekannt) */
  miete: number | null;
  beschreibung: string | null;
  /** Pfade relativ zu /public, das letzte Bild ist meist der Grundriss */
  fotos?: string[];
  /** Exposé-PDF, Pfad relativ zu /public */
  expose?: string | null;
  createdAt: string;
};

/** URL eines Fotos (berücksichtigt den Base-Path von GitHub Pages) */
export const fotoUrl = (pfad: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${pfad}`;
