"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV_ITEMS = [
  { href: "/", label: "Ask", shortLabel: "Ask" },
  { href: "/reviews", label: "Reviews (600)", shortLabel: "Reviews (600)" },
  { href: "/details", label: "View Details", shortLabel: "View Details" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12 border-b border-zinc-100">
          <Link
            href="/"
            className="text-sm font-semibold tracking-tight text-zinc-950 hover:text-zinc-700"
          >
            PluginPulse
          </Link>
          <span className="text-xs font-mono text-zinc-500">
            Plugin Feedback Intelligence
          </span>
        </div>

        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-6 overflow-x-auto no-scrollbar -mb-px"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`py-3 text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? "border-zinc-950 text-zinc-950 font-medium"
                    : "border-transparent text-zinc-500 hover:text-zinc-900"
                }`}
              >
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.shortLabel}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
