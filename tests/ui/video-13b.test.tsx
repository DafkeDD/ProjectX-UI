/** Video-reeks 13, deel B: JellySlider, PasswordGate, PasswordMorph en UploadBuddy. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as JsCss from "../../packages/ui/src/components/jelly-slider";
import * as JsTw from "../../packages/ui/src/tailwind/jelly-slider";
import * as PgCss from "../../packages/ui/src/components/password-gate";
import * as PgTw from "../../packages/ui/src/tailwind/password-gate";
import * as PmCss from "../../packages/ui/src/components/password-morph";
import * as PmTw from "../../packages/ui/src/tailwind/password-morph";
import * as UbCss from "../../packages/ui/src/components/upload-buddy";
import * as UbTw from "../../packages/ui/src/tailwind/upload-buddy";

describe.each([["CSS", JsCss], ["Tailwind", JsTw]])("JellySlider (%s)", (_, M) => {
  it("is een gewone schuif met waarde-tekst", () => {
    const onValueChange = vi.fn();
    render(<M.JellySlider label="Helderheid" defaultValue={48} onValueChange={onValueChange} />);
    const s = screen.getByRole("slider", { name: "Helderheid" });
    expect(s.getAttribute("aria-valuetext")).toBe("48%");
    fireEvent.change(s, { target: { value: "85" } });
    expect(onValueChange).toHaveBeenLastCalledWith(85);
    expect(s.getAttribute("aria-valuetext")).toBe("85%");
    expect(s.closest("[data-end]")).toBeTruthy();
  });
});

describe("evaluatePassword", () => {
  it("lengte wint van tekens", () => {
    const e = PgCss.evaluatePassword;
    expect(e("")).toBe("empty");
    expect(e("Ab1!")).toBe("short");
    expect(e("welkom123")).toBe("common");
    expect(e("aaaaaaaaaaaaaaaaaa")).toBe("common");
    expect(e("korte zin")).toBe("weak");
    expect(e("paars fiets onder brug")).toBe("strong");
    expect(PgTw.evaluatePassword("paars fiets onder brug")).toBe("strong");
  });
});

describe.each([["CSS", PgCss], ["Tailwind", PgTw]])("PasswordGate (%s)", (_, M) => {
  function Formulier({ onSubmit, onReject }: { onSubmit: () => void; onReject: (v: string) => void }) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <M.PasswordGate onReject={onReject} />
        <button type="submit">Maak</button>
      </form>
    );
  }
  it("gooit een zwak wachtwoord eruit en houdt het formulier tegen", () => {
    const onSubmit = vi.fn();
    const onReject = vi.fn();
    render(<Formulier onSubmit={onSubmit} onReject={onReject} />);
    const veld = screen.getByLabelText("Wachtwoord") as HTMLInputElement;
    fireEvent.change(veld, { target: { value: "welkom123" } });
    fireEvent.submit(veld.form!);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith("common", "welkom123");
    expect(veld.value).toBe("");
    expect(veld.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText(/Eruit gegooid/)).toBeTruthy();
  });
  it("laat een sterk wachtwoord door", () => {
    const onSubmit = vi.fn();
    render(<Formulier onSubmit={onSubmit} onReject={vi.fn()} />);
    const veld = screen.getByLabelText("Wachtwoord") as HTMLInputElement;
    fireEvent.change(veld, { target: { value: "paars fiets onder brug" } });
    expect(screen.getByText("Sterk. Lang wint van slim.")).toBeTruthy();
    fireEvent.submit(veld.form!);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
  it("oogje toont het wachtwoord", () => {
    render(<M.PasswordGate />);
    fireEvent.click(screen.getByRole("button", { name: "Wachtwoord tonen" }));
    expect(screen.getByLabelText("Wachtwoord").getAttribute("type")).toBe("text");
  });
});

describe.each([["CSS", PmCss], ["Tailwind", PmTw]])("PasswordMorph (%s)", (_, M) => {
  it("gaat van wachtwoord naar code naar geverifieerd", async () => {
    const onVerify = vi.fn((c: string) => c === "123456");
    render(<M.PasswordMorph onVerify={onVerify} />);
    fireEvent.change(screen.getByLabelText("Wachtwoord"), { target: { value: "geheim" } });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Doorgaan" })); });
    const code = await screen.findByLabelText("Verificatiecode");
    await act(async () => { fireEvent.change(code, { target: { value: "111111" } }); });
    expect(await screen.findByText("Die code klopt niet. Probeer opnieuw.")).toBeTruthy();
    await act(async () => { fireEvent.change(screen.getByLabelText("Verificatiecode"), { target: { value: "12a3456" } }); });
    expect(onVerify).toHaveBeenLastCalledWith("123456");
    expect((await screen.findByRole("status")).textContent).toContain("Geverifieerd");
  });
  it("fout wachtwoord blijft op stap 1", async () => {
    render(<M.PasswordMorph onPasswordSubmit={() => false} />);
    fireEvent.change(screen.getByLabelText("Wachtwoord"), { target: { value: "fout" } });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Doorgaan" })); });
    expect(screen.getByText("Dat wachtwoord klopt niet.")).toBeTruthy();
    expect(screen.queryByLabelText("Verificatiecode")).toBeNull();
  });
});

describe.each([["CSS", UbCss], ["Tailwind", UbTw]])("UploadBuddy (%s)", (_, M) => {
  it("eet het bestand op, toont voortgang en meldt klaar", async () => {
    vi.useFakeTimers();
    let geef: (d: number) => void = () => {};
    let klaar: () => void = () => {};
    const onUploaded = vi.fn();
    const { container } = render(
      <M.UploadBuddy onUploaded={onUploaded} onUpload={(_f, v) => new Promise<void>((r) => { geef = v; klaar = r; })} />
    );
    const zone = container.firstElementChild as HTMLElement;
    const f = new File(["x".repeat(2000)], "Sample.pdf", { type: "application/pdf" });
    fireEvent.dragOver(zone, { dataTransfer: { files: [f] } });
    expect(zone.getAttribute("data-state")).toBe("hungry");
    expect(screen.getByText("Laat los, ik heb honger!")).toBeTruthy();
    fireEvent.drop(zone, { dataTransfer: { files: [f] } });
    expect(zone.getAttribute("data-state")).toBe("eating");
    await act(async () => { vi.advanceTimersByTime(500); });
    const balk = screen.getByRole("progressbar");
    act(() => geef(0.4));
    expect(balk.getAttribute("aria-valuenow")).toBe("40");
    await act(async () => { klaar(); });
    vi.useRealTimers();
    expect(zone.getAttribute("data-state")).toBe("done");
    expect(onUploaded).toHaveBeenCalledWith(f);
    fireEvent.click(screen.getByRole("button", { name: "Nog een uploaden" }));
    expect(zone.getAttribute("data-state")).toBe("idle");
  });
});
