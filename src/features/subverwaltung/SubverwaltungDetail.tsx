"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddRounded from "@mui/icons-material/AddRounded";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import BuildRounded from "@mui/icons-material/BuildRounded";
import CallRounded from "@mui/icons-material/CallRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import EditRounded from "@mui/icons-material/EditRounded";
import EventRounded from "@mui/icons-material/EventRounded";
import MailRounded from "@mui/icons-material/MailRounded";
import NotesRounded from "@mui/icons-material/NotesRounded";
import PictureAsPdfRounded from "@mui/icons-material/PictureAsPdfRounded";
import ReportProblemRounded from "@mui/icons-material/ReportProblemRounded";
import { AppLink } from "@/components/ui/AppLink";
import { formatArea, formatPrice } from "@/lib/format";
import { Galerie } from "@/features/objekte/ObjektDetail";
import { ART, LABELS, type Objekt } from "@/features/objekte/types";
import {
  anhangAnsichten,
  createEintrag,
  deleteEintrag,
  deleteSubverwaltung,
  loadEintraege,
  loadSubverwaltung,
  removeAnhaenge,
  updateEintrag,
  updateSubverwaltung,
  uploadAnhang,
  type DetailLoad,
} from "./api";
import { EintragDialog } from "./EintragDialog";
import { fmtDatum } from "./SubverwaltungListe";
import { SubverwaltungDialog } from "./SubverwaltungDialog";
import { EINTRAG_ARTEN, EINTRAG_LABEL, type AnhangAnsicht, type Eintrag, type EintragArt, type SubverwaltungInput } from "./types";

const ART_ICON: Record<EintragArt, React.ReactNode> = {
  anruf: <CallRounded fontSize="small" />,
  email: <MailRounded fontSize="small" />,
  termin: <EventRounded fontSize="small" />,
  schaden: <BuildRounded fontSize="small" />,
  sonstiges: <NotesRounded fontSize="small" />,
};

const fmtZeit = (iso: string) =>
  new Date(iso).toLocaleString("de-AT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

const euro = (n: number | null, suffix = "") => (n == null ? "–" : `${formatPrice(n)}${suffix}`);

function KeyFacts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <Card>
      <Table size="medium">
        <TableBody>
          {rows.map(([k, v]) => (
            <TableRow key={k} sx={{ "&:last-child td": { border: 0 } }}>
              <TableCell sx={{ color: "text.secondary", width: "42%" }}>{k}</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600, wordBreak: "break-word" }}>
                {v}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

const Spinner = () => (
  <Box sx={{ display: "grid", placeItems: "center", minHeight: "40vh" }}>
    <CircularProgress color="secondary" />
  </Box>
);

export function SubverwaltungDetail() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const [data, setData] = useState<{ id: string; res: DetailLoad } | null>(null);
  const [eintraege, setEintraege] = useState<Eintrag[]>([]);
  const [anhaenge, setAnhaenge] = useState<Map<string, AnhangAnsicht[]>>(new Map());
  const [filter, setFilter] = useState<"alle" | EintragArt>("alle");
  const [svDialog, setSvDialog] = useState(false);
  const [eintragDialog, setEintragDialog] = useState<Eintrag | "neu" | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);

  const ladeEintraege = useCallback(async (svId: string) => {
    const list = await loadEintraege(svId);
    setAnhaenge(await anhangAnsichten(list));
    setEintraege(list);
  }, []);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    loadSubverwaltung(id).then((res) => alive && setData({ id, res }));
    loadEintraege(id).then(async (list) => {
      const a = await anhangAnsichten(list);
      if (alive) {
        setAnhaenge(a);
        setEintraege(list);
      }
    });
    return () => {
      alive = false;
    };
  }, [id]);

  const sichtbar = useMemo(
    () => eintraege.filter((e) => filter === "alle" || e.art === filter),
    [eintraege, filter],
  );

  const back = (
    <AppLink
      href="/intern/subverwaltung/"
      variant="body2"
      sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: "secondary.dark" }}
    >
      <ArrowBackRounded fontSize="small" /> Zurück zur Subverwaltung
    </AppLink>
  );

  const res = !id ? null : data?.id === id ? data.res : undefined;
  if (res === undefined) return <Spinner />;
  if (res === null)
    return (
      <>
        {back}
        <Typography sx={{ mt: 3 }}>Eintrag nicht gefunden.</Typography>
      </>
    );

  const { sv } = res;
  const o: Objekt | null = res.objekt;
  const nameVon = (list: AnhangAnsicht[]) => Object.fromEntries(list.map((a) => [a.pfad, a.name]));

  const svSpeichern = async (input: SubverwaltungInput) => {
    const err = await updateSubverwaltung(sv.id, input);
    if (err) return setFehler(err);
    setFehler(null);
    setSvDialog(false);
    setData({ id: sv.id, res: { ...res, sv: { ...sv, ...input } } });
  };

  const svLoeschen = async () => {
    const err = await deleteSubverwaltung(sv.id);
    if (err) return setFehler(err);
    router.push("/intern/subverwaltung/");
  };

  const eintragSpeichern = async (
    input: Omit<Eintrag, "id" | "subverwaltungId" | "anhaenge">,
    neu: File[],
    entfernt: string[],
  ) => {
    const bestehend = eintragDialog !== "neu" && eintragDialog ? eintragDialog : null;
    const eintragId = bestehend?.id ?? crypto.randomUUID();
    const hochgeladen = await Promise.all(neu.map((f) => uploadAnhang(sv.id, eintragId, f)));
    if (hochgeladen.some((p) => p == null)) {
      await removeAnhaenge(hochgeladen.filter((p): p is string => p != null));
      return setFehler("Ein Anhang konnte nicht hochgeladen werden.");
    }
    const pfade = [...(bestehend?.anhaenge ?? []).filter((p) => !entfernt.includes(p)), ...(hochgeladen as string[])];
    const err = bestehend
      ? await updateEintrag(bestehend.id, { ...input, anhaenge: pfade })
      : await createEintrag(sv.id, { ...input, anhaenge: pfade }, eintragId);
    if (err) {
      await removeAnhaenge(hochgeladen as string[]);
      return setFehler(err);
    }
    await removeAnhaenge(entfernt);
    setFehler(null);
    setEintragDialog(null);
    await ladeEintraege(sv.id);
  };

  const eintragLoeschen = async (e: Eintrag) => {
    const err = await deleteEintrag(e);
    if (err) return setFehler(err);
    setFehler(null);
    setEintragDialog(null);
    await ladeEintraege(sv.id);
  };

  const toggleErledigt = async (e: Eintrag) => {
    setEintraege((l) => l.map((x) => (x.id === e.id ? { ...x, erledigt: !x.erledigt } : x)));
    if (await updateEintrag(e.id, { erledigt: !e.erledigt })) await ladeEintraege(sv.id);
  };

  const adresse = o ? `${o.plz} ${o.ort}${o.bezirk ? `, ${o.bezirk}` : ""}` : "–";
  const offeneSchaeden = eintraege.filter((e) => e.art === "schaden" && !e.erledigt).length;

  const kundeRows: [string, React.ReactNode][] = [
    ["Name", sv.kundeName],
    ["Telefon", sv.kundeTelefon ? <AppLink key="t" href={`tel:${sv.kundeTelefon.replace(/\s+/g, "")}`}>{sv.kundeTelefon}</AppLink> : "–"],
    ["E-Mail", sv.kundeEmail ? <AppLink key="m" href={`mailto:${sv.kundeEmail}`}>{sv.kundeEmail}</AppLink> : "–"],
    ["Preis pro Monat", formatPrice(sv.preisMonat)],
    ["Seit", fmtDatum(sv.beginn)],
  ];

  const factRows: [string, React.ReactNode][] = [
    ["Hausverwaltung", sv.hausverwaltung ?? "–"],
    ["Kontakt Hausverwaltung", sv.hausverwaltungKontakt ?? "–"],
    ["Baujahr", sv.baujahr ?? "–"],
    ["Adresse", o?.strasse ?? "–"],
    ["Top / Stiege / Stock", sv.top ?? "–"],
    ["Lage", adresse],
    ["Wohnfläche", o ? formatArea(o.wohnflaeche) : "–"],
    ["Zimmer", o?.zimmer ?? "–"],
    ["Objekttyp", o ? LABELS[o.objekttyp] : "–"],
    ["Zustand", o?.zustand ? LABELS[o.zustand] : "–"],
    ["Freifläche", o?.freiflaechen.map((x) => LABELS[x]).join(", ") || "–"],
    ["Parken", o?.parken.map((x) => LABELS[x]).join(", ") || "–"],
    ["Ausstattung", o?.ausstattung.map((x) => LABELS[x]).join(", ") || "–"],
    ["Betriebskosten", euro(sv.betriebskosten, " / Monat")],
    ["Rücklage", euro(sv.ruecklage)],
    ["Mieter", sv.mieter ?? "–"],
  ];

  return (
    <>
      {back}
      <Stack direction="row" sx={{ mt: 2, alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Typography variant="h3" component="h1">
          {o?.titel ?? "Wohnung"}
        </Typography>
        <Chip label={sv.status === "aktiv" ? "Aktiv" : "Beendet"} color={sv.status === "aktiv" ? "success" : "default"} />
        <Chip variant="outlined" label={sv.objektArt === "eigen" ? "Eigenes Objekt" : "Vermittlungsobjekt"} />
        {offeneSchaeden > 0 && (
          <Chip color="error" icon={<ReportProblemRounded />} label={offeneSchaeden === 1 ? "1 offener Schaden" : `${offeneSchaeden} offene Schäden`} />
        )}
        <Button startIcon={<EditRounded />} onClick={() => setSvDialog(true)} sx={{ ml: "auto" }}>
          Bearbeiten
        </Button>
      </Stack>
      {fehler && (
        <Typography color="error" sx={{ mt: 1 }}>
          {fehler}
        </Typography>
      )}

      <Grid container spacing={4} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Galerie key={sv.id} fotos={o?.fotos ?? []} titel={o?.titel ?? "Wohnung"} />
          {o?.beschreibung && <Typography sx={{ mt: 4, lineHeight: 1.8 }}>{o.beschreibung}</Typography>}
          {sv.notiz && (
            <Typography sx={{ mt: 3, whiteSpace: "pre-wrap" }} color="text.secondary">
              <strong>Notiz:</strong> {sv.notiz}
            </Typography>
          )}

          <Stack direction="row" sx={{ mt: 6, mb: 2, alignItems: "center", gap: 2, flexWrap: "wrap" }}>
            <Typography variant="h5" component="h2" sx={{ mr: "auto" }}>
              Kommunikation
            </Typography>
            <TextField select size="small" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} sx={{ minWidth: 170 }}>
              <MenuItem value="alle">Alle Einträge</MenuItem>
              {EINTRAG_ARTEN.map((a) => (
                <MenuItem key={a} value={a}>
                  {EINTRAG_LABEL[a]}
                </MenuItem>
              ))}
            </TextField>
            <Button variant="contained" startIcon={<AddRounded />} onClick={() => setEintragDialog("neu")}>
              Eintrag
            </Button>
          </Stack>

          {sichtbar.length === 0 && (
            <Typography color="text.secondary">
              {eintraege.length === 0
                ? "Noch keine Einträge. Halte hier Anrufe, Besprechungen und Schäden mit dem Kunden fest."
                : "Keine Einträge in dieser Kategorie."}
            </Typography>
          )}
          <Stack spacing={1.5}>
            {sichtbar.map((e) => {
              const files = anhaenge.get(e.id) ?? [];
              return (
                <Card key={e.id} sx={{ p: 2.5 }}>
                  <Stack direction="row" sx={{ alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <Chip
                      size="small"
                      icon={ART_ICON[e.art] as React.ReactElement}
                      label={EINTRAG_LABEL[e.art]}
                      color={e.art === "schaden" ? (e.erledigt ? "default" : "error") : "default"}
                      variant={e.art === "schaden" ? "filled" : "outlined"}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {fmtZeit(e.datum)}
                    </Typography>
                    <Box sx={{ ml: "auto", display: "flex", alignItems: "center" }}>
                      {e.art === "schaden" && (
                        <Chip
                          size="small"
                          label={e.erledigt ? "Behoben" : "Offen"}
                          onClick={() => toggleErledigt(e)}
                          icon={<Checkbox size="small" checked={e.erledigt} sx={{ p: 0 }} tabIndex={-1} />}
                          sx={{ mr: 1 }}
                        />
                      )}
                      <Button size="small" onClick={() => setEintragDialog(e)}>
                        Bearbeiten
                      </Button>
                    </Box>
                  </Stack>
                  <Typography sx={{ mt: 1, fontWeight: 600 }}>{e.titel}</Typography>
                  {e.text && <Typography sx={{ mt: 0.5, whiteSpace: "pre-wrap" }}>{e.text}</Typography>}
                  {files.length > 0 && (
                    <Stack direction="row" useFlexGap spacing={1} sx={{ mt: 1.5, flexWrap: "wrap" }}>
                      {files.map((f) =>
                        f.bild ? (
                          <Box key={f.pfad} component="a" href={f.url} target="_blank" rel="noopener noreferrer" title={f.name}>
                            <Box
                              component="img"
                              src={f.url}
                              alt={f.name}
                              loading="lazy"
                              sx={{ width: 96, height: 72, objectFit: "cover", borderRadius: 1, display: "block" }}
                            />
                          </Box>
                        ) : (
                          <Chip
                            key={f.pfad}
                            component="a"
                            clickable
                            href={f.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            icon={<PictureAsPdfRounded />}
                            label={f.name}
                          />
                        ),
                      )}
                    </Stack>
                  )}
                </Card>
              );
            })}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          {o?.expose && (
            <Button component="a" href={o.expose} variant="contained" color="secondary" fullWidth startIcon={<DownloadRounded />} sx={{ mb: 2 }}>
              Exposé herunterladen (PDF)
            </Button>
          )}
          <Typography variant="overline" color="secondary.dark">
            Kunde
          </Typography>
          <Box sx={{ mb: 3 }}>
            <KeyFacts rows={kundeRows} />
          </Box>
          <Typography variant="overline" color="secondary.dark">
            Key Facts
          </Typography>
          <KeyFacts rows={factRows} />
          {o && (
            <AppLink
              href={`/intern/objekte/detail/?id=${o.id}&art=${sv.objektArt}`}
              variant="body2"
              sx={{ display: "inline-block", mt: 2, color: "secondary.dark" }}
            >
              Zum Objekt in {ART[sv.objektArt].titel} →
            </AppLink>
          )}
        </Grid>
      </Grid>

      {svDialog && (
        <SubverwaltungDialog
          sv={sv}
          objekt={{ art: sv.objektArt, id: sv.objektId }}
          error={fehler}
          onClose={() => {
            setFehler(null);
            setSvDialog(false);
          }}
          onSave={svSpeichern}
          onDelete={svLoeschen}
        />
      )}
      {eintragDialog && (
        <EintragDialog
          key={eintragDialog === "neu" ? "neu" : eintragDialog.id}
          eintrag={eintragDialog === "neu" ? null : eintragDialog}
          error={fehler}
          anhangNamen={eintragDialog === "neu" ? {} : nameVon(anhaenge.get(eintragDialog.id) ?? [])}
          onClose={() => {
            setFehler(null);
            setEintragDialog(null);
          }}
          onSave={eintragSpeichern}
          onDelete={eintragDialog === "neu" ? undefined : () => eintragLoeschen(eintragDialog)}
        />
      )}
    </>
  );
}
