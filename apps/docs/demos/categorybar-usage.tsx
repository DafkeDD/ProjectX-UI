"use client";
import {
  Button, CategoryBar, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Gauge, Icon,
} from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ width: 340, display: "grid", gap: 14, padding: 18, border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
        <div>
          <strong style={{ fontSize: 15, color: "var(--accent-active)" }}>query getTasks</strong>
          <div style={{ fontSize: 12, color: "var(--text-3)" }}>25,4 mln. aanvragen · 2% fouten · 45 ms P95</div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" aria-label="Meer acties" icon={<Icon name="more" size={16} />} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem icon={<Icon name="chartBar" />}>Details bekijken</DropdownMenuItem>
            <DropdownMenuItem icon={<Icon name="refresh" />}>Gegevens verversen</DropdownMenuItem>
            <DropdownMenuItem icon={<Icon name="settings" />}>Instellingen</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Gauge value={82.5} size={96} thickness={9} unit="%" label="Cache-treffers" tone="green" />
        <div style={{ fontSize: 12.5, color: "var(--text-2)", lineHeight: 1.5 }}>
          <div><span style={{ color: "var(--green)", fontWeight: 700 }}>↑ van 65%</span></div>
          <div>Impact op hitrate +17,5%</div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700 }}>
        <span>2000 GB</span>
        <span>€ 32,50</span>
      </div>
      <CategoryBar
        interactive
        formatValue={(v) => `${v} GB`}
        data={[
          { label: "In cache", value: 350, color: "var(--green)", description: "Rechtstreeks uit de cache geserveerd." },
          { label: "Niet cachebaar", value: 150, color: "var(--amber)", description: "Dynamische inhoud die altijd van de bron komt." },
          { label: "Gemist", value: 1500, color: "var(--accent)", description: "Kon in de cache, maar stond er nog niet in." },
        ]}
      />
      <div style={{ display: "grid", gap: 4, fontSize: 12.5, color: "var(--text-2)" }}>
        <span><span style={{ color: "var(--green)" }}>●</span> <span style={{ color: "var(--text)" }}>In cache</span> 350 GB (17,5%)</span>
        <span><span style={{ color: "var(--amber)" }}>●</span> <span style={{ color: "var(--text)" }}>Niet cachebaar</span> 150 GB (7,5%)</span>
      </div>
    </div>
  );
}
