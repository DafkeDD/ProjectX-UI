"use client";
import { Avatar, FanCarousel, Icon } from "@projectx/ui";

const TEAM = [
  { id: "ari", naam: "Ari Chen", rol: "Oprichter", tekst: "Zet de koers en houdt het team scherp op wat echt telt.", kleur: "var(--violet)", tag: "Visie" },
  { id: "alex", naam: "Alex Rivera", rol: "Lead design", tekst: "Vertaalt ruwe ideeën naar schermen die vanzelf kloppen.", kleur: "var(--blue)", tag: "Interface" },
  { id: "sam", naam: "Sam Taylor", rol: "Prototyper", tekst: "Bouwt snelle prototypes die al voelen als het echte werk.", kleur: "var(--accent)", tag: "Motion" },
  { id: "jordan", naam: "Jordan Lee", rol: "Ontwikkelaar", tekst: "Maakt systemen die even stevig zijn als ze er goed uitzien.", kleur: "var(--green)", tag: "Systemen" },
  { id: "casey", naam: "Casey Smith", rol: "Creatief directeur", tekst: "Houdt het verhaal van merk tot product in één lijn.", kleur: "var(--amber)", tag: "Merk" },
];

export default function Demo() {
  return (
    <FanCarousel
      defaultIndex={2}
      cards={TEAM.map((p) => ({
        id: p.id,
        label: p.naam,
        content: (
          <div style={{ display: "grid", gap: 10, padding: 16, minHeight: 300, background: `color-mix(in oklab, ${p.kleur} 14%, var(--surface))` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
              <Avatar name={p.naam} size={56} />
              <a href="#profiel" aria-label={`Profiel van ${p.naam}`} style={{ display: "grid", placeItems: "center", width: 30, height: 30, borderRadius: "var(--r-full)", background: "var(--text)", color: "var(--surface)" }}>
                <Icon name="externalLink" size={14} />
              </a>
            </div>
            <span style={{ marginTop: 34, fontSize: 10.5, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: p.kleur }}>{p.rol}</span>
            <strong style={{ fontSize: 22, letterSpacing: "-.01em" }}>{p.naam}</strong>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-2)" }}>{p.tekst}</p>
            <span style={{ marginTop: "auto", paddingTop: 10, borderTop: "1px solid var(--border)", fontSize: 10.5, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text-3)" }}>{p.tag}</span>
          </div>
        ),
      }))}
    />
  );
}
