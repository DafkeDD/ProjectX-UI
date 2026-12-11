"use client";
import { Icon, SpeedDial, SpeedDialAction } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ minHeight: 120, display: "grid", alignItems: "center", paddingLeft: 12 }}>
      <SpeedDial layout="row" position="static" label="Delen">
        <SpeedDialAction label="Foto" icon={<Icon name="camera" />} />
        <SpeedDialAction label="Map" icon={<Icon name="folder" />} />
        <SpeedDialAction label="Favoriet" icon={<Icon name="star" />} />
        <SpeedDialAction label="Bestand" icon={<Icon name="file" />} />
      </SpeedDial>
    </div>
  );
}
