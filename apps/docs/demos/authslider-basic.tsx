"use client";
import { useState, type FormEvent } from "react";
import { Alert, AuthSlider, Button, Field, Icon, Input, Separator } from "@projectx/ui";

type Fouten = Record<string, string>;

function Sso({ melding }: { melding: (tekst: string) => void }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      <Button type="button" variant="secondary" icon={<Icon name="globe" />} onClick={() => melding("Demo: koppel hier je Google-aanmelding.")}>
        Google
      </Button>
      <Button type="button" variant="secondary" icon={<Icon name="code" />} onClick={() => melding("Demo: koppel hier je GitHub-aanmelding.")}>
        GitHub
      </Button>
    </div>
  );
}

function Kop({ titel, sub }: { titel: string; sub: string }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <h3 style={{ fontSize: 22, fontWeight: 750, letterSpacing: "-0.02em", color: "var(--text)" }}>{titel}</h3>
      <p style={{ fontSize: 13.5, color: "var(--text-2)", marginTop: 4 }}>{sub}</p>
    </div>
  );
}

const leeg = (form: HTMLFormElement, namen: string[]) =>
  Object.fromEntries(namen.filter((n) => !String(new FormData(form).get(n) ?? "").trim()).map((n) => [n, "Dit veld is verplicht"]));

export default function Demo() {
  const [inFout, setInFout] = useState<Fouten>({});
  const [upFout, setUpFout] = useState<Fouten>({});
  const [melding, setMelding] = useState<{ tekst: string; toon: "blue" | "red" } | null>(null);
  const [zien, setZien] = useState(false);

  const aanmelden = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = leeg(e.currentTarget, ["login", "wachtwoord"]);
    setInFout(f);
    setMelding(Object.keys(f).length ? { tekst: "Vul de gemarkeerde velden in.", toon: "red" } : { tekst: "Aangemeld (demo).", toon: "blue" });
  };
  const registreren = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = leeg(e.currentTarget, ["naam", "mail", "nieuw"]);
    if (!f.nieuw && String(new FormData(e.currentTarget).get("nieuw")).length < 8) f.nieuw = "Minstens 8 tekens";
    setUpFout(f);
  };

  const oog = (
    <button
      type="button"
      onClick={() => setZien((z) => !z)}
      aria-label={zien ? "Wachtwoord verbergen" : "Wachtwoord tonen"}
      style={{ display: "grid", placeItems: "center", border: 0, background: "none", color: "var(--text-3)", cursor: "pointer", padding: 0 }}
    >
      <Icon name={zien ? "eyeOff" : "eye"} size={16} />
    </button>
  );

  return (
    <AuthSlider
      badge="Toegang · 01"
      panelFooter="Versleutelde sessie · SSO klaar"
      onModeChange={() => setMelding(null)}
      signIn={
        <form noValidate onSubmit={aanmelden} style={{ display: "grid", gap: 12 }}>
          <Kop titel="Aanmelden" sub="Vul je gegevens in om verder te gaan." />
          <Field label="Gebruikersnaam of e-mail" error={inFout.login}>
            <Input name="login" placeholder="alex.rivera" prefix={<Icon name="user" size={15} />} autoComplete="username" />
          </Field>
          <Field label="Wachtwoord" error={inFout.wachtwoord} labelAction={<a href="#vergeten" style={{ fontSize: 12, color: "var(--accent)" }}>Vergeten?</a>}>
            <Input name="wachtwoord" type={zien ? "text" : "password"} placeholder="Je wachtwoord" prefix={<Icon name="lock" size={15} />} suffix={oog} autoComplete="current-password" />
          </Field>
          <Button type="submit" block iconRight={<Icon name="arrowRight" />}>Aanmelden</Button>
          <Separator label="of verder met" />
          <Sso melding={(tekst) => setMelding({ tekst, toon: "blue" })} />
          {melding && <Alert tone={melding.toon}>{melding.tekst}</Alert>}
        </form>
      }
      signUp={
        <form noValidate onSubmit={registreren} style={{ display: "grid", gap: 12 }}>
          <Kop titel="Account maken" sub="Een account in een paar stappen." />
          <Field label="Volledige naam" error={upFout.naam}>
            <Input name="naam" placeholder="Alex Rivera" prefix={<Icon name="user" size={15} />} autoComplete="name" />
          </Field>
          <Field label="Werkmail" error={upFout.mail}>
            <Input name="mail" type="email" placeholder="alex@studio.be" prefix={<Icon name="mail" size={15} />} autoComplete="email" />
          </Field>
          <Field label="Wachtwoord" error={upFout.nieuw} hint={upFout.nieuw ? undefined : "Minstens 8 tekens"}>
            <Input name="nieuw" type="password" placeholder="••••••••" prefix={<Icon name="lock" size={15} />} autoComplete="new-password" />
          </Field>
          <Button type="submit" block iconRight={<Icon name="arrowRight" />}>Account maken</Button>
        </form>
      }
    />
  );
}
