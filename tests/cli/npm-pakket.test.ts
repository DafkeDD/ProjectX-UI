/**
 * Het npm-pakket `projectx-ui`: zoals de release-workflow het maakt (registry/ naast bin/),
 * ingepakt met `npm pack` en gedraaid buiten de monorepo, zoals na `npx projectx-ui`.
 */
// @vitest-environment node
import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const root = join(__dirname, "../..");
const pkg = JSON.parse(readFileSync(join(root, "packages/cli/package.json"), "utf8"));
// Buiten de repo, anders vindt de CLI de registry van de monorepo in plaats van de meegeleverde.
const tmpRoot = mkdtempSync(join(tmpdir(), "projectx-npm-"));
afterAll(() => {
  try {
    rmSync(tmpRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  } catch {
    // Opruimen mag een test nooit doen falen.
  }
});

const npm = process.platform === "win32" ? "npm.cmd" : "npm";

describe("npm-pakket projectx-ui", () => {
  it("is publiceerbaar: niet private, met bin, README en link naar de docs", () => {
    expect(pkg.name).toBe("projectx-ui");
    expect(pkg.private).toBeUndefined();
    expect(pkg.publishConfig?.access).toBe("public");
    expect(pkg.files).toEqual(expect.arrayContaining(["bin", "registry"]));
    expect(existsSync(join(root, "packages/cli", pkg.bin["projectx-ui"]))).toBe(true);
    expect(existsSync(join(root, "packages/cli/README.md"))).toBe(true);
    expect(pkg.homepage).toBe("https://ui.dafkedd.be");
  });

  it("levert de registry mee en werkt buiten de monorepo", () => {
    // Zelfde stappen als .github/workflows/release.yml
    const bron = join(tmpRoot, "cli");
    cpSync(join(root, "packages/cli"), bron, { recursive: true });
    cpSync(join(root, "registry"), join(bron, "registry"), { recursive: true });

    const pack = spawnSync(npm, ["pack", "--dry-run", "--json"], { cwd: bron, encoding: "utf8", shell: process.platform === "win32" });
    expect(pack.status, pack.stderr).toBe(0);
    // Oudere npm: een lijst; nieuwere npm: een object per pakketnaam.
    const uitvoer = JSON.parse(pack.stdout);
    const pakket = Array.isArray(uitvoer) ? uitvoer[0] : Object.values(uitvoer)[0];
    const bestanden: string[] = (pakket as { files: { path: string }[] }).files.map((f) => f.path);
    expect(bestanden).toContain("bin/projectx-ui.mjs");
    expect(bestanden).toContain("registry/index.json");
    expect(bestanden).toContain("registry/components/button.json");
    expect(bestanden).toContain("README.md");
    expect(bestanden.some((f) => f.startsWith("skill/"))).toBe(false);

    const project = join(tmpRoot, "project");
    mkdirSync(project);
    writeFileSync(join(project, "package.json"), '{ "name": "testproject", "private": true }\n');
    const cli = (...args: string[]) =>
      spawnSync(process.execPath, [join(bron, "bin/projectx-ui.mjs"), ...args], {
        cwd: project,
        encoding: "utf8",
        env: { ...process.env, NO_COLOR: "1", PROJECTX_UI_REGISTRY: "" },
      });
    expect(cli("init", "--yes").status).toBe(0);
    expect(cli("add", "button", "--yes").status).toBe(0);
    expect(existsSync(join(project, "components/ui/button.tsx"))).toBe(true);
  }, 60_000);

  it("de release-workflow publiceert precies het pakket dat npm pack maakt", () => {
    const workflow = readFileSync(join(root, ".github/workflows/release.yml"), "utf8");
    expect(workflow).toMatch(/id-token: write/);
    expect(workflow).toContain("cp -r registry packages/cli/registry");
    expect(workflow).toContain('PAKKET="projectx-ui-$VERSION.tgz"');
    expect(workflow).toMatch(/npm publish "\$PAKKET" --access public --provenance/);
    // Nooit een versie twee keer proberen, en geen token in de logs.
    expect(workflow).toContain('npm view "projectx-ui@$VERSION" version');
    expect(workflow).toContain("NPM_TOKEN: ${{ secrets.NPM_TOKEN }}");
  });

  it("de npm-stap hangt niet af van een nieuwe tag, zodat een mislukte publicatie ingehaald wordt", () => {
    const workflow = readFileSync(join(root, ".github/workflows/release.yml"), "utf8");
    const stap = workflow.slice(workflow.indexOf("- name: CLI op npm publiceren"));
    expect(stap.split("run: |")[0]).not.toContain("if:");
    // Bestaat de release al, dan is er nog geen pakket: de stap maakt het zelf.
    expect(stap).toContain("npm pack --pack-destination ../..");
  });
});
