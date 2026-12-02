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
  type ChatReceipt,
} from "@projectx/ui";

interface Bericht {
  id: number;
  van: "me" | "them";
  auteur?: string;
  tekst: string;
  tijd: string;
  receipt?: ChatReceipt;
  foto?: boolean;
}

const GESPREKKEN = [
  { id: "familie", naam: "Familie 🏡", kleur: "var(--amber)", sub: "Mama, Papa, Lien, jij", groep: true, ongelezen: 3, gedempt: false },
  { id: "lien", naam: "Lien", kleur: "var(--violet)", sub: "online", groep: false, ongelezen: 0, gedempt: false },
  { id: "voetbal", naam: "Voetbal zondag ⚽", kleur: "var(--green)", sub: "14 deelnemers", groep: true, ongelezen: 12, gedempt: true },
  { id: "tom", naam: "Tom Peeters", kleur: "var(--blue)", sub: "laatst gezien om 21:14", groep: false, ongelezen: 0, gedempt: false },
];

const AUTEUR_KLEUR: Record<string, string> = { Mama: "var(--red)", Papa: "var(--blue)", Lien: "var(--violet)", Jens: "var(--green)" };

const START: Record<string, Bericht[]> = {
  familie: [
    { id: 1, van: "them", auteur: "Mama", tekst: "Wie komt er zondag eten? 🍝", tijd: "18:02" },
    { id: 2, van: "them", auteur: "Papa", tekst: "Ik breng dessert mee", tijd: "18:05" },
    { id: 3, van: "me", tekst: "Ik ben er! Rond 12u?", tijd: "18:11", receipt: "read" },
    { id: 4, van: "them", auteur: "Lien", tekst: "Kijk wat ik vandaag zag", tijd: "19:40", foto: true },
    { id: 5, van: "them", auteur: "Lien", tekst: "Zo mooi 😍", tijd: "19:40" },
  ],
  lien: [
    { id: 1, van: "them", tekst: "Heb je de foto's al gezien?", tijd: "20:15" },
    { id: 2, van: "me", tekst: "Ja, prachtig!", tijd: "20:16", receipt: "read" },
  ],
  voetbal: [{ id: 1, van: "them", auteur: "Jens", tekst: "Wie neemt de ballen mee?", tijd: "17:30" }],
  tom: [{ id: 1, van: "me", tekst: "Tot morgen 👋", tijd: "gisteren", receipt: "delivered" }],
};

const nu = () => new Date().toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });

export default function Demo() {
  const [actief, setActief] = useState("familie");
  const [view, setView] = useState<"list" | "conversation">("list");
  const [gesprekken, setGesprekken] = useState(START);
  const [gelezen, setGelezen] = useState<string[]>(["familie"]);
  const [opname, setOpname] = useState(false);
  const gesprek = GESPREKKEN.find((g) => g.id === actief)!;
  const berichten = gesprekken[actief];

  const stuur = (tekst: string) => {
    const id = Date.now();
    const doel = actief;
    setGesprekken((alle) => ({ ...alle, [doel]: [...alle[doel], { id, van: "me", tekst, tijd: nu(), receipt: "sent" }] }));
    // Eén vinkje, dan twee grijze, dan twee blauwe.
    window.setTimeout(() => zetReceipt(doel, id, "delivered"), 700);
    window.setTimeout(() => zetReceipt(doel, id, "read"), 1600);
  };
  const zetReceipt = (doel: string, id: number, receipt: ChatReceipt) =>
    setGesprekken((alle) => ({ ...alle, [doel]: alle[doel].map((b) => (b.id === id ? { ...b, receipt } : b)) }));

  return (
    <Chat look="messenger" view={view} style={{ width: "100%", height: 520 }}>
      <ConversationList
        heading="Chats"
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
          const voorbeeld = laatste.foto ? "📷 Foto" : laatste.tekst;
          return (
            <ConversationItem
              key={g.id}
              value={g.id}
              name={g.naam}
              avatar={<Avatar name={g.naam} color={g.kleur} size={46} />}
              preview={g.groep && laatste.auteur ? `${laatste.auteur}: ${voorbeeld}` : voorbeeld}
              receipt={laatste.van === "me" ? laatste.receipt : undefined}
              time={laatste.tijd}
              unread={gelezen.includes(g.id) ? 0 : g.ongelezen}
              muted={g.gedempt}
            />
          );
        })}
      </ConversationList>
      <ChatPane>
        <ChatHeader
          onBack={() => setView("list")}
          avatar={<Avatar name={gesprek.naam} color={gesprek.kleur} size={40} />}
          name={gesprek.naam}
          status={opname ? "spraakbericht opnemen…" : gesprek.sub}
          actions={
            <>
              <ChatAction aria-label="Videobellen">
                <Icon name="video" size={18} />
              </ChatAction>
              <ChatAction aria-label="Bellen">
                <Icon name="phone" size={17} />
              </ChatAction>
              <ChatAction aria-label="Meer opties">
                <Icon name="moreVertical" size={18} />
              </ChatAction>
            </>
          }
        />
        <ChatMessages>
          <ChatDay>Vandaag</ChatDay>
          {berichten.map((b, i) => {
            const eerste = berichten[i - 1]?.van !== b.van || berichten[i - 1]?.auteur !== b.auteur;
            return (
              <ChatBubble
                key={b.id}
                from={b.van}
                time={b.tijd}
                receipt={b.receipt}
                tail={eerste}
                author={
                  gesprek.groep && b.van === "them" && eerste ? (
                    <span style={{ color: AUTEUR_KLEUR[b.auteur ?? ""] }}>{b.auteur}</span>
                  ) : undefined
                }
                media={
                  b.foto ? (
                    <div
                      role="img"
                      aria-label="Foto van een zonsondergang"
                      style={{
                        width: 240,
                        maxWidth: "100%",
                        aspectRatio: "4 / 3",
                        background: "linear-gradient(180deg, var(--violet), var(--red) 55%, var(--amber))",
                      }}
                    />
                  ) : undefined
                }
              >
                {b.foto ? undefined : b.tekst}
              </ChatBubble>
            );
          })}
        </ChatMessages>
        <ChatInput
          onSend={stuur}
          placeholder="Bericht"
          onVoice={() => setOpname((aan) => !aan)}
          start={
            <ChatAction aria-label="Emoji">
              <Icon name="smile" size={20} />
            </ChatAction>
          }
          end={
            <>
              <ChatAction aria-label="Bijlage">
                <Icon name="paperclip" size={19} />
              </ChatAction>
              <ChatAction aria-label="Camera">
                <Icon name="camera" size={19} />
              </ChatAction>
            </>
          }
        />
      </ChatPane>
    </Chat>
  );
}
