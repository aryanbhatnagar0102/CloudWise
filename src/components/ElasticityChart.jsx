"use client";

import { useState } from "react";

function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

const SIMULATOR_OPTIONS = [
  { id: "auto", label: "Auto" },
  { id: "small", label: "Small" },
  { id: "medium", label: "Medium" },
  { id: "large", label: "Large" },
  { id: "paas", label: "PaaS" },
];

export default function ElasticityChart({
  elasticity,
  simulatorChoice,
  onSimulatorChoiceChange,
}) {
  const [hoveredHour, setHoveredHour] = useState(null);

  const { hourly, peakInstances, slaBreachHours } = elasticity;
  const maxY = Math.max(2, peakInstances + 1);

  const width = 760;
  const height = 248;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const slotW = plotW / 24;

  const yPos = (instances) => padTop + plotH - (instances / maxY) * plotH;
  const xCenter = (hour) => padLeft + hour * slotW + slotW / 2;

  const activeStepPath = hourly
    .map((entry, idx) => {
      const x1 = padLeft + idx * slotW;
      const x2 = x1 + slotW;
      const y = yPos(entry.activeInstances);
      return `${idx === 0 ? "M" : "L"} ${x1.toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const yTicks = Array.from({ length: maxY + 1 }, (_, i) => i).filter((v) => {
    if (maxY <= 8) return true;
    const step = Math.ceil(maxY / 6);
    return v % step === 0 || v === peakInstances || v === maxY;
  });

  const avgElastic = (elasticity.totalElasticInstanceHours / 24).toFixed(1);
  const inspected =
    hoveredHour !== null
      ? hourly[hoveredHour]
      : slaBreachHours[0]
      ? hourly[slaBreachHours[0].hour]
      : hourly[12];

  return (
    <section className="print-avoid-break print-card print-section lab-card p-5 sm:p-6">
      {/* Header & Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-stone-300 pb-3 dark:border-stone-700">
        <div>
          <span className="lab-tag">04 / 24-Hour Elasticity Lab</span>
          <h2 className="mt-0.5 text-xl font-bold text-stone-900 dark:text-stone-50">
            Elastic scaling vs fixed peak
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-stone-500 dark:text-stone-400">
            {elasticity.modelLabel} · {elasticity.capacityRps} rps · ₹
            {elasticity.hourlyRate}/hr ·{" "}
            {Math.round(elasticity.targetUtilisation * 100)}% util ·{" "}
            {elasticity.scaleUpDelayHours}h boot lag
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-1 rounded-lg border-2 border-stone-900/20 bg-[#faf8f4] p-1 dark:border-stone-700 dark:bg-stone-950">
          {SIMULATOR_OPTIONS.map((opt) => {
            const active = simulatorChoice === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSimulatorChoiceChange(opt.id)}
                className={`rounded px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors ${
                  active
                    ? "bg-stone-900 text-[#f7f4ee] dark:bg-orange-500 dark:text-stone-950"
                    : "text-stone-600 hover:bg-stone-200 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="print-gap-tight mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="print-kpi rounded-lg border-2 border-amber-700/40 bg-amber-50 p-3 dark:border-amber-500/40 dark:bg-amber-500/10">
          <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
            Idle Waste
          </div>
          <div className="print-kpi-value mt-1 font-mono text-2xl font-bold tabular-nums text-amber-950 dark:text-amber-200">
            {elasticity.overProvisioningWastePercent}%
          </div>
          <div className="mt-0.5 text-[11px] text-amber-800/80 dark:text-amber-400">
            {elasticity.overProvisionedInstanceHours} inst-hrs/day
          </div>
        </div>

        <div className="print-kpi rounded-lg border-2 border-teal-800/40 bg-teal-50 p-3 dark:border-teal-500/40 dark:bg-teal-500/10">
          <div className="font-mono text-[10px] font-bold uppercase text-teal-800 dark:text-teal-300">
            Saved / Month
          </div>
          <div className="print-kpi-value mt-1 font-mono text-2xl font-bold tabular-nums text-teal-950 dark:text-teal-200">
            {formatInr(elasticity.moneySavedPerMonth)}
          </div>
          <div className="mt-0.5 text-[11px] text-teal-800/80 dark:text-teal-400">
            {formatInr(elasticity.moneySavedPerDay)}/day vs peak
          </div>
        </div>

        <div
          className={`print-kpi rounded-lg border-2 p-3 ${
            elasticity.slaBreachCount > 0
              ? "border-red-700/40 bg-red-50 dark:border-red-500/40 dark:bg-red-500/10"
              : "border-teal-800/40 bg-teal-50 dark:border-teal-500/40 dark:bg-teal-500/10"
          }`}
        >
          <div
            className={`font-mono text-[10px] font-bold uppercase ${
              elasticity.slaBreachCount > 0
                ? "text-red-800 dark:text-red-300"
                : "text-teal-800 dark:text-teal-300"
            }`}
          >
            SLA Breaches
          </div>
          <div
            className={`print-kpi-value mt-1 font-mono text-2xl font-bold tabular-nums ${
              elasticity.slaBreachCount > 0
                ? "text-red-950 dark:text-red-200"
                : "text-teal-950 dark:text-teal-200"
            }`}
          >
            {elasticity.slaBreachCount}{" "}
            <span className="text-xs font-semibold">/ 24h</span>
          </div>
          <div
            className={`mt-0.5 text-[11px] ${
              elasticity.slaBreachCount > 0
                ? "text-red-800/80 dark:text-red-400"
                : "text-teal-800/80 dark:text-teal-400"
            }`}
          >
            from {elasticity.scaleUpDelayHours}h scale lag
          </div>
        </div>

        <div className="print-soft-bg print-kpi rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-3 dark:border-stone-700 dark:bg-stone-950/60">
          <div className="font-mono text-[10px] font-bold uppercase text-stone-600 dark:text-stone-400">
            Peak vs Avg
          </div>
          <div className="print-kpi-value mt-1 font-mono text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-50">
            {peakInstances}{" "}
            <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
              vs {avgElastic}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
            instances / hour
          </div>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="print-soft-bg print-chart-wrap print-hide-scroll mt-4 overflow-x-auto rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-3 dark:border-stone-700 dark:bg-stone-950">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="print-chart-svg h-auto w-full min-w-[600px] select-none"
          role="img"
          aria-label="24-hour elasticity chart comparing elastic instances against fixed peak provisioning"
        >
          {yTicks.map((tick) => (
            <g key={tick}>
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
                fontSize="11"
                fontFamily="monospace"
                style={{ fill: "var(--chart-axis)" }}
              >
                {tick}
              </text>
            </g>
          ))}

          {hourly.map((entry) => {
            const x = padLeft + entry.hour * slotW;
            const barPad = 2.5;
            const reqY = yPos(entry.requiredInstances);
            const peakY = yPos(entry.fixedPeakInstances);
            const baseY = yPos(0);
            const isHovered = hoveredHour === entry.hour;

            return (
              <g
                key={entry.hour}
                onMouseEnter={() => setHoveredHour(entry.hour)}
                onMouseLeave={() => setHoveredHour(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={padTop}
                  width={slotW}
                  height={plotH}
                  style={{
                    fill: entry.isSlaBreach
                      ? isHovered
                        ? "var(--chart-breach-bg-hover)"
                        : "var(--chart-breach-bg)"
                      : isHovered
                      ? "var(--chart-hover)"
                      : "transparent",
                  }}
                />

                {entry.wastedByFixedPeak > 0 && (
                  <rect
                    x={x + barPad}
                    y={peakY}
                    width={Math.max(2, slotW - barPad * 2)}
                    height={Math.max(0, reqY - peakY)}
                    style={{
                      fill: "var(--chart-waste-fill)",
                      stroke: "var(--chart-waste-stroke)",
                    }}
                    strokeWidth="0.6"
                    strokeDasharray="3 2"
                  />
                )}

                <rect
                  x={x + barPad}
                  y={reqY}
                  width={Math.max(2, slotW - barPad * 2)}
                  height={Math.max(0, baseY - reqY)}
                  rx="1"
                  style={{
                    fill: entry.isSlaBreach
                      ? "var(--chart-bar-breach)"
                      : "var(--chart-bar-ok)",
                  }}
                  fillOpacity={isHovered ? 0.95 : 0.82}
                />

                {entry.hour % 2 === 0 && (
                  <text
                    x={xCenter(entry.hour)}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="monospace"
                    style={{ fill: "var(--chart-axis)" }}
                  >
                    {entry.hourLabel}
                  </text>
                )}
              </g>
            );
          })}

          <line
            x1={padLeft}
            x2={width - padRight}
            y1={yPos(peakInstances)}
            y2={yPos(peakInstances)}
            style={{ stroke: "var(--chart-onprem-line)" }}
            strokeWidth="2"
            strokeDasharray="6 4"
          />

          <path
            d={activeStepPath}
            fill="none"
            style={{ stroke: "var(--chart-line-active)" }}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {slaBreachHours.map((breach) => (
            <circle
              key={breach.hour}
              cx={xCenter(breach.hour)}
              cy={yPos(breach.activeInstances)}
              r="4.5"
              fill="#dc2626"
              style={{ stroke: "var(--chart-breach-dot-stroke)" }}
              strokeWidth="1.5"
              className="pointer-events-none"
            />
          ))}

          <text
            x={14}
            y={padTop + plotH / 2}
            textAnchor="middle"
            fontSize="10"
            fontFamily="monospace"
            style={{ fill: "var(--chart-axis)" }}
            transform={`rotate(-90 14 ${padTop + plotH / 2})`}
          >
            INSTANCES
          </text>
        </svg>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 px-2 font-mono text-[11px] text-stone-600 dark:text-stone-300">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 bg-teal-700 dark:bg-teal-400" />
            Required
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-stone-900 dark:bg-stone-100" />
            Active (1h lag)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-amber-600 dark:border-amber-400" />
            Fixed peak ({peakInstances})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 border border-dashed border-amber-600 bg-amber-200/70 dark:bg-amber-500/25" />
            Idle waste
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-600" />
            Breach
          </span>
        </div>
      </div>

      {/* Screen-only hover readout */}
      {inspected && (
        <div
          className={`no-print mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 px-3.5 py-2 font-mono text-xs ${
            inspected.isSlaBreach
              ? "border-red-700/40 bg-red-50 text-red-950 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200"
              : "border-stone-900/15 bg-[#faf8f4] text-stone-800 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300"
          }`}
        >
          <div className="font-bold">
            [{inspected.hourLabel}]{" "}
            {inspected.isSlaBreach && (
              <span className="print-badge-red ml-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px] uppercase text-white">
                SLA Breach
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
            <span>RPS:{inspected.rps}</span>
            <span>NEED:{inspected.requiredInstances}</span>
            <span>ACT:{inspected.activeInstances}</span>
            <span>PEAK:{inspected.fixedPeakInstances}</span>
            <span>WASTE:{inspected.wastedByFixedPeak}</span>
            {inspected.isSlaBreach && (
              <span className="font-bold text-red-700 dark:text-red-300">
                DROP:{inspected.unservedRps} rps
              </span>
            )}
          </div>
        </div>
      )}

      {/* SLA Breach Table */}
      <div className="print-gap-tight mt-4">
        {slaBreachHours.length === 0 ? (
          <div className="rounded-lg border-2 border-teal-800/30 bg-teal-50 px-4 py-2.5 font-mono text-xs font-semibold text-teal-900 dark:border-teal-500/40 dark:bg-teal-500/10 dark:text-teal-300">
            ✓ Zero SLA breaches across all 24 hours on {elasticity.modelLabel}.
          </div>
        ) : (
          <div className="print-hide-scroll overflow-x-auto rounded-lg border-2 border-red-700/30 dark:border-red-500/40">
            <div className="border-b border-red-700/20 bg-red-50 px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-red-900 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200">
              SLA Breach Log ({slaBreachHours.length} hrs · 1h scale-up delay)
            </div>
            <table className="print-table w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-red-200 bg-red-50/40 font-mono text-[10px] uppercase text-red-800 dark:border-red-500/20 dark:bg-red-950/30 dark:text-red-300">
                  <th className="px-3 py-1.5">Hour</th>
                  <th className="px-3 py-1.5 text-right">Req/s</th>
                  <th className="px-3 py-1.5 text-right">Need</th>
                  <th className="px-3 py-1.5 text-right">Active</th>
                  <th className="px-3 py-1.5 text-right">Gap</th>
                  <th className="px-3 py-1.5 text-right">Unserved rps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-100 bg-white dark:divide-red-500/15 dark:bg-stone-900/60">
                {slaBreachHours.map((b) => (
                  <tr
                    key={b.hour}
                    className="hover:bg-red-50/40 dark:hover:bg-red-500/10"
                  >
                    <td className="px-3 py-1.5 font-mono font-bold text-red-900 dark:text-red-300">
                      {b.hourLabel}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums text-stone-700 dark:text-stone-300">
                      {b.rps}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums text-stone-900 dark:text-stone-100">
                      {b.requiredInstances}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums text-stone-700 dark:text-stone-300">
                      {b.activeInstances}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono font-bold tabular-nums text-red-700 dark:text-red-400">
                      −{b.shortageInstances}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums text-red-700 dark:text-red-400">
                      {b.unservedRps}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
