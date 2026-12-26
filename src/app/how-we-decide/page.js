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
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            How we decide
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Rules are evaluated in strict priority order. First match wins.
          </p>
        </div>
        <Link href="/" className="cw-btn-ghost">
          Back to advisor
        </Link>
      </div>

      {/* Rules list — clean open rows */}
      <section className="cw-surface divide-y divide-zinc-100 dark:divide-zinc-800/80">
        {RECOMMENDATION_RULES.map((rule) => (
          <div key={rule.id} className="p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                  {String(rule.priority).padStart(2, "0")}
                </span>
                <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {rule.condition}
                </h2>
              </div>
              <span className="font-mono text-xs text-teal-700 dark:text-teal-400">
                {rule.serviceModel} · {rule.deploymentModel}
              </span>
            </div>
            <p className="mt-1.5 pl-6 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              {rule.explanation}{" "}
              <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                ({rule.id})
              </span>
            </p>
          </div>
        ))}
      </section>

      {/* Formula & System Parameters */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Scaling formula & parameters
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          Loaded directly from{" "}
          <code className="font-mono text-zinc-700 dark:text-zinc-300">
            src/config/cloudConfig.js
          </code>
          .
        </p>

        <pre className="mt-3 overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-200">
          {`instances = Math.max(${SYSTEM_PARAMS.minInstances}, Math.ceil(rps / (capacity * ${SYSTEM_PARAMS.targetUtilisation})))`}
        </pre>

        <dl className="cw-surface mt-4 grid grid-cols-2 divide-zinc-100 dark:divide-zinc-800 sm:grid-cols-4 sm:divide-x">
          {[
            [
              "Target utilisation",
              `${Math.round(SYSTEM_PARAMS.targetUtilisation * 100)}%`,
            ],
            ["Minimum instances", `${SYSTEM_PARAMS.minInstances} / hour`],
            ["Scale-up delay", `${SYSTEM_PARAMS.scaleUpDelayHours} hour`],
            [
              "Billing month",
              `${SYSTEM_PARAMS.daysPerMonth}d / ${SYSTEM_PARAMS.hoursPerMonth}h`,
            ],
          ].map(([k, v]) => (
            <div key={k} className="p-4">
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">{k}</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-zinc-900 dark:text-white">
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Rate card */}
      <section className="cw-surface mt-8 overflow-x-auto p-5 sm:p-6">
        <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          ABES Cloud rate card
        </h2>
        <table className="w-full min-w-[460px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <th className="py-2 pr-3 font-medium">Service</th>
              <th className="px-3 py-2 font-medium">Rate</th>
              <th className="py-2 pl-3 font-medium">Capacity / notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {vmList.map((vm) => (
              <tr key={vm.id}>
                <td className="py-2.5 pr-3 text-zinc-900 dark:text-zinc-100">
                  {vm.label} ({vm.vcpu} vCPU, {vm.ramGb} GB)
                </td>
                <td className="px-3 py-2.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                  ₹{vm.hourlyRate}/hr
                </td>
                <td className="py-2.5 pl-3 text-xs text-zinc-500 dark:text-zinc-400">
                  {vm.capacityRps} req/s
                </td>
              </tr>
            ))}
            <tr>
              <td className="py-2.5 pr-3 text-zinc-900 dark:text-zinc-100">
                Reserved IaaS (any VM size)
              </td>
              <td className="px-3 py-2.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                {Math.round(RATE_CARD.reservedIaas.discountRate * 100)}% off
              </td>
              <td className="py-2.5 pl-3 text-xs text-zinc-500 dark:text-zinc-400">
                Charged for all {RATE_CARD.reservedIaas.billedHoursPerMonth}h
              </td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 text-zinc-900 dark:text-zinc-100">
                {RATE_CARD.paas.label}
              </td>
              <td className="px-3 py-2.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                ₹{RATE_CARD.paas.hourlyRate}/hr
              </td>
              <td className="py-2.5 pl-3 text-xs text-zinc-500 dark:text-zinc-400">
                {RATE_CARD.paas.capacityRps} req/s, scales{" "}
                {RATE_CARD.paas.stepSize} at a time
              </td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 text-zinc-900 dark:text-zinc-100">
                {RATE_CARD.saas.label}
              </td>
              <td className="px-3 py-2.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                ₹{RATE_CARD.saas.monthlyPerUser}/user/mo
              </td>
              <td className="py-2.5 pl-3 text-xs text-zinc-500 dark:text-zinc-400">
                Unlimited capacity
              </td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 text-zinc-900 dark:text-zinc-100">
                {RATE_CARD.onPremise.label}
              </td>
              <td className="px-3 py-2.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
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
              <td className="py-2.5 pl-3 text-xs text-zinc-500 dark:text-zinc-400">
                {RATE_CARD.onPremise.capacityRps} req/s
              </td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 text-zinc-900 dark:text-zinc-100">
                Storage
              </td>
              <td className="px-3 py-2.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                ₹{RATE_CARD.storage.monthlyPerGb}/GB-mo
              </td>
              <td className="py-2.5 pl-3 text-xs text-zinc-500 dark:text-zinc-400">
                Metered on IaaS and PaaS
              </td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 text-zinc-900 dark:text-zinc-100">
                Data transfer out
              </td>
              <td className="px-3 py-2.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                ₹{RATE_CARD.dataTransferOut.perGb}/GB
              </td>
              <td className="py-2.5 pl-3 text-xs text-zinc-500 dark:text-zinc-400">
                Metered on IaaS and PaaS
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>
  );
}
