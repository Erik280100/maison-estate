import Typography from "@mui/material/Typography";
import AccountBalanceRounded from "@mui/icons-material/AccountBalanceRounded";
import ApartmentRounded from "@mui/icons-material/ApartmentRounded";
import HandshakeRounded from "@mui/icons-material/HandshakeRounded";
import KeyRounded from "@mui/icons-material/KeyRounded";
import ChecklistRounded from "@mui/icons-material/ChecklistRounded";
import CalculateRounded from "@mui/icons-material/CalculateRounded";
import { bereiche, rechner } from "@/features/rechner/registry";
import { Kacheln } from "./Kacheln";

const tiles = [
  {
    href: "/intern/objekte/eigene/",
    kicker: "Verwaltung",
    title: "Eigene Objekte",
    text: "Eigene Immobilien suchen und filtern nach Ort, PLZ, Preis, Fläche, Zimmer, Typ und Ausstattung.",
    icon: <ApartmentRounded />,
  },
  {
    href: "/intern/objekte/vermittlung/",
    kicker: "Verwaltung",
    title: "Vermittlungsobjekte",
    text: "Objekte, die ihr für Dritte vermittelt, getrennt von den eigenen Objekten.",
    icon: <HandshakeRounded />,
  },
  {
    href: "/intern/subverwaltung/",
    kicker: "Verwaltung",
    title: "Subverwaltung",
    text: "Weitergegebene Wohnungen für Käufer verwalten: Mandate mit Monatspreis, Key Facts, Kommunikation und Schäden.",
    icon: <KeyRounded />,
  },
  {
    href: "/intern/todos/",
    kicker: "Team",
    title: "To-dos",
    text: "Offene Aufgaben im Board: in Spalten verschieben, Personen zuweisen, Beginn und Abschluss terminieren.",
    icon: <ChecklistRounded />,
  },
  {
    href: "/intern/buchhaltung/",
    kicker: "Finanzen",
    title: "Buchhaltung",
    text: "Rechnungen ablegen und buchen, Einnahmen, Ausgaben und Investitionen je Objekt, Anlagen, Auslagen der Gesellschafter, Bank, Kredite und Umsatzsteuer.",
    icon: <AccountBalanceRounded />,
  },
  ...rechner.map((r) => ({
    href: `/intern/rechner/${r.slug}/`,
    kicker: bereiche[r.bereich].kicker,
    title: r.title,
    text: r.description,
    icon: <CalculateRounded />,
  })),
];

export default function InternHome() {
  return (
    <>
      <Typography variant="h3" component="h1">
        Interner Bereich
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 5 }}>
        Werkzeuge für das Team. Neue Bereiche lassen sich hier ergänzen.
      </Typography>
      <Kacheln tiles={tiles} />
    </>
  );
}
