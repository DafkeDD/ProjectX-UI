import Link from "next/link";

import { Prose } from "@/components/site/prose";

export const metadata = { title: "Introductie" };

export default function DocsIntro() {
  return (
    <Prose>
      <h1>Introductie</h1>
      <p>
        CustomUI is geen npm-pakket dat je installeert, maar een verzameling componenten die je <strong>in je eigen
        project kopieert</strong>. De code is daarna van jou: je past ze aan zonder te wachten op een nieuwe release.
        Hetzelfde idee als shadcn/ui.
      </p>
      <h2>Vier varianten</h2>
      <p>Op elke componentpagina kies je bovenaan je framework en je manier van stylen:</p>
      <ul>
        <li>
          <strong>React / Next.js + Tailwind CSS</strong>: de hoofdvariant. Gebouwd op Radix-primitives voor
          toegankelijkheid (toetsenbord, focus, screenreaders).
        </li>
        <li>
          <strong>React / Next.js + plain CSS</strong>: dezelfde componenten en props, gestyled met een CSS-bestand
          per component (<code>cui-</code>-klassen).
        </li>
        <li>
          <strong>HTML + Tailwind CSS</strong> en <strong>HTML + plain CSS</strong>: kopieerbare markup. Dialogen
          en menu&apos;s gebruiken native <code>&lt;dialog&gt;</code> en de <code>popover</code>-API.
        </li>
      </ul>
      <h2>Theming</h2>
      <p>
        Alle varianten lezen dezelfde CSS-variabelen (<code>--primary</code>, <code>--background</code>, …). Zet{" "}
        <code>class=&quot;dark&quot;</code> op <code>&lt;html&gt;</code> voor donker thema. Zie{" "}
        <Link href="/docs/theming">Theming</Link>.
      </p>
      <h2>Vertalingen (next-intl)</h2>
      <p>
        Componenten bevatten geen vaste teksten. Waar een verborgen label nodig is, zoals de sluitknop van een
        dialoog, geef je het mee als prop: <code>{`<DialogContent closeLabel={t("close")}>`}</code>.
      </p>
    </Prose>
  );
}
