import type { Metadata } from "next";
import { SubverwaltungListe } from "@/features/subverwaltung/SubverwaltungListe";

export const metadata: Metadata = { title: "Subverwaltung" };

export default function SubverwaltungPage() {
  return <SubverwaltungListe />;
}
