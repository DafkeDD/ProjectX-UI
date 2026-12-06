"use client";
import { HoldToDelete, Icon } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 34, justifyItems: "center", paddingTop: 16 }}>
      <HoldToDelete tone="amber" duration={2000} label="Houd vast om te archiveren" doneLabel="Gearchiveerd" icon={<Icon name="archive" size={15} />} />
      <HoldToDelete tone="accent" showPercent={false} label="Houd vast om te publiceren" doneLabel="Gepubliceerd" icon={<Icon name="send" size={15} />} />
    </div>
  );
}
