import { CodeBlock } from "@/components/site/code-block";
import { Prose } from "@/components/site/prose";
import { highlight } from "@/lib/highlight";
import { readRegistryFile } from "@/lib/registry";

export const metadata = { title: "Theming" };

const SWATCHES = ["background", "foreground", "primary", "secondary", "muted", "accent", "destructive", "success", "border", "ring"];

export default async function Theming() {
  const tokens = readRegistryFile("styles/tokens.css");
  const theme = readRegistryFile("styles/theme.css");
  return (
    <Prose>
      <h1>Theming</h1>
      <p>
        Kleuren, radius en dark mode zitten in CSS-variabelen. Elke kleur heeft een <code>-foreground</code>-partner
        voor tekst erop. Pas de waarden in <code>customui-tokens.css</code> aan en alle componenten, in alle
        varianten, volgen.
      </p>
      <div className="not-prose grid grid-cols-2 gap-3 sm:grid-cols-5">
        {SWATCHES.map((s) => (
          <div key={s} className="grid gap-1.5">
            <div className="h-12 rounded-md border" style={{ background: `var(--${s})` }} />
            <code className="text-xs">--{s}</code>
          </div>
        ))}
      </div>
      <h2>Tokens</h2>
      <CodeBlock code={{ raw: tokens, html: await highlight(tokens, "css"), title: "customui-tokens.css" }} />
      <h2>Tailwind-koppeling</h2>
      <p>
        Voor Tailwind v4 maakt <code>@theme inline</code> utilities als <code>bg-primary</code> en{" "}
        <code>text-muted-foreground</code> aan op basis van dezelfde tokens.
      </p>
      <CodeBlock code={{ raw: theme, html: await highlight(theme, "css"), title: "customui-theme.css" }} />
    </Prose>
  );
}
