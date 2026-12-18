"use client";

import { useRef, useState } from "react";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AttachFileRounded from "@mui/icons-material/AttachFileRounded";
import { EINTRAG_ARTEN, EINTRAG_LABEL, type Eintrag, type EintragArt, type EintragInput } from "./types";

/** ISO-Zeitpunkt -> Wert für <input type="datetime-local"> (lokale Zeit) */
const zuLokal = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

type Props = {
  /** null = neuer Eintrag */
  eintrag: Eintrag | null;
  onClose: () => void;
  /** neu hochzuladende Dateien + zu entfernende (bereits gespeicherte) Pfade */
  onSave: (input: Omit<EintragInput, "anhaenge">, neu: File[], entfernt: string[]) => Promise<void>;
  onDelete?: () => Promise<void>;
  /** Anzeigenamen der bestehenden Anhänge (Pfad -> Name) */
  anhangNamen?: Record<string, string>;
  error?: string | null;
};

export function EintragDialog({ eintrag, onClose, onSave, onDelete, anhangNamen = {}, error }: Props) {
  const [art, setArt] = useState<EintragArt>(eintrag?.art ?? "anruf");
  const [datum, setDatum] = useState(zuLokal(eintrag?.datum ?? new Date().toISOString()));
  const [titel, setTitel] = useState(eintrag?.titel ?? "");
  const [text, setText] = useState(eintrag?.text ?? "");
  const [erledigt, setErledigt] = useState(eintrag?.erledigt ?? false);
  const [neu, setNeu] = useState<File[]>([]);
  const [entfernt, setEntfernt] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const valid = titel.trim().length > 0 && datum !== "";
  const bestehend = (eintrag?.anhaenge ?? []).filter((p) => !entfernt.includes(p));

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    await fn();
    setBusy(false);
  };

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{eintrag ? "Eintrag bearbeiten" : "Neuer Eintrag"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField select fullWidth label="Art" value={art} onChange={(e) => setArt(e.target.value as EintragArt)}>
              {EINTRAG_ARTEN.map((a) => (
                <MenuItem key={a} value={a}>
                  {EINTRAG_LABEL[a]}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              type="datetime-local"
              label="Zeitpunkt"
              value={datum}
              onChange={(e) => setDatum(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Stack>
          <TextField
            label="Betreff"
            value={titel}
            onChange={(e) => setTitel(e.target.value)}
            autoFocus
            required
            placeholder={art === "schaden" ? "z. B. Wasserschaden im Bad" : "z. B. Rückruf wegen Betriebskosten"}
          />
          <TextField
            label="Besprochen / Details"
            value={text}
            onChange={(e) => setText(e.target.value)}
            multiline
            minRows={4}
          />
          {art === "schaden" && (
            <FormControlLabel
              control={<Switch checked={erledigt} onChange={(e) => setErledigt(e.target.checked)} />}
              label={erledigt ? "Schaden behoben" : "Schaden offen"}
            />
          )}

          <div>
            <Button startIcon={<AttachFileRounded />} onClick={() => fileRef.current?.click()} disabled={busy}>
              Fotos / PDFs anhängen
            </Button>
            <input
              ref={fileRef}
              type="file"
              hidden
              multiple
              accept="image/*,application/pdf"
              onChange={(e) => {
                setNeu((prev) => [...prev, ...Array.from(e.target.files ?? [])]);
                e.target.value = "";
              }}
            />
            <Stack direction="row" useFlexGap spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
              {bestehend.map((p) => (
                <Chip
                  key={p}
                  label={anhangNamen[p] ?? p.split("/").pop()}
                  onDelete={() => setEntfernt((x) => [...x, p])}
                />
              ))}
              {neu.map((f, i) => (
                <Chip
                  key={`${f.name}-${i}`}
                  color="secondary"
                  variant="outlined"
                  label={f.name}
                  onDelete={() => setNeu((x) => x.filter((_, j) => j !== i))}
                />
              ))}
            </Stack>
          </div>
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
              onSave(
                {
                  art,
                  datum: new Date(datum).toISOString(),
                  titel: titel.trim(),
                  text: text.trim() || null,
                  erledigt: art === "schaden" ? erledigt : false,
                },
                neu,
                entfernt,
              ),
            )
          }
        >
          Speichern
        </Button>
      </DialogActions>
    </Dialog>
  );
}
