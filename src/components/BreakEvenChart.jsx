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
  const height = 248;
  const padLeft = 60;
  const padRight = 22;
  const padTop = 22;
  const padBottom = 30;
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
    <section className="print-avoid-break print-card print-section lab-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-stone-300 pb-3 dark:border-stone-700">
        <div>
          <span className="lab-tag">05 / Buy vs Rent Crossover</span>
          <h2 className="mt-0.5 text-xl font-bold text-stone-900 dark:text-stone-50">
            On-Premise vs Cloud break-even
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-stone-500 dark:text-stone-400">
            48-mo cumulative · {data.onPremServers} server(s) ·{" "}
            {formatInr(data.upfrontTotal)} upfront +{" "}
            {formatInr(data.onPremMonthlyRunning)}/mo power
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-1 rounded-lg border-2 border-stone-900/20 bg-[#faf8f4] p-1 dark:border-stone-700 dark:bg-stone-950">
          {CLOUD_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setCloudModelKey(opt.key)}
              className={`rounded px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors ${
                cloudModelKey === opt.key
                  ? "bg-stone-900 text-[#f7f4ee] dark:bg-orange-500 dark:text-stone-950"
                  : "text-stone-600 hover:bg-stone-200 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="print-gap-tight mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="print-soft-bg print-kpi rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-3 dark:border-stone-700 dark:bg-stone-950/60">
          <div className="font-mono text-[10px] font-bold uppercase text-stone-600 dark:text-stone-400">
            Upfront Hardware
          </div>
          <div className="print-kpi-value mt-1 font-mono text-xl font-bold tabular-nums text-stone-900 dark:text-stone-50">
            {formatInr(data.upfrontTotal)}
          </div>
          <div className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
            {data.onPremServers} × VM-Large equiv.
          </div>
        </div>

        <div
          className={`print-kpi rounded-lg border-2 p-3 ${
            data.breaksEvenInHorizon
              ? "border-orange-600/50 bg-orange-50 dark:border-orange-400/40 dark:bg-orange-500/10"
              : "border-amber-700/40 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10"
          }`}
        >
          <div className="font-mono text-[10px] font-bold uppercase text-orange-800 dark:text-orange-300">
            Break-Even Month
          </div>
          <div className="print-kpi-value mt-1 font-mono text-xl font-bold tabular-nums text-stone-900 dark:text-orange-200">
            {data.exactBreakEvenMonth === null
              ? "Never"
              : `Month ${data.breakEvenMonth}`}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-stone-600 dark:text-orange-300/80">
            {data.exactBreakEvenMonth === null
              ? "cloud < monthly upkeep"
              : `exact: ${data.exactBreakEvenMonth} mo`}
          </div>
        </div>

        <div className="print-kpi rounded-lg border-2 border-teal-800/40 bg-teal-50 p-3 dark:border-teal-500/40 dark:bg-teal-500/10">
          <div className="font-mono text-[10px] font-bold uppercase text-teal-800 dark:text-teal-300">
            48-Month Verdict
          </div>
          <div className="print-kpi-value mt-1 font-mono text-xl font-bold tabular-nums text-teal-950 dark:text-teal-200">
            {data.finalNetSavingsWithOnPrem >= 0
              ? `On-Prem +${formatLakhs(data.finalNetSavingsWithOnPrem)}`
              : `Cloud +${formatLakhs(-data.finalNetSavingsWithOnPrem)}`}
          </div>
          <div className="mt-0.5 text-[11px] text-teal-800/80 dark:text-teal-400">
            vs {data.cloudLabel} ({formatInr(data.cloudMonthlyTotal)}/mo)
          </div>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="print-soft-bg print-chart-wrap print-hide-scroll mt-4 overflow-x-auto rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-3 dark:border-stone-700 dark:bg-stone-950">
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
              y={height - 10}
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
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={Math.min(
                  width - padRight - 46,
                  Math.max(padLeft + 46, xPos(data.exactBreakEvenMonth))
                )}
                y={padTop - 6}
                textAnchor="middle"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="bold"
                style={{ fill: "var(--chart-breakeven)" }}
              >
                CROSS M{data.breakEvenMonth}
              </text>
            </g>
          )}

          <path
            d={onPremPath}
            fill="none"
            style={{ stroke: "var(--chart-onprem-line)" }}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d={cloudPath}
            fill="none"
            style={{ stroke: "var(--chart-cloud-line)" }}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {data.breaksEvenInHorizon && (
            <circle
              cx={xPos(data.exactBreakEvenMonth)}
              cy={yPos(data.exactBreakEvenMonth * data.cloudMonthlyTotal)}
              r="5.5"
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

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 px-2 font-mono text-[11px] text-stone-600 dark:text-stone-300">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-amber-700 dark:bg-amber-400" />
            On-Premise
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-teal-700 dark:bg-teal-400" />
            {data.cloudLabel}
          </span>
          {data.breaksEvenInHorizon && (
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-orange-600 dark:bg-orange-400" />
              Crossover (M{data.breakEvenMonth})
            </span>
          )}
        </div>
      </div>

      {inspected && (
        <div className="print-soft-bg print-gap-tight mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] px-3.5 py-2 font-mono text-xs text-stone-800 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300">
          <span className="font-bold">[MONTH {inspected.month}]</span>
          <div className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
            <span className="text-amber-800 dark:text-amber-300">
              ONPREM:{formatInr(inspected.onPremCumulative)}
            </span>
            <span className="text-teal-800 dark:text-teal-300">
              CLOUD:{formatInr(inspected.cloudCumulative)}
            </span>
            <span className="font-bold">
              {inspected.netSavingsWithOnPrem >= 0
                ? `BUY saves ${formatInr(inspected.netSavingsWithOnPrem)}`
                : `RENT saves ${formatInr(-inspected.netSavingsWithOnPrem)}`}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
