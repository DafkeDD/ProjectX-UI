/** AvatarUpload: een foto kiezen, met en zonder prepareFile (bv. HEIC eerst omzetten). */
import * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AvatarUpload as CssUpload } from "../../packages/ui/src/components/avatar-upload";
import { AvatarUpload as TwUpload } from "../../packages/ui/src/tailwind/avatar-upload";
import { toSquareDataUrl } from "../../packages/ui/src/lib/image";

// jsdom kan geen afbeeldingen openen: het bijsnijden zelf wordt nagebootst.
vi.mock("../../packages/ui/src/lib/image", () => ({ toSquareDataUrl: vi.fn() }));

const heic = new File(["heic"], "foto.heic", { type: "" });
const jpeg = new File(["jpeg"], "foto.jpg", { type: "image/jpeg" });
const png = new File(["png"], "foto.png", { type: "image/png" });

function kies(container: HTMLElement, file: File) {
  fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [file] } });
}

/** Een belofte die de test zelf afrondt. */
function uitgesteld<T>() {
  let klaar!: (waarde: T) => void;
  let mislukt!: (fout: unknown) => void;
  const belofte = new Promise<T>((resolve, reject) => {
    klaar = resolve;
    mislukt = reject;
  });
  return { belofte, klaar, mislukt };
}

describe.each([
  ["CSS", CssUpload],
  ["Tailwind", TwUpload],
] as const)("AvatarUpload (%s)", (_stijl, AvatarUpload) => {
  beforeEach(() => {
    vi.mocked(toSquareDataUrl).mockReset();
    vi.mocked(toSquareDataUrl).mockImplementation(async (file) => {
      if (!file.type.startsWith("image/")) throw new Error("Geen afbeelding");
      return `data:${file.name}`;
    });
  });

  it("geeft de gekozen foto door zoals ze is zonder prepareFile", async () => {
    const onChange = vi.fn();
    const { container } = render(<AvatarUpload onChange={onChange} outputSize={200} />);
    kies(container, png);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("data:foto.png"));
    expect(toSquareDataUrl).toHaveBeenCalledWith(png, { size: 200 });
  });

  it("laat prepareFile het bestand eerst omzetten", async () => {
    const onChange = vi.fn();
    const onError = vi.fn();
    const prepareFile = vi.fn(async () => jpeg);
    const { container } = render(<AvatarUpload onChange={onChange} onError={onError} prepareFile={prepareFile} />);
    kies(container, heic);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("data:foto.jpg"));
    expect(prepareFile).toHaveBeenCalledWith(heic);
    expect(onError).not.toHaveBeenCalled();
  });

  it("aanvaardt ook een prepareFile die meteen een bestand teruggeeft", async () => {
    const onChange = vi.fn();
    const { container } = render(<AvatarUpload onChange={onChange} prepareFile={() => jpeg} />);
    kies(container, heic);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("data:foto.jpg"));
  });

  it("meldt een mislukte omzetting via onError", async () => {
    const onChange = vi.fn();
    const onError = vi.fn();
    const { container } = render(
      <AvatarUpload onChange={onChange} onError={onError} prepareFile={() => Promise.reject(new Error("Beschadigd"))} />
    );
    kies(container, heic);
    await waitFor(() => expect(onError).toHaveBeenCalledWith("Beschadigd"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("is aria-busy zolang de foto omgezet wordt", async () => {
    const omzetting = uitgesteld<File>();
    const { container } = render(<AvatarUpload data-testid="upload" prepareFile={() => omzetting.belofte} />);
    expect(screen.getByTestId("upload").getAttribute("aria-busy")).toBeNull();
    kies(container, heic);
    expect(screen.getByTestId("upload").getAttribute("aria-busy")).toBe("true");
    await act(async () => omzetting.klaar(jpeg));
    expect(screen.getByTestId("upload").getAttribute("aria-busy")).toBeNull();
  });

  it("houdt de laatste keuze: een tragere eerdere omzetting telt niet meer", async () => {
    const traag = uitgesteld<File>();
    const onChange = vi.fn();
    const { container } = render(
      <AvatarUpload onChange={onChange} prepareFile={(file) => (file === heic ? traag.belofte : file)} />
    );
    kies(container, heic);
    kies(container, png);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("data:foto.png"));
    await act(async () => traag.klaar(jpeg));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("verwijderen tijdens het omzetten wint: de foto komt niet terug en er is geen foutmelding", async () => {
    const traag = uitgesteld<File>();
    const onChange = vi.fn();
    const onError = vi.fn();
    const { container } = render(
      <AvatarUpload value="data:oud" onChange={onChange} onError={onError} prepareFile={() => traag.belofte} />
    );
    kies(container, heic);
    fireEvent.click(screen.getByRole("button", { name: "Verwijderen" }));
    await act(async () => traag.mislukt(new Error("Beschadigd")));
    expect(onChange.mock.calls).toEqual([[null]]);
    expect(onError).not.toHaveBeenCalled();
  });
});
