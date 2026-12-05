"use client";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Badge, Button, Icon, PalettePicker, ThemeToggle } from "@projectx/ui";
import { Link, usePathname } from "@/i18n/navigation";
import { DocsNav } from "./docs-nav";
import { DocsSearch } from "./docs-search";
import { LocaleSwitcher } from "./locale-switcher";
import { version } from "../package.json";

export function DocsShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const t = useTranslations("shell");
  const pathname = usePathname();

  // Een andere pagina gekozen: de navigatie (op mobiel een schuifpaneel) gaat dicht.
  React.useEffect(() => setOpen(false), [pathname]);

  // Escape sluit de open navigatie.
  React.useEffect(() => {
    if (!open) return;
    const sluit = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", sluit);
    return () => document.removeEventListener("keydown", sluit);
  }, [open]);

  return (
    <div className="docs-shell">
      <DocsNav open={open} onClose={() => setOpen(false)} />
      {/* Verduistering naast de open navigatie op mobiel; een tik erop sluit ze. */}
      {open && <div className="docs-nav-scrim" aria-hidden="true" onClick={() => setOpen(false)} />}
      <div className="docs-main">
        <header className="docs-topbar">
          <Button
            variant="ghost"
            size="sm"
            className="docs-nav-toggle"
            aria-label={t("openNav")}
            aria-expanded={open}
            icon={<Icon name="menu" />}
            onClick={() => setOpen((value) => !value)}
          />
          <Link href="/docs" className="docs-topbar-title">
            {t("docs")}
          </Link>
          <Badge tone="accent" size="sm" className="docs-topbar-version">
            v{version}
          </Badge>
          <span style={{ flex: 1 }} />
          <DocsSearch />
          <PalettePicker size="sm" className="docs-palette" aria-label={t("palette")} />
          <LocaleSwitcher />
          <ThemeToggle size="sm" />
        </header>
        {children}
      </div>
    </div>
  );
}
