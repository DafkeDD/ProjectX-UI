"use client";
import { useState } from "react";
import { Button, Gauge, Row } from "@projectx/ui";

export default function Demo() {
  const [waarde, setWaarde] = useState(72);
  return (
    <Row gap="xl" wrap align="center">
      <Gauge
        value={waarde}
        size={220}
        thickness={10}
        sweep={250}
        gradient
        knob
        unit="%"
        label="$864k van $1,2M"
      />
      <Button variant="secondary" onClick={() => setWaarde((w) => (w >= 90 ? 25 : w + 15))}>
        Bijwerken
      </Button>
    </Row>
  );
}
