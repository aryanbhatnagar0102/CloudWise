"use client";

import { TRAFFIC_PRESETS } from "@/lib/trafficPresets";

function ToggleField({ id, label, description, checked, onChange }) {
  return (
    <label
      htmlFor={id}
      className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-3.5 transition-all ${
        checked
          ? "border-blue-300 bg-blue-50/70 dark:border-blue-500/50 dark:bg-blue-500/10"
          : "border-slate-200 bg-slate-50/40 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:bg-slate-800/60"
      }`}
    >
      <div>
        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
          {label}
        </div>
        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </div>
      </div>
      <div className="relative mt-0.5 flex-shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <div className="h-5 w-9 rounded-full bg-slate-300 transition-colors peer-checked:bg-blue-600 dark:bg-slate-700" />
        <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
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
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition-colors dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Workload Inputs
        </h2>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Pick a preset or fine-tune any parameter and hourly request rate.
        </p>
      </div>

      {/* Presets */}
      <div className="mb-5">
        <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Traffic Presets
        </span>
        <div className="grid grid-cols-2 gap-2">
          {TRAFFIC_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onPresetSelect(preset)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                  isSelected
                    ? "border-blue-500 bg-blue-50/90 text-blue-950 ring-1 ring-blue-500 dark:border-blue-400 dark:bg-blue-500/15 dark:text-blue-100 dark:ring-blue-400/50"
                    : "border-slate-200 bg-slate-50/40 text-slate-700 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800/70"
                }`}
              >
                <div className="text-xs font-semibold">{preset.name}</div>
                <div className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {preset.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Core Numeric Inputs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="users"
            className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Users
          </label>
          <input
            id="users"
            type="number"
            min={0}
            step={10}
            value={input.users}
            onChange={(e) => onFieldChange("users", Number(e.target.value) || 0)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:border-blue-400"
          />
        </div>

        <div>
          <label
            htmlFor="storageGb"
            className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Storage (GB/mo)
          </label>
          <input
            id="storageGb"
            type="number"
            min={0}
            step={10}
            value={input.storageGb}
            onChange={(e) =>
              onFieldChange("storageGb", Number(e.target.value) || 0)
            }
            className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:border-blue-400"
          />
        </div>

        <div>
          <label
            htmlFor="dataOutGb"
            className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Data Out (GB/mo)
          </label>
          <input
            id="dataOutGb"
            type="number"
            min={0}
            step={10}
            value={input.dataOutGb}
            onChange={(e) =>
              onFieldChange("dataOutGb", Number(e.target.value) || 0)
            }
            className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:border-blue-400"
          />
        </div>
      </div>

      {/* Requirement Toggles */}
      <div className="mt-4 grid grid-cols-1 gap-2.5">
        <ToggleField
          id="needsOsControl"
          label="Need OS-level control"
          description="Custom kernel, system packages, SSH access, or legacy runtime."
          checked={input.needsOsControl}
          onChange={(val) => onFieldChange("needsOsControl", val)}
        />
        <ToggleField
          id="dataOnCampus"
          label="Data must stay on campus"
          description="Strict local data residency / institutional compliance rule."
          checked={input.dataOnCampus}
          onChange={(val) => onFieldChange("dataOnCampus", val)}
        />
      </div>

      {/* 24-Hour Traffic Curve Editor */}
      <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            24-Hour Traffic Curve (req/sec)
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Peak:{" "}
            <strong className="text-slate-900 dark:text-white">
              {maxRps} req/s
            </strong>
          </span>
        </div>

        {/* Mini visual bar strip */}
        <div
          className="mb-3 flex h-16 items-end gap-0.5 rounded-xl border border-slate-100 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950/70"
          aria-hidden="true"
        >
          {input.trafficCurve.map((rps, hour) => {
            const heightPct = Math.max(4, Math.round((rps / maxRps) * 100));
            return (
              <div
                key={hour}
                title={`${String(hour).padStart(2, "0")}:00 — ${rps} req/s`}
                className="flex-1 rounded-t bg-gradient-to-t from-blue-600 to-indigo-400 transition-all dark:from-blue-500 dark:to-cyan-400"
                style={{ height: `${heightPct}%` }}
              />
            );
          })}
        </div>

        {/* Editable 24-hour grid */}
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
          {input.trafficCurve.map((rps, hour) => (
            <div key={hour} className="flex flex-col">
              <label
                htmlFor={`hour-${hour}`}
                className="text-[10px] font-medium text-slate-500 dark:text-slate-400"
              >
                {String(hour).padStart(2, "0")}:00
              </label>
              <input
                id={`hour-${hour}`}
                type="number"
                min={0}
                value={rps}
                onChange={(e) => onHourChange(hour, Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-1.5 py-1 text-center font-mono text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200 dark:focus:border-blue-400"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
