"use client";

import { useMemo, useState } from "react";
import type { AnalyzedReview } from "@/lib/data";

interface ReviewsExplorerProps {
  reviews: AnalyzedReview[];
  plugins: string[];
}

const PAGE_SIZE = 20;

export function ReviewsExplorer({ reviews, plugins }: ReviewsExplorerProps) {
  const [pluginFilter, setPluginFilter] = useState<string>("All");
  const [starFilter, setStarFilter] = useState<string>("All");
  const [sentFilter, setSentFilter] = useState<string>("All");
  const [causeFilter, setCauseFilter] = useState<string>("All");
  const [churnOnly, setChurnOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const reviewById = useMemo(
    () => new Map(reviews.map((r) => [r.id, r])),
    [reviews]
  );

  const causes = useMemo(
    () => Array.from(new Set(reviews.map((r) => r.root_cause))).sort(),
    [reviews]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (pluginFilter !== "All" && r.plugin !== pluginFilter) return false;
      if (starFilter !== "All" && r.stars !== Number(starFilter)) return false;
      if (sentFilter !== "All" && r.hf_sentiment !== sentFilter) return false;
      if (causeFilter !== "All" && r.root_cause !== causeFilter) return false;
      if (churnOnly && !r.hidden_churn) return false;
      if (
        q &&
        !`${r.title} ${r.body} ${r.author} ${r.plugin}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reviews, pluginFilter, starFilter, sentFilter, causeFilter, churnOnly, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="border border-zinc-200 p-4 space-y-4 bg-zinc-50">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs font-mono">
          <div>
            <label htmlFor="f-plugin" className="block text-zinc-500 mb-1">
              Plugin
            </label>
            <select
              id="f-plugin"
              value={pluginFilter}
              onChange={(e) => {
                setPluginFilter(e.target.value);
                setPage(1);
              }}
              className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-zinc-900"
            >
              <option value="All">All ({reviews.length})</option>
              {plugins.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-stars" className="block text-zinc-500 mb-1">
              Ground-Truth Stars
            </label>
            <select
              id="f-stars"
              value={starFilter}
              onChange={(e) => {
                setStarFilter(e.target.value);
                setPage(1);
              }}
              className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-zinc-900"
            >
              <option value="All">All (1★–5★)</option>
              {[1, 2, 3, 4, 5].map((s) => (
                <option key={s} value={String(s)}>
                  {s}★
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-sent" className="block text-zinc-500 mb-1">
              HF Sentiment
            </label>
            <select
              id="f-sent"
              value={sentFilter}
              onChange={(e) => {
                setSentFilter(e.target.value);
                setPage(1);
              }}
              className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-zinc-900"
            >
              <option value="All">All</option>
              <option value="NEGATIVE">NEGATIVE</option>
              <option value="POSITIVE">POSITIVE</option>
            </select>
          </div>

          <div>
            <label htmlFor="f-cause" className="block text-zinc-500 mb-1">
              Zero-Shot Root Cause
            </label>
            <select
              id="f-cause"
              value={causeFilter}
              onChange={(e) => {
                setCauseFilter(e.target.value);
                setPage(1);
              }}
              className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-zinc-900"
            >
              <option value="All">All Categories</option>
              {causes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-search" className="block text-zinc-500 mb-1">
              Keyword Search
            </label>
            <input
              id="f-search"
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search text..."
              className="w-full border border-zinc-300 bg-white px-2.5 py-1.5 text-zinc-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-200 text-xs font-mono">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={churnOnly}
              onChange={(e) => {
                setChurnOnly(e.target.checked);
                setPage(1);
              }}
              className="accent-zinc-950"
            />
            <span>Hidden Churn Only (3–5★ reviews predicted NEGATIVE &ge; 85%)</span>
          </label>
          <span className="text-zinc-600 tabular-nums">
            Showing {filtered.length} of {reviews.length} scraped reviews
          </span>
        </div>
      </div>

      {/* Reviews List */}
      <div className="divide-y divide-zinc-200 border border-zinc-200">
        {pageItems.map((r) => {
          const isExpanded = expandedId === r.id;
          return (
            <div key={r.id} className="p-4 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs font-mono">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-zinc-400">{r.id}</span>
                  <span className="font-semibold text-zinc-950">{r.plugin}</span>
                  <span className="text-zinc-700">{r.stars}★</span>
                  <span className="border border-zinc-300 px-1.5 py-0.5 text-[11px] text-zinc-900">
                    {r.hf_sentiment} ({(r.hf_sentiment_score * 100).toFixed(1)}%)
                  </span>
                  <span className="border border-zinc-300 px-1.5 py-0.5 text-[11px] text-zinc-700">
                    {r.root_cause}
                  </span>
                  {r.hidden_churn && (
                    <span className="bg-zinc-950 text-white px-1.5 py-0.5 text-[11px]">
                      Hidden Churn
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : r.id)}
                    className="underline text-zinc-600 hover:text-zinc-950 cursor-pointer"
                  >
                    {isExpanded ? "Hide Similar" : "Find Similar (Cosine)"}
                  </button>
                  <a
                    href={r.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-zinc-950 hover:text-zinc-600"
                  >
                    Open Source &#8599;
                  </a>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-zinc-950">{r.title}</h3>
                <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">{r.body}</p>
                <p className="text-[11px] font-mono text-zinc-400">
                  Author: {r.author} · {r.date_label} · Lemmas: {r.lemmatized_preview}
                </p>
              </div>

              {isExpanded && (
                <div className="mt-2 border border-zinc-200 bg-zinc-50 p-3 space-y-2">
                  <p className="text-[11px] font-mono uppercase text-zinc-500">
                    Top 3 Nearest Reviews (TF-IDF Cosine Similarity)
                  </p>
                  <div className="divide-y divide-zinc-200">
                    {r.similar.map((sim) => {
                      const target = reviewById.get(sim.id);
                      if (!target) return null;
                      return (
                        <div key={sim.id} className="py-2 text-xs space-y-0.5">
                          <div className="flex items-center justify-between gap-2 font-mono">
                            <span className="text-zinc-950 font-semibold">
                              {target.id} · {target.plugin} ({target.stars}★)
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="tabular-nums text-zinc-700">
                                Cosine {sim.score.toFixed(3)}
                              </span>
                              <a
                                href={target.source_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline text-zinc-950"
                              >
                                Source &#8599;
                              </a>
                            </div>
                          </div>
                          <p className="text-zinc-700">
                            <strong>{target.title}:</strong> {target.body.slice(0, 180)}
                            {target.body.length > 180 ? "..." : ""}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {pageItems.length === 0 && (
          <div className="p-8 text-center text-xs font-mono text-zinc-500">
            No scraped reviews match the active filters.
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs font-mono">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="px-3 py-1.5 border border-zinc-300 bg-white text-zinc-800 disabled:opacity-40 cursor-pointer"
        >
          &larr; Previous
        </button>
        <span className="text-zinc-600 tabular-nums">
          Page {safePage} of {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="px-3 py-1.5 border border-zinc-300 bg-white text-zinc-800 disabled:opacity-40 cursor-pointer"
        >
          Next &rarr;
        </button>
      </div>
    </div>
  );
}
