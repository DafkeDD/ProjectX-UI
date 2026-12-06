"use client";
import { ThemeSwitch } from "@projectx/ui";

export default function Demo() {
  return <ThemeSwitch size="lg" caption={["Zonnige dag", "Heldere nacht"]} lightLabel="Dag" darkLabel="Nacht" defaultChecked />;
}
