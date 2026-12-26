"use client";

import { useState } from "react";
import { TRAFFIC_PRESETS } from "@/lib/trafficPresets";

function ToggleRow({ id, label, checked, onChange }) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-3 py-2"
    >
      <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </span>
      <div className="relative flex-shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <div className="h-[18px] w-8 rounded-full bg-zinc-200 transition-colors peer-checked:bg-teal-600 dark:bg-zinc-800 dark:peer-checked:bg-teal-400" />
        <div className="absolute left-[2px] top-[2px] h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-[14px] dark:bg-zinc-950" />
      </div>
    </label>
  );
}

export default function WorkloadForm({
  input,
  activePresetId,
  onFieldChange,
  onPresetSelect,
  onHourChange,
  onScaleTraffic,
}) {
  const [showHours, setShowHours] = useState(false);
  const [hoveredHour, setHoveredHour] = useState(null);
  const maxRps = Math.max(1, ...input.trafficCurve);

  return (
    <section className="cw-surface p-4">
      {/* Presets */}
      <div className="mb-3.5">
        <div className="mb-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          Presets
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {TRAFFIC_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onPresetSelect(preset)}
                title={preset.description}
                className={`rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                  active
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                    : "border border-zinc-200 bg-zinc-50/50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Numeric controls — compact 3-col, no ugly spin arrows */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: "users", label: "Users", val: input.users },
          { id: "storageGb", label: "Storage GB", val: input.storageGb },
          { id: "dataOutGb", label: "Transfer GB", val: input.dataOutGb },
        ].map((f) => (
          <div key={f.id}>
            <label
              htmlFor={f.id}
              className="mb-1 block text-[11px] text-zinc-500 dark:text-zinc-400"
            >
              {f.label}
            </label>
            <input
              id={f.id}
              type="number"
              min={0}
              value={f.val}
              onChange={(e) => onFieldChange(f.id, Number(e.target.value) || 0)}
              className="cw-input py-1.5 text-xs font-medium tabular-nums"
            />
          </div>
        ))}
      </div>

      {/* Quick sliders */}
      <div className="mt-3 space-y-2.5 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
        <div>
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="text-zinc-500 dark:text-zinc-400">
              Active users
            </span>
            <span className="font-medium tabular-nums text-zinc-800 dark:text-zinc-200">
              {input.users}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1500}
            step={25}
            value={Math.min(1500, input.users)}
            onChange={(e) => onFieldChange("users", Number(e.target.value))}
            className="cw-range"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="text-zinc-500 dark:text-zinc-400">
              Peak traffic
            </span>
            <span className="font-medium tabular-nums text-zinc-800 dark:text-zinc-200">
              {maxRps} req/s
            </span>
          </div>
          <input
            type="range"
            min={50}
            max={1200}
            step={10}
            value={Math.min(1200, maxRps)}
            onChange={(e) => onScaleTraffic(Number(e.target.value))}
            className="cw-range"
          />
        </div>
      </div>

      {/* Toggles */}
      <div className="mt-3 divide-y divide-zinc-100 border-y border-zinc-100 dark:divide-zinc-800/80 dark:border-zinc-800/80">
        <ToggleRow
          id="needsOsControl"
          label="Need OS-level control"
          checked={input.needsOsControl}
          onChange={(val) => onFieldChange("needsOsControl", val)}
        />
        <ToggleRow
          id="dataOnCampus"
          label="Keep data on campus"
          checked={input.dataOnCampus}
          onChange={(val) => onFieldChange("dataOnCampus", val)}
        />
      </div>

      {/* Compact 24-hour visual sparkline + collapsible raw editor */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">
            24h curve
            {hoveredHour !== null && (
              <span className="ml-1.5 font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                {String(hoveredHour).padStart(2, "0")}:00 →{" "}
                {input.trafficCurve[hoveredHour]} rps
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={() => setShowHours((v) => !v)}
            className="font-medium text-teal-700 hover:underline dark:text-teal-400"
          >
            {showHours ? "Hide hours" : "Edit hours"}
          </button>
        </div>

        <div className="flex h-14 items-end gap-[2px] rounded-lg bg-zinc-50 p-1.5 dark:bg-zinc-950">
          {input.trafficCurve.map((rps, hour) => {
            const heightPct = Math.max(6, Math.round((rps / maxRps) * 100));
            return (
              <div
                key={hour}
                onMouseEnter={() => setHoveredHour(hour)}
                onMouseLeave={() => setHoveredHour(null)}
                title={`${String(hour).padStart(2, "0")}:00 — ${rps} req/s`}
                className="flex h-full flex-1 items-end"
              >
                <div
                  className={`w-full rounded-[2px] transition-all ${
                    hoveredHour === hour
                      ? "bg-teal-500 dark:bg-teal-300"
                      : "bg-teal-600/75 dark:bg-teal-400/70"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
            );
          })}
        </div>

        {showHours && (
          <div className="mt-2.5 grid grid-cols-6 gap-1">
            {input.trafficCurve.map((rps, hour) => (
              <div key={hour}>
                <label
                  htmlFor={`hour-${hour}`}
                  className="block text-[9px] tabular-nums text-zinc-400"
                >
                  {String(hour).padStart(2, "0")}
                </label>
                <input
                  id={`hour-${hour}`}
                  type="number"
                  min={0}
                  value={rps}
                  onChange={(e) =>
                    onHourChange(hour, Number(e.target.value) || 0)
                  }
                  className="w-full rounded border border-zinc-200 bg-white px-1 py-0.5 text-center text-[11px] tabular-nums text-zinc-800 focus:border-teal-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
