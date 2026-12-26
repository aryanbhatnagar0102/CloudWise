"use client";

import { TRAFFIC_PRESETS } from "@/lib/trafficPresets";

function ToggleRow({ id, label, description, checked, onChange }) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-4 py-3"
    >
      <div>
        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          {label}
        </div>
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          {description}
        </div>
      </div>
      <div className="relative flex-shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <div className="h-5 w-9 rounded-full bg-zinc-200 transition-colors peer-checked:bg-teal-600 dark:bg-zinc-800 dark:peer-checked:bg-teal-400" />
        <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4 dark:bg-zinc-950" />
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
}) {
  const maxRps = Math.max(1, ...input.trafficCurve);

  return (
    <section className="cw-surface p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Workload
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          Choose a preset or adjust values directly.
        </p>
      </div>

      {/* Presets */}
      <div className="mb-5 flex flex-wrap gap-1.5">
        {TRAFFIC_PRESETS.map((preset) => {
          const active = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPresetSelect(preset)}
              title={preset.description}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
              }`}
            >
              {preset.name}
            </button>
          );
        })}
      </div>

      {/* Core inputs */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { id: "users", label: "Users", val: input.users },
          { id: "storageGb", label: "Storage (GB)", val: input.storageGb },
          { id: "dataOutGb", label: "Transfer (GB)", val: input.dataOutGb },
        ].map((f) => (
          <div key={f.id}>
            <label
              htmlFor={f.id}
              className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400"
            >
              {f.label}
            </label>
            <input
              id={f.id}
              type="number"
              min={0}
              step={10}
              value={f.val}
              onChange={(e) => onFieldChange(f.id, Number(e.target.value) || 0)}
              className="cw-input px-2.5 py-1.5 font-mono text-xs tabular-nums"
            />
          </div>
        ))}
      </div>

      {/* Toggles with hairline divider */}
      <div className="mt-4 divide-y divide-zinc-100 border-y border-zinc-100 dark:divide-zinc-800/80 dark:border-zinc-800/80">
        <ToggleRow
          id="needsOsControl"
          label="OS-level control"
          description="Custom kernel, SSH, or system packages"
          checked={input.needsOsControl}
          onChange={(val) => onFieldChange("needsOsControl", val)}
        />
        <ToggleRow
          id="dataOnCampus"
          label="Keep data on campus"
          description="Strict local data residency requirement"
          checked={input.dataOnCampus}
          onChange={(val) => onFieldChange("dataOnCampus", val)}
        />
      </div>

      {/* 24-hour curve */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            Hourly traffic (req/s)
          </span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
            Peak {maxRps}
          </span>
        </div>

        <div
          className="mb-3 flex h-12 items-end gap-[2px] rounded-lg bg-zinc-50 p-1.5 dark:bg-zinc-950"
          aria-hidden="true"
        >
          {input.trafficCurve.map((rps, hour) => {
            const heightPct = Math.max(4, Math.round((rps / maxRps) * 100));
            return (
              <div
                key={hour}
                title={`${String(hour).padStart(2, "0")}:00 — ${rps} req/s`}
                className="flex-1 rounded-[2px] bg-teal-600/80 transition-all dark:bg-teal-400/75"
                style={{ height: `${heightPct}%` }}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-6 gap-1.5">
          {input.trafficCurve.map((rps, hour) => (
            <div key={hour}>
              <label
                htmlFor={`hour-${hour}`}
                className="block text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500"
              >
                {String(hour).padStart(2, "0")}
              </label>
              <input
                id={`hour-${hour}`}
                type="number"
                min={0}
                value={rps}
                onChange={(e) => onHourChange(hour, Number(e.target.value) || 0)}
                className="w-full rounded border border-zinc-200 bg-white px-1 py-1 text-center font-mono text-[11px] tabular-nums text-zinc-800 focus:border-teal-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:border-teal-400"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
