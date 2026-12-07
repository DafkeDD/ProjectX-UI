"use client";
import { useMemo, useState } from "react";
import {
  AppMain, AppShell, Avatar, AvatarGroup, Badge, Button, Card, Chip, Content, DatePriceStrip, DotMap, Field, Icon, Input,
  PageHeader, PALETTES, Segmented, Sidebar, SidebarBrand, SidebarExpandedOnly, SidebarFooter, SidebarItem, SidebarNav,
  SidebarSection, SidebarTrigger, Slider, Sparkline, Switch, Tabs, TabsContent, TabsList, TabsTrigger, useTheme,
  type DatePriceItem, type DotMapPoint, type Palette,
} from "@projectx/ui";

type Scherm = "dashboard" | "vluchten" | "portefeuille" | "instellingen";
type Stops = "rechtstreeks" | "een" | "meer";

const STAD: Record<string, DotMapPoint & { code: string; naam: string }> = {
  BRU: { code: "BRU", naam: "Brussel", lon: 4.4, lat: 50.8, label: "Brussel" },
  BOM: { code: "BOM", naam: "Mumbai", lon: 72.9, lat: 19.1, label: "Mumbai" },
};

const VLUCHTEN: Array<{ id: string; maatschappij: string; vertrek: string; aankomst: string; plusDag?: boolean; duur: string; stops: Stops; prijs: number }> = [
  { id: "a", maatschappij: "Umbra Air", vertrek: "09:40", aankomst: "22:28", duur: "8u 18m", stops: "rechtstreeks", prijs: 932 },
  { id: "b", maatschappij: "Corvia", vertrek: "13:05", aankomst: "03:53", plusDag: true, duur: "9u 18m", stops: "rechtstreeks", prijs: 947 },
  { id: "c", maatschappij: "Zephra", vertrek: "07:15", aankomst: "23:40", duur: "12u 55m", stops: "een", prijs: 689 },
  { id: "d", maatschappij: "Nordwind", vertrek: "18:30", aankomst: "11:05", plusDag: true, duur: "13u 05m", stops: "een", prijs: 612 },
  { id: "e", maatschappij: "Halcyon", vertrek: "06:00", aankomst: "04:20", plusDag: true, duur: "18u 50m", stops: "meer", prijs: 566 },
  { id: "f", maatschappij: "Umbra Air", vertrek: "21:50", aankomst: "11:35", plusDag: true, duur: "10u 15m", stops: "rechtstreeks", prijs: 1026 },
];

const STOPS: Record<Stops, string> = { rechtstreeks: "Rechtstreeks", een: "1 tussenstop", meer: "2+ tussenstops" };
const DAGEN: DatePriceItem[] = [
  { value: "17", label: "do 17", price: 673 },
  { value: "18", label: "vr 18", price: 599 },
  { value: "19", label: "za 19", price: 691 },
  { value: "20", label: "zo 20", price: 674 },
  { value: "21", label: "ma 21", price: 566 },
  { value: "22", label: "di 22", price: null },
  { value: "23", label: "wo 23", price: 612 },
];

const euro = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const euroCent = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" });

/** Donker paneel in de kleur van de zijbalk; blijft donker in elk thema. */
const inkt = {
  background: "var(--sidebar-ink)",
  color: "var(--sidebar-ink-text)",
  border: "1px solid var(--sidebar-ink-border)",
  borderRadius: "var(--r-xl)",
} as const;

const label = { fontSize: 10.5, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase" } as const;

function Zoekbalk({ onZoek }: { onZoek: () => void }) {
  const [van, setVan] = useState("Brussel (BRU)");
  const [naar, setNaar] = useState("Mumbai (BOM)");
  const [draai, setDraai] = useState(0);
  const [soort, setSoort] = useState("enkel");
  const [klasse, setKlasse] = useState("eco");
  return (
    <Card style={{ display: "grid", gap: 10, padding: 14, borderRadius: "var(--r-xl)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <div style={{ flex: "2 1 300px", display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)", gap: 6, alignItems: "center", minWidth: 0 }}>
          <Input aria-label="Van" value={van} onChange={(e) => setVan(e.target.value)} prefix={<Icon name="mapPin" size={15} />} />
          <Button
            variant="primary"
            iconOnly
            aria-label="Van en naar omwisselen"
            onClick={() => {
              setVan(naar);
              setNaar(van);
              setDraai((d) => d + 180);
            }}
            style={{ width: 34, height: 34, borderRadius: "var(--r-full)", transform: `rotate(${draai}deg)`, transition: "transform var(--dur-slow) var(--ease-pop)" }}
          >
            <Icon name="repeat" size={15} />
          </Button>
          <Input aria-label="Naar" value={naar} onChange={(e) => setNaar(e.target.value)} prefix={<Icon name="mapPin" size={15} />} />
        </div>
        <div style={{ flex: "1 1 150px", minWidth: 0 }}>
          <Input aria-label="Vertrekdatum" defaultValue="18 dec 2026" prefix={<Icon name="calendar" size={15} />} />
        </div>
        <div style={{ flex: "1 1 150px", minWidth: 0 }}>
          <Input aria-label="Reizigers" defaultValue="2 reizigers" prefix={<Icon name="users" size={15} />} />
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <Segmented
          aria-label="Soort reis"
          value={soort}
          onValueChange={setSoort}
          options={[
            { value: "enkel", label: "Enkel" },
            { value: "retour", label: "Retour" },
            { value: "multi", label: "Meerdere steden" },
          ]}
        />
        <Segmented
          aria-label="Klasse"
          value={klasse}
          onValueChange={setKlasse}
          options={[
            { value: "eco", label: "Economy" },
            { value: "biz", label: "Business" },
          ]}
        />
        <Button icon={<Icon name="search" />} onClick={onZoek} style={{ marginLeft: "auto", minWidth: 150 }}>
          Zoeken
        </Button>
      </div>
    </Card>
  );
}

function Dashboard({ naar }: { naar: (s: Scherm) => void }) {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Goeiemorgen Leila. Nog 18 dagen tot Mumbai."
        actions={
          <>
            <Button variant="secondary" icon={<Icon name="creditcard" />} onClick={() => naar("portefeuille")}>Opladen</Button>
            <Button icon={<Icon name="send" />} onClick={() => naar("vluchten")}>Vluchten zoeken</Button>
          </>
        }
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
        <section aria-label="Volgende vlucht" style={{ ...inkt, flex: "2 1 340px", padding: 20, display: "grid", gap: 10, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ ...label, color: "var(--sidebar-ink-accent)" }}>Volgende vlucht</span>
            <span style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 12 }}>
              <Icon name="sun" size={15} /> Umbra Air
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "end", gap: 10 }}>
            <div>
              <span style={{ ...label, color: "var(--sidebar-ink-dim)" }}>Van</span>
              <div style={{ fontSize: 34, fontWeight: 650, color: "var(--sidebar-ink-strong)", lineHeight: 1 }}>BRU</div>
              <div style={{ fontSize: 12, color: "var(--sidebar-ink-dim)" }}>Brussel · 09:40</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: "var(--sidebar-ink-accent)", lineHeight: 1 }}>18</div>
              <div style={{ ...label, fontSize: 9.5, color: "var(--sidebar-ink-dim)" }}>dagen te gaan</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{ ...label, color: "var(--sidebar-ink-dim)" }}>Naar</span>
              <div style={{ fontSize: 34, fontWeight: 650, color: "var(--sidebar-ink-strong)", lineHeight: 1 }}>BOM</div>
              <div style={{ fontSize: 12, color: "var(--sidebar-ink-dim)" }}>Mumbai · 22:28</div>
            </div>
          </div>
          <DotMap
            role="img"
            aria-label="Route van Brussel naar Mumbai"
            bounds={[-25, -5, 115, 66]}
            routes={[{ from: STAD.BRU, to: STAD.BOM }]}
            style={{
              color: "var(--sidebar-ink-text)",
              ["--lui-dotmap-route" as string]: "var(--sidebar-ink-accent)",
              ["--lui-dotmap-ring" as string]: "var(--sidebar-ink)",
            }}
          />
        </section>

        <section aria-label="Portefeuille" style={{ ...inkt, flex: "1 1 180px", padding: 18, display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
          <span style={{ ...label, display: "flex", gap: 8, alignItems: "center", color: "var(--sidebar-ink-dim)" }}>
            <Icon name="creditcard" size={15} /> Portefeuille
          </span>
          <strong style={{ fontSize: 24, color: "var(--sidebar-ink-strong)" }}>{euroCent.format(2486.4)}</strong>
          <div style={{ flex: 1 }} />
          <Sparkline data={[12, 18, 11, 16, 14, 22, 19, 27, 24, 31]} height={70} color="var(--sidebar-ink-accent)" />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
            <span style={{ color: "var(--sidebar-ink-dim)" }}>Klaar om te besteden</span>
            <span style={{ color: "var(--sidebar-ink-accent)", fontWeight: 650 }}>Opladen</span>
          </div>
        </section>

        <Card style={{ padding: 18, flex: "1 1 180px", display: "flex", flexDirection: "column", gap: 6, borderRadius: "var(--r-xl)" }}>
          <span style={{ ...label, display: "flex", gap: 8, alignItems: "center", color: "var(--text-3)" }}>
            <Icon name="globe" size={15} /> Miles 2026
          </span>
          <strong style={{ fontSize: 24, color: "var(--text)" }}>32.230</strong>
          <div style={{ flex: 1 }} />
          <Sparkline data={[8, 22, 6, 24, 9, 18, 7, 12, 10, 14]} height={70} color="var(--accent)" />
          <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "var(--text-3)" }}>
            <Badge tone="green">+24%</Badge> tegenover vorig jaar
          </div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginTop: 14 }}>
        {[
          { icoon: "send", titel: "Vluchten", waarde: "14", sub: "dit jaar" },
          { icoon: "globe", titel: "Landen", waarde: "9", sub: "3 nieuw" },
          { icoon: "cloud", titel: "CO₂ dit jaar", waarde: "4,2 t", sub: "−8% gecompenseerd" },
          { icoon: "clock", titel: "In de lucht", waarde: "61 u", sub: "gem. 4u 22m" },
        ].map((s) => (
          <Card key={s.titel} style={{ padding: 16, borderRadius: "var(--r-xl)", display: "grid", gap: 4 }}>
            <span style={{ ...label, display: "flex", gap: 8, alignItems: "center", color: "var(--text-3)" }}>
              <Icon name={s.icoon as "send"} size={15} /> {s.titel}
            </span>
            <strong style={{ fontSize: 22, color: "var(--text)" }}>{s.waarde}</strong>
            <span style={{ fontSize: 12, color: "var(--text-3)" }}>{s.sub}</span>
          </Card>
        ))}
      </div>
    </>
  );
}

function Vluchten() {
  const [dag, setDag] = useState("18");
  const [stops, setStops] = useState<Stops[]>([]);
  const [max, setMax] = useState(1100);
  const [sorteer, setSorteer] = useState("beste");
  const [filters, setFilters] = useState(true);
  const [geboekt, setGeboekt] = useState<string | null>(null);

  const lijst = useMemo(() => {
    const rest = VLUCHTEN.filter((v) => (stops.length === 0 || stops.includes(v.stops)) && v.prijs <= max);
    if (sorteer === "goedkoopst") return [...rest].sort((a, b) => a.prijs - b.prijs);
    if (sorteer === "snelst") return [...rest].sort((a, b) => parseInt(a.duur) - parseInt(b.duur));
    return rest;
  }, [stops, max, sorteer]);

  const telling = (s: Stops) => VLUCHTEN.filter((v) => v.stops === s).length;
  const wissel = (s: Stops) => setStops((nu) => (nu.includes(s) ? nu.filter((x) => x !== s) : [...nu, s]));

  return (
    <>
      <PageHeader
        title="Vluchten"
        description="Brussel → Mumbai · 2 reizigers · Economy"
        actions={
          <>
            {(stops.length > 0 || max < 1100) && (
              <Button variant="ghost" icon={<Icon name="x" />} onClick={() => { setStops([]); setMax(1100); }}>
                Filters wissen
              </Button>
            )}
            <Button variant="secondary" icon={<Icon name="filter" />} aria-expanded={filters} onClick={() => setFilters((f) => !f)}>
              Filter
            </Button>
          </>
        }
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-start" }}>
        <div style={{ flex: "3 1 420px", display: "grid", gap: 12, minWidth: 0 }}>
          <DatePriceStrip items={DAGEN} value={dag} onValueChange={setDag} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13, color: "var(--text-2)" }}>{lijst.length} vluchten op {DAGEN.find((d) => d.value === dag)?.label}</span>
            <Segmented
              size="sm"
              aria-label="Sorteren"
              value={sorteer}
              onValueChange={setSorteer}
              options={[
                { value: "beste", label: "Beste" },
                { value: "goedkoopst", label: "Goedkoopst" },
                { value: "snelst", label: "Snelst" },
              ]}
            />
          </div>
          <Card flush style={{ borderRadius: "var(--r-xl)", overflow: "hidden" }}>
            <ul aria-label="Vluchten" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {lijst.length === 0 && (
                <li style={{ padding: 28, textAlign: "center", color: "var(--text-3)", fontSize: 14 }}>Geen vluchten met deze filters.</li>
              )}
              {lijst.map((v, i) => (
                <li
                  key={v.id}
                  style={{
                    display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.2fr) minmax(0, 1fr) auto", gap: 10, alignItems: "center",
                    padding: "14px 16px", borderTop: i ? "1px dashed var(--border)" : 0,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 650, color: "var(--text)" }}>BRU</div>
                    <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>{v.vertrek}</div>
                  </div>
                  <div style={{ textAlign: "center", display: "grid", gap: 1 }}>
                    <span style={{ ...label, fontSize: 10, color: "var(--text-3)" }}>{v.maatschappij}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-active)" }}>{v.duur}</span>
                    <span style={{ fontSize: 11.5, color: "var(--text-2)" }}>{STOPS[v.stops]}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 650, color: "var(--text)" }}>BOM</div>
                    <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>
                      {v.aankomst}
                      {v.plusDag && <sup style={{ color: "var(--accent)" }}> +1</sup>}
                    </div>
                  </div>
                  <div style={{ display: "grid", justifyItems: "end", gap: 6 }}>
                    <strong style={{ fontSize: 17, color: "var(--text)" }}>{euro.format(v.prijs)}</strong>
                    <Button
                      size="sm"
                      variant={geboekt === v.id ? "secondary" : "primary"}
                      icon={geboekt === v.id ? <Icon name="check" /> : undefined}
                      onClick={() => setGeboekt(v.id)}
                      aria-label={`${geboekt === v.id ? "Geboekt" : "Boeken"}: ${v.maatschappij} om ${v.vertrek}`}
                    >
                      {geboekt === v.id ? "Geboekt" : "Boeken"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {filters && (
          <aside aria-label="Filters" style={{ ...inkt, flex: "1 1 240px", maxWidth: "100%", overflow: "hidden" }}>
            <div style={{ padding: 18, display: "grid", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", ...label, color: "var(--sidebar-ink-dim)" }}>
                <span>Van</span>
                <span>Naar</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", color: "var(--sidebar-ink-strong)" }}>
                <strong style={{ fontSize: 22, fontWeight: 600 }}>BRU</strong>
                <span style={{ ...label, color: "var(--sidebar-ink-dim)" }}>{stops.length === 1 ? STOPS[stops[0]] : "Alle routes"}</span>
                <strong style={{ fontSize: 22, fontWeight: 600 }}>BOM</strong>
              </div>
              <DotMap
                role="img"
                aria-label="Route van Brussel naar Mumbai"
                bounds={[-15, 5, 95, 62]}
                routes={[{ from: STAD.BRU, to: STAD.BOM }]}
                style={{
                  color: "var(--sidebar-ink-text)",
                  ["--lui-dotmap-route" as string]: "var(--sidebar-ink-accent)",
                  ["--lui-dotmap-ring" as string]: "var(--sidebar-ink)",
                }}
              />
            </div>
            <div style={{ padding: 18, display: "grid", gap: 14, background: "var(--sidebar-ink-hover)" }}>
              <div style={{ display: "grid", gap: 8 }}>
                <span style={{ ...label, color: "var(--sidebar-ink-dim)" }}>Tussenstops</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(Object.keys(STOPS) as Stops[]).map((s) => (
                    <Chip key={s} size="sm" selected={stops.includes(s)} count={telling(s)} aria-pressed={stops.includes(s)} onClick={() => wissel(s)}>
                      {STOPS[s]}
                    </Chip>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gap: 6, color: "var(--sidebar-ink-text)" }}>
                <span style={{ ...label, color: "var(--sidebar-ink-dim)" }}>Maximumprijs</span>
                <Slider aria-label="Maximumprijs" min={500} max={1100} step={10} value={max} onValueChange={setMax} showValue format={(v) => euro.format(v)} />
              </div>
              <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: 13, color: "var(--sidebar-ink-text)" }}>
                Alleen met ruimbagage
                <Switch defaultChecked aria-label="Alleen met ruimbagage" />
              </label>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}

function Instellingen() {
  const { theme, setTheme, palette, setPalette, density, setDensity } = useTheme();
  const [meldingen, setMeldingen] = useState(true);
  return (
    <>
      <PageHeader title="Instellingen" description="Maak het je eigen: thema, kleuren en dichtheid." />
      <Tabs defaultValue="weergave" variant="pill">
        <TabsList aria-label="Instellingen">
          <TabsTrigger value="profiel">Profiel</TabsTrigger>
          <TabsTrigger value="reizigers">Reizigers</TabsTrigger>
          <TabsTrigger value="weergave">Weergave</TabsTrigger>
        </TabsList>

        <TabsContent value="profiel">
          <Card style={{ padding: 18, display: "grid", gap: 14, maxWidth: 520, borderRadius: "var(--r-xl)" }}>
            <Field label="Naam"><Input defaultValue="Leila Haddad" /></Field>
            <Field label="E-mail"><Input type="email" defaultValue="leila@aviro.app" /></Field>
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 14, color: "var(--text)" }}>
              Meldingen bij vertragingen
              <Switch checked={meldingen} onCheckedChange={setMeldingen} aria-label="Meldingen bij vertragingen" />
            </label>
          </Card>
        </TabsContent>

        <TabsContent value="reizigers">
          <Card flush style={{ maxWidth: 520, borderRadius: "var(--r-xl)" }}>
            {[
              { naam: "Leila Haddad", rol: "Hoofdreiziger · Goud" },
              { naam: "Omar Haddad", rol: "Partner · Zilver" },
              { naam: "Nour Haddad", rol: "Kind · 9 jaar" },
            ].map((r, i) => (
              <div key={r.naam} style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 16px", borderTop: i ? "1px solid var(--border)" : 0 }}>
                <Avatar name={r.naam} size={36} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: "var(--text)" }}>{r.naam}</div>
                  <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>{r.rol}</div>
                </div>
                <Button size="sm" variant="ghost">Bewerken</Button>
              </div>
            ))}
          </Card>
        </TabsContent>

        <TabsContent value="weergave">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-start" }}>
            <Card style={{ padding: 18, display: "grid", gap: 18, borderRadius: "var(--r-xl)", flex: "2 1 420px", minWidth: 0 }}>
              <div>
                <div style={{ ...label, color: "var(--text-2)" }}>Weergave</div>
                <p style={{ fontSize: 12.5, color: "var(--text-3)", marginTop: 2 }}>Wijzigingen gelden meteen en worden op dit toestel bewaard.</p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 600, color: "var(--text)" }}>Thema</div>
                  <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>Systeem volgt je toestel</div>
                </div>
                <Segmented
                  aria-label="Thema"
                  value={theme}
                  onValueChange={(t) => setTheme(t as typeof theme)}
                  options={[
                    { value: "light", label: "Licht" },
                    { value: "dark", label: "Donker" },
                    { value: "system", label: "Systeem" },
                  ]}
                />
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 600, color: "var(--text)" }}>Kleurthema</div>
                  <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>Accent, vlakken en lettertype horen bij elkaar</div>
                </div>
                <div role="radiogroup" aria-label="Kleurthema" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {PALETTES.map((p) => {
                    const actief = palette === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        role="radio"
                        aria-checked={actief}
                        onClick={() => setPalette(p.value as Palette)}
                        style={{
                          display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px 6px 6px", cursor: "pointer",
                          borderRadius: "var(--r-full)", font: "inherit", fontSize: 13, fontWeight: 600,
                          background: "var(--surface)", color: "var(--text)",
                          border: actief ? "2px solid var(--text)" : "1px solid var(--border)",
                          margin: actief ? 0 : 1,
                        }}
                      >
                        {/* Elk stipje draagt zijn eigen palet, zodat het de echte accentkleur toont. */}
                        <span data-palette={p.value} style={{ display: "inline-flex" }}>
                          <span style={{ width: 18, height: 18, borderRadius: "var(--r-full)", background: "var(--accent)" }} />
                          <span style={{ width: 18, height: 18, marginLeft: -6, borderRadius: "var(--r-full)", background: "var(--sidebar-ink)", boxShadow: "0 0 0 2px var(--surface)" }} />
                        </span>
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 600, color: "var(--text)" }}>Dichtheid</div>
                  <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>Ruimte en tekstgrootte</div>
                </div>
                <Segmented
                  aria-label="Dichtheid"
                  value={density}
                  onValueChange={(d) => setDensity(d as typeof density)}
                  options={[
                    { value: "compact", label: "Compact" },
                    { value: "regular", label: "Normaal" },
                    { value: "comfy", label: "Ruim" },
                  ]}
                />
              </div>
            </Card>

            <Card style={{ padding: 18, display: "grid", gap: 12, borderRadius: "var(--r-xl)", flex: "1 1 240px", minWidth: 0 }} aria-label="Voorbeeld">
              <div>
                <div style={{ ...label, color: "var(--text-2)" }}>Voorbeeld</div>
                <p style={{ fontSize: 12.5, color: "var(--text-3)", marginTop: 2 }}>Gebouwd met de actieve tokens</p>
              </div>
              <div style={{ ...inkt, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px" }}>
                <strong style={{ fontSize: 20, color: "var(--sidebar-ink-strong)" }}>BRU</strong>
                <Icon name="send" size={16} />
                <strong style={{ fontSize: 20, color: "var(--sidebar-ink-strong)" }}>BOM</strong>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <Badge tone="accent">Rechtstreeks</Badge>
                <Badge tone="green">Op tijd</Badge>
              </div>
              <Input aria-label="Zoek een stad" placeholder="Zoek een stad" prefix={<Icon name="search" size={15} />} />
              <div style={{ display: "flex", gap: 8 }}>
                <Button size="sm">Boeken</Button>
                <Button size="sm" variant="secondary">Filter</Button>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}

function Portefeuille() {
  return (
    <>
      <PageHeader title="Portefeuille" description="Tegoed voor vluchten, upgrades en bagage." />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        <section aria-label="Tegoed" style={{ ...inkt, padding: 20, display: "grid", gap: 8 }}>
          <span style={{ ...label, color: "var(--sidebar-ink-dim)" }}>Tegoed</span>
          <strong style={{ fontSize: 30, color: "var(--sidebar-ink-strong)" }}>{euroCent.format(2486.4)}</strong>
          <Sparkline data={[12, 18, 11, 16, 14, 22, 19, 27, 24, 31]} height={80} color="var(--sidebar-ink-accent)" />
        </section>
        <Card style={{ padding: 18, display: "grid", gap: 10, borderRadius: "var(--r-xl)" }}>
          <span style={{ ...label, color: "var(--text-3)" }}>Opladen</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[50, 100, 250].map((b) => (
              <Button key={b} variant="secondary">{euro.format(b)}</Button>
            ))}
          </div>
          <Button icon={<Icon name="plus" />}>Ander bedrag</Button>
        </Card>
      </div>
    </>
  );
}

export default function Demo() {
  const [scherm, setScherm] = useState<Scherm>("dashboard");
  const item = (waarde: Scherm, tekst: string, icoon: Parameters<typeof Icon>[0]["name"], badge?: number) => (
    <SidebarItem icon={<Icon name={icoon} />} active={scherm === waarde} onClick={() => setScherm(waarde)} badge={badge}>
      {tekst}
    </SidebarItem>
  );

  return (
    <div style={{ height: 900, border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", background: "var(--bg)" }}>
      <AppShell style={{ minHeight: 0, height: "100%" }}>
        <Sidebar tone="inverted" collapsePlacement="top" style={{ height: "100%" }}>
          <SidebarBrand logo={<Icon name="globe" />} name="Aviro" subtitle="Reizen" />
          <SidebarExpandedOnly>
            <div style={{ display: "grid", justifyItems: "center", gap: 4, padding: "8px 0 16px", textAlign: "center" }}>
              <Avatar name="Leila Haddad" size={64} />
              <strong style={{ marginTop: 6, color: "var(--sidebar-ink-strong)", letterSpacing: ".04em", textTransform: "uppercase", fontSize: 13.5 }}>Leila Haddad</strong>
              <span style={{ fontSize: 12, color: "var(--sidebar-ink-dim)" }}>leila@aviro.app</span>
              <span style={{ marginTop: 4, padding: "2px 10px", borderRadius: "var(--r-full)", fontSize: 11, fontWeight: 700, color: "var(--sidebar-ink-accent)", background: "var(--sidebar-ink-hover)" }}>
                ★ Goud · 57%
              </span>
            </div>
          </SidebarExpandedOnly>
          <SidebarNav aria-label="Hoofdmenu">
            <SidebarSection>Menu</SidebarSection>
            {item("dashboard", "Dashboard", "home")}
            {item("vluchten", "Vluchten", "send", 3)}
            {item("portefeuille", "Portefeuille", "creditcard")}
            {item("instellingen", "Instellingen", "settings")}
          </SidebarNav>
          <SidebarFooter>
            <SidebarExpandedOnly>
              <div style={{ display: "grid", gap: 8, padding: "4px 8px" }}>
                <span style={{ ...label, fontSize: 10, color: "var(--sidebar-ink-accent)" }}>Reisgezelschap</span>
                <AvatarGroup size={28} max={4}>
                  <Avatar name="Omar Haddad" />
                  <Avatar name="Nour Haddad" />
                  <Avatar name="Sami Aziz" />
                  <Avatar name="Ines Moreau" />
                  <Avatar name="Jonas Peeters" />
                </AvatarGroup>
              </div>
            </SidebarExpandedOnly>
          </SidebarFooter>
        </Sidebar>
        <AppMain style={{ overflowY: "auto" }}>
          <Content wide style={{ display: "grid", gap: 18, alignContent: "start" }}>
            <SidebarTrigger />
            <Zoekbalk onZoek={() => setScherm("vluchten")} />
            <div key={scherm} style={{ display: "grid", gap: 0, animation: "lui-fade-in var(--dur-slow) var(--ease-out)" }}>
              {scherm === "dashboard" && <Dashboard naar={setScherm} />}
              {scherm === "vluchten" && <Vluchten />}
              {scherm === "portefeuille" && <Portefeuille />}
              {scherm === "instellingen" && <Instellingen />}
            </div>
          </Content>
        </AppMain>
      </AppShell>
    </div>
  );
}
