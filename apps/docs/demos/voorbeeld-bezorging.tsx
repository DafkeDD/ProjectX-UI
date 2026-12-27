"use client";
import * as React from "react";
import {
  Badge, Button, Checkbox, FloatField, Icon, PasswordGate, Radio, RadioGroup, Segmented, StepTracker, TinyLoader,
} from "@projectx/ui";

type Scherm = "start" | "login" | "welkom" | "home" | "product" | "mandje" | "onderweg";
type Gerecht = { id: string; naam: string; emoji: string; prijs: number; tekst: string; korting?: number };

const GERECHTEN: Gerecht[] = [
  { id: "pizza", naam: "Margherita", emoji: "🍕", prijs: 12.5, tekst: "San Marzano-tomaat, mozzarella en basilicum op een krokante bodem uit de steenoven.", korting: 20 },
  { id: "sushi", naam: "Zalm-avocado maki", emoji: "🍣", prijs: 14, tekst: "Acht stuks met verse zalm, avocado en sesam.", korting: 20 },
  { id: "burger", naam: "Cheeseburger", emoji: "🍔", prijs: 11, tekst: "Belgisch rund, cheddar, augurk en huisgemaakte saus." },
  { id: "bowl", naam: "Poké bowl", emoji: "🥗", prijs: 13.5, tekst: "Rijst, edamame, mango, komkommer en sesamdressing." },
];
const CATEGORIEEN = [["🍔", "Burgers"], ["🍕", "Pizza"], ["🍣", "Sushi"], ["🥗", "Salade"], ["🍜", "Noedels"], ["🍰", "Dessert"]];
const euro = (n: number) => new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" }).format(n);

function Telefoon({ children, donker }: { children: React.ReactNode; donker?: boolean }) {
  return (
    <div
      style={{
        position: "relative", width: 340, maxWidth: "100%", height: 640, borderRadius: 44, padding: 10, background: "#000",
        boxShadow: "var(--sh-lg)",
      }}
    >
      <div style={{ position: "relative", height: "100%", borderRadius: 34, overflow: "hidden", background: donker ? "color-mix(in oklab, var(--green) 55%, #000)" : "var(--surface)", color: donker ? "#fff" : "var(--text)", transition: "background .4s var(--ease-out)" }}>
        <div style={{ position: "absolute", top: 10, left: "50%", width: 96, height: 26, marginLeft: -48, borderRadius: 20, background: "#000", zIndex: 5 }} />
        {children}
      </div>
    </div>
  );
}

function Scherm({ children, k }: { children: React.ReactNode; k: string }) {
  return (
    <div key={k} style={{ position: "absolute", inset: 0, overflowY: "auto", padding: "48px 18px 18px", display: "flex", flexDirection: "column", gap: 14, animation: "lui-bezorg-in .35s var(--ease-out)" }}>
      <style>{"@keyframes lui-bezorg-in { from { transform: translateX(24px); opacity: 0; } } @media (prefers-reduced-motion: reduce) { @keyframes lui-bezorg-in { from { opacity: 1; } } }"}</style>
      {children}
    </div>
  );
}

function Terug({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" aria-label="Terug" onClick={onClick} style={{ alignSelf: "flex-start", display: "grid", placeItems: "center", width: 34, height: 34, borderRadius: 99, border: "1px solid var(--border)", background: "var(--surface)", color: "var(--text)", cursor: "pointer" }}>
      <Icon name="chevronLeft" size={16} />
    </button>
  );
}

export default function Demo() {
  const [scherm, setScherm] = React.useState<Scherm>("start");
  const [gerecht, setGerecht] = React.useState<Gerecht>(GERECHTEN[0]);
  const [maat, setMaat] = React.useState("normaal");
  const [kaas, setKaas] = React.useState(false);
  const [mandje, setMandje] = React.useState<Record<string, number>>({ burger: 1 });
  const [levering, setLevering] = React.useState("thuis");
  const [stap, setStap] = React.useState(0);

  React.useEffect(() => {
    if (scherm === "start") { const t = setTimeout(() => setScherm("login"), 1600); return () => clearTimeout(t); }
    if (scherm === "welkom") { const t = setTimeout(() => setScherm("home"), 1300); return () => clearTimeout(t); }
    if (scherm === "onderweg" && stap < 3) { const t = setTimeout(() => setStap((s) => s + 1), 1500); return () => clearTimeout(t); }
  }, [scherm, stap]);

  const aantal = Object.values(mandje).reduce((s, n) => s + n, 0);
  const subtotaal = Object.entries(mandje).reduce((s, [id, n]) => s + (GERECHTEN.find((g) => g.id === id)?.prijs ?? 0) * n, 0);
  const kosten = levering === "thuis" ? 2.49 : 0;
  const prijsProduct = gerecht.prijs + (maat === "groot" ? 3 : 0) + (kaas ? 1.5 : 0);
  const zet = (id: string, d: number) => setMandje((m) => { const n = Math.max(0, (m[id] ?? 0) + d); const k = { ...m, [id]: n }; if (!n) delete k[id]; return k; });

  return (
    <div style={{ display: "grid", justifyItems: "center", width: "100%", padding: "6px 0" }}>
      <Telefoon donker={scherm === "start" || scherm === "welkom"}>
        {scherm === "start" ? (
          <Scherm k="start">
            <div style={{ flex: 1, display: "grid", placeItems: "center", alignContent: "center", gap: 10 }}>
              <span style={{ fontSize: 72, animation: "lui-starbtn-pop .8s var(--ease-pop) infinite alternate" }} aria-hidden="true">🛵</span>
              <strong style={{ fontSize: 28 }}>Hap<span style={{ color: "var(--amber)" }}>.</span></strong>
              <TinyLoader variant="wave" tone="current" label="App laden" />
            </div>
          </Scherm>
        ) : null}

        {scherm === "login" ? (
          <Scherm k="login">
            <div style={{ display: "grid", gap: 4, marginTop: 10 }}>
              <span style={{ fontSize: 13, color: "var(--green)", fontWeight: 700 }}>Hap.</span>
              <strong style={{ fontSize: 24, lineHeight: 1.15 }}>Lekker eten,<br />aan je deur.</strong>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); setScherm("welkom"); }} style={{ display: "grid", gap: 12 }} aria-label="Inloggen">
              <FloatField label="E-mail of gsm" defaultValue="alex@dafke.be" />
              <PasswordGate minLength={8} defaultValue="pizza op vrijdag" />
              <Button type="submit" style={{ background: "var(--green)" }}>Inloggen</Button>
            </form>
            <span style={{ fontSize: 12, color: "var(--text-3)", textAlign: "center" }}>Nog geen account? Registreren</span>
          </Scherm>
        ) : null}

        {scherm === "welkom" ? (
          <Scherm k="welkom">
            <div style={{ flex: 1, display: "grid", placeItems: "center", alignContent: "center", gap: 6 }}>
              <span style={{ fontSize: 64 }} aria-hidden="true">🛵</span>
              <span style={{ fontSize: 13, opacity: 0.8 }}>Welkom terug,</span>
              <strong style={{ fontSize: 26 }}>Alex</strong>
            </div>
          </Scherm>
        ) : null}

        {scherm === "home" ? (
          <Scherm k="home">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "grid" }}>
                <small style={{ color: "var(--text-3)", fontSize: 11 }}>Leveren op</small>
                <strong style={{ fontSize: 13 }}><Icon name="mapPin" size={12} /> Veldstraat 12, Gent</strong>
              </div>
              <button type="button" aria-label={`Mandje, ${aantal} items`} onClick={() => setScherm("mandje")} style={{ position: "relative", display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: 99, border: 0, background: "var(--green)", color: "#fff", cursor: "pointer" }}>
                <Icon name="bag" size={16} />
                {aantal ? <span style={{ position: "absolute", top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 99, background: "var(--amber)", color: "#000", fontSize: 11, fontWeight: 700, display: "grid", placeItems: "center" }}>{aantal}</span> : null}
              </button>
            </div>
            <strong style={{ fontSize: 20 }}>Wat eet je vandaag, Alex?</strong>
            <FloatField label="Zoek gerechten of restaurants" type="search" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 4 }}>
              {CATEGORIEEN.map(([e, n]) => (
                <span key={n} style={{ display: "grid", justifyItems: "center", gap: 2, fontSize: 10, color: "var(--text-2)" }}><span style={{ fontSize: 22 }} aria-hidden="true">{e}</span>{n}</span>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 14, borderRadius: 18, background: "var(--green)", color: "#fff" }}>
              <div style={{ flex: 1, display: "grid", gap: 4 }}>
                <strong style={{ fontSize: 16 }}>Gratis levering<br />heel de week</strong>
                <span style={{ fontSize: 11, opacity: 0.85 }}>Code HAPGRATIS</span>
              </div>
              <span style={{ fontSize: 46 }} aria-hidden="true">🛵</span>
            </div>
            <strong style={{ fontSize: 15 }}>Deals van vandaag</strong>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {GERECHTEN.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => { setGerecht(g); setMaat("normaal"); setKaas(false); setScherm("product"); }}
                  style={{ position: "relative", display: "grid", gap: 2, padding: 10, borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface-2)", color: "var(--text)", font: "inherit", textAlign: "left", cursor: "pointer" }}
                >
                  {g.korting ? <span style={{ position: "absolute", top: 8, left: 8 }}><Badge tone="red" size="sm">-{g.korting}%</Badge></span> : null}
                  <span style={{ fontSize: 44, justifySelf: "center" }} aria-hidden="true">{g.emoji}</span>
                  <strong style={{ fontSize: 12.5 }}>{g.naam}</strong>
                  <span style={{ fontSize: 12, color: "var(--text-2)" }}>{euro(g.prijs)}</span>
                </button>
              ))}
            </div>
          </Scherm>
        ) : null}

        {scherm === "product" ? (
          <Scherm k="product">
            <Terug onClick={() => setScherm("home")} />
            <div style={{ display: "grid", placeItems: "center", height: 150, borderRadius: 24, background: "color-mix(in oklab, var(--red) 12%, var(--surface))" }}>
              <span style={{ fontSize: 96, transform: maat === "groot" ? "scale(1.15)" : "scale(1)", transition: "transform .3s var(--ease-pop)" }} aria-hidden="true">{gerecht.emoji}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong style={{ fontSize: 20 }}>{gerecht.naam}</strong>
              <strong style={{ fontSize: 18 }}>{euro(prijsProduct)}</strong>
            </div>
            <span style={{ fontSize: 13, color: "var(--text-2)" }}>{gerecht.tekst}</span>
            <strong style={{ fontSize: 13 }}>Grootte</strong>
            <Segmented block size="sm" value={maat} onValueChange={setMaat} aria-label="Grootte" options={[{ value: "normaal", label: "Normaal" }, { value: "groot", label: "Groot +€ 3" }]} />
            <Checkbox checked={kaas} onChange={(e) => setKaas(e.target.checked)} label="Extra kaas (+€ 1,50)" />
            <div style={{ flex: 1 }} />
            <Button style={{ background: "var(--green)" }} onClick={() => { zet(gerecht.id, 1); setScherm("mandje"); }}>
              In het mandje · {euro(prijsProduct)}
            </Button>
          </Scherm>
        ) : null}

        {scherm === "mandje" ? (
          <Scherm k="mandje">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Terug onClick={() => setScherm("home")} />
              <strong style={{ fontSize: 18 }}>Mijn mandje</strong>
            </div>
            {aantal === 0 ? <span style={{ color: "var(--text-3)", fontSize: 13 }}>Je mandje is leeg.</span> : null}
            <ul aria-label="Mandje" style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 8 }}>
              {Object.entries(mandje).map(([id, n]) => {
                const g = GERECHTEN.find((x) => x.id === id)!;
                return (
                  <li key={id} style={{ display: "flex", alignItems: "center", gap: 10, padding: 8, borderRadius: 14, background: "var(--surface-2)" }}>
                    <span style={{ fontSize: 30 }} aria-hidden="true">{g.emoji}</span>
                    <div style={{ flex: 1, display: "grid" }}><strong style={{ fontSize: 13 }}>{g.naam}</strong><span style={{ fontSize: 12, color: "var(--text-3)" }}>{euro(g.prijs)}</span></div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Button size="sm" variant="secondary" aria-label={`Eén ${g.naam} minder`} onClick={() => zet(id, -1)}><Icon name="minus" size={14} /></Button>
                      <span style={{ minWidth: 16, textAlign: "center", fontWeight: 700 }}>{n}</span>
                      <Button size="sm" variant="secondary" aria-label={`Eén ${g.naam} meer`} onClick={() => zet(id, 1)}><Icon name="plus" size={14} /></Button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <RadioGroup value={levering} onValueChange={setLevering} aria-label="Levering">
              <Radio value="thuis" label="Thuis leveren (€ 2,49)" />
              <Radio value="afhalen" label="Zelf afhalen" />
            </RadioGroup>
            <div style={{ flex: 1 }} />
            <div style={{ display: "grid", gap: 4, fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotaal</span><span>{euro(subtotaal)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Levering</span><span>{euro(kosten)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 16 }}><span>Totaal</span><span>{euro(subtotaal + kosten)}</span></div>
            </div>
            <Button disabled={!aantal} style={{ background: "var(--green)" }} onClick={() => { setStap(0); setScherm("onderweg"); }}>Bestellen · {euro(subtotaal + kosten)}</Button>
          </Scherm>
        ) : null}

        {scherm === "onderweg" ? (
          <Scherm k="onderweg">
            <strong style={{ fontSize: 20 }}>{stap >= 3 ? "Smakelijk!" : "Je eten komt eraan"}</strong>
            <StepTracker
              title="Bestelling #4821"
              current={stap}
              steps={[
                { title: "Bestelling ontvangen", time: "19:02" },
                { title: "In de keuken" },
                { title: "Onderweg met Sam" },
                { title: "Geleverd" },
              ]}
            />
            <Button variant="secondary" onClick={() => { setMandje({}); setScherm("home"); }}>Terug naar start</Button>
          </Scherm>
        ) : null}
      </Telefoon>
    </div>
  );
}
