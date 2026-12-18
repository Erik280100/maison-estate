import type { Objekt, ObjektArt } from "@/features/objekte/types";

export const EINTRAG_ARTEN = ["anruf", "email", "termin", "schaden", "sonstiges"] as const;
export type EintragArt = (typeof EINTRAG_ARTEN)[number];

export const EINTRAG_LABEL: Record<EintragArt, string> = {
  anruf: "Anruf",
  email: "E-Mail",
  termin: "Termin / Besprechung",
  schaden: "Schaden",
  sonstiges: "Sonstiges",
};

export type SvStatus = "aktiv" | "beendet";

/** Alle bearbeitbaren Felder eines Subverwaltungs-Mandats. */
export type SubverwaltungInput = {
  objektArt: ObjektArt;
  objektId: string;
  kundeName: string;
  kundeTelefon: string | null;
  kundeEmail: string | null;
  /** € pro Monat */
  preisMonat: number;
  /** ISO-Datum (JJJJ-MM-TT) */
  beginn: string;
  status: SvStatus;
  hausverwaltung: string | null;
  hausverwaltungKontakt: string | null;
  baujahr: number | null;
  top: string | null;
  betriebskosten: number | null;
  ruecklage: number | null;
  mieter: string | null;
  notiz: string | null;
};

export type Subverwaltung = SubverwaltungInput & {
  id: string;
  createdAt: string;
};

/** Eintrag der Liste: Mandat + Kurzdaten der Wohnung + Anzahl offener Schäden. */
export type SubverwaltungZeile = Subverwaltung & {
  objekt: Pick<Objekt, "titel" | "strasse" | "plz" | "ort" | "wohnflaeche" | "fotos"> | null;
  offeneSchaeden: number;
};

export type EintragInput = {
  /** ISO-Zeitpunkt */
  datum: string;
  art: EintragArt;
  titel: string;
  text: string | null;
  erledigt: boolean;
  /** Storage-Pfade ("objekte/subverwaltung/…") */
  anhaenge: string[];
};

export type Eintrag = EintragInput & {
  id: string;
  subverwaltungId: string;
};

/** Anhang eines Eintrags mit signierter URL für die Anzeige. */
export type AnhangAnsicht = { pfad: string; url: string; name: string; bild: boolean };
