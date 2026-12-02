"use client";
import { FeatureTile, Icon } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))" }}>
      <FeatureTile
        title="E-mailreeksen"
        subtitle="Uitgaand"
        tone="green"
        defaultChecked
        icon={<Icon name="mail" size={46} />}
        footer="85% afgeleverd"
      />
      <FeatureTile
        title="Leadscore"
        subtitle="Inkomend"
        tone="violet"
        defaultChecked={false}
        icon={<Icon name="target" size={40} />}
        footer="gepauzeerd"
      />
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "1fr 1fr" }}>
        <FeatureTile size="sm" title="Opvolging" tone="blue" defaultChecked icon={<Icon name="undo" size={20} />} footer="Automatisch" />
        <FeatureTile size="sm" title="Opname" tone="blue" defaultChecked={false} icon={<Icon name="mic" size={20} />} footer="Gesprekken" />
      </div>
    </div>
  );
}
