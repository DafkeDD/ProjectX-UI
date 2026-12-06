"use client";
import { CartStepper } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, justifyItems: "center" }}>
      <CartStepper tone="accent" price={12.5} defaultCount={2} />
      <CartStepper tone="green" price={8} max={5} />
      <CartStepper tone="neutral" settleAfter={0} />
    </div>
  );
}
