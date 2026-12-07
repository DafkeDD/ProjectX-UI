"use client";
import { DotMap } from "@projectx/ui";

/** Op een donker paneel, ingezoomd op Europa en Azië, met meerdere bestemmingen. */
export default function Demo() {
  return (
    <div
      data-theme="dark"
      style={{ width: "100%", maxWidth: 560, padding: 22, borderRadius: "var(--r-xl)", background: "var(--surface)", color: "var(--text-2)" }}
    >
      <DotMap
        bounds={[-20, -5, 110, 65]}
        role="img"
        aria-label="Routes vanuit Brussel naar Dubai en Singapore"
        routes={[
          { from: { lon: 4.4, lat: 50.8, label: "Brussel" }, to: { lon: 55.3, lat: 25.3, label: "Dubai" } },
          { from: { lon: 55.3, lat: 25.3 }, to: { lon: 103.8, lat: 1.35, label: "Singapore" } },
        ]}
        style={{ ["--lui-dotmap-ring" as string]: "var(--surface)" }}
      />
    </div>
  );
}
