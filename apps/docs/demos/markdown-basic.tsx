"use client";
import { Markdown } from "@projectx/ui";

const beeld = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="220" viewBox="0 0 640 220"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#14b8a6"/></linearGradient></defs><rect width="640" height="220" fill="url(#g)"/><text x="320" y="122" font-family="sans-serif" font-size="30" fill="#fff" text-anchor="middle">ProjectX UI</text></svg>`
)}`;

const BRON = `---
title: Aan de slag
---

## Aan de slag

Met **ProjectX UI** zet je in een paar minuten een *volledige* app neer.
Lees eerst de [installatiegids](https://github.com/DafkeDD/ProjectX-UI) of draai meteen \`npx projectx-ui init\`.

### Wat je nodig hebt

- Node.js 20 of nieuwer
- Een Next.js-project
  - met de App Router
- [x] Een terminal
- [ ] Een kop koffie

> Tip: alles staat in je eigen map. Je kan elk component nadien vrij aanpassen.

| Opdracht | Wat ze doet | Tijd |
| :-- | :-- | --: |
| \`init\` | Zet thema en stijlen klaar | 5 s |
| \`add button\` | Kopieert de knop in je project | 1 s |

\`\`\`tsx
import { Button } from "@/components/ui";

export default function Page() {
  return <Button>Hallo</Button>;
}
\`\`\`

![Banner van ProjectX UI](<${beeld}> "Een afbeelding met titel krijgt een onderschrift.")
`;

export default function Demo() {
  return <Markdown source={BRON} />;
}
