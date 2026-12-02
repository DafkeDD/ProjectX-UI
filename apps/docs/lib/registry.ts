import fs from "node:fs";
import path from "node:path";

import registry from "@/registry/registry.json";

export type RegistryItem = {
  name: string;
  type: "registry:ui" | "registry:lib";
  title: string;
  description: string;
  category?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: { path: string }[];
};

const items = registry.items as RegistryItem[];

export const components = items.filter((i) => i.type === "registry:ui");

export const CATEGORY_ORDER = ["Acties", "Formulieren", "Weergave", "Overlays"];

export function getComponent(name: string) {
  return components.find((c) => c.name === name);
}

export function componentsByCategory() {
  return CATEGORY_ORDER.map((category) => ({
    category,
    items: components.filter((c) => c.category === category),
  })).filter((g) => g.items.length > 0);
}

const REGISTRY_DIR = path.join(process.cwd(), "registry");

export function readRegistryFile(rel: string) {
  return fs.readFileSync(path.join(REGISTRY_DIR, rel), "utf8");
}

/** Npm-pakketten per stijl (de CSS-variant gebruikt clsx in plaats van cva + tailwind-merge). */
export function dependenciesFor(item: RegistryItem, style: "tailwind" | "css") {
  const deps = new Set(item.dependencies ?? []);
  if (style === "tailwind") {
    if (item.registryDependencies?.includes("utils")) {
      deps.add("clsx");
      deps.add("tailwind-merge");
    }
  } else {
    deps.delete("class-variance-authority");
    deps.add("clsx");
  }
  return [...deps].sort();
}
