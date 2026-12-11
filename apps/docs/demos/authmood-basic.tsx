"use client";
import { AuthMood, Button, Checkbox, Field, Input, Text, useAuthMood } from "@projectx/ui";

/** Effen landschap: dag of avond, alleen met de themakleuren. */
function Landschap({ avond }: { avond?: boolean }) {
  const mix = (kleur: string, deel: number) => `color-mix(in oklab, ${kleur} ${deel}%, var(--surface))`;
  return (
    <svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" role="presentation">
      <rect width="300" height="420" fill={mix(avond ? "var(--amber)" : "var(--blue)", avond ? 55 : 30)} />
      <circle cx="190" cy={avond ? 190 : 140} r="34" fill={avond ? mix("var(--red)", 80) : mix("var(--amber)", 85)} />
      <path d="M0 250 L70 160 L130 230 L190 150 L260 220 L300 190 V420 H0 Z" fill={mix(avond ? "var(--violet)" : "var(--blue)", avond ? 60 : 45)} />
      <path d="M0 300 Q80 250 150 290 T300 280 V420 H0 Z" fill={mix(avond ? "var(--violet)" : "var(--green)", 85)} />
      <path d="M0 350 Q90 310 170 350 T300 340 V420 H0 Z" fill="var(--sidebar-ink)" />
      <path d="M120 420 Q150 380 140 350 Q135 330 160 315" stroke={avond ? mix("var(--amber)", 90) : "var(--surface)"} strokeWidth="8" fill="none" />
      {[30, 52, 250, 272].map((x) => (
        <path key={x} d={`M${x} 360 l10 -34 l10 34 Z`} fill="var(--sidebar-ink)" />
      ))}
    </svg>
  );
}

function Wissel({ naar, children }: { naar: "signin" | "signup"; children: React.ReactNode }) {
  const mood = useAuthMood();
  return (
    <button type="button" onClick={() => mood?.setMode(naar)} style={{ border: 0, background: "none", padding: 0, color: "var(--accent)", font: "inherit", fontWeight: 650, cursor: "pointer" }}>
      {children}
    </button>
  );
}

export default function Demo() {
  return (
    <AuthMood
      title="Welkom"
      style={{ margin: "0 auto" }}
      media={{ signin: <Landschap />, signup: <Landschap avond /> }}
      signIn={
        <form onSubmit={(e) => e.preventDefault()} style={{ display: "grid", gap: 12 }}>
          <div>
            <Text as="h3" weight="bold" style={{ fontSize: 22, margin: 0 }}>
              Welkom terug!
            </Text>
            <Text variant="small" tone="muted">
              Meld je aan om verder te gaan.
            </Text>
          </div>
          <Field label="E-mailadres">
            <Input type="email" placeholder="naam@bedrijf.be" autoComplete="email" />
          </Field>
          <Field label="Wachtwoord">
            <Input type="password" placeholder="Je wachtwoord" autoComplete="current-password" />
          </Field>
          <Checkbox label="Onthoud mij" />
          <Button type="submit">Aanmelden</Button>
          <Text variant="small" tone="muted" style={{ textAlign: "center" }}>
            Nog geen account? <Wissel naar="signup">Registreer</Wissel>
          </Text>
        </form>
      }
      signUp={
        <form onSubmit={(e) => e.preventDefault()} style={{ display: "grid", gap: 12 }}>
          <div>
            <Text as="h3" weight="bold" style={{ fontSize: 22, margin: 0 }}>
              Account maken
            </Text>
            <Text variant="small" tone="muted">
              Word lid van ons rustige plekje.
            </Text>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Field label="Naam">
              <Input placeholder="Sam" autoComplete="name" />
            </Field>
            <Field label="E-mailadres">
              <Input type="email" placeholder="naam@bedrijf.be" autoComplete="email" />
            </Field>
            <Field label="Wachtwoord">
              <Input type="password" autoComplete="new-password" />
            </Field>
            <Field label="Herhaal">
              <Input type="password" autoComplete="new-password" />
            </Field>
          </div>
          <Checkbox label="Ik ga akkoord met de voorwaarden" />
          <Button type="submit">Account maken</Button>
          <Text variant="small" tone="muted" style={{ textAlign: "center" }}>
            Al een account? <Wissel naar="signin">Meld je aan</Wissel>
          </Text>
        </form>
      }
    />
  );
}
