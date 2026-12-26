"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_INFO } from "@/config/cloudConfig";

const NAV_ITEMS = [
  { href: "/", label: "Advisor" },
  { href: "/compare", label: "Compare" },
  { href: "/how-we-decide", label: "How we decide" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white shadow-sm">
            CW
          </span>
          <div className="leading-tight">
            <div className="text-base font-bold text-slate-900">
              {APP_INFO.name}
            </div>
            <div className="hidden text-[11px] text-slate-500 sm:block">
              Problem {APP_INFO.problem} · {APP_INFO.rollNo}
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/health"
            className="hidden rounded-lg px-2.5 py-1.5 font-mono text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 sm:inline-block"
          >
            /health
          </Link>
        </nav>
      </div>
    </header>
  );
}
