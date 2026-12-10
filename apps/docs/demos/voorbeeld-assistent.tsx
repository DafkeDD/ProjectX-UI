"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar, Badge, Button, Icon, PromptInput, StreamingText, Thinking, ToolCall } from "@projectx/ui";

interface Beurt {
  id: number;
  van: "jij" | "assistent";
  tekst: string;
  /** Alleen voor antwoorden: wat de assistent opzocht. */
  tool?: { name: string; summary: string; input: Record<string, unknown> };
  denkt?: boolean;
}

const ANTWOORDEN = [
  {
    tool: { name: "zoek_facturen", summary: "4 open facturen", input: { klant: "Dafke NV", status: "open" } },
    tekst: "Er staan 4 facturen open voor Dafke NV, samen € 3.480. De oudste (F-2026-118) is 23 dagen over tijd. Zal ik een vriendelijke herinnering opstellen?",
  },
  {
    tool: { name: "agenda_vrij", summary: "2 vrije momenten", input: { week: 51, duur: "30 min" } },
    tekst: "Volgende week heb je twee vrije halfuurtjes: dinsdag om 10:30 en donderdag om 14:00. Ik kan voor allebei een uitnodiging klaarzetten.",
  },
  {
    tekst: "Goed idee. Ik houd het kort: een korte begroeting, de openstaande bedragen in een lijstje en een vraag om binnen 7 dagen te betalen.",
  },
];

const VOORSTELLEN = ["Welke facturen staan nog open?", "Wanneer heb ik volgende week tijd?", "Schrijf een herinnering"];

export default function Demo() {
  const [beurten, setBeurten] = useState<Beurt[]>([
    { id: 1, van: "assistent", tekst: "Dag Sam! Vraag me iets over je facturen, agenda of klanten." },
  ]);
  const [tekst, setTekst] = useState("");
  const [bezig, setBezig] = useState(false);
  const ronde = useRef(0);
  const lijst = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const el = lijst.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [beurten]);

  const stuur = (vraag: string) => {
    const schoon = vraag.trim();
    if (!schoon || bezig) return;
    const antwoord = ANTWOORDEN[ronde.current % ANTWOORDEN.length]!;
    ronde.current += 1;
    const id = Date.now();
    setTekst("");
    setBezig(true);
    setBeurten((b) => [...b, { id, van: "jij", tekst: schoon }, { id: id + 1, van: "assistent", tekst: "", denkt: true }]);
    // Even "nadenken", dan het antwoord laten binnenstromen.
    timer.current = window.setTimeout(() => {
      setBeurten((b) => b.map((x) => (x.id === id + 1 ? { ...x, denkt: false, tekst: antwoord.tekst, tool: antwoord.tool } : x)));
    }, 1100);
  };

  return (
    <section
      aria-label="Assistent"
      style={{
        display: "grid", gridTemplateRows: "auto minmax(0, 1fr) auto", height: 600, maxWidth: 760, margin: "0 auto",
        border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)", overflow: "hidden",
      }}
    >
      <header style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
        <span style={{ display: "grid", placeItems: "center", width: 34, height: 34, borderRadius: "var(--r-md)", background: "var(--accent-tint-2)", color: "var(--accent-active)" }}>
          <Icon name="sparkles" size={18} />
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 650, fontSize: 14 }}>Assistent</div>
          <div style={{ fontSize: 12, color: "var(--text-3)" }}>Kent je facturen en agenda</div>
        </div>
        <Badge tone="green" dot>
          online
        </Badge>
        <Button
          size="sm"
          variant="ghost"
          icon={<Icon name="refresh" size={15} />}
          onClick={() => {
            window.clearTimeout(timer.current);
            setBezig(false);
            ronde.current = 0;
            setBeurten((b) => b.slice(0, 1));
          }}
        >
          Nieuw gesprek
        </Button>
      </header>

      <div ref={lijst} role="log" aria-label="Gesprek" aria-live="polite" style={{ overflowY: "auto", padding: 16, display: "grid", gap: 14, alignContent: "start" }}>
        {beurten.map((b) =>
          b.van === "jij" ? (
            <div key={b.id} style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <p style={{ margin: 0, maxWidth: "75%", padding: "9px 13px", borderRadius: "var(--r-lg)", borderEndEndRadius: 4, background: "var(--accent)", color: "var(--accent-fg)", fontSize: 14 }}>
                {b.tekst}
              </p>
              <Avatar name="Sam Wouters" size={30} />
            </div>
          ) : (
            <div key={b.id} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <span aria-hidden="true" style={{ flex: "none", display: "grid", placeItems: "center", width: 30, height: 30, borderRadius: "50%", background: "var(--surface-2)", color: "var(--accent-active)" }}>
                <Icon name="sparkles" size={15} />
              </span>
              <div style={{ display: "grid", gap: 8, maxWidth: "80%", minWidth: 0 }}>
                {b.denkt ? (
                  <Thinking active title="Even kijken…" />
                ) : (
                  <>
                    {b.tool && <ToolCall name={b.tool.name} status="success" summary={b.tool.summary} input={b.tool.input} />}
                    <StreamingText
                      text={b.tekst}
                      instant={b.id === 1}
                      speed={90}
                      as="p"
                      onDone={() => setBezig(false)}
                      style={{ margin: 0, padding: "9px 13px", borderRadius: "var(--r-lg)", borderStartStartRadius: 4, background: "var(--surface-2)", fontSize: 14 }}
                    />
                  </>
                )}
              </div>
            </div>
          ),
        )}
      </div>

      <div style={{ padding: 12, borderTop: "1px solid var(--border)" }}>
        <PromptInput
          value={tekst}
          onValueChange={setTekst}
          onSubmit={stuur}
          streaming={bezig}
          onStop={() => setBezig(false)}
          suggestions={beurten.length < 3 ? VOORSTELLEN : undefined}
          placeholder="Stel een vraag…"
        />
      </div>
    </section>
  );
}
