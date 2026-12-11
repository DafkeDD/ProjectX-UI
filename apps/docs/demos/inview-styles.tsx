"use client";
import * as React from "react";
import { CountUp, Icon, InView, ScrollSnap, ShrinkHeader, StackCards, Text } from "@projectx/ui";

const Telefoon = React.forwardRef<HTMLDivElement, { nr: number; titel: string; scroll?: boolean; children: React.ReactNode }>(function Telefoon(
  { nr, titel, scroll = true, children },
  ref
) {
  return (
    <figure style={{ margin: 0, display: "grid", gap: 8 }}>
      <div
        ref={ref}
        tabIndex={scroll ? 0 : undefined}
        aria-label={`${nr} ${titel}`}
        style={{
          position: "relative",
          height: 320,
          borderRadius: 22,
          border: "1px solid var(--border)",
          background: "var(--surface)",
          overflowY: scroll ? "auto" : "hidden",
          overflowX: "hidden",
          scrollbarWidth: "none",
        }}
      >
        {children}
      </div>
      <figcaption style={{ fontSize: 12, color: "var(--text-2)" }}>
        <b style={{ color: "var(--text)" }}>{nr}</b> {titel}
      </figcaption>
    </figure>
  );
});

const Blok = ({ h = 70, tint = "var(--surface-2)", children }: { h?: number; tint?: string; children?: React.ReactNode }) => (
  <div style={{ height: h, borderRadius: 14, background: tint, border: "1px solid var(--border)", padding: 12, display: "grid", alignContent: "end", gap: 6 }}>
    {children ?? (
      <>
        <span style={{ height: 6, width: "60%", borderRadius: 4, background: "var(--border-strong)" }} />
        <span style={{ height: 6, width: "40%", borderRadius: 4, background: "var(--border)" }} />
      </>
    )}
  </div>
);

const Lijst = ({ children }: { children: React.ReactNode }) => <div style={{ display: "grid", gap: 10, padding: 12 }}>{children}</div>;
const Ruimte = () => <div style={{ height: 120 }} aria-hidden="true" />;

export default function Demo() {
  const shrinkPaneel = React.useRef<HTMLDivElement>(null);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16, width: "100%" }}>
      <Telefoon nr={1} titel="Zoom uit">
        <Lijst>
          <InView animation="zoom" duration={900}>
            <Blok h={170} tint="var(--accent)">
              <Text weight="semibold" style={{ color: "var(--accent-fg)" }}>
                Ontdek
              </Text>
            </Blok>
          </InView>
          {[0, 1, 2, 3].map((i) => (
            <InView key={i} animation="up" once={false}>
              <Blok />
            </InView>
          ))}
        </Lijst>
      </Telefoon>

      <Telefoon nr={2} titel="Blur in">
        <Lijst>
          <Ruimte />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <InView key={i} animation="blur" once={false} amount={0.6}>
              <Blok h={80} tint={i % 2 ? "var(--surface-2)" : "var(--accent-tint-2)"} />
            </InView>
          ))}
        </Lijst>
      </Telefoon>

      <Telefoon nr={3} titel="Vastklikken" scroll={false}>
        <ScrollSnap aria-label="Stappen">
          {["Plan", "Bouw", "Lever", "Leer"].map((woord, i) => (
            <div key={woord} style={{ height: "100%", padding: 14, boxSizing: "border-box" }}>
              <Blok h={290} tint={i % 2 ? "var(--surface-2)" : "var(--accent-tint-2)"}>
                <span style={{ fontSize: 40, fontWeight: 750, color: "var(--text)" }}>{i + 1}</span>
                <Text weight="semibold">{woord}</Text>
              </Blok>
            </div>
          ))}
        </ScrollSnap>
      </Telefoon>

      <Telefoon nr={4} titel="Stapelen">
        <div style={{ padding: 12 }}>
          <StackCards top={12} offset={12}>
            {["Snel", "Veilig", "Licht", "Klaar"].map((woord, i) => (
              <Blok key={woord} h={170} tint={["var(--accent-tint-2)", "var(--surface-2)", "var(--surface-3)", "var(--accent)"][i]}>
                <span style={{ fontSize: 28, fontWeight: 750, color: i === 3 ? "var(--accent-fg)" : "var(--text)" }}>{i + 1}</span>
                <Text weight="semibold" style={{ color: i === 3 ? "var(--accent-fg)" : undefined }}>
                  {woord}
                </Text>
              </Blok>
            ))}
          </StackCards>
          <div style={{ height: 160 }} />
        </div>
      </Telefoon>

      <Telefoon nr={5} titel="Krimpende kop" ref={shrinkPaneel}>
        <ShrinkHeader title="Berichten" eyebrow="Vandaag" target={shrinkPaneel} actions={<Icon name="edit" size={16} />} />
        <Lijst>
          {["Sam", "Lien", "Noor", "Jens", "Emma", "Ruben", "Fien", "Arne"].map((naam) => (
            <div key={naam} style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ width: 30, height: 30, borderRadius: 999, background: "var(--accent-tint-2)", flex: "none" }} />
              <div style={{ display: "grid", gap: 3 }}>
                <Text variant="small" weight="semibold">
                  {naam}
                </Text>
                <span style={{ height: 5, width: 90, borderRadius: 4, background: "var(--border)" }} />
              </div>
            </div>
          ))}
        </Lijst>
      </Telefoon>

      <Telefoon nr={6} titel="Kantelen">
        <Lijst>
          <Ruimte />
          {[0, 1, 2, 3, 4].map((i) => (
            <InView key={i} animation="tilt" once={false} amount={0.5} duration={650}>
              <Blok h={90} tint={i === 2 ? "var(--accent-tint-2)" : "var(--surface-2)"} />
            </InView>
          ))}
        </Lijst>
      </Telefoon>

      <Telefoon nr={7} titel="Optellen">
        <Lijst>
          <Text variant="small" weight="semibold">
            Ons jaar
          </Text>
          <Ruimte />
          {[
            { waarde: "12.400", label: "Bezoekers" },
            { waarde: "98%", label: "Tevreden" },
            { waarde: "4,9", label: "Score" },
            { waarde: "35", label: "Releases" },
          ].map((stat) => (
            <Blok key={stat.label} h={78}>
              <span style={{ fontSize: 24, fontWeight: 750, color: "var(--text)" }}>
                <CountUp value={stat.waarde} duration={1200} />
              </span>
              <Text variant="small" tone="muted">
                {stat.label}
              </Text>
            </Blok>
          ))}
        </Lijst>
      </Telefoon>

      <Telefoon nr={8} titel="Maskeronthulling">
        <Lijst>
          <Ruimte />
          {["Merk", "Studio", "App", "Site"].map((woord, i) => (
            <InView key={woord} animation="mask" once={false} amount={0.5} duration={800}>
              <Blok h={110} tint={["var(--accent)", "var(--blue)", "var(--violet)", "var(--green)"][i]}>
                <Text weight="semibold" style={{ color: "#fff" }}>
                  {woord}
                </Text>
              </Blok>
            </InView>
          ))}
        </Lijst>
      </Telefoon>
    </div>
  );
}
