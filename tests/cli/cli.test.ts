/**
 * End-to-end tests voor de CLI (packages/cli/bin/projectx-ui.mjs): we draaien hem
 * echt, in een tijdelijke map binnen de repo (zodat TypeScript react uit de
 * node_modules van de monorepo vindt), tegen de lokale registry/.
 *
 * `it.fails(...)` = BEKENDE BUG. Slaagt zolang de bug er is; na de fix faalt
 * hij — vervang dan `it.fails` door `it`.
 */
// @vitest-environment node
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(__dirname, "../..");
const cli = join(root, "packages/cli/bin/projectx-ui.mjs");
// Binnen de repo (zodat TypeScript react uit node_modules vindt), maar in een eigen
// submap per run: testbestanden draaien parallel en mogen elkaars map niet wissen.
mkdirSync(join(root, ".tmp-tests"), { recursive: true });
const tmpRoot = mkdtempSync(join(root, ".tmp-tests", "cli-run-"));

let dir = "";
beforeEach(() => {
  dir = mkdtempSync(join(tmpRoot, "cli-"));
  writeFileSync(join(dir, "package.json"), '{ "name": "testproject", "private": true }\n');
});
afterAll(() => {
  try {
    rmSync(tmpRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  } catch {
    // Opruimen mag een test nooit doen falen (virusscanner, open handles op Windows).
  }
});

function run(...args: string[]) {
  const r = spawnSync(process.execPath, [cli, ...args], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1", PROJECTX_UI_REGISTRY: "" },
  });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}
const lees = (pad: string) => readFileSync(join(dir, pad), "utf8");
const ui = (pad: string) => join(dir, "components/ui", pad);
const lijst = () => readdirSync(join(dir, "components/ui")).sort();

describe("projectx-ui init", () => {
  it("schrijft config, gedeelde bestanden en het CSS-verzamelbestand", () => {
    const { code } = run("init", "--yes");
    expect(code).toBe(0);
    const config = JSON.parse(lees("projectx-ui.json"));
    expect(config.componentsDir).toBe("components/ui");
    for (const f of ["tokens.css", "base.css", "cn.ts", "hooks.ts", "ui.css", "index.ts"]) {
      expect(existsSync(ui(f)), f).toBe(true);
    }
    expect(lees("components/ui/ui.css")).toContain('@import "./tokens.css"');
    expect(lees("components/ui/ui.css")).not.toContain("tailwind.css");
  });

  it("--version toont de versie uit package.json", () => {
    const versie = JSON.parse(readFileSync(join(root, "packages/cli/package.json"), "utf8")).version;
    expect(run("--version").out).toContain(versie);
  });
});

describe("projectx-ui add", () => {
  it("kopieert een component met zijn afhankelijkheden en houdt index/ui.css/lock bij", () => {
    run("init", "--yes");
    const { code } = run("add", "button", "--yes");
    expect(code).toBe(0);
    expect(existsSync(ui("button.tsx"))).toBe(true);
    expect(existsSync(ui("button.css"))).toBe(true);
    expect(existsSync(ui("spinner.tsx"))).toBe(true); // afhankelijkheid
    expect(lees("components/ui/index.ts")).toContain('export * from "./button"');
    expect(lees("components/ui/ui.css")).toContain('@import "./button.css"');
    expect(JSON.parse(lees("projectx-ui.lock.json")).components.button).toBeTruthy();
    // imports zijn herschreven naar één platte map
    expect(lees("components/ui/button.tsx")).not.toMatch(/from "\.\.\//);
  });

  it.fails("BEKENDE BUG: add --dry-run schrijft niets (werkt nu enkel bij update)", () => {
    run("init", "--yes");
    const voor = lijst();
    run("add", "dialog", "--yes", "--dry-run");
    expect(lijst()).toEqual(voor);
  });

  it("add --all levert code op die compileert (strict TypeScript)", () => {
    run("init", "--yes");
    expect(run("add", "--all", "--yes").code).toBe(0);
    writeFileSync(
      join(dir, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          target: "ES2022",
          lib: ["dom", "dom.iterable", "ES2022"],
          module: "ESNext",
          moduleResolution: "bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ["components/**/*"],
      })
    );
    const tsc = spawnSync(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "-p", dir], {
      encoding: "utf8",
    });
    expect(tsc.stdout + tsc.stderr).toBe("");
    expect(tsc.status).toBe(0);
  }, 120_000);
});

describe("projectx-ui met --style tailwind", () => {
  it("init --style tailwind bewaart de stijl en legt uit hoe je tailwind.css importeert", () => {
    const { code, out } = run("init", "--yes", "--style", "tailwind");
    expect(code).toBe(0);
    expect(JSON.parse(lees("projectx-ui.json")).style).toBe("tailwind");
    expect(existsSync(ui("tailwind.css"))).toBe(true);
    expect(lees("components/ui/ui.css")).not.toContain("tailwind.css");
    expect(out).toContain('@import "./components/ui/tailwind.css"');
    expect(out).toContain("tailwind-merge");
  });

  it("add kopieert de Tailwind-versie, met tw.ts en zonder .css", () => {
    run("init", "--yes", "--style", "tailwind");
    const { code, out } = run("add", "button", "--yes");
    expect(code).toBe(0);
    expect(lees("components/ui/button.tsx")).toContain('from "./tw"');
    expect(lees("components/ui/spinner.tsx")).toContain('from "./tw"'); // afhankelijkheid ook in Tailwind
    expect(existsSync(ui("tw.ts"))).toBe(true);
    expect(existsSync(ui("button.css"))).toBe(false);
    expect(lees("components/ui/ui.css")).not.toContain("button.css");
    expect(lees("components/ui/index.ts")).toContain('export * from "./button"');
    expect(lees("components/ui/index.ts")).not.toContain('"./tw"');
    expect(out).toContain("npm i tailwind-merge");
  });

  it("--style op de opdrachtregel wint van de config", () => {
    run("init", "--yes");
    expect(run("add", "badge", "--style", "tailwind", "--yes").code).toBe(0);
    expect(lees("components/ui/badge.tsx")).toContain('from "./tw"');
    expect(existsSync(ui("tailwind"))).toBe(false); // "tailwind" is geen componentnaam
  });

  it("elk component in de registry heeft een Tailwind-versie", () => {
    const index = JSON.parse(readFileSync(join(root, "registry/index.json"), "utf8"));
    const zonder = index.components.filter((c: { tailwind: boolean }) => !c.tailwind).map((c: { name: string }) => c.name);
    expect(zonder).toEqual([]);
  });

  it("accordion en een motion-component komen als Tailwind-versie, zonder .css", () => {
    run("init", "--yes", "--style", "tailwind");
    const { code, out } = run("add", "accordion", "marquee", "qr-code", "--yes");
    expect(code).toBe(0);
    expect(out).not.toContain("nog geen Tailwind-versie");
    expect(existsSync(ui("accordion.css"))).toBe(false);
    expect(lees("components/ui/accordion.tsx")).toContain('from "./tw"');
    expect(lees("components/ui/marquee.tsx")).not.toMatch(/from "\.\.\//); // plat: geen ../tw of ../../icons
    expect(existsSync(ui("qr-encode.ts"))).toBe(true); // .ts-hulpje van qr-code gaat mee
  });

  it("valt terug op plain CSS als er nog geen Tailwind-versie is", () => {
    // Registry-kopie waarin accordion geen Tailwind-versie heeft.
    const reg = join(dir, "reg");
    cpSync(join(root, "registry"), reg, { recursive: true });
    const pad = join(reg, "components/accordion.json");
    const payload = JSON.parse(readFileSync(pad, "utf8"));
    delete payload.tailwind;
    writeFileSync(pad, JSON.stringify(payload));
    run("init", "--yes", "--style", "tailwind", "--registry", join(reg, "index.json"));
    const { code, out } = run("add", "accordion", "--yes", "--registry", join(reg, "index.json"));
    expect(code).toBe(0);
    expect(out).toContain("accordion heeft nog geen Tailwind-versie");
    expect(existsSync(ui("accordion.css"))).toBe(true);
  });

  it("een onbekende stijl geeft een duidelijke fout", () => {
    run("init", "--yes");
    const { code, out } = run("add", "button", "--style", "sass");
    expect(code).not.toBe(0);
    expect(out).toContain('Onbekende stijl "sass"');
  });

  it("add --all --style tailwind levert code op die compileert (strict TypeScript)", () => {
    run("init", "--yes", "--style", "tailwind");
    expect(run("add", "--all", "--yes").code).toBe(0);
    writeFileSync(
      join(dir, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          target: "ES2022",
          lib: ["dom", "dom.iterable", "ES2022"],
          module: "ESNext",
          moduleResolution: "bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ["components/**/*"],
      })
    );
    const tsc = spawnSync(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "-p", dir], {
      encoding: "utf8",
    });
    expect(tsc.stdout + tsc.stderr).toBe("");
    expect(tsc.status).toBe(0);
  }, 120_000);
});

describe("projectx-ui en de Claude-skill", () => {
  const skill = () => join(dir, ".claude/skills/projectx-ui/SKILL.md");

  it("init --yes installeert de skill, ingevuld voor dit project", () => {
    expect(run("init", "--yes", "--style", "tailwind").code).toBe(0);
    expect(JSON.parse(lees("projectx-ui.json")).skill).toBe(true);
    const inhoud = readFileSync(skill(), "utf8");
    expect(inhoud).toMatch(/^---\nname: projectx-ui\n/);
    expect(inhoud).toContain("**Tailwind v4**");
    expect(inhoud).toContain("`button` —");
    expect(inhoud).not.toContain("{{");
  });

  it("init vraagt of de skill mee moet; nee = geen skill", () => {
    // Vier vragen met standaardantwoord, dan "n" op de skill-vraag.
    const r = spawnSync(process.execPath, [cli, "init"], {
      cwd: dir,
      encoding: "utf8",
      input: "\n\n\n\nn\n",
      env: { ...process.env, NO_COLOR: "1", PROJECTX_UI_REGISTRY: "" },
    });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("Wil je ook de Claude-skill installeren");
    expect(existsSync(skill())).toBe(false);
    expect(JSON.parse(lees("projectx-ui.json")).skill).toBe(false);
    run("update", "--yes");
    expect(existsSync(skill())).toBe(false); // update respecteert de keuze
  });

  it("--no-skill slaat de vraag over", () => {
    run("init", "--yes", "--no-skill");
    expect(existsSync(skill())).toBe(false);
  });

  it("update vernieuwt een ongewijzigde skill en laat een aangepaste staan", () => {
    run("init", "--yes");
    expect(readFileSync(skill(), "utf8")).toContain("**plain CSS**");
    // Stijl wisselen in de config: update past de skill aan.
    const config = JSON.parse(lees("projectx-ui.json"));
    writeFileSync(join(dir, "projectx-ui.json"), JSON.stringify({ ...config, style: "tailwind" }));
    run("update", "--yes", "--only-installed");
    expect(readFileSync(skill(), "utf8")).toContain("**Tailwind v4**");
    // Zelf aangepast: blijft staan.
    writeFileSync(skill(), "eigen versie\n");
    const { out } = run("update", "--yes", "--only-installed");
    expect(out).toContain("zelf aangepast");
    expect(readFileSync(skill(), "utf8")).toBe("eigen versie\n");
  });
});

describe("projectx-ui update", () => {
  it("--dry-run schrijft niets", () => {
    run("init", "--yes");
    run("add", "button", "--yes");
    writeFileSync(ui("button.tsx"), "// oud\n");
    const voor = lijst();
    run("update", "--yes", "--dry-run", "--force");
    expect(lijst()).toEqual(voor);
    expect(lees("components/ui/button.tsx")).toBe("// oud\n");
  });

  it("laat zelf aangepaste bestanden met rust, tenzij --force", () => {
    run("init", "--yes");
    run("add", "button", "--yes");
    const aangepast = lees("components/ui/button.tsx") + "\n// mijn aanpassing\n";
    writeFileSync(ui("button.tsx"), aangepast);

    run("update", "--yes", "--only-installed");
    expect(lees("components/ui/button.tsx")).toBe(aangepast);

    run("update", "--yes", "--only-installed", "--force");
    expect(lees("components/ui/button.tsx")).not.toContain("mijn aanpassing");
  });

  it.fails("BEKENDE BUG: update installeert niet de hele library als je maar één component hebt", () => {
    run("init", "--yes");
    run("add", "button", "--yes");
    const voor = lijst().length;
    run("update", "--yes");
    expect(lijst().length).toBeLessThan(voor + 20);
  });

  it("update zet geen lib-bestanden in index.ts en geen tailwind.css in ui.css", () => {
    run("init", "--yes");
    run("add", "dialog", "--yes");
    // Gedeelde bestanden laten afwijken, zodat update ze opnieuw schrijft.
    writeFileSync(ui("hooks.ts"), lees("components/ui/hooks.ts") + "\n// oud\n");
    writeFileSync(ui("tailwind.css"), lees("components/ui/tailwind.css") + "\n/* oud */\n");
    run("update", "--yes", "--only-installed", "--force");
    expect(lees("components/ui/index.ts")).not.toMatch(/export \* from "\.\/(anchor|date|hooks|cn)"/);
    expect(lees("components/ui/ui.css")).not.toContain("tailwind.css");
  });

  it.fails("BEKENDE BUG: een bestand dat enkel CRLF-regeleindes kreeg geldt niet als zelf aangepast", () => {
    run("init", "--yes");
    run("add", "button", "--yes");
    writeFileSync(ui("button.tsx"), lees("components/ui/button.tsx").replace(/\n/g, "\r\n"));
    const { out } = run("update", "--yes", "--only-installed", "--dry-run");
    expect(out).not.toMatch(/aangepast/i);
  });
});

describe("foutafhandeling", () => {
  it.fails("BEKENDE BUG: een onbekend component geeft exitcode ≠ 0", () => {
    run("init", "--yes");
    expect(run("add", "bestaat-niet", "--yes").code).not.toBe(0);
  });

  it.fails("BEKENDE BUG: een ongeldige --registry geeft een fout in plaats van stil terug te vallen", () => {
    run("init", "--yes");
    expect(run("add", "button", "--yes", "--registry", join(dir, "bestaat/niet/index.json")).code).not.toBe(0);
  });
});

describe("registry zoeken", () => {
  it("negeert een registry/index.json van het project zelf die niet van ProjectX UI is", () => {
    mkdirSync(join(dir, "registry"), { recursive: true });
    writeFileSync(join(dir, "registry/index.json"), '{ "name": "iets-anders", "components": [] }\n');
    run("init", "--yes");
    const { code } = run("add", "button", "--yes");
    expect(code).toBe(0);
    expect(existsSync(ui("button.tsx"))).toBe(true);
  });
});
