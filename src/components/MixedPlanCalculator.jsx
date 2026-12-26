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
    <section className="print-avoid-break print-card print-section rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Mixed Plan Calculator (Reserved Base + On-Demand Peak)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Tests every combination from 0 to {plan.peakInstances} reserved{" "}
            {plan.vmLabel} instance(s) to find the lowest total monthly cost.
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
          {vmSizes.map((vm) => (
            <button
              key={vm.id}
              type="button"
              onClick={() => setVmSize(vm.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                vmSize === vm.id
                  ? "bg-white text-blue-700 shadow-sm dark:bg-slate-950 dark:text-blue-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {vm.label.replace("IaaS ", "")}
            </button>
          ))}
        </div>
      </div>

      {/* Optimal Mix Callout */}
      <div className="print-gap-tight mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="print-kpi rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
            Cheapest Mix
          </div>
          <div className="print-kpi-value mt-1 text-lg font-bold text-emerald-900 dark:text-emerald-200">
            {plan.optimal.reservedCount} Reserved + up to{" "}
            {plan.optimal.maxOnDemandCount} On-Demand
          </div>
          <div className="mt-0.5 font-mono text-xs text-emerald-800 dark:text-emerald-300">
            {formatInr(plan.optimal.total)} / month
          </div>
        </div>

        <div className="print-soft-bg print-kpi rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
            Savings vs 100% On-Demand
          </div>
          <div className="print-kpi-value mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {formatInr(plan.savingsVsOnDemand)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Pure On-Demand: {formatInr(plan.pureOnDemand.total)}/mo
          </div>
        </div>

        <div className="print-soft-bg print-kpi rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
            Savings vs 100% Reserved
          </div>
          <div className="print-kpi-value mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {formatInr(plan.savingsVsReserved)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Pure Reserved: {formatInr(plan.pureReserved.total)}/mo
          </div>
        </div>
      </div>

      {/* Candidate Mix Table */}
      <div className="print-hide-scroll print-gap-tight mt-4 overflow-x-auto">
        <table className="print-table w-full min-w-[540px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <th className="py-2 pr-3">Mix (Reserved / Peak OD)</th>
              <th className="px-3 py-2 text-right">Reserved Compute</th>
              <th className="px-3 py-2 text-right">On-Demand Burst</th>
              <th className="px-3 py-2 text-right">Total / mo</th>
              <th className="py-2 pl-3">Relative Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {plan.options.map((opt) => {
              const isOptimal = opt.reservedCount === plan.optimal.reservedCount;
              const widthPct = Math.max(4, Math.round((opt.total / maxTotal) * 100));

              return (
                <tr
                  key={opt.reservedCount}
                  className={
                    isOptimal
                      ? "bg-emerald-50/60 dark:bg-emerald-500/10"
                      : "hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                  }
                >
                  <td className="py-2 pr-3 font-medium text-slate-900 dark:text-white">
                    <span>
                      {opt.reservedCount} Res + {opt.maxOnDemandCount} OD
                    </span>
                    {isOptimal && (
                      <span className="print-badge-emerald ml-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        Cheapest
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-slate-700 dark:text-slate-300">
                    {formatInr(opt.reservedCompute)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-slate-700 dark:text-slate-300">
                    {formatInr(opt.onDemandCompute)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {formatInr(opt.total)}
                  </td>
                  <td className="w-36 py-2 pl-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          isOptimal
                            ? "bg-emerald-500"
                            : "bg-gradient-to-r from-blue-500 to-indigo-500"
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
