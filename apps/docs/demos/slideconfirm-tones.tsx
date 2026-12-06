"use client";
import { SlideToConfirm } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 320 }}>
      <SlideToConfirm tone="red" label="Schuif om te verwijderen" doneLabel="Verwijderd" resetAfter={2000} />
      <SlideToConfirm
        tone="blue"
        label="Schuif om te versturen"
        errorLabel="Versturen mislukt"
        onConfirm={() => new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 700))}
      />
    </div>
  );
}
