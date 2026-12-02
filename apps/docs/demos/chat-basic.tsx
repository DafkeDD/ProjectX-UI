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
  ChatTyping,
  ConversationItem,
  ConversationList,
  Icon,
  type ChatReceipt,
} from "@projectx/ui";

interface Bericht {
  id: number;
  van: "me" | "them";
  tekst: string;
  tijd: string;
  receipt?: ChatReceipt;
}

const CONTACTEN = [
  { id: "dana", naam: "Dana Whitfield", sub: "Acme Corp", kleur: "var(--violet)", status: "online" as const, tijd: "10:03", ongelezen: 0 },
  { id: "jonah", naam: "Jonah Kim", sub: "Vela Health", kleur: "var(--blue)", status: "online" as const, tijd: "08:41", ongelezen: 1 },
  {
    id: "sara",
    naam: "Sara Ali",
    sub: "Kestrel Robotics",
    kleur: "var(--green)",
    status: "offline" as const,
    tijd: "gisteren",
    ongelezen: 0,
  },
];

const START: Record<string, Bericht[]> = {
  dana: [
    { id: 1, van: "them", tekst: "Bedankt voor het herwerkte voorstel, Mira.", tijd: "09:12" },
    { id: 2, van: "me", tekst: "Graag gedaan. Met een looptijd van 3 jaar komt het op $84k.", tijd: "09:20", receipt: "read" },
    { id: 3, van: "them", tekst: "Kunnen de onboardinguren er nog bij?", tijd: "10:02" },
    { id: 4, van: "them", tekst: "Dan denk ik dat we deze week kunnen tekenen.", tijd: "10:03" },
  ],
  jonah: [{ id: 1, van: "them", tekst: "Kan je bij het aankoopgesprek zijn?", tijd: "08:41" }],
  sara: [{ id: 1, van: "me", tekst: "Ik stuur de prijslijst straks door.", tijd: "gisteren", receipt: "delivered" }],
};

const nu = () => new Date().toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });

export default function Demo() {
  const [actief, setActief] = useState("dana");
  const [view, setView] = useState<"list" | "conversation">("list");
  const [gesprekken, setGesprekken] = useState(START);
  const [typt, setTypt] = useState(false);
  const contact = CONTACTEN.find((c) => c.id === actief)!;
  const berichten = gesprekken[actief];

  const stuur = (tekst: string) => {
    const id = Date.now();
    setGesprekken((alle) => ({ ...alle, [actief]: [...alle[actief], { id, van: "me", tekst, tijd: nu(), receipt: "sent" }] }));
    // Even later gelezen, dan typt de ander en komt er een antwoord.
    const gesprek = actief;
    window.setTimeout(() => {
      setGesprekken((alle) => ({ ...alle, [gesprek]: alle[gesprek].map((b) => (b.id === id ? { ...b, receipt: "read" } : b)) }));
      setTypt(true);
    }, 900);
    window.setTimeout(() => {
      setTypt(false);
      setGesprekken((alle) => ({
        ...alle,
        [gesprek]: [...alle[gesprek], { id: id + 1, van: "them", tekst: "Top, dank je!", tijd: nu() }],
      }));
    }, 2400);
  };

  return (
    <Chat view={view} style={{ width: "100%", height: 480 }}>
      <ConversationList
        searchable
        value={actief}
        onValueChange={(waarde) => {
          setActief(waarde);
          setView("conversation");
          setTypt(false);
        }}
      >
        {CONTACTEN.map((c) => {
          const laatste = gesprekken[c.id][gesprekken[c.id].length - 1];
          return (
            <ConversationItem
              key={c.id}
              value={c.id}
              name={c.naam}
              avatar={<Avatar name={c.naam} color={c.kleur} status={c.status} size={40} />}
              preview={laatste.tekst}
              receipt={laatste.van === "me" ? laatste.receipt : undefined}
              time={laatste.tijd}
              unread={c.id === actief ? 0 : c.ongelezen}
            />
          );
        })}
      </ConversationList>
      <ChatPane>
        <ChatHeader
          onBack={() => setView("list")}
          avatar={<Avatar name={contact.naam} color={contact.kleur} status={contact.status} size={38} />}
          name={contact.naam}
          status={typt ? "typt…" : `${contact.sub} · ${contact.status === "online" ? "online" : "offline"}`}
          actions={
            <>
              <ChatAction aria-label="Bellen">
                <Icon name="phone" size={17} />
              </ChatAction>
              <ChatAction aria-label="Videobellen">
                <Icon name="video" size={17} />
              </ChatAction>
            </>
          }
        />
        <ChatMessages>
          <ChatDay>Vandaag</ChatDay>
          {berichten.map((b, i) => (
            <ChatBubble key={b.id} from={b.van} time={b.tijd} receipt={b.receipt} tail={berichten[i - 1]?.van !== b.van}>
              {b.tekst}
            </ChatBubble>
          ))}
          {typt && <ChatTyping />}
        </ChatMessages>
        <ChatInput onSend={stuur} placeholder={`Bericht aan ${contact.naam.split(" ")[0]}…`} />
      </ChatPane>
    </Chat>
  );
}
