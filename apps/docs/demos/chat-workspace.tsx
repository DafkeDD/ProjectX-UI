"use client";
import { useState } from "react";
import {
  Avatar,
  Chat,
  ChatAction,
  ChatBubble,
  ChatDay,
  ChatHeader,
  ChatInput,
  ChatMessages,
  ChatPane,
  ConversationItem,
  ConversationList,
  Icon,
} from "@projectx/ui";

interface Bericht {
  id: number;
  van: "me" | "them";
  wie: string;
  tekst: string;
  tijd: string;
}

const GESPREKKEN = [
  { id: "launch", naam: "Lancering Q1", kleur: "var(--violet)", sub: "Kanaal in Marketing", status: undefined, ongelezen: 2 },
  { id: "eva", naam: "Eva Janssens", kleur: "var(--blue)", sub: "Beschikbaar", status: "online" as const, ongelezen: 0 },
  { id: "design", naam: "Designteam", kleur: "var(--amber)", sub: "6 leden", status: undefined, ongelezen: 0 },
  { id: "pieter", naam: "Pieter De Smet", kleur: "var(--green)", sub: "Bezet · in een vergadering", status: "busy" as const, ongelezen: 0 },
];

const KLEUR: Record<string, string> = {
  "Eva Janssens": "var(--blue)",
  "Pieter De Smet": "var(--green)",
  "Noor Vermeulen": "var(--red)",
  Mira: "var(--violet)",
};

const START: Record<string, Bericht[]> = {
  launch: [
    { id: 1, van: "them", wie: "Eva Janssens", tekst: "Goeiemorgen! De nieuwe landingspagina staat op staging.", tijd: "09:02" },
    { id: 2, van: "them", wie: "Eva Janssens", tekst: "Kunnen jullie er vandaag nog naar kijken?", tijd: "09:02" },
    { id: 3, van: "them", wie: "Noor Vermeulen", tekst: "Ziet er strak uit 👌 Enkel de prijstabel springt op mobiel.", tijd: "09:15" },
    { id: 4, van: "me", wie: "Mira", tekst: "Ik pak de prijstabel op en meld me tegen de middag.", tijd: "09:21" },
  ],
  eva: [{ id: 1, van: "them", wie: "Eva Janssens", tekst: "Heb je even tijd om de planning te overlopen?", tijd: "gisteren" }],
  design: [{ id: 1, van: "them", wie: "Pieter De Smet", tekst: "Nieuwe iconenset staat in de gedeelde map.", tijd: "ma" }],
  pieter: [{ id: 1, van: "me", wie: "Mira", tekst: "Bedankt voor de presentatie!", tijd: "vr" }],
};

const nu = () => new Date().toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });

export default function Demo() {
  const [actief, setActief] = useState("launch");
  const [view, setView] = useState<"list" | "conversation">("list");
  const [gesprekken, setGesprekken] = useState(START);
  const [gelezen, setGelezen] = useState<string[]>(["launch"]);
  const gesprek = GESPREKKEN.find((g) => g.id === actief)!;
  const berichten = gesprekken[actief];

  return (
    <Chat look="workspace" view={view} style={{ width: "100%", height: 520 }}>
      <ConversationList
        heading="Chat"
        searchable
        searchPlaceholder="Zoeken"
        value={actief}
        onValueChange={(waarde) => {
          setActief(waarde);
          setView("conversation");
          setGelezen((lijst) => [...lijst, waarde]);
        }}
      >
        {GESPREKKEN.map((g) => {
          const laatste = gesprekken[g.id][gesprekken[g.id].length - 1];
          return (
            <ConversationItem
              key={g.id}
              value={g.id}
              name={g.naam}
              avatar={<Avatar name={g.naam} color={g.kleur} status={g.status} size={34} square={!g.status} />}
              preview={laatste.van === "me" ? `Jij: ${laatste.tekst}` : laatste.tekst}
              time={laatste.tijd}
              unread={gelezen.includes(g.id) ? 0 : g.ongelezen}
            />
          );
        })}
      </ConversationList>
      <ChatPane>
        <ChatHeader
          onBack={() => setView("list")}
          avatar={<Avatar name={gesprek.naam} color={gesprek.kleur} status={gesprek.status} size={34} square={!gesprek.status} />}
          name={gesprek.naam}
          status={gesprek.sub}
          actions={
            <>
              <ChatAction aria-label="Videovergadering">
                <Icon name="video" size={17} />
              </ChatAction>
              <ChatAction aria-label="Bellen">
                <Icon name="phone" size={16} />
              </ChatAction>
              <ChatAction aria-label="Personen">
                <Icon name="users" size={17} />
              </ChatAction>
            </>
          }
        />
        <ChatMessages>
          <ChatDay>Vandaag</ChatDay>
          {berichten.map((b, i) => (
            <ChatBubble
              key={b.id}
              from={b.van}
              tail={berichten[i - 1]?.wie !== b.wie}
              author={b.van === "them" ? b.wie : undefined}
              time={b.tijd}
              avatar={b.van === "them" ? <Avatar name={b.wie} color={KLEUR[b.wie]} size={32} /> : undefined}
            >
              {b.tekst}
            </ChatBubble>
          ))}
        </ChatMessages>
        <ChatInput
          placeholder="Typ een bericht"
          onSend={(tekst) =>
            setGesprekken((alle) => ({
              ...alle,
              [actief]: [...alle[actief], { id: Date.now(), van: "me", wie: "Mira", tekst, tijd: nu() }],
            }))
          }
          end={
            <>
              <ChatAction aria-label="Emoji">
                <Icon name="smile" size={18} />
              </ChatAction>
              <ChatAction aria-label="Bijlage">
                <Icon name="paperclip" size={18} />
              </ChatAction>
            </>
          }
        />
      </ChatPane>
    </Chat>
  );
}
