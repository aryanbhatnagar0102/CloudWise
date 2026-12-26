"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function formatInr(amount) {
  return `₹${Math.round(Number(amount) || 0).toLocaleString("en-IN")}`;
}

function DeltaBadge({ a, b, lowerIsBetter = true, suffix = "" }) {
  const numA = Number(a) || 0;
  const numB = Number(b) || 0;
  const diff = numB - numA;

  if (Math.abs(diff) < 0.01) {
    return (
      <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
        —
      </span>
    );
  }

  const isImprovement = lowerIsBetter ? diff < 0 : diff > 0;
  const sign = diff > 0 ? "+" : "−";
  const abs = Math.abs(diff);
  const formatted =
    suffix === "₹"
      ? `₹${Math.round(abs).toLocaleString("en-IN")}`
      : `${Number(abs.toFixed(1))}${suffix}`;

  return (
    <span
      className={`rounded-full px-2 py-0.5 font-mono text-xs font-semibold ${
        isImprovement
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
          : "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
      }`}
    >
      {sign}
      {formatted}
    </span>
  );
}

function ComparisonRow({ label, aText, bText, delta }) {
  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50/70 dark:border-slate-800/80 dark:hover:bg-slate-800/40">
      <td className="py-2.5 pr-3 text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-sm text-slate-900 dark:text-white">
        {aText}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-sm text-slate-900 dark:text-white">
        {bText}
      </td>
      <td className="py-2.5 pl-3 text-right">{delta}</td>
    </tr>
  );
}

export default function CompareClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [list, setList] = useState([]);
  const [listError, setListError] = useState("");
  const [loadingList, setLoadingList] = useState(true);

  const [idA, setIdA] = useState(searchParams.get("a") || "");
  const [idB, setIdB] = useState(searchParams.get("b") || "");
  const [scenarioA, setScenarioA] = useState(null);
  const [scenarioB, setScenarioB] = useState(null);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadList() {
      setLoadingList(true);
      try {
        const res = await fetch("/api/scenarios");
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Could not load saved scenarios.");
        }
        if (!cancelled) {
          setList(data.scenarios || []);
        }
      } catch (err) {
        if (!cancelled) setListError(err.message);
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    }
    loadList();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadPair() {
      setFetchError("");

      const fetchOne = async (id) => {
        if (!id) return null;
        const res = await fetch(`/api/scenarios/${encodeURIComponent(id)}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(`Scenario "${id}": ${data.error || "not found"}`);
        }
        return data;
      };

      try {
        const [a, b] = await Promise.all([fetchOne(idA), fetchOne(idB)]);
        if (!cancelled) {
          setScenarioA(a);
          setScenarioB(b);
        }
      } catch (err) {
        if (!cancelled) setFetchError(err.message);
      }
    }
    loadPair();
    return () => {
      cancelled = true;
    };
  }, [idA, idB]);

  function syncUrl(nextA, nextB) {
    const qs = new URLSearchParams();
    if (nextA) qs.set("a", nextA);
    if (nextB) qs.set("b", nextB);
    router.replace(`/compare${qs.toString() ? `?${qs.toString()}` : ""}`);
  }

  function handleSelectA(val) {
    setIdA(val);
    syncUrl(val, idB);
  }

  function handleSelectB(val) {
    setIdB(val);
    syncUrl(idA, val);
  }

  const getModelTotal = (scenario, modelKey) =>
    scenario?.result?.costs?.[modelKey]?.total ?? 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Compare Saved Scenarios
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select any two saved scenarios to compare costs, recommendations,
            and elasticity side by side.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ← Back to Advisor
        </Link>
      </div>

      {listError && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {listError}
        </div>
      )}

      {/* Selectors */}
      <section className="mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:grid-cols-2">
        <div>
          <label
            htmlFor="select-a"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400"
          >
            Scenario A (Baseline)
          </label>
          <select
            id="select-a"
            value={idA}
            onChange={(e) => handleSelectA(e.target.value)}
            disabled={loadingList}
            className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
          >
            <option value="">
              {loadingList ? "Loading scenarios..." : "-- Pick Scenario A --"}
            </option>
            {list.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.id}) — {formatInr(item.cheapestTotal)}/mo
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="select-b"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-400"
          >
            Scenario B (Comparison)
          </label>
          <select
            id="select-b"
            value={idB}
            onChange={(e) => handleSelectB(e.target.value)}
            disabled={loadingList}
            className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
          >
            <option value="">
              {loadingList ? "Loading scenarios..." : "-- Pick Scenario B --"}
            </option>
            {list.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.id}) — {formatInr(item.cheapestTotal)}/mo
              </option>
            ))}
          </select>
        </div>
      </section>

      {fetchError && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          {fetchError}
        </div>
      )}

      {!loadingList && list.length === 0 && !listError && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900/90">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            No saved scenarios yet
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Go to the Advisor, save at least two workloads, and come back here
            to compare them side by side.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:from-blue-700 hover:to-indigo-700"
          >
            Open Advisor →
          </Link>
        </div>
      )}

      {scenarioA && scenarioB && (
        <div className="space-y-6">
          {/* Header Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {
                label: "Scenario A",
                s: scenarioA,
                badge:
                  "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300",
              },
              {
                label: "Scenario B",
                s: scenarioB,
                badge:
                  "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300",
              },
            ].map(({ label, s, badge }) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge}`}
                  >
                    {label}
                  </span>
                  <Link
                    href={`/scenario/${s.id}`}
                    className="font-mono text-xs text-blue-600 hover:underline dark:text-blue-400"
                  >
                    /scenario/{s.id} →
                  </Link>
                </div>
                <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {s.name}
                </h2>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <span className="rounded bg-blue-600 px-2.5 py-0.5 font-semibold text-white">
                    {s.result.recommendation.serviceModel}
                  </span>
                  <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {s.result.recommendation.deploymentModel}
                  </span>
                  <span className="rounded bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    Lowest: {formatInr(s.result.costs.cheapestOverall.total)}/mo
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Side-by-Side Comparison Table */}
          <section className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-soft-dark sm:p-6">
            <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
              Detailed Side-by-Side Metrics (Delta = B − A)
            </h3>
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-3">Metric</th>
                  <th className="px-3 py-2 text-right">{scenarioA.name}</th>
                  <th className="px-3 py-2 text-right">{scenarioB.name}</th>
                  <th className="py-2 pl-3 text-right">Delta (B − A)</th>
                </tr>
              </thead>
              <tbody>
                <ComparisonRow
                  label="Users"
                  aText={scenarioA.input.users}
                  bText={scenarioB.input.users}
                  delta={
                    <DeltaBadge
                      a={scenarioA.input.users}
                      b={scenarioB.input.users}
                      lowerIsBetter={false}
                    />
                  }
                />
                <ComparisonRow
                  label="Peak Traffic (req/s)"
                  aText={scenarioA.result.costs.traffic.peakRps}
                  bText={scenarioB.result.costs.traffic.peakRps}
                  delta={
                    <DeltaBadge
                      a={scenarioA.result.costs.traffic.peakRps}
                      b={scenarioB.result.costs.traffic.peakRps}
                    />
                  }
                />
                <ComparisonRow
                  label="Peak / Avg Ratio"
                  aText={`${scenarioA.result.costs.traffic.peakToAvgRatio}×`}
                  bText={`${scenarioB.result.costs.traffic.peakToAvgRatio}×`}
                  delta={
                    <DeltaBadge
                      a={scenarioA.result.costs.traffic.peakToAvgRatio}
                      b={scenarioB.result.costs.traffic.peakToAvgRatio}
                      suffix="×"
                    />
                  }
                />
                <ComparisonRow
                  label="Storage (GB/mo)"
                  aText={scenarioA.input.storageGb}
                  bText={scenarioB.input.storageGb}
                  delta={
                    <DeltaBadge
                      a={scenarioA.input.storageGb}
                      b={scenarioB.input.storageGb}
                      suffix=" GB"
                    />
                  }
                />
                <ComparisonRow
                  label="Data Out (GB/mo)"
                  aText={scenarioA.input.dataOutGb}
                  bText={scenarioB.input.dataOutGb}
                  delta={
                    <DeltaBadge
                      a={scenarioA.input.dataOutGb}
                      b={scenarioB.input.dataOutGb}
                      suffix=" GB"
                    />
                  }
                />
                <ComparisonRow
                  label="OS-Level Control"
                  aText={scenarioA.input.needsOsControl ? "Yes" : "No"}
                  bText={scenarioB.input.needsOsControl ? "Yes" : "No"}
                  delta={
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      —
                    </span>
                  }
                />
                <ComparisonRow
                  label="Data on Campus"
                  aText={scenarioA.input.dataOnCampus ? "Yes" : "No"}
                  bText={scenarioB.input.dataOnCampus ? "Yes" : "No"}
                  delta={
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      —
                    </span>
                  }
                />
                <ComparisonRow
                  label="On-Demand IaaS / mo"
                  aText={formatInr(getModelTotal(scenarioA, "onDemandIaas"))}
                  bText={formatInr(getModelTotal(scenarioB, "onDemandIaas"))}
                  delta={
                    <DeltaBadge
                      a={getModelTotal(scenarioA, "onDemandIaas")}
                      b={getModelTotal(scenarioB, "onDemandIaas")}
                      suffix="₹"
                    />
                  }
                />
                <ComparisonRow
                  label="Reserved IaaS / mo"
                  aText={formatInr(getModelTotal(scenarioA, "reservedIaas"))}
                  bText={formatInr(getModelTotal(scenarioB, "reservedIaas"))}
                  delta={
                    <DeltaBadge
                      a={getModelTotal(scenarioA, "reservedIaas")}
                      b={getModelTotal(scenarioB, "reservedIaas")}
                      suffix="₹"
                    />
                  }
                />
                <ComparisonRow
                  label="PaaS / mo"
                  aText={formatInr(getModelTotal(scenarioA, "paas"))}
                  bText={formatInr(getModelTotal(scenarioB, "paas"))}
                  delta={
                    <DeltaBadge
                      a={getModelTotal(scenarioA, "paas")}
                      b={getModelTotal(scenarioB, "paas")}
                      suffix="₹"
                    />
                  }
                />
                <ComparisonRow
                  label="SaaS / mo"
                  aText={formatInr(getModelTotal(scenarioA, "saas"))}
                  bText={formatInr(getModelTotal(scenarioB, "saas"))}
                  delta={
                    <DeltaBadge
                      a={getModelTotal(scenarioA, "saas")}
                      b={getModelTotal(scenarioB, "saas")}
                      suffix="₹"
                    />
                  }
                />
                <ComparisonRow
                  label="On-Premise / mo"
                  aText={formatInr(getModelTotal(scenarioA, "onPremise"))}
                  bText={formatInr(getModelTotal(scenarioB, "onPremise"))}
                  delta={
                    <DeltaBadge
                      a={getModelTotal(scenarioA, "onPremise")}
                      b={getModelTotal(scenarioB, "onPremise")}
                      suffix="₹"
                    />
                  }
                />
                <ComparisonRow
                  label="Over-Provisioning Waste %"
                  aText={`${scenarioA.result.elasticity.overProvisioningWastePercent}%`}
                  bText={`${scenarioB.result.elasticity.overProvisioningWastePercent}%`}
                  delta={
                    <DeltaBadge
                      a={scenarioA.result.elasticity.overProvisioningWastePercent}
                      b={scenarioB.result.elasticity.overProvisioningWastePercent}
                      suffix="%"
                    />
                  }
                />
                <ComparisonRow
                  label="Money Saved by Scaling / mo"
                  aText={formatInr(
                    scenarioA.result.elasticity.moneySavedPerMonth
                  )}
                  bText={formatInr(
                    scenarioB.result.elasticity.moneySavedPerMonth
                  )}
                  delta={
                    <DeltaBadge
                      a={scenarioA.result.elasticity.moneySavedPerMonth}
                      b={scenarioB.result.elasticity.moneySavedPerMonth}
                      lowerIsBetter={false}
                      suffix="₹"
                    />
                  }
                />
                <ComparisonRow
                  label="SLA Breach Hours"
                  aText={`${scenarioA.result.elasticity.slaBreachCount} hrs`}
                  bText={`${scenarioB.result.elasticity.slaBreachCount} hrs`}
                  delta={
                    <DeltaBadge
                      a={scenarioA.result.elasticity.slaBreachCount}
                      b={scenarioB.result.elasticity.slaBreachCount}
                      suffix=" hrs"
                    />
                  }
                />
              </tbody>
            </table>
          </section>
        </div>
      )}
    </main>
  );
}
