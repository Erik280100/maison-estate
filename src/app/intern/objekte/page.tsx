import type { Metadata } from "next";
import Typography from "@mui/material/Typography";
import ApartmentRounded from "@mui/icons-material/ApartmentRounded";
import HandshakeRounded from "@mui/icons-material/HandshakeRounded";
import { Kacheln } from "../Kacheln";

export const metadata: Metadata = { title: "Objekte" };

const tiles = [
  {
    href: "/intern/objekte/eigene/",
    kicker: "Bestand",
    title: "Eigene Objekte",
    text: "Eigene Immobilien suchen und filtern nach Ort, PLZ, Preis, Fläche, Zimmer, Typ und Ausstattung.",
    icon: <ApartmentRounded />,
  },
  {
    href: "/intern/objekte/vermittlung/",
    kicker: "Vermittlung",
    title: "Vermittlungsobjekte",
    text: "Objekte, die ihr für Dritte vermittelt, mit denselben Such- und Filtermöglichkeiten.",
    icon: <HandshakeRounded />,
  },
];

export default function ObjektePage() {
  return (
    <>
      <Typography variant="h3" component="h1">
        Objekte
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 5 }}>
        Eigene Objekte und Vermittlungsobjekte getrennt.
      </Typography>
      <Kacheln tiles={tiles} />
    </>
  );
}
