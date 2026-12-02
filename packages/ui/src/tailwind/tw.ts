/**
 * cn voor de Tailwind-varianten: zelfde API als lib/cn, maar met tailwind-merge,
 * zodat een className van buitenaf de standaardklassen netjes overschrijft
 * (bv. <Button className="h-12"> wint van h-10).
 *
 * tailwind-merge kent onze eigen thema-namen (text-md, text-text-2, rounded-md …)
 * niet vanzelf; die staan hieronder, anders worden ze als conflict gezien.
 */
import { extendTailwindMerge } from "tailwind-merge";
import { cn as join, type ClassValue } from "../lib/cn";

const merge = extendTailwindMerge({
  // Onze text-* zetten geen regelhoogte (zie tailwind.css), dus text-sm mag leading-* niet wegnemen.
  override: { conflictingClassGroups: { "font-size": [] } },
  extend: {
    theme: {
      text: ["xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl"],
      radius: ["xs", "sm", "md", "lg", "xl", "2xl"],
      shadow: ["xs", "sm", "md", "lg", "xl", "ring", "ring-red"],
      color: [
        "accent", "accent-hover", "accent-active", "accent-fg", "accent-tint", "accent-tint-2", "accent-border",
        "bg", "surface", "surface-2", "surface-3", "surface-hover", "border", "border-strong",
        "text", "text-2", "text-3", "text-inv", "overlay",
        "green", "green-tint", "green-border", "amber", "amber-tint", "amber-border",
        "red", "red-tint", "red-border", "blue", "blue-tint", "blue-border",
        "violet", "violet-tint", "violet-border",
        "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6",
      ],
    },
  },
});

export type { ClassValue };

export function cn(...inputs: ClassValue[]): string {
  return merge(join(...inputs));
}
