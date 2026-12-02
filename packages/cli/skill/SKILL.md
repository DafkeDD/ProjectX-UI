---
name: projectx-ui
description: Gebruik bij UI-werk in dit project: schermen of componenten bouwen met ProjectX UI, componenten toevoegen of bijwerken met de projectx-ui CLI, thema's en conventies.
---

# ProjectX UI in dit project

Dit project gebruikt **ProjectX UI** (v{{version}}), onze eigen component library in shadcn-stijl.
De CLI kopieert de broncode naar het project; daarna is het gewoon projectcode.

<!-- Dit bestand is gemaakt door `npx projectx-ui init` en wordt bijgewerkt door `npx projectx-ui update`,
     zolang je het niet zelf aanpast. Eigen aanpassingen blijven staan (de CLI slaat het dan over). -->

## Instellingen van dit project

| | |
| --- | --- |
| Stijl | **{{style}}** |
| Map met componenten | `{{componentsDir}}` |
| Importeren | `import { Button, Card } from "{{importAlias}}";` |

## Werkwijze

1. Zoek eerst in de lijst hieronder of er al een component is. Bouw niets na dat er al is.
2. Staat het nog niet in `{{componentsDir}}`? Voeg het toe met de CLI (afhankelijkheden komen mee):
   ```bash
   npx projectx-ui add <naam> [<naam> …] --yes
   ```
3. Lees de props in `{{componentsDir}}/<naam>.tsx` voor je het gebruikt.
4. Componenten bijwerken naar de nieuwste versie: `npx projectx-ui update --dry-run`, dan `npx projectx-ui update`.
   Zelf aangepaste bestanden slaat de CLI over (`--force` overschrijft ze).

## Stijl

{{stijluitleg}}

## Thema's en tokens

- Kleurthema via `data-palette` op `<html>`: `dafkedd` (standaard), `neutraal`, `oceaan`, `roos`, `bos`.
  Licht/donker via `data-theme`; dichtheid (`compact`, `regular`, `comfy`) via `ThemeProvider`.
- Gebruik `ThemeProvider` rond de app, `ThemeScript` in `<head>` (geen flits bij het laden) en `ThemeToggle`.
- Kleuren altijd uit de tokens, nooit hex-waarden: `var(--accent)`, `var(--text-2)`, `var(--border)` …{{tokenvoorbeeld}}
- Afstanden en radii ook uit de tokens: `var(--r-md)`, `var(--sh-sm)`.

## Beschikbare componenten

{{catalogus}}
