"use client";

import { useState } from "react";

function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

const SIMULATOR_OPTIONS = [
  { id: "auto", label: "Auto" },
  { id: "small", label: "VM Small" },
  { id: "medium", label: "VM Medium" },
  { id: "large", label: "VM Large" },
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

  // SVG coordinate system
  const width = 760;
  const height = 270;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const slotW = plotW / 24;

  const yPos = (instances) => padTop + plotH - (instances / maxY) * plotH;
  const xCenter = (hour) => padLeft + hour * slotW + slotW / 2;

  // Build step-path for active (delayed) instances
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
    hoveredHour !== null ? hourly[hoveredHour] : slaBreachHours[0] ? hourly[slaBreachHours[0].hour] : hourly[12];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {/* Header & Model Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            24-Hour Elasticity Simulator
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Simulating <strong className="text-slate-700">{elasticity.modelLabel}</strong>{" "}
            ({elasticity.capacityRps} req/s, ₹{elasticity.hourlyRate}/hr) ·{" "}
            {Math.round(elasticity.targetUtilisation * 100)}% target utilisation ·{" "}
            {elasticity.scaleUpDelayHours}h scale-up delay
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {SIMULATOR_OPTIONS.map((opt) => {
            const active = simulatorChoice === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSimulatorChoiceChange(opt.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-amber-800">
            Over-Provisioning Waste
          </div>
          <div className="mt-1 text-2xl font-bold text-amber-900">
            {elasticity.overProvisioningWastePercent}%
          </div>
          <div className="mt-0.5 text-[11px] text-amber-700">
            {elasticity.overProvisionedInstanceHours} idle instance-hrs/day
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-emerald-800">
            Money Saved by Scaling
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-900">
            {formatInr(elasticity.moneySavedPerMonth)}
          </div>
          <div className="mt-0.5 text-[11px] text-emerald-700">
            {formatInr(elasticity.moneySavedPerDay)}/day vs fixed peak
          </div>
        </div>

        <div
          className={`rounded-xl border p-3.5 ${
            elasticity.slaBreachCount > 0
              ? "border-red-200 bg-red-50/70"
              : "border-emerald-200 bg-emerald-50/70"
          }`}
        >
          <div
            className={`text-[11px] font-medium uppercase tracking-wide ${
              elasticity.slaBreachCount > 0 ? "text-red-800" : "text-emerald-800"
            }`}
          >
            SLA Breach Hours
          </div>
          <div
            className={`mt-1 text-2xl font-bold ${
              elasticity.slaBreachCount > 0 ? "text-red-900" : "text-emerald-900"
            }`}
          >
            {elasticity.slaBreachCount}{" "}
            <span className="text-sm font-medium">/ 24 hrs</span>
          </div>
          <div
            className={`mt-0.5 text-[11px] ${
              elasticity.slaBreachCount > 0 ? "text-red-700" : "text-emerald-700"
            }`}
          >
            Due to {elasticity.scaleUpDelayHours}h scale-up lag
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-600">
            Fixed Peak vs Avg
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {peakInstances}{" "}
            <span className="text-sm font-medium text-slate-500">
              vs {avgElastic}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">
            instances running per hour
          </div>
        </div>
      </div>

      {/* Interactive Chart */}
      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/50 p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[600px] select-none"
          role="img"
          aria-label="24-hour elasticity chart comparing elastic instances against fixed peak provisioning"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={yPos(tick)}
                y2={yPos(tick)}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={yPos(tick) + 4}
                textAnchor="end"
                fontSize="11"
                fill="#64748b"
              >
                {tick}
              </text>
            </g>
          ))}

          {/* Hour bars: wasted area + elastic required + breach highlight */}
          {hourly.map((entry) => {
            const x = padLeft + entry.hour * slotW;
            const barPad = 2;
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
                {/* Hover column backdrop */}
                <rect
                  x={x}
                  y={padTop}
                  width={slotW}
                  height={plotH}
                  fill={
                    entry.isSlaBreach
                      ? isHovered
                        ? "rgba(239, 68, 68, 0.22)"
                        : "rgba(239, 68, 68, 0.11)"
                      : isHovered
                      ? "rgba(59, 130, 246, 0.10)"
                      : "transparent"
                  }
                />

                {/* Over-provisioning waste block (between required and fixed peak) */}
                {entry.wastedByFixedPeak > 0 && (
                  <rect
                    x={x + barPad}
                    y={peakY}
                    width={Math.max(2, slotW - barPad * 2)}
                    height={Math.max(0, reqY - peakY)}
                    fill="rgba(245, 158, 11, 0.18)"
                    stroke="rgba(245, 158, 11, 0.35)"
                    strokeWidth="0.5"
                  />
                )}

                {/* Elastic required bar */}
                <rect
                  x={x + barPad}
                  y={reqY}
                  width={Math.max(2, slotW - barPad * 2)}
                  height={Math.max(0, baseY - reqY)}
                  rx="2"
                  fill={entry.isSlaBreach ? "#ef4444" : "#3b82f6"}
                  fillOpacity={isHovered ? 0.95 : 0.78}
                />

                {/* X-axis label every 2 hours */}
                {entry.hour % 2 === 0 && (
                  <text
                    x={xCenter(entry.hour)}
                    y={height - 12}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748b"
                  >
                    {entry.hourLabel}
                  </text>
                )}
              </g>
            );
          })}

          {/* Fixed Peak dashed reference line */}
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={yPos(peakInstances)}
            y2={yPos(peakInstances)}
            stroke="#d97706"
            strokeWidth="2"
            strokeDasharray="6 4"
          />

          {/* Active instances step line (after 1-hour scale-up delay) */}
          <path
            d={activeStepPath}
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* SLA breach dots */}
          {slaBreachHours.map((breach) => (
            <circle
              key={breach.hour}
              cx={xCenter(breach.hour)}
              cy={yPos(breach.activeInstances)}
              r="4.5"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="1.5"
              className="pointer-events-none"
            />
          ))}

          {/* Y-axis unit label */}
          <text
            x={14}
            y={padTop + plotH / 2}
            textAnchor="middle"
            fontSize="11"
            fill="#64748b"
            transform={`rotate(-90 14 ${padTop + plotH / 2})`}
          >
            Instances
          </text>
        </svg>

        {/* Legend */}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-2 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-500" />
            Elastic required
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-slate-900" />
            Active (1h delay)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-amber-600" />
            Fixed peak ({peakInstances})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm border border-amber-400 bg-amber-200/70" />
            Idle waste
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-600" />
            SLA breach hour
          </span>
        </div>
      </div>

      {/* Live Inspected Hour Readout */}
      {inspected && (
        <div
          className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs ${
            inspected.isSlaBreach
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-slate-200 bg-slate-50 text-slate-700"
          }`}
        >
          <div className="font-semibold">
            {hoveredHour !== null ? "Inspecting" : "Highlighted"} Hour{" "}
            <span className="font-mono">{inspected.hourLabel}</span>
            {inspected.isSlaBreach && (
              <span className="ml-2 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                SLA Breach
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono">
            <span>RPS: {inspected.rps}</span>
            <span>Needed: {inspected.requiredInstances}</span>
            <span>Active: {inspected.activeInstances}</span>
            <span>Fixed Peak: {inspected.fixedPeakInstances}</span>
            <span>Waste: {inspected.wastedByFixedPeak}</span>
            {inspected.isSlaBreach && (
              <span className="font-bold text-red-700">
                Unserved: {inspected.unservedRps} req/s
              </span>
            )}
          </div>
        </div>
      )}

      {/* SLA Breach Breakdown */}
      <div className="mt-4">
        {slaBreachHours.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            No SLA breaches detected across all 24 hours with{" "}
            <strong>{elasticity.modelLabel}</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-red-200">
            <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-900">
              SLA Breach Hours Caused by {elasticity.scaleUpDelayHours}-Hour
              Scale-Up Delay ({slaBreachHours.length} total)
            </div>
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-red-100 bg-red-50/40 text-red-800">
                  <th className="px-4 py-2">Hour</th>
                  <th className="px-3 py-2 text-right">Traffic (req/s)</th>
                  <th className="px-3 py-2 text-right">Needed</th>
                  <th className="px-3 py-2 text-right">Active</th>
                  <th className="px-3 py-2 text-right">Shortage</th>
                  <th className="px-4 py-2 text-right">Unserved req/s</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-100 bg-white">
                {slaBreachHours.map((b) => (
                  <tr key={b.hour} className="hover:bg-red-50/40">
                    <td className="px-4 py-2 font-mono font-semibold text-red-900">
                      {b.hourLabel}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-700">
                      {b.rps}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-900">
                      {b.requiredInstances}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-700">
                      {b.activeInstances}
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-red-700">
                      −{b.shortageInstances}
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-red-700">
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
