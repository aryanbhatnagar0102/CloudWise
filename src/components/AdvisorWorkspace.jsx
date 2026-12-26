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
      {/* Print-only PDF report header */}
      <div className="print-only mb-4 border-b border-slate-300 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {APP_INFO.name} — Scenario Report
            </h1>
            <p className="text-xs text-slate-600">{APP_INFO.subtitle}</p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div>
              <strong>{APP_INFO.author}</strong> · {APP_INFO.rollNo}
            </div>
            <div>Problem {APP_INFO.problem}</div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-700">
          <span>Users: <strong>{input.users}</strong></span>
          <span>Storage: <strong>{input.storageGb} GB</strong></span>
          <span>Data Out: <strong>{input.dataOutGb} GB</strong></span>
          <span>OS Control: <strong>{input.needsOsControl ? "Yes" : "No"}</strong></span>
          <span>Campus Data: <strong>{input.dataOnCampus ? "Yes" : "No"}</strong></span>
        </div>
      </div>

      {/* Screen header */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {APP_INFO.name} Cost & Architecture Advisor
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare On-Demand IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise
            costs using the ABES Cloud rate card.
          </p>
        </div>
        <ExportPdfButton />
      </div>

      <div className="no-print mb-6">
        <SaveScenarioBar input={payload} defaultName={defaultScenarioName} />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="no-print lg:col-span-5">
          <WorkloadForm
            input={input}
            activePresetId={activePresetId}
            onFieldChange={handleFieldChange}
            onPresetSelect={handlePresetSelect}
            onHourChange={handleHourChange}
          />
        </div>
        <div className="print-avoid-break lg:col-span-7">
          <CostResults estimate={estimate} />
        </div>
      </div>

      <div className="print-avoid-break mt-6">
        <ElasticityChart
          elasticity={estimate.elasticity}
          simulatorChoice={simulatorChoice}
          onSimulatorChoiceChange={setSimulatorChoice}
        />
      </div>

      <div className="mt-6 space-y-6">
        <BreakEvenChart costs={estimate.costs} />
        <MixedPlanCalculator input={input} />
      </div>
    </main>
  );
}
