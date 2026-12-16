import type { Metadata } from "next";
import { ObjekteSuche } from "@/features/objekte/ObjekteSuche";

export const metadata: Metadata = { title: "Eigene Objekte" };

export default function EigeneObjektePage() {
  return <ObjekteSuche art="eigen" />;
}
