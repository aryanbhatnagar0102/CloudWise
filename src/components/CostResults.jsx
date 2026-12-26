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
    <div className="print-space-y-tight space-y-4">
      {/* Compact Recommendation Hero */}
      <section className="print-avoid-break print-card print-section cw-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Recommended architecture
            </div>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              {recommendation.serviceModel}
              <span className="font-normal text-zinc-400 dark:text-zinc-600">
                {" "}
                ·{" "}
              </span>
              <span className="text-teal-700 dark:text-teal-400">
                {recommendation.deploymentModel}
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Lowest monthly
              </div>
              <div className="text-lg font-semibold tabular-nums text-zinc-950 dark:text-white">
                {formatInr(costs.cheapestOverall.total)}
              </div>
            </div>
          </div>
        </div>

        {/* Single-line stats strip */}
        <div className="print-gap-tight mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-zinc-100 py-2.5 text-xs dark:border-zinc-800/80">
          <span>
            <span className="text-zinc-500 dark:text-zinc-400">Peak </span>
            <strong className="tabular-nums text-zinc-900 dark:text-zinc-100">
              {costs.traffic.peakRps} req/s
            </strong>
          </span>
          <span>
            <span className="text-zinc-500 dark:text-zinc-400">Avg </span>
            <strong className="tabular-nums text-zinc-900 dark:text-zinc-100">
              {costs.traffic.avgRps} req/s
            </strong>
          </span>
          <span>
            <span className="text-zinc-500 dark:text-zinc-400">Spike </span>
            <strong className="tabular-nums text-zinc-900 dark:text-zinc-100">
              {costs.traffic.peakToAvgRatio}×
            </strong>
          </span>
          <span className="capitalize">
            <span className="text-zinc-500 dark:text-zinc-400">Shape </span>
            <strong className="text-zinc-900 dark:text-zinc-100">
              {costs.traffic.shape.replace("-", " ")}
            </strong>
          </span>
          <Link
            href="/how-we-decide"
            className="ml-auto font-mono text-[11px] text-zinc-400 hover:text-teal-700 dark:hover:text-teal-400"
          >
            {recommendation.ruleId} →
          </Link>
        </div>

        {/* Concise 2-line reasoning */}
        <p className="print-text-xs mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {recommendation.reasons[0]} {recommendation.reasons[1]}
        </p>
      </section>

      {/* Crisp single-line Monthly Cost Table — all 5 models visible at once */}
      <section className="print-avoid-break print-card print-section cw-surface p-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Monthly cost breakdown
          </h2>
          <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
            720 hrs/month · INR
          </span>
        </div>

        <div className="print-hide-scroll overflow-x-auto">
          <table className="print-table w-full min-w-[500px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="py-2 pr-3 font-medium">Model</th>
                <th className="w-28 px-2 py-2 font-medium">Relative</th>
                <th className="px-2 py-2 text-right font-medium">Compute</th>
                <th className="px-2 py-2 text-right font-medium">Storage</th>
                <th className="px-2 py-2 text-right font-medium">Transfer</th>
                <th className="py-2 pl-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {costs.models.map((model) => {
                const isCheapest = model.id === cheapestId;
                const widthPct = Math.max(
                  3,
                  Math.round((model.total / maxTotal) * 100)
                );

                return (
                  <tr
                    key={model.id}
                    title={model.notes}
                    className={
                      isCheapest
                        ? "bg-teal-50/40 dark:bg-teal-500/[0.06]"
                        : "hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30"
                    }
                  >
                    <td className="py-2.5 pr-3 font-medium text-zinc-900 dark:text-zinc-100">
                      {model.label}
                      {isCheapest && (
                        <span className="print-badge-teal ml-2 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                          Lowest
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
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
                    <td className="px-2 py-2.5 text-right tabular-nums text-zinc-600 dark:text-zinc-400">
                      {formatInr(model.compute)}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-zinc-600 dark:text-zinc-400">
                      {formatInr(model.storage)}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-zinc-600 dark:text-zinc-400">
                      {formatInr(model.transfer)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-semibold tabular-nums text-zinc-950 dark:text-white">
                      {formatInr(model.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Ultra-compact VM Size Strip */}
      <section className="print-avoid-break print-card print-section cw-surface px-5 py-3.5">
        <div className="grid grid-cols-1 gap-3 divide-y divide-zinc-100 dark:divide-zinc-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {costs.iaasVariants.onDemand.map((onDemand, idx) => {
            const reserved = costs.iaasVariants.reserved[idx];
            const isBestOd = onDemand.id === costs.onDemandIaas.id;
            const isBestRes = reserved.id === costs.reservedIaas.id;

            return (
              <div
                key={onDemand.id}
                className="flex flex-col gap-1 pt-2.5 text-xs first:pt-0 sm:pl-4 sm:pt-0 sm:first:pl-0"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {onDemand.vmLabel.replace("IaaS ", "")}
                  </span>
                  <span className="text-[11px] tabular-nums text-zinc-400">
                    {onDemand.peakInstances}× peak
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                  <span>
                    OD{" "}
                    <strong
                      className={
                        isBestOd
                          ? "text-teal-700 dark:text-teal-400"
                          : "text-zinc-700 dark:text-zinc-300"
                      }
                    >
                      {formatInr(onDemand.total)}
                    </strong>
                  </span>
                  <span>
                    Res{" "}
                    <strong
                      className={
                        isBestRes
                          ? "text-teal-700 dark:text-teal-400"
                          : "text-zinc-700 dark:text-zinc-300"
                      }
                    >
                      {formatInr(reserved.total)}
                    </strong>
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
