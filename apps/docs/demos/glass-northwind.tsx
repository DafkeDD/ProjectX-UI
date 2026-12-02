"use client";
import { useState, type CSSProperties, type ReactNode } from "react";
import {
  Avatar,
  Badge,
  Button,
  Chat,
  ChatAction,
  ChatBubble,
  ChatHeader,
  ChatInput,
  ChatMessages,
  ChatPane,
  ConversationItem,
  ConversationList,
  FeatureTile,
  FloatingTabBar,
  FloatingTabBarItem,
  Gauge,
  GlassPanel,
  Icon,
  IconRail,
  IconRailItem,
  IconRailSeparator,
  Input,
  PageTransition,
  ProgressCircle,
  PulseDot,
  Segmented,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sparkline,
  Switch,
} from "@projectx/ui";

type Pagina = "overzicht" | "berichten" | "team" | "facturen";

const RAIL = [
  { id: "overzicht", label: "Overzicht", icon: "home" },
  { id: "rapporten", label: "Rapporten", icon: "chart" },
  { id: "meldingen", label: "Meldingen", icon: "bell", badge: 4 },
  { id: "automatisering", label: "Automatisering", icon: "sparkles" },
  { id: "agenda", label: "Agenda", icon: "calendar" },
  { id: "berichten", label: "Berichten", icon: "mail", badge: 3 },
  { id: "facturen", label: "Facturen", icon: "file", badge: 2 },
  { id: "team", label: "Team", icon: "users" },
  { id: "instellingen", label: "Instellingen", icon: "settings" },
] as const;

/* Kleine hulpjes voor de opmaak van dit voorbeeld. */
const rij: CSSProperties = { display: "flex", alignItems: "center", gap: 10 };
const klein: CSSProperties = { fontSize: 12, color: "var(--text-3)" };
const titel: CSSProperties = { fontSize: 15, fontWeight: 650, letterSpacing: "-0.01em" };

export default function Demo() {
  const [pagina, setPagina] = useState<Pagina>("overzicht");
  const [tab, setTab] = useState("overzicht");

  return (
    <div
      data-theme="dark"
      style={{
        width: "100%",
        padding: "22px 16px",
        borderRadius: "var(--r-2xl)",
        color: "var(--text)",
        display: "flex",
        gap: 14,
        alignItems: "flex-start",
        // Op een smal scherm schuift het dashboard horizontaal in plaats van afgeknipt te worden.
        overflowX: "auto",
        overflowY: "hidden",
        background:
          "radial-gradient(50% 60% at 8% 90%, color-mix(in srgb, var(--green) 30%, transparent), transparent 70%)," +
          "radial-gradient(45% 55% at 95% 15%, color-mix(in srgb, var(--amber) 28%, transparent), transparent 70%)," +
          "radial-gradient(60% 60% at 60% 60%, color-mix(in srgb, var(--violet) 22%, transparent), transparent 70%), var(--bg)",
      }}
    >
      <IconRail aria-label="Northwind-menu" style={{ position: "sticky", top: 16, flex: "none" }}>
        {RAIL.map((item) => (
          <IconRailItem
            key={item.id}
            label={item.label}
            icon={<Icon name={item.icon} />}
            badge={"badge" in item ? item.badge : undefined}
            active={pagina === item.id}
            onClick={() => {
              if (item.id === "overzicht" || item.id === "berichten" || item.id === "team" || item.id === "facturen") setPagina(item.id);
            }}
          />
        ))}
        <IconRailSeparator />
        <IconRailItem label="Synchroniseren" variant="light" icon={<Icon name="refresh" />} />
        <IconRailItem label="Cloud" icon={<Icon name="cloud" />} />
      </IconRail>

      <GlassPanel padding="md" style={{ flex: 1, minWidth: 340, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 14, paddingBottom: 84 }}>
        <Bovenbalk />
        <PageTransition pageKey={pagina}>
          {pagina === "overzicht" && <Overzicht />}
          {pagina === "berichten" && <Berichten />}
          {pagina === "team" && <Team />}
          {pagina === "facturen" && <Facturen />}
        </PageTransition>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, display: "flex", justifyContent: "center", padding: "0 12px" }}>
          <FloatingTabBar
            value={tab}
            onValueChange={setTab}
            aria-label="Secties"
            action={<Button aria-label="Nieuwe deal" icon={<Icon name="plus" />} style={{ width: 42, height: 42, borderRadius: "50%" }} />}
          >
            <FloatingTabBarItem value="overzicht" dot>
              Overzicht
            </FloatingTabBarItem>
            <FloatingTabBarItem value="pijplijn">Pijplijn</FloatingTabBarItem>
            <FloatingTabBarItem value="contacten">Contacten</FloatingTabBarItem>
            <FloatingTabBarItem value="taken">Taken</FloatingTabBarItem>
          </FloatingTabBar>
        </div>
      </GlassPanel>
    </div>
  );
}

function Bovenbalk() {
  return (
    <header style={{ ...rij, justifyContent: "space-between", flexWrap: "wrap" }}>
      <div style={rij}>
        <span
          aria-hidden="true"
          style={{
            width: 46,
            height: 34,
            borderRadius: 10,
            flex: "none",
            background: "linear-gradient(160deg, var(--surface-3), var(--surface-2))",
            border: "1px solid var(--border)",
          }}
        />
        <div>
          <div style={titel}>Northwind CRM</div>
          <div style={klein}>San Diego, CA</div>
        </div>
      </div>
      <label
        style={{
          ...rij,
          gap: 8,
          flex: "1 1 200px",
          maxWidth: 300,
          height: 36,
          padding: "0 12px",
          borderRadius: 999,
          background: "color-mix(in srgb, var(--surface) 55%, transparent)",
          border: "1px solid var(--border)",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 18,
            height: 18,
            borderRadius: "50%",
            flex: "none",
            background: "conic-gradient(var(--red), var(--amber), var(--green), var(--blue), var(--violet), var(--red))",
          }}
        />
        <input
          aria-label="Vraag het Nova"
          placeholder="Vraag het Nova…"
          style={{
            flex: 1,
            minWidth: 0,
            border: "none",
            outline: "none",
            background: "transparent",
            color: "inherit",
            font: "inherit",
            fontSize: 13,
          }}
        />
        <Icon name="mic" size={15} />
      </label>
      <div style={rij}>
        <Button variant="ghost" aria-label="Filters" icon={<Icon name="filter" />} style={{ borderRadius: "50%" }} />
        <Avatar name="Mira Rahman" size={32} status="online" color="linear-gradient(135deg, var(--red), var(--violet))" />
        <span style={{ fontSize: 13.5, fontWeight: 600 }}>Hoi, Mira</span>
      </div>
    </header>
  );
}

function Paneel({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <GlassPanel padding="md" style={{ borderRadius: "var(--r-xl)", boxShadow: "none", ...style }}>
      {children}
    </GlassPanel>
  );
}

/* ------------------------------ Overzicht ------------------------------ */

function Overzicht() {
  const [snel, setSnel] = useState("deals");
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 290px), 1fr))", alignItems: "start" }}>
      <div style={{ display: "grid", gap: 14 }}>
        <Paneel>
          <div style={{ ...rij, justifyContent: "space-between" }}>
            <div>
              <div style={titel}>Quotum</div>
              <div style={klein}>K4 · team</div>
            </div>
            <Switch size="sm" defaultChecked label="Prognose" labelPosition="left" />
          </div>
          <div style={{ display: "grid", placeItems: "center", margin: "14px 0 10px" }}>
            <Gauge value={72} size={210} thickness={9} sweep={250} gradient knob unit="%" label="$864k van $1,2M" />
            <Badge tone="green" size="sm" style={{ marginTop: 6 }}>
              Prognose 95%
            </Badge>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {[
              { id: "deals", label: "Deals", icon: "box" },
              { id: "calls", label: "Gesprekken", icon: "phone" },
              { id: "mails", label: "E-mails", icon: "mail" },
            ].map((knop) => (
              <button
                key={knop.id}
                type="button"
                aria-pressed={snel === knop.id}
                onClick={() => setSnel(knop.id)}
                style={{
                  display: "grid",
                  placeItems: "center",
                  gap: 6,
                  height: 76,
                  borderRadius: 14,
                  cursor: "pointer",
                  border: "1px solid var(--border)",
                  font: "inherit",
                  fontSize: 12,
                  fontWeight: 600,
                  background: snel === knop.id ? "var(--blue)" : "color-mix(in srgb, var(--surface) 50%, transparent)",
                  color: snel === knop.id ? "white" : "var(--text-2)",
                }}
              >
                <Icon name={knop.icon as "box"} size={18} />
                {knop.label}
              </button>
            ))}
          </div>
        </Paneel>
        <Omzet />
      </div>

      <div style={{ display: "grid", gap: 14 }}>
        <Paneel>
          <div style={{ ...rij, gap: 16, alignItems: "stretch", flexWrap: "wrap" }}>
            <div
              aria-hidden="true"
              style={{
                width: 120,
                height: 110,
                borderRadius: 16,
                flex: "none",
                display: "grid",
                placeItems: "center",
                fontSize: 36,
                fontWeight: 800,
                color: "white",
                background: "linear-gradient(140deg, var(--blue), var(--violet))",
              }}
            >
              AC
            </div>
            <div style={{ flex: 1, minWidth: 180, display: "grid", gap: 4, alignContent: "start" }}>
              <div style={{ ...rij, gap: 6, ...klein }}>
                Fase <PulseDot tone="green" size={6} still /> Onderhandeling
              </div>
              <div style={{ fontSize: 18, fontWeight: 650 }}>Acme Corp · Enterprise-plan</div>
              <div style={klein}>$84k · sluit 14 dec · eigenaar MR</div>
              <div style={{ ...rij, gap: 14, marginTop: 8 }}>
                <Button variant="ghost" aria-label="Herhalen" icon={<Icon name="repeat" />} />
                <Button variant="ghost" aria-label="Vorige deal" icon={<Icon name="chevronLeft" />} />
                <Button
                  aria-label="Bellen"
                  icon={<Icon name="phone" />}
                  style={{ width: 44, height: 44, borderRadius: "50%", background: "white", color: "black" }}
                />
                <Button variant="ghost" aria-label="Volgende deal" icon={<Icon name="chevronRight" />} />
                <Button variant="ghost" aria-label="Opvolgen" icon={<Icon name="send" />} />
              </div>
            </div>
          </div>
        </Paneel>

        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))" }}>
          <FeatureTile
            title="E-mailreeksen"
            subtitle="Uitgaand"
            tone="green"
            defaultChecked
            icon={<Icon name="mail" size={52} />}
            footer="85% afgeleverd"
            action={<Icon name="refresh" size={16} />}
          />
          <FeatureTile
            title="Leadscore"
            subtitle="Inkomend"
            tone="violet"
            defaultChecked={false}
            icon={<Icon name="target" size={44} />}
            footer="gepauzeerd"
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 110px), 1fr))", gap: 14 }}>
          <FeatureTile size="sm" title="Aan" tone="blue" defaultChecked icon={<Icon name="undo" size={20} />} footer="Auto-opvolging" />
          <FeatureTile size="sm" title="Uit" tone="blue" defaultChecked={false} icon={<Icon name="mic" size={20} />} footer="Opname" />
          <Paneel style={{ position: "relative", minHeight: 130, background: "color-mix(in srgb, var(--bg) 70%, transparent)" }}>
            <div style={{ ...rij, gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: ".06em" }}>
              <PulseDot tone="red" size={7} /> LIVE
            </div>
            <span style={{ position: "absolute", left: "48%", top: "36%" }}>
              <PulseDot tone="green" size={8} />
            </span>
            <span style={{ position: "absolute", left: "26%", top: "70%" }}>
              <PulseDot tone="amber" size={6} />
            </span>
            <span style={{ position: "absolute", left: "38%", top: "84%" }}>
              <PulseDot tone="blue" size={6} />
            </span>
            <div style={{ position: "absolute", right: 16, bottom: 12, textAlign: "right" }}>
              <div style={{ fontSize: 26, fontWeight: 700 }}>03</div>
              <div style={klein}>verkopers online</div>
            </div>
          </Paneel>
        </div>
      </div>
    </div>
  );
}

function Omzet() {
  return (
    <Paneel>
      <div style={{ ...rij, gap: 14 }}>
        <Icon name="sun" size={34} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
            $27,4k <span style={{ fontSize: 15, color: "var(--text-3)", fontWeight: 500 }}>/ $18,2k</span>
          </div>
          <div style={klein}>Omzet vandaag · gisteren</div>
        </div>
        <Sparkline
          data={[8, 11, 9, 14, 12, 17, 15, 21]}
          height={36}
          color="var(--text-2)"
          filled={false}
          style={{ width: 70, flex: "none" }}
        />
      </div>
    </Paneel>
  );
}

/* ------------------------------ Team ------------------------------ */

const TEAM = [
  {
    naam: "Mira Rahman",
    rol: "Accountmanager",
    pct: 74,
    van: "$310k van $420k",
    tone: "red",
    kleur: "var(--red)",
    status: "Online",
    stats: ["5", "$356,4k", "212"],
  },
  {
    naam: "Jonah Kim",
    rol: "Verkoper",
    pct: 88,
    van: "$280k van $320k",
    tone: "blue",
    kleur: "var(--blue)",
    status: "Online",
    stats: ["4", "$116,3k", "268"],
  },
  {
    naam: "Sara Ali",
    rol: "Klantsucces",
    pct: 91,
    van: "$274k van $300k",
    tone: "green",
    kleur: "var(--green)",
    status: "Afwezig",
    stats: ["2", "$29,6k", "216"],
  },
] as const;

/* ---------------------------- Berichten ---------------------------- */

interface ChatBericht {
  id: number;
  van: "me" | "them";
  tekst: string;
  tijd: string;
}

const CONTACTEN = [
  {
    id: "dana",
    naam: "Dana Whitfield",
    bedrijf: "Acme Corp",
    kleur: "var(--violet)",
    status: "online" as const,
    tijd: "10:03",
    ongelezen: 0,
  },
  { id: "jonah", naam: "Jonah Kim", bedrijf: "Vela Health", kleur: "var(--blue)", status: "online" as const, tijd: "08:41", ongelezen: 1 },
  {
    id: "sara",
    naam: "Sara Ali",
    bedrijf: "Kestrel Robotics",
    kleur: "var(--green)",
    status: "offline" as const,
    tijd: "gisteren",
    ongelezen: 0,
  },
  {
    id: "samir",
    naam: "Samir Qureshi",
    bedrijf: "Lumen Studio",
    kleur: "var(--red)",
    status: "offline" as const,
    tijd: "ma",
    ongelezen: 0,
  },
];

const GESPREKKEN: Record<string, ChatBericht[]> = {
  dana: [
    { id: 1, van: "them", tekst: "Bedankt voor het herwerkte voorstel, Mira.", tijd: "09:12" },
    { id: 2, van: "me", tekst: "Graag gedaan. Met een looptijd van 3 jaar komt het op $84k.", tijd: "09:20" },
    { id: 3, van: "them", tekst: "Kunnen de onboardinguren er nog bij?", tijd: "10:02" },
    { id: 4, van: "them", tekst: "Dan denk ik dat we deze week kunnen tekenen.", tijd: "10:03" },
  ],
  jonah: [{ id: 1, van: "them", tekst: "@Mira kan je bij het aankoopgesprek zijn?", tijd: "08:41" }],
  sara: [
    { id: 1, van: "them", tekst: "Ik ben ermee bezig, ik stuur het deze namiddag.", tijd: "gisteren" },
    { id: 2, van: "me", tekst: "Super, dank je!", tijd: "gisteren" },
  ],
  samir: [{ id: 1, van: "me", tekst: "Absoluut. Ik stuur je de prijzen morgen.", tijd: "ma" }],
};

/* Glas: geen eigen achtergrond, blauwe eigen bellen en doorschijnende bellen van de ander. */
const GLAS_CHAT = {
  "--lui-chat-me": "var(--blue)",
  "--lui-chat-me-text": "white",
  "--lui-chat-them": "color-mix(in srgb, var(--text) 10%, transparent)",
  "--lui-chat-send": "var(--blue)",
  "--lui-chat-wall": "transparent",
  background: "transparent",
  border: 0,
  gap: 14,
  height: 520,
} as CSSProperties;

/* Dezelfde glaslook als een Paneel, rechtstreeks op de lijst en het gesprek. */
const GLAS: CSSProperties = {
  borderRadius: "var(--r-xl)",
  background: "color-mix(in srgb, var(--surface) 58%, transparent)",
  border: "1px solid color-mix(in srgb, var(--text) 10%, transparent)",
  backdropFilter: "blur(22px) saturate(150%)",
};

function Berichten() {
  const [actief, setActief] = useState("dana");
  const [view, setView] = useState<"list" | "conversation">("conversation");
  const [gesprekken, setGesprekken] = useState(GESPREKKEN);
  const contact = CONTACTEN.find((c) => c.id === actief)!;
  const berichten = gesprekken[actief];

  return (
    <Chat view={view} style={GLAS_CHAT}>
      <ConversationList
        searchable
        searchPlaceholder="Gesprekken zoeken"
        value={actief}
        onValueChange={(waarde) => {
          setActief(waarde);
          setView("conversation");
        }}
        style={{ ...GLAS, flexBasis: 260 }}
      >
        {CONTACTEN.map((c) => {
          const laatste = gesprekken[c.id][gesprekken[c.id].length - 1];
          return (
            <ConversationItem
              key={c.id}
              value={c.id}
              name={c.naam}
              avatar={<Avatar name={c.naam} color={c.kleur} status={c.status} size={38} />}
              preview={laatste.van === "me" ? `Jij: ${laatste.tekst}` : laatste.tekst}
              time={laatste.tijd}
              unread={c.id === actief ? 0 : c.ongelezen}
            />
          );
        })}
      </ConversationList>
      <ChatPane style={{ ...GLAS, overflow: "hidden" }}>
        <ChatHeader
          onBack={() => setView("list")}
          avatar={<Avatar name={contact.naam} color={contact.kleur} status={contact.status} size={36} />}
          name={contact.naam}
          status={`${contact.bedrijf} · ${contact.status}`}
          actions={
            <>
              <ChatAction aria-label="Bellen">
                <Icon name="phone" size={16} />
              </ChatAction>
              <ChatAction aria-label="Videobellen">
                <Icon name="video" size={16} />
              </ChatAction>
            </>
          }
          style={{ borderBottom: 0 }}
        />
        <ChatMessages>
          {berichten.map((b, i) => (
            <ChatBubble key={b.id} from={b.van} time={b.tijd} tail={berichten[i - 1]?.van !== b.van}>
              {b.tekst}
            </ChatBubble>
          ))}
        </ChatMessages>
        <ChatInput
          placeholder={`Bericht aan ${contact.naam.split(" ")[0]}…`}
          style={{ borderTop: 0, background: "transparent" }}
          onSend={(tekst) =>
            setGesprekken((alle) => ({ ...alle, [actief]: [...alle[actief], { id: Date.now(), van: "me", tekst, tijd: "nu" }] }))
          }
        />
      </ChatPane>
    </Chat>
  );
}

function Team() {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))" }}>
        {TEAM.map((lid) => (
          <Paneel key={lid.naam}>
            <div style={{ ...rij, justifyContent: "space-between" }}>
              <div style={rij}>
                <Avatar name={lid.naam} size={36} color={lid.kleur} status={lid.status === "Online" ? "online" : "offline"} />
                <div>
                  <div style={{ fontWeight: 650, fontSize: 14 }}>{lid.naam}</div>
                  <div style={klein}>{lid.rol}</div>
                </div>
              </div>
              <Badge tone={lid.status === "Online" ? "green" : "amber"} size="sm">
                {lid.status}
              </Badge>
            </div>
            <div style={{ display: "grid", placeItems: "center", gap: 6, margin: "16px 0" }}>
              <ProgressCircle value={lid.pct} size={84} thickness={7} tone={lid.tone} showValue />
              <span style={klein}>{lid.van}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, textAlign: "center" }}>
              {["Open deals", "Pijplijn", "Gesprekken"].map((kop, i) => (
                <div
                  key={kop}
                  style={{ padding: "8px 4px", borderRadius: 10, background: "color-mix(in srgb, var(--surface) 45%, transparent)" }}
                >
                  <div style={{ ...klein, fontSize: 10.5 }}>{kop}</div>
                  <div style={{ fontWeight: 650, fontSize: 13 }}>{lid.stats[i]}</div>
                </div>
              ))}
            </div>
            <Button variant="secondary" block icon={<Icon name="mail" />} style={{ marginTop: 12, borderRadius: 999 }}>
              Bericht
            </Button>
          </Paneel>
        ))}
      </div>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
        <Paneel>
          <div style={titel}>Ranglijst</div>
          <div style={klein}>Quotum dit kwartaal</div>
          <ol style={{ listStyle: "none", padding: 0, margin: "16px 0 0", display: "grid", gap: 14 }}>
            {[...TEAM]
              .sort((a, b) => b.pct - a.pct)
              .map((lid, i) => (
                <li key={lid.naam} style={{ ...rij, gap: 12 }}>
                  <span style={{ ...klein, width: 12 }}>{i + 1}</span>
                  <Avatar name={lid.naam} size={26} color={lid.kleur} />
                  <span style={{ fontSize: 13.5, width: 110 }}>{lid.naam}</span>
                  <span
                    role="meter"
                    aria-label={`Quotum ${lid.naam}`}
                    aria-valuenow={lid.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    style={{ flex: 1, height: 6, borderRadius: 999, background: "var(--surface-3)", overflow: "hidden" }}
                  >
                    <span style={{ display: "block", width: `${lid.pct}%`, height: "100%", borderRadius: 999, background: lid.kleur }} />
                  </span>
                  <span style={{ fontSize: 13, fontVariantNumeric: "tabular-nums", width: 36, textAlign: "right" }}>{lid.pct}%</span>
                </li>
              ))}
          </ol>
        </Paneel>
        <Paneel>
          <div style={titel}>Collega uitnodigen</div>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            <Input aria-label="Naam" placeholder="bv. Tom Peeters" />
            <Select defaultValue="verkoper">
              <SelectTrigger aria-label="Rol">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="verkoper">Verkoper</SelectItem>
                <SelectItem value="accountmanager">Accountmanager</SelectItem>
                <SelectItem value="klantsucces">Klantsucces</SelectItem>
              </SelectContent>
            </Select>
            <Button icon={<Icon name="send" />} style={{ borderRadius: 999 }}>
              Uitnodiging sturen
            </Button>
          </div>
        </Paneel>
      </div>
    </div>
  );
}

/* ------------------------------ Facturen ------------------------------ */

type Status = "open" | "te laat" | "betaald";
const FACTUREN: { nr: string; klant: string; vervalt: string; status: Status; bedrag: string; kleur: string }[] = [
  { nr: "INV-1042", klant: "Acme Corp", vervalt: "12 dec", status: "open", bedrag: "$21k", kleur: "var(--blue)" },
  { nr: "INV-1041", klant: "Vela Health", vervalt: "11 dec", status: "open", bedrag: "$18,9k", kleur: "var(--green)" },
  { nr: "INV-1040", klant: "Kestrel Robotics", vervalt: "4 dec", status: "open", bedrag: "$8,4k", kleur: "var(--accent)" },
  { nr: "INV-1039", klant: "Lumen Studio", vervalt: "2 dec", status: "betaald", bedrag: "$6,5k", kleur: "var(--amber)" },
  { nr: "INV-1038", klant: "Marrow Fitness", vervalt: "24 nov", status: "te laat", bedrag: "$9,6k", kleur: "var(--red)" },
  { nr: "INV-1037", klant: "Harbor Freight", vervalt: "20 nov", status: "te laat", bedrag: "$13k", kleur: "var(--blue)" },
  { nr: "INV-1036", klant: "Tessera Design", vervalt: "17 nov", status: "betaald", bedrag: "$14,4k", kleur: "var(--violet)" },
];

const STATUS_TONE = { open: "blue", "te laat": "red", betaald: "green" } as const;

function Facturen() {
  const [filter, setFilter] = useState("alle");
  const [gekozen, setGekozen] = useState("INV-1042");
  const [betaald, setBetaald] = useState<string[]>([]);
  const status = (f: (typeof FACTUREN)[number]): Status => (betaald.includes(f.nr) ? "betaald" : f.status);
  const zichtbaar = FACTUREN.filter((f) => filter === "alle" || status(f) === filter);
  const factuur = FACTUREN.find((f) => f.nr === gekozen)!;

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))" }}>
        {[
          { label: "Openstaand", waarde: "$70,9k", sub: "5 facturen open", icon: "file", tone: "var(--text-2)" },
          { label: "Te laat", waarde: "$22,6k", sub: "2 over tijd", icon: "alert", tone: "var(--red)" },
          { label: "Geïnd", waarde: "26%", sub: "$25k betaald", icon: "check", tone: "var(--green)" },
        ].map((kpi) => (
          <Paneel key={kpi.label}>
            <div style={{ ...rij, gap: 12 }}>
              <span
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  color: kpi.tone,
                  background: `color-mix(in srgb, ${kpi.tone} 16%, transparent)`,
                }}
              >
                <Icon name={kpi.icon as "file"} />
              </span>
              <div>
                <div style={klein}>{kpi.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>{kpi.waarde}</div>
                <div style={{ ...klein, fontSize: 11 }}>{kpi.sub}</div>
              </div>
            </div>
          </Paneel>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-start" }}>
        <Paneel style={{ flex: "3 1 440px", minWidth: 0, overflowX: "auto" }}>
          <Segmented
            size="sm"
            value={filter}
            onValueChange={setFilter}
            aria-label="Filter op status"
            options={[
              { value: "alle", label: "Alle" },
              { value: "open", label: "Open" },
              { value: "te laat", label: "Te laat" },
              { value: "betaald", label: "Betaald" },
            ]}
          />
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12, fontSize: 13 }}>
            <thead>
              <tr style={{ ...klein, textAlign: "left", fontSize: 11, letterSpacing: ".05em", textTransform: "uppercase" }}>
                <th style={{ padding: "6px 8px", fontWeight: 600 }}>Factuur</th>
                <th style={{ padding: "6px 8px", fontWeight: 600 }}>Klant</th>
                <th style={{ padding: "6px 8px", fontWeight: 600 }}>Vervalt</th>
                <th style={{ padding: "6px 8px", fontWeight: 600 }}>Status</th>
                <th style={{ padding: "6px 8px", fontWeight: 600, textAlign: "right" }}>Bedrag</th>
              </tr>
            </thead>
            <tbody>
              {zichtbaar.map((f) => (
                <tr
                  key={f.nr}
                  onClick={() => setGekozen(f.nr)}
                  style={{
                    cursor: "pointer",
                    background: gekozen === f.nr ? "color-mix(in srgb, var(--text) 8%, transparent)" : undefined,
                  }}
                >
                  <td style={{ padding: "9px 8px", color: "var(--text-3)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                    <button
                      type="button"
                      onClick={() => setGekozen(f.nr)}
                      style={{ all: "unset", cursor: "pointer" }}
                      aria-label={`${f.nr} van ${f.klant} tonen`}
                      aria-pressed={gekozen === f.nr}
                    >
                      {f.nr}
                    </button>
                  </td>
                  <td style={{ padding: "9px 8px", whiteSpace: "nowrap" }}>
                    <span style={rij}>
                      <Avatar name={f.klant} size={22} color={f.kleur} /> {f.klant}
                    </span>
                  </td>
                  <td style={{ padding: "9px 8px", color: "var(--text-3)", whiteSpace: "nowrap" }}>{f.vervalt}</td>
                  <td style={{ padding: "9px 8px" }}>
                    <Badge tone={STATUS_TONE[status(f)]} size="sm" dot>
                      {status(f)}
                    </Badge>
                  </td>
                  <td
                    style={{
                      padding: "9px 8px",
                      textAlign: "right",
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {f.bedrag}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Paneel>

        <div style={{ flex: "1 1 240px", display: "grid", gap: 10, alignContent: "start" }}>
          <div
            data-theme="light"
            style={{
              padding: 18,
              borderRadius: 18,
              background: "var(--surface)",
              color: "var(--text)",
              minHeight: 260,
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            <div style={{ ...rij, justifyContent: "space-between" }}>
              <strong>{factuur.nr}</strong>
              <Badge tone={STATUS_TONE[status(factuur)]} size="sm" dot>
                {status(factuur)}
              </Badge>
            </div>
            <div style={{ ...klein, fontSize: 10.5, letterSpacing: ".06em", textTransform: "uppercase", marginTop: 10 }}>
              Gefactureerd aan
            </div>
            <div style={{ fontSize: 19, fontWeight: 700 }}>{factuur.klant}</div>
            <div style={klein}>Vervalt {factuur.vervalt}</div>
            <div style={{ ...rij, justifyContent: "space-between", marginTop: 14, fontSize: 13 }}>
              <span>Abonnement</span>
              <strong>{factuur.bedrag}</strong>
            </div>
            <div style={{ ...rij, justifyContent: "space-between", fontSize: 13 }}>
              <span>Btw</span>
              <strong>$0</strong>
            </div>
            <div
              style={{ ...rij, justifyContent: "space-between", marginTop: "auto", paddingTop: 10, borderTop: "1px solid var(--border)" }}
            >
              <strong>Totaal</strong>
              <strong>{factuur.bedrag}</strong>
            </div>
          </div>
          <div style={{ ...rij, gap: 6, flexWrap: "wrap" }}>
            <Button
              size="sm"
              icon={<Icon name="check" />}
              disabled={status(factuur) === "betaald"}
              onClick={() => setBetaald((lijst) => [...lijst, factuur.nr])}
              style={{ background: "var(--green)", borderRadius: 999 }}
            >
              Betaald
            </Button>
            <Button size="sm" variant="secondary" icon={<Icon name="mail" />} style={{ borderRadius: 999 }}>
              Herinneren
            </Button>
            <Button size="sm" variant="secondary" icon={<Icon name="download" />} style={{ borderRadius: 999 }}>
              Downloaden
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
