/** Avatar: initialen uit een naam, ook met emoji en accenten. */
import { describe, expect, it } from "vitest";
import { initialsFrom } from "../../packages/ui/src/components/avatar";
import { initialsFrom as twInitialsFrom } from "../../packages/ui/src/tailwind/avatar";

describe.each([
  ["CSS", initialsFrom],
  ["Tailwind", twInitialsFrom],
])("Avatar-initialen (%s)", (_, initialen) => {
  it("slaat emoji over en knipt nooit een teken doormidden", () => {
    expect(initialen("Familie 🏡")).toBe("F");
    expect(initialen("Voetbal zondag ⚽")).toBe("VZ");
    expect(initialen("🏡")).toBe("🏡");
    expect(initialen("Élodie Ångström")).toBe("ÉÅ");
  });
});
