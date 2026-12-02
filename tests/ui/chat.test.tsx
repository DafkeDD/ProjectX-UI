/** Chat: gesprekkenlijst, bellen met vinkjes, invoer en smalle weergave, in CSS en Tailwind. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/chat";
import * as Tw from "../../packages/ui/src/tailwind/chat";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("Chat (%s)", (_, C) => {
  const Lijst = (props: { onValueChange?: (v: string) => void }) => (
    <C.ConversationList searchable defaultValue="dana" onValueChange={props.onValueChange}>
      <C.ConversationItem value="dana" name="Dana Whitfield" preview="Tot straks" time="10:03" />
      <C.ConversationItem value="jonah" name="Jonah Kim" preview="Kan je bellen?" time="08:41" unread={2} />
      <C.ConversationItem value="sara" name="Sara Ali" preview="Prijslijst" receipt="read" />
    </C.ConversationList>
  );

  it("toont gesprekken met het actieve gemarkeerd en de ongelezen teller in de naam", () => {
    render(<Lijst />);
    const lijst = screen.getByRole("list", { name: "Gesprekken" });
    expect(within(lijst).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("listitem", { name: "Dana Whitfield" }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("listitem", { name: "Jonah Kim, 2 ongelezen" }).textContent).toContain("2");
    // Vinkjes hebben een tekst voor schermlezers.
    expect(screen.getByRole("listitem", { name: "Sara Ali" }).textContent).toContain("Gelezen");
  });

  it("kiest een gesprek met een klik en wandelt met de pijltjes", () => {
    const onValueChange = vi.fn();
    render(<Lijst onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("listitem", { name: /Jonah Kim/ }));
    expect(onValueChange).toHaveBeenCalledWith("jonah");
    expect(screen.getByRole("listitem", { name: /Jonah Kim/ }).getAttribute("aria-current")).toBe("true");
    screen.getByRole("listitem", { name: "Dana Whitfield" }).focus();
    fireEvent.keyDown(screen.getByRole("list"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("listitem", { name: /Jonah Kim/ }));
    fireEvent.keyDown(screen.getByRole("list"), { key: "ArrowUp" });
    fireEvent.keyDown(screen.getByRole("list"), { key: "ArrowUp" });
    expect(document.activeElement).toBe(screen.getByRole("listitem", { name: "Sara Ali" }));
  });

  it("filtert op naam en voorbeeldtekst en meldt wanneer niets overblijft", () => {
    render(<Lijst />);
    const zoek = screen.getByRole("searchbox", { name: "Gesprekken zoeken…" });
    fireEvent.change(zoek, { target: { value: "bellen" } });
    expect(screen.getAllByRole("listitem").map((item) => item.getAttribute("aria-label"))).toEqual(["Jonah Kim, 2 ongelezen"]);
    fireEvent.change(zoek, { target: { value: "xyz" } });
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.getByText("Geen gesprekken gevonden.")).toBeTruthy();
  });

  it("toont tijd en vinkjes in de bel; vinkjes enkel bij eigen berichten", () => {
    render(
      <C.ChatMessages>
        <C.ChatBubble from="me" time="09:20" receipt="delivered">
          Hallo
        </C.ChatBubble>
        <C.ChatBubble from="them" time="09:21" receipt="read" author="Dana">
          Hoi
        </C.ChatBubble>
      </C.ChatMessages>
    );
    const log = screen.getByRole("log");
    const [mijn, haar] = Array.from(log.querySelectorAll("[data-from]"));
    expect(mijn.getAttribute("data-from")).toBe("me");
    expect(mijn.textContent).toBe("Hallo09:20Afgeleverd");
    expect(haar.textContent).toBe("DanaHoi09:21");
  });

  it("toont een typindicator met een naam", () => {
    render(<C.ChatTyping />);
    expect(screen.getByRole("status", { name: "Typt…" })).toBeTruthy();
  });

  it("verstuurt met Enter, leegt het veld en weigert lege berichten", () => {
    const onSend = vi.fn();
    render(<C.ChatInput onSend={onSend} />);
    const veld = screen.getByRole("textbox", { name: "Typ een bericht" });
    const knop = screen.getByRole("button", { name: "Versturen" }) as HTMLButtonElement;
    expect(knop.disabled).toBe(true);
    fireEvent.change(veld, { target: { value: "  Tot morgen  " } });
    expect(knop.disabled).toBe(false);
    fireEvent.submit(veld.closest("form")!);
    expect(onSend).toHaveBeenCalledWith("Tot morgen");
    expect((veld as HTMLInputElement).value).toBe("");
  });

  it("toont zonder tekst een microfoon wanneer onVoice gezet is", () => {
    const onVoice = vi.fn();
    const onSend = vi.fn();
    render(<C.ChatInput onSend={onSend} onVoice={onVoice} />);
    fireEvent.click(screen.getByRole("button", { name: "Spraakbericht opnemen" }));
    expect(onVoice).toHaveBeenCalledTimes(1);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Hoi" } });
    expect(screen.getByRole("button", { name: "Versturen" })).toBeTruthy();
    expect(onSend).not.toHaveBeenCalled();
  });

  it("geeft look en view door en toont een terugknop", () => {
    const onBack = vi.fn();
    const { container } = render(
      <C.Chat look="messenger" view="conversation">
        <C.ChatPane>
          <C.ChatHeader name="Lien" status="online" onBack={onBack} actions={<C.ChatAction aria-label="Bellen" />} />
        </C.ChatPane>
      </C.Chat>
    );
    const chat = container.firstElementChild!;
    expect(chat.getAttribute("data-look")).toBe("messenger");
    expect(chat.getAttribute("data-view")).toBe("conversation");
    fireEvent.click(screen.getByRole("button", { name: "Terug naar gesprekken" }));
    expect(onBack).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Bellen" })).toBeTruthy();
  });

  it("springt naar het nieuwste bericht", () => {
    const { rerender } = render(
      <C.ChatMessages>
        <C.ChatBubble>Een</C.ChatBubble>
      </C.ChatMessages>
    );
    const log = screen.getByRole("log");
    Object.defineProperty(log, "scrollHeight", { value: 900, configurable: true });
    act(() => {
      rerender(
        <C.ChatMessages>
          <C.ChatBubble>Een</C.ChatBubble>
          <C.ChatBubble>Twee</C.ChatBubble>
        </C.ChatMessages>
      );
    });
    expect(log.scrollTop).toBe(900);
  });

  it.each(["workspace", "community"] as const)("look %s: avatar, naam en tijd in een kop, vervolgberichten zonder", (look) => {
    const { container } = render(
      <C.Chat look={look}>
        <C.ChatMessages>
          <C.ChatBubble author="Eva" time="09:02" avatar={<span data-testid="avatar">EJ</span>}>
            Goeiemorgen
          </C.ChatBubble>
          <C.ChatBubble author="Eva" time="09:02" tail={false} avatar={<span data-testid="avatar">EJ</span>}>
            Nog iets
          </C.ChatBubble>
          <C.ChatBubble from="me" time="09:21" receipt="read">
            Top
          </C.ChatBubble>
        </C.ChatMessages>
      </C.Chat>
    );
    expect(container.firstElementChild!.getAttribute("data-look")).toBe(look);
    const [eerste, tweede, mijn] = Array.from(container.querySelectorAll("[data-from]"));
    // Kop eerst, dan de tekst; de tijd staat niet nog eens in de bel.
    expect(eerste.textContent).toBe("EJEva09:02Goeiemorgen");
    expect(tweede.textContent).toBe("Nog iets");
    expect(screen.getAllByTestId("avatar")).toHaveLength(1);
    expect(mijn.textContent).toBe("09:21GelezenTop");
  });

  it("toont geen avatar in de standaardlook", () => {
    render(
      <C.Chat>
        <C.ChatMessages>
          <C.ChatBubble author="Eva" time="09:02" avatar={<span data-testid="avatar">EJ</span>}>
            Hoi
          </C.ChatBubble>
        </C.ChatMessages>
      </C.Chat>
    );
    expect(screen.queryByTestId("avatar")).toBeNull();
    expect(screen.getByRole("log").textContent).toBe("EvaHoi09:02");
  });

  it("zet een gesprek zonder voorbeeldtekst op één regel, met de teller erbij", () => {
    render(
      <C.ConversationList aria-label="Kanalen">
        <C.ConversationItem value="hulp" name="hulp" unread={2} />
      </C.ConversationList>
    );
    const item = screen.getByRole("listitem", { name: "hulp, 2 ongelezen" });
    expect(item.textContent).toBe("hulp2");
  });

  it("ChatAside is een aanvullende kolom", () => {
    render(
      <C.Chat look="community">
        <C.ChatAside aria-label="Leden">Kobe</C.ChatAside>
      </C.Chat>
    );
    expect(screen.getByRole("complementary", { name: "Leden" }).textContent).toBe("Kobe");
  });
});
