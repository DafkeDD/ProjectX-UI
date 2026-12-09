"use client";
import { useEffect, useState } from "react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, BatteryCharge, Button, Command, CommandGroup, CommandInput,
  CommandItem, CommandList, DynamicIsland, Icon, LiquidTab, LiquidTabs, LongPressMenu, NotificationBell, PatternLock,
  PullToRefresh, ReactionPicker, SlideToConfirm, SortableList, StreakCounter, TiltCard, ToastProvider, TypingBubble,
  UndoCountdown, VelocitySlider, VoiceNote, useToast,
} from "@projectx/ui";
import { SwipeToDelete } from "@projectx/ui/motion";

const vak: React.CSSProperties = {
  display: "grid", gridTemplateRows: "1fr auto", justifyItems: "center", alignItems: "center", gap: 14, minHeight: 230,
  padding: "20px 14px 16px", border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)",
  minWidth: 0,
};
const naam: React.CSSProperties = { fontSize: 14, fontWeight: 700, color: "var(--text)" };
const vol: React.CSSProperties = { width: "100%", display: "grid", gap: 6, justifyItems: "stretch" };

function Tegel({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div style={vak}>
      <div style={{ ...vol, justifyItems: "center" }}>{children}</div>
      <span style={naam}>{titel}</span>
    </div>
  );
}

function Bel() {
  const [n, setN] = useState(2);
  return <NotificationBell size="lg" count={n} onClick={() => setN((x) => x + 1)} />;
}

function Tabs() {
  const [tab, setTab] = useState("home");
  return (
    <LiquidTabs value={tab} onValueChange={setTab} aria-label="Micro-menu">
      <LiquidTab value="home" label="Start" icon={<Icon name="home" />} />
      <LiquidTab value="ontdek" label="Ontdekken" icon={<Icon name="globe" />} />
      <LiquidTab value="profiel" label="Profiel" icon={<Icon name="user" />} />
    </LiquidTabs>
  );
}

function Meldingen() {
  const toast = useToast();
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <Button size="sm" onClick={() => toast.success("Build geslaagd")}>Build geslaagd</Button>
      <Button size="sm" variant="secondary" onClick={() => toast.info("Nieuw antwoord")}>Nieuw antwoord</Button>
    </div>
  );
}

function Verversen() {
  const [lijst, setLijst] = useState(["Boeken  −12,50", "Terugbetaling  +18,00", "Koffie  −4,20"]);
  return (
    <PullToRefresh
      style={{ width: "100%", height: 150 }}
      onRefresh={() => new Promise<void>((r) => setTimeout(() => { setLijst((l) => [`Rente  +0,${l.length}2`, ...l]); r(); }, 900))}
    >
      <ul style={{ listStyle: "none", margin: 0, padding: 4, display: "grid", gap: 6 }}>
        {lijst.map((b) => (
          <li key={b} style={{ padding: "7px 10px", borderRadius: "var(--r-md)", background: "var(--surface-2)", fontSize: 13, whiteSpace: "pre" }}>{b}</li>
        ))}
      </ul>
    </PullToRefresh>
  );
}

function Typen() {
  const [stap, setStap] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setStap((s) => (s + 1) % 4), [900, 1600, 3200, 600][stap]);
    return () => clearTimeout(t);
  }, [stap]);
  return (
    <div style={{ ...vol, minHeight: 90 }}>
      <TypingBubble side="me">Hoe laat?</TypingBubble>
      {stap >= 1 && stap <= 2 && <TypingBubble typing={stap === 1}>Over 5 minuten</TypingBubble>}
    </div>
  );
}

function Batterij() {
  const [v, setV] = useState(100);
  return <BatteryCharge size="lg" value={v} charging={v === 100} onClick={() => setV((x) => (x === 100 ? 18 : 100))} style={{ cursor: "pointer" }} />;
}

function Reeks() {
  const [n, setN] = useState(4);
  return (
    <button type="button" onClick={() => setN((x) => x + 1)} style={{ border: 0, background: "none", padding: 0, cursor: "pointer", color: "inherit" }} aria-label="Dag voltooid">
      <StreakCounter count={n} />
    </button>
  );
}

function Vegen() {
  const begin = [
    { id: 1, t: "Stand-up", u: "9:41" },
    { id: 2, t: "Factuur 204", u: "8:15" },
    { id: 3, t: "Planning Q3", u: "di" },
  ];
  const [lijst, setLijst] = useState(begin);
  return (
    <div style={vol}>
      {lijst.map((r) => (
        <SwipeToDelete key={r.id} onDelete={() => setLijst((l) => (l.length === 1 ? begin : l.filter((x) => x.id !== r.id)))}>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", fontSize: 13, fontWeight: 600, background: "var(--surface-2)", borderRadius: "var(--r-md)" }}>
            <span>{r.t}</span>
            <span style={{ color: "var(--text-3)", fontVariantNumeric: "tabular-nums" }}>{r.u}</span>
          </div>
        </SwipeToDelete>
      ))}
    </div>
  );
}

export default function Demo() {
  return (
    <ToastProvider>
      <div style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 232px), 1fr))", gap: 12 }}>
        <Tegel titel="Accordeon">
          <Accordion style={{ width: "100%" }}>
            {["Verzending", "Retour", "Garantie"].map((t) => (
              <AccordionItem key={t} value={t}>
                <AccordionTrigger>{t}</AccordionTrigger>
                <AccordionContent>Alles over {t.toLowerCase()}.</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Tegel>
        <Tegel titel="Bel die rinkelt"><Bel /></Tegel>
        <Tegel titel="Vloeiende tabs"><Tabs /></Tegel>
        <Tegel titel="Dynamisch eiland">
          <DynamicIsland art={<Icon name="volume" />} title="Tides" subtitle="Nova" label="Nu speelt Tides van Nova" />
        </Tegel>

        <Tegel titel="Snelheidsschuif">
          <div style={vol}><VelocitySlider defaultValue={54} aria-label="Volume" /></div>
        </Tegel>
        <Tegel titel="Spraakbericht"><VoiceNote /></Tegel>
        <Tegel titel="Reactie kiezen">
          <ReactionPicker counts={{ "🎉": 2 }}>Redesign staat live</ReactionPicker>
        </Tegel>
        <Tegel titel="Meldingen stapelen"><Meldingen /></Tegel>

        <Tegel titel="Trekken om te verversen"><Verversen /></Tegel>
        <Tegel titel="Slepen om te ordenen">
          <SortableList
            aria-label="Stappen"
            style={{ width: "100%" }}
            defaultItems={[{ id: "o", label: "Ontwerp" }, { id: "b", label: "Bouwen" }, { id: "l", label: "Lanceren" }]}
          />
        </Tegel>
        <Tegel titel="Ontgrendelpatroon">
          <PatternLock onComplete={(p) => p.join() === "0,3,6,7,8"} style={{ padding: 10, gap: 8, ["--lui-pattern-size" as string]: "140px" }} />
        </Tegel>
        <Tegel titel="Aftellen met ongedaan maken">
          <div style={vol}><UndoCountdown label="Rapport.pdf" /></div>
        </Tegel>

        <Tegel titel="Schuif om te bevestigen">
          <SlideToConfirm label="Schuif om te betalen" doneLabel="Betaald" resetAfter={2000} />
        </Tegel>
        <Tegel titel="Typballon"><Typen /></Tegel>
        <Tegel titel="Kantelkaart">
          <TiltCard>
            <div style={{ width: 170, height: 106, borderRadius: "var(--r-xl)", background: "var(--accent)", display: "grid", alignContent: "space-between", padding: "14px 0" }}>
              <span style={{ height: 16, background: "var(--accent-active)" }} />
              <span style={{ height: 8, width: 70, margin: "0 14px", borderRadius: 4, background: "var(--accent-fg)" }} />
            </div>
          </TiltCard>
        </Tegel>
        <Tegel titel="Vasthoudmenu">
          <div style={{ minHeight: 150 }}>
            <LongPressMenu
              label="Foto"
              items={[
                { label: "Vastzetten", icon: <Icon name="mapPin" size={15} /> },
                { label: "Bewerken", icon: <Icon name="edit" size={15} /> },
                { label: "Delen", icon: <Icon name="share" size={15} /> },
              ]}
            >
              <Icon name="image" size={26} />
            </LongPressMenu>
          </div>
        </Tegel>

        <Tegel titel="Batterij laden"><Batterij /></Tegel>
        <Tegel titel="Reeks met vlam"><Reeks /></Tegel>
        <Tegel titel="Commandopalet">
          <div style={{ width: "100%", border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", fontSize: 13 }}>
            <Command>
              <CommandInput placeholder="Zoeken…" />
              <CommandList style={{ maxHeight: 120 }}>
                <CommandGroup heading="Acties">
                  <CommandItem icon={<Icon name="file" />}>Nieuw bestand</CommandItem>
                  <CommandItem icon={<Icon name="users" />}>Team uitnodigen</CommandItem>
                  <CommandItem icon={<Icon name="settings" />}>Instellingen</CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </div>
        </Tegel>
        <Tegel titel="Vegen om te verwijderen"><Vegen /></Tegel>
      </div>
    </ToastProvider>
  );
}
