"use client";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert, Icon } from "@projectx/ui";
import { CodeBlock } from "./code-block";
import { useVariant } from "./variant";

export interface InstallSectionProps {
  slug: string;
  name: string;
  /** De bestaande uitleg voor React + plain CSS (bestanden, afhankelijkheden). */
  reactCss: React.ReactNode;
  hasTailwind: boolean;
  /** Broncode van de Tailwind-versie, als die bestaat. */
  tailwindSource?: string;
}

/** Installatie-uitleg die meewisselt met de gekozen variant. */
export function InstallSection({ slug, name, reactCss, hasTailwind, tailwindSource }: InstallSectionProps) {
  const t = useTranslations("component");
  const tv = useTranslations("variant");
  const { framework, style } = useVariant();

  let body: React.ReactNode;
  if (framework === "react" && style === "css") {
    body = reactCss;
  } else if (framework === "react") {
    body = hasTailwind ? (
      <>
        <CodeBlock standalone code={`npx projectx-ui add ${slug} --style tailwind`} />
        <p className="docs-p">{tv("installReactTailwind", { name })}</p>
        {tailwindSource && (
          <details>
            <summary className="docs-summary">tailwind/{slug}.tsx</summary>
            <CodeBlock standalone code={tailwindSource} />
          </details>
        )}
      </>
    ) : (
      <Alert tone="amber" icon={<Icon name="clock" size={17} />} title={tv("tailwindSoonTitle")}>
        {tv("tailwindSoon")}
      </Alert>
    );
  } else if (style === "css") {
    body = (
      <>
        <CodeBlock standalone code={`<link rel="stylesheet" href="/projectx-ui.css" />\n<html data-palette="dafkedd" data-theme="light">`} />
        <p className="docs-p">{tv("installHtmlCss")}</p>
      </>
    );
  } else {
    body = (
      <>
        <CodeBlock
          standalone
          code={`/* app.css */\n@import "tailwindcss";\n@import "./tokens.css";\n@import "./themes.css";\n@import "./base.css";\n@import "./tailwind.css";`}
        />
        <p className="docs-p">{tv("installHtmlTailwind")}</p>
      </>
    );
  }

  return (
    <div className="docs-section">
      <h2 className="docs-section-title">{t("install")}</h2>
      {body}
    </div>
  );
}
