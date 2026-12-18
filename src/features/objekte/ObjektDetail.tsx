"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import { AppLink } from "@/components/ui/AppLink";
import { formatArea, formatPrice } from "@/lib/format";
import { SubverwaltungButton } from "@/features/subverwaltung/SubverwaltungButton";
import { loadObjekt } from "./api";
import { finanzierung, REFERENZ_HINWEIS } from "./finanzierung";
import { ART, LABELS, type Objekt, type ObjektArt } from "./types";

export function Galerie({ fotos, titel }: { fotos: string[]; titel: string }) {
  const [aktiv, setAktiv] = useState(0);
  if (fotos.length === 0)
    return (
      <Box
        sx={{
          aspectRatio: "16 / 10",
          display: "grid",
          placeItems: "center",
          borderRadius: 3,
          color: "secondary.main",
          background: "linear-gradient(135deg, #172a52, #0f1f3d)",
        }}
      >
        Fotos folgen
      </Box>
    );
  return (
    <>
      <Box
        component="img"
        src={fotos[aktiv]}
        alt={`${titel} – Bild ${aktiv + 1} von ${fotos.length}`}
        sx={{ width: "100%", aspectRatio: "16 / 10", objectFit: "contain", borderRadius: 3, bgcolor: "#0f1f3d", display: "block" }}
      />
      {fotos.length > 1 && (
        <Stack direction="row" useFlexGap spacing={1} sx={{ mt: 1.5, flexWrap: "wrap" }}>
          {fotos.map((f, i) => (
            <Box
              key={f}
              component="img"
              src={f}
              alt={`Vorschau ${i + 1}`}
              loading="lazy"
              role="button"
              tabIndex={0}
              onClick={() => setAktiv(i)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setAktiv(i)}
              sx={{
                width: 88,
                height: 60,
                objectFit: "cover",
                borderRadius: 1,
                cursor: "pointer",
                opacity: i === aktiv ? 1 : 0.6,
                outline: i === aktiv ? "2px solid" : "none",
                outlineColor: "secondary.main",
                "&:hover": { opacity: 1 },
              }}
            />
          ))}
        </Stack>
      )}
    </>
  );
}

export function ObjektDetail() {
  const params = useSearchParams();
  const id = params.get("id");
  const art: ObjektArt = params.get("art") === "vermittlung" ? "vermittlung" : "eigen";
  const [loaded, setLoaded] = useState<{ id: string; objekt: Objekt | null } | null>(null);

  const back = (
    <AppLink
      href={ART[art].href}
      variant="body2"
      sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: "secondary.dark" }}
    >
      <ArrowBackRounded fontSize="small" /> Zurück zu {ART[art].titel}
    </AppLink>
  );

  useEffect(() => {
    if (!id) return;
    let alive = true;
    loadObjekt(id, art).then((o) => alive && setLoaded({ id, objekt: o }));
    return () => {
      alive = false;
    };
  }, [id, art]);

  // undefined = lädt noch, null = nicht gefunden
  const objekt: Objekt | null | undefined = !id ? null : loaded?.id === id ? loaded.objekt : undefined;

  if (objekt === undefined)
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: "40vh" }}>
        <CircularProgress color="secondary" />
      </Box>
    );
  if (objekt === null)
    return (
      <>
        {back}
        <Typography sx={{ mt: 3 }}>Objekt nicht gefunden.</Typography>
      </>
    );

  const o = objekt;
  const fin = finanzierung(o);
  const facts: [string, string][] = [
    ["Objekttyp", LABELS[o.objekttyp]],
    ["Zustand", o.zustand ? LABELS[o.zustand] : "–"],
    ["Kaufpreis", formatPrice(o.preis)],
    ["Preis pro m²", formatPrice(Math.round(o.preis / o.wohnflaeche))],
    ["Ø Miete", fin.miete == null ? "–" : `${formatPrice(fin.miete)} / Monat`],
    ["Kreditrate*", `${formatPrice(Math.round(fin.rate))} / Monat`],
    [
      "Monatliche Zuzahlung*",
      fin.zuzahlung == null
        ? "–"
        : fin.zuzahlung <= 0
          ? `Überschuss ${formatPrice(Math.abs(Math.round(fin.zuzahlung)))}`
          : formatPrice(Math.round(fin.zuzahlung)),
    ],
    ["Wohnfläche", formatArea(o.wohnflaeche)],
    ["Zimmer", String(o.zimmer)],
    ["Lage", `${o.plz} ${o.ort}${o.bezirk ? `, ${o.bezirk}` : ""}`],
    ["Adresse", o.strasse ?? "–"],
    ["Freifläche", o.freiflaechen.map((x) => LABELS[x]).join(", ") || "–"],
    ["Parken", o.parken.map((x) => LABELS[x]).join(", ") || "–"],
    ["Ausstattung", o.ausstattung.map((x) => LABELS[x]).join(", ") || "–"],
  ];

  return (
    <>
      {back}
      <Stack direction="row" sx={{ mt: 2, alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Typography variant="h3" component="h1">
          {o.titel}
        </Typography>
        <Chip
          label={LABELS[o.status]}
          color={o.status === "verfuegbar" ? "success" : o.status === "reserviert" ? "warning" : "default"}
        />
      </Stack>
      <Grid container spacing={4} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Galerie key={o.id} fotos={o.fotos ?? []} titel={o.titel} />
          {o.beschreibung && (
            <Typography sx={{ mt: 4, lineHeight: 1.8 }}>{o.beschreibung}</Typography>
          )}
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          {o.expose && (
            <Button
              component="a"
              href={o.expose}
              variant="contained"
              color="secondary"
              fullWidth
              startIcon={<DownloadRounded />}
              sx={{ mb: 2 }}
            >
              Exposé herunterladen (PDF)
            </Button>
          )}
          {!o.id.startsWith("demo-") && (
            <SubverwaltungButton
              art={art}
              objekt={o}
              onChanged={(status) => setLoaded({ id: o.id, objekt: { ...o, status } })}
            />
          )}
          <Card>
            <Table size="medium">
              <TableBody>
                {facts.map(([k, v]) => (
                  <TableRow key={k} sx={{ "&:last-child td": { border: 0 } }}>
                    <TableCell sx={{ color: "text.secondary", width: "45%" }}>{k}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {v}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
            * {REFERENZ_HINWEIS}
          </Typography>
        </Grid>
      </Grid>
    </>
  );
}
