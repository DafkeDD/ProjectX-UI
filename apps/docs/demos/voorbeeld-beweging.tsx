"use client";
import { useEffect, useState } from "react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, AvatarStack, BatteryCharge, Button, CardFlip, CartStepper,
  Checkbox, CopyButton, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  DialogTrigger, Equalizer, FloatField, Icon, MenuToggle, NotificationBell, PlayPause, Progress, ProgressCircle, Radio,
  RadioGroup, Rating, Segmented, Skeleton, SlideToConfirm, Slider, SortableList, Spinner, StarButton, Switch, ThemeSwitch,
  TinyLoader, ToastProvider, TypingBubble, ViewToggle, useToast,
} from "@projectx/ui";
import { DeleteButton, DownloadButton, SendButton, SwipeToDelete, UploadButton } from "@projectx/ui/motion";

const vak: React.CSSProperties = {
  display: "grid", gridTemplateRows: "1fr auto", justifyItems: "center", alignItems: "center", gap: 12, minHeight: 150,
  padding: "16px 12px 12px", border: "1px solid var(--border)", borderRadius: "var(--r-lg)", background: "var(--surface)", minWidth: 0,
};

function Tegel({ titel, breed, children }: { titel: string; breed?: boolean; children: React.ReactNode }) {
  return (
    <div style={breed ? { ...vak, gridColumn: "span 2" } : vak}>
      <div style={{ width: "100%", display: "grid", justifyItems: "center", gap: 6 }}>{children}</div>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-2)" }}>{titel}</span>
    </div>
  );
}

function Lus({ children }: { children: (v: number) => React.ReactNode }) {
  const [v, setV] = useState(10);
  useEffect(() => {
    const t = setInterval(() => setV((x) => (x >= 100 ? 0 : x + 10)), 600);
    return () => clearInterval(t);
  }, []);
  return <>{children(v)}</>;
}

function Toast() {
  const toast = useToast();
  return <Button size="sm" variant="secondary" onClick={() => toast.success("Opgeslagen")}>Toon melding</Button>;
}

function Lijst() {
  const begin = [{ id: "a", t: "Factuur 0142" }, { id: "b", t: "Offerte Dafke" }];
  const [lijst, setLijst] = useState(begin);
  return (
    <div style={{ width: "100%", display: "grid", gap: 6 }}>
      {lijst.map((r) => (
        <SwipeToDelete key={r.id} onDelete={() => setLijst((l) => (l.length === 1 ? begin : l.filter((x) => x.id !== r.id)))}>
          <div style={{ padding: "7px 10px", fontSize: 12.5, fontWeight: 600, background: "var(--surface-2)", borderRadius: "var(--r-md)" }}>{r.t}</div>
        </SwipeToDelete>
      ))}
    </div>
  );
}

function Typen() {
  const [aan, setAan] = useState(true);
  useEffect(() => {
    const t = setInterval(() => setAan((x) => !x), 2200);
    return () => clearInterval(t);
  }, []);
  return <TypingBubble typing={aan}>Ben er zo!</TypingBubble>;
}

function Map() {
  return (
    <CardFlip
      label="Map openen"
      style={{ width: 120 }}
      front={<div style={{ display: "grid", justifyItems: "center", gap: 4, color: "var(--amber)" }}><Icon name="folder" size={28} /><span style={{ fontSize: 11.5, color: "var(--text-2)" }}>Projecten</span></div>}
      back={<div style={{ display: "grid", gap: 3, fontSize: 11.5 }}><span>Logo.svg</span><span>Offerte.pdf</span><span>Plan.xlsx</span></div>}
    />
  );
}

function Balken() {
  const [s, setS] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setS((x) => x + 1), 1400);
    return () => clearInterval(t);
  }, []);
  const hoogtes = [40, 70, 55, 90, 65].map((h, i) => ((h + s * (17 + i * 9)) % 80) + 20);
  return (
    <div role="img" aria-label="Staafdiagram" style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 54 }}>
      {hoogtes.map((h, i) => (
        <span key={i} style={{ width: 10, height: `${h}%`, borderRadius: 3, background: "var(--accent)", transition: "height .6s var(--ease-out)" }} />
      ))}
    </div>
  );
}

export default function Demo() {
  const [tab, setTab] = useState("dag");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [radio, setRadio] = useState("maand");
  return (
    <ToastProvider>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10, width: "100%" }}>
        <Tegel titel="Schakelaar"><Switch defaultChecked aria-label="Meldingen" /></Tegel>
        <Tegel titel="Ster"><StarButton count={41} label="Ster" /></Tegel>
        <Tegel titel="Spinner"><Spinner size={26} /></Tegel>
        <Tegel titel="Voortgang"><Lus>{(v) => <Progress value={v} style={{ width: "100%" }} aria-label="Voortgang" />}</Lus></Tegel>
        <Tegel titel="Vinkje"><Checkbox defaultChecked label="Klaar" /></Tegel>
        <Tegel titel="Keuzerondjes">
          <RadioGroup value={radio} onValueChange={setRadio} orientation="horizontal" aria-label="Periode">
            <Radio value="maand" label="Maand" />
            <Radio value="jaar" label="Jaar" />
          </RadioGroup>
        </Tegel>

        <Tegel titel="Downloaden"><DownloadButton variant="ring" /></Tegel>
        <Tegel breed titel="Uploaden"><UploadButton /></Tegel>
        <Tegel titel="Map openen"><Map /></Tegel>
        <Tegel titel="Document laden"><div style={{ width: "100%", display: "grid", gap: 6 }}><Skeleton height={10} width="60%" /><Skeleton lines={3} /></div></Tegel>
        <Tegel titel="Puntjes"><TinyLoader variant="wave" size={32} /></Tegel>
        <Tegel titel="Skelet"><div style={{ display: "flex", gap: 8, alignItems: "center", width: "100%" }}><Skeleton circle width={32} height={32} /><Skeleton lines={2} style={{ flex: 1 }} /></div></Tegel>

        <Tegel titel="Versturen"><SendButton /></Tegel>
        <Tegel titel="Menu ↔ sluiten"><MenuToggle /></Tegel>
        <Tegel titel="Zoeken"><FloatField label="Zoeken" type="search" style={{ width: "100%" }} /></Tegel>
        <Tegel titel="Melding"><NotificationBell count={3} /></Tegel>
        <Tegel titel="Sterren"><Rating defaultValue={4} size={18} label="Beoordeling" /></Tegel>
        <Tegel titel="Schuifregelaar"><Slider defaultValue={60} aria-label="Volume" style={{ width: "100%" }} /></Tegel>

        <Tegel titel="Tabs">
          <Segmented size="sm" value={tab} onValueChange={setTab} options={[{ value: "dag", label: "Dag" }, { value: "week", label: "Week" }]} aria-label="Weergave" />
        </Tegel>
        <Tegel titel="Raster ↔ lijst"><ViewToggle value={view} onValueChange={setView} /></Tegel>
        <Tegel titel="Knop"><Button size="sm">Tik hier</Button></Tegel>
        <Tegel titel="Uitklappen">
          <Accordion style={{ width: "100%" }}>
            <AccordionItem value="a"><AccordionTrigger>Levering</AccordionTrigger><AccordionContent>Binnen 2 dagen.</AccordionContent></AccordionItem>
          </Accordion>
        </Tegel>
        <Tegel titel="Venster">
          <Dialog>
            <DialogTrigger asChild><Button size="sm" variant="secondary">Open venster</Button></DialogTrigger>
            <DialogContent size="sm" animation="zoom">
              <DialogHeader><DialogTitle>Klaar om te publiceren?</DialogTitle><DialogDescription>Je wijzigingen gaan meteen online.</DialogDescription></DialogHeader>
              <DialogFooter><DialogClose asChild><Button>Publiceren</Button></DialogClose></DialogFooter>
            </DialogContent>
          </Dialog>
        </Tegel>
        <Tegel titel="Melding onderaan"><Toast /></Tegel>

        <Tegel titel="Avatars"><AvatarStack people={[{ name: "Maya" }, { name: "Noah" }, { name: "Lina" }, { name: "Finn" }]} max={3} size={28} /></Tegel>
        <Tegel titel="Opladen"><BatteryCharge value={64} charging size="sm" /></Tegel>
        <Tegel titel="Equalizer"><Equalizer size="lg" /></Tegel>
        <Tegel titel="Afspelen"><PlayPause /></Tegel>
        <Tegel breed titel="Teller"><CartStepper defaultCount={1} /></Tegel>
        <Tegel titel="Voortgangsring"><Lus>{(v) => <ProgressCircle value={v} size={54} />}</Lus></Tegel>

        <Tegel titel="Kaart omdraaien">
          <CardFlip style={{ width: 120 }} front={<strong style={{ fontSize: 13 }}>Voorkant</strong>} back={<strong style={{ fontSize: 13 }}>Achterkant</strong>} />
        </Tegel>
        <Tegel titel="Slepen"><SortableList aria-label="Stappen" style={{ width: "100%" }} defaultItems={[{ id: "o", label: "Ontwerp" }, { id: "b", label: "Bouwen" }]} /></Tegel>
        <Tegel titel="Vegen om te wissen"><Lijst /></Tegel>
        <Tegel titel="Typen …"><Typen /></Tegel>
        <Tegel titel="Zwevend label"><FloatField label="Naam" style={{ width: "100%" }} /></Tegel>
        <Tegel titel="Laden in een lus"><TinyLoader variant="orbit" size={32} /></Tegel>

        <Tegel titel="Verbinden"><TinyLoader variant="wifi" size={34} label="Verbinden" /></Tegel>
        <Tegel titel="Ontgrendelen"><SlideToConfirm label="Schuif open" doneLabel="Open" style={{ width: "100%" }} /></Tegel>
        <Tegel titel="Weggooien"><DeleteButton /></Tegel>
        <Tegel titel="Kopiëren"><CopyButton value="npx projectx-ui add" label="Kopieer" /></Tegel>
        <Tegel breed titel="Dag ↔ nacht"><ThemeSwitch /></Tegel>
        <Tegel titel="Staafdiagram"><Balken /></Tegel>
      </div>
    </ToastProvider>
  );
}
