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
    <div className="space-y-5">
      {/* Recommendation Summary Card */}
      <section className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Recommended Architecture
            </span>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-blue-600 px-3 py-1 text-sm font-bold text-white shadow-sm">
                {recommendation.serviceModel}
              </span>
              <span className="rounded-lg border border-blue-200 bg-white px-3 py-1 text-sm font-semibold text-blue-900">
                {recommendation.deploymentModel}
              </span>
            </div>
          </div>

          <Link
            href="/how-we-decide"
            className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50"
          >
            Rule: {recommendation.ruleId} →
          </Link>
        </div>

        {/* Traffic Summary Chips */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-lg border border-blue-100 bg-white/80 px-3 py-2">
            <div className="text-[11px] text-slate-500">Peak Traffic</div>
            <div className="text-sm font-semibold text-slate-900">
              {costs.traffic.peakRps} req/s
            </div>
          </div>
          <div className="rounded-lg border border-blue-100 bg-white/80 px-3 py-2">
            <div className="text-[11px] text-slate-500">Avg Traffic</div>
            <div className="text-sm font-semibold text-slate-900">
              {costs.traffic.avgRps} req/s
            </div>
          </div>
          <div className="rounded-lg border border-blue-100 bg-white/80 px-3 py-2">
            <div className="text-[11px] text-slate-500">Peak / Avg</div>
            <div className="text-sm font-semibold text-slate-900">
              {costs.traffic.peakToAvgRatio}×
            </div>
          </div>
          <div className="rounded-lg border border-blue-100 bg-white/80 px-3 py-2">
            <div className="text-[11px] text-slate-500">Traffic Shape</div>
            <div className="text-sm font-semibold capitalize text-slate-900">
              {costs.traffic.shape.replace("-", " ")}
            </div>
          </div>
        </div>

        {/* Plain-English Reasons */}
        <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
          {recommendation.reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-600" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Monthly Cost Comparison Table + Bars */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Monthly Cost Comparison
            </h2>
            <p className="text-xs text-slate-500">
              30-day / 720-hour billing month in INR (₹)
            </p>
          </div>
          <div className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            Lowest: {costs.cheapestOverall.label} (
            {formatInr(costs.cheapestOverall.total)}/mo)
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-2.5 pr-3">Model</th>
                <th className="px-3 py-2.5 text-right">Compute</th>
                <th className="px-3 py-2.5 text-right">Storage</th>
                <th className="px-3 py-2.5 text-right">Transfer</th>
                <th className="py-2.5 pl-3 text-right">Total / mo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {costs.models.map((model) => {
                const isCheapest = model.id === cheapestId;
                const widthPct = Math.max(
                  3,
                  Math.round((model.total / maxTotal) * 100)
                );

                return (
                  <tr
                    key={model.id}
                    className={isCheapest ? "bg-emerald-50/50" : "hover:bg-slate-50/70"}
                  >
                    <td className="py-3 pr-3 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          {model.label}
                        </span>
                        {isCheapest && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                            Cheapest
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {model.notes}
                      </div>
                      {/* Visual bar */}
                      <div className="mt-2 h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isCheapest ? "bg-emerald-500" : "bg-blue-500"
                          }`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right align-top font-mono text-slate-700">
                      {formatInr(model.compute)}
                    </td>
                    <td className="px-3 py-3 text-right align-top font-mono text-slate-700">
                      {formatInr(model.storage)}
                    </td>
                    <td className="px-3 py-3 text-right align-top font-mono text-slate-700">
                      {formatInr(model.transfer)}
                    </td>
                    <td className="py-3 pl-3 text-right align-top font-mono font-bold text-slate-900">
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
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="text-sm font-semibold text-slate-900">
          IaaS VM Size Breakdown (Auto-selected cheapest above)
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {costs.iaasVariants.onDemand.map((onDemand, idx) => {
            const reserved = costs.iaasVariants.reserved[idx];
            const isBestOd = onDemand.id === costs.onDemandIaas.id;
            const isBestRes = reserved.id === costs.reservedIaas.id;

            return (
              <div
                key={onDemand.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
              >
                <div className="font-semibold text-slate-900">
                  {onDemand.vmLabel}
                </div>
                <div className="mt-0.5 text-slate-500">
                  Peak {onDemand.peakInstances} instance(s) · {onDemand.capacityRps} req/s each
                </div>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-slate-600">
                    On-Demand {isBestOd ? "★" : ""}
                  </span>
                  <span className="font-mono font-semibold text-slate-900">
                    {formatInr(onDemand.total)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-slate-600">
                    Reserved {isBestRes ? "★" : ""}
                  </span>
                  <span className="font-mono font-semibold text-slate-900">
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
