"use client";
import { ThemeSwitch, useTheme } from "@projectx/ui";

export default function Demo() {
  const { resolved, setTheme } = useTheme();
  return <ThemeSwitch checked={resolved === "dark"} onCheckedChange={(dark) => setTheme(dark ? "dark" : "light")} />;
}
