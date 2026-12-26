import Link from "next/link";
import { APP_INFO, SYSTEM_PARAMS } from "@/config/cloudConfig";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-3 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
        Milestone 1 — Setup Complete
      </span>
      <h1 className="text-4xl font-bold tracking-tight text-slate-900">
        {APP_INFO.name}
      </h1>
      <p className="mt-2 text-lg text-slate-600">{APP_INFO.subtitle}</p>

      <div className="mt-8 w-full rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Project Details
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Student</dt>
            <dd className="font-medium text-slate-900">{APP_INFO.author}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Roll Number</dt>
            <dd className="font-mono font-medium text-slate-900">
              {APP_INFO.rollNo}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Problem Number</dt>
            <dd className="font-medium text-slate-900">{APP_INFO.problem}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Target Utilisation</dt>
            <dd className="font-medium text-slate-900">
              {Math.round(SYSTEM_PARAMS.targetUtilisation * 100)}% (min{" "}
              {SYSTEM_PARAMS.minInstances} instance, {SYSTEM_PARAMS.scaleUpDelayHours}
              h scale-up delay)
            </dd>
          </div>
        </dl>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <Link
            href="/health"
            className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Check GET /health endpoint →
          </Link>
        </div>
      </div>
    </main>
  );
}
