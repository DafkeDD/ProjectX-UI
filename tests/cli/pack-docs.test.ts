/** scripts/pack-docs.mjs: pakt de standalone-build van de docs-site in voor eigen hosting. */
// @vitest-environment node
import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const root = join(__dirname, "../..");
const script = join(root, "scripts/pack-docs.mjs");
const tmpRoot = mkdtempSync(join(tmpdir(), "projectx-pack-"));
afterAll(() => {
  try {
    rmSync(tmpRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  } catch {
    // Opruimen mag een test nooit doen falen.
  }
});

/** Een nagemaakte Next-build: server.js schrijft poort en host weg in plaats van te starten. */
function maakBuild() {
  const dir = mkdtempSync(join(tmpRoot, "build-"));
  const app = join(dir, "standalone/apps/docs");
  mkdirSync(app, { recursive: true });
  mkdirSync(join(dir, "standalone/node_modules/next"), { recursive: true });
  writeFileSync(
    join(app, "server.js"),
    `require("fs").writeFileSync(require("path").join(__dirname, "gestart.json"),
       JSON.stringify({ host: process.env.HOSTNAME, env: process.env.NODE_ENV, cwd: process.cwd() }));`
  );
  mkdirSync(join(dir, "static/chunks"), { recursive: true });
  writeFileSync(join(dir, "static/chunks/app.js"), "// chunk");
  mkdirSync(join(dir, "public"));
  writeFileSync(join(dir, "public/projectx-ui.css"), ".lui-x{}");
  return dir;
}

function pak(dir: string, extra: string[] = []) {
  return spawnSync(
    process.execPath,
    [
      script,
      "--standalone", join(dir, "standalone"),
      "--static", join(dir, "static"),
      "--public", join(dir, "public"),
      "--uit", join(dir, "uit"),
      "--geen-zip",
      ...extra,
    ],
    { encoding: "utf8" }
  );
}

describe("pack-docs", () => {
  it("zet static/ en public/ naast server.js, en node_modules niet in de hoofdmap", () => {
    const dir = maakBuild();
    const r = pak(dir);
    expect(r.status, r.stderr).toBe(0);
    const uit = join(dir, "uit");
    expect(existsSync(join(uit, "app.js"))).toBe(true);
    expect(existsSync(join(uit, "LEESMIJ.txt"))).toBe(true);
    expect(existsSync(join(uit, "site/apps/docs/.next/static/chunks/app.js"))).toBe(true);
    expect(existsSync(join(uit, "site/apps/docs/public/projectx-ui.css"))).toBe(true);
    expect(existsSync(join(uit, "site/node_modules/next"))).toBe(true);
    // Het Node.js-paneel (CloudLinux) weigert een eigen node_modules in de toepassingsroot.
    expect(existsSync(join(uit, "node_modules"))).toBe(false);
  });

  it("app.js start server.js in productie, op alle adressen", () => {
    const dir = maakBuild();
    expect(pak(dir).status).toBe(0);
    const r = spawnSync(process.execPath, [join(dir, "uit/app.js")], {
      encoding: "utf8",
      env: { ...process.env, HOSTNAME: "machinenaam", NODE_ENV: "development" },
    });
    expect(r.status, r.stderr).toBe(0);
    const gestart = JSON.parse(readFileSync(join(dir, "uit/site/apps/docs/gestart.json"), "utf8"));
    expect(gestart).toMatchObject({ host: "0.0.0.0", env: "production" });
  });

  it("geeft een duidelijke fout zonder standalone-build", () => {
    const dir = maakBuild();
    rmSync(join(dir, "standalone"), { recursive: true });
    const r = pak(dir);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("npm run build");
  });

  it("next.config.mjs bouwt een standalone-versie", () => {
    const config = readFileSync(join(root, "apps/docs/next.config.mjs"), "utf8");
    expect(config).toMatch(/output:\s*"standalone"/);
  });
});
