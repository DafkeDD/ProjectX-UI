import * as React from "react";

/**
 * Eén React-context per sleutel, gedeeld over alle kopieën van een component.
 * De plain-CSS- en de Tailwind-versie van ThemeProvider en ToastProvider zijn
 * twee aparte modules; zonder dit zou useTheme() uit de ene versie de
 * provider uit de andere niet zien.
 */
const opslag = globalThis as typeof globalThis & { __projectxUiContexts?: Map<string, React.Context<unknown>> };

export function sharedContext<T>(key: string): React.Context<T | null> {
  opslag.__projectxUiContexts ??= new Map();
  let context = opslag.__projectxUiContexts.get(key);
  if (!context) {
    context = React.createContext<unknown>(null);
    opslag.__projectxUiContexts.set(key, context);
  }
  return context as React.Context<T | null>;
}
