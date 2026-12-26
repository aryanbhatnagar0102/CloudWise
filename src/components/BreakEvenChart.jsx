"use client";

import { useMemo, useState } from "react";
import { calculateBreakEven } from "@/lib/bonusCalculators";

function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function formatLakhs(amount) {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "−" : "";
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(1)}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${Math.round(abs / 1000)}k`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

const CLOUD_OPTIONS = [
  { key: "onDemandIaas", label: "On-Demand" },
  { key: "reservedIaas", label: "Reserved" },
  { key: "paas", label: "PaaS" },
];

export default function BreakEvenChart({ costs }) {
  const [cloudModelKey, setCloudModelKey] = useState("onDemandIaas");
  const [hoveredMonth, setHoveredMonth] = useState(null);

  const data = useMemo(
    () => calculateBreakEven(costs, { cloudModelKey, horizonMonths: 48 }),
    [costs, cloudModelKey]
  );

  const maxCost = Math.max(
    10000,
    data.finalOnPremCumulative,
    data.finalCloudCumulative
  );

  const width = 760;
  const height = 240;
  const padLeft = 52;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const xPos = (month) => padLeft + (month / data.horizonMonths) * plotW;
  const yPos = (cost) => padTop + plotH - (cost / maxCost) * plotH;

  const onPremPath = data.points
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${xPos(p.month).toFixed(1)} ${yPos(p.onPremCumulative).toFixed(1)}`
    )
    .join(" ");

  const cloudPath = data.points
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${xPos(p.month).toFixed(1)} ${yPos(p.cloudCumulative).toFixed(1)}`
    )
    .join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => frac * maxCost);
  const xTicks = [0, 6, 12, 18, 24, 30, 36, 42, 48];

  const inspected =
    hoveredMonth !== null
      ? data.points[hoveredMonth]
      : data.breaksEvenInHorizon
      ? data.points[data.breakEvenMonth]
      : data.points[36];

  return (
    <section className="print-avoid-break print-card print-section cw-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            On-premise vs cloud break-even
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Cumulative spend over 48 months ({data.onPremServers} server(s),{" "}
            {formatInr(data.upfrontTotal)} upfront +{" "}
            {formatInr(data.onPremMonthlyRunning)}/mo power & upkeep).
          </p>
        </div>

        <div className="no-print flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800">
          {CLOUD_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setCloudModelKey(opt.key)}
              className={`-mb-px border-b-2 pb-1.5 text-xs font-medium transition-colors ${
                cloudModelKey === opt.key
                  ? "border-teal-600 text-zinc-950 dark:border-teal-400 dark:text-white"
                  : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quiet hairline summary row */}
      <div className="print-gap-tight mt-5 grid grid-cols-1 gap-4 border-y border-zinc-100 py-3.5 dark:border-zinc-800/80 sm:grid-cols-3">
        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Upfront hardware
          </div>
          <div className="print-kpi-value mt-0.5 font-mono text-xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {formatInr(data.upfrontTotal)}
          </div>
          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {data.onPremServers} × VM-Large equivalent
          </div>
        </div>

        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Break-even point
          </div>
          <div className="print-kpi-value mt-0.5 font-mono text-xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {data.exactBreakEvenMonth === null
              ? "Never"
              : `Month ${data.breakEvenMonth}`}
          </div>
          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {data.exactBreakEvenMonth === null
              ? "Cloud is cheaper than monthly upkeep"
              : `Exact crossover: ${data.exactBreakEvenMonth} months`}
          </div>
        </div>

        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            48-month difference
          </div>
          <div className="print-kpi-value mt-0.5 font-mono text-xl font-semibold tabular-nums text-teal-700 dark:text-teal-400">
            {data.finalNetSavingsWithOnPrem >= 0
              ? `On-prem saves ${formatLakhs(data.finalNetSavingsWithOnPrem)}`
              : `Cloud saves ${formatLakhs(-data.finalNetSavingsWithOnPrem)}`}
          </div>
          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
            vs {data.cloudLabel} ({formatInr(data.cloudMonthlyTotal)}/mo)
          </div>
        </div>
      </div>

      {/* Minimal SVG chart */}
      <div className="print-chart-wrap print-hide-scroll mt-5 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="print-chart-svg h-auto w-full min-w-[600px] select-none"
          role="img"
          aria-label="Break-even chart comparing cumulative On-Premise and Cloud costs over 48 months"
        >
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={yPos(tick)}
                y2={yPos(tick)}
                style={{ stroke: "var(--chart-grid)" }}
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={yPos(tick) + 4}
                textAnchor="end"
                fontSize="10"
                fontFamily="monospace"
                style={{ fill: "var(--chart-axis)" }}
              >
                {formatLakhs(tick)}
              </text>
            </g>
          ))}

          {xTicks.map((m) => (
            <text
              key={m}
              x={xPos(m)}
              y={height - 8}
              textAnchor="middle"
              fontSize="10"
              fontFamily="monospace"
              style={{ fill: "var(--chart-axis)" }}
            >
              M{m}
            </text>
          ))}

          {data.breaksEvenInHorizon && (
            <g>
              <line
                x1={xPos(data.exactBreakEvenMonth)}
                x2={xPos(data.exactBreakEvenMonth)}
                y1={padTop}
                y2={padTop + plotH}
                style={{ stroke: "var(--chart-breakeven)" }}
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <text
                x={Math.min(
                  width - padRight - 42,
                  Math.max(padLeft + 42, xPos(data.exactBreakEvenMonth))
                )}
                y={padTop - 5}
                textAnchor="middle"
                fontSize="10"
                fontFamily="monospace"
                style={{ fill: "var(--chart-breakeven)" }}
              >
                Month {data.breakEvenMonth}
              </text>
            </g>
          )}

          <path
            d={onPremPath}
            fill="none"
            style={{ stroke: "var(--chart-onprem-line)" }}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d={cloudPath}
            fill="none"
            style={{ stroke: "var(--chart-cloud-line)" }}
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {data.breaksEvenInHorizon && (
            <circle
              cx={xPos(data.exactBreakEvenMonth)}
              cy={yPos(data.exactBreakEvenMonth * data.cloudMonthlyTotal)}
              r="4.5"
              style={{
                fill: "var(--chart-breakeven)",
                stroke: "var(--chart-breach-dot-stroke)",
              }}
              strokeWidth="2"
            />
          )}

          {data.points.map((p) => {
            const colW = plotW / data.horizonMonths;
            return (
              <rect
                key={p.month}
                x={xPos(p.month) - colW / 2}
                y={padTop}
                width={colW}
                height={plotH}
                style={{
                  fill:
                    hoveredMonth === p.month
                      ? "var(--chart-hover-neutral)"
                      : "transparent",
                }}
                onMouseEnter={() => setHoveredMonth(p.month)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="cursor-pointer"
              />
            );
          })}
        </svg>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-3.5 bg-zinc-500 dark:bg-zinc-400" />
            On-premise
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-3.5 bg-teal-600 dark:bg-teal-400" />
            {data.cloudLabel}
          </span>
          {data.breaksEvenInHorizon && (
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-teal-600 dark:bg-teal-400" />
              Break-even (Month {data.breakEvenMonth})
            </span>
          )}
        </div>
      </div>

      {inspected && (
        <div className="print-gap-tight mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-zinc-50 px-3.5 py-2 text-xs text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400">
          <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
            Month {inspected.month}
          </span>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono tabular-nums">
            <span>On-prem {formatInr(inspected.onPremCumulative)}</span>
            <span>Cloud {formatInr(inspected.cloudCumulative)}</span>
            <span className="font-medium text-teal-700 dark:text-teal-400">
              {inspected.netSavingsWithOnPrem >= 0
                ? `On-prem saves ${formatInr(inspected.netSavingsWithOnPrem)}`
                : `Cloud saves ${formatInr(-inspected.netSavingsWithOnPrem)}`}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
