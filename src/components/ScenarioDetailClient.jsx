"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { APP_INFO } from "@/config/cloudConfig";
import { runEstimate } from "@/lib/estimate";
import CostResults from "@/components/CostResults";
import ElasticityChart from "@/components/ElasticityChart";
import BreakEvenChart from "@/components/BreakEvenChart";
import MixedPlanCalculator from "@/components/MixedPlanCalculator";
import ExportPdfButton from "@/components/ExportPdfButton";

export default function ScenarioDetailClient({ scenario }) {
  const initialChoice =
    scenario.input?.simulatorModel === "paas"
      ? "paas"
      : scenario.input?.simulatorVmSize || "auto";

  const [simulatorChoice, setSimulatorChoice] = useState(initialChoice);
  const [copied, setCopied] = useState(false);

  const displayEstimate = useMemo(() => {
    if (simulatorChoice === initialChoice && scenario.result) {
      return scenario.result;
    }
    const payload = { ...scenario.input };
    delete payload.simulatorModel;
    delete payload.simulatorVmSize;
    if (simulatorChoice === "paas") {
      payload.simulatorModel = "paas";
    } else if (simulatorChoice !== "auto") {
      payload.simulatorVmSize = simulatorChoice;
    }
    return runEstimate(payload);
  }, [scenario, simulatorChoice, initialChoice]);

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Compact Print-only header */}
      <div className="print-only mb-3 border-b border-zinc-900 pb-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-zinc-900">
              {APP_INFO.name} — {scenario.name}
            </h1>
            <p className="font-mono text-[10px] text-zinc-500">
              ID: {scenario.id}
            </p>
          </div>
          <div className="text-right font-mono text-[10px] text-zinc-600">
            <div>
              {APP_INFO.author} · {APP_INFO.rollNo}
            </div>
            <div>Problem {APP_INFO.problem} · ABES Cloud Hackathon 2026</div>
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 font-mono text-[10px] text-zinc-600">
          <span>Users: {scenario.input.users}</span>
          <span>Storage: {scenario.input.storageGb} GB</span>
          <span>Transfer: {scenario.input.dataOutGb} GB</span>
          <span>
            OS control: {scenario.input.needsOsControl ? "Yes" : "No"}
          </span>
          <span>
            Campus data: {scenario.input.dataOnCampus ? "Yes" : "No"}
          </span>
        </div>
      </div>

      {/* Clean screen header */}
      <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
            <span>{scenario.id}</span>
            <span>·</span>
            <span>
              {new Date(scenario.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            {scenario.name}
          </h1>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span>{scenario.input.users} users</span>
            <span>{scenario.input.storageGb} GB storage</span>
            <span>{scenario.input.dataOutGb} GB transfer</span>
            <span>
              OS control: {scenario.input.needsOsControl ? "Yes" : "No"}
            </span>
            <span>
              Campus data: {scenario.input.dataOnCampus ? "Yes" : "No"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <ExportPdfButton />
          <button
            type="button"
            onClick={handleCopyUrl}
            className="cw-btn-ghost"
          >
            {copied ? "Copied" : "Copy link"}
          </button>
          <Link
            href={`/compare?a=${scenario.id}`}
            className="cw-btn-primary"
          >
            Compare
          </Link>
        </div>
      </div>

      <CostResults estimate={displayEstimate} />

      <div className="mt-6 print:mt-0">
        <MixedPlanCalculator input={scenario.input} />
      </div>

      <div className="print-page-break mt-6 space-y-6 print:mt-0 print:space-y-0">
        <ElasticityChart
          elasticity={displayEstimate.elasticity}
          simulatorChoice={simulatorChoice}
          onSimulatorChoiceChange={setSimulatorChoice}
        />
        <BreakEvenChart costs={displayEstimate.costs} />
      </div>
    </main>
  );
}
