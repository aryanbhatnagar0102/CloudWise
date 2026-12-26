import { Suspense } from "react";
import CompareClient from "@/components/CompareClient";

export const metadata = {
  title: "Compare Scenarios — CloudWise",
  description: "Side-by-side comparison of any two saved CloudWise scenarios.",
};

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-12 text-center font-mono text-xs text-stone-500 dark:text-stone-400">
          Loading comparison view...
        </main>
      }
    >
      <CompareClient />
    </Suspense>
  );
}
