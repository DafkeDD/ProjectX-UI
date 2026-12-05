"use client";
import { PlanCheckout } from "@projectx/ui";

export default function Demo() {
  return (
    <PlanCheckout
      plan="Team"
      amount={49}
      period="per maand"
      features={["Tot 10 gebruikers", "Gedeelde werkruimtes"]}
      method={{ brand: "Mastercard", last4: "0005" }}
      minDuration={1200}
      onPay={() => false}
    />
  );
}
