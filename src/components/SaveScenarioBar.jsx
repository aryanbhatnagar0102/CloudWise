"use client";

import { useState } from "react";
import Link from "next/link";

export default function SaveScenarioBar({ input, defaultName }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(null);
    setCopied(false);

    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || defaultName || "CloudWise Scenario",
          input,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not save scenario.");
      }

      setSaved(data);
      setName("");
    } catch (err) {
      setError(err.message || "Unexpected error while saving scenario.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    if (!saved) return;
    const shareUrl = `${window.location.origin}${saved.sharePath}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <form
        onSubmit={handleSave}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="flex-1">
          <label
            htmlFor="scenario-name"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Save & Share Scenario (Cloud Postgres)
          </label>
          <input
            id="scenario-name"
            type="text"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={defaultName || "e.g. College ERP Baseline"}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:mt-5"
        >
          {saving ? "Saving..." : "Save & Get Share Link"}
        </button>
      </form>

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
          {error}
        </div>
      )}

      {saved && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          <div>
            Saved <strong>{saved.name}</strong>! ID:{" "}
            <span className="font-mono font-semibold">{saved.id}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-md border border-emerald-300 bg-white px-2.5 py-1 font-medium text-emerald-800 hover:bg-emerald-100"
            >
              {copied ? "Copied!" : "Copy Link"}
            </button>
            <Link
              href={saved.sharePath}
              className="rounded-md bg-emerald-700 px-2.5 py-1 font-semibold text-white hover:bg-emerald-800"
            >
              Open Share Page →
            </Link>
            <Link
              href={`/compare?a=${saved.id}`}
              className="rounded-md border border-emerald-300 bg-white px-2.5 py-1 font-medium text-emerald-800 hover:bg-emerald-100"
            >
              Compare
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
