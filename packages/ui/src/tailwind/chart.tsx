"use client";
import * as React from "react";
import { cn } from "./tw";
import { CountUp } from "./count-up";
import { CHART_PALETTE as PALETTE } from "./chart-utils";

/**
 * Grafieken — eigen SVG-implementatie, geen chartbibliotheek.
 * Kleuren komen uit --chart-1 … --chart-6 (afgeleid van het design).
 */

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

/* ============================ Sparkline ============================ */
export interface SparklineProps extends React.HTMLAttributes<HTMLDivElement> {
  data: number[];
  height?: number;
  color?: string;
  /** Vult het vlak onder de lijn. */
  filled?: boolean;
  strokeWidth?: number;
}

export const Sparkline = React.forwardRef<HTMLDivElement, SparklineProps>(function Sparkline(
  { data, height = 40, color = "var(--chart-1)", filled = true, strokeWidth = 2, className, ...rest },
  ref
) {
  const width = 100;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const span = max - min || 1;
  const points = data.map((value, index) => {
    const x = (index / Math.max(data.length - 1, 1)) * width;
    const y = height - ((value - min) / span) * (height - strokeWidth) - strokeWidth / 2;
    return `${x},${y}`;
  });

  return (
    <div ref={ref} className={cn("w-full block [&_svg]:block [&_svg]:w-full", className)} style={{ height }} {...rest}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        width="100%"
        height={height}
        className="[animation:lui-chart-wipe_.9s_var(--ease-out)_both]"
      >
        {filled && (
          <polygon points={`0,${height} ${points.join(" ")} ${width},${height}`} fill={color} opacity="0.12" />
        )}
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
});

/* ============================ BarChart ============================ */
export interface BarChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: ChartDatum[];
  height?: number;
  /** Toont de waarde boven elke staaf. */
  showValues?: boolean;
  formatValue?: (value: number) => string;
  color?: string;
}

export const BarChart = React.forwardRef<HTMLDivElement, BarChartProps>(function BarChart(
  { data, height = 180, showValues, formatValue, color = "var(--chart-1)", className, ...rest },
  ref
) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div ref={ref} className={cn("flex items-end gap-[10px] w-full", className)} style={{ height }} {...rest}>
      {data.map((item, index) => (
        <div className="flex-1 min-w-0 h-full flex flex-col items-center gap-[7px]" key={`${item.label}-${index}`}>
          {showValues && (
            <span className="text-[11.5px] font-[650] text-text-2 font-mono">
              {formatValue ? formatValue(item.value) : item.value}
            </span>
          )}
          <div className="w-full flex-1 flex items-end">
            <div
              className="w-full min-h-[4px] rounded-[6px_6px_3px_3px] [transform-origin:bottom] [animation:lui-bar-grow_.5s_var(--ease-out)_both] motion-reduce:[animation:none]"
              style={{
                height: `${(item.value / max) * 100}%`,
                background: item.color ?? color,
                animationDelay: `${index * 45}ms`,
              }}
              title={`${item.label}: ${item.value}`}
            />
          </div>
          <span className="text-[11px] text-text-3 max-w-full overflow-hidden text-ellipsis whitespace-nowrap">{item.label}</span>
        </div>
      ))}
    </div>
  );
});

/* ============================ LineChart ============================ */
export interface LineSeries {
  name: string;
  data: number[];
  color?: string;
}

export interface LineChartProps extends React.HTMLAttributes<HTMLDivElement> {
  series: LineSeries[];
  labels?: string[];
  height?: number;
  /** Vult het vlak onder de lijn. */
  area?: boolean;
  /** Toont horizontale hulplijnen. */
  grid?: boolean;
  legend?: boolean;
}

export const LineChart = React.forwardRef<HTMLDivElement, LineChartProps>(function LineChart(
  { series, labels, height = 200, area, grid = true, legend = true, className, ...rest },
  ref
) {
  const width = 300;
  const padding = 6;
  const all = series.flatMap((entry) => entry.data);
  const max = Math.max(...all, 1);
  const min = Math.min(...all, 0);
  const span = max - min || 1;
  const count = Math.max(...series.map((entry) => entry.data.length), 2);

  const toPoints = (values: number[]) =>
    values.map((value, index) => {
      const x = (index / (count - 1)) * (width - padding * 2) + padding;
      const y = height - padding - ((value - min) / span) * (height - padding * 2);
      return { x, y };
    });

  return (
    <div ref={ref} className={cn("w-full flex flex-col gap-[8px] [&_svg]:block [&_svg]:w-full [&_svg]:overflow-visible", className)} {...rest}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        preserveAspectRatio="none"
        className="[animation:lui-chart-wipe_.9s_var(--ease-out)_both]"
      >
        {grid &&
          [0, 0.25, 0.5, 0.75, 1].map((fraction) => (
            <line
              key={fraction}
              x1={0}
              x2={width}
              y1={padding + fraction * (height - padding * 2)}
              y2={padding + fraction * (height - padding * 2)}
              className="stroke-border [stroke-width:1] [stroke-dasharray:3_4]"
            />
          ))}
        {series.map((entry, index) => {
          const color = entry.color ?? PALETTE[index % PALETTE.length];
          const points = toPoints(entry.data);
          const path = points.map((point) => `${point.x},${point.y}`).join(" ");
          return (
            <g key={entry.name}>
              {area && (
                <polygon
                  points={`${padding},${height - padding} ${path} ${width - padding},${height - padding}`}
                  fill={color}
                  opacity="0.12"
                />
              )}
              <polyline
                points={path}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}
      </svg>
      {labels && (
        <div className="flex justify-between text-[11px] text-text-3">
          {labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      )}
      {legend && series.length > 0 && (
        <ChartLegend
          items={series.map((entry, index) => ({
            label: entry.name,
            color: entry.color ?? PALETTE[index % PALETTE.length],
          }))}
        />
      )}
    </div>
  );
});

/* ============================ DonutChart ============================ */
export interface DonutChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: ChartDatum[];
  size?: number;
  thickness?: number;
  centerLabel?: React.ReactNode;
  centerValue?: React.ReactNode;
  legend?: boolean;
}

export const DonutChart = React.forwardRef<HTMLDivElement, DonutChartProps>(function DonutChart(
  { data, size = 160, thickness = 22, centerLabel, centerValue, legend = true, className, ...rest },
  ref
) {
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const maskId = `lui-donut-${React.useId().replace(/:/g, "")}`;
  let offset = 0;

  return (
    <div ref={ref} className={cn("flex items-center gap-[24px] flex-wrap", className)} {...rest}>
      <div className="ui-donut-figure relative grid place-items-center flex-none [&_svg]:absolute [&_svg]:inset-0" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={thickness}
            className="stroke-surface-3"
          />
          {/* Masker dat bij het tonen rondloopt, zodat de ring zich "tekent". */}
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={size} height={size}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#fff"
                strokeWidth={thickness + 8}
                strokeDasharray={circumference}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                className="[animation:lui-donut-sweep_1s_var(--ease-out)_both]"
                style={{ "--lui-circ": circumference } as React.CSSProperties}
              />
            </mask>
          </defs>
          <g mask={`url(#${maskId})`}>
          {data.map((item, index) => {
            const fraction = item.value / total;
            const dash = fraction * circumference;
            const circle = (
              <circle
                key={`${item.label}-${index}`}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={item.color ?? PALETTE[index % PALETTE.length]}
                strokeWidth={thickness}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                className="[transition:opacity_var(--dur),_stroke-width_var(--dur)_var(--ease-out)] cursor-default [.ui-donut-figure_svg:hover_&]:[&:not(:hover)]:opacity-[.4]"
              >
                <title>{`${item.label}: ${item.value}`}</title>
              </circle>
            );
            offset += dash;
            return circle;
          })}
          </g>
        </svg>
        {(centerValue || centerLabel) && (
          <div className="flex flex-col items-center gap-[1px] z-[1] [animation:lui-pop-in_.5s_var(--ease-pop)_.45s_both]">
            {centerValue && (
              <span className="text-[22px] font-bold tracking-[-0.02em] text-text">
                <CountUp value={centerValue} />
              </span>
            )}
            {centerLabel && <span className="text-[11.5px] text-text-3">{centerLabel}</span>}
          </div>
        )}
      </div>
      {legend && (
        <ChartLegend
          items={data.map((item, index) => ({
            label: item.label,
            color: item.color ?? PALETTE[index % PALETTE.length],
            value: item.value,
          }))}
          vertical
        />
      )}
    </div>
  );
});

/* ============================ Legend ============================ */
export interface ChartLegendProps extends React.HTMLAttributes<HTMLDivElement> {
  items: Array<{ label: string; color: string; value?: number | string }>;
  vertical?: boolean;
}

export const ChartLegend = React.forwardRef<HTMLDivElement, ChartLegendProps>(function ChartLegend(
  { items, vertical, className, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("flex flex-wrap gap-[14px]", vertical && "flex-col gap-[9px]", className)} {...rest}>
      {items.map((item) => (
        <span className="flex items-center gap-[8px] text-[13px] text-text-2 [animation:lui-rise_.35s_var(--ease-out)_both] [&:nth-child(2)]:[animation-delay:60ms] [&:nth-child(3)]:[animation-delay:120ms] [&:nth-child(4)]:[animation-delay:180ms] [&:nth-child(n+5)]:[animation-delay:240ms]" key={item.label}>
          <span className="w-[10px] h-[10px] rounded-[3px] flex-none" style={{ background: item.color }} />
          {item.label}
          {item.value !== undefined && <span className="text-text font-[650] ml-[4px]">{item.value}</span>}
        </span>
      ))}
    </div>
  );
});
