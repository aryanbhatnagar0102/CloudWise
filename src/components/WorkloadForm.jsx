"use client";

import { TRAFFIC_PRESETS } from "@/lib/trafficPresets";

function ToggleField({ id, label, description, checked, onChange }) {
  return (
    <label
      htmlFor={id}
      className={`flex cursor-pointer items-start justify-between gap-4 rounded-lg border-2 p-3 transition-all ${
        checked
          ? "border-stone-900 bg-amber-100/70 shadow-ink-sm dark:border-orange-400/70 dark:bg-orange-500/15"
          : "border-stone-900/15 bg-[#faf8f4] hover:border-stone-900/40 dark:border-stone-800 dark:bg-stone-950/70 dark:hover:border-stone-600"
      }`}
    >
      <div>
        <div className="text-sm font-bold text-stone-900 dark:text-stone-100">
          {label}
        </div>
        <div className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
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
        <div className="h-5 w-9 rounded-full border-2 border-stone-900 bg-stone-200 transition-colors peer-checked:bg-orange-500 dark:border-stone-500 dark:bg-stone-800 dark:peer-checked:bg-orange-500" />
        <div className="absolute left-[3px] top-[3px] h-3.5 w-3.5 rounded-full border border-stone-900 bg-white transition-transform peer-checked:translate-x-4 dark:border-stone-950" />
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
    <section className="lab-card p-5 sm:p-6">
      <div className="mb-4 border-b-2 border-dashed border-stone-300 pb-3 dark:border-stone-700">
        <span className="lab-tag">01 / Workload Sheet</span>
        <h2 className="mt-0.5 text-xl font-bold text-stone-900 dark:text-stone-50">
          Tune your traffic
        </h2>
        <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
          Click a campus preset or tweak any single hour below.
        </p>
      </div>

      {/* Presets */}
      <div className="mb-5">
        <span className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Quick Presets
        </span>
        <div className="grid grid-cols-2 gap-2">
          {TRAFFIC_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onPresetSelect(preset)}
                className={`rounded-lg border-2 px-3 py-2 text-left transition-all ${
                  isSelected
                    ? "border-stone-900 bg-stone-900 text-[#f7f4ee] shadow-ink-sm dark:border-orange-400 dark:bg-orange-500 dark:text-stone-950"
                    : "border-stone-900/20 bg-[#faf8f4] text-stone-800 hover:border-stone-900 dark:border-stone-700 dark:bg-stone-950/60 dark:text-stone-200 dark:hover:border-stone-500"
                }`}
              >
                <div className="text-xs font-bold">{preset.name}</div>
                <div
                  className={`mt-0.5 line-clamp-1 text-[10px] ${
                    isSelected
                      ? "text-stone-300 dark:text-stone-900/80"
                      : "text-stone-500 dark:text-stone-400"
                  }`}
                >
                  {preset.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Core Numeric Inputs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { id: "users", label: "Users", val: input.users },
          { id: "storageGb", label: "Storage GB", val: input.storageGb },
          { id: "dataOutGb", label: "Data Out GB", val: input.dataOutGb },
        ].map((f) => (
          <div key={f.id}>
            <label
              htmlFor={f.id}
              className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400"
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
              className="w-full rounded-lg border-2 border-stone-900/20 bg-[#faf8f4] px-3 py-2 font-mono text-sm font-semibold tabular-nums text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-orange-400"
            />
          </div>
        ))}
      </div>

      {/* Requirement Toggles */}
      <div className="mt-4 grid grid-cols-1 gap-2.5">
        <ToggleField
          id="needsOsControl"
          label="Need OS-level control"
          description="Custom kernel, SSH access, or legacy packages."
          checked={input.needsOsControl}
          onChange={(val) => onFieldChange("needsOsControl", val)}
        />
        <ToggleField
          id="dataOnCampus"
          label="Data must stay on campus"
          description="Strict local college residency / compliance."
          checked={input.dataOnCampus}
          onChange={(val) => onFieldChange("dataOnCampus", val)}
        />
      </div>

      {/* 24-Hour Traffic Curve Editor */}
      <div className="mt-5 border-t-2 border-dashed border-stone-300 pt-4 dark:border-stone-700">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            24-Hour Load (req/sec)
          </span>
          <span className="rounded border border-stone-900/20 bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300">
            MAX {maxRps} RPS
          </span>
        </div>

        {/* Mini tape-style bar strip */}
        <div
          className="mb-3 flex h-16 items-end gap-[3px] rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-2 dark:border-stone-700 dark:bg-stone-950"
          aria-hidden="true"
        >
          {input.trafficCurve.map((rps, hour) => {
            const heightPct = Math.max(5, Math.round((rps / maxRps) * 100));
            const isHot = rps >= maxRps * 0.75;
            return (
              <div
                key={hour}
                title={`${String(hour).padStart(2, "0")}:00 — ${rps} req/s`}
                className={`flex-1 rounded-t-[2px] transition-all ${
                  isHot
                    ? "bg-orange-500 dark:bg-orange-400"
                    : "bg-teal-700/80 dark:bg-teal-400/75"
                }`}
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
                className="font-mono text-[9px] font-semibold text-stone-500 dark:text-stone-400"
              >
                {String(hour).padStart(2, "0")}h
              </label>
              <input
                id={`hour-${hour}`}
                type="number"
                min={0}
                value={rps}
                onChange={(e) => onHourChange(hour, Number(e.target.value) || 0)}
                className="w-full rounded border border-stone-900/20 bg-[#faf8f4] px-1 py-1 text-center font-mono text-xs font-semibold tabular-nums text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:focus:border-orange-400"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
