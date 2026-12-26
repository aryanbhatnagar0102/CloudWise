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
      <div className="print-only mb-3 border-b-2 border-slate-800 pb-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {APP_INFO.name} — {scenario.name}
            </h1>
            <p className="text-[11px] text-slate-600">
              Saved Scenario ID: {scenario.id}
            </p>
          </div>
          <div className="text-right text-[11px] text-slate-700">
            <div>
              <strong>{APP_INFO.author}</strong> · {APP_INFO.rollNo}
            </div>
            <div>Problem {APP_INFO.problem} · ABES Cloud Hackathon 2026</div>
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-slate-700">
          <span>
            Users: <strong>{scenario.input.users}</strong>
          </span>
          <span>
            Storage: <strong>{scenario.input.storageGb} GB/mo</strong>
          </span>
          <span>
            Data Out: <strong>{scenario.input.dataOutGb} GB/mo</strong>
          </span>
          <span>
            OS Control:{" "}
            <strong>{scenario.input.needsOsControl ? "Yes" : "No"}</strong>
          </span>
          <span>
            Campus Data:{" "}
            <strong>{scenario.input.dataOnCampus ? "Yes" : "No"}</strong>
          </span>
        </div>
      </div>

      {/* Screen header card */}
      <div className="no-print mb-6 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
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
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {scenario.name}
          </h1>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="rounded-md bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
              Users: <strong>{scenario.input.users}</strong>
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
              Storage: <strong>{scenario.input.storageGb} GB</strong>
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
              Data Out: <strong>{scenario.input.dataOutGb} GB</strong>
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
              OS Control:{" "}
              <strong>{scenario.input.needsOsControl ? "Yes" : "No"}</strong>
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
              Campus Data:{" "}
              <strong>{scenario.input.dataOnCampus ? "Yes" : "No"}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <ExportPdfButton />
          <button
            type="button"
            onClick={handleCopyUrl}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? "Link Copied!" : "Copy Share Link"}
          </button>
          <Link
            href={`/compare?a=${scenario.id}`}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:from-blue-700 hover:to-indigo-700"
          >
            Compare with Another →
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
