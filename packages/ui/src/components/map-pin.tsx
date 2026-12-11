"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface MapPinPosition {
  /** Procent van links (0–100). */
  x: number;
  /** Procent van boven (0–100). */
  y: number;
}

export interface MapPinTexts {
  /** Naam van de kaart voor schermlezers. */
  map: string;
  /** {x} en {y} worden ingevuld. */
  position: string;
}

export interface MapPinProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: MapPinPosition;
  defaultValue?: MapPinPosition;
  onChange?: (position: MapPinPosition) => void;
  /** Tekstballon die verschijnt zodra de pin geland is. */
  label?: React.ReactNode;
  /** Klik of pijltjestoetsen verzetten de pin. */
  interactive?: boolean;
  /** Eigen kaart (bv. een afbeelding); anders tekent MapPin een eenvoudig stratenplan. */
  children?: React.ReactNode;
  texts?: Partial<MapPinTexts>;
}

const TEKST: MapPinTexts = { map: "Kaart, klik om de pin te zetten", position: "Pin op {x}% van links en {y}% van boven" };

function Straten() {
  return (
    <svg className="lui-mappin-streets" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
      <rect className="lui-mappin-park" x="250" y="130" width="110" height="70" rx="6" />
      <rect className="lui-mappin-water" x="20" y="20" width="70" height="44" rx="6" />
      <path d="M-10 70 L410 40 M-10 160 L410 120 M110 -10 L150 230 M290 -10 L250 230 M-10 210 L200 -10" />
      <path className="lui-mappin-road" d="M-10 110 L410 80 M200 -10 L215 230" />
    </svg>
  );
}

/**
 * MapPin — kaartje waarop een pin valt en twee keer stuitert voor hij blijft staan.
 * Daarna verschijnt de tekstballon. Met interactive zet je de pin met een klik of de pijltjes.
 */
export const MapPin = React.forwardRef<HTMLDivElement, MapPinProps>(function MapPin(
  { value, defaultValue = { x: 50, y: 50 }, onChange, label, interactive = true, children, texts, className, onClick, onKeyDown, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const [eigen, setEigen] = React.useState(defaultValue);
  const pos = value ?? eigen;
  const [val, setVal] = React.useState(0);

  const zet = (p: MapPinPosition, opnieuwVallen = true) => {
    const r = { x: Math.round(Math.min(100, Math.max(0, p.x))), y: Math.round(Math.min(100, Math.max(0, p.y))) };
    if (value === undefined) setEigen(r);
    onChange?.(r);
    if (opnieuwVallen) setVal((n) => n + 1);
  };

  const stap: Record<string, [number, number]> = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] };

  return (
    <div
      ref={ref}
      className={cn("lui-mappin", className)}
      data-interactive={interactive ? "" : undefined}
      role={interactive ? "application" : "img"}
      aria-label={t.map}
      aria-roledescription={interactive ? "kaart" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (!interactive || e.defaultPrevented) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (!r.width || !r.height) return;
        zet({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!interactive || e.defaultPrevented) return;
        const d = stap[e.key];
        if (d) {
          e.preventDefault();
          zet({ x: pos.x + d[0], y: pos.y + d[1] }, false);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setVal((n) => n + 1);
        }
      }}
      {...rest}
    >
      <div className="lui-mappin-map">{children ?? <Straten />}</div>
      <span key={val} className="lui-mappin-pin" style={{ left: `${pos.x}%`, top: `${pos.y}%` }} aria-hidden="true">
        <span className="lui-mappin-shadow" />
        <svg className="lui-mappin-head" viewBox="0 0 24 32" width="24" height="32">
          <path d="M12 1C6 1 1.5 5.4 1.5 11.2 1.5 18.6 12 31 12 31s10.5-12.4 10.5-19.8C22.5 5.4 18 1 12 1Z" />
          <circle cx="12" cy="11" r="4" />
        </svg>
        {label ? <span className="lui-mappin-label">{label}</span> : null}
      </span>
      <span className="lui-sr-only" aria-live="polite">
        {t.position.replace("{x}", String(pos.x)).replace("{y}", String(pos.y))}
      </span>
    </div>
  );
});
