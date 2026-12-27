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

- Kleurthema via `data-palette` op `<html>`: `dafkedd` (standaard), `neutraal`, `oceaan`, `roos`, `bos`, `terra`.
  Licht/donker via `data-theme`; dichtheid (`compact`, `regular`, `comfy`) via `ThemeProvider`.
- Gebruik `ThemeProvider` rond de app, `ThemeScript` in `<head>` (geen flits bij het laden) en `ThemeToggle`.
- Kleuren altijd uit de tokens, nooit hex-waarden: `var(--accent)`, `var(--text-2)`, `var(--border)` …{{tokenvoorbeeld}}
- Afstanden en radii ook uit de tokens: `var(--r-md)`, `var(--sh-sm)`.

## Vaak gevraagd: welk component?

- Kaart met vluchtroutes of bestemmingen: `DotMap` (stippenwereldkaart, pure SVG). Dag kiezen met prijs per dag: `DatePriceStrip`.
  Volledig reisdashboard als voorbeeld: Voorbeelden → Reisdashboard.
- Kleine micro-interacties: `NotificationBell` (bel die rinkelt), `LiquidTabs` (druppeltabs), `DynamicIsland` (pil die openklapt),
  `VelocitySlider` (wolkje helt mee), `ReactionPicker` (emoji-reacties), `PullToRefresh` (trekken om te verversen),
  `UndoCountdown` (verwijderen met bedenktijd), `SortableList` (rijen slepen), `PatternLock` (ontgrendelpatroon),
  `TypingBubble` (puntjes die uitrekken tot bericht), `TiltCard` (kantelt mee, zonder glans), `LongPressMenu` (vasthouden
  opent menu), `BatteryCharge` (batterij die vult), `StreakCounter` (vlam met dagen op rij).
- `MenuToggle` (hamburger in 6 animaties), `PasswordStrength` (wachtwoord met regels en sterktebalk). `Pagination` heeft
  `variant` (classic, pills, bordered, track, segmented, dots, progress, steps) en `DialogContent` heeft `animation`
  (fade, slide-up, scale, swing, flip, blur, unfold, rotate, sheet, zoom).
- `ProfileCard` (profiel met volgknop, cijfers en tabjes). `useToast()` heeft `loading`, `update` en `promise`; `BottomNav`
  heeft extra `indicator`-stijlen (dot, underline, tile, expand, solid), `floating` en een `fab`-item.
- `DotMatrix` (stippenraster met waarde per bolletje, bv. omzet per dag); `CategoryBar` met `interactive` geeft tooltips per stuk.
- `SharePanel` (delen met personen, rol per persoon, link-toegang en kopiëren), `CommentThread` (reacties met tekstvak, Ctrl+Enter verstuurt), `PricingCard` in een `PricingGrid` (`featured` licht één plan uit), en `Tree` met `onMove(bron, doel)` voor slepen of Ctrl+X/Ctrl+V naar mappen (`folder` op een lege map).
- `FxButton` heeft ook negen effen effecten: `ripple`, `glow`, `slide`, `press`, `float`, `border`, `liquid`, `dash`, `burst`. `EvasiveButton` (`ready`) springt weg tot een formulier klopt; `ProgressButton` (`state`, `progress`, `variant` bar/tile/ring) toont uploadvoortgang in de knop.
- Navigatie uit video 10: `TabDock variant="expand"` + `TabDockItem color` (kleur per tab), `SidebarGroup flyout` (subitems in een paneel naast de zijbalk; bij een ingeklapte zijbalk altijd), `SpeedDial layout="row"`, `PushMenu` (pagina schuift opzij, `menu`), `FoldMenu` (`items`, `value`, `onSelect`) en `MorphPanel` (knop groeit uit tot paneel).
- Data uit video 10: `Stepper variant` = numbered, segments, icons, tracking (busje), breadcrumb of ring (geef `icon` per stap voor icons/breadcrumb). `BalanceCard` (`balance`, `max`) loopt vol en leeg als een batterij; `DropCountdown` (`to`, `media`) blijft wazig en op slot tot nul; `PullCord` is een lamp met trekkoord (role=switch) die de inhoud pas toont als het licht aan is.
- Scrollstijlen uit video 10: `InView animation` ook `blur`, `zoom`, `tilt` en `mask`; `StackCards` (kaarten die op elkaar landen), `ShrinkHeader` (`target`, `threshold`; grote kop wordt smalle balk) en `ScrollSnap` (`axis`, bolletjes, één sectie per veeg). Tellers die optellen: `CountUp`.
- Aanmelden uit video 10: `AuthFlip` (kaart draait om tussen `signIn` en `signUp`, elk in een eigen `tones`-kleur; `useAuthFlip()` voor een wissellink) en `AuthMood` (beeld + formulier met twee sferen, `media` per stand; `useAuthMood()`).
- Uit video-reeks 11: `PinPad` (`length`, `onComplete` geeft true bij de juiste code; schudt bij een foute, typen werkt ook). `DialogContent animation="sheet"` schuift van onderaan in (bottom sheet), `"zoom"` groeit uit de knop waarmee je opende. Meldingen kiezen: `useToast` (toast, promise, actie), `NotificationBell`, `Alert`, `Badge` of een Dialog.
- Beweging uit video-reeks 11: `ShapeLoader` (opstartscherm, vorm verandert van rond naar vierkant en ruit), `MapPin` (pin valt en stuitert op een kaart; `value` in procenten, `label` = tekstballon, eigen kaart als children), `BinList` (verwijderd item vliegt naar de prullenbak; `defaultItems` of `items` + `onRemove`) en `SizeFinder` (lengte, bouw en pasvorm geven een maat op een wijzerplaat; `onSubmit`, `berekenMaat()`). Taakbord met voortgangsring: `Kanban` (gestuurd met `cards` + `onMove`) + `ProgressCircle` + `AvatarGroup`; zie het voorbeeld "taakbord".
- Uit video-reeks 12: `SwipeDeck` (kaartenstapel: sleep de bovenste weg, hij komt achteraan; `stiffness`/`damping` voor de veer, `cards` met `id`, `label`, `content`) en `FanCarousel` (kaarten in een waaier, actieve kaart vooraan; `spread`, `visible`, `index`/`onIndexChange`). Voor een mailapp: `StarButton` (ster met teller, `count`), `PinList` (vastgepinde rij schuift naar boven; `pinned`/`onPinnedChange`) en `AvatarStack` (avatars met +n die uitklappen tot een rij met namen); zie het voorbeeld "inbox".
- Uit video-reeks 13 (deel A): `Equalizer` (dansende balkjes, `playing`, `bars`), `CardFlip` (voor/achterkant die omdraait; `trigger` click/hover/manual, `axis`), `FloatField` (zwevend label, `hint`, `error`), `PlayPause` (driehoekje dat pauzestreepjes wordt), `ViewToggle` (raster ↔ lijst, `value` "grid"/"list") en `TinyLoader` (37 mini-animaties via `variant`, zie `TINY_LOADER_GROUPS`); zie het voorbeeld "beweging".
- Uit video-reeks 13 (deel B): `JellySlider` (schuif in een gleuf die als gelei doorbuigt; `wobble`, `format`), `PasswordGate` (gooit zwakke wachtwoorden er bij submit uit; `evaluatePassword`, `minLength`), `PasswordMorph` (wachtwoord → codevakjes → vinkje; `onPasswordSubmit`, `onVerify`) en `UploadBuddy` (uploadzone met een figuurtje dat het bestand opeet en meerent; `onUpload(file, voortgang)`).
- Uit video-reeks 13 (deel C): `LeavePlanner` (verlof slepen over 1 of 2 maanden; `holidays`, `balance`, `onBook`, helper `countLeave`), `RenderRing` (kaart met voortgangsring, fps en resterende tijd; `value`/`total`, `onPausedChange`, `onPlay`) en `PayCard` (kaart die live meeschrijft en omdraait bij de CVC; `status` processing/approved/declined, helpers `detectCardBrand`, `formatCardNumber`); zie de voorbeelden "verlof" en "afrekenen".
- Uit video-reeks 13 (deel D): `TaskStack` (stappen van een AI-/deploytaak als stapel; `active`, `log`, `elapsed`), `FunnelChart` (trechter met doorstroompercentages; `stages`, `format`, `onSelect`), `WorkloadGrid` (uren per persoon per dag, rood bij overboeking; `people`, `days`, `capacity`) en `GanttChart` (planning slepen, taken met `after` schuiven mee; helper `cascadeGantt`); zie de voorbeelden "deals" en "projecten". Het voorbeeld "bezorging" toont een volledige eten-bestelapp in een telefoonkader (FloatField, PasswordGate, Segmented, StepTracker); in "inbox" wissel je labels met een Segmented.
- App-layout met menu links: `AppShell` + `Sidebar`. Inklapbaar tot iconenrail (tooltips komen vanzelf),
  `SidebarSearch`, `SidebarSwitch`, `SidebarUser`, een doorklikpaneel via `panel` op `SidebarItem`,
  zwevend met accordeongroepen via `variant="floating"` + `SidebarGroup`.
  Elke Sidebar klapt in tot een rail; breed-only inhoud in `SidebarExpandedOnly`. Op gsm schuift hij in via de
  menuknop van `Topbar`, of `SidebarTrigger` als er geen Topbar is (anders is het menu op gsm onbereikbaar).
  Hoe het menu op gsm binnenkomt: `mobileMode` op AppShell (`overlay`, `push`, `reveal`). Rail die bij hover
  openklapt over de pagina: `expandOnHover` op Sidebar. Gsm-weergave in een kader: `compact` op AppShell.
- Aanmeldscherm: `SignInCard` (aanmelden, account maken en wachtwoord vergeten in één kaart, met controle per veld).
  Voor een eigen opbouw: `AuthLayout` + `AuthCard`.
  Aanmelden en account maken naast elkaar met een schuivend accentpaneel: `AuthSlider` (eigen formulieren via `signIn`/`signUp`).
- Bevestigen of betalen: `SlideToConfirm` (schuif om te bevestigen), `PlanCheckout` (abonnement met opgeslagen kaart),
  `HoldToConfirm` (ingedrukt houden).
- Verwijderen met een rem erop: `HoldToDelete` (pil vult zich terwijl je vasthoudt, met percentage).
- Kopiëren, delen, inspreken, zoeken: `CopyPill` (waarde kopiëren met bubbel), `ShareBloom` (deelopties waaieren open),
  `VoiceNote` (opnemen met golf en timer), `LiveSearch` (zoekicoon schuift open tot veld met aantal resultaten).
- Onderbalk op gsm: `BottomNav` (vast, volle breedte) of `TabDock` (zwevend, 5 stijlen: pill, lift, notch, spotlight, plain + `TabDockAction` middenknop).
- Snelle acties: `Fab`, `SpeedDial` (kolom) of `SpeedDial layout="radial"` (waaier rondom de knop).
- Code bevestigen (sms/mail): `VerifyCode` (kaart met vakjes, controle en bevestiging); losse vakjes: `OtpInput`.
- Webshop: `CartStepper` (mandknop wordt − aantal +), `AddToCartButton` (motion).
- Licht/donker-schakelaar: `ThemeToggle` (klein icoon) of `ThemeSwitch` (grote zon/maan, koppel aan `useTheme()`).
- Volume of één waarde in een brede balk: `VolumeControl`; gewone schuifregelaar: `Slider`.
- Gezondheid en voortgang: `SleepChart` (slaapfasen), `ActivityRings` (ringen per doel), `Gauge`, `Progress`.
- KPI's: `Stat` + `StatGrid` met een `Sparkline` als `chart`.
- Volledige voorbeeldschermen (AI-agents, studio-dashboard) staan op de docs-site onder **Voorbeelden**.

## Beschikbare componenten

{{catalogus}}
