"use client";

import { useState } from "react";
import Link from "next/link";

export default function SaveScenarioBar({ input, defaultName }) {
  const [open, setOpen] = useState(false);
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
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${saved.sharePath}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="no-print relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setError("");
        }}
        className="cw-btn-primary gap-1.5"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-3.5 w-3.5"
          aria-hidden="true"
        >
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
        Save scenario
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-zinc-200 bg-white p-4 shadow-xl dark:border-zinc-800 dark:bg-[#121316] dark:shadow-black/50">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Save shareable snapshot
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-2.5">
            <input
              type="text"
              maxLength={80}
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={defaultName}
              className="cw-input text-xs"
            />
            <button
              type="submit"
              disabled={saving}
              className="cw-btn-primary w-full"
            >
              {saving ? "Saving to Postgres..." : "Save & get link"}
            </button>
          </form>

          {error && (
            <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          {saved && (
            <div className="mt-3 rounded-lg bg-teal-50 p-2.5 text-xs text-teal-900 dark:bg-teal-500/10 dark:text-teal-200">
              <div className="font-medium">
                Saved <span className="font-mono">{saved.id}</span>
              </div>
              <div className="mt-2 flex items-center gap-3 font-medium">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="hover:underline"
                >
                  {copied ? "Copied!" : "Copy link"}
                </button>
                <Link href={saved.sharePath} className="hover:underline">
                  Open page
                </Link>
                <Link
                  href={`/compare?a=${saved.id}`}
                  className="hover:underline"
                >
                  Compare
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
