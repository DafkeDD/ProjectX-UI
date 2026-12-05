/** Table: met `stack` wordt de tabel op een smalle plek een lijst kaartjes met kolomnamen. */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/table";
import * as Tw from "../../packages/ui/src/tailwind/table";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("Table (%s)", (_, T) => {
  const Tabel = (props: { stack?: boolean }) => (
    <T.Table stack={props.stack} aria-label="Klanten">
      <T.TableHeader>
        <T.TableRow>
          <T.TableHead>Naam</T.TableHead>
          <T.TableHead>Stad</T.TableHead>
        </T.TableRow>
      </T.TableHeader>
      <T.TableBody>
        <T.TableRow>
          <T.TableCell strong>Dafke NV</T.TableCell>
          <T.TableCell label="Stad">Gent</T.TableCell>
        </T.TableRow>
      </T.TableBody>
    </T.Table>
  );

  it("zet de kolomnaam als data-label op de cel", () => {
    render(<Tabel stack />);
    expect(screen.getByRole("cell", { name: "Gent" }).getAttribute("data-label")).toBe("Stad");
    expect(screen.getByRole("cell", { name: "Dafke NV" }).hasAttribute("data-label")).toBe(false);
  });

  it("maakt van de scrollcontainer een container alleen met stack", () => {
    const { container, rerender } = render(<Tabel />);
    const scroll = () => screen.getByRole("table", { name: "Klanten" }).parentElement!;
    expect(scroll().className).not.toMatch(/stackable|container-type/);
    expect(container.querySelector("table")!.className).not.toContain("table-stack");
    rerender(<Tabel stack />);
    expect(scroll().className).toMatch(/lui-table-stackable|\[container-type:inline-size\]/);
    expect(container.querySelector("table")!.className).toContain("table-stack");
  });
});
