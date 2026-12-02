import { codeToHtml } from "shiki";

export type Lang = "tsx" | "css" | "html" | "bash" | "json";

export async function highlight(code: string, lang: Lang) {
  return codeToHtml(code.trimEnd(), {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  });
}
