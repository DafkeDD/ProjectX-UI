/** Select: de gekozen waarde staat in de knop, ook vóór de lijst ooit openging. */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/select";
import * as Tw from "../../packages/ui/src/tailwind/select";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("Select (%s)", (_, S) => {
  const Rol = (props: { defaultValue?: string }) => (
    <S.Select defaultValue={props.defaultValue}>
      <S.SelectTrigger aria-label="Rol">
        <S.SelectValue placeholder="Kies een rol" />
      </S.SelectTrigger>
      <S.SelectContent>
        <S.SelectGroup>
          <S.SelectItem value="verkoper">Verkoper</S.SelectItem>
        </S.SelectGroup>
        <S.SelectItem value="klantsucces">Klantsucces</S.SelectItem>
      </S.SelectContent>
    </S.Select>
  );

  it("toont het label van een defaultValue zonder de lijst te openen", () => {
    render(<Rol defaultValue="klantsucces" />);
    expect(screen.getByRole("combobox", { name: "Rol" }).textContent).toContain("Klantsucces");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("vindt ook items in een groep", () => {
    render(<Rol defaultValue="verkoper" />);
    expect(screen.getByRole("combobox", { name: "Rol" }).textContent).toContain("Verkoper");
  });

  it("toont de placeholder zonder waarde en het nieuwe label na een keuze", async () => {
    render(<Rol />);
    const knop = screen.getByRole("combobox", { name: "Rol" });
    expect(knop.textContent).toContain("Kies een rol");
    fireEvent.click(knop);
    fireEvent.click(await screen.findByRole("option", { name: "Klantsucces" }));
    expect(knop.textContent).toContain("Klantsucces");
  });
});
