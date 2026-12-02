"use client";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert, Icon, Segmented } from "@projectx/ui";
import { DEMOS } from "../demos";
import { TW_DEMOS } from "../demos-tw";
import { ToastProvider as TailwindToastProvider } from "@/lib/ui-tailwind";
import { CodeBlock } from "./code-block";
import { useVariant } from "./variant";

export interface PreviewProps {
  demoKey: string;
  /** React-broncode van de demo (zelfde voor plain CSS en Tailwind: de API is gelijk). */
  code: string;
  /** Statisch gerenderde HTML (plain CSS / Tailwind), als die bestaat. */
  html?: { css?: string; tailwind?: string };
  /** Heeft dit component al een Tailwind-versie? */
  hasTailwind?: boolean;
  align?: "center" | "start" | "block";
}

/** Preview — live voorbeeld in de gekozen variant, met de echte code achter een tab. */
export function Preview({ demoKey, code, html, hasTailwind = false, align = "center" }: PreviewProps) {
  const t = useTranslations("preview");
  const tv = useTranslations("variant");
  const { framework, style } = useVariant();
  const [tab, setTab] = React.useState("preview");

  const tailwindMissing = style === "tailwind" && !hasTailwind;
  const markup = framework === "html" ? html?.[style] : undefined;
  const Demo = style === "tailwind" ? TW_DEMOS[demoKey] : DEMOS[demoKey];
  const file = framework === "html" ? `${demoKey}.html` : `demos/${demoKey}.tsx`;

  let stage: React.ReactNode;
  if (tailwindMissing) {
    stage = (
      <Alert tone="amber" icon={<Icon name="clock" size={17} />} title={tv("tailwindSoonTitle")}>
        {tv("tailwindSoon")}
      </Alert>
    );
  } else if (framework === "html") {
    stage = markup ? (
      <div className="docs-html-stage" dangerouslySetInnerHTML={{ __html: markup }} />
    ) : (
      <span style={{ color: "var(--text-3)" }}>{tv("htmlMissing")}</span>
    );
  } else {
    // Tailwind-demo's krijgen hun eigen ToastProvider, zodat toasts ook in Tailwind-stijl verschijnen.
    stage = Demo ? (
      style === "tailwind" ? (
        <TailwindToastProvider>
          <Demo />
        </TailwindToastProvider>
      ) : (
        <Demo />
      )
    ) : <span style={{ color: "var(--text-3)" }}>{t("missing", { key: demoKey })}</span>;
  }

  return (
    <div className="docs-preview">
      <div className="docs-preview-bar">
        <Segmented
          size="sm"
          value={tab}
          onValueChange={setTab}
          options={[
            { value: "preview", label: t("preview"), icon: <Icon name="eye" /> },
            { value: "code", label: t("code"), icon: <Icon name="code" /> },
          ]}
        />
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: 11.5, color: "var(--text-3)", fontFamily: "var(--mono)" }}>{file}</span>
      </div>

      {tab === "preview" ? (
        <div
          className={
            "docs-preview-stage" +
            (align === "start" ? " docs-preview-stage-start" : "") +
            (align === "block" ? " docs-preview-stage-block" : "")
          }
        >
          {stage}
        </div>
      ) : tailwindMissing ? (
        <div className="docs-preview-stage">{stage}</div>
      ) : (
        <CodeBlock code={framework === "html" ? markup ?? "" : code} />
      )}
      {framework === "html" && !tailwindMissing && tab === "preview" && (
        <p className="docs-preview-note">{tv("htmlNote")}</p>
      )}
    </div>
  );
}
