// Bouwt de registry die de CLI gebruikt (public/r/**) en genereert de plain-CSS demo's.
// Draai: npm run registry:build
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const reg = path.join(root, "registry");
const out = path.join(root, "public", "r");
const read = (p) => fs.readFileSync(path.join(reg, p), "utf8");
const write = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n");
};

const registry = JSON.parse(read("registry.json"));
fs.rmSync(out, { recursive: true, force: true });

const STYLES = ["tailwind", "css"];
const index = { name: registry.name, styles: STYLES, items: [] };

for (const item of registry.items) {
  for (const style of STYLES) {
    let files;
    let dependencies = item.dependencies ?? [];
    let registryDependencies = item.registryDependencies ?? [];

    if (item.type === "registry:lib") {
      if (style === "css") continue; // de CSS-variant heeft geen cn() nodig
      files = item.files.map((f) => ({ type: "lib", path: path.basename(f.path), content: read(f.path) }));
    } else if (style === "tailwind") {
      files = item.files.map((f) => ({ type: "ui", path: path.basename(f.path), content: read(f.path) }));
    } else {
      files = [
        { type: "ui", path: `${item.name}.tsx`, content: read(`css/${item.name}.tsx`) },
        { type: "ui", path: `${item.name}.css`, content: read(`css/${item.name}.css`) },
      ];
      dependencies = [...dependencies.filter((d) => d !== "class-variance-authority"), "clsx"];
      registryDependencies = registryDependencies.filter((d) => d !== "utils");
    }

    write(path.join(out, style, `${item.name}.json`), {
      name: item.name,
      type: item.type,
      style,
      title: item.title,
      description: item.description,
      dependencies: [...new Set(dependencies)].sort(),
      registryDependencies,
      files,
    });
  }

  if (item.type === "registry:ui") {
    for (const style of STYLES) {
      fs.mkdirSync(path.join(out, "html", style), { recursive: true });
      fs.copyFileSync(path.join(reg, "html", style, `${item.name}.html`), path.join(out, "html", style, `${item.name}.html`));
    }
  }
  index.items.push({ name: item.name, type: item.type, title: item.title, description: item.description });
}

// init-bestanden per stijl
write(path.join(out, "tailwind", "init.json"), {
  name: "init",
  style: "tailwind",
  dependencies: ["clsx", "tailwind-merge"],
  devDependencies: ["tw-animate-css"],
  files: [
    { type: "style", path: "customui-tokens.css", content: read("styles/tokens.css") },
    {
      type: "style",
      path: "customui-theme.css",
      content: read("styles/theme.css").replace('@import "./tokens.css";', '@import "./customui-tokens.css";'),
    },
  ],
  cssImports: ['@import "tw-animate-css";', '@import "./customui-theme.css";'],
});
write(path.join(out, "css", "init.json"), {
  name: "init",
  style: "css",
  dependencies: ["clsx"],
  files: [
    { type: "style", path: "customui-tokens.css", content: read("styles/tokens.css") },
    { type: "style", path: "customui-base.css", content: read("css/base.css") },
  ],
  cssImports: ['@import "./customui-tokens.css";', '@import "./customui-base.css";'],
});
write(path.join(out, "index.json"), index);

// Eén bundel voor plain HTML: <link rel="stylesheet" href="/customui.css">
const uiNames = registry.items.filter((i) => i.type === "registry:ui").map((i) => i.name);
write(
  path.join(root, "public", "customui.css"),
  ["/* CustomUI – alles-in-één stylesheet voor plain HTML */", read("styles/tokens.css"), read("css/base.css"), ...uiNames.map((n) => read(`css/${n}.css`))].join("\n"),
);

// Genereer plain-CSS demo's uit de (gedeelde) demo-bronnen
const gen = path.join(reg, "__generated__", "examples-css");
fs.rmSync(gen, { recursive: true, force: true });
for (const file of fs.readdirSync(path.join(reg, "examples"))) {
  if (!file.endsWith("-demo.tsx")) continue;
  const src = read(`examples/${file}`).replaceAll("@/components/ui/", "@/registry/css/");
  write(path.join(gen, file), `// GEGENEREERD door scripts/build-registry.mjs – niet aanpassen.\n${src}`);
}
write(
  path.join(gen, "index.tsx"),
  `// GEGENEREERD – niet aanpassen.\nimport type { ComponentType } from "react";\n` +
    uiNames.map((n, i) => `import D${i} from "./${n}-demo";`).join("\n") +
    `\n\nexport const examplesCss: Record<string, ComponentType> = {\n` +
    uiNames.map((n, i) => `  "${n}": D${i},`).join("\n") +
    `\n};\n`,
);

console.log(`Registry gebouwd: ${registry.items.length} items × ${STYLES.length} stijlen → public/r`);
