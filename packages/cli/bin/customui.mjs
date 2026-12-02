#!/usr/bin/env node
// CustomUI CLI – kopieert componenten uit de registry naar je project (zoals shadcn).
// Geen externe dependencies: enkel Node >= 20.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

const DEFAULT_REGISTRY = process.env.CUSTOMUI_REGISTRY ?? "http://localhost:3000/r";
const CONFIG_FILE = "customui.json";

const HELP = `CustomUI

Gebruik:
  customui init [--style tailwind|css] [--registry <url|map>]
  customui add <component...> [--all] [--overwrite] [--no-install]
  customui list

Opties:
  --style       tailwind (standaard) of css
  --registry    URL of lokale map van de registry (standaard ${DEFAULT_REGISTRY})
  --cwd         projectmap (standaard de huidige map)
  --overwrite   bestaande bestanden overschrijven
  --no-install  npm-pakketten niet installeren
`;

const log = (msg) => console.log(msg);
const ok = (msg) => console.log(`\x1b[32m✔\x1b[0m ${msg}`);
const warn = (msg) => console.log(`\x1b[33m!\x1b[0m ${msg}`);

function fail(msg) {
  console.error(`\x1b[31m✖\x1b[0m ${msg}`);
  process.exit(1);
}

async function fetchJson(registry, rel) {
  if (/^https?:\/\//.test(registry)) {
    const url = `${registry.replace(/\/$/, "")}/${rel}`;
    const res = await fetch(url);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${url} gaf ${res.status}`);
    return res.json();
  }
  const file = path.resolve(registry, rel);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}

function detectPackageManager(cwd) {
  if (fs.existsSync(path.join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (fs.existsSync(path.join(cwd, "yarn.lock"))) return "yarn";
  if (fs.existsSync(path.join(cwd, "bun.lockb")) || fs.existsSync(path.join(cwd, "bun.lock"))) return "bun";
  return "npm";
}

function install(cwd, deps, dev = false) {
  const pkgFile = path.join(cwd, "package.json");
  const pkg = fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, "utf8")) : {};
  const have = { ...pkg.dependencies, ...pkg.devDependencies };
  const missing = [...new Set(deps)].filter((d) => !have[d]);
  if (missing.length === 0) return;
  const pm = detectPackageManager(cwd);
  const cmd = `${pm} ${pm === "npm" ? "install" : "add"}${dev ? " -D" : ""} ${missing.join(" ")}`;
  log(`  ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit" });
}

function findCssFile(cwd) {
  const candidates = [
    "app/globals.css",
    "src/app/globals.css",
    "app/[locale]/globals.css",
    "src/app/[locale]/globals.css",
    "styles/globals.css",
    "src/styles/globals.css",
  ];
  return candidates.find((c) => fs.existsSync(path.join(cwd, c))) ?? "app/globals.css";
}

function readConfig(cwd) {
  const file = path.join(cwd, CONFIG_FILE);
  if (!fs.existsSync(file)) fail(`Geen ${CONFIG_FILE} gevonden. Draai eerst: npx customui init`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeFile(file, content, overwrite) {
  if (fs.existsSync(file) && !overwrite) {
    warn(`${path.relative(process.cwd(), file)} bestaat al, overgeslagen (gebruik --overwrite)`);
    return false;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return true;
}

/** Herschrijf de standaard imports naar de aliassen uit customui.json. */
export function rewriteImports(content, aliases) {
  return content
    .replaceAll('"@/lib/utils"', `"${aliases.utils}"`)
    .replaceAll('"@/components/ui/', `"${aliases.components.replace(/\/$/, "")}/`);
}

async function init(cwd, opts) {
  const style = opts.style ?? "tailwind";
  if (!["tailwind", "css"].includes(style)) fail(`Onbekende stijl "${style}". Kies tailwind of css.`);
  const src = fs.existsSync(path.join(cwd, "src")) ? "src/" : "";
  const config = {
    $schema: "https://customui.local/schema.json",
    style,
    registry: opts.registry ?? DEFAULT_REGISTRY,
    css: findCssFile(cwd),
    aliases: { components: "@/components/ui", utils: "@/lib/utils" },
    paths: { components: `${src}components/ui`, lib: `${src}lib` },
  };

  const initItem = await fetchJson(config.registry, `${style}/init.json`);
  if (!initItem) fail(`Kon ${style}/init.json niet vinden in registry ${config.registry}`);

  // Thema-bestanden naast globals.css
  const cssPath = path.join(cwd, config.css);
  const cssDir = path.dirname(cssPath);
  for (const f of initItem.files) {
    if (writeFile(path.join(cssDir, f.path), f.content, opts.overwrite)) ok(`${path.join(path.dirname(config.css), f.path)}`);
  }
  let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : style === "tailwind" ? '@import "tailwindcss";\n' : "";
  const toAdd = initItem.cssImports.filter((line) => !css.includes(line));
  if (toAdd.length) {
    const lines = css.split("\n");
    const twIndex = lines.findIndex((l) => /@import\s+["']tailwindcss["']/.test(l));
    lines.splice(twIndex + 1, 0, ...toAdd);
    css = lines.join("\n");
    fs.mkdirSync(cssDir, { recursive: true });
    fs.writeFileSync(cssPath, css);
    ok(`imports toegevoegd aan ${config.css}`);
  }

  fs.writeFileSync(path.join(cwd, CONFIG_FILE), JSON.stringify(config, null, 2) + "\n");
  ok(`${CONFIG_FILE} aangemaakt (stijl: ${style})`);

  if (style === "tailwind") await add(cwd, ["utils"], { ...opts, install: false, quiet: true }, config);
  if (opts.install) {
    install(cwd, initItem.dependencies ?? []);
    install(cwd, initItem.devDependencies ?? [], true);
  }
  log(`\nKlaar. Voeg componenten toe met: npx customui add button`);
}

async function resolveItems(config, names) {
  const seen = new Map();
  async function visit(name) {
    if (seen.has(name)) return;
    const item = await fetchJson(config.registry, `${config.style}/${name}.json`);
    if (!item) fail(`Component "${name}" bestaat niet in de registry (stijl ${config.style}).`);
    seen.set(name, item);
    for (const dep of item.registryDependencies ?? []) await visit(dep);
  }
  for (const n of names) await visit(n);
  return [...seen.values()];
}

async function add(cwd, names, opts, config = readConfig(cwd)) {
  if (opts.all) {
    const index = await fetchJson(config.registry, "index.json");
    names = index.items.filter((i) => i.type === "registry:ui").map((i) => i.name);
  }
  if (names.length === 0) fail("Geef minstens één component op, bv. customui add button");

  const items = await resolveItems(config, names);
  const deps = [];
  for (const item of items) {
    for (const f of item.files) {
      const dir = f.type === "lib" ? config.paths.lib : config.paths.components;
      const target = path.join(cwd, dir, f.path);
      if (writeFile(target, rewriteImports(f.content, config.aliases), opts.overwrite)) ok(path.relative(cwd, target));
    }
    deps.push(...(item.dependencies ?? []));
  }
  if (opts.install) install(cwd, deps);
  else if (deps.length && !opts.quiet) log(`  Installeer zelf: ${[...new Set(deps)].join(" ")}`);
}

async function list(cwd) {
  const config = fs.existsSync(path.join(cwd, CONFIG_FILE)) ? readConfig(cwd) : { registry: DEFAULT_REGISTRY };
  const index = await fetchJson(config.registry, "index.json");
  if (!index) fail(`Registry niet gevonden: ${config.registry}`);
  for (const i of index.items.filter((i) => i.type === "registry:ui")) log(`  ${i.name.padEnd(16)} ${i.description}`);
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      style: { type: "string" },
      registry: { type: "string" },
      cwd: { type: "string" },
      all: { type: "boolean" },
      overwrite: { type: "boolean" },
      "no-install": { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  const [command, ...rest] = positionals;
  const cwd = path.resolve(values.cwd ?? process.cwd());
  const opts = { ...values, install: !values["no-install"] };

  if (values.help || !command) return log(HELP);
  if (command === "init") return init(cwd, opts);
  if (command === "add") {
    const config = readConfig(cwd);
    if (values.registry) config.registry = values.registry;
    if (values.style) config.style = values.style;
    return add(cwd, rest, opts, config);
  }
  if (command === "list") return list(cwd);
  fail(`Onbekend commando "${command}".\n${HELP}`);
}

import { fileURLToPath } from "node:url";
const isMain = process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((e) => fail(e.message));
}
