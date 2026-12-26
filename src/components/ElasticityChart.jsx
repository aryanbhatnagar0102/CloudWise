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
  const height = 240;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 28;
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
    <section className="print-avoid-break print-card print-section cw-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            24-hour elasticity simulator
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {elasticity.modelLabel} · {elasticity.capacityRps} req/s · ₹
            {elasticity.hourlyRate}/hr ·{" "}
            {Math.round(elasticity.targetUtilisation * 100)}% target utilisation
            · {elasticity.scaleUpDelayHours}h scale-up delay
          </p>
        </div>

        {/* Clean underline tabs */}
        <div className="no-print flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800">
          {SIMULATOR_OPTIONS.map((opt) => {
            const active = simulatorChoice === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSimulatorChoiceChange(opt.id)}
                className={`-mb-px border-b-2 pb-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-teal-600 text-zinc-950 dark:border-teal-400 dark:text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiet hairline KPI row */}
      <div className="print-gap-tight mt-5 grid grid-cols-2 gap-4 border-y border-zinc-100 py-3.5 dark:border-zinc-800/80 lg:grid-cols-4">
        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Over-provisioning waste
          </div>
          <div className="print-kpi-value mt-0.5 font-mono text-xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {elasticity.overProvisioningWastePercent}%
          </div>
          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {elasticity.overProvisionedInstanceHours} idle inst-hrs/day
          </div>
        </div>

        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Saved by scaling
          </div>
          <div className="print-kpi-value mt-0.5 font-mono text-xl font-semibold tabular-nums text-teal-700 dark:text-teal-400">
            {formatInr(elasticity.moneySavedPerMonth)}
          </div>
          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {formatInr(elasticity.moneySavedPerDay)}/day vs fixed peak
          </div>
        </div>

        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            SLA breach hours
          </div>
          <div
            className={`print-kpi-value mt-0.5 font-mono text-xl font-semibold tabular-nums ${
              elasticity.slaBreachCount > 0
                ? "text-rose-600 dark:text-rose-400"
                : "text-teal-700 dark:text-teal-400"
            }`}
          >
            {elasticity.slaBreachCount}
            <span className="text-xs font-normal text-zinc-400"> / 24h</span>
          </div>
          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {elasticity.scaleUpDelayHours}h boot delay
          </div>
        </div>

        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Fixed peak vs average
          </div>
          <div className="print-kpi-value mt-0.5 font-mono text-xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {peakInstances}
            <span className="text-xs font-normal text-zinc-400">
              {" "}
              vs {avgElastic}
            </span>
          </div>
          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
            instances per hour
          </div>
        </div>
      </div>

      {/* Minimal SVG Chart */}
      <div className="print-chart-wrap print-hide-scroll mt-5 overflow-x-auto">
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
                fontSize="10"
                fontFamily="monospace"
                style={{ fill: "var(--chart-axis)" }}
              >
                {tick}
              </text>
            </g>
          ))}

          {hourly.map((entry) => {
            const x = padLeft + entry.hour * slotW;
            const barPad = 3;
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
                    rx="2"
                    style={{ fill: "var(--chart-waste-fill)" }}
                  />
                )}

                <rect
                  x={x + barPad}
                  y={reqY}
                  width={Math.max(2, slotW - barPad * 2)}
                  height={Math.max(0, baseY - reqY)}
                  rx="2"
                  style={{
                    fill: entry.isSlaBreach
                      ? "var(--chart-bar-breach)"
                      : "var(--chart-bar-ok)",
                  }}
                  fillOpacity={isHovered ? 1 : 0.85}
                />

                {entry.hour % 2 === 0 && (
                  <text
                    x={xCenter(entry.hour)}
                    y={height - 8}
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
            style={{ stroke: "var(--chart-peak-line)" }}
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          <path
            d={activeStepPath}
            fill="none"
            style={{ stroke: "var(--chart-line-active)" }}
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {slaBreachHours.map((breach) => (
            <circle
              key={breach.hour}
              cx={xCenter(breach.hour)}
              cy={yPos(breach.activeInstances)}
              r="3.5"
              style={{
                fill: "var(--chart-bar-breach)",
                stroke: "var(--chart-breach-dot-stroke)",
              }}
              strokeWidth="1.5"
              className="pointer-events-none"
            />
          ))}
        </svg>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-sm bg-teal-600 dark:bg-teal-400" />
            Required
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-3.5 bg-zinc-900 dark:bg-zinc-100" />
            Active (1h delay)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-amber-500" />
            Fixed peak ({peakInstances})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-sm bg-zinc-300/70 dark:bg-zinc-700" />
            Idle waste
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-rose-600 dark:bg-rose-400" />
            SLA breach
          </span>
        </div>
      </div>

      {/* Screen-only compact hover readout */}
      {inspected && (
        <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-zinc-50 px-3.5 py-2 text-xs text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400">
          <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
            {inspected.hourLabel}
            {inspected.isSlaBreach && (
              <span className="ml-2 text-rose-600 dark:text-rose-400">
                SLA breach
              </span>
            )}
          </span>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono tabular-nums">
            <span>{inspected.rps} req/s</span>
            <span>Need {inspected.requiredInstances}</span>
            <span>Active {inspected.activeInstances}</span>
            <span>Waste {inspected.wastedByFixedPeak}</span>
            {inspected.isSlaBreach && (
              <span className="text-rose-600 dark:text-rose-400">
                Unserved {inspected.unservedRps} req/s
              </span>
            )}
          </div>
        </div>
      )}

      {/* Clean SLA Breach Table */}
      <div className="print-gap-tight mt-4">
        {slaBreachHours.length === 0 ? (
          <p className="text-xs text-teal-700 dark:text-teal-400">
            No SLA breaches detected across all 24 hours.
          </p>
        ) : (
          <div className="print-hide-scroll overflow-x-auto">
            <div className="mb-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              SLA breach hours ({slaBreachHours.length})
            </div>
            <table className="print-table w-full min-w-[440px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="py-1.5 pr-3 font-medium">Hour</th>
                  <th className="px-3 py-1.5 text-right font-medium">Traffic</th>
                  <th className="px-3 py-1.5 text-right font-medium">Needed</th>
                  <th className="px-3 py-1.5 text-right font-medium">Active</th>
                  <th className="px-3 py-1.5 text-right font-medium">Shortage</th>
                  <th className="py-1.5 pl-3 text-right font-medium">Unserved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {slaBreachHours.map((b) => (
                  <tr key={b.hour}>
                    <td className="py-1.5 pr-3 font-mono font-medium text-rose-600 dark:text-rose-400">
                      {b.hourLabel}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                      {b.rps}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                      {b.requiredInstances}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                      {b.activeInstances}
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono font-medium tabular-nums text-rose-600 dark:text-rose-400">
                      −{b.shortageInstances}
                    </td>
                    <td className="py-1.5 pl-3 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                      {b.unservedRps} req/s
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
