"use client";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Badge, Button, Input, Progress, Switch, useTheme } from "@projectx/ui";
import themes from "../../../packages/ui/src/styles/themes.json";

/** Toont elk thema als mini-voorbeeld; met "Gebruiken" zet je het voor de hele site. */
export function ThemeGallery() {
  const t = useTranslations("theming");
  const { palette, setPalette } = useTheme();

  return (
    <div className="docs-theme-grid">
      {themes.map((theme) => (
        <div key={theme.name} data-palette={theme.name} className="docs-theme-card">
          <div className="docs-theme-head">
            <div>
              <div className="docs-theme-name">{theme.label}</div>
              <code className="docs-inline-code">data-palette=&quot;{theme.name}&quot;</code>
            </div>
            {palette === theme.name ? (
              <Badge tone="accent" dot>{t("themesActive")}</Badge>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setPalette(theme.name)}>
                {t("themesUse")}
              </Button>
            )}
          </div>
          <p className="docs-theme-desc">{theme.description}</p>
          <div className="docs-theme-demo">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Button size="sm">Opslaan</Button>
              <Button size="sm" variant="secondary">Annuleren</Button>
              <Badge tone="accent">Nieuw</Badge>
            </div>
            <Input placeholder="naam@voorbeeld.be" aria-label={`Voorbeeldveld ${theme.label}`} />
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Switch defaultChecked aria-label={`Voorbeeldschakelaar ${theme.label}`} />
              <div style={{ flex: 1 }}>
                <Progress value={64} aria-label={`Voortgang ${theme.label}`} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
