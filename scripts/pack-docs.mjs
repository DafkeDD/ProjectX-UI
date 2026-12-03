// Pakt de gebouwde docs-site in voor eigen hosting (bv. DirectAdmin "Setup Node.js App").
//
//   npm run deploy:pack        bouwt de site en maakt deploy/projectx-docs(.zip)
//
// Resultaat:
//   deploy/projectx-docs/
//     app.js          ← opstartbestand voor de hosting
//     LEESMIJ.txt     ← korte uitleg
//     site/           ← de zelfstandige Next-build (server.js, node_modules, static, public)
//
// De node_modules zitten bewust in site/ en niet in de hoofdmap: het Node.js-paneel
// van DirectAdmin/cPanel (CloudLinux) weigert een eigen map node_modules in de
// toepassingsroot. Node vindt ze toch, want die zoekt omhoog vanaf server.js.
// Op de hosting hoef je dus géén npm install te doen.
//
// Opties (vooral voor de tests): --standalone <map> --static <map> --public <map> --uit <map> --geen-zip
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, basename, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const docs = join(root, "apps/docs");

function optie(naam, standaard) {
  const i = process.argv.indexOf(`--${naam}`);
  return i > -1 && process.argv[i + 1] ? resolve(process.argv[i + 1]) : standaard;
}

const standalone = optie("standalone", join(docs, ".next/standalone"));
const statisch = optie("static", join(docs, ".next/static"));
const publiek = optie("public", join(docs, "public"));
const uit = optie("uit", join(root, "deploy/projectx-docs"));
const zippen = !process.argv.includes("--geen-zip");

// In de standalone-map staat de app op dezelfde plek als in de monorepo.
const appInSite = "apps/docs";

if (!existsSync(join(standalone, appInSite, "server.js"))) {
  console.error(
    `Geen standalone-build gevonden in ${standalone}.\n` +
      `Draai eerst "npm run build" (next.config.mjs moet output: "standalone" hebben).`
  );
  process.exit(1);
}
if (!existsSync(statisch)) {
  console.error(`Map met statische bestanden ontbreekt: ${statisch}. Draai eerst "npm run build".`);
  process.exit(1);
}

rmSync(uit, { recursive: true, force: true });
const site = join(uit, "site");
mkdirSync(site, { recursive: true });

cpSync(standalone, site, { recursive: true });
// Next zet .next/static en public/ niet zelf in de standalone-map.
cpSync(statisch, join(site, appInSite, ".next/static"), { recursive: true });
if (existsSync(publiek)) cpSync(publiek, join(site, appInSite, "public"), { recursive: true });

writeFileSync(
  join(uit, "app.js"),
  `// Opstartbestand voor de hosting (DirectAdmin/cPanel: "Toepassingsstartbestand" = app.js).
// Start de zelfstandige Next-server uit site/${appInSite}/server.js.
// Passenger (de Node-laag van het hostingpaneel) kiest zelf de poort.
// Lokaal proberen: node app.js  →  http://localhost:3000 (andere poort: PORT=4000 node app.js)
process.env.NODE_ENV = "production";
// Linux zet HOSTNAME soms op de machinenaam; de server moet op alle adressen luisteren.
process.env.HOSTNAME = process.env.LISTEN_HOST || "0.0.0.0";
require("./site/${appInSite}/server.js");
`
);

writeFileSync(
  join(uit, "LEESMIJ.txt"),
  `ProjectX UI — documentatiesite (productiebuild)

1. Upload de inhoud van deze map naar de toepassingsroot van je Node.js-app
   (bv. /home/<gebruiker>/projectx-docs), of upload de zip en pak hem daar uit.
2. Stel in het Node.js-paneel in:
   - Node.js-versie: 20 of hoger (de hoogste die je kunt kiezen)
   - Toepassingsmodus: Productie
   - Toepassingsstartbestand: app.js
3. Geen "npm install" nodig: alles zit al in site/.
4. Herstart de app.

Lokaal proberen: node app.js en open http://localhost:3000
`
);

console.log(`▸ Docs-site ingepakt in ${uit}`);

if (zippen) {
  const zip = `${uit}.zip`;
  rmSync(zip, { force: true });
  // Linux/macOS: zip. Windows 10+: tar.exe (bsdtar) maakt met -a een zip.
  const pogingen =
    process.platform === "win32"
      ? [["tar", ["-a", "-c", "-f", zip, basename(uit)]]]
      : [["zip", ["-qr", zip, basename(uit)]], ["bsdtar", ["-a", "-c", "-f", zip, basename(uit)]]];
  const gelukt = pogingen.some(([cmd, args]) => spawnSync(cmd, args, { cwd: dirname(uit), stdio: "inherit" }).status === 0);
  console.log(gelukt ? `▸ Zip klaar: ${zip}` : "▸ Geen zip-programma gevonden: upload de map zelf, of zip hem met de hand.");
}
