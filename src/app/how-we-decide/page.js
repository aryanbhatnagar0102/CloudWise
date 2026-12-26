import Link from "next/link";
import { RATE_CARD, SYSTEM_PARAMS } from "@/config/cloudConfig";
import { RECOMMENDATION_RULES } from "@/lib/recommendationEngine";

export const metadata = {
  title: "How we decide — CloudWise",
  description:
    "Transparent priority-ordered recommendation rules, system parameters, and ABES Cloud rate card.",
};

export default function HowWeDecidePage() {
  const vmList = Object.values(RATE_CARD.iaas);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            How we decide
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Every recommendation follows these deterministic rules in strict
            priority order (first match wins). Both this page and the advisor
            engine read from the same source files.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ← Back to Advisor
        </Link>
      </div>

      {/* Recommendation Rules */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Recommendation Rules (Priority 1 → {RECOMMENDATION_RULES.length})
        </h2>

        <div className="mt-4 space-y-3">
          {RECOMMENDATION_RULES.map((rule) => (
            <div
              key={rule.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white">
                    {rule.priority}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {rule.id}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-500/20 dark:text-blue-300">
                    {rule.serviceModel}
                  </span>
                  <span className="rounded-md bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    {rule.deploymentModel}
                  </span>
                </div>
              </div>
              <p className="mt-2 text-sm font-medium text-slate-900 dark:text-white">
                When: {rule.condition}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {rule.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Live System Parameters & Formula */}
      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          System Parameters & Scaling Formula
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Loaded directly from{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            src/config/cloudConfig.js
          </code>
        </p>

        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-sm text-cyan-300">
          Instances needed = Math.ceil(rps / (capacity ×{" "}
          {SYSTEM_PARAMS.targetUtilisation})), never below{" "}
          {SYSTEM_PARAMS.minInstances}
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Target Utilisation
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {Math.round(SYSTEM_PARAMS.targetUtilisation * 100)}%
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Minimum Instances
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {SYSTEM_PARAMS.minInstances} / hour
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Scale-Up Delay
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {SYSTEM_PARAMS.scaleUpDelayHours} hour
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Billing Month
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
              {SYSTEM_PARAMS.daysPerMonth} days ({SYSTEM_PARAMS.hoursPerMonth}h)
            </dd>
          </div>
        </dl>
      </section>

      {/* ABES Cloud Rate Card */}
      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          ABES Cloud Rate Card
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pr-3">Service</th>
                <th className="px-3 py-2">Rate</th>
                <th className="py-2 pl-3">Capacity / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {vmList.map((vm) => (
                <tr key={vm.id}>
                  <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white">
                    {vm.label} ({vm.vcpu} vCPU, {vm.ramGb} GB)
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-slate-300">
                    ₹{vm.hourlyRate}/hr
                  </td>
                  <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-400">
                    {vm.capacityRps} req/s
                  </td>
                </tr>
              ))}
              <tr>
                <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white">
                  Reserved IaaS (any VM size)
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-slate-300">
                  {Math.round(RATE_CARD.reservedIaas.discountRate * 100)}% off
                </td>
                <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-400">
                  Billed for all {RATE_CARD.reservedIaas.billedHoursPerMonth} hours
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white">
                  {RATE_CARD.paas.label}
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-slate-300">
                  ₹{RATE_CARD.paas.hourlyRate}/hr
                </td>
                <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-400">
                  {RATE_CARD.paas.capacityRps} req/s, scales{" "}
                  {RATE_CARD.paas.stepSize} instance at a time
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white">
                  {RATE_CARD.saas.label}
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-slate-300">
                  ₹{RATE_CARD.saas.monthlyPerUser}/user/month
                </td>
                <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-400">
                  Unlimited capacity
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white">
                  {RATE_CARD.onPremise.label}
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-slate-300">
                  ₹
                  {RATE_CARD.onPremise.upfrontCostPerServer.toLocaleString(
                    "en-IN"
                  )}{" "}
                  / {RATE_CARD.onPremise.amortizationMonths} mo + ₹
                  {RATE_CARD.onPremise.monthlyPowerAndUpkeepPerServer.toLocaleString(
                    "en-IN"
                  )}
                  /mo
                </td>
                <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-400">
                  {RATE_CARD.onPremise.capacityRps} req/s
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white">
                  Storage
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-slate-300">
                  ₹{RATE_CARD.storage.monthlyPerGb}/GB-month
                </td>
                <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-400">
                  Metered on IaaS/PaaS
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white">
                  Data transfer out
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-slate-300">
                  ₹{RATE_CARD.dataTransferOut.perGb}/GB
                </td>
                <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-400">
                  Metered on IaaS/PaaS
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
