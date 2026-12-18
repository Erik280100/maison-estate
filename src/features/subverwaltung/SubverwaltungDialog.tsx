"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Divider from "@mui/material/Divider";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import type { ObjektArt } from "@/features/objekte/types";
import type { Subverwaltung, SubverwaltungInput, SvStatus } from "./types";

/** "1.234,50" / "1234.5" -> Zahl; leer oder ungültig -> null */
export const parseZahl = (s: string): number | null => {
  const t = s.trim();
  if (!t) return null;
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(n) ? n : null;
};

const zuText = (n: number | null | undefined) => (n == null ? "" : String(n).replace(".", ","));
const heute = () => new Date().toLocaleDateString("sv-SE"); // JJJJ-MM-TT, lokale Zeit

type Props = {
  /** null = Übernahme einer Wohnung (nur Kunde + Preis), sonst Bearbeiten (inkl. Key Facts) */
  sv: Subverwaltung | null;
  objekt: { art: ObjektArt; id: string };
  onClose: () => void;
  onSave: (input: SubverwaltungInput) => Promise<void>;
  onDelete?: () => Promise<void>;
  error?: string | null;
};

export function SubverwaltungDialog({ sv, objekt, onClose, onSave, onDelete, error }: Props) {
  const [name, setName] = useState(sv?.kundeName ?? "");
  const [telefon, setTelefon] = useState(sv?.kundeTelefon ?? "");
  const [email, setEmail] = useState(sv?.kundeEmail ?? "");
  const [preis, setPreis] = useState(zuText(sv?.preisMonat));
  const [beginn, setBeginn] = useState(sv?.beginn ?? heute());
  const [status, setStatus] = useState<SvStatus>(sv?.status ?? "aktiv");
  const [hv, setHv] = useState(sv?.hausverwaltung ?? "");
  const [hvKontakt, setHvKontakt] = useState(sv?.hausverwaltungKontakt ?? "");
  const [baujahr, setBaujahr] = useState(zuText(sv?.baujahr));
  const [top, setTop] = useState(sv?.top ?? "");
  const [bk, setBk] = useState(zuText(sv?.betriebskosten));
  const [ruecklage, setRuecklage] = useState(zuText(sv?.ruecklage));
  const [mieter, setMieter] = useState(sv?.mieter ?? "");
  const [notiz, setNotiz] = useState(sv?.notiz ?? "");
  const [busy, setBusy] = useState(false);

  const preisZahl = parseZahl(preis);
  const bj = parseZahl(baujahr);
  const bjFehler = baujahr.trim() !== "" && (bj == null || !Number.isInteger(bj) || bj < 1000 || bj > 2200);
  const valid = name.trim().length > 0 && preisZahl != null && preisZahl >= 0 && !bjFehler && beginn !== "";

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    await fn();
    setBusy(false);
  };

  const leer = (s: string) => s.trim() || null;
  const euro = {
    input: { endAdornment: <InputAdornment position="end">€</InputAdornment> },
  };

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{sv ? "Subverwaltung bearbeiten" : "In Subverwaltung übernehmen"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          {!sv && (
            <Typography variant="body2" color="text.secondary">
              Die Wohnung wird mit dem Käufer in die Subverwaltung übernommen und im Objektbestand als
              „Verkauft“ markiert.
            </Typography>
          )}
          <Typography variant="overline" color="secondary.dark">
            Käufer
          </Typography>
          <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} autoFocus required />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField fullWidth label="Telefon" type="tel" value={telefon} onChange={(e) => setTelefon(e.target.value)} />
            <TextField fullWidth label="E-Mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              fullWidth
              required
              label="Preis pro Monat"
              value={preis}
              onChange={(e) => setPreis(e.target.value)}
              error={preis.trim() !== "" && (preisZahl == null || preisZahl < 0)}
              slotProps={{ ...euro, htmlInput: { inputMode: "decimal" } }}
            />
            <TextField
              fullWidth
              type="date"
              label="Beginn"
              value={beginn}
              onChange={(e) => setBeginn(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Stack>

          {sv && (
            <>
              <Divider />
              <Typography variant="overline" color="secondary.dark">
                Key Facts der Subverwaltung
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField fullWidth label="Hausverwaltung" value={hv} onChange={(e) => setHv(e.target.value)} />
                <TextField
                  fullWidth
                  label="Kontakt Hausverwaltung"
                  value={hvKontakt}
                  onChange={(e) => setHvKontakt(e.target.value)}
                  helperText="Telefon / E-Mail / Ansprechperson"
                />
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  label="Baujahr"
                  value={baujahr}
                  onChange={(e) => setBaujahr(e.target.value)}
                  error={bjFehler}
                  helperText={bjFehler ? "Ungültiges Baujahr" : undefined}
                  slotProps={{ htmlInput: { inputMode: "numeric" } }}
                />
                <TextField fullWidth label="Top / Stiege / Stock" value={top} onChange={(e) => setTop(e.target.value)} />
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  label="Betriebskosten / Monat"
                  value={bk}
                  onChange={(e) => setBk(e.target.value)}
                  slotProps={{ ...euro, htmlInput: { inputMode: "decimal" } }}
                />
                <TextField
                  fullWidth
                  label="Rücklage"
                  value={ruecklage}
                  onChange={(e) => setRuecklage(e.target.value)}
                  slotProps={{ ...euro, htmlInput: { inputMode: "decimal" } }}
                />
              </Stack>
              <TextField
                label="Mieter (falls vermietet)"
                value={mieter}
                onChange={(e) => setMieter(e.target.value)}
              />
              <TextField select label="Status" value={status} onChange={(e) => setStatus(e.target.value as SvStatus)}>
                <MenuItem value="aktiv">Aktiv</MenuItem>
                <MenuItem value="beendet">Beendet</MenuItem>
              </TextField>
              <TextField label="Notiz" value={notiz} onChange={(e) => setNotiz(e.target.value)} multiline minRows={2} />
            </>
          )}
          {error && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        {onDelete && (
          <Button color="error" disabled={busy} onClick={() => run(onDelete)} sx={{ mr: "auto" }}>
            Löschen
          </Button>
        )}
        <Button onClick={onClose} disabled={busy}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          disabled={!valid || busy}
          onClick={() =>
            run(() =>
              onSave({
                objektArt: objekt.art,
                objektId: objekt.id,
                kundeName: name.trim(),
                kundeTelefon: leer(telefon),
                kundeEmail: leer(email),
                preisMonat: preisZahl ?? 0,
                beginn,
                status,
                hausverwaltung: leer(hv),
                hausverwaltungKontakt: leer(hvKontakt),
                baujahr: bj,
                top: leer(top),
                betriebskosten: parseZahl(bk),
                ruecklage: parseZahl(ruecklage),
                mieter: leer(mieter),
                notiz: leer(notiz),
              }),
            )
          }
        >
          {sv ? "Speichern" : "Übernehmen"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
