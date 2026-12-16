import type { Metadata } from "next";
import { ObjekteSuche } from "@/features/objekte/ObjekteSuche";

export const metadata: Metadata = { title: "Vermittlungsobjekte" };

export default function VermittlungsobjektePage() {
  return <ObjekteSuche art="vermittlung" />;
}
