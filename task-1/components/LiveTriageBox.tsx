"use client";

import { useState } from "react";

interface TriageResult {
  tokens: string[];
  sentiment: string;
  sentimentProbs: { label: string; prob: number }[];
  rootCause: string;
  rootCauseProbs: { label: string; prob: number }[];
  evidenceTokens: { token: string; weight: number }[];
  negPerplexity: number;
  posPerplexity: number;
  lmComparison: string;
  topMatches: {
    id: string;
    plugin: string;
    stars: number;
    title: string;
    body: string;
    hf_sentiment: string;
    root_cause: string;
    source_url: string;
    similarity: number;
  }[];
}

const EXAMPLE_TICKETS = [
  "Every time we update the plugin our checkout page breaks with a fatal PHP error and support takes days to reply.",
  "Great visual builder overall, though the extra scripts add noticeable bloat to mobile page speed.",
  "Too many basic security alerts are now locked behind the expensive paid pro license.",
];

export function LiveTriageBox() {
  const [text, setText] = useState(EXAMPLE_TICKETS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TriageResult | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to analyze review");
      setResult(data as TriageResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {EXAMPLE_TICKETS.map((sample, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setText(sample);
              setResult(null);
            }}
            className="px-2.5 py-1 text-xs font-mono border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          >
            Test Case {idx + 1}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <textarea
          rows={3}
          aria-label="New review or support ticket"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setResult(null);
          }}
          placeholder="Paste any user review or support ticket..."
          className="w-full border border-zinc-300 bg-white p-3 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleAnalyze}
            className="px-4 py-2 text-xs sm:text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Analyzing..." : "Triage & Match Against 600 Reviews"}
          </button>
          {error && <span className="text-xs font-mono text-zinc-950">{error}</span>}
        </div>
      </div>

      {result && (
        <div className="border border-zinc-950 p-4 sm:p-5 space-y-4 bg-zinc-50">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div>
              <span className="text-zinc-500 block">Predicted Sentiment</span>
              <span className="text-base font-semibold text-zinc-950">
                {result.sentiment} (
                {((result.sentimentProbs[0]?.prob ?? 0) * 100).toFixed(1)}%)
              </span>
            </div>
            <div>
              <span className="text-zinc-500 block">Predicted Root Cause</span>
              <span className="text-base font-semibold text-zinc-950">{result.rootCause}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">Contrastive LM Perplexity</span>
              <span className="text-zinc-900">
                Neg LM: <strong>{result.negPerplexity}</strong> vs Pos LM:{" "}
                <strong>{result.posPerplexity}</strong>
              </span>
              <span className="block text-[11px] text-zinc-500">{result.lmComparison}</span>
            </div>
          </div>

          <div className="text-xs font-mono text-zinc-600 pt-2 border-t border-zinc-200">
            <span>Top keyword signals: </span>
            <span className="text-zinc-950">
              {result.evidenceTokens.map((e) => e.token).join(", ") || "—"}
            </span>
          </div>

          <div className="space-y-2 pt-2 border-t border-zinc-200">
            <p className="text-xs font-mono text-zinc-500">
              Top 3 Most Similar Real Scraped Reviews (TF-IDF Cosine Similarity):
            </p>
            <div className="divide-y divide-zinc-200 border border-zinc-200 bg-white">
              {result.topMatches.map((m) => (
                <div key={m.id} className="p-3 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                    <span className="font-semibold text-zinc-950">
                      {m.plugin} · {m.stars}★ · {m.hf_sentiment} · {m.root_cause}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="tabular-nums text-zinc-700">
                        Cosine {m.similarity.toFixed(3)}
                      </span>
                      <a
                        href={m.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline text-zinc-950 hover:text-zinc-600"
                      >
                        Open Source &#8599;
                      </a>
                    </div>
                  </div>
                  <p className="text-zinc-800 leading-relaxed">
                    <strong>{m.title}:</strong> {m.body.slice(0, 220)}
                    {m.body.length > 220 ? "..." : ""}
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
