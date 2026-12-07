"use client";
import { useState } from "react";
import { DotMap, Segmented, type DotMapPoint } from "@projectx/ui";

const STEDEN: Record<string, DotMapPoint> = {
  brussel: { lon: 4.4, lat: 50.8, label: "Brussel" },
  mumbai: { lon: 72.9, lat: 19.1, label: "Mumbai" },
  newyork: { lon: -74, lat: 40.7, label: "New York" },
  tokio: { lon: 139.7, lat: 35.7, label: "Tokio" },
  kaapstad: { lon: 18.4, lat: -33.9, label: "Kaapstad" },
};

export default function Demo() {
  const [naar, setNaar] = useState("mumbai");
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 720 }}>
      <Segmented
        value={naar}
        onValueChange={setNaar}
        aria-label="Bestemming"
        options={[
          { value: "mumbai", label: "Mumbai" },
          { value: "newyork", label: "New York" },
          { value: "tokio", label: "Tokio" },
          { value: "kaapstad", label: "Kaapstad" },
        ]}
      />
      <div style={{ padding: 20, borderRadius: "var(--r-xl)", background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-2)" }}>
        <DotMap key={naar} routes={[{ from: STEDEN.brussel, to: STEDEN[naar] }]} aria-label={`Route van Brussel naar ${String(STEDEN[naar].label)}`} role="img" />
      </div>
    </div>
  );
}
