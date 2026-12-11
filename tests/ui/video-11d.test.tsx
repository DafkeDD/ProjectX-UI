/** Video-reeks 11, deel D: taakbord. Kanban houdt de focus op een kaart die je met de pijltjes verhuist. */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as KbCss from "../../packages/ui/src/components/kanban";
import * as KbTw from "../../packages/ui/src/tailwind/kanban";

describe.each([
  ["CSS", KbCss],
  ["Tailwind", KbTw],
])("Kanban focus na verhuizen (%s)", (_, M) => {
  const KOLOMMEN = [
    { id: "todo", title: "Te doen" },
    { id: "bezig", title: "Bezig" },
    { id: "klaar", title: "Klaar" },
  ];

  it("ongestuurd: twee keer pijl rechts brengt de kaart naar Klaar, met focus", () => {
    render(<M.Kanban columns={KOLOMMEN} defaultCards={{ todo: [{ id: "a", title: "FAQ schrijven" }], bezig: [], klaar: [] }} />);
    const kaart = () => screen.getByText("FAQ schrijven").closest("article") as HTMLElement;
    kaart().focus();
    fireEvent.keyDown(kaart(), { key: "ArrowRight" });
    expect(document.activeElement).toBe(kaart());
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "ArrowRight" });
    expect(document.activeElement).toBe(kaart());
  });

  it("gestuurd via onMove: focus volgt de kaart ook", () => {
    function Bord() {
      const [kaarten, setKaarten] = React.useState<Record<string, KbCss.KanbanCard[]>>({ todo: [{ id: "a", title: "Logo" }], bezig: [], klaar: [] });
      return (
        <M.Kanban
          columns={KOLOMMEN}
          cards={kaarten}
          onMove={({ cardId, from, to }) =>
            setKaarten((b) => {
              const k = b[from].find((c) => c.id === cardId)!;
              return { ...b, [from]: b[from].filter((c) => c.id !== cardId), [to]: [...b[to], k] };
            })
          }
        />
      );
    }
    render(<Bord />);
    const kaart = () => screen.getByText("Logo").closest("article") as HTMLElement;
    kaart().focus();
    fireEvent.keyDown(kaart(), { key: "ArrowRight" });
    expect(document.activeElement).toBe(kaart());
  });
});
