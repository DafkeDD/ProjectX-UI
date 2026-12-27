"use client";
import { PayCard } from "@projectx/ui";

const kaart = { number: "5555 5555 5555 4444", name: "Zoya Rahman", expiry: "11/29" };

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 22, width: "100%", maxWidth: 760, justifyItems: "center" }}>
      <PayCard number="4242 42" name="" />
      <PayCard {...kaart} cvc="456" flipped tone="red" />
      <PayCard {...kaart} tone="red" status="processing" />
      <PayCard {...kaart} tone="dark" status="approved" />
      <PayCard number="3782 822463 10005" name="Noah Peeters" expiry="04/28" tone="blue" status="declined" />
    </div>
  );
}
