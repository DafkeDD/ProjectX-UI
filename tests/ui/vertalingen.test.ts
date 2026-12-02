/**
 * Elke vertaling van de docs-site moet een geldig ICU-bericht zijn. Een losse <html>
 * in een tekst gaf INVALID_MESSAGE: UNCLOSED_TAG op de themapagina; in productie
 * valt dat stil terug op de sleutel, dus het moet hier al opvallen.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { IntlMessageFormat } from "intl-messageformat";

const TALEN = ["nl", "fr", "en", "de"] as const;
const map = join(__dirname, "../../apps/docs/messages");

function berichten(obj: unknown, pad = ""): [string, string][] {
  if (typeof obj === "string") return [[pad, obj]];
  if (obj && typeof obj === "object") {
    return Object.entries(obj).flatMap(([k, v]) => berichten(v, pad ? `${pad}.${k}` : k));
  }
  return [];
}

function fouten(tekst: string): string | null {
  try {
    new IntlMessageFormat(tekst, "nl");
    return null;
  } catch (fout) {
    return (fout as Error).message;
  }
}

describe("vertalingen van de docs-site", () => {
  it("herkent een losse <html> als fout (zo zag de bug eruit)", () => {
    expect(fouten("Kies er één met data-palette op <html>.")).not.toBeNull();
    expect(fouten("Kies er één met <code>data-palette</code> op <code>'<'html'>'</code>.")).toBeNull();
  });

  it.each(TALEN)("%s: elk bericht is geldig", (taal) => {
    const json = JSON.parse(readFileSync(join(map, `${taal}.json`), "utf8"));
    const slecht = berichten(json)
      .map(([sleutel, tekst]) => [sleutel, fouten(tekst)] as const)
      .filter(([, fout]) => fout);
    expect(slecht).toEqual([]);
  });

  it.each(TALEN)("%s: geen &lt; of &gt; (die verschijnen letterlijk; gebruik '<'html'>')", (taal) => {
    const json = JSON.parse(readFileSync(join(map, `${taal}.json`), "utf8"));
    const slecht = berichten(json).filter(([, tekst]) => /&(lt|gt);/.test(tekst)).map(([sleutel]) => sleutel);
    expect(slecht).toEqual([]);
  });
});
