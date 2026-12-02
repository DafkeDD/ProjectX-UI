// Controleert of de dependencies geïnstalleerd zijn voordat dev/build start.
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let installed = true;
try {
  createRequire(path.join(root, "apps", "docs", "package.json")).resolve("next/package.json");
} catch {
  installed = false;
}

if (!installed) {
  console.error(`
  \x1b[31m✖ De dependencies zijn nog niet geïnstalleerd.\x1b[0m

  Draai eerst in deze map:

      npm install

  en daarna opnieuw:

      npm run dev
`);
  process.exit(1);
}
