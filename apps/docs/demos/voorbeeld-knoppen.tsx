"use client";
import {
  CartStepper, CopyPill, HoldToDelete, LiveSearch, ShareBloom, SlideToConfirm, ThemeSwitch, VoiceNote, VolumeControl,
} from "@projectx/ui";

const vak: React.CSSProperties = {
  display: "grid", placeItems: "center", minHeight: 190, padding: "56px 16px 24px",
  border: "1px solid var(--border)", borderRadius: "var(--r-lg)", background: "var(--surface)",
};

export default function Demo() {
  return (
    <div style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: 12 }}>
      <div style={vak}><CopyPill value="ui.dafkedd.be/v2" /></div>
      <div style={vak}><HoldToDelete label="Houd vast om te verwijderen" /></div>
      <div style={vak}><SlideToConfirm label="Schuif om te betalen · €48" doneLabel="Betaald · €48" resetAfter={2500} /></div>
      <div style={vak}><VoiceNote /></div>
      <div style={vak}><VolumeControl defaultValue={56} /></div>
      <div style={{ ...vak, paddingTop: 110 }}><ShareBloom /></div>
      <div style={vak}><LiveSearch items={["Vloeibaar glas", "Glasplaat", "Gerookt glas", "Spiegel"]} width={240} /></div>
      <div style={vak}><CartStepper price={24} /></div>
      <div style={vak}><ThemeSwitch lightLabel="Zon" darkLabel="Maan" /></div>
    </div>
  );
}
