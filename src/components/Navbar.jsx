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
    <header className="sticky top-0 z-30 h-14 border-b border-zinc-200/80 bg-[#fafafa]/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#09090b]/85">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-teal-600 dark:bg-teal-400" />
          {APP_INFO.name}
        </Link>

        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "font-medium text-zinc-950 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/health"
            className="hidden rounded-md px-2.5 py-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300 sm:inline-block"
          >
            /health
          </Link>
          <div className="ml-2 pl-2 border-l border-zinc-200 dark:border-zinc-800">
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
