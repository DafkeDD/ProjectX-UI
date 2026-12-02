"use client";
import { useState } from "react";
import {
  Avatar,
  Chat,
  ChatAction,
  ChatAside,
  ChatBubble,
  ChatDay,
  ChatHeader,
  ChatInput,
  ChatMessages,
  ChatPane,
  ChatTyping,
  ConversationItem,
  ConversationList,
  Icon,
} from "@projectx/ui";

interface Bericht {
  id: number;
  wie: string;
  tekst: string;
  tijd: string;
}

const LEDEN = [
  { naam: "Mira", kleur: "var(--violet)", rol: "Beheerder", status: "online" as const },
  { naam: "Kobe", kleur: "var(--green)", rol: "Beheerder", status: "online" as const },
  { naam: "Lotte", kleur: "var(--amber)", rol: "Lid", status: "online" as const },
  { naam: "Arne", kleur: "var(--red)", rol: "Lid", status: "busy" as const },
  { naam: "Yasmine", kleur: "var(--blue)", rol: "Lid", status: "offline" as const },
];
const LID = Object.fromEntries(LEDEN.map((l) => [l.naam, l]));

const KANALEN = [
  { id: "algemeen", naam: "algemeen", onderwerp: "Alles over de community", ongelezen: 0 },
  { id: "showcase", naam: "showcase", onderwerp: "Laat zien wat je bouwde", ongelezen: 5 },
  { id: "hulp", naam: "hulp", onderwerp: "Vragen? Stel ze hier", ongelezen: 2 },
  { id: "off-topic", naam: "off-topic", onderwerp: "Alles wat nergens anders past", ongelezen: 0 },
];

const START: Record<string, Bericht[]> = {
  algemeen: [
    { id: 1, wie: "Kobe", tekst: "Welkom aan alle nieuwe leden! 👋", tijd: "Vandaag om 19:02" },
    { id: 2, wie: "Kobe", tekst: "Lees zeker de regels even door.", tijd: "Vandaag om 19:02" },
    { id: 3, wie: "Lotte", tekst: "Iemand zin in een game-avond vrijdag?", tijd: "Vandaag om 19:40" },
    { id: 4, wie: "Arne", tekst: "Ik ben erbij! 🎮", tijd: "Vandaag om 19:41" },
    { id: 5, wie: "Arne", tekst: "Om 20u?", tijd: "Vandaag om 19:41" },
  ],
  showcase: [{ id: 1, wie: "Yasmine", tekst: "Mijn nieuwe portfolio staat online ✨", tijd: "Gisteren om 21:10" }],
  hulp: [{ id: 1, wie: "Lotte", tekst: "Hoe zet ik meldingen uit voor één kanaal?", tijd: "Gisteren om 16:22" }],
  "off-topic": [{ id: 1, wie: "Arne", tekst: "Wie heeft die nieuwe film al gezien?", tijd: "ma om 22:05" }],
};

export default function Demo() {
  const [actief, setActief] = useState("algemeen");
  const [view, setView] = useState<"list" | "conversation">("list");
  const [kanalen, setKanalen] = useState(START);
  const [gelezen, setGelezen] = useState<string[]>(["algemeen"]);
  const [typt, setTypt] = useState(false);
  const kanaal = KANALEN.find((k) => k.id === actief)!;
  const berichten = kanalen[actief];

  const stuur = (tekst: string) => {
    const doel = actief;
    setKanalen((alle) => ({ ...alle, [doel]: [...alle[doel], { id: Date.now(), wie: "Mira", tekst, tijd: "Vandaag om nu" }] }));
    window.setTimeout(() => setTypt(true), 600);
    window.setTimeout(() => {
      setTypt(false);
      setKanalen((alle) => ({
        ...alle,
        [doel]: [...alle[doel], { id: Date.now(), wie: "Kobe", tekst: "Nice! 🔥", tijd: "Vandaag om nu" }],
      }));
    }, 2000);
  };

  return (
    <div data-theme="dark" style={{ width: "100%", borderRadius: "var(--r-lg)" }}>
      <Chat look="community" view={view} style={{ height: 540 }}>
        <ConversationList
          heading="Tekstkanalen"
          searchable
          searchPlaceholder="Kanaal zoeken"
          aria-label="Kanalen"
          value={actief}
          onValueChange={(waarde) => {
            setActief(waarde);
            setView("conversation");
            setGelezen((lijst) => [...lijst, waarde]);
            setTypt(false);
          }}
        >
          {KANALEN.map((k) => (
            <ConversationItem
              key={k.id}
              value={k.id}
              name={k.naam}
              avatar={<Icon name="hash" size={18} />}
              unread={gelezen.includes(k.id) ? 0 : k.ongelezen}
            />
          ))}
        </ConversationList>
        <ChatPane>
          <ChatHeader
            onBack={() => setView("list")}
            avatar={<Icon name="hash" size={20} />}
            name={kanaal.naam}
            status={typt ? "Kobe is aan het typen…" : kanaal.onderwerp}
            actions={
              <>
                <ChatAction aria-label="Meldingen">
                  <Icon name="bell" size={17} />
                </ChatAction>
                <ChatAction aria-label="Leden">
                  <Icon name="users" size={17} />
                </ChatAction>
              </>
            }
          />
          <ChatMessages>
            <ChatDay>2 december 2026</ChatDay>
            {berichten.map((b, i) => {
              const lid = LID[b.wie];
              return (
                <ChatBubble
                  key={b.id}
                  from={b.wie === "Mira" ? "me" : "them"}
                  tail={berichten[i - 1]?.wie !== b.wie}
                  author={<span style={{ color: lid.kleur }}>{b.wie}</span>}
                  time={b.tijd}
                  avatar={<Avatar name={b.wie} color={lid.kleur} size={40} />}
                >
                  {b.tekst}
                </ChatBubble>
              );
            })}
            {typt && <ChatTyping />}
          </ChatMessages>
          <ChatInput
            placeholder={`Bericht naar #${kanaal.naam}`}
            onSend={stuur}
            start={
              <ChatAction aria-label="Bestand toevoegen">
                <Icon name="plus" size={18} />
              </ChatAction>
            }
            end={
              <ChatAction aria-label="Emoji">
                <Icon name="smile" size={19} />
              </ChatAction>
            }
          />
        </ChatPane>
        <ChatAside aria-label="Leden">
          {(["online", "offline"] as const).map((groep) => {
            const lijst = LEDEN.filter((l) => (groep === "online" ? l.status !== "offline" : l.status === "offline"));
            return (
              <div key={groep} style={{ marginBottom: 18 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: ".05em",
                    textTransform: "uppercase",
                    color: "var(--text-3)",
                    marginBottom: 8,
                  }}
                >
                  {groep === "online" ? "Online" : "Offline"} — {lijst.length}
                </div>
                {lijst.map((l) => (
                  <div
                    key={l.naam}
                    style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 4px", opacity: groep === "offline" ? 0.5 : 1 }}
                  >
                    <Avatar name={l.naam} color={l.kleur} status={l.status} size={32} />
                    <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                      <span style={{ fontWeight: 600, color: l.kleur }}>{l.naam}</span>
                      <span style={{ fontSize: 11.5, color: "var(--text-3)" }}>{l.rol}</span>
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </ChatAside>
      </Chat>
    </div>
  );
}
