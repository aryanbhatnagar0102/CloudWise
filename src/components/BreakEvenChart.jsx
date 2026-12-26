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
  { key: "onDemandIaas", label: "On-Demand IaaS" },
  { key: "reservedIaas", label: "Reserved IaaS" },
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
  const height = 250;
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
    <section className="print-avoid-break print-card print-section rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            On-Premise vs Cloud Break-Even Chart
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Cumulative cash-flow over 48 months ({data.onPremServers} server(s):{" "}
            {formatInr(data.upfrontTotal)} upfront +{" "}
            {formatInr(data.onPremMonthlyRunning)}/mo power & upkeep).
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
          {CLOUD_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setCloudModelKey(opt.key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                cloudModelKey === opt.key
                  ? "bg-white text-blue-700 shadow-sm dark:bg-slate-950 dark:text-blue-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="print-gap-tight mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="print-soft-bg print-kpi rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
            Upfront Hardware Cost
          </div>
          <div className="print-kpi-value mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {formatInr(data.upfrontTotal)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {data.onPremServers} × VM-Large equivalent
          </div>
        </div>

        <div
          className={`print-kpi rounded-xl border p-3.5 ${
            data.breaksEvenInHorizon
              ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10"
              : "border-amber-200 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/10"
          }`}
        >
          <div
            className={`text-[10px] font-semibold uppercase tracking-wide ${
              data.breaksEvenInHorizon
                ? "text-emerald-800 dark:text-emerald-300"
                : "text-amber-800 dark:text-amber-300"
            }`}
          >
            Break-Even Month
          </div>
          <div
            className={`print-kpi-value mt-1 text-xl font-bold ${
              data.breaksEvenInHorizon
                ? "text-emerald-900 dark:text-emerald-200"
                : "text-amber-900 dark:text-amber-200"
            }`}
          >
            {data.exactBreakEvenMonth === null
              ? "Never"
              : `Month ${data.breakEvenMonth}`}
          </div>
          <div
            className={`mt-0.5 text-[11px] ${
              data.breaksEvenInHorizon
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-amber-700 dark:text-amber-400"
            }`}
          >
            {data.exactBreakEvenMonth === null
              ? `${data.cloudLabel} is cheaper than power/upkeep`
              : `Exact crossover: ${data.exactBreakEvenMonth} months`}
          </div>
        </div>

        <div className="print-kpi rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 dark:border-blue-500/30 dark:bg-blue-500/10">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-300">
            48-Month Difference
          </div>
          <div className="print-kpi-value mt-1 text-xl font-bold text-blue-900 dark:text-blue-200">
            {data.finalNetSavingsWithOnPrem >= 0
              ? `On-Prem saves ${formatLakhs(data.finalNetSavingsWithOnPrem)}`
              : `Cloud saves ${formatLakhs(-data.finalNetSavingsWithOnPrem)}`}
          </div>
          <div className="mt-0.5 text-[11px] text-blue-700 dark:text-blue-400">
            vs {data.cloudLabel} ({formatInr(data.cloudMonthlyTotal)}/mo)
          </div>
        </div>
      </div>

      {/* SVG Cumulative Spend Chart */}
      <div className="print-soft-bg print-chart-wrap print-hide-scroll mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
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
                  width - padRight - 44,
                  Math.max(padLeft + 44, xPos(data.exactBreakEvenMonth))
                )}
                y={padTop - 6}
                textAnchor="middle"
                fontSize="10"
                fontWeight="bold"
                style={{ fill: "var(--chart-breakeven)" }}
              >
                Break-even: M{data.breakEvenMonth}
              </text>
            </g>
          )}

          <path
            d={onPremPath}
            fill="none"
            style={{ stroke: "var(--chart-onprem-line)" }}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d={cloudPath}
            fill="none"
            style={{ stroke: "var(--chart-cloud-line)" }}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {data.breaksEvenInHorizon && (
            <circle
              cx={xPos(data.exactBreakEvenMonth)}
              cy={yPos(data.exactBreakEvenMonth * data.cloudMonthlyTotal)}
              r="5"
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

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 px-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-amber-500" />
            On-Premise Cumulative
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-blue-600 dark:bg-blue-400" />
            {data.cloudLabel} Cumulative
          </span>
          {data.breaksEvenInHorizon && (
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Break-even crossover (Month {data.breakEvenMonth})
            </span>
          )}
        </div>
      </div>

      {/* Readout bar */}
      {inspected && (
        <div className="print-soft-bg print-gap-tight mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
          <span className="font-semibold">Month {inspected.month} Cumulative</span>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono">
            <span className="text-amber-800 dark:text-amber-300">
              On-Prem: {formatInr(inspected.onPremCumulative)}
            </span>
            <span className="text-blue-800 dark:text-blue-300">
              {data.cloudLabel}: {formatInr(inspected.cloudCumulative)}
            </span>
            <span
              className={
                inspected.netSavingsWithOnPrem >= 0
                  ? "font-semibold text-emerald-700 dark:text-emerald-300"
                  : "font-semibold text-blue-700 dark:text-blue-300"
              }
            >
              {inspected.netSavingsWithOnPrem >= 0
                ? `On-Prem cheaper by ${formatInr(inspected.netSavingsWithOnPrem)}`
                : `Cloud cheaper by ${formatInr(-inspected.netSavingsWithOnPrem)}`}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
