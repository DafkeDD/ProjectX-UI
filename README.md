# CustomUI

Eigen componentenbibliotheek voor ProjectX, in de geest van shadcn/ui: je **kopieert** de componenten in je
project en past ze aan. Elke component bestaat in vier varianten:

|            | Tailwind CSS v4                  | Plain CSS                                  |
| ---------- | -------------------------------- | ------------------------------------------ |
| **React / Next.js** | Radix-primitives + `cn()` (hoofdvariant) | Radix-primitives + `.cui-*`-klassen, CSS per component |
| **HTML**   | kopieerbare markup               | kopieerbare markup + `customui.css`        |

Alle varianten lezen dezelfde design tokens (CSS-variabelen), dus light/dark mode en je eigen huisstijl werken overal.

## Structuur

```
apps/docs/                  Next.js-documentatiesite (zoeken, previews, code, tabs per variant)
  registry/
    registry.json           metadata: naam, categorie, beschrijving, npm- en registry-afhankelijkheden
    ui/*.tsx                React + Tailwind (bron van waarheid voor de API)
    css/*.tsx + *.css       React + plain CSS; de .css-bestanden dienen ook voor HTML + plain CSS
    html/tailwind/*.html    HTML + Tailwind
    html/css/*.html         HTML + plain CSS
    examples/*-demo.tsx     demo per component (gedeeld door beide React-varianten)
    styles/tokens.css       kleuren, radius, dark mode (puur CSS)
    styles/theme.css        Tailwind v4-koppeling (@theme inline)
    lib/utils.ts            cn()
  scripts/build-registry.mjs  bouwt public/r/** (JSON voor de CLI) en public/customui.css
packages/cli/               `customui` CLI (init, add, list), zonder externe dependencies
```

## Snel starten

Vereist: **Node.js 20+** en **pnpm** (eenmalig aanzetten met `corepack enable`, of `npm install -g pnpm`).

```bash
pnpm install      # 1. eerst de dependencies installeren (eenmalig, en na elke update)
pnpm dev          # 2. docs-site op http://localhost:3000
```

Krijg je `'next' is not recognized` of `next: command not found`, dan is stap 1 overgeslagen: draai `pnpm install`.

## Ontwikkelen

```bash
pnpm build        # registry + productiebuild van de docs
pnpm typecheck
pnpm test         # CLI-tests (init/add in een tijdelijk project)
```

## Gebruiken in ProjectX

```bash
# vanuit ProjectX, met de docs-site draaiend of gedeployed
node ../customui/packages/cli/bin/customui.mjs init --registry http://localhost:3000/r
node ../customui/packages/cli/bin/customui.mjs add button dialog
```

Na publicatie van `packages/cli` (npm of private registry) wordt dat `npx customui init` / `npx customui add button`.
De CLI zoekt `globals.css` (ook onder `src/` en `app/[locale]/`), maakt `customui.json` aan, zet de thema-bestanden
klaar, kopieert componenten naar `components/ui` en installeert npm-pakketten met de package manager van je project.

## Een component toevoegen aan de library

1. `registry/ui/<naam>.tsx` (Tailwind) en `registry/css/<naam>.tsx` + `<naam>.css` (plain CSS)
2. `registry/html/tailwind/<naam>.html` en `registry/html/css/<naam>.html`
3. `registry/examples/<naam>-demo.tsx` en registreer hem in `registry/examples/index.tsx`
4. Een entry in `registry/registry.json` (en een `@import` in `app/globals.css` voor de CSS)

## Keuzes en aannames (v0.1)

- **Tailwind v4** met tokens in OKLCH; dark mode via `class="dark"` op `<html>` (werkt met next-themes).
- **Radix UI** voor gedrag en toegankelijkheid in React. HTML-varianten gebruiken native `<dialog>`, de
  `popover`-API en CSS anchor positioning; geen JavaScript-library nodig.
- **next-intl**: componenten bevatten geen vaste teksten; verborgen labels zijn props (`closeLabel`).
- **React + plain CSS** importeert de CSS in het component (`import "./button.css"`); dat werkt in de App Router.
- Componenten volgen de React 19-stijl (geen `forwardRef`, `data-slot`-attributen).
