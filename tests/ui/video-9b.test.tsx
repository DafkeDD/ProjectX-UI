/** Video-reeks 9, deel B: Toast laden/bijwerken, BottomNav-stijlen en ProfileCard. */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as ToastCss from "../../packages/ui/src/components/toast";
import * as ToastTw from "../../packages/ui/src/tailwind/toast";
import * as NavCss from "../../packages/ui/src/components/bottom-nav";
import * as NavTw from "../../packages/ui/src/tailwind/bottom-nav";
import * as ProfCss from "../../packages/ui/src/components/profile-card";
import * as ProfTw from "../../packages/ui/src/tailwind/profile-card";

describe.each([
  ["CSS", ToastCss],
  ["Tailwind", ToastTw],
])("Toast laden (%s)", (_, M) => {
  it("toast.promise toont laden en daarna succes", async () => {
    let klaar: () => void = () => {};
    function Knop() {
      const toast = M.useToast();
      return (
        <button onClick={() => toast.promise(new Promise<void>((r) => (klaar = r)), { loading: "Bezig", success: "Gelukt", error: "Mislukt" })}>
          start
        </button>
      );
    }
    render(
      <M.ToastProvider>
        <Knop />
      </M.ToastProvider>
    );
    fireEvent.click(screen.getByText("start"));
    const melding = screen.getByText("Bezig").closest("[role=status]")!;
    expect(melding.getAttribute("aria-busy")).toBe("true");
    await act(async () => klaar());
    expect(screen.getByText("Gelukt")).toBeTruthy();
    expect(screen.getByText("Gelukt").closest("[role=status]")!.hasAttribute("data-loading")).toBe(false);
  });

  it("toast.update past een laadmelding aan", () => {
    let api: ReturnType<typeof M.useToast> | null = null;
    function Vang() {
      api = M.useToast();
      return null;
    }
    render(
      <M.ToastProvider>
        <Vang />
      </M.ToastProvider>
    );
    let id = "";
    act(() => {
      id = api!.loading("Account aanmaken");
    });
    act(() => api!.update(id, { title: "Mislukt", tone: "red" }));
    expect(screen.queryByText("Account aanmaken")).toBeNull();
    expect(screen.getByText("Mislukt")).toBeTruthy();
  });
});

describe.each([
  ["CSS", NavCss],
  ["Tailwind", NavTw],
])("BottomNav-stijlen (%s)", (_, M) => {
  it("zet indicator, floating en een actieknop", () => {
    render(
      <M.BottomNav indicator="expand" floating aria-label="Menu">
        <M.BottomNavItem icon={<span />} active>
          Start
        </M.BottomNavItem>
        <M.BottomNavItem icon={<span />} fab>
          Nieuw
        </M.BottomNavItem>
      </M.BottomNav>
    );
    const nav = screen.getByRole("navigation", { name: "Menu" });
    expect(nav.getAttribute("data-indicator")).toBe("expand");
    expect(nav.hasAttribute("data-floating")).toBe(true);
    expect(screen.getByRole("button", { name: "Nieuw" }).hasAttribute("data-fab")).toBe(true);
    expect(screen.getByRole("button", { name: "Start" }).getAttribute("aria-current")).toBe("page");
  });
});

describe.each([
  ["CSS", ProfCss],
  ["Tailwind", ProfTw],
])("ProfileCard (%s)", (_, M) => {
  it("volgen, cijfers en tabjes", () => {
    render(
      <M.ProfileCard
        name="Joke Wouters"
        handle="@joke"
        verified
        stats={[{ label: "Volgers", value: 12 }]}
        tabs={[
          { id: "a", label: "Ervaring", content: "Lab" },
          { id: "b", label: "Vaardigheden", content: "MLOps" },
        ]}
      />
    );
    expect(screen.getByRole("article", { name: "Joke Wouters" })).toBeTruthy();
    expect(screen.getByText("JW")).toBeTruthy();
    expect(screen.getByText("Geverifieerd")).toBeTruthy();
    const volg = screen.getByRole("button", { name: "Volgen" });
    fireEvent.click(volg);
    expect(screen.getByRole("button", { name: "Volgend" }).getAttribute("aria-pressed")).toBe("true");
    const eerste = screen.getByRole("tab", { name: "Ervaring" });
    fireEvent.keyDown(eerste, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Vaardigheden" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("MLOps");
  });
});
