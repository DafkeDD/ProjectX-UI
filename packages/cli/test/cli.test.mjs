import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, "..", "bin", "customui.mjs");
const registry = path.join(here, "..", "..", "..", "apps", "docs", "public", "r");

function project(css = '@import "tailwindcss";\n') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "customui-"));
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "projectx", dependencies: {} }));
  fs.mkdirSync(path.join(dir, "src", "app"), { recursive: true });
  fs.writeFileSync(path.join(dir, "src", "app", "globals.css"), css);
  return dir;
}
const run = (dir, ...args) => execFileSync("node", [cli, ...args, "--cwd", dir, "--no-install"], { encoding: "utf8" });
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), "utf8");

test("init (tailwind) zet config, thema en utils klaar", () => {
  const dir = project();
  run(dir, "init", "--registry", registry);
  const config = JSON.parse(read(dir, "customui.json"));
  assert.equal(config.style, "tailwind");
  assert.equal(config.css, "src/app/globals.css");
  assert.equal(config.paths.components, "src/components/ui");
  const css = read(dir, "src/app/globals.css");
  assert.match(css, /@import "tailwindcss";\n@import "tw-animate-css";\n@import ".\/customui-theme.css";/);
  assert.ok(fs.existsSync(path.join(dir, "src/app/customui-tokens.css")));
  assert.match(read(dir, "src/app/customui-theme.css"), /@import ".\/customui-tokens.css"/);
  assert.match(read(dir, "src/lib/utils.ts"), /export function cn/);
});

test("init is idempotent voor de css-imports", () => {
  const dir = project();
  run(dir, "init", "--registry", registry);
  run(dir, "init", "--registry", registry);
  const css = read(dir, "src/app/globals.css");
  assert.equal(css.match(/customui-theme.css/g).length, 1);
});

test("add kopieert componenten en respecteert aliassen", () => {
  const dir = project();
  run(dir, "init", "--registry", registry);
  const config = JSON.parse(read(dir, "customui.json"));
  config.aliases.utils = "~/lib/utils";
  fs.writeFileSync(path.join(dir, "customui.json"), JSON.stringify(config));
  const out = run(dir, "add", "button", "dialog");
  assert.match(out, /Installeer zelf: .*@radix-ui\/react-dialog/);
  const button = read(dir, "src/components/ui/button.tsx");
  assert.match(button, /from "~\/lib\/utils"/);
  assert.ok(fs.existsSync(path.join(dir, "src/components/ui/dialog.tsx")));
});

test("add slaat bestaande bestanden over zonder --overwrite", () => {
  const dir = project();
  run(dir, "init", "--registry", registry);
  run(dir, "add", "badge");
  fs.writeFileSync(path.join(dir, "src/components/ui/badge.tsx"), "// eigen aanpassing");
  run(dir, "add", "badge");
  assert.equal(read(dir, "src/components/ui/badge.tsx"), "// eigen aanpassing");
  run(dir, "add", "badge", "--overwrite");
  assert.match(read(dir, "src/components/ui/badge.tsx"), /badgeVariants/);
});

test("css-stijl: component + css-bestand, geen utils", () => {
  const dir = project("");
  run(dir, "init", "--style", "css", "--registry", registry);
  run(dir, "add", "--all");
  assert.ok(fs.existsSync(path.join(dir, "src/components/ui/button.css")));
  assert.match(read(dir, "src/components/ui/button.tsx"), /import "\.\/button\.css"/);
  assert.ok(!fs.existsSync(path.join(dir, "src/lib/utils.ts")));
  assert.match(read(dir, "src/app/globals.css"), /customui-tokens.css/);
  assert.equal(fs.readdirSync(path.join(dir, "src/components/ui")).filter((f) => f.endsWith(".tsx")).length, 12);
});

test("onbekend component geeft een duidelijke fout", () => {
  const dir = project();
  run(dir, "init", "--registry", registry);
  assert.throws(() => run(dir, "add", "bestaat-niet"), /bestaat niet in de registry/);
});
