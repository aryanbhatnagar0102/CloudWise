"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function formatInr(amount) {
  return `₹${Math.round(Number(amount) || 0).toLocaleString("en-IN")}`;
}

function DeltaCell({ a, b, lowerIsBetter = true, suffix = "" }) {
  const numA = Number(a) || 0;
  const numB = Number(b) || 0;
  const diff = numB - numA;

  if (Math.abs(diff) < 0.01) {
    return (
      <span className="font-mono text-xs text-zinc-400 dark:text-zinc-600">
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
      className={`font-mono text-xs font-medium tabular-nums ${
        isImprovement
          ? "text-teal-700 dark:text-teal-400"
          : "text-zinc-500 dark:text-zinc-400"
      }`}
    >
      {sign}
      {formatted}
    </span>
  );
}

function ComparisonRow({ label, aText, bText, delta }) {
  return (
    <tr className="border-b border-zinc-100 dark:border-zinc-800/70">
      <td className="py-2.5 pr-3 text-sm text-zinc-600 dark:text-zinc-400">
        {label}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
        {aText}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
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
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Compare scenarios
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Select two saved workloads to compare costs and elasticity side by
            side.
          </p>
        </div>
        <Link href="/" className="cw-btn-ghost">
          Back to advisor
        </Link>
      </div>

      {listError && (
        <p className="mb-5 text-sm text-rose-600 dark:text-rose-400">
          {listError}
        </p>
      )}

      <section className="cw-surface mb-6 grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="select-a"
            className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
          >
            Scenario A
          </label>
          <select
            id="select-a"
            value={idA}
            onChange={(e) => handleSelectA(e.target.value)}
            disabled={loadingList}
            className="cw-input"
          >
            <option value="">
              {loadingList ? "Loading..." : "Select scenario A"}
            </option>
            {list.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} — {formatInr(item.cheapestTotal)}/mo
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="select-b"
            className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
          >
            Scenario B
          </label>
          <select
            id="select-b"
            value={idB}
            onChange={(e) => handleSelectB(e.target.value)}
            disabled={loadingList}
            className="cw-input"
          >
            <option value="">
              {loadingList ? "Loading..." : "Select scenario B"}
            </option>
            {list.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} — {formatInr(item.cheapestTotal)}/mo
              </option>
            ))}
          </select>
        </div>
      </section>

      {fetchError && (
        <p className="mb-5 text-sm text-rose-600 dark:text-rose-400">
          {fetchError}
        </p>
      )}

      {!loadingList && list.length === 0 && !listError && (
        <div className="cw-surface p-10 text-center">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            No saved scenarios yet
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Save two workloads from the advisor page to compare them here.
          </p>
          <Link href="/" className="cw-btn-primary mt-4 inline-flex">
            Open advisor
          </Link>
        </div>
      )}

      {scenarioA && scenarioB && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { label: "Scenario A", s: scenarioA },
              { label: "Scenario B", s: scenarioB },
            ].map(({ label, s }) => (
              <div key={label} className="cw-surface p-5">
                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{label}</span>
                  <Link
                    href={`/scenario/${s.id}`}
                    className="font-mono hover:text-teal-700 dark:hover:text-teal-400"
                  >
                    {s.id}
                  </Link>
                </div>
                <h2 className="mt-1.5 text-base font-semibold text-zinc-950 dark:text-white">
                  {s.name}
                </h2>
                <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {s.result.recommendation.serviceModel} ·{" "}
                  {s.result.recommendation.deploymentModel} · Lowest{" "}
                  <span className="font-mono text-teal-700 dark:text-teal-400">
                    {formatInr(s.result.costs.cheapestOverall.total)}/mo
                  </span>
                </div>
              </div>
            ))}
          </div>

          <section className="cw-surface overflow-x-auto p-5 sm:p-6">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="py-2 pr-3 font-medium">Metric</th>
                  <th className="px-3 py-2 text-right font-medium">
                    {scenarioA.name}
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    {scenarioB.name}
                  </th>
                  <th className="py-2 pl-3 text-right font-medium">
                    Difference
                  </th>
                </tr>
              </thead>
              <tbody>
                <ComparisonRow
                  label="Users"
                  aText={scenarioA.input.users}
                  bText={scenarioB.input.users}
                  delta={
                    <DeltaCell
                      a={scenarioA.input.users}
                      b={scenarioB.input.users}
                      lowerIsBetter={false}
                    />
                  }
                />
                <ComparisonRow
                  label="Peak traffic (req/s)"
                  aText={scenarioA.result.costs.traffic.peakRps}
                  bText={scenarioB.result.costs.traffic.peakRps}
                  delta={
                    <DeltaCell
                      a={scenarioA.result.costs.traffic.peakRps}
                      b={scenarioB.result.costs.traffic.peakRps}
                    />
                  }
                />
                <ComparisonRow
                  label="Peak / avg ratio"
                  aText={`${scenarioA.result.costs.traffic.peakToAvgRatio}×`}
                  bText={`${scenarioB.result.costs.traffic.peakToAvgRatio}×`}
                  delta={
                    <DeltaCell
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
                    <DeltaCell
                      a={scenarioA.input.storageGb}
                      b={scenarioB.input.storageGb}
                      suffix=" GB"
                    />
                  }
                />
                <ComparisonRow
                  label="Transfer (GB/mo)"
                  aText={scenarioA.input.dataOutGb}
                  bText={scenarioB.input.dataOutGb}
                  delta={
                    <DeltaCell
                      a={scenarioA.input.dataOutGb}
                      b={scenarioB.input.dataOutGb}
                      suffix=" GB"
                    />
                  }
                />
                <ComparisonRow
                  label="OS-level control"
                  aText={scenarioA.input.needsOsControl ? "Yes" : "No"}
                  bText={scenarioB.input.needsOsControl ? "Yes" : "No"}
                  delta={<span className="text-xs text-zinc-400">—</span>}
                />
                <ComparisonRow
                  label="Data on campus"
                  aText={scenarioA.input.dataOnCampus ? "Yes" : "No"}
                  bText={scenarioB.input.dataOnCampus ? "Yes" : "No"}
                  delta={<span className="text-xs text-zinc-400">—</span>}
                />
                <ComparisonRow
                  label="On-Demand IaaS / mo"
                  aText={formatInr(getModelTotal(scenarioA, "onDemandIaas"))}
                  bText={formatInr(getModelTotal(scenarioB, "onDemandIaas"))}
                  delta={
                    <DeltaCell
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
                    <DeltaCell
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
                    <DeltaCell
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
                    <DeltaCell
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
                    <DeltaCell
                      a={getModelTotal(scenarioA, "onPremise")}
                      b={getModelTotal(scenarioB, "onPremise")}
                      suffix="₹"
                    />
                  }
                />
                <ComparisonRow
                  label="Over-provisioning waste"
                  aText={`${scenarioA.result.elasticity.overProvisioningWastePercent}%`}
                  bText={`${scenarioB.result.elasticity.overProvisioningWastePercent}%`}
                  delta={
                    <DeltaCell
                      a={scenarioA.result.elasticity.overProvisioningWastePercent}
                      b={scenarioB.result.elasticity.overProvisioningWastePercent}
                      suffix="%"
                    />
                  }
                />
                <ComparisonRow
                  label="Saved by scaling / mo"
                  aText={formatInr(
                    scenarioA.result.elasticity.moneySavedPerMonth
                  )}
                  bText={formatInr(
                    scenarioB.result.elasticity.moneySavedPerMonth
                  )}
                  delta={
                    <DeltaCell
                      a={scenarioA.result.elasticity.moneySavedPerMonth}
                      b={scenarioB.result.elasticity.moneySavedPerMonth}
                      lowerIsBetter={false}
                      suffix="₹"
                    />
                  }
                />
                <ComparisonRow
                  label="SLA breach hours"
                  aText={`${scenarioA.result.elasticity.slaBreachCount} hrs`}
                  bText={`${scenarioB.result.elasticity.slaBreachCount} hrs`}
                  delta={
                    <DeltaCell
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
