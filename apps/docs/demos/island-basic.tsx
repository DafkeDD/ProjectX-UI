"use client";
import { useState } from "react";
import { DynamicIsland, Icon } from "@projectx/ui";

const NUMMERS = [
  { titel: "Tides", artiest: "Nova" },
  { titel: "Dusk", artiest: "Nova" },
  { titel: "Harbour Lights", artiest: "Mira Vale" },
];

export default function Demo() {
  const [i, setI] = useState(0);
  const nu = NUMMERS[i];
  return (
    <DynamicIsland
      art={<Icon name="volume" />}
      title={nu.titel}
      subtitle={nu.artiest}
      label={`Nu speelt ${nu.titel} van ${nu.artiest}`}
      action={
        <button type="button" aria-label="Volgend nummer" onClick={() => setI((x) => (x + 1) % NUMMERS.length)}>
          <Icon name="chevronsRight" size={18} />
        </button>
      }
    />
  );
}
