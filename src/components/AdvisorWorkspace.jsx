"use client";

import { useMemo, useState } from "react";
import { APP_INFO } from "@/config/cloudConfig";
import { runEstimate } from "@/lib/estimate";
import { DEFAULT_PRESET } from "@/lib/trafficPresets";
import WorkloadForm from "@/components/WorkloadForm";
import CostResults from "@/components/CostResults";

export default function AdvisorWorkspace() {
  const [activePresetId, setActivePresetId] = useState(DEFAULT_PRESET.id);
  const [input, setInput] = useState({
    users: DEFAULT_PRESET.defaultUsers,
    storageGb: DEFAULT_PRESET.defaultStorageGb,
    dataOutGb: DEFAULT_PRESET.defaultDataOutGb,
    needsOsControl: false,
    dataOnCampus: false,
    trafficCurve: [...DEFAULT_PRESET.curve],
  });

  const estimate = useMemo(() => runEstimate(input), [input]);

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
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {APP_INFO.name} Cost & Architecture Advisor
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Compare On-Demand IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise
          costs using the ABES Cloud rate card.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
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
    </main>
  );
}
