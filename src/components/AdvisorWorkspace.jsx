"use client";

import { useMemo, useState } from "react";
import { APP_INFO } from "@/config/cloudConfig";
import { runEstimate } from "@/lib/estimate";
import { DEFAULT_PRESET, TRAFFIC_PRESETS } from "@/lib/trafficPresets";
import WorkloadForm from "@/components/WorkloadForm";
import CostResults from "@/components/CostResults";
import ElasticityChart from "@/components/ElasticityChart";
import SaveScenarioBar from "@/components/SaveScenarioBar";
import BreakEvenChart from "@/components/BreakEvenChart";
import MixedPlanCalculator from "@/components/MixedPlanCalculator";
import ExportPdfButton from "@/components/ExportPdfButton";

const WORKSPACE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "elasticity", label: "Elasticity" },
  { id: "breakeven", label: "Break-even" },
  { id: "mixed", label: "Mixed plan" },
];

export default function AdvisorWorkspace() {
  const [activeTab, setActiveTab] = useState("overview");
  const [activePresetId, setActivePresetId] = useState(DEFAULT_PRESET.id);
  const [simulatorChoice, setSimulatorChoice] = useState("auto");
  const [input, setInput] = useState({
    users: DEFAULT_PRESET.defaultUsers,
    storageGb: DEFAULT_PRESET.defaultStorageGb,
    dataOutGb: DEFAULT_PRESET.defaultDataOutGb,
    needsOsControl: false,
    dataOnCampus: false,
    trafficCurve: [...DEFAULT_PRESET.curve],
  });

  const payload = useMemo(() => {
    const next = { ...input };
    if (simulatorChoice === "paas") {
      next.simulatorModel = "paas";
    } else if (simulatorChoice !== "auto") {
      next.simulatorVmSize = simulatorChoice;
    }
    return next;
  }, [input, simulatorChoice]);

  const estimate = useMemo(() => runEstimate(payload), [payload]);

  const defaultScenarioName = useMemo(() => {
    const preset = TRAFFIC_PRESETS.find((p) => p.id === activePresetId);
    const label = preset ? preset.name : "Custom Workload";
    return `${label} (${input.users} users)`;
  }, [activePresetId, input.users]);

  function handleFieldChange(field, value) {
    setInput((prev) => ({ ...prev, [field]: value }));
  }

  function handlePresetSelect(preset) {
    setActivePresetId(preset.id);
    setInput((prev) => ({
      ...prev,
      users: preset.defaultUsers,
      storageGb: preset.defaultStorageGb,
      dataOutGb: preset.defaultDataOutGb,
      trafficCurve: [...preset.curve],
    }));
  }

  function handleHourChange(hour, value) {
    setActivePresetId("custom");
    setInput((prev) => {
      const nextCurve = [...prev.trafficCurve];
      nextCurve[hour] = Math.max(0, value);
      return { ...prev, trafficCurve: nextCurve };
    });
  }

  function handleScaleTraffic(targetPeak) {
    setActivePresetId("custom");
    setInput((prev) => {
      const currentPeak = Math.max(1, ...prev.trafficCurve);
      const factor = targetPeak / currentPeak;
      const nextCurve = prev.trafficCurve.map((rps) =>
        Math.max(1, Math.round(rps * factor))
      );
      return { ...prev, trafficCurve: nextCurve };
    });
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
      {/* Compact Print-only PDF Report Header */}
      <div className="print-only mb-3 border-b border-zinc-900 pb-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-zinc-900">
              {APP_INFO.name} — Scenario Report
            </h1>
            <p className="text-[11px] text-zinc-500">{APP_INFO.subtitle}</p>
          </div>
          <div className="text-right text-[10px] tabular-nums text-zinc-600">
            <div>
              {APP_INFO.author} · {APP_INFO.rollNo}
            </div>
            <div>Problem {APP_INFO.problem} · ABES Cloud Hackathon 2026</div>
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[10px] tabular-nums text-zinc-600">
          <span>Users: {input.users}</span>
          <span>Storage: {input.storageGb} GB</span>
          <span>Transfer: {input.dataOutGb} GB</span>
          <span>OS control: {input.needsOsControl ? "Yes" : "No"}</span>
          <span>Campus data: {input.dataOnCampus ? "Yes" : "No"}</span>
        </div>
      </div>

      {/* Single compact header bar */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Cloud cost advisor
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            ABES Cloud rate card · Live comparison & elasticity simulation
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ExportPdfButton />
          <SaveScenarioBar input={payload} defaultName={defaultScenarioName} />
        </div>
      </div>

      {/* Single-viewport 2-column layout */}
      <div className="print-stack grid grid-cols-1 items-start gap-5 lg:grid-cols-[310px_1fr]">
        {/* Sticky compact control sidebar */}
        <aside className="no-print lg:sticky lg:top-[72px]">
          <WorkloadForm
            input={input}
            activePresetId={activePresetId}
            onFieldChange={handleFieldChange}
            onPresetSelect={handlePresetSelect}
            onHourChange={handleHourChange}
            onScaleTraffic={handleScaleTraffic}
          />
        </aside>

        {/* Right workspace with clean tabs */}
        <div className="min-w-0">
          {/* Tab Bar */}
          <div className="no-print mb-4 flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800">
            {WORKSPACE_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`-mb-px border-b-2 px-3 pb-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-teal-600 text-zinc-950 dark:border-teal-400 dark:text-white"
                      : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  {tab.label}
                  {tab.id === "elasticity" &&
                    estimate.elasticity.slaBreachCount > 0 && (
                      <span className="ml-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500/15 px-1 text-[10px] font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                        {estimate.elasticity.slaBreachCount}
                      </span>
                    )}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Overview (always prints on PDF Page 1) */}
          <div className={activeTab === "overview" ? "block" : "hidden print-show"}>
            <CostResults estimate={estimate} />
          </div>

          {/* Tab 4: Mixed plan (prints right below Overview on PDF Page 1) */}
          <div
            className={
              activeTab === "mixed"
                ? "block"
                : "hidden print-show print:mt-3"
            }
          >
            <MixedPlanCalculator input={input} />
          </div>

          {/* Tab 2: Elasticity (prints at top of PDF Page 2) */}
          <div
            className={
              activeTab === "elasticity"
                ? "block"
                : "hidden print-show print-page-break"
            }
          >
            <ElasticityChart
              elasticity={estimate.elasticity}
              simulatorChoice={simulatorChoice}
              onSimulatorChoiceChange={setSimulatorChoice}
            />
          </div>

          {/* Tab 3: Break-even (prints below Elasticity on PDF Page 2) */}
          <div
            className={
              activeTab === "breakeven"
                ? "block"
                : "hidden print-show print:mt-3"
            }
          >
            <BreakEvenChart costs={estimate.costs} />
          </div>
        </div>
      </div>
    </main>
  );
}
