"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@mui/material/Button";
import KeyRounded from "@mui/icons-material/KeyRounded";
import { LinkButton } from "@/components/ui/AppLink";
import type { Objekt, ObjektArt } from "@/features/objekte/types";
import { createSubverwaltung, findSubverwaltungId } from "./api";
import { SubverwaltungDialog } from "./SubverwaltungDialog";
import type { SubverwaltungInput } from "./types";

export const svDetailHref = (id: string) => `/intern/subverwaltung/detail/?id=${id}`;

/** Button auf der Objekt-Detailseite: Wohnung in die Subverwaltung übernehmen bzw. dorthin springen. */
export function SubverwaltungButton({
  art,
  objekt,
  onChanged,
}: {
  art: ObjektArt;
  objekt: Objekt;
  onChanged: (status: Objekt["status"]) => void;
}) {
  const router = useRouter();
  // undefined = prüft noch, null = noch nicht übernommen
  const [svId, setSvId] = useState<string | null | undefined>(undefined);
  const [offen, setOffen] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    findSubverwaltungId(art, objekt.id).then((id) => alive && setSvId(id));
    return () => {
      alive = false;
    };
  }, [art, objekt.id]);

  if (svId === undefined) return null;

  if (svId)
    return (
      <LinkButton
        href={svDetailHref(svId)}
        variant="outlined"
        color="secondary"
        fullWidth
        startIcon={<KeyRounded />}
        sx={{ mb: 2 }}
      >
        Zur Subverwaltung
      </LinkButton>
    );

  const speichern = async (input: SubverwaltungInput) => {
    const { id, error } = await createSubverwaltung(input);
    if (!id) return setFehler(error);
    onChanged("verkauft");
    router.push(svDetailHref(id));
  };

  return (
    <>
      <Button
        variant="outlined"
        color="secondary"
        fullWidth
        startIcon={<KeyRounded />}
        onClick={() => {
          setFehler(null);
          setOffen(true);
        }}
        sx={{ mb: 2 }}
      >
        In Subverwaltung übernehmen
      </Button>
      {offen && (
        <SubverwaltungDialog
          sv={null}
          objekt={{ art, id: objekt.id }}
          error={fehler}
          onClose={() => setOffen(false)}
          onSave={speichern}
        />
      )}
    </>
  );
}
