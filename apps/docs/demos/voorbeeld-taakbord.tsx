"use client";
import { useState } from "react";
import { Avatar, AvatarGroup, Badge, Icon, Input, Kanban, Progress, ProgressCircle, type KanbanCard } from "@projectx/ui";

type Tag = "Design" | "Build" | "Copy";
const TOON: Record<Tag, "violet" | "blue" | "amber"> = { Design: "violet", Build: "blue", Copy: "amber" };

interface Taak {
  id: string;
  titel: string;
  tag: Tag;
  wie: string;
  /** Alleen voor taken die bezig zijn. */
  voortgang?: number;
}

const BEGIN: Record<string, Taak[]> = {
  todo: [
    { id: "t1", titel: "FAQ-pagina schrijven", tag: "Copy", wie: "Lena" },
    { id: "t2", titel: "Boekingsformulier toevoegen", tag: "Build", wie: "Tom" },
  ],
  bezig: [
    { id: "t3", titel: "Animatie op de homepage", tag: "Build", wie: "Sara", voortgang: 60 },
    { id: "t4", titel: "Foto's kiezen voor de aanbiedingen", tag: "Design", wie: "Lena", voortgang: 35 },
  ],
  klaar: [
    { id: "t5", titel: "Logo en kleuren", tag: "Design", wie: "Sara" },
    { id: "t6", titel: "Sitemap", tag: "Copy", wie: "Tom" },
    { id: "t7", titel: "Indeling homepage", tag: "Design", wie: "Davey" },
  ],
};

function kaart(t: Taak, kolom: string): KanbanCard {
  return {
    id: t.id,
    title: t.titel,
    tone: kolom === "klaar" ? "green" : TOON[t.tag],
    footer: (
      <div style={{ display: "grid", gap: 8, width: "100%" }}>
        {kolom === "bezig" && t.voortgang !== undefined ? <Progress value={t.voortgang} size="sm" aria-label={`Voortgang ${t.titel}`} /> : null}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Badge tone={TOON[t.tag]} size="sm">{t.tag}</Badge>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, marginLeft: "auto", fontSize: 12, color: "var(--text-3)" }}>
            <Avatar name={t.wie} size={20} />
            {t.wie}
          </span>
          {kolom === "klaar" ? <Icon name="check" size={15} style={{ color: "var(--green)" }} aria-label="Klaar" /> : null}
        </div>
      </div>
    ),
  };
}

export default function Demo() {
  const [taken, setTaken] = useState(BEGIN);
  const [nieuw, setNieuw] = useState("");

  const kaarten = Object.fromEntries(Object.entries(taken).map(([k, lijst]) => [k, lijst.map((t) => kaart(t, k))]));
  const totaal = Object.values(taken).reduce((n, l) => n + l.length, 0);
  const klaar = taken.klaar.length;
  const procent = totaal ? Math.round((klaar / totaal) * 100) : 0;

  const toevoegen = () => {
    const titel = nieuw.trim();
    if (!titel) return;
    setTaken((b) => ({ ...b, todo: [...b.todo, { id: "n" + Date.now(), titel, tag: "Build", wie: "Davey" }] }));
    setNieuw("");
  };

  return (
    <div style={{ display: "grid", gap: 16, width: "100%", padding: 18, borderRadius: "var(--r-xl)", background: "var(--surface-2)", border: "1px solid var(--border)" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <div style={{ marginRight: "auto" }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Website-lancering</h3>
          <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-3)" }}>Sleep een taak naar Klaar en de ring loopt verder vol.</p>
        </div>
        <AvatarGroup size={28}>
          <Avatar name="Sara" />
          <Avatar name="Lena" />
          <Avatar name="Tom" />
          <Avatar name="Davey" />
        </AvatarGroup>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ProgressCircle value={procent} size={44} thickness={5} tone="green" showValue aria-label={`${procent}% klaar`} />
          <span style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.3 }}>
            {klaar} van {totaal}
            <br />
            klaar
          </span>
        </div>
      </header>
      <Kanban
        columns={[
          { id: "todo", title: "Te doen" },
          { id: "bezig", title: "Bezig" },
          { id: "klaar", title: "Klaar" },
        ]}
        cards={kaarten}
        onMove={({ cardId, from, to, index }) =>
          setTaken((b) => {
            const taak = b[from].find((t) => t.id === cardId);
            if (!taak) return b;
            const zonder = { ...b, [from]: b[from].filter((t) => t.id !== cardId) };
            const doel = [...zonder[to]];
            doel.splice(index, 0, to === "bezig" && taak.voortgang === undefined ? { ...taak, voortgang: 10 } : taak);
            return { ...zonder, [to]: doel };
          })
        }
        columnFooter={(kolom) =>
          kolom.id === "todo" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                toevoegen();
              }}
            >
              <Input size="sm" value={nieuw} onChange={(e) => setNieuw(e.target.value)} placeholder="+ Taak toevoegen" aria-label="Nieuwe taak" />
            </form>
          ) : null
        }
      />
    </div>
  );
}
