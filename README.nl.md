# ProjectX UI

**Nederlands** · [English](README.md)

Een volledig eigen React component library, gebouwd op het **ProjectX UI-design**.
Werkt zoals shadcn/ui — dezelfde compositie, dezelfde copy-paste-aanpak — maar **zonder één regel
code van shadcn, Radix, Headless UI, cva of clsx**. Alles staat in `packages/ui/src`.

```
252 componenten · 4 talen · 6 thema's · 3 dichtheden · 0 UI-dependencies in de kern
```

| Categorie | Aantal | Waarvoor |
| --- | --- | --- |
| Basis | 16 | Button, Badge, Card, Avatar, Icon, Text, Kbd, Skeleton … |
| Formulieren | 47 | Input, Select, Combobox, LiveSearch, VerifyCode, Toggle, Rating, Fieldset, RichEditor … |
| Overlays | 15 | Dialog, AlertDialog, Drawer, Popover, ContextMenu, HoverCard … |
| Data | 47 | Table, Chart, DotMap, SleepChart, ActivityRings, Stat, Timeline, MessageThread, Chat, Carousel, Countdown … |
| Navigatie | 20 | Tabs, Sidebar, BottomNav, TabDock, Menubar, Fab, Collapsible, FilterPanel … |
| Datum & planning | 10 | Calendar, DatePriceStrip, WeekSchedule, ResourceColumns, Swimlanes … |
| Layout | 27 | AppShell, SignInCard, AuthSlider, ThemeSwitch, Workspace, Resizable, ScrollArea, Mockup, Stack/Row/Grid … |
| Feedback | 11 | Alert, EmptyState, Indicator, Confetti, PulseDot |
| Motion | 51 | Dock, CardCarousel (Fold / Dust), NumberFlow, SlideToConfirm, HoldToDelete, ShareBloom, CartStepper, PlanCheckout … meestal achter het optionele `@projectx/ui/motion` |
| AI | 4 | PromptInput, StreamingText, ToolCall, Citations |
| eID | 4 | EidStatus, EidCard, EidPinDialog, EidReaderPicker (Belgische eID) |

---

## Snel starten

```bash
npm install
npm run dev        # documentatiesite op http://localhost:3000 (of 3001, 3002, ... als 3000 bezet is)
```

| Commando | Wat het doet |
| --- | --- |
| `npm run dev` | Start de documentatiesite (Next.js 15) |
| `npm run build` | Genereert de registry en bouwt de site |
| `npm run registry` | Regenereert `registry/`, de props-tabellen en de demo-index |
| `npm run typecheck` | TypeScript-check op de library, de docs en de tests |
| `npm test` | Vitest: unit-, component- en CLI-tests (`tests/`) |
| `npm run test:watch` | Idem, opnieuw bij elke wijziging |
| `npm run test:ui` | Bouwt de site en klikt de interactieve componenten na in Chrome |
| `npm run test:e2e` | Playwright: bouwt de site en controleert elke componentpagina in alle 4 varianten, thema's, licht/donker, mobiel en talen (eenmalig eerst `npm run test:e2e:install`; zonder opnieuw te bouwen: `npm run test:e2e:snel`) |
| `npm run cli -- <commando>` | De CLI rechtstreeks vanuit de monorepo draaien |

---

## Structuur

```
projectx-ui/
├─ packages/
│  ├─ ui/                 De library
│  │  └─ src/
│  │     ├─ components/   229 componenten (.tsx + .css per component)
│  │     ├─ motion/       23 componenten achter @projectx/ui/motion (optioneel)
│  │     ├─ lib/          cn, variants, Slot, Portal, hooks, positionering, datums
│  │     ├─ icons/        eigen icon set (één path per glyph)
│  │     └─ styles/       tokens.css + base.css + index.css
│  └─ cli/                npx projectx-ui  (init / add / update / list)
├─ apps/
│  └─ docs/               De documentatiesite met live previews
├─ registry/              Gegenereerd: bron per component voor de CLI
└─ scripts/
   └─ build-registry.mjs  Genereert registry, props-tabellen en demo-index
```

---

## In een ander project gebruiken

De CLI staat op npm als [`projectx-ui`](https://www.npmjs.com/package/projectx-ui), met de registry in het pakket.
Wil je tegen de nieuwste `developer` werken, koppel hem dan eenmalig vanuit deze repo:

```bash
cd packages/cli && npm link            # daarna werkt `projectx-ui` overal op je machine
```

```bash
npx projectx-ui init                   # tokens, base-CSS en hulpfuncties
npx projectx-ui add button card dialog # componenten kopiëren (+ afhankelijkheden)
npx projectx-ui add --all              # alles in één keer
npx projectx-ui update                 # alles bijwerken + nieuwe componenten erbij
npx projectx-ui list                   # overzicht
npx projectx-ui add button --registry https://raw.githubusercontent.com/DafkeDD/ProjectX-UI/main/registry/index.json
```

De CLI schrijft naar `components/ui/` (instelbaar in `projectx-ui.json`), herschrijft de imports naar
één platte map en houdt `components/ui/ui.css` (CSS-imports) en `components/ui/index.ts` (exports) bij. Importeer dat ene
bestand in je globale stylesheet en je bent klaar.

`update` haalt de nieuwste versie van alles wat al in je project staat, installeert meteen de componenten
die sinds je laatste update in de registry bijgekomen zijn, en laat bestanden die je zelf aangepast hebt met
rust — die worden overgeslagen tenzij je `--force` meegeeft. Wat er precies zou gebeuren zie je vooraf met
`--dry-run`; met `--only-installed` blijf je bij wat je al hebt. De CLI houdt daarvoor `projectx-ui.lock.json`
bij (welke componenten je hebt + een hash per bestand) — commit dat bestand mee.

`init` vraagt ook of de **Claude-skill** mee moet. Zeg je ja, dan komt `.claude/skills/projectx-ui/SKILL.md`
in je project: Claude Code weet dan welke componenten er zijn, welke stijl je project gebruikt en hoe je de CLI
gebruikt. `update` houdt de skill bij (tenzij je hem zelf aanpast). Zonder vraag: `--skill` of `--no-skill`.

---

## Animatie in de kern

Overlays komen zacht binnen én gaan zacht weg: Dialog, Drawer, Popover, Tooltip
en Toast blijven na het sluiten kort in de DOM staan met `data-state="closed"`,
zodat de CSS een uitgaande animatie kan draaien. Dat regelt de hook `usePresence`
in `packages/ui/src/lib/hooks.ts` — ongeveer veertig regels, geen dependency.

Accordion en Collapsible animeren hun hoogte met `grid-template-rows: 0fr → 1fr`.
Zo hoeft de hoogte niet gemeten te worden en schuift ook inhoud die onderweg
verandert netjes mee.

Alles respecteert `prefers-reduced-motion`.

---

## Motion-laag (optioneel)

De kern van de library heeft geen enkele dependency en dat blijft zo. Daarnaast staat er één
map die wél iets nodig heeft: `packages/ui/src/motion`, met de dingen die in pure CSS veel te
duur worden — gebaren, uitgaande animaties en meeschuivende layout.

```bash
npm i motion            # alleen nodig als je hieruit importeert
```

```tsx
import { MotionDrawerContent, ReorderList, SendButton } from "@projectx/ui/motion";
```

| Component | Wat het toevoegt |
|---|---|
| `MotionDrawerContent` | Vervangt `DrawerContent`: veerbeweging, echte exit-animatie, wegvegen om te sluiten |
| `ReorderList` | Lijst waarvan je de volgorde sleept, met of zonder greepje |
| `MotionSegmented` | Zelfde API als `Segmented`, maar de actieve achtergrond schuift mee |
| `OtpVerification` | Verificatiekaart die zichzelf controleert: rij → raster → bevestiging |
| `PaymentCheckout` | Kaartgegevens met een kaart die meeschrijft en omdraait voor de CVC |
| `UploadButton` | Bestandsveld waarvan de knop openklapt en zich vult met de voortgang |
| `SendButton` | Vouwt zich tot een papieren vliegtuigje dat wegvliegt |
| `OrderButton` | Bestelwagen die door de knop rijdt |
| `AddToCartButton` | Trekt samen tot een mandje waar het artikel in valt |
| `ShareButton` | Waaiert open naar je deelkanalen |
| `DeleteButton` | Vuilnisbak die het label opeet |

De actieknoppen delen één statusmachine: `useAction` (idle → busy → done of error),
met een minimale speelduur zodat een snelle backend de animatie niet afkapt.

`motion` staat in `package.json` als **optionele** peer dependency: importeer je niets uit
`@projectx/ui/motion`, dan hoef je het niet te installeren en komt het ook niet in je bundel.

De CLI houdt dat onderscheid vast: `npx projectx-ui add --all` slaat deze map over, en
`npx projectx-ui update` installeert ze niet vanzelf. Je haalt ze er bewust bij met hun naam
of met `--with-extras`; daarna vertelt de CLI welk npm-package je nog nodig hebt.

Ze respecteren allemaal `prefers-reduced-motion`: dan vervagen ze in plaats van te bewegen en
staat slepen uit.

---

## Meertalige documentatiesite

De docs-site draait op [next-intl](https://next-intl.dev):

```
apps/docs/i18n/routing.ts      # locales + defaultLocale + localePrefix
apps/docs/i18n/request.ts      # laadt messages/<locale>.json per request
apps/docs/i18n/navigation.ts   # Link, redirect, usePathname, useRouter
apps/docs/middleware.ts        # taaldetectie (Next 16 noemt dit proxy.ts)
apps/docs/messages/*.json      # nl · fr · en · de
apps/docs/app/[locale]/...     # alle routes onder een locale-segment
```

`localePrefix` staat op `never`: de URL blijft `/docs`, de taal komt uit de
`NEXT_LOCALE`-cookie en anders uit de `Accept-Language`-header. De taalkiezer
rechtsboven (`components/locale-switcher.tsx`) zet die cookie.

Een tekst vertalen: sleutel toevoegen in alle vier de `messages/*.json`, daarna
`useTranslations("namespace")` in een client component of
`getTranslations("namespace")` in een server component.

Vertaald zijn de metadata, de navigatie, de topbar en de homepage. De teksten op
de documentatiepagina's zelf (introductie, installatie, theming, componentbeschrijvingen
in `content/catalog.ts`) staan nog hardcoded in het Nederlands.

**Zoeken:** druk overal op de docs-site op `Ctrl+K` (Windows/Linux) of `⌘K` (Mac), of klik op de
zoekknop in de bovenbalk. Midden op het scherm opent een zoekvenster met alle pagina's en
componenten. Het is gebouwd met `CommandDialog` en `CommandTrigger` (`components/docs-search.tsx`).
Sneltoetslabels volgen het toestel: schrijf `"mod"` in `<Kbd keys={["mod", "K"]} />` en je ziet ⌘ op
een Mac en Ctrl elders.

**Voorbeelden:** `/docs/voorbeelden` toont volledige schermen, gebouwd met bestaande componenten (een dashboard
voor AI-agents en tokengebruik, een studio-dashboard). Het zijn gewone demo's in `apps/docs/demos/voorbeeld-*.tsx`,
dus ze werken in alle vier de varianten; voeg er een toe en zet hem in `apps/docs/content/voorbeelden.ts`.

---

## Design tokens

**Alle kleuren komen uit `packages/ui/src/styles/tokens.css`** — exact overgenomen uit het
ProjectX UI-design. Componenten schrijven nooit een hex-waarde; ze gebruiken uitsluitend variabelen:

```css
--accent: #0d9488;   --surface: #ffffff;   --text: #0f1729;
--green: #16a34a;    --amber: #d97706;     --red: #dc2626;
--r-sm: 8px;         --sh-md: 0 4px 12px rgba(16,23,41,.07);
```

Eén token aanpassen herkleurt de hele library, in licht én donker.
Donkere modus staat in hetzelfde bestand onder `[data-theme="dark"]`.

---

## Thema's

Zes kleurthema's worden door `scripts/build-themes.mjs` gegenereerd in
`packages/ui/src/styles/themes.css`: **dafkedd** (standaard), **neutraal**, **oceaan**,
**roos**, **bos** en **terra** (warm terracotta op `#191919` met warmbruine vlakken `#2e211b`). Elk met een lichte en donkere versie, een eigen lettertype en afronding.

```html
<html data-palette="oceaan">          <!-- hele pagina -->
<section data-palette="roos">…</section>  <!-- of enkel een stuk -->
```

In React zetten en onthouden `ThemeProvider defaultPalette="…"` en `<PalettePicker />` het thema.

---

## Vier varianten: React of HTML, plain CSS of Tailwind

Elke componentpagina op de docs-site heeft twee schakelaars: **React / HTML** en
**plain CSS / Tailwind CSS**.

- **React + plain CSS** — `packages/ui/src/components/*` (de `.tsx` + `.css`).
- **React + Tailwind** — `packages/ui/src/tailwind/*`: zelfde API en namen, Tailwind
  v4-klassen, `cn` met tailwind-merge (`tailwind/tw.ts`). Vraagt `styles/tailwind.css`
  na `@import "tailwindcss"`. Installeren met `npx projectx-ui add button --style tailwind`
  (of `init --style tailwind`). Elk component heeft een Tailwind-versie, ook de motion-laag
  (`tailwind/motion/*`). `scripts/css-naar-tailwind.mjs` zet nieuwe component-CSS om;
  `scripts/compare-tailwind.mjs` vergelijkt beide versies pixel per pixel.
- **HTML** — gegenereerd door `scripts/build-html.mjs`, dat elke demo naar statische
  markup rendert, in beide stijlen. Interactieve delen (overlays, slepen) vragen eigen JS.

---

## Eigen primitieven (geen dependencies)

| Bestand | Vervangt | Wat het doet |
| --- | --- | --- |
| `lib/cn.ts` | clsx / classnames | Klassen samenvoegen |
| `lib/variants.ts` | cva | Varianten → klassen |
| `lib/slot.tsx` | @radix-ui/react-slot | `asChild`-patroon |
| `lib/anchor.ts` | Floating UI / Popper | Positionering met flip + clamp |
| `lib/portal.tsx` | Radix Portal | Renderen in `document.body` |
| `lib/hooks.ts` | Radix-hooks | Controlled state, focus-trap, escape, scroll-lock, outside-click |
| `lib/date.ts` | date-fns / dayjs | Weken, maanden, ISO-weeknummers, tijd parsen en formatteren (Intl, nl-BE) |
| `lib/schedule.ts` | — | Gedeeld agendamodel: resources, events, overlap-packing, groeperen |
| `lib/use-voice.ts` | react-speech-recognition | Spraakherkenning van de browser, met nette terugval |
| `lib/image.ts` | react-easy-crop / browser-image-compression | Foto vierkant bijsnijden en verkleinen op canvas |
| `icons/` | lucide / feather | Eigen icon set, 24×24, stroke-based |

---

## Componenten

**Basis** — Button, Badge, Chip, Avatar, Card, Text, Separator, Kbd, Skeleton, Spinner, CopyButton, Icon, AvatarStack
**Formulieren** — Input, Textarea, Field, Fieldset, Label, Checkbox, RadioGroup, Switch, Toggle, Select, Combobox, Slider, Rating, OtpInput, VerifyCode, FileDrop, RichEditor, Composer, VoiceButton, VolumeControl, AvatarUpload, SwatchPicker, VelocitySlider, PasswordStrength, SharePanel, PullCord, PinPad, SizeFinder, StarButton, FloatField, PlayPause, ViewToggle, JellySlider, PasswordGate, PasswordMorph, UploadBuddy, PayCard
**Overlays** — Dialog, AlertDialog (+ useConfirm), Drawer, Popover, HoverCard, DropdownMenu, ContextMenu, Tooltip, Command, Toast, ModalProvider (imperatief), MorphPanel
**Navigatie** — Tabs, Accordion, Collapsible, Breadcrumb, Pagination, Segmented, Stepper, Toolbar, Menubar, Sidebar, BottomNav, TabDock, Fab (+ SpeedDial), FilterPanel, LiquidTabs, PushMenu, FoldMenu
**Datum & planning** — Calendar, DatePicker, DateRangePicker, TimeField, TimeRangeField, PeriodNav, DatePriceStrip
**Agendaweergaven** — WeekSchedule (tijdraster), ResourceColumns, Swimlanes, TimeSlotList — één datamodel
**Data** — Table, ListRow, TaskItem, KeyValueList, Stat, DataPill, Timeline, MessageThread, Chat, Carousel, Countdown, QrCode, Charts (bar / line / donut / sparkline), SleepChart, ActivityRings, DotMap, Progress, BatteryCharge, StreakCounter, ProfileCard, DotMatrix, CommentThread, BalanceCard, DropCountdown, MapPin, FanCarousel, PinList, LeavePlanner, FunnelChart, WorkloadGrid, GanttChart
**Feedback** — Alert, EmptyState, Indicator, PulseDot, ConfettiBurst, ShapeLoader, Equalizer, TinyLoader, RenderRing, TaskStack
**Layout** — AppShell, Workspace, Resizable, ScrollArea, AspectRatio, Mockup, SectionHeader, EntityHeader, AuthLayout, SignInCard, AuthSlider, Stack/Row/Grid, Theme (+ DensityToggle, ThemeSwitch), PricingCard, StackCards, ShrinkHeader, ScrollSnap, AuthFlip, AuthMood
**Motion (CSS)** — SlideToConfirm, HoldToDelete, CopyPill, VoiceNote, ShareBloom, CartStepper, PlanCheckout

Elk component: TypeScript, controlled + uncontrolled, ARIA-rollen, toetsenbordnavigatie,
zichtbare focus, licht + donker.

---

## Conventies

- Elke CSS-klasse begint met `lui-` — botst nooit met bestaande styling.
- Eén `.tsx` + één `.css` per component, altijd samen gekopieerd.
- Sub-componenten volgen de compositie die je van shadcn kent:
  `Dialog / DialogTrigger / DialogContent / DialogHeader / DialogTitle / DialogFooter`.
- Props-tabellen in de docs worden **uit de TypeScript-bron gegenereerd** en kunnen dus niet verouderen.
- Tailwind v4 draait enkel als CSS-engine (reset + utilities voor je eigen markup) en is niet verplicht.
- Drag & drop (WeekSchedule) is eigen pointer-code: geen dnd-kit, geen react-beautiful-dnd.
- `Sidebar` heeft een `tone="inverted"` variant: een donkere rail waarvan alle kleuren met `color-mix`
  uit de bestaande tokens komen, dus ook die blijft binnen het ProjectX UI-palet.
- `Sidebar` klapt ook in tot een iconenrail (tooltips, `SidebarSearch`, `SidebarSwitch`, `SidebarUser`) en
  opent een subpaneel vanuit een item met `panel`; `variant="floating"` laat hem zweven met accordeongroepen.
- `Workspace` stapelt op basis van zijn eigen breedte (container query), niet op vensterbreedte.
- De vier agendaweergaven delen `ScheduleResource` en `ScheduleEvent` uit `lib/schedule.ts`, dus wisselen
  van weergave kost geen omzetting van je data.
- Dichtheid zit in één token: `--density`. Elke hoogte en padding is `calc(Npx * var(--density))`, dus
  `DensityToggle` (compact / normaal / ruim) schaalt de hele library zonder een component aan te raken.
- Spraak (`VoiceButton`, `Composer`) draait op de Web Speech API van de browser. Ondersteunt die het niet,
  dan verdwijnt de knop of wordt ze grijs — je krijgt nooit een dood knopje.
- Nieuwe componenten dragen `isNew: true` in `apps/docs/content/catalog.ts`; dat toont het "nieuw"-label
  in de navigatie, op de pagina en in het blok "Nieuw in deze versie".

---

## Opbouw

Deze library is in vijftien stappen opgebouwd (zie `apps/docs/content/roadmap.ts` en de
introductiepagina): fundament → formulieren & basis → navigatie & feedback → overlays →
datum & planning → data & layout → extra's → CLI → meertalig → de gaten uit de designs →
beweging → wat shadcn en daisyUI wél hadden → animatie in de kern → de lijst afgewerkt →
alles vertaald.

## Labels per release

`isNew` en `isUpdated` in `apps/docs/content/catalog.ts` horen bij één release, niet bij een component.
Bij elke release: eerst alle vlaggen weghalen, daarna alleen de componenten van die release opnieuw labelen.

---

## Docs-site zelf hosten

De docs-site is een gewone Next.js-app en draait op elke hosting met Node.js 20 of nieuwer
(bijvoorbeeld DirectAdmin of cPanel "Setup Node.js App"). `next.config.mjs` bouwt een
zelfstandige (standalone) versie, dus op de hosting is geen `npm install` nodig.

```bash
npm run deploy:pack     # build + deploy/projectx-docs/ en deploy/projectx-docs.zip
npm run deploy:start    # het pakket lokaal proberen op http://localhost:3000
```

Het pakket bevat `app.js` (het opstartbestand), `LEESMIJ.txt` en `site/` (server, `node_modules`,
statische bestanden). Op de hosting:

1. Upload de zip naar de toepassingsroot (bv. `/home/<gebruiker>/projectx-docs`) en pak hem daar uit.
2. In het Node.js-paneel: Node.js-versie 20 of hoger, modus **Productie**, opstartbestand **`app.js`**,
   toepassings-URL bv. `docs.voorbeeld.be` (een subdomein of de hoofdmap van een domein, geen submap).
3. Klik niet op "Run NPM Install": alles zit al in `site/`.
4. Herstart de app. Bij een update: nieuwe zip uploaden en uitpakken, dan herstarten.

Elke GitHub-release bevat het pakket ook als `projectx-ui-docs-site-vX.Y.Z.zip`.

---

## Tests

| Waar | Wat |
| --- | --- |
| `tests/ui/` | Hooks en componenten in jsdom (Vitest + Testing Library) |
| `tests/cli/` | De CLI end-to-end: init, add, update, en of `add --all` strict compileert |
| `tests/ui/structuur.test.ts` | Elk component geëxporteerd en gestyled, geen externe deps in de kern |
| `scripts/ui-test.mjs` | Echte Chrome op de gebouwde site: layout, slepen, animaties, hydratie |

Tests met `it.fails` en "BEKENDE BUG" in de naam documenteren bugs die nog open staan.
Ze slagen zolang de bug bestaat; is hij opgelost, dan faalt de test en zet je hem om naar `it`.

Regel: **alles wat erbij komt, krijgt een test.**

---

## Branches & releases

| Branch | Rol |
| --- | --- |
| `developer` | Hier wordt gewerkt en gepusht. Elke push draait CI (registry-check, typecheck, build, tests, browsertest). |
| `main` | Alleen via een pull request vanuit `developer`. Elke merge maakt automatisch een GitHub-release. |

Een release maken:

```bash
git switch developer
npm run version:patch        # of version:minor / version:major — past alle package.json's, de lockfile en de registry aan
git commit -am "chore: release v0.1.1"
git push
```

Open daarna een pull request `developer → main` en merge die. De workflow
`.github/workflows/release.yml` bouwt alles, maakt tag `vX.Y.Z` en een release met
automatisch gegenereerde release notes, de registry (`projectx-ui-registry-vX.Y.Z.tar.gz`)
en het CLI-pakket (`projectx-ui-X.Y.Z.tgz`). Bestaat de tag al omdat je vergat de versie
te verhogen, dan slaat de workflow de release over met een waarschuwing.

### De CLI op npm

Dezelfde workflow zet dat `projectx-ui-X.Y.Z.tgz` op npm (met provenance), tenzij die versie er al staat.

- **De eerste keer:** maak op npmjs.com een *granular access token* (Read and write, alle pakketten, *bypass 2FA*,
  korte geldigheid) en bewaar het in GitHub onder *Settings → Secrets and variables → Actions* als `NPM_TOKEN`.
  Zonder dat geheim, en zolang het pakket nog niet bestaat, slaat de workflow npm over met een waarschuwing.
- **Na de eerste publicatie:** open op npmjs.com het pakket → *Settings → Trusted Publisher* → GitHub Actions,
  met `DafkeDD`, `ProjectX-UI` en `release.yml`. Verwijder daarna het token op npmjs.com en het geheim `NPM_TOKEN`:
  vanaf dan publiceert de workflow via OIDC, zonder token.

Na de release zet je `developer` gelijk met `main` (fast-forward, geen extra merge-commit):

```bash
git switch developer
git pull --ff-only origin main
git push
```

De GitHub-melding "main had recent pushes → Compare & pull request" negeer je: open nooit
een pull request `main → developer`.
