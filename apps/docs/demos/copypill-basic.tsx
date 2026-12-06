"use client";
import { CopyPill } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 64, justifyItems: "center", paddingTop: 50 }}>
      <CopyPill value="ui.dafkedd.be/v2" />
      <CopyPill value="npx projectx-ui add copy-pill" label="Installatiecommando" tone="violet" hint="Plak in je terminal" />
    </div>
  );
}
