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
      <span className="font-mono text-xs text-stone-400 dark:text-stone-500">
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
      className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
        isImprovement
          ? "border-teal-800/30 bg-teal-50 text-teal-900 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-300"
          : "border-amber-700/30 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
      }`}
    >
      {sign}
      {formatted}
    </span>
  );
}

function ComparisonRow({ label, aText, bText, delta }) {
  return (
    <tr className="border-b border-stone-200 hover:bg-stone-50 dark:border-stone-800 dark:hover:bg-stone-800/40">
      <td className="py-2.5 pr-3 text-sm font-medium text-stone-700 dark:text-stone-300">
        {label}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-sm tabular-nums text-stone-900 dark:text-stone-50">
        {aText}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-sm tabular-nums text-stone-900 dark:text-stone-50">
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
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="lab-tag">Side-by-Side Diff</span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
            Compare saved scenarios
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Pick two snapshots from Postgres to diff costs, models, and SLA
            breaches.
          </p>
        </div>
        <Link href="/" className="lab-btn-secondary">
          ← Back to Advisor
        </Link>
      </div>

      {listError && (
        <div className="mb-5 rounded-lg border-2 border-red-700 bg-red-50 px-4 py-3 font-mono text-xs text-red-900 dark:border-red-500/60 dark:bg-red-950/50 dark:text-red-200">
          {listError}
        </div>
      )}

      <section className="lab-card mb-6 grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="select-a"
            className="lab-tag mb-1.5"
          >
            Slot A — Baseline
          </label>
          <select
            id="select-a"
            value={idA}
            onChange={(e) => handleSelectA(e.target.value)}
            disabled={loadingList}
            className="w-full rounded-lg border-2 border-stone-900/20 bg-[#faf8f4] px-3 py-2 font-mono text-xs font-semibold text-stone-900 focus:border-stone-900 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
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
            className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-teal-800 dark:text-teal-400"
          >
            Slot B — Challenger
          </label>
          <select
            id="select-b"
            value={idB}
            onChange={(e) => handleSelectB(e.target.value)}
            disabled={loadingList}
            className="w-full rounded-lg border-2 border-stone-900/20 bg-[#faf8f4] px-3 py-2 font-mono text-xs font-semibold text-stone-900 focus:border-stone-900 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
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
        <div className="mb-5 rounded-lg border-2 border-amber-700 bg-amber-50 px-4 py-3 font-mono text-xs text-amber-900 dark:border-amber-500/50 dark:bg-amber-950/40 dark:text-amber-200">
          {fetchError}
        </div>
      )}

      {!loadingList && list.length === 0 && !listError && (
        <div className="lab-card p-10 text-center">
          <h2 className="text-lg font-bold text-stone-900 dark:text-stone-50">
            No saved scenarios yet
          </h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Save at least two workloads from the Advisor page to compare them
            here.
          </p>
          <Link href="/" className="lab-btn-primary mt-4 inline-block">
            Open Advisor →
          </Link>
        </div>
      )}

      {scenarioA && scenarioB && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {
                label: "SLOT A",
                s: scenarioA,
                badge:
                  "border-orange-700/40 bg-orange-100 text-orange-900 dark:border-orange-400/40 dark:bg-orange-500/15 dark:text-orange-300",
              },
              {
                label: "SLOT B",
                s: scenarioB,
                badge:
                  "border-teal-800/40 bg-teal-100 text-teal-900 dark:border-teal-400/40 dark:bg-teal-500/15 dark:text-teal-300",
              },
            ].map(({ label, s, badge }) => (
              <div key={label} className="lab-card p-5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${badge}`}
                  >
                    {label}
                  </span>
                  <Link
                    href={`/scenario/${s.id}`}
                    className="font-mono text-xs text-orange-700 hover:underline dark:text-orange-400"
                  >
                    #{s.id} →
                  </Link>
                </div>
                <h2 className="mt-2 text-lg font-bold text-stone-900 dark:text-stone-50">
                  {s.name}
                </h2>
                <div className="mt-2 flex flex-wrap gap-2 font-mono text-[11px]">
                  <span className="rounded border border-stone-900 bg-orange-500 px-2 py-0.5 font-bold text-white dark:text-stone-950">
                    {s.result.recommendation.serviceModel}
                  </span>
                  <span className="rounded border border-stone-900/20 bg-stone-100 px-2 py-0.5 font-bold text-stone-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
                    {s.result.recommendation.deploymentModel}
                  </span>
                  <span className="rounded border border-teal-800/30 bg-teal-50 px-2 py-0.5 font-bold text-teal-800 dark:bg-teal-500/15 dark:text-teal-300">
                    {formatInr(s.result.costs.cheapestOverall.total)}/mo
                  </span>
                </div>
              </div>
            ))}
          </div>

          <section className="lab-card overflow-x-auto p-5 sm:p-6">
            <h3 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
              Diff Table (Delta = B − A)
            </h3>
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-stone-900 font-mono text-[10px] font-bold uppercase text-stone-600 dark:border-stone-600 dark:text-stone-400">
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
                  label="Spike Ratio (Peak/Avg)"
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
                  delta={<span className="font-mono text-xs text-stone-400">—</span>}
                />
                <ComparisonRow
                  label="Data on Campus"
                  aText={scenarioA.input.dataOnCampus ? "Yes" : "No"}
                  bText={scenarioB.input.dataOnCampus ? "Yes" : "No"}
                  delta={<span className="font-mono text-xs text-stone-400">—</span>}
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
                  label="Idle Waste %"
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
                  label="Scaling Savings / mo"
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
