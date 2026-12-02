// GEGENEREERD door scripts/build-registry.mjs – niet aanpassen.
import { Separator } from "@/registry/css/separator";

export default function SeparatorDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 384, fontSize: 14 }}>
      <div style={{ fontWeight: 500 }}>CustomUI</div>
      <div style={{ opacity: 0.7 }}>Componenten voor ProjectX.</div>
      <Separator style={{ margin: "16px 0" }} />
      <div style={{ display: "flex", height: 20, alignItems: "center", gap: 16 }}>
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Componenten</span>
        <Separator orientation="vertical" />
        <span>Theming</span>
      </div>
    </div>
  );
}
