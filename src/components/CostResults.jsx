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
      {/* Clean typographic verdict — zero gradients, zero loud banners */}
      <section className="print-avoid-break print-card print-section cw-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Recommended architecture
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              {recommendation.serviceModel}
              <span className="font-normal text-zinc-400 dark:text-zinc-500">
                {" "}
                ·{" "}
              </span>
              <span className="font-medium text-teal-700 dark:text-teal-400">
                {recommendation.deploymentModel}
              </span>
            </h2>
          </div>

          <Link
            href="/how-we-decide"
            className="rounded-md border border-zinc-200 px-2.5 py-1 font-mono text-[11px] text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
          >
            {recommendation.ruleId}
          </Link>
        </div>

        {/* Hairline metric row */}
        <div className="print-gap-tight mt-5 grid grid-cols-2 gap-4 border-y border-zinc-100 py-3.5 dark:border-zinc-800/80 sm:grid-cols-4">
          <div className="print-kpi">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Peak load
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {costs.traffic.peakRps} req/s
            </div>
          </div>
          <div className="print-kpi">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Average load
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {costs.traffic.avgRps} req/s
            </div>
          </div>
          <div className="print-kpi">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Peak / avg
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {costs.traffic.peakToAvgRatio}×
            </div>
          </div>
          <div className="print-kpi">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Traffic pattern
            </div>
            <div className="mt-0.5 text-sm font-medium capitalize text-zinc-900 dark:text-zinc-100">
              {costs.traffic.shape.replace("-", " ")}
            </div>
          </div>
        </div>

        <ul className="print-gap-tight print-text-xs mt-4 space-y-1.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          {recommendation.reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-teal-600 dark:bg-teal-400" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Open ledger monthly cost table */}
      <section className="print-avoid-break print-card print-section cw-surface p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Monthly cost comparison
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              30-day / 720-hour billing month in INR
            </p>
          </div>
          <span className="font-mono text-xs text-teal-700 dark:text-teal-400">
            Lowest: {formatInr(costs.cheapestOverall.total)}/mo
          </span>
        </div>

        <div className="print-hide-scroll overflow-x-auto">
          <table className="print-table w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="py-2 pr-3 font-medium">Model</th>
                <th className="px-3 py-2 text-right font-medium">Compute</th>
                <th className="px-3 py-2 text-right font-medium">Storage</th>
                <th className="px-3 py-2 text-right font-medium">Transfer</th>
                <th className="py-2 pl-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {costs.models.map((model) => {
                const isCheapest = model.id === cheapestId;
                const widthPct = Math.max(
                  2,
                  Math.round((model.total / maxTotal) * 100)
                );

                return (
                  <tr key={model.id}>
                    <td className="py-3 pr-3 align-top">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {model.label}
                        </span>
                        {isCheapest && (
                          <span className="print-badge-teal rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                            Lowest
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {model.notes}
                      </div>
                      <div className="mt-2 h-1 w-full max-w-[260px] overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isCheapest
                              ? "bg-teal-600 dark:bg-teal-400"
                              : "bg-zinc-400 dark:bg-zinc-600"
                          }`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right align-top font-mono text-[13px] tabular-nums text-zinc-600 dark:text-zinc-400">
                      {formatInr(model.compute)}
                    </td>
                    <td className="px-3 py-3 text-right align-top font-mono text-[13px] tabular-nums text-zinc-600 dark:text-zinc-400">
                      {formatInr(model.storage)}
                    </td>
                    <td className="px-3 py-3 text-right align-top font-mono text-[13px] tabular-nums text-zinc-600 dark:text-zinc-400">
                      {formatInr(model.transfer)}
                    </td>
                    <td className="py-3 pl-3 text-right align-top font-mono text-[13px] font-semibold tabular-nums text-zinc-950 dark:text-white">
                      {formatInr(model.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Clean VM Size Breakdown */}
      <section className="print-avoid-break print-card print-section cw-surface p-5">
        <div className="mb-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          IaaS VM size comparison
        </div>
        <div className="print-gap-tight grid grid-cols-1 gap-4 divide-y divide-zinc-100 dark:divide-zinc-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {costs.iaasVariants.onDemand.map((onDemand, idx) => {
            const reserved = costs.iaasVariants.reserved[idx];
            const isBestOd = onDemand.id === costs.onDemandIaas.id;
            const isBestRes = reserved.id === costs.reservedIaas.id;

            return (
              <div
                key={onDemand.id}
                className="print-kpi pt-3 first:pt-0 sm:pl-4 sm:pt-0 sm:first:pl-0"
              >
                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {onDemand.vmLabel.replace("IaaS ", "")}
                </div>
                <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {onDemand.peakInstances} peak · {onDemand.capacityRps} req/s
                </div>
                <div className="mt-2.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      On-Demand{isBestOd ? " *" : ""}
                    </span>
                    <span className="font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                      {formatInr(onDemand.total)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      Reserved{isBestRes ? " *" : ""}
                    </span>
                    <span className="font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                      {formatInr(reserved.total)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
