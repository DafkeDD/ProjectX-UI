/** Sneltoetsen op Windows/Linux én Mac: Kbd-labels, CommandTrigger, CommandDialog en SearchField. */
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { isMacPlatform, sneltoetsLabel, toetsLabel } from "../../packages/ui/src/lib/hooks";
import { Kbd } from "../../packages/ui/src/components/kbd";
import { Kbd as TwKbd } from "../../packages/ui/src/tailwind/kbd";
import * as Tw from "../../packages/ui/src/tailwind/command";
import * as Css from "../../packages/ui/src/components/command";
import { SearchField } from "../../packages/ui/src/components/search-field";

function alsMac() {
  vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
}
function alsWindows() {
  vi.spyOn(navigator, "platform", "get").mockReturnValue("Win32");
}

afterEach(() => vi.restoreAllMocks());

describe("platform", () => {
  it("herkent een Mac", () => {
    alsMac();
    expect(isMacPlatform()).toBe(true);
    alsWindows();
    expect(isMacPlatform()).toBe(false);
  });

  it("zet toetsnamen om per platform", () => {
    expect(toetsLabel("mod", true)).toBe("⌘");
    expect(toetsLabel("mod", false)).toBe("Ctrl");
    expect(toetsLabel("shift", true)).toBe("⇧");
    expect(toetsLabel("alt", false)).toBe("Alt");
    expect(toetsLabel("K", true)).toBe("K");
  });

  it("zet een sneltoets als tekst om", () => {
    expect(sneltoetsLabel("Ctrl K", true)).toBe("⌘K");
    expect(sneltoetsLabel("⌘K", false)).toBe("Ctrl K");
    expect(sneltoetsLabel("mod+k", false)).toBe("Ctrl K");
    expect(sneltoetsLabel("/", true)).toBe("/");
  });
});

describe.each([
  ["CSS", Kbd],
  ["Tailwind", TwKbd],
])("Kbd (%s)", (_, K) => {
  it('"mod" is Ctrl op Windows', () => {
    alsWindows();
    const { container } = render(<K keys={["mod", "K"]} />);
    expect(container.textContent).toBe("CtrlK");
  });

  it('"mod" is ⌘ op een Mac', () => {
    alsMac();
    const { container } = render(<K keys={["mod", "shift", "K"]} />);
    expect(container.textContent).toBe("⌘⇧K");
  });
});

const naAnimatie = () => act(() => new Promise((klaar) => setTimeout(klaar, 400)));

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
] as const)("CommandDialog + CommandTrigger (%s)", (_, C) => {
  const { CommandDialog: Dialog, CommandTrigger: Trigger, CommandInput, CommandList, CommandItem } = C as typeof Css;
  function Zoek() {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <Trigger placeholder="Zoeken…" onClick={() => setOpen(true)} />
        <Dialog open={open} onOpenChange={setOpen} aria-label="Zoekvenster">
          <CommandInput placeholder="Zoek…" />
          <CommandList>
            <CommandItem>Facturen</CommandItem>
          </CommandList>
        </Dialog>
      </>
    );
  }

  it("de knop toont ⌘K op een Mac en opent het venster", () => {
    alsMac();
    render(<Zoek />);
    const knop = screen.getByRole("button", { name: /Zoeken/ });
    expect(knop.textContent).toContain("⌘K");
    fireEvent.click(knop);
    expect(screen.getByRole("dialog", { name: "Zoekvenster" })).toBeTruthy();
  });

  it("de knop toont Ctrl K op Windows", () => {
    alsWindows();
    render(<Zoek />);
    expect(screen.getByRole("button", { name: /Zoeken/ }).textContent).toContain("CtrlK");
  });

  it.each([
    ["Ctrl+K", { ctrlKey: true }],
    ["⌘K", { metaKey: true }],
  ])("%s opent en sluit het venster", async (_, toets) => {
    render(<Zoek />);
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => {
      fireEvent.keyDown(document, { key: "k", ...toets });
    });
    expect(screen.getByRole("dialog")).toBeTruthy();
    act(() => {
      fireEvent.keyDown(document, { key: "K", ...toets });
    });
    await naAnimatie();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("K zonder Ctrl of ⌘ doet niets", () => {
    render(<Zoek />);
    fireEvent.keyDown(document, { key: "k" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("SearchField", () => {
  it("toont de sneltoets van het platform", () => {
    alsMac();
    render(<SearchField shortcut="Ctrl K" aria-label="Zoek" />);
    expect(screen.getByText("⌘K")).toBeTruthy();
  });
});

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
] as const)("Command filteren (%s)", (_, C) => {
  const { Command, CommandInput, CommandList, CommandItem } = C as typeof Css;
  it("Enter kiest het eerste zichtbare item na het filteren, niet een verborgen item", () => {
    const gekozen: string[] = [];
    render(
      <Command>
        <CommandInput placeholder="Zoek…" />
        <CommandList>
          {["Introductie", "Spinner", "Dock"].map((naam) => (
            <CommandItem key={naam} value={naam === "Dock" ? "Dock radiaal menu" : naam} onSelect={() => gekozen.push(naam)}>
              {naam}
            </CommandItem>
          ))}
        </CommandList>
      </Command>
    );
    const veld = screen.getByPlaceholderText("Zoek…");
    for (const tekst of ["r", "ra", "radiaal"]) fireEvent.change(veld, { target: { value: tekst } });
    fireEvent.keyDown(veld, { key: "Enter" });
    expect(gekozen).toEqual(["Dock"]);
  });
});
