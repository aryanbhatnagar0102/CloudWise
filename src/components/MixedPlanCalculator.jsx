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
    <section className="print-avoid-break print-card print-section cw-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Mixed plan calculator
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Reserved base + on-demand bursts across 0–{plan.peakInstances}{" "}
            {plan.vmLabel} instance(s).
          </p>
        </div>

        <div className="no-print flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800">
          {vmSizes.map((vm) => {
            const active = vmSize === vm.id;
            return (
              <button
                key={vm.id}
                type="button"
                onClick={() => setVmSize(vm.id)}
                className={`-mb-px border-b-2 pb-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-teal-600 text-zinc-950 dark:border-teal-400 dark:text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                {vm.label.replace("IaaS VM ", "")}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiet hairline summary row */}
      <div className="print-gap-tight mt-5 grid grid-cols-1 gap-4 border-y border-zinc-100 py-3.5 dark:border-zinc-800/80 sm:grid-cols-3">
        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Cheapest mix
          </div>
          <div className="print-kpi-value mt-0.5 text-base font-semibold text-teal-700 dark:text-teal-400">
            {plan.optimal.reservedCount} reserved + up to{" "}
            {plan.optimal.maxOnDemandCount} on-demand
          </div>
          <div className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {formatInr(plan.optimal.total)} / month
          </div>
        </div>

        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            vs 100% on-demand
          </div>
          <div className="print-kpi-value mt-0.5 font-mono text-base font-semibold tabular-nums text-zinc-900 dark:text-white">
            Save {formatInr(plan.savingsVsOnDemand)}
          </div>
          <div className="font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
            {formatInr(plan.pureOnDemand.total)}/mo
          </div>
        </div>

        <div className="print-kpi">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            vs 100% reserved
          </div>
          <div className="print-kpi-value mt-0.5 font-mono text-base font-semibold tabular-nums text-zinc-900 dark:text-white">
            Save {formatInr(plan.savingsVsReserved)}
          </div>
          <div className="font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
            {formatInr(plan.pureReserved.total)}/mo
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="print-hide-scroll print-gap-tight mt-4 overflow-x-auto">
        <table className="print-table w-full min-w-[520px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <th className="py-2 pr-3 font-medium">Mix</th>
              <th className="px-3 py-2 text-right font-medium">Reserved</th>
              <th className="px-3 py-2 text-right font-medium">On-demand</th>
              <th className="px-3 py-2 text-right font-medium">Total / mo</th>
              <th className="py-2 pl-3 font-medium">Relative</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {plan.options.map((opt) => {
              const isOptimal = opt.reservedCount === plan.optimal.reservedCount;
              const widthPct = Math.max(4, Math.round((opt.total / maxTotal) * 100));

              return (
                <tr key={opt.reservedCount}>
                  <td className="py-2 pr-3 font-medium text-zinc-900 dark:text-zinc-100">
                    <span>
                      {opt.reservedCount} reserved + {opt.maxOnDemandCount} OD
                    </span>
                    {isOptimal && (
                      <span className="print-badge-teal ml-2 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                        Optimal
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                    {formatInr(opt.reservedCompute)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                    {formatInr(opt.onDemandCompute)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums text-zinc-950 dark:text-white">
                    {formatInr(opt.total)}
                  </td>
                  <td className="w-36 py-2 pl-3">
                    <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className={`h-full rounded-full ${
                          isOptimal
                            ? "bg-teal-600 dark:bg-teal-400"
                            : "bg-zinc-400 dark:bg-zinc-600"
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
