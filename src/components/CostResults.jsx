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
      {/* Recommendation Verdict Card — styled like a pinned architecture stamp */}
      <section className="print-avoid-break print-card print-section lab-card relative overflow-hidden bg-[#fffdf7] p-5 dark:bg-[#201e19] sm:p-6">
        <div className="absolute right-0 top-0 h-2 w-full bg-orange-500 dark:bg-orange-400" />
        <div className="flex flex-wrap items-start justify-between gap-3 pt-1">
          <div>
            <span className="lab-tag">02 / Architecture Verdict</span>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="print-badge-accent rounded-md border-2 border-stone-900 bg-orange-500 px-3 py-1 font-mono text-sm font-bold uppercase text-white shadow-ink-sm dark:border-orange-300 dark:text-stone-950">
                {recommendation.serviceModel}
              </span>
              <span className="print-soft-bg rounded-md border-2 border-stone-900 bg-stone-100 px-3 py-1 font-mono text-sm font-bold text-stone-900 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100">
                {recommendation.deploymentModel}
              </span>
            </div>
          </div>

          <Link
            href="/how-we-decide"
            className="print-soft-bg rounded-md border border-dashed border-stone-500 px-2.5 py-1 font-mono text-[11px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            {recommendation.ruleId} →
          </Link>
        </div>

        {/* Mono traffic readout strip */}
        <div className="print-gap-tight mt-4 grid grid-cols-2 gap-2 border-y-2 border-dashed border-stone-300 py-3 dark:border-stone-700 sm:grid-cols-4">
          <div className="print-kpi">
            <div className="font-mono text-[10px] uppercase text-stone-500 dark:text-stone-400">
              Peak RPS
            </div>
            <div className="font-mono text-base font-bold tabular-nums text-stone-900 dark:text-stone-50">
              {costs.traffic.peakRps}
            </div>
          </div>
          <div className="print-kpi">
            <div className="font-mono text-[10px] uppercase text-stone-500 dark:text-stone-400">
              Avg RPS
            </div>
            <div className="font-mono text-base font-bold tabular-nums text-stone-900 dark:text-stone-50">
              {costs.traffic.avgRps}
            </div>
          </div>
          <div className="print-kpi">
            <div className="font-mono text-[10px] uppercase text-stone-500 dark:text-stone-400">
              Spike Ratio
            </div>
            <div className="font-mono text-base font-bold tabular-nums text-orange-700 dark:text-orange-400">
              {costs.traffic.peakToAvgRatio}×
            </div>
          </div>
          <div className="print-kpi">
            <div className="font-mono text-[10px] uppercase text-stone-500 dark:text-stone-400">
              Shape
            </div>
            <div className="font-mono text-sm font-bold capitalize text-stone-900 dark:text-stone-50">
              {costs.traffic.shape.replace("-", " ")}
            </div>
          </div>
        </div>

        <ul className="print-gap-tight print-text-xs mt-3.5 space-y-1.5 text-sm text-stone-700 dark:text-stone-300">
          {recommendation.reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1 font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
                →
              </span>
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Monthly Cost Ledger Table */}
      <section className="print-avoid-break print-card print-section lab-card p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-stone-300 pb-3 dark:border-stone-700">
          <div>
            <span className="lab-tag">Monthly Cost Ledger</span>
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-50">
              30-day / 720-hour bill in INR
            </h2>
          </div>
          <div className="print-badge-teal rounded-md border-2 border-teal-800 bg-teal-50 px-2.5 py-1 font-mono text-xs font-bold text-teal-900 dark:border-teal-400/60 dark:bg-teal-500/15 dark:text-teal-300">
            BEST: {formatInr(costs.cheapestOverall.total)}/mo
          </div>
        </div>

        <div className="print-hide-scroll overflow-x-auto">
          <table className="print-table w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-stone-900 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:border-stone-600 dark:text-stone-400">
                <th className="py-2 pr-3">Model</th>
                <th className="px-3 py-2 text-right">Compute</th>
                <th className="px-3 py-2 text-right">Storage</th>
                <th className="px-3 py-2 text-right">Egress</th>
                <th className="py-2 pl-3 text-right">Total/mo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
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
                        ? "bg-teal-50/70 dark:bg-teal-500/10"
                        : "hover:bg-stone-50 dark:hover:bg-stone-800/40"
                    }
                  >
                    <td className="py-2.5 pr-3 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-stone-900 dark:text-stone-50">
                          {model.label}
                        </span>
                        {isCheapest && (
                          <span className="print-badge-teal rounded border border-teal-800 bg-teal-600 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-white dark:bg-teal-400 dark:text-stone-950">
                            Lowest
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                        {model.notes}
                      </div>
                      <div className="mt-1.5 h-2 w-full max-w-xs overflow-hidden rounded-sm border border-stone-900/15 bg-stone-100 dark:border-stone-700 dark:bg-stone-950">
                        <div
                          className={`h-full transition-all ${
                            isCheapest
                              ? "bg-teal-600 dark:bg-teal-400"
                              : "bg-stone-800 dark:bg-orange-400/90"
                          }`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right align-top font-mono tabular-nums text-stone-700 dark:text-stone-300">
                      {formatInr(model.compute)}
                    </td>
                    <td className="px-3 py-2.5 text-right align-top font-mono tabular-nums text-stone-700 dark:text-stone-300">
                      {formatInr(model.storage)}
                    </td>
                    <td className="px-3 py-2.5 text-right align-top font-mono tabular-nums text-stone-700 dark:text-stone-300">
                      {formatInr(model.transfer)}
                    </td>
                    <td className="py-2.5 pl-3 text-right align-top font-mono font-bold tabular-nums text-stone-900 dark:text-stone-50">
                      {formatInr(model.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* IaaS VM Size Breakdown */}
      <section className="print-avoid-break print-card print-section lab-card p-4 sm:p-5">
        <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
          IaaS VM Size Matrix (auto-picked cheapest ★)
        </h3>
        <div className="print-gap-tight mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {costs.iaasVariants.onDemand.map((onDemand, idx) => {
            const reserved = costs.iaasVariants.reserved[idx];
            const isBestOd = onDemand.id === costs.onDemandIaas.id;
            const isBestRes = reserved.id === costs.reservedIaas.id;

            return (
              <div
                key={onDemand.id}
                className="print-soft-bg print-kpi rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-3 text-xs dark:border-stone-700 dark:bg-stone-950/70"
              >
                <div className="font-bold text-stone-900 dark:text-stone-100">
                  {onDemand.vmLabel}
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-stone-500 dark:text-stone-400">
                  peak {onDemand.peakInstances}× · {onDemand.capacityRps} rps
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-dashed border-stone-300 pt-1.5 dark:border-stone-700">
                  <span className="text-stone-600 dark:text-stone-300">
                    On-Demand {isBestOd ? "★" : ""}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-stone-900 dark:text-stone-50">
                    {formatInr(onDemand.total)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-stone-600 dark:text-stone-300">
                    Reserved {isBestRes ? "★" : ""}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-stone-900 dark:text-stone-50">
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
