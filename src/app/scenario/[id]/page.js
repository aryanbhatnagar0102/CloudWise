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
          <h1 className="text-xl font-semibold text-zinc-950 dark:text-white">
            Database not configured
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {err.message}
          </p>
          <Link href="/" className="cw-btn-primary mt-6 inline-flex">
            Back to advisor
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
