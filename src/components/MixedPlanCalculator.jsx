"use client";

import { useMemo, useState } from "react";
import { RATE_CARD } from "@/config/cloudConfig";
import { calculateMixedPlan } from "@/lib/bonusCalculators";

function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export default function MixedPlanCalculator({ input }) {
  const [vmSize, setVmSize] = useState("medium");
  const vmSizes = Object.values(RATE_CARD.iaas);

  const plan = useMemo(
    () => calculateMixedPlan(input, vmSize),
    [input, vmSize]
  );

  const maxTotal = Math.max(1, ...plan.options.map((o) => o.total));

  return (
    <section className="print-avoid-break print-card print-section lab-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-stone-300 pb-3 dark:border-stone-700">
        <div>
          <span className="lab-tag">03 / Mixed Plan Optimizer</span>
          <h2 className="mt-0.5 text-xl font-bold text-stone-900 dark:text-stone-50">
            Reserved base + On-Demand bursts
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-stone-500 dark:text-stone-400">
            Testing 0 → {plan.peakInstances} reserved {plan.vmLabel} instance(s)
            for the cheapest bill.
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-1 rounded-lg border-2 border-stone-900/20 bg-[#faf8f4] p-1 dark:border-stone-700 dark:bg-stone-950">
          {vmSizes.map((vm) => (
            <button
              key={vm.id}
              type="button"
              onClick={() => setVmSize(vm.id)}
              className={`rounded px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors ${
                vmSize === vm.id
                  ? "bg-stone-900 text-[#f7f4ee] dark:bg-orange-500 dark:text-stone-950"
                  : "text-stone-600 hover:bg-stone-200 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              }`}
            >
              {vm.label.replace("IaaS VM ", "")}
            </button>
          ))}
        </div>
      </div>

      {/* Optimal Mix Callout */}
      <div className="print-gap-tight mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="print-kpi rounded-lg border-2 border-teal-800/40 bg-teal-50 p-3 dark:border-teal-500/40 dark:bg-teal-500/10">
          <div className="font-mono text-[10px] font-bold uppercase text-teal-800 dark:text-teal-300">
            Sweet Spot Mix
          </div>
          <div className="print-kpi-value mt-1 text-base font-bold text-teal-950 dark:text-teal-200">
            {plan.optimal.reservedCount} Res + ≤{plan.optimal.maxOnDemandCount}{" "}
            OD
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-teal-800 dark:text-teal-300">
            {formatInr(plan.optimal.total)} / mo
          </div>
        </div>

        <div className="print-soft-bg print-kpi rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-3 dark:border-stone-700 dark:bg-stone-950/60">
          <div className="font-mono text-[10px] font-bold uppercase text-stone-600 dark:text-stone-400">
            vs 100% On-Demand
          </div>
          <div className="print-kpi-value mt-1 font-mono text-xl font-bold tabular-nums text-stone-900 dark:text-stone-50">
            {formatInr(plan.savingsVsOnDemand)}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-stone-500 dark:text-stone-400">
            saved (was {formatInr(plan.pureOnDemand.total)})
          </div>
        </div>

        <div className="print-soft-bg print-kpi rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-3 dark:border-stone-700 dark:bg-stone-950/60">
          <div className="font-mono text-[10px] font-bold uppercase text-stone-600 dark:text-stone-400">
            vs 100% Reserved
          </div>
          <div className="print-kpi-value mt-1 font-mono text-xl font-bold tabular-nums text-stone-900 dark:text-stone-50">
            {formatInr(plan.savingsVsReserved)}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-stone-500 dark:text-stone-400">
            saved (was {formatInr(plan.pureReserved.total)})
          </div>
        </div>
      </div>

      {/* Candidate Mix Table */}
      <div className="print-hide-scroll print-gap-tight mt-4 overflow-x-auto">
        <table className="print-table w-full min-w-[540px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b-2 border-stone-900 font-mono text-[10px] uppercase text-stone-600 dark:border-stone-600 dark:text-stone-400">
              <th className="py-2 pr-3">Mix</th>
              <th className="px-3 py-2 text-right">Reserved</th>
              <th className="px-3 py-2 text-right">OD Burst</th>
              <th className="px-3 py-2 text-right">Total/mo</th>
              <th className="py-2 pl-3">Bar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
            {plan.options.map((opt) => {
              const isOptimal = opt.reservedCount === plan.optimal.reservedCount;
              const widthPct = Math.max(4, Math.round((opt.total / maxTotal) * 100));

              return (
                <tr
                  key={opt.reservedCount}
                  className={
                    isOptimal
                      ? "bg-teal-50/70 dark:bg-teal-500/10"
                      : "hover:bg-stone-50 dark:hover:bg-stone-800/40"
                  }
                >
                  <td className="py-2 pr-3 font-mono font-bold text-stone-900 dark:text-stone-100">
                    <span>
                      {opt.reservedCount}R + {opt.maxOnDemandCount}OD
                    </span>
                    {isOptimal && (
                      <span className="print-badge-teal ml-2 rounded border border-teal-800 bg-teal-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white dark:bg-teal-400 dark:text-stone-950">
                        Best
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-stone-700 dark:text-stone-300">
                    {formatInr(opt.reservedCompute)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-stone-700 dark:text-stone-300">
                    {formatInr(opt.onDemandCompute)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-bold tabular-nums text-stone-900 dark:text-stone-50">
                    {formatInr(opt.total)}
                  </td>
                  <td className="w-36 py-2 pl-3">
                    <div className="h-2 w-full overflow-hidden rounded-sm border border-stone-900/15 bg-stone-100 dark:border-stone-700 dark:bg-stone-950">
                      <div
                        className={`h-full ${
                          isOptimal
                            ? "bg-teal-600 dark:bg-teal-400"
                            : "bg-stone-800 dark:bg-orange-400/90"
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
