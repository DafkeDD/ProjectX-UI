/** Video-reeks 9, deel D: SharePanel, CommentThread, PricingCard en slepen in Tree. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import * as TreeCss from "../../packages/ui/src/components/tree";
import * as TreeTw from "../../packages/ui/src/tailwind/tree";
import * as ShareCss from "../../packages/ui/src/components/share-panel";
import * as ShareTw from "../../packages/ui/src/tailwind/share-panel";
import * as ComCss from "../../packages/ui/src/components/comment-thread";
import * as ComTw from "../../packages/ui/src/tailwind/comment-thread";
import * as PriceCss from "../../packages/ui/src/components/pricing-card";
import * as PriceTw from "../../packages/ui/src/tailwind/pricing-card";

describe.each([
  ["CSS", TreeCss],
  ["Tailwind", TreeTw],
])("Tree verplaatsen (%s)", (_, M) => {
  const boom = (onMove: (s: string, t: string) => void) =>
    render(
      <M.Tree aria-label="Bestanden" onMove={onMove} defaultExpanded={["src"]}>
        <M.TreeItem value="public" label="public" folder />
        <M.TreeItem value="src" label="src">
          <M.TreeItem value="app" label="App.tsx" />
        </M.TreeItem>
        <M.TreeItem value="main" label="main.tsx" />
      </M.Tree>,
    );
  const rij = (c: HTMLElement, v: string) => c.querySelector(`[data-tree-value="${v}"]`) as HTMLElement;

  it("knipt met Ctrl+X en plakt met Ctrl+V in een map", () => {
    const onMove = vi.fn();
    const { container } = boom(onMove);
    fireEvent.keyDown(rij(container, "main"), { key: "x", ctrlKey: true });
    expect(rij(container, "main").hasAttribute("data-cut")).toBe(true);
    expect(screen.getByRole("status").textContent).toContain("main.tsx");
    // Een bestand is geen map: plakken doet niets.
    fireEvent.keyDown(rij(container, "app"), { key: "v", ctrlKey: true });
    expect(onMove).not.toHaveBeenCalled();
    fireEvent.keyDown(rij(container, "public"), { key: "v", metaKey: true });
    expect(onMove).toHaveBeenCalledWith("main", "public");
  });

  it("Escape annuleert het knippen, een map kan niet in zichzelf", () => {
    const onMove = vi.fn();
    const { container } = boom(onMove);
    fireEvent.keyDown(rij(container, "src"), { key: "x", ctrlKey: true });
    fireEvent.keyDown(rij(container, "src"), { key: "v", ctrlKey: true });
    expect(onMove).not.toHaveBeenCalled();
    fireEvent.keyDown(rij(container, "src"), { key: "Escape" });
    expect(rij(container, "src").hasAttribute("data-cut")).toBe(false);
  });

  it("verplaatst met slepen en neerzetten", () => {
    const onMove = vi.fn();
    const { container } = boom(onMove);
    const dataTransfer = { setData: vi.fn(), getData: () => "app", effectAllowed: "", dropEffect: "" };
    expect(rij(container, "app").getAttribute("draggable")).toBe("true");
    fireEvent.dragStart(rij(container, "app"), { dataTransfer });
    expect(rij(container, "app").hasAttribute("data-dragging")).toBe(true);
    fireEvent.dragOver(rij(container, "public"), { dataTransfer });
    expect(rij(container, "public").hasAttribute("data-drop")).toBe(true);
    fireEvent.drop(rij(container, "public"), { dataTransfer });
    expect(onMove).toHaveBeenCalledWith("app", "public");
  });

  it("zonder onMove kan er niet gesleept worden", () => {
    const { container } = render(
      <M.Tree aria-label="Bestanden">
        <M.TreeItem value="a" label="a" />
      </M.Tree>,
    );
    expect(rij(container, "a").hasAttribute("draggable")).toBe(false);
  });
});

const MENSEN = [
  { id: "an", name: "An Peeters", email: "an@dafke.be" },
  { id: "bram", name: "Bram Maes", email: "bram@dafke.be" },
];

describe.each([
  ["CSS", ShareCss],
  ["Tailwind", ShareTw],
])("SharePanel (%s)", (_, M) => {
  function Proef() {
    const [leden, setLeden] = React.useState<ShareCss.ShareMember[]>([]);
    const [rol, setRol] = React.useState("none");
    return <M.SharePanel members={leden} onMembersChange={setLeden} people={MENSEN} link="https://dafke.be/d/1" linkRole={rol} onLinkRoleChange={setRol} />;
  }

  it("zoekt, voegt toe met Enter, wijzigt de rol en verwijdert", () => {
    render(<Proef />);
    const zoek = screen.getByRole("combobox", { name: "Naam of e-mailadres" });
    fireEvent.change(zoek, { target: { value: "bram" } });
    expect(screen.getByRole("option", { name: /Bram Maes/ })).toBeTruthy();
    fireEvent.keyDown(zoek, { key: "Enter" });
    expect(screen.queryByRole("listbox")).toBeNull();
    const rol = screen.getByRole("combobox", { name: "Rol van Bram Maes" }) as HTMLSelectElement;
    expect(rol.value).toBe("read");
    fireEvent.change(rol, { target: { value: "write" } });
    expect((screen.getByRole("combobox", { name: "Rol van Bram Maes" }) as HTMLSelectElement).value).toBe("write");
    // Wie al toegang heeft, komt niet meer in de voorstellen.
    fireEvent.change(zoek, { target: { value: "dafke" } });
    expect(within(screen.getByRole("listbox")).getAllByRole("option").map((o) => o.textContent)).toEqual([expect.stringContaining("An Peeters")]);
    fireEvent.click(screen.getByRole("button", { name: "Verwijderen: Bram Maes" }));
    expect(screen.queryByRole("combobox", { name: "Rol van Bram Maes" })).toBeNull();
  });

  it("kiest de toegang voor de link en kopieert", async () => {
    render(<Proef />);
    const link = screen.getByRole("combobox", { name: "Iedereen met de link" }) as HTMLSelectElement;
    expect(Array.from(link.options).map((o) => o.value)).toEqual(["none", "read", "write"]);
    fireEvent.change(link, { target: { value: "read" } });
    expect(link.value).toBe("read");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Kopiëren" })));
    expect(screen.getByRole("button", { name: "Gekopieerd" })).toBeTruthy();
  });
});

describe.each([
  ["CSS", ComCss],
  ["Tailwind", ComTw],
])("CommentThread (%s)", (_, M) => {
  function Proef() {
    const [lijst, setLijst] = React.useState<ComCss.CommentItem[]>([{ id: "1", author: "Lena Claes", time: "5 dagen geleden", text: "Mooi werk!" }]);
    return <M.CommentThread comments={lijst} user={{ name: "Sam Wouters" }} onSubmit={(t) => setLijst((l) => [{ id: String(l.length + 1), author: "Sam Wouters", text: t }, ...l])} />;
  }

  it("verstuurt met de knop en met Ctrl+Enter, Wissen maakt leeg", () => {
    const { container } = render(<Proef />);
    expect(screen.getByRole("region", { name: "Reacties" })).toBeTruthy();
    const vak = screen.getByLabelText("Schrijf een reactie…") as HTMLTextAreaElement;
    expect((screen.getByRole("button", { name: "Reageren" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(vak, { target: { value: "  Eerste  " } });
    fireEvent.click(screen.getByRole("button", { name: "Reageren" }));
    expect(vak.value).toBe("");
    fireEvent.change(vak, { target: { value: "Tweede" } });
    fireEvent.keyDown(vak, { key: "Enter", ctrlKey: true });
    fireEvent.change(vak, { target: { value: "weg" } });
    fireEvent.click(screen.getByRole("button", { name: "Wissen" }));
    expect(vak.value).toBe("");
    const items = container.querySelectorAll(".lui-comment, li");
    const teksten = Array.from(items).map((li) => li.textContent);
    expect(teksten[0]).toContain("Tweede");
    expect(teksten[1]).toContain("Eerste");
    expect(items[0]!.hasAttribute("data-new")).toBe(true);
    expect(items[2]!.hasAttribute("data-new")).toBe(false);
  });

  it("zonder onSubmit is er geen tekstvak", () => {
    render(<M.CommentThread comments={[]} />);
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe.each([
  ["CSS", PriceCss],
  ["Tailwind", PriceTw],
])("PricingCard (%s)", (_, M) => {
  it("toont naam, prijs, kenmerken en de uitgelichte kaart", () => {
    render(
      <M.PricingGrid>
        <M.PricingCard name="Basis" price="€ 54,99" period="/ maand" features={["Basistoegang"]} />
        <M.PricingCard name="Zakelijk" price="€ 89,99" featured badge="Populair" features={["Alles van Basis", "Rapporten"]} action={<button>Starten</button>} />
      </M.PricingGrid>,
    );
    const kaart = screen.getByRole("article", { name: "Zakelijk" });
    expect(kaart.hasAttribute("data-featured")).toBe(true);
    expect(screen.getByRole("article", { name: "Basis" }).hasAttribute("data-featured")).toBe(false);
    expect(kaart.textContent).toContain("Populair");
    expect(kaart.textContent).toContain("€ 89,99");
    expect(kaart.querySelectorAll("li")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Starten" })).toBeTruthy();
  });
});
