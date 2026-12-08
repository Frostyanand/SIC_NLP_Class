"use client";

import { useState } from "react";
import type { AskResponse } from "@/lib/askEngine";

const PLUGINS = ["All", "WooCommerce", "Elementor", "Yoast SEO", "Wordfence"];

const STARTER_QUESTIONS = [
  "Why are users unhappy with Wordfence?",
  "What breaks after WooCommerce updates?",
  "Does Elementor slow down site performance?",
  "How is Yoast SEO customer support?",
];

export function AskWorkspace() {
  const [query, setQuery] = useState("");
  const [plugin, setPlugin] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<AskResponse | null>(null);

  const runAsk = async (targetQuery: string, targetPlugin: string) => {
    const trimmed = targetQuery.trim();
    if (trimmed.length < 3) {
      setError("Enter a question or paste a user review to analyze.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, plugin: targetPlugin }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setAnswer(data as AskResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get answer.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAsk(query, plugin);
  };

  return (
    <div className="space-y-8">
      {/* Plugin Scope Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {PLUGINS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPlugin(p)}
            className={`px-3 py-1 text-xs font-mono border transition-colors cursor-pointer ${
              plugin === p
                ? "bg-zinc-950 text-white border-zinc-950"
                : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
            }`}
          >
            {p === "All" ? "All Plugins" : p}
          </button>
        ))}
      </div>

      {/* Main Ask Input */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            aria-label="Ask a question or paste a review"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a question (e.g., What breaks in WooCommerce?) or paste a review..."
            className="flex-1 border border-zinc-300 bg-white px-4 py-3 text-sm font-sans text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            {loading ? "Searching..." : "Ask"}
          </button>
        </div>

        {/* Starter Prompts */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-mono text-zinc-400">Try:</span>
          {STARTER_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setQuery(q);
                setPlugin("All");
                void runAsk(q, "All");
              }}
              className="text-xs font-mono text-zinc-600 border border-zinc-200 px-2.5 py-1 hover:border-zinc-950 hover:text-zinc-950 transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {error && <p className="text-xs font-mono text-zinc-950">{error}</p>}
      </form>

      {/* Clean Product Answer */}
      {answer && (
        <div className="border-t border-zinc-950 pt-6 space-y-6">
          {/* Natural-language Summary */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-zinc-500">
              <span>
                Answer · Scope:{" "}
                <strong className="text-zinc-950">
                  {answer.scopedPlugin === "All" ? "All 4 Plugins" : answer.scopedPlugin}
                </strong>{" "}
                ({answer.matchedCount} matching reviews analyzed)
              </span>
              <span>
                Input tone: <strong className="text-zinc-950">{answer.queryClassification.sentiment}</strong> ·{" "}
                {answer.queryClassification.rootCause}
              </span>
            </div>
            <p className="text-base sm:text-lg text-zinc-950 leading-relaxed font-normal">
              {answer.summary}
            </p>
          </div>

          {/* Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
            <div className="p-3">
              <p className="text-[11px] font-mono text-zinc-500">Negative Sentiment</p>
              <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                {answer.sentimentBreakdown.negativePct}%
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] font-mono text-zinc-500">Positive Sentiment</p>
              <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                {answer.sentimentBreakdown.positivePct}%
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] font-mono text-zinc-500">Avg Star Rating</p>
              <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                {answer.sentimentBreakdown.avgStars}★
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] font-mono text-zinc-500">Primary Issue</p>
              <p className="text-sm font-mono font-semibold text-zinc-950 mt-0.5">
                {answer.topDrivers[0]?.label ?? "—"}
              </p>
            </div>
          </div>

          {/* Key Drivers & Themes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Issue Drivers
              </p>
              <div className="border border-zinc-200 divide-y divide-zinc-100">
                {answer.topDrivers.map((d) => (
                  <div
                    key={d.label}
                    className="px-3 py-2 flex items-center justify-between text-xs font-mono"
                  >
                    <span className="text-zinc-900">{d.label}</span>
                    <span className="text-zinc-600 tabular-nums">
                      {d.count} ({d.pct}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Recurring User Phrases
              </p>
              <div className="border border-zinc-200 p-3 text-xs font-mono text-zinc-800 leading-relaxed">
                {answer.keyThemes.length > 0 ? answer.keyThemes.join(" · ") : "—"}
              </div>
            </div>
          </div>

          {/* Supporting Source Reviews */}
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              Supporting Real User Reviews
            </p>
            <div className="border border-zinc-200 divide-y divide-zinc-100">
              {answer.evidenceReviews.map((ev) => (
                <div key={ev.id} className="p-3.5 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="font-semibold text-zinc-950">
                      {ev.plugin} · {ev.stars}★ · {ev.rootCause}
                    </span>
                    <a
                      href={ev.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-zinc-950 hover:text-zinc-600"
                    >
                      Open Source &#8599;
                    </a>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed">
                    <strong>{ev.title}:</strong> {ev.body.slice(0, 220)}
                    {ev.body.length > 220 ? "..." : ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
