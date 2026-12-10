"use client";
import { useState } from "react";
import { Button, Card, PinPad, Text } from "@projectx/ui";

export default function Demo() {
  const [sleutel, setSleutel] = useState(0);
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "grid", gap: 10, justifyItems: "center" }}>
      <Card style={{ padding: 0, width: "100%", maxWidth: 320, display: "grid", justifyItems: "center" }}>
        <PinPad
          key={sleutel}
          title="Geef je pincode"
          description="Vier cijfers om je account te ontgrendelen."
          onComplete={(code) => {
            const ok = code === "2580";
            if (ok) setOpen(true);
            return ok;
          }}
        />
      </Card>
      {open ? (
        <Button size="sm" variant="ghost" onClick={() => (setOpen(false), setSleutel((k) => k + 1))}>
          Opnieuw vergrendelen
        </Button>
      ) : (
        <Text variant="small" tone="muted">
          Tik of typ de cijfers. <b>2580</b> opent het slot.
        </Text>
      )}
    </div>
  );
}
