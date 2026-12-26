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

export default function AdvisorWorkspace() {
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

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Compact Print-only PDF Report Header (Page 1 top) */}
      <div className="print-only mb-3 border-b border-zinc-900 pb-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-zinc-900">
              {APP_INFO.name} — Scenario Report
            </h1>
            <p className="text-[11px] text-zinc-500">{APP_INFO.subtitle}</p>
          </div>
          <div className="text-right font-mono text-[10px] text-zinc-600">
            <div>
              {APP_INFO.author} · {APP_INFO.rollNo}
            </div>
            <div>Problem {APP_INFO.problem} · ABES Cloud Hackathon 2026</div>
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 font-mono text-[10px] text-zinc-600">
          <span>Users: {input.users}</span>
          <span>Storage: {input.storageGb} GB</span>
          <span>Transfer: {input.dataOutGb} GB</span>
          <span>OS control: {input.needsOsControl ? "Yes" : "No"}</span>
          <span>Campus data: {input.dataOnCampus ? "Yes" : "No"}</span>
        </div>
      </div>

      {/* Minimal Page Header */}
      <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
            Cloud cost advisor
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Model your 24-hour workload against the ABES Cloud rate card.
          </p>
        </div>
        <ExportPdfButton />
      </div>

      <div className="no-print mb-6">
        <SaveScenarioBar input={payload} defaultName={defaultScenarioName} />
      </div>

      <div className="print-stack grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="no-print lg:col-span-5">
          <WorkloadForm
            input={input}
            activePresetId={activePresetId}
            onFieldChange={handleFieldChange}
            onPresetSelect={handlePresetSelect}
            onHourChange={handleHourChange}
          />
        </div>
        <div className="lg:col-span-7">
          <CostResults estimate={estimate} />
        </div>
      </div>

      {/* PDF Page 1: Header + Cost Results + Mixed Plan Calculator
          PDF Page 2: 24-Hour Elasticity Simulator + Break-Even Chart */}
      <div className="mt-6 print:mt-0">
        <MixedPlanCalculator input={input} />
      </div>

      <div className="print-page-break mt-6 space-y-6 print:mt-0 print:space-y-0">
        <ElasticityChart
          elasticity={estimate.elasticity}
          simulatorChoice={simulatorChoice}
          onSimulatorChoiceChange={setSimulatorChoice}
        />
        <BreakEvenChart costs={estimate.costs} />
      </div>
    </main>
  );
}
