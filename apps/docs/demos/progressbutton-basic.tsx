"use client";
import { useEffect, useRef, useState } from "react";
import { ProgressButton, type ProgressButtonState } from "@projectx/ui";

/** Doet alsof er 2,4 MB geüpload wordt. */
function useNepUpload(duur: number) {
  const [state, setState] = useState<ProgressButtonState>("idle");
  const [p, setP] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const start = () => {
    if (state === "busy") return;
    if (state === "done") {
      setState("idle");
      setP(0);
      return;
    }
    setState("busy");
    setP(0);
    const t0 = Date.now();
    timer.current = window.setInterval(() => {
      const d = Math.min(1, (Date.now() - t0) / duur);
      setP(d);
      if (d >= 1) {
        window.clearInterval(timer.current);
        setState("done");
      }
    }, 60);
  };
  return { state, p, start };
}

const mb = (p: number) => `${(p * 2.4).toLocaleString("nl-BE", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} van 2,4 MB`;

export default function Demo() {
  const a = useNepUpload(2200);
  const b = useNepUpload(1800);
  const c = useNepUpload(2600);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start", justifyContent: "center" }}>
      <ProgressButton
        variant="bar"
        state={a.state}
        progress={a.p}
        onClick={a.start}
        caption={a.state === "idle" ? "klaar om te versturen" : a.state === "busy" ? mb(a.p) : "2,4 MB verstuurd"}
      />
      <ProgressButton
        variant="tile"
        state={b.state}
        progress={b.p}
        onClick={b.start}
        caption={b.state === "idle" ? "klaar" : b.state === "busy" ? "bezig…" : "klaar"}
      />
      <ProgressButton
        variant="ring"
        state={c.state}
        progress={c.p}
        onClick={c.start}
        labels={{ busy: "Uploaden…" }}
        caption={c.state === "done" ? "bewaard in je bestanden" : "één bestand, 2,4 MB"}
      />
    </div>
  );
}
