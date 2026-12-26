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
    <section className="no-print lab-card p-4 sm:px-5 sm:py-4">
      <form
        onSubmit={handleSave}
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label
            htmlFor="scenario-name"
            className="lab-tag mb-1.5"
          >
            Save Snapshot → Cloud Postgres
          </label>
          <input
            id="scenario-name"
            type="text"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={defaultName || "e.g. Hostel Mess App v1"}
            className="w-full rounded-lg border-2 border-stone-900/20 bg-[#faf8f4] px-3 py-2 text-sm font-medium text-stone-900 placeholder-stone-400 transition-colors focus:border-stone-900 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder-stone-500 dark:focus:border-orange-400"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="lab-btn-primary py-2.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save & Share ↗"}
        </button>
      </form>

      {error && (
        <div className="mt-3 rounded-lg border-2 border-red-700 bg-red-50 px-3.5 py-2 font-mono text-xs text-red-900 dark:border-red-500/60 dark:bg-red-950/50 dark:text-red-200">
          {error}
        </div>
      )}

      {saved && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-teal-800 bg-teal-50 px-3.5 py-2.5 text-xs text-teal-950 dark:border-teal-500/60 dark:bg-teal-950/40 dark:text-teal-200">
          <div className="font-mono">
            Saved <strong>{saved.name}</strong>{" "}
            <span className="rounded bg-teal-200/80 px-1.5 py-0.5 font-bold text-teal-900 dark:bg-teal-900 dark:text-teal-200">
              #{saved.id}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-md border border-teal-800 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-teal-900 hover:bg-teal-100 dark:border-teal-500 dark:bg-stone-900 dark:text-teal-300"
            >
              {copied ? "Copied ✓" : "Copy Link"}
            </button>
            <Link
              href={saved.sharePath}
              className="rounded-md border border-teal-900 bg-teal-700 px-2.5 py-1 font-mono text-[11px] font-bold text-white hover:bg-teal-800"
            >
              Open →
            </Link>
            <Link
              href={`/compare?a=${saved.id}`}
              className="rounded-md border border-teal-800 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-teal-900 hover:bg-teal-100 dark:border-teal-500 dark:bg-stone-900 dark:text-teal-300"
            >
              Compare
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
