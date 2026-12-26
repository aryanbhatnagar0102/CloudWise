import Link from "next/link";
import { notFound } from "next/navigation";
import { DatabaseConfigError } from "@/lib/db";
import { getScenarioById } from "@/lib/scenariosRepo";
import ScenarioDetailClient from "@/components/ScenarioDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  return {
    title: `Scenario ${params.id} — CloudWise`,
  };
}

export default async function ScenarioPage({ params }) {
  let scenario;
  try {
    scenario = await getScenarioById(params.id);
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      return (
        <main className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            Database Not Configured
          </h1>
          <p className="mt-2 text-sm text-slate-600">{err.message}</p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            ← Back to Advisor
          </Link>
        </main>
      );
    }
    throw err;
  }

  if (!scenario) {
    notFound();
  }

  return <ScenarioDetailClient scenario={scenario} />;
}
