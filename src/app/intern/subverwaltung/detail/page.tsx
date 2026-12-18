import type { Metadata } from "next";
import { Suspense } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import { SubverwaltungDetail } from "@/features/subverwaltung/SubverwaltungDetail";

export const metadata: Metadata = { title: "Subverwaltung – Detail" };

export default function SubverwaltungDetailPage() {
  // useSearchParams braucht beim statischen Export eine Suspense-Grenze
  return (
    <Suspense
      fallback={
        <Box sx={{ display: "grid", placeItems: "center", minHeight: "40vh" }}>
          <CircularProgress color="secondary" />
        </Box>
      }
    >
      <SubverwaltungDetail />
    </Suspense>
  );
}
