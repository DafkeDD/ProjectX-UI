// @vitest-environment node
/** ThemeScript op de server: een gewoon uitvoerbaar script, zodat het thema vóór de eerste paint staat. */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as Css from "../../packages/ui/src/components/theme";
import * as Tw from "../../packages/ui/src/tailwind/theme";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("ThemeScript op de server (%s)", (_, T) => {
  it("rendert zonder type, dus de browser voert het meteen uit", () => {
    const html = renderToStaticMarkup(<T.ThemeScript defaultPalette="bos" />);
    expect(html.startsWith("<script>")).toBe(true);
    expect(html).toContain("'bos'");
  });
});
