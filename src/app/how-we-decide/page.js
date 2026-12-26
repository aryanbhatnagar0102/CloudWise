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
    <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="lab-tag">Open Rulebook</span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
            How we decide
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-600 dark:text-stone-400">
            First matching rule wins. This page reads straight from{" "}
            <code className="rounded border border-stone-900/20 bg-amber-100 px-1.5 py-0.5 font-mono text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-orange-300">
              recommendationEngine.js
            </code>{" "}
            and{" "}
            <code className="rounded border border-stone-900/20 bg-amber-100 px-1.5 py-0.5 font-mono text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-orange-300">
              cloudConfig.js
            </code>
            .
          </p>
        </div>
        <Link href="/" className="lab-btn-secondary">
          ← Back to Advisor
        </Link>
      </div>

      {/* Rules */}
      <section className="lab-card p-5 sm:p-6">
        <h2 className="border-b-2 border-dashed border-stone-300 pb-3 text-lg font-bold text-stone-900 dark:border-stone-700 dark:text-stone-50">
          Priority Queue (1 → {RECOMMENDATION_RULES.length})
        </h2>

        <div className="mt-4 space-y-3">
          {RECOMMENDATION_RULES.map((rule) => (
            <div
              key={rule.id}
              className="rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-4 dark:border-stone-700 dark:bg-stone-950/70"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded border-2 border-stone-900 bg-orange-500 font-mono text-xs font-bold text-white dark:border-orange-300 dark:text-stone-950">
                    {rule.priority}
                  </span>
                  <span className="font-mono text-xs font-bold text-stone-700 dark:text-stone-300">
                    {rule.id}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="rounded border border-stone-900 bg-stone-900 px-2 py-0.5 font-bold text-[#f7f4ee] dark:bg-orange-500 dark:text-stone-950">
                    {rule.serviceModel}
                  </span>
                  <span className="rounded border border-stone-900/20 bg-stone-200 px-2 py-0.5 font-bold text-stone-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
                    {rule.deploymentModel}
                  </span>
                </div>
              </div>
              <p className="mt-2 text-sm font-bold text-stone-900 dark:text-stone-100">
                IF {rule.condition}
              </p>
              <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
                {rule.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Formula & System Params */}
      <section className="lab-card mt-6 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-stone-900 dark:text-stone-50">
          Scaling Formula & Constants
        </h2>
        <div className="mt-3 rounded-lg border-2 border-stone-900 bg-stone-900 p-4 font-mono text-sm text-amber-300 dark:border-stone-700 dark:bg-stone-950">
          instances = Math.max({SYSTEM_PARAMS.minInstances}, Math.ceil(rps /
          (capacity * {SYSTEM_PARAMS.targetUtilisation})))
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          {[
            ["Target Util", `${Math.round(SYSTEM_PARAMS.targetUtilisation * 100)}%`],
            ["Min Instances", `${SYSTEM_PARAMS.minInstances} / hr`],
            ["Boot Delay", `${SYSTEM_PARAMS.scaleUpDelayHours} hour`],
            [
              "Billing Month",
              `${SYSTEM_PARAMS.daysPerMonth}d (${SYSTEM_PARAMS.hoursPerMonth}h)`,
            ],
          ].map(([k, v]) => (
            <div
              key={k}
              className="rounded-lg border-2 border-stone-900/15 bg-[#faf8f4] p-3 dark:border-stone-700 dark:bg-stone-950/70"
            >
              <dt className="font-mono text-[10px] font-bold uppercase text-stone-500 dark:text-stone-400">
                {k}
              </dt>
              <dd className="mt-0.5 font-mono text-base font-bold text-stone-900 dark:text-stone-50">
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Rate Card */}
      <section className="lab-card mt-6 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-stone-900 dark:text-stone-50">
          ABES Cloud Rate Card
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-stone-900 font-mono text-[10px] font-bold uppercase text-stone-600 dark:border-stone-600 dark:text-stone-400">
                <th className="py-2 pr-3">Service</th>
                <th className="px-3 py-2">Rate</th>
                <th className="py-2 pl-3">Capacity / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
              {vmList.map((vm) => (
                <tr key={vm.id}>
                  <td className="py-2.5 pr-3 font-bold text-stone-900 dark:text-stone-100">
                    {vm.label} ({vm.vcpu} vCPU, {vm.ramGb} GB)
                  </td>
                  <td className="px-3 py-2.5 font-mono text-stone-700 dark:text-stone-300">
                    ₹{vm.hourlyRate}/hr
                  </td>
                  <td className="py-2.5 pl-3 font-mono text-xs text-stone-600 dark:text-stone-400">
                    {vm.capacityRps} req/s
                  </td>
                </tr>
              ))}
              <tr>
                <td className="py-2.5 pr-3 font-bold text-stone-900 dark:text-stone-100">
                  Reserved IaaS (any VM size)
                </td>
                <td className="px-3 py-2.5 font-mono text-stone-700 dark:text-stone-300">
                  {Math.round(RATE_CARD.reservedIaas.discountRate * 100)}% off
                </td>
                <td className="py-2.5 pl-3 text-xs text-stone-600 dark:text-stone-400">
                  Billed for all {RATE_CARD.reservedIaas.billedHoursPerMonth} hours
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-stone-900 dark:text-stone-100">
                  {RATE_CARD.paas.label}
                </td>
                <td className="px-3 py-2.5 font-mono text-stone-700 dark:text-stone-300">
                  ₹{RATE_CARD.paas.hourlyRate}/hr
                </td>
                <td className="py-2.5 pl-3 font-mono text-xs text-stone-600 dark:text-stone-400">
                  {RATE_CARD.paas.capacityRps} req/s, step{" "}
                  {RATE_CARD.paas.stepSize}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-stone-900 dark:text-stone-100">
                  {RATE_CARD.saas.label}
                </td>
                <td className="px-3 py-2.5 font-mono text-stone-700 dark:text-stone-300">
                  ₹{RATE_CARD.saas.monthlyPerUser}/user/mo
                </td>
                <td className="py-2.5 pl-3 text-xs text-stone-600 dark:text-stone-400">
                  Unlimited capacity
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-stone-900 dark:text-stone-100">
                  {RATE_CARD.onPremise.label}
                </td>
                <td className="px-3 py-2.5 font-mono text-stone-700 dark:text-stone-300">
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
                <td className="py-2.5 pl-3 font-mono text-xs text-stone-600 dark:text-stone-400">
                  {RATE_CARD.onPremise.capacityRps} req/s
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-stone-900 dark:text-stone-100">
                  Storage
                </td>
                <td className="px-3 py-2.5 font-mono text-stone-700 dark:text-stone-300">
                  ₹{RATE_CARD.storage.monthlyPerGb}/GB-mo
                </td>
                <td className="py-2.5 pl-3 text-xs text-stone-600 dark:text-stone-400">
                  Metered on IaaS/PaaS
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-stone-900 dark:text-stone-100">
                  Data transfer out
                </td>
                <td className="px-3 py-2.5 font-mono text-stone-700 dark:text-stone-300">
                  ₹{RATE_CARD.dataTransferOut.perGb}/GB
                </td>
                <td className="py-2.5 pl-3 text-xs text-stone-600 dark:text-stone-400">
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
