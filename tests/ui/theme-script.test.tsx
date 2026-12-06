/**
 * ThemeScript in de browser. React 19 waarschuwt "Encountered a script tag while rendering
 * React component" als een <script> client-side gerenderd wordt (bv. de root layout van
 * Next na een taalwissel of een 404). In de browser krijgt het script daarom type="text/plain":
 * dan is het geen uitvoerbaar script meer, en het heeft zijn werk op de server toch al gedaan.
 */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/theme";
import * as Tw from "../../packages/ui/src/tailwind/theme";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("ThemeScript in de browser (%s)", (_, T) => {
  it("rendert als type=text/plain, zonder React-waarschuwing", () => {
    const fout = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(<T.ThemeScript />);
    const script = container.querySelector("script")!;
    expect(script.getAttribute("type")).toBe("text/plain");
    expect(script.innerHTML).toContain("data-theme");
    expect(fout.mock.calls.flat().join(" ")).not.toMatch(/script tag/i);
  });

  it("leest standaard dezelfde sleutel als ThemeProvider (lui-theme)", () => {
    const { container } = render(<T.ThemeScript />);
    expect(container.querySelector("script")!.innerHTML).toContain("localStorage.getItem('lui-theme')");
  });

  it("ThemeProvider bewaart het thema standaard onder lui-theme", () => {
    localStorage.clear();
    function Zet() {
      const { setTheme } = T.useTheme();
      React.useEffect(() => setTheme("dark"), [setTheme]);
      return null;
    }
    render(
      <T.ThemeProvider>
        <Zet />
      </T.ThemeProvider>
    );
    expect(localStorage.getItem("lui-theme")).toBe("dark");
  });
});
