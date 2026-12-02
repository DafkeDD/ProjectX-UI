import { CodeBlock } from "@/components/site/code-block";
import { Prose } from "@/components/site/prose";
import { highlight } from "@/lib/highlight";

export const metadata = { title: "Installatie" };

async function block(raw: string, lang: Parameters<typeof highlight>[1], title: string) {
  return <CodeBlock code={{ raw, html: await highlight(raw, lang), title }} />;
}

export default async function Installation() {
  return (
    <Prose>
      <h1>Installatie</h1>
      <h2>React / Next.js met de CLI</h2>
      <p>
        Draai <code>init</code> één keer in je Next.js-project. Dat maakt <code>customui.json</code> aan, zet de
        thema-bestanden naast je <code>globals.css</code>, voegt de imports toe en installeert de basispakketten.
      </p>
      {await block("npx customui@latest init\n# of met plain CSS in plaats van Tailwind:\nnpx customui@latest init --style css", "bash", "Terminal")}
      <p>Daarna voeg je componenten toe. Afhankelijkheden (zoals Label bij een formulier) komen automatisch mee.</p>
      {await block("npx customui@latest add button dialog dropdown-menu\nnpx customui@latest add --all\nnpx customui@latest list", "bash", "Terminal")}
      <p>De bestanden komen in <code>components/ui</code>. Importeer ze zoals elk ander component:</p>
      {await block('import { Button } from "@/components/ui/button";', "tsx", "app/[locale]/page.tsx")}
      <h2>customui.json</h2>
      <p>Pas paden en de registry-URL aan als jouw project een andere structuur heeft.</p>
      {await block(
        JSON.stringify(
          {
            style: "tailwind",
            registry: "https://jouw-docs-site/r",
            css: "app/globals.css",
            aliases: { components: "@/components/ui", utils: "@/lib/utils" },
            paths: { components: "components/ui", lib: "lib" },
          },
          null,
          2,
        ),
        "json",
        "customui.json",
      )}
      <h2>Plain HTML</h2>
      <p>
        Met plain CSS volstaat één stylesheet. Met Tailwind voeg je het thema toe aan je Tailwind v4-CSS (de
        bestanden <code>customui-tokens.css</code> en <code>customui-theme.css</code> haal je met{" "}
        <code>init</code> of kopieer je van de Theming-pagina).
      </p>
      {await block('<link rel="stylesheet" href="https://jouw-docs-site/customui.css">', "html", "Plain CSS")}
      {await block('@import "tailwindcss";\n@import "tw-animate-css";\n@import "./customui-theme.css";', "css", "Tailwind: app.css")}
    </Prose>
  );
}
