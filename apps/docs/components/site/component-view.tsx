"use client";

import * as React from "react";

import { CodeBlock, type HighlightedCode } from "@/components/site/code-block";
import { cn } from "@/lib/utils";
import { examplesCss } from "@/registry/__generated__/examples-css";
import { examples } from "@/registry/examples";

export type Framework = "react" | "html";
export type Style = "tailwind" | "css";
export type VariantKey = `${Framework}-${Style}`;

export type VariantDocs = {
  install?: HighlightedCode;
  setupNote: string;
  files: HighlightedCode[];
  usage: HighlightedCode;
  markup?: string;
};

const STORAGE_KEY = "customui:variant";

function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex w-fit rounded-lg border bg-muted/50 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-md px-3 py-1 text-sm font-medium text-muted-foreground transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
            value === o.value && "bg-background text-foreground shadow-xs",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ComponentView({ name, variants }: { name: string; variants: Record<VariantKey, VariantDocs> }) {
  const [framework, setFramework] = React.useState<Framework>("react");
  const [style, setStyle] = React.useState<Style>("tailwind");
  const [view, setView] = React.useState<"preview" | "code">("preview");

  // Onthoud de keuze over pagina's heen
  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved?.framework) setFramework(saved.framework);
      if (saved?.style) setStyle(saved.style);
    } catch {}
  }, []);
  const persist = (next: { framework: Framework; style: Style }) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const key: VariantKey = `${framework}-${style}`;
  const docs = variants[key];
  const Demo = framework === "react" ? (style === "tailwind" ? examples[name] : examplesCss[name]) : null;

  return (
    <div className="grid gap-10">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="Framework"
          value={framework}
          onChange={(v) => {
            setFramework(v);
            persist({ framework: v, style });
          }}
          options={[
            { value: "react", label: "React / Next.js" },
            { value: "html", label: "HTML" },
          ]}
        />
        <SegmentedControl
          label="Styling"
          value={style}
          onChange={(v) => {
            setStyle(v);
            persist({ framework, style: v });
          }}
          options={[
            { value: "tailwind", label: "Tailwind CSS" },
            { value: "css", label: "Plain CSS" },
          ]}
        />
      </div>

      <section className="grid gap-3">
        <SegmentedControl
          label="Weergave"
          value={view}
          onChange={setView}
          options={[
            { value: "preview", label: "Voorbeeld" },
            { value: "code", label: "Code" },
          ]}
        />
        {view === "preview" ? (
          <div className="flex min-h-[300px] flex-wrap items-center justify-center gap-3 rounded-lg border p-6 md:p-10">
            {Demo ? (
              <Demo key={key} />
            ) : (
              <div
                key={key}
                className="flex w-full flex-wrap items-center justify-center gap-3"
                dangerouslySetInnerHTML={{ __html: docs.markup ?? "" }}
              />
            )}
          </div>
        ) : (
          <CodeBlock code={docs.usage} />
        )}
      </section>

      <section className="grid gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Installatie</h2>
        <p className="text-sm text-muted-foreground">{docs.setupNote}</p>
        {docs.install && <CodeBlock code={docs.install} />}
        {docs.files.length > 0 && (
          <>
            <h3 className="mt-2 font-medium">{docs.install ? "Of handmatig: kopieer deze bestanden" : "Bestanden"}</h3>
            {docs.files.map((f) => (
              <CodeBlock key={f.title} code={f} />
            ))}
          </>
        )}
      </section>
    </div>
  );
}
