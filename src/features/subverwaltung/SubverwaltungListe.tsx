"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import ReportProblemRounded from "@mui/icons-material/ReportProblemRounded";
import { formatPrice } from "@/lib/format";
import { ART } from "@/features/objekte/types";
import { loadSubverwaltungen, type ListeLoad } from "./api";
import { svDetailHref } from "./SubverwaltungButton";

export const fmtDatum = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}.${m}.${y}`;
};

export function SubverwaltungListe() {
  const router = useRouter();
  const [res, setRes] = useState<ListeLoad | null>(null);

  useEffect(() => {
    let alive = true;
    loadSubverwaltungen().then((r) => alive && setRes(r));
    return () => {
      alive = false;
    };
  }, []);

  const aktive = res?.zeilen.filter((z) => z.status === "aktiv") ?? [];
  const summe = aktive.reduce((s, z) => s + z.preisMonat, 0);

  return (
    <>
      <Typography variant="h3" component="h1">
        Subverwaltung
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        Weitergegebene Wohnungen, die wir für die Käufer verwalten. Neue Wohnungen übernimmst du über den Button
        auf der Objekt-Detailseite.
      </Typography>

      {res?.error && <Alert severity="error">{res.error}</Alert>}
      {res?.setupNeeded && (
        <Alert severity="info">
          Die Tabellen fehlen noch. Bitte <code>supabase/017_subverwaltung.sql</code> im Supabase SQL Editor ausführen.
        </Alert>
      )}

      {!res && <Skeleton variant="rounded" height={220} />}

      {res && !res.error && !res.setupNeeded && (
        <>
          <Stack direction="row" useFlexGap spacing={1.5} sx={{ mb: 2, flexWrap: "wrap" }}>
            <Chip label={`${aktive.length} aktive Mandate`} />
            <Chip color="secondary" label={`${formatPrice(summe)} / Monat`} />
          </Stack>
          <Card>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Kunde</TableCell>
                  <TableCell>Wohnung</TableCell>
                  <TableCell>Art</TableCell>
                  <TableCell>Hausverwaltung</TableCell>
                  <TableCell align="right">€ / Monat</TableCell>
                  <TableCell>Seit</TableCell>
                  <TableCell align="center">Schäden</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {res.zeilen.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} sx={{ py: 5, textAlign: "center", color: "text.secondary" }}>
                      Noch keine Wohnung in der Subverwaltung.
                    </TableCell>
                  </TableRow>
                )}
                {res.zeilen.map((z) => (
                  <TableRow
                    key={z.id}
                    hover
                    tabIndex={0}
                    onClick={() => router.push(svDetailHref(z.id))}
                    onKeyDown={(e) => e.key === "Enter" && router.push(svDetailHref(z.id))}
                    sx={{ cursor: "pointer", opacity: z.status === "beendet" ? 0.55 : 1 }}
                  >
                    <TableCell>
                      <Typography sx={{ fontWeight: 600 }}>{z.kundeName}</Typography>
                      {(z.kundeTelefon || z.kundeEmail) && (
                        <Typography variant="caption" color="text.secondary">
                          {[z.kundeTelefon, z.kundeEmail].filter(Boolean).join(" · ")}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {z.objekt ? (
                        <>
                          <Typography>{z.objekt.strasse ?? z.objekt.titel}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {z.objekt.plz} {z.objekt.ort} · {z.objekt.wohnflaeche} m²
                          </Typography>
                        </>
                      ) : (
                        <Typography color="text.secondary">Objekt nicht mehr vorhanden</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip size="small" variant="outlined" label={z.objektArt === "eigen" ? "Eigen" : "Vermittlung"} title={ART[z.objektArt].titel} />
                    </TableCell>
                    <TableCell>{z.hausverwaltung ?? "–"}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {formatPrice(z.preisMonat)}
                    </TableCell>
                    <TableCell>{fmtDatum(z.beginn)}</TableCell>
                    <TableCell align="center">
                      {z.offeneSchaeden > 0 ? (
                        <Badge badgeContent={z.offeneSchaeden} color="error">
                          <ReportProblemRounded color="warning" />
                        </Badge>
                      ) : (
                        <Box component="span" sx={{ color: "text.disabled" }}>
                          –
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      )}
    </>
  );
}
