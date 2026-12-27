"use client";
import * as React from "react";
import { Button, TaskStack } from "@projectx/ui";

const STAPPEN = [
  { id: "init", label: "Voorbereiden", icon: "settings" as const, duration: 2 },
  { id: "clone", label: "Repository klonen", icon: "download" as const, duration: 4 },
  { id: "install", label: "Pakketten installeren", icon: "box" as const, duration: 9 },
  { id: "build", label: "Bouwen", icon: "code" as const, duration: 11 },
  { id: "deploy", label: "Uitrollen naar 18 regio's", icon: "globe" as const, duration: 6 },
];
const LOGS = [
  "11:57:44 Lijst met bestanden ophalen …",
  "11:57:46 github.com/dafke/storefront (main, 3f2a91c)",
  "11:57:50 1.284 pakketten toegevoegd in 8,7s",
  "11:58:01 ✓ 42 pagina's gebouwd",
  "11:58:07 eu-west, us-east, ap-south … klaar",
];

export default function Demo() {
  const [stap, setStap] = React.useState(0);
  const [tel, setTel] = React.useState(0);
  React.useEffect(() => {
    if (stap >= STAPPEN.length) return;
    const t = setTimeout(() => {
      if (tel + 1 >= Math.min(4, STAPPEN[stap].duration)) { setStap((s) => s + 1); setTel(0); }
      else setTel((x) => x + 1);
    }, 450);
    return () => clearTimeout(t);
  }, [stap, tel]);
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 460, justifyItems: "stretch" }}>
      <TaskStack steps={STAPPEN} active={stap} elapsed={tel} log={LOGS[stap]} doneLabel="Storefront staat online" />
      {stap >= STAPPEN.length ? <Button size="sm" variant="secondary" style={{ justifySelf: "start" }} onClick={() => setStap(0)}>Opnieuw</Button> : null}
    </div>
  );
}
