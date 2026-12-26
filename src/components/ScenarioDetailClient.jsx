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

const WORKSPACE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "elasticity", label: "Elasticity" },
  { id: "breakeven", label: "Break-even" },
  { id: "mixed", label: "Mixed plan" },
];

export default function ScenarioDetailClient({ scenario }) {
  const initialChoice =
    scenario.input?.simulatorModel === "paas"
      ? "paas"
      : scenario.input?.simulatorVmSize || "auto";

  const [activeTab, setActiveTab] = useState("overview");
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
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      {/* Compact Print-only header */}
      <div className="print-only mb-3 border-b border-zinc-900 pb-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-zinc-900">
              {APP_INFO.name} — {scenario.name}
            </h1>
            <p className="text-[10px] text-zinc-500">ID: {scenario.id}</p>
          </div>
          <div className="text-right text-[10px] tabular-nums text-zinc-600">
            <div>
              {APP_INFO.author} · {APP_INFO.rollNo}
            </div>
            <div>Problem {APP_INFO.problem} · ABES Cloud Hackathon 2026</div>
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[10px] tabular-nums text-zinc-600">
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

      {/* Screen header */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono">{scenario.id}</span>
            <span>·</span>
            <span>
              {new Date(scenario.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
          <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            {scenario.name}
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {scenario.input.users} users · {scenario.input.storageGb} GB storage
            · {scenario.input.dataOutGb} GB transfer · OS control:{" "}
            {scenario.input.needsOsControl ? "Yes" : "No"} · Campus data:{" "}
            {scenario.input.dataOnCampus ? "Yes" : "No"}
          </p>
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
          <Link href={`/compare?a=${scenario.id}`} className="cw-btn-primary">
            Compare
          </Link>
        </div>
      </div>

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
                displayEstimate.elasticity.slaBreachCount > 0 && (
                  <span className="ml-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500/15 px-1 text-[10px] font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                    {displayEstimate.elasticity.slaBreachCount}
                  </span>
                )}
            </button>
          );
        })}
      </div>

      <div className={activeTab === "overview" ? "block" : "hidden print-show"}>
        <CostResults estimate={displayEstimate} />
      </div>

      <div
        className={
          activeTab === "mixed" ? "block" : "hidden print-show print:mt-3"
        }
      >
        <MixedPlanCalculator input={scenario.input} />
      </div>

      <div
        className={
          activeTab === "elasticity"
            ? "block"
            : "hidden print-show print-page-break"
        }
      >
        <ElasticityChart
          elasticity={displayEstimate.elasticity}
          simulatorChoice={simulatorChoice}
          onSimulatorChoiceChange={setSimulatorChoice}
        />
      </div>

      <div
        className={
          activeTab === "breakeven" ? "block" : "hidden print-show print:mt-3"
        }
      >
        <BreakEvenChart costs={displayEstimate.costs} />
      </div>
    </main>
  );
}
