/** CodeBlock: de kopieerknop heeft een standaard Nederlandse naam, maar die is te vertalen. */
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/code-block";
import * as Tw from "../../packages/ui/src/tailwind/code-block";

afterEach(() => vi.restoreAllMocks());

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("CodeBlock (%s)", (_, C) => {
  it("noemt de kopieerknop standaard in het Nederlands", () => {
    render(<C.CodeBlock code="npm install" />);
    expect(screen.getByRole("button", { name: "Code kopiëren" })).toBeTruthy();
  });

  it("neemt copyLabel en copiedLabel over (voor andere talen)", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<C.CodeBlock code="npm install" copyLabel="Copy code" copiedLabel="Copied" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
    });
    expect(writeText).toHaveBeenCalledWith("npm install");
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
  });
});
