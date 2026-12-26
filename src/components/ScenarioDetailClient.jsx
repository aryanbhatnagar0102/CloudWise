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
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      {/* Compact Print-only header */}
      <div className="print-only mb-3 border-b-2 border-stone-900 pb-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-stone-900">
              {APP_INFO.name} — {scenario.name}
            </h1>
            <p className="font-mono text-[10px] text-stone-600">
              SCENARIO #{scenario.id}
            </p>
          </div>
          <div className="text-right font-mono text-[10px] text-stone-700">
            <div>
              <strong>{APP_INFO.author}</strong> · {APP_INFO.rollNo}
            </div>
            <div>Problem {APP_INFO.problem} · ABES Cloud Hackathon 2026</div>
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 font-mono text-[10px] text-stone-700">
          <span>
            USERS=<strong>{scenario.input.users}</strong>
          </span>
          <span>
            STORAGE=<strong>{scenario.input.storageGb}GB</strong>
          </span>
          <span>
            EGRESS=<strong>{scenario.input.dataOutGb}GB</strong>
          </span>
          <span>
            OS_CTRL=
            <strong>{scenario.input.needsOsControl ? "YES" : "NO"}</strong>
          </span>
          <span>
            ON_CAMPUS=
            <strong>{scenario.input.dataOnCampus ? "YES" : "NO"}</strong>
          </span>
        </div>
      </div>

      {/* Screen header card */}
      <div className="no-print lab-card mb-6 flex flex-wrap items-start justify-between gap-4 p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-stone-500 dark:text-stone-400">
            <span className="rounded border border-stone-900 bg-orange-100 px-2 py-0.5 font-bold uppercase text-orange-900 dark:border-orange-400/50 dark:bg-orange-500/15 dark:text-orange-300">
              Saved Snapshot
            </span>
            <span>#{scenario.id}</span>
            <span>·</span>
            <span>
              {new Date(scenario.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
            {scenario.name}
          </h1>
          <div className="mt-2 flex flex-wrap gap-2 font-mono text-[11px] text-stone-700 dark:text-stone-300">
            <span className="rounded border border-stone-900/15 bg-[#faf8f4] px-2 py-0.5 dark:border-stone-700 dark:bg-stone-950">
              users:{scenario.input.users}
            </span>
            <span className="rounded border border-stone-900/15 bg-[#faf8f4] px-2 py-0.5 dark:border-stone-700 dark:bg-stone-950">
              storage:{scenario.input.storageGb}GB
            </span>
            <span className="rounded border border-stone-900/15 bg-[#faf8f4] px-2 py-0.5 dark:border-stone-700 dark:bg-stone-950">
              egress:{scenario.input.dataOutGb}GB
            </span>
            <span className="rounded border border-stone-900/15 bg-[#faf8f4] px-2 py-0.5 dark:border-stone-700 dark:bg-stone-950">
              os:{scenario.input.needsOsControl ? "yes" : "no"}
            </span>
            <span className="rounded border border-stone-900/15 bg-[#faf8f4] px-2 py-0.5 dark:border-stone-700 dark:bg-stone-950">
              campus:{scenario.input.dataOnCampus ? "yes" : "no"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <ExportPdfButton />
          <button
            type="button"
            onClick={handleCopyUrl}
            className="lab-btn-secondary"
          >
            {copied ? "Copied ✓" : "Copy Link"}
          </button>
          <Link
            href={`/compare?a=${scenario.id}`}
            className="lab-btn-primary inline-flex items-center"
          >
            Compare →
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
