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
    <div className="no-print">
      <form
        onSubmit={handleSave}
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <input
          id="scenario-name"
          type="text"
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={`Name this scenario (default: ${defaultName})`}
          className="cw-input flex-1"
        />
        <button type="submit" disabled={saving} className="cw-btn-primary whitespace-nowrap">
          {saving ? "Saving..." : "Save scenario"}
        </button>
      </form>

      {error && (
        <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{error}</p>
      )}

      {saved && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-200 bg-teal-50/70 px-3.5 py-2 text-xs text-teal-900 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-200">
          <span>
            Saved <strong>{saved.name}</strong>{" "}
            <span className="font-mono text-teal-700 dark:text-teal-400">
              {saved.id}
            </span>
          </span>
          <div className="flex items-center gap-3 font-medium">
            <button
              type="button"
              onClick={handleCopy}
              className="hover:underline"
            >
              {copied ? "Copied" : "Copy link"}
            </button>
            <Link href={saved.sharePath} className="hover:underline">
              Open
            </Link>
            <Link href={`/compare?a=${saved.id}`} className="hover:underline">
              Compare
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
