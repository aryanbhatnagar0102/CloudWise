"use client";

import Link from "next/link";

function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export default function CostResults({ estimate }) {
  const { costs, recommendation } = estimate;
  const maxTotal = Math.max(1, ...costs.models.map((m) => m.total));
  const cheapestId = costs.cheapestOverall.id;

  return (
    <div className="print-space-y-tight space-y-5">
      {/* Recommendation Summary Card */}
      <section className="print-avoid-break print-card print-section rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50 via-white to-indigo-50/40 p-5 shadow-soft dark:border-blue-500/30 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/50 dark:shadow-soft-dark sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Recommended Architecture
            </span>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="print-badge-blue rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1 text-sm font-bold text-white shadow-sm">
                {recommendation.serviceModel}
              </span>
              <span className="print-soft-bg rounded-lg border border-blue-200 bg-white px-3 py-1 text-sm font-semibold text-blue-900 dark:border-blue-500/30 dark:bg-slate-800 dark:text-blue-200">
                {recommendation.deploymentModel}
              </span>
            </div>
          </div>

          <Link
            href="/how-we-decide"
            className="print-soft-bg rounded-lg border border-blue-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:border-blue-500/30 dark:bg-slate-800/80 dark:text-blue-300 dark:hover:bg-slate-800"
          >
            Rule: {recommendation.ruleId} →
          </Link>
        </div>

        {/* Traffic Summary Chips */}
        <div className="print-gap-tight mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="print-soft-bg print-kpi rounded-xl border border-blue-100 bg-white/85 px-3 py-2 dark:border-slate-700/80 dark:bg-slate-950/60">
            <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Peak Traffic
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {costs.traffic.peakRps} req/s
            </div>
          </div>
          <div className="print-soft-bg print-kpi rounded-xl border border-blue-100 bg-white/85 px-3 py-2 dark:border-slate-700/80 dark:bg-slate-950/60">
            <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Avg Traffic
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {costs.traffic.avgRps} req/s
            </div>
          </div>
          <div className="print-soft-bg print-kpi rounded-xl border border-blue-100 bg-white/85 px-3 py-2 dark:border-slate-700/80 dark:bg-slate-950/60">
            <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Peak / Avg
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {costs.traffic.peakToAvgRatio}×
            </div>
          </div>
          <div className="print-soft-bg print-kpi rounded-xl border border-blue-100 bg-white/85 px-3 py-2 dark:border-slate-700/80 dark:bg-slate-950/60">
            <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Traffic Shape
            </div>
            <div className="text-sm font-bold capitalize text-slate-900 dark:text-white">
              {costs.traffic.shape.replace("-", " ")}
            </div>
          </div>
        </div>

        {/* Plain-English Reasons */}
        <ul className="print-gap-tight print-text-xs mt-4 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
          {recommendation.reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Monthly Cost Comparison Table + Bars */}
      <section className="print-avoid-break print-card print-section rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Monthly Cost Comparison
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              30-day / 720-hour billing month in INR (₹)
            </p>
          </div>
          <div className="print-badge-emerald rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            Lowest: {costs.cheapestOverall.label} (
            {formatInr(costs.cheapestOverall.total)}/mo)
          </div>
        </div>

        <div className="print-hide-scroll overflow-x-auto">
          <table className="print-table w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pr-3">Model</th>
                <th className="px-3 py-2 text-right">Compute</th>
                <th className="px-3 py-2 text-right">Storage</th>
                <th className="px-3 py-2 text-right">Transfer</th>
                <th className="py-2 pl-3 text-right">Total / mo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {costs.models.map((model) => {
                const isCheapest = model.id === cheapestId;
                const widthPct = Math.max(
                  3,
                  Math.round((model.total / maxTotal) * 100)
                );

                return (
                  <tr
                    key={model.id}
                    className={
                      isCheapest
                        ? "bg-emerald-50/50 dark:bg-emerald-500/10"
                        : "hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    }
                  >
                    <td className="py-2.5 pr-3 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {model.label}
                        </span>
                        {isCheapest && (
                          <span className="print-badge-emerald rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            Cheapest
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {model.notes}
                      </div>
                      {/* Visual bar */}
                      <div className="mt-1.5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isCheapest
                              ? "bg-emerald-500"
                              : "bg-gradient-to-r from-blue-500 to-indigo-500"
                          }`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right align-top font-mono text-slate-700 dark:text-slate-300">
                      {formatInr(model.compute)}
                    </td>
                    <td className="px-3 py-2.5 text-right align-top font-mono text-slate-700 dark:text-slate-300">
                      {formatInr(model.storage)}
                    </td>
                    <td className="px-3 py-2.5 text-right align-top font-mono text-slate-700 dark:text-slate-300">
                      {formatInr(model.transfer)}
                    </td>
                    <td className="py-2.5 pl-3 text-right align-top font-mono font-bold text-slate-900 dark:text-white">
                      {formatInr(model.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* IaaS VM Size Comparison (Small / Medium / Large) */}
      <section className="print-avoid-break print-card print-section rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          IaaS VM Size Breakdown (Auto-selected cheapest above)
        </h3>
        <div className="print-gap-tight mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {costs.iaasVariants.onDemand.map((onDemand, idx) => {
            const reserved = costs.iaasVariants.reserved[idx];
            const isBestOd = onDemand.id === costs.onDemandIaas.id;
            const isBestRes = reserved.id === costs.reservedIaas.id;

            return (
              <div
                key={onDemand.id}
                className="print-soft-bg print-kpi rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="font-semibold text-slate-900 dark:text-white">
                  {onDemand.vmLabel}
                </div>
                <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                  Peak {onDemand.peakInstances} instance(s) ·{" "}
                  {onDemand.capacityRps} req/s each
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">
                    On-Demand {isBestOd ? "★" : ""}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {formatInr(onDemand.total)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">
                    Reserved {isBestRes ? "★" : ""}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {formatInr(reserved.total)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
