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
      {/* Print-only header */}
      <div className="print-only mb-4 border-b border-slate-300 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {APP_INFO.name} — {scenario.name}
            </h1>
            <p className="text-xs text-slate-600">
              Saved Scenario ID: {scenario.id}
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div>
              <strong>{APP_INFO.author}</strong> · {APP_INFO.rollNo}
            </div>
            <div>Problem {APP_INFO.problem}</div>
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700">
              Saved Scenario
            </span>
            <span className="font-mono">ID: {scenario.id}</span>
            <span>·</span>
            <span>
              {new Date(scenario.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {scenario.name}
          </h1>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
            <span className="rounded-md bg-slate-100 px-2.5 py-1">
              Users: <strong>{scenario.input.users}</strong>
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1">
              Storage: <strong>{scenario.input.storageGb} GB</strong>
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1">
              Data Out: <strong>{scenario.input.dataOutGb} GB</strong>
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1">
              OS Control:{" "}
              <strong>{scenario.input.needsOsControl ? "Yes" : "No"}</strong>
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1">
              Campus Data:{" "}
              <strong>{scenario.input.dataOnCampus ? "Yes" : "No"}</strong>
            </span>
          </div>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <ExportPdfButton />
          <button
            type="button"
            onClick={handleCopyUrl}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied ? "Link Copied!" : "Copy Share Link"}
          </button>
          <Link
            href={`/compare?a=${scenario.id}`}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Compare with Another →
          </Link>
        </div>
      </div>

      <div className="print-avoid-break">
        <CostResults estimate={displayEstimate} />
      </div>

      <div className="print-avoid-break mt-6">
        <ElasticityChart
          elasticity={displayEstimate.elasticity}
          simulatorChoice={simulatorChoice}
          onSimulatorChoiceChange={setSimulatorChoice}
        />
      </div>

      <div className="mt-6 space-y-6">
        <BreakEvenChart costs={displayEstimate.costs} />
        <MixedPlanCalculator input={scenario.input} />
      </div>
    </main>
  );
}
