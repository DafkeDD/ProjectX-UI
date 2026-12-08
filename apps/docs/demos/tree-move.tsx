"use client";
import { useState } from "react";
import { Tree, TreeItem } from "@projectx/ui";

interface Knoop {
  id: string;
  naam: string;
  kinderen?: Knoop[];
}

const BEGIN: Knoop[] = [
  { id: "public", naam: "public", kinderen: [] },
  {
    id: "src",
    naam: "src",
    kinderen: [
      { id: "components", naam: "components", kinderen: [{ id: "tree-item", naam: "TreeItem.tsx" }] },
      { id: "app", naam: "App.tsx" },
      { id: "styles", naam: "styles.css" },
      { id: "helpers", naam: "tree-helpers.ts" },
    ],
  },
  { id: "gitignore", naam: ".gitignore" },
  { id: "package", naam: "package.json" },
  { id: "main", naam: "main.tsx" },
];

function haalWeg(lijst: Knoop[], id: string): [Knoop[], Knoop | null] {
  let gevonden: Knoop | null = null;
  const rest = lijst
    .filter((k) => (k.id === id ? ((gevonden = k), false) : true))
    .map((k) => {
      if (!k.kinderen || gevonden) return k;
      const [kinderen, g] = haalWeg(k.kinderen, id);
      if (g) gevonden = g;
      return { ...k, kinderen };
    });
  return [rest, gevonden];
}

function voegToe(lijst: Knoop[], doel: string, knoop: Knoop): Knoop[] {
  return lijst.map((k) =>
    k.id === doel
      ? { ...k, kinderen: [...(k.kinderen ?? []), knoop].sort((a, b) => Number(!!b.kinderen) - Number(!!a.kinderen) || a.naam.localeCompare(b.naam)) }
      : k.kinderen
        ? { ...k, kinderen: voegToe(k.kinderen, doel, knoop) }
        : k
  );
}

function teken(lijst: Knoop[]) {
  return lijst.map((k) => (
    <TreeItem key={k.id} value={k.id} label={k.naam} folder={Boolean(k.kinderen)}>
      {k.kinderen && k.kinderen.length > 0 ? teken(k.kinderen) : null}
    </TreeItem>
  ));
}

export default function Demo() {
  const [boom, setBoom] = useState(BEGIN);
  return (
    <div style={{ width: 300, padding: 8, border: "1px solid var(--border)", borderRadius: "var(--r-lg)", background: "var(--surface)" }}>
      <Tree
        aria-label="Projectbestanden"
        defaultExpanded={["src", "components"]}
        onMove={(bron, doel) =>
          setBoom((b) => {
            const [rest, knoop] = haalWeg(b, bron);
            return knoop ? voegToe(rest, doel, knoop) : b;
          })
        }
      >
        {teken(boom)}
      </Tree>
    </div>
  );
}
