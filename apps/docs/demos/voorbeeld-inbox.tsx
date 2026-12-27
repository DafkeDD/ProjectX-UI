"use client";
import * as React from "react";
import {
  AvatarStack,
  Avatar,
  Badge,
  Button,
  HoldToDelete,
  Icon,
  PinList,
  Segmented,
  StarButton,
  Switch,
  TimeField,
} from "@projectx/ui";
import { DownloadButton, SendButton, SwipeActions } from "@projectx/ui/motion";

function Tegel({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <figure style={{ display: "grid", gridTemplateRows: "1fr auto", gap: 10, margin: 0, justifyItems: "center" }}>
      <div
        style={{
          display: "grid",
          placeItems: "center",
          width: "100%",
          minHeight: 112,
          padding: 12,
          borderRadius: "var(--r-lg)",
          background: "var(--surface)",
          border: "1px solid var(--border)",
        }}
      >
        {children}
      </div>
      <figcaption style={{ fontSize: 12, fontWeight: 600, color: "var(--text-2)" }}>{titel}</figcaption>
    </figure>
  );
}

function Ongedaan({ tekst, onUndo }: { tekst: string; onUndo: () => void }) {
  return (
    <div role="status" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "6px 8px 6px 12px", borderRadius: "var(--r-full)", border: "1px solid var(--border)", background: "var(--surface)", fontSize: 13, fontWeight: 600 }}>
      <Icon name="checkCircle" size={15} style={{ color: "var(--green)" }} />
      {tekst}
      <Button size="sm" variant="ghost" onClick={onUndo}>
        Ongedaan maken
      </Button>
    </div>
  );
}

function Archiveren() {
  const [weg, setWeg] = React.useState(false);
  if (weg) return <Ongedaan tekst="Gearchiveerd" onUndo={() => setWeg(false)} />;
  return (
    <SwipeActions
      hint
      style={{ width: "100%", borderRadius: "var(--r-md)", border: "1px solid var(--border)" }}
      leading={[{ label: "Archief", icon: "archive", tone: "teal", onAction: () => setWeg(true) }]}
      trailing={[{ label: "Archief", icon: "archive", tone: "teal", onAction: () => setWeg(true) }]}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px" }}>
        <Avatar name="Maya Chen" size={28} />
        <div style={{ display: "grid", minWidth: 0 }}>
          <strong style={{ fontSize: 13 }}>Maya Chen</strong>
          <span style={{ fontSize: 12, color: "var(--text-3)" }}>Designnotities</span>
        </div>
      </div>
    </SwipeActions>
  );
}

function NaarMap() {
  const [aantal, setAantal] = React.useState(3);
  const [boven, setBoven] = React.useState(false);
  const [puls, setPuls] = React.useState(0);
  const verplaats = () => {
    setAantal((n) => n + 1);
    setPuls((n) => n + 1);
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <button
        type="button"
        draggable
        onDragStart={(e) => e.dataTransfer.setData("text/plain", "rapport.pdf")}
        onClick={verplaats}
        aria-label="Rapport.pdf naar de map verplaatsen"
        style={{ display: "grid", placeItems: "center", gap: 2, width: 48, height: 56, border: "1px solid var(--border)", borderRadius: "var(--r-sm)", background: "var(--surface)", cursor: "grab", color: "var(--red)", fontSize: 10, fontWeight: 700 }}
      >
        <Icon name="file" size={18} />
        PDF
      </button>
      <Icon name="arrowRight" size={14} style={{ color: "var(--text-3)" }} />
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setBoven(true);
        }}
        onDragLeave={() => setBoven(false)}
        onDrop={(e) => {
          e.preventDefault();
          setBoven(false);
          verplaats();
        }}
        style={{
          display: "grid",
          placeItems: "center",
          gap: 2,
          width: 78,
          height: 60,
          borderRadius: "var(--r-md)",
          border: `1px dashed ${boven ? "var(--accent)" : "var(--border-strong)"}`,
          background: boven ? "var(--accent-tint)" : "var(--surface-2)",
          color: "var(--accent)",
          transition: "background .2s, border-color .2s",
        }}
      >
        <Icon name="folder" size={20} />
        <span key={puls} aria-live="polite" style={{ fontSize: 11.5, fontWeight: 600, color: "var(--text-2)" }}>
          {aantal} bestanden
        </span>
      </div>
    </div>
  );
}

const LABELS = [
  { value: "werk", label: "Werk", kleur: "var(--blue)" },
  { value: "later", label: "Later", kleur: "var(--amber)" },
  { value: "ideeen", label: "Ideeën", kleur: "var(--violet)" },
];

function Labels() {
  const [label, setLabel] = React.useState("werk");
  const huidig = LABELS.find((l) => l.value === label)!;
  return (
    <div style={{ display: "grid", gap: 10, justifyItems: "center" }}>
      <span
        key={label}
        style={{
          display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 99, fontSize: 12, fontWeight: 600,
          background: `color-mix(in oklab, ${huidig.kleur} 14%, var(--surface))`, color: huidig.kleur, animation: "lui-starbtn-pop .35s var(--ease-pop)",
        }}
      >
        <i style={{ width: 7, height: 7, borderRadius: 99, background: huidig.kleur }} />
        Offerte Q3 · {huidig.label}
      </span>
      <Segmented size="sm" value={label} onValueChange={setLabel} aria-label="Label" options={LABELS.map(({ value, label }) => ({ value, label }))} />
    </div>
  );
}

function AllesGelezen() {
  const [gelezen, setGelezen] = React.useState(false);
  return (
    <button
      type="button"
      onClick={() => setGelezen((g) => !g)}
      aria-label={gelezen ? "Alles gelezen" : "3 ongelezen, markeer alles als gelezen"}
      style={{ position: "relative", display: "grid", placeItems: "center", width: 64, height: 52, border: "1px solid var(--border)", borderRadius: "var(--r-md)", background: "var(--surface-2)", color: "var(--text-2)", cursor: "pointer" }}
    >
      <Icon name="mail" size={26} />
      <span style={{ position: "absolute", top: -8, right: -8 }}>
        {gelezen ? (
          <span style={{ display: "grid", placeItems: "center", width: 20, height: 20, borderRadius: "var(--r-full)", background: "var(--green)", color: "#fff" }}>
            <Icon name="check" size={12} />
          </span>
        ) : (
          <Badge tone="red" size="sm">3</Badge>
        )}
      </span>
    </button>
  );
}

function ConceptWissen() {
  const [weg, setWeg] = React.useState(false);
  if (weg) return <Ongedaan tekst="Verwijderd" onUndo={() => setWeg(false)} />;
  return <HoldToDelete label="Ingedrukt houden" onConfirm={() => setTimeout(() => setWeg(true), 500)} />;
}

export default function Demo() {
  const [stil, setStil] = React.useState(false);
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", padding: 18, borderRadius: "var(--r-xl)", background: "var(--surface-2)", border: "1px solid var(--border)" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ display: "grid", placeItems: "center", width: 32, height: 32, borderRadius: "var(--r-md)", background: "var(--accent)", color: "var(--accent-fg)" }}>
          <Icon name="mail" size={16} />
        </span>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Inbox: 12 micro-interacties</h3>
      </header>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
        <Tegel titel="Mail versturen">
          <SendButton>Versturen</SendButton>
        </Tegel>
        <Tegel titel="Vegen om te archiveren">
          <Archiveren />
        </Tegel>
        <Tegel titel="Ster op een thread">
          <StarButton count={23} label="Ster deze thread" />
        </Tegel>
        <Tegel titel="Bovenaan vastpinnen">
          <PinList
            items={[
              { id: "maya", title: "Maya Chen", leading: <Avatar name="Maya Chen" size={22} />, meta: "9:42" },
              { id: "noah", title: "Noah Reed", leading: <Avatar name="Noah Reed" size={22} />, meta: "9:15" },
            ]}
          />
        </Tegel>
        <Tegel titel="Naar een map slepen">
          <NaarMap />
        </Tegel>
        <Tegel titel="Meldingen dempen">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Icon name={stil ? "volumeX" : "volume"} size={18} style={{ color: stil ? "var(--text-3)" : "var(--accent)" }} />
            <Switch checked={!stil} onCheckedChange={(aan) => setStil(!aan)} label={stil ? "Gedempt" : "Meldingen"} />
          </div>
        </Tegel>
        <Tegel titel="Label wijzigen">
          <Labels />
        </Tegel>
        <Tegel titel="Alles als gelezen markeren">
          <AllesGelezen />
        </Tegel>
        <Tegel titel="Herinnering instellen">
          <TimeField defaultValue={9 * 60} aria-label="Herinnering" style={{ width: 130 }} />
        </Tegel>
        <Tegel titel="Bestand downloaden">
          <DownloadButton>Brief.txt</DownloadButton>
        </Tegel>
        <Tegel titel="Ontvangers tonen">
          <AvatarStack people={[{ name: "Maya" }, { name: "Noah" }, { name: "Lina" }, { name: "Finn" }, { name: "Zoë" }]} />
        </Tegel>
        <Tegel titel="Concept verwijderen">
          <ConceptWissen />
        </Tegel>
      </div>
    </div>
  );
}
