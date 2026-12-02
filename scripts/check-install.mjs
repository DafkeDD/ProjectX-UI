// Controleert of de dependencies geïnstalleerd zijn voordat dev/build start.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextBin = path.join(root, "apps", "docs", "node_modules", "next", "package.json");

if (!fs.existsSync(nextBin)) {
  console.error(`
  \x1b[31m✖ De dependencies zijn nog niet geïnstalleerd.\x1b[0m

  Draai eerst in deze map:

      pnpm install

  en daarna opnieuw:

      pnpm dev

  Geen pnpm? Zet het eenmalig aan met:  corepack enable
  (of installeer het met:  npm install -g pnpm)
`);
  process.exit(1);
}
