"use client";
import * as React from "react";
import { Button, Field, Icon, Input, PayCard, formatCardNumber, type PayCardStatus } from "@projectx/ui";

const LIJNEN = [
  { naam: "Jaarabonnement Studio", prijs: 180 },
  { naam: "Extra werkplek", prijs: 18 },
];
const euro = (n: number) => new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" }).format(n);

export default function Demo() {
  const [nummer, setNummer] = React.useState("");
  const [naam, setNaam] = React.useState("");
  const [vervalt, setVervalt] = React.useState("");
  const [cvc, setCvc] = React.useState("");
  const [cvcFocus, setCvcFocus] = React.useState(false);
  const [status, setStatus] = React.useState<PayCardStatus>("idle");
  const [betaald, setBetaald] = React.useState(false);
  const totaal = LIJNEN.reduce((s, l) => s + l.prijs, 0);
  const cijfers = nummer.replace(/\D/g, "");
  const klaarOmTeBetalen = cijfers.length >= 15 && naam.trim() && vervalt.length === 5 && cvc.length >= 3;

  const betaal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!klaarOmTeBetalen) return;
    setStatus("processing");
    await new Promise((r) => setTimeout(r, 1800));
    if (cijfers.endsWith("0002")) { setStatus("declined"); return; }
    setStatus("approved");
    await new Promise((r) => setTimeout(r, 900));
    setBetaald(true);
  };

  if (betaald) {
    return (
      <div style={{ display: "grid", justifyItems: "center", gap: 16, width: "100%", padding: "10px 0" }}>
        <PayCard number={nummer} name={naam} expiry={vervalt} tone="dark" status="approved" texts={{ approved: "" }} style={{ maxWidth: 280, marginBottom: 0 }} />
        <section role="status" style={{ display: "grid", gap: 10, width: "100%", maxWidth: 320, padding: 18, border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)", textAlign: "center" }}>
          <strong style={{ fontSize: 20 }}>{euro(totaal)} betaald</strong>
          <span style={{ fontSize: 13, color: "var(--text-3)" }}>Je abonnement loopt vanaf vandaag. Het betaalbewijs staat in je mailbox.</span>
          <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 12px", margin: "6px 0", fontSize: 12.5, textAlign: "left" }}>
            <dt style={{ color: "var(--text-3)" }}>Kaart</dt><dd style={{ margin: 0, textAlign: "right" }}>•••• {cijfers.slice(-4)}</dd>
            <dt style={{ color: "var(--text-3)" }}>Bestelling</dt><dd style={{ margin: 0, textAlign: "right" }}>PX-48213</dd>
          </dl>
          <Button onClick={() => { setBetaald(false); setStatus("idle"); setNummer(""); setNaam(""); setVervalt(""); setCvc(""); }}>Klaar</Button>
        </section>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 28, width: "100%", alignItems: "start" }}>
      <div style={{ display: "grid", gap: 18, justifyItems: "center" }}>
        <PayCard number={nummer} name={naam} expiry={vervalt} cvc={cvc} flipped={cvcFocus} status={status} tone="red" />
        <div style={{ display: "grid", gap: 6, width: "100%", maxWidth: 340, fontSize: 13.5 }}>
          {LIJNEN.map((l) => (
            <div key={l.naam} style={{ display: "flex", justifyContent: "space-between", color: "var(--text-2)" }}><span>{l.naam}</span><span>{euro(l.prijs)}</span></div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 16, paddingTop: 8, borderTop: "1px solid var(--border)" }}><span>Totaal</span><span>{euro(totaal)}</span></div>
        </div>
      </div>
      <form onSubmit={betaal} style={{ display: "grid", gap: 12 }} aria-label="Betalen met kaart">
        <strong style={{ fontSize: 16 }}>Betalen met kaart</strong>
        <Field label="Kaartnummer">
          <Input inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" value={nummer} onChange={(e) => { setNummer(formatCardNumber(e.target.value)); setStatus("idle"); }} />
        </Field>
        <Field label="Naam op kaart">
          <Input autoComplete="cc-name" value={naam} onChange={(e) => setNaam(e.target.value)} />
        </Field>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Vervaldatum">
            <Input
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/JJ"
              value={vervalt}
              onChange={(e) => {
                const c = e.target.value.replace(/\D/g, "").slice(0, 4);
                setVervalt(c.length > 2 ? `${c.slice(0, 2)}/${c.slice(2)}` : c);
              }}
            />
          </Field>
          <Field label="CVC">
            <Input inputMode="numeric" autoComplete="cc-csc" value={cvc} onFocus={() => setCvcFocus(true)} onBlur={() => setCvcFocus(false)} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} />
          </Field>
        </div>
        <Button type="submit" disabled={!klaarOmTeBetalen || status === "processing"}>
          <Icon name="lock" size={15} /> {status === "processing" ? "Bezig …" : `Betaal ${euro(totaal)}`}
        </Button>
        <span style={{ fontSize: 12, color: "var(--text-3)" }}>Testkaart: 5555 5555 5555 4444. Eindigt het nummer op 0002, dan weigert de bank.</span>
      </form>
    </div>
  );
}
