"use client";
import * as React from "react";
import { cn } from "./tw";

/**
 * Landmasker van de wereld: 45 rijen van 120 vakjes van 3°, van 78°N naar 57°S en van 170°W
 * naar 190°O. Elke rij is hex; een 1-bit is land. Bewust grof: het is een stippenkaart.
 */
const RIJEN = ["000000003fffe000000000f0000000","000003e00fffc00000000fff800000","001fffff03ffc0004003fffffff000","7fffffffe3ff0007f8fffffffffffc","7ffffffff3fc700ffffffffffffff0","7ffffffffbe0001fffffffffffffc0","007ffffff800000fffffffffffff00","0007fffffc00010ffffffffffffc00","0003fffffc0007bffffffffffff800","0001fffff80000fffffffffffee000","0001ffffe00000fffffffffffc0000","0001ffffc00003c3fffffffff80000","0001ffff80000380fffffffff10000","0000ffff000007003fffffffa20000","00007ffe000003f00fffffff0c0000","00003ffc000003ff8fffffff800000","00000fc4000007ffffbfffff800000","00000f0000000ffff78fffff000000","0000070000001ffff7f0fffe000000","0000039000001ffffbe078f8000000","000000e000001ffffbc07078400000","0000003000001ffffc002070400000","0000000800000fffff802040400000","00000001f80007ffff800040600000","00000003fc00031fff000081000000","00000003fe00000ffe000047000000","00000003ff80000ffc000027080000","00000003fff00007fc000010030000","00000003fff80007fc00000e01c000","00000001fff00007fc000000000000","00000000fff00007fc8000001c0000","000000007fe00007f98000003e8000","000000007fc00007f1800000ffc000","000000007fc00007f1800001ffe000","000000007f800003f0000001fff000","00000000ff000003e0000001fff000","00000000fe000003c0000001ffe000","00000000fc0000000000000103e000","00000000f80000000000000001c030","00000000f000000000000000000020","00000000e000000000000000000040","00000000e000000000000000000000","00000000c000000000000000000000","000000000000000000000000000000","000000000000000000000000000000"];
const STAP = 3;
const LON0 = -170;
const LAT0 = 78;
const KOLOMMEN = 120;

export interface DotMapPoint {
  lon: number;
  lat: number;
  /** Naam naast de stip, bv. "Londen". */
  label?: React.ReactNode;
}

export interface DotMapRoute {
  from: DotMapPoint;
  to: DotMapPoint;
}

export interface DotMapProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Vluchtroutes: een boog van `from` naar `to`, met een stip op beide uiteinden. */
  routes?: DotMapRoute[];
  /** Losse stippen, bv. bestemmingen. */
  markers?: DotMapPoint[];
  /** Toont maar een deel van de wereld: [west, zuid, oost, noord] in graden. */
  bounds?: [number, number, number, number];
  /** Tekent de routes in en laat de eindpunten kloppen (standaard aan). */
  animated?: boolean;
  /** Straal van een stip, als deel van een vakje (0–0,5). */
  dotSize?: number;
}

const naarX = (lon: number) => (lon < LON0 ? lon + 360 : lon) - LON0;
const xy = (p: DotMapPoint): [number, number] => [naarX(p.lon) / STAP, (LAT0 - p.lat) / STAP];

let landCache: Array<[number, number]> | null = null;
function land(): Array<[number, number]> {
  if (landCache) return landCache;
  const uit: Array<[number, number]> = [];
  RIJEN.forEach((hex, rij) => {
    for (let k = 0; k < KOLOMMEN; k++) {
      const nibble = parseInt(hex[k >> 2], 16);
      if ((nibble >> (3 - (k & 3))) & 1) uit.push([k + 0.5, rij + 0.5]);
    }
  });
  return (landCache = uit);
}

/** Boog tussen twee punten: een kwadratische curve die naar boven uitbolt. */
export function dotMapArc(from: DotMapPoint, to: DotMapPoint): string {
  const [x1, y1] = xy(from);
  const [x2, y2] = xy(to);
  const afstand = Math.hypot(x2 - x1, y2 - y1);
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 - afstand * 0.38;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} Q${cx.toFixed(2)} ${cy.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/**
 * DotMap — wereldkaart in stippen met vluchtroutes en bestemmingen. Pure SVG, zonder kaartdata
 * van buitenaf. De stippen nemen de tekstkleur over; routes en stippen gebruiken het accent.
 */
export const DotMap = React.forwardRef<HTMLDivElement, DotMapProps>(function DotMap(
  { routes = [], markers = [], bounds, animated = true, dotSize = 0.3, className, style, ...rest },
  ref
) {
  const [west, zuid, oost, noord] = bounds ?? [LON0, LAT0 - RIJEN.length * STAP, LON0 + KOLOMMEN * STAP, LAT0];
  const x0 = naarX(west) / STAP;
  const y0 = (LAT0 - noord) / STAP;
  const breed = (naarX(oost) - naarX(west)) / STAP;
  const hoog = (noord - zuid) / STAP;

  const stippen = React.useMemo(() => {
    const r = Math.max(0.05, Math.min(0.5, dotSize));
    return land()
      .filter(([x, y]) => x >= x0 - 1 && x <= x0 + breed + 1 && y >= y0 - 1 && y <= y0 + hoog + 1)
      .map(([x, y]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`)
      .join("");
  }, [dotSize, x0, y0, breed, hoog]);

  const punten = [...routes.flatMap((r) => [r.from, r.to]), ...markers];
  const plek = (p: DotMapPoint) => {
    const [x, y] = xy(p);
    return { left: `${((x - x0) / breed) * 100}%`, top: `${((y - y0) / hoog) * 100}%` };
  };

  return (
    <div
      ref={ref}
      className={cn("ui-dotmap [--lui-dotmap-dot:color-mix(in_srgb,_currentColor_24%,_transparent)] [--lui-dotmap-route:var(--accent)] [--lui-dotmap-ring:var(--surface)] relative w-full", className)}
      data-animated={animated ? "" : undefined}
      style={{ aspectRatio: `${breed} / ${hoog}`, ...style }}
      {...rest}
    >
      <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox={`${x0} ${y0} ${breed} ${hoog}`} preserveAspectRatio="none" aria-hidden="true">
        <path className="[fill:var(--lui-dotmap-dot)]" d={stippen} />
        {routes.map((route, i) => (
          <path
            key={i}
            className="[fill:none] [stroke:var(--lui-dotmap-route)] [stroke-width:.42] [stroke-linecap:round] [.ui-dotmap[data-animated]_&]:[stroke-dasharray:1] [.ui-dotmap[data-animated]_&]:[stroke-dashoffset:1] [.ui-dotmap[data-animated]_&]:[animation:lui-dotmap-draw_1.4s_var(--ease-out)_calc(.25s_+_var(--lui-dotmap-i,_0)_*_.2s)_forwards] motion-reduce:[.ui-dotmap[data-animated]_&]:[animation:none] motion-reduce:[.ui-dotmap[data-animated]_&]:[stroke-dashoffset:0]"
            d={dotMapArc(route.from, route.to)}
            pathLength={1}
            style={{ ["--lui-dotmap-i" as string]: i }}
          />
        ))}
      </svg>
      {punten.map((p, i) => (
        <span key={i} className="absolute w-0 h-0" style={plek(p)}>
          <span className="absolute left-[-4px] top-[-4px] w-[8px] h-[8px] rounded-full bg-[color:var(--lui-dotmap-route)] shadow-[0_0_0_2px_var(--lui-dotmap-ring)] [.ui-dotmap[data-animated]_&]:after:content-[''] [.ui-dotmap[data-animated]_&]:after:absolute [.ui-dotmap[data-animated]_&]:after:inset-[-4px] [.ui-dotmap[data-animated]_&]:after:rounded-full [.ui-dotmap[data-animated]_&]:after:border-[1.5px] [.ui-dotmap[data-animated]_&]:after:border-solid [.ui-dotmap[data-animated]_&]:after:border-[color:var(--lui-dotmap-route)] [.ui-dotmap[data-animated]_&]:after:opacity-[0] [.ui-dotmap[data-animated]_&]:after:[animation:lui-dotmap-ping_2.4s_var(--ease-out)_1.2s_infinite] motion-reduce:[.ui-dotmap[data-animated]_&]:after:[animation:none]" aria-hidden="true" />
          {p.label && <span className="absolute left-0 top-[8px] [translate:-50%_0] whitespace-nowrap text-[9.5px] font-bold tracking-[.08em] uppercase">{p.label}</span>}
        </span>
      ))}
    </div>
  );
});
