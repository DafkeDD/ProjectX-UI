"use client";

import * as React from "react";
import { CheckIcon, CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type HighlightedCode = { raw: string; html: string; title?: string };

export function CodeBlock({ code, className }: { code: HighlightedCode; className?: string }) {
  const [copied, setCopied] = React.useState(false);
  async function copy() {
    await navigator.clipboard.writeText(code.raw);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <div className={cn("overflow-hidden rounded-lg border bg-muted/40", className)}>
      <div className="flex h-10 items-center justify-between border-b px-3">
        <span className="font-mono text-xs text-muted-foreground">{code.title ?? ""}</span>
        <Button variant="ghost" size="sm" onClick={copy} aria-label="Kopieer code">
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Gekopieerd" : "Kopieer"}
        </Button>
      </div>
      <div
        className="max-h-[480px] overflow-auto p-4 [&_pre]:!bg-transparent"
        dangerouslySetInnerHTML={{ __html: code.html }}
      />
    </div>
  );
}
