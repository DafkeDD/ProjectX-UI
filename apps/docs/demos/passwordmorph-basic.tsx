"use client";
import { PasswordMorph } from "@projectx/ui";

export default function Demo() {
  return (
    <PasswordMorph
      onVerify={(code) => new Promise<boolean>((r) => setTimeout(() => r(code === "123456"), 700))}
    />
  );
}
