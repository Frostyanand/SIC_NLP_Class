import Link from "next/link";
import type { ReactNode } from "react";
import { CodeBlock } from "./CodeBlock";

interface TaskPageShellProps {
  stepNumber: string;
  title: string;
  subtitle: string;
  topicExplanation: ReactNode;
  demoSpec: ReactNode;
  howToRun: string[];
  demo: ReactNode;
  interpretation: ReactNode;
  pythonFilename: string;
  pythonCode: string;
  prevLink?: { href: string; label: string };
  nextLink?: { href: string; label: string };
}

export function TaskPageShell({
  stepNumber,
  title,
  subtitle,
  topicExplanation,
  demoSpec,
  howToRun,
  demo,
  interpretation,
  pythonFilename,
  pythonCode,
  prevLink,
  nextLink,
}: TaskPageShellProps) {
  return (
    <article className="space-y-10">
      {/* Page Title */}
      <header className="space-y-2 pb-6 border-b border-zinc-200">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          Topic {stepNumber}
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      </header>

      {/* Section 1: Topic Explanation + Demo Spec */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-8 border-b border-zinc-200">
        <div className="space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            01 / Topic Explanation
          </h2>
          <div className="text-sm text-zinc-800 leading-relaxed space-y-2">
            {topicExplanation}
          </div>
        </div>
        <div className="space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            02 / What We Are Building
          </h2>
          <div className="text-sm text-zinc-800 leading-relaxed space-y-2">
            {demoSpec}
          </div>
        </div>
      </section>

      {/* Section 2: Ways to Run + Live Interactive Demo */}
      <section className="space-y-5 pb-8 border-b border-zinc-200">
        <div className="space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            03 / Interactive Demo & Sample Sets
          </h2>
          <ol className="flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-1 text-xs text-zinc-600">
            {howToRun.map((step, idx) => (
              <li key={idx} className="font-mono">
                <span className="text-zinc-950 font-semibold">{idx + 1}.</span> {step}
              </li>
            ))}
          </ol>
        </div>

        <div>{demo}</div>
      </section>

      {/* Section 3: What Happened & What It Shows */}
      <section className="space-y-3 pb-8 border-b border-zinc-200">
        <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          04 / What Happened & What It Shows
        </h2>
        <div className="text-sm text-zinc-800 leading-relaxed space-y-2 bg-zinc-50 border border-zinc-200 p-4 sm:p-5">
          {interpretation}
        </div>
      </section>

      {/* Section 4: Python Training & Inference Code */}
      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            05 / Exact Python Code (Training & Inference)
          </h2>
          <p className="text-xs text-zinc-600">
            Self-contained Python implementation matching the live demo above — separated into model fitting/training and inference.
          </p>
        </div>
        <CodeBlock filename={pythonFilename} code={pythonCode} />
      </section>

      {/* Bottom Sequential Pager */}
      {(prevLink || nextLink) && (
        <nav
          aria-label="Topic pagination"
          className="pt-6 border-t border-zinc-200 flex items-center justify-between gap-4 text-sm"
        >
          {prevLink ? (
            <Link
              href={prevLink.href}
              className="text-zinc-600 hover:text-zinc-950 font-mono text-xs sm:text-sm"
            >
              &larr; {prevLink.label}
            </Link>
          ) : (
            <span />
          )}
          {nextLink ? (
            <Link
              href={nextLink.href}
              className="text-zinc-950 hover:underline font-mono text-xs sm:text-sm ml-auto"
            >
              {nextLink.label} &rarr;
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </article>
  );
}
