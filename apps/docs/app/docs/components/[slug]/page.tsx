import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ComponentView, type VariantDocs, type VariantKey } from "@/components/site/component-view";
import { Badge } from "@/components/ui/badge";
import { highlight } from "@/lib/highlight";
import { components, dependenciesFor, getComponent, readRegistryFile } from "@/lib/registry";

export function generateStaticParams() {
  return components.map((c) => ({ slug: c.name }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const item = getComponent((await params).slug);
  return item ? { title: item.title, description: item.description } : {};
}

async function code(raw: string, lang: Parameters<typeof highlight>[1], title?: string) {
  return { raw, html: await highlight(raw, lang), title };
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getComponent(slug);
  if (!item) notFound();

  const usage = readRegistryFile(`examples/${slug}-demo.tsx`);
  const htmlTw = readRegistryFile(`html/tailwind/${slug}.html`);
  const htmlCss = readRegistryFile(`html/css/${slug}.html`);
  const twDeps = dependenciesFor(item, "tailwind");
  const cssDeps = dependenciesFor(item, "css");

  const variants: Record<VariantKey, VariantDocs> = {
    "react-tailwind": {
      setupNote: "Voegt het component toe aan components/ui en installeert de npm-pakketten. Eenmalig vooraf: npx customui init.",
      install: await code(`npx customui@latest add ${slug}`, "bash", "Terminal"),
      files: [
        await code(`npm install ${twDeps.join(" ")}`, "bash", "Afhankelijkheden"),
        await code(readRegistryFile(`ui/${slug}.tsx`), "tsx", `components/ui/${slug}.tsx`),
        ...(item.registryDependencies?.includes("utils")
          ? [await code(readRegistryFile("lib/utils.ts"), "tsx", "lib/utils.ts")]
          : []),
      ],
      usage: await code(usage, "tsx", "Voorbeeld"),
    },
    "react-css": {
      setupNote:
        "Zelfde API als de Tailwind-versie, maar gestyled met een los CSS-bestand (cui-klassen). Eenmalig vooraf: npx customui init --style css.",
      install: await code(`npx customui@latest add ${slug} --style css`, "bash", "Terminal"),
      files: [
        await code(`npm install ${cssDeps.join(" ")}`, "bash", "Afhankelijkheden"),
        await code(readRegistryFile(`css/${slug}.tsx`), "tsx", `components/ui/${slug}.tsx`),
        await code(readRegistryFile(`css/${slug}.css`), "css", `components/ui/${slug}.css`),
      ],
      usage: await code(usage, "tsx", "Voorbeeld"),
    },
    "html-tailwind": {
      setupNote:
        "Kopieer de markup. Vereist Tailwind CSS v4 met het CustomUI-thema (customui-theme.css, zie Installatie). Geen JavaScript-library nodig: interactie gebruikt native HTML.",
      files: [],
      usage: await code(htmlTw, "html", `${slug}.html`),
      markup: htmlTw,
    },
    "html-css": {
      setupNote:
        "Kopieer de markup en laad de stylesheet. Alles in één bestand: <link rel=\"stylesheet\" href=\"/customui.css\">, of enkel de tokens, base en dit component.",
      files: [
        await code(
          `<link rel="stylesheet" href="customui-tokens.css">\n<link rel="stylesheet" href="customui-base.css">\n<link rel="stylesheet" href="${slug}.css">`,
          "html",
          "<head>",
        ),
        await code(readRegistryFile(`css/${slug}.css`), "css", `${slug}.css`),
      ],
      usage: await code(htmlCss, "html", `${slug}.html`),
      markup: htmlCss,
    },
  };

  return (
    <article className="grid gap-8">
      <header className="grid gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{item.category}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{item.title}</h1>
        <p className="text-lg text-muted-foreground">{item.description}</p>
      </header>
      <ComponentView name={slug} variants={variants} />
    </article>
  );
}
