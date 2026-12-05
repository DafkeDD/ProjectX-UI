"use client";
import { Markdown, Scrollspy, getHeadings } from "@projectx/ui";

const BRON = `## Inleiding {#md-inleiding}

getHeadings leest dezelfde koppen als het Markdown-component, met dezelfde ids.
Zo bouw je een inhoudstafel die altijd klopt, ook in een servercomponent.

## Installeren {#md-installeren}

Haal het component binnen met de CLI. CodeBlock komt vanzelf mee.

### Met de CLI {#md-cli}

\`\`\`bash
npx projectx-ui add markdown
\`\`\`

### Met de hand {#md-hand}

Kopieer markdown.tsx, markdown.css en lib/markdown-parser.ts naar je project.

## Gebruiken {#md-gebruiken}

Geef de inhoud van je .md-bestand mee als source. Frontmatter bovenaan wordt overgeslagen.
`;

const KOPPEN = getHeadings(BRON).map((kop) => ({ id: kop.id, label: kop.text, level: kop.level - 1 }));

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 180px", gap: 20 }}>
      <Markdown source={BRON} />
      <Scrollspy items={KOPPEN} title="Op deze pagina" />
    </div>
  );
}
