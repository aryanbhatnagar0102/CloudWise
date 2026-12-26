"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_INFO } from "@/config/cloudConfig";
import ThemeToggle from "@/components/ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Advisor" },
  { href: "/compare", label: "Compare" },
  { href: "/how-we-decide", label: "Rules" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b-2 border-stone-900 bg-[#f7f4ee]/95 backdrop-blur-sm dark:border-stone-700 dark:bg-[#121110]/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-9 w-9 -rotate-3 items-center justify-center rounded-lg border-2 border-stone-900 bg-orange-500 font-mono text-xs font-bold text-white shadow-ink-sm transition-transform group-hover:rotate-0 dark:border-stone-200 dark:shadow-ink-dark-sm">
            CW
          </span>
          <div className="leading-none">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-50">
                {APP_INFO.name}
              </span>
              <span className="hidden rounded border border-stone-900/20 bg-stone-200/70 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 sm:inline-block">
                P{APP_INFO.problem}
              </span>
            </div>
            <div className="mt-0.5 hidden font-mono text-[10px] text-stone-500 dark:text-stone-400 sm:block">
              {APP_INFO.author} · {APP_INFO.rollNo}
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-wide transition-all ${
                  active
                    ? "border-2 border-stone-900 bg-stone-900 text-[#f7f4ee] shadow-ink-sm dark:border-orange-400 dark:bg-orange-500 dark:text-stone-950"
                    : "border-2 border-transparent text-stone-700 hover:border-stone-900/25 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:border-stone-700 dark:hover:bg-stone-800/80"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/health"
            className="hidden rounded-lg px-2 py-1.5 font-mono text-[11px] text-stone-500 underline decoration-dotted underline-offset-4 hover:text-orange-700 dark:text-stone-400 dark:hover:text-orange-400 sm:inline-block"
          >
            /health
          </Link>
          <div className="ml-0.5 border-l-2 border-stone-900/15 pl-2 dark:border-stone-700">
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
