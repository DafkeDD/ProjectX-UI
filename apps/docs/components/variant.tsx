"use client";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Icon, Segmented } from "@projectx/ui";

export type Framework = "react" | "html";
export type StyleKind = "css" | "tailwind";

interface VariantValue {
  framework: Framework;
  style: StyleKind;
  setFramework: (value: Framework) => void;
  setStyle: (value: StyleKind) => void;
}

const VariantContext = React.createContext<VariantValue | null>(null);
const STORAGE_KEY = "docs-variant";

/** Onthoudt welke variant (React/HTML × plain CSS/Tailwind) je bekijkt, over alle pagina's heen. */
export function VariantProvider({ children }: { children: React.ReactNode }) {
  const [framework, setFrameworkState] = React.useState<Framework>("react");
  const [style, setStyleState] = React.useState<StyleKind>("css");

  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved?.framework === "react" || saved?.framework === "html") setFrameworkState(saved.framework);
      if (saved?.style === "css" || saved?.style === "tailwind") setStyleState(saved.style);
    } catch {
      /* localStorage kan geblokkeerd zijn */
    }
  }, []);

  const save = (next: { framework: Framework; style: StyleKind }) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* negeren */
    }
  };

  const value = React.useMemo<VariantValue>(
    () => ({
      framework,
      style,
      setFramework: (next) => {
        setFrameworkState(next);
        save({ framework: next, style });
      },
      setStyle: (next) => {
        setStyleState(next);
        save({ framework, style: next });
      },
    }),
    [framework, style]
  );

  return <VariantContext.Provider value={value}>{children}</VariantContext.Provider>;
}

export function useVariant(): VariantValue {
  const value = React.useContext(VariantContext);
  if (!value) throw new Error("useVariant() vereist een <VariantProvider>.");
  return value;
}

/** De twee keuzes bovenaan een componentpagina. */
export function VariantSwitch() {
  const t = useTranslations("variant");
  const { framework, style, setFramework, setStyle } = useVariant();
  return (
    <div className="docs-variant-switch">
      <Segmented
        size="sm"
        aria-label={t("framework")}
        value={framework}
        onValueChange={(value) => setFramework(value as Framework)}
        options={[
          { value: "react", label: "React / Next.js", icon: <Icon name="code" /> },
          { value: "html", label: "HTML", icon: <Icon name="file" /> },
        ]}
      />
      <Segmented
        size="sm"
        aria-label={t("styling")}
        value={style}
        onValueChange={(value) => setStyle(value as StyleKind)}
        options={[
          { value: "css", label: t("plainCss") },
          { value: "tailwind", label: "Tailwind CSS" },
        ]}
      />
    </div>
  );
}
