"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export const NAV_ITEMS = [
  { href: "/", label: "Overview", shortLabel: "Overview" },
  { href: "/project", label: "Project", shortLabel: "Project" },
  { href: "/text-mining", label: "1. Text Mining", shortLabel: "1. Mining" },
  { href: "/text-preprocessing", label: "2. Preprocessing", shortLabel: "2. Preprocess" },
  { href: "/text-representation", label: "3. Representation", shortLabel: "3. Represent" },
  { href: "/language-modeling", label: "4. Language Model", shortLabel: "4. LM" },
  { href: "/classification", label: "5. Classification", shortLabel: "5. Classify" },
];

export function Navbar() {
  const pathname = usePathname();
  const activeRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12 border-b border-zinc-100">
          <Link
            href="/"
            className="text-sm font-semibold tracking-tight text-zinc-950 hover:text-zinc-700"
          >
            SIC NLP / Task 1
          </Link>
          <span className="text-xs font-mono text-zinc-500">
            Pipeline + 5 Modules
          </span>
        </div>

        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar -mb-px"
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
                ref={isActive ? activeRef : null}
                className={`py-3 text-xs sm:text-[13px] whitespace-nowrap border-b-2 transition-colors ${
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
