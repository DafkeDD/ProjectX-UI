"use client";
import * as React from "react";
import { useTranslations } from "next-intl";
import {
  CommandDialog, CommandEmpty, CommandFooter, CommandGroup, CommandInput, CommandItem, CommandList,
  CommandTrigger, Icon, Kbd,
} from "@projectx/ui";
import { useRouter } from "@/i18n/navigation";
import { componentsByCategory } from "@/content/catalog";
import { CATEGORY_KEYS } from "./docs-nav";

const PAGINAS = [
  { href: "/docs", key: "intro", icon: "sparkles" as const },
  { href: "/docs/installatie", key: "installation", icon: "download" as const },
  { href: "/docs/theming", key: "theming", icon: "layers" as const },
  { href: "/docs/voorbeelden", key: "examples", icon: "dashboard" as const },
] as const;

/**
 * Zoekvenster van de docs-site: Ctrl+K (Windows/Linux) of ⌘K (Mac) opent het
 * midden op het scherm. Zoekt in alle pagina's en componenten.
 * Staat hij twee keer op een pagina, zet dan shortcut={false} op de tweede,
 * anders openen beide vensters op dezelfde toets.
 */
export function DocsSearch({ shortcut = true, className }: { shortcut?: boolean; className?: string }) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const t = useTranslations("search");
  const tNav = useTranslations("nav");
  const tCategory = useTranslations("categories");

  const ga = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <CommandTrigger
        className={className ?? "docs-search"}
        placeholder={t("placeholder")}
        aria-label={t("placeholder")}
        onClick={() => setOpen(true)}
      />
      <CommandDialog open={open} onOpenChange={setOpen} shortcut={shortcut} aria-label={t("title")}>
        <CommandInput placeholder={t("placeholder")} />
        <CommandList>
          <CommandEmpty>{t("empty")}</CommandEmpty>
          <CommandGroup heading={t("pages")}>
            {PAGINAS.map((pagina) => (
              <CommandItem key={pagina.href} icon={<Icon name={pagina.icon} />} onSelect={() => ga(pagina.href)}>
                {tNav(pagina.key)}
              </CommandItem>
            ))}
          </CommandGroup>
          {componentsByCategory().map((groep) => (
            <CommandGroup key={groep.category} heading={CATEGORY_KEYS[groep.category] ? tCategory(CATEGORY_KEYS[groep.category]) : groep.category}>
              {groep.items.map((c) => (
                <CommandItem
                  key={c.slug}
                  value={`${c.name} ${c.description}`}
                  icon={<Icon name="layers" />}
                  onSelect={() => ga(`/docs/componenten/${c.slug}`)}
                >
                  {c.name}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
        <CommandFooter>
          <span><Kbd keys={["↑", "↓"]} /> {t("navigate")}</span>
          <span><Kbd keys={["enter"]} /> {t("choose")}</span>
          <span><Kbd keys={["Esc"]} /> {t("close")}</span>
        </CommandFooter>
      </CommandDialog>
    </>
  );
}
