"use client";

import { useState } from "react";

interface ReviewTraceResponse {
  durationMs: number;
  rawInput: string;
  stars: number | null;
  stage1Preprocessing: {
    stages: { label: string; preview: string; tokenCount: number }[];
    tokenTable: {
      raw: string;
      normalized: string;
      finalForm: string;
      droppedReason: string | null;
    }[];
    rawTokenCount: number;
    finalTokenCount: number;
    vocabReductionPct: number;
    finalTokens: string[];
  };
  stage2And3Representation: {
    corpusVocabSize: number;
    activeVectorDimensions: number;
    tfidfFeatures: {
      term: string;
      tf: number;
      idf: number;
      weight: number;
      inCorpusDocs: number;
    }[];
    topSimilarReviews: {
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
  };
  stage4LanguageModeling: {
    negPerplexity: number;
    posPerplexity: number;
    verdict: string;
    negTokenSteps: { context: string; word: string; prob: number }[];
  };
  stage5ModelOutput: {
    modelDescription: string;
    predictedSentiment: string;
    sentimentProbabilities: { label: string; prob: number }[];
    predictedRootCause: string;
    rootCauseProbabilities: { label: string; prob: number }[];
    evidenceTokens: { token: string; weight: number }[];
    hiddenChurnDetected: boolean;
  };
}

const SAMPLE_REVIEWS = [
  {
    label: "Test 1: Hidden Churn (4★ Complaint)",
    stars: 4,
    text: "Great design options overall, but every update breaks our CSS layout and slows down page load speed.",
  },
  {
    label: "Test 2: Critical Bug (1★)",
    stars: 1,
    text: "After updating yesterday, the checkout page throws a fatal PHP error and support never replied to my ticket.",
  },
  {
    label: "Test 3: Positive Praise (5★)",
    stars: 5,
    text: "Super clean interface, fast setup, and helpful documentation. Works reliably across all our client stores.",
  },
];

export function LiveReviewTracer() {
  const [text, setText] = useState(SAMPLE_REVIEWS[0].text);
  const [stars, setStars] = useState<number>(SAMPLE_REVIEWS[0].stars);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trace, setTrace] = useState<ReviewTraceResponse | null>(null);

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/run-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, stars }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to run review through pipeline");
      setTrace(data as ReviewTraceResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run live review trace.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6 pb-10 border-b border-zinc-200">
      <div className="space-y-1">
        <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          01 / Live Single-Review Pipeline Tester (Enter Any Comment)
        </h2>
        <p className="text-xs sm:text-sm text-zinc-600">
          Add any unseen review or comment below and run it through every stage live—preprocessing,
          TF-IDF vectorization, cosine matching, contrastive language models, and final classifier
          inference.
        </p>
      </div>

      {/* Preset Test Cases */}
      <div className="flex flex-wrap gap-2">
        {SAMPLE_REVIEWS.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setText(s.text);
              setStars(s.stars);
              setTrace(null);
              setError(null);
            }}
            className="px-2.5 py-1 text-xs font-mono border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="border border-zinc-200 p-4 space-y-4 bg-zinc-50">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <label htmlFor="live-review-input" className="text-zinc-700 font-semibold">
            Custom Review / Comment Text
          </label>
          <div className="flex items-center gap-1.5">
            <span className="text-zinc-500">Star Rating:</span>
            {[1, 2, 3, 4, 5].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStars(st);
                  setTrace(null);
                }}
                className={`px-2 py-0.5 border cursor-pointer ${
                  stars === st
                    ? "bg-zinc-950 text-white border-zinc-950"
                    : "bg-white text-zinc-700 border-zinc-300"
                }`}
              >
                {st}★
              </button>
            ))}
          </div>
        </div>

        <textarea
          id="live-review-input"
          rows={3}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setTrace(null);
          }}
          placeholder="Type any new plugin review or user comment here..."
          className="w-full border border-zinc-300 bg-white p-3 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleRun}
            className="px-4 py-2 text-xs sm:text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Running Live Pipeline..." : "Run Comment Through Pipeline"}
          </button>
          <span className="text-xs font-mono text-zinc-500">
            {trace
              ? `Processed live across all 5 stages in ${trace.durationMs} ms`
              : "Click Run Comment Through Pipeline to inspect live execution"}
          </span>
        </div>

        {error && <p className="text-xs font-mono text-zinc-950">Error: {error}</p>}
      </div>

      {trace && (
        <div className="space-y-8 border border-zinc-950 p-4 sm:p-6 bg-white">
          {/* Stage 5 Final Model Output First (Executive Highlight) + Full Trace */}
          <div className="space-y-3 pb-6 border-b border-zinc-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Final Model Output
              </h3>
              <span className="text-[11px] font-mono text-zinc-500">
                {trace.stage5ModelOutput.modelDescription}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 border border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Predicted Sentiment</p>
                <p className="text-lg font-mono font-semibold text-zinc-950">
                  {trace.stage5ModelOutput.predictedSentiment} (
                  {((trace.stage5ModelOutput.sentimentProbabilities[0]?.prob ?? 0) * 100).toFixed(
                    1
                  )}
                  %)
                </p>
                <p className="text-[11px] font-mono text-zinc-500 mt-0.5 tabular-nums">
                  {trace.stage5ModelOutput.sentimentProbabilities
                    .map((p) => `${p.label}: ${(p.prob * 100).toFixed(1)}%`)
                    .join(" · ")}
                </p>
              </div>

              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Predicted Root Cause</p>
                <p className="text-lg font-mono font-semibold text-zinc-950">
                  {trace.stage5ModelOutput.predictedRootCause}
                </p>
                <p className="text-[11px] font-mono text-zinc-500 mt-0.5 tabular-nums">
                  {trace.stage5ModelOutput.rootCauseProbabilities
                    .map((p) => `${p.label} (${(p.prob * 100).toFixed(0)}%)`)
                    .join(" · ")}
                </p>
              </div>

              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Star vs. Text Check</p>
                <p className="text-base font-mono font-semibold text-zinc-950">
                  {trace.stage5ModelOutput.hiddenChurnDetected
                    ? `Hidden Churn (${trace.stars}★ + NEGATIVE)`
                    : `${trace.stars ?? "—"}★ Consistent`}
                </p>
                <p className="text-[11px] font-mono text-zinc-600 mt-0.5">
                  Evidence:{" "}
                  {trace.stage5ModelOutput.evidenceTokens.map((e) => e.token).join(", ") || "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Stage 1: Preprocessing Breakdown */}
          <div className="space-y-3 pb-6 border-b border-zinc-200">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Stage 1 / Text Preprocessing Trace
              </h3>
              <span className="text-xs font-mono text-zinc-500 tabular-nums">
                {trace.stage1Preprocessing.rawTokenCount} raw &rarr;{" "}
                {trace.stage1Preprocessing.finalTokenCount} clean tokens (
                {trace.stage1Preprocessing.vocabReductionPct}% vocab reduction)
              </span>
            </div>

            <div className="divide-y divide-zinc-200 border border-zinc-200 text-xs font-mono">
              {trace.stage1Preprocessing.stages.map((st) => (
                <div key={st.label} className="p-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="font-semibold text-zinc-950 shrink-0">{st.label}:</span>
                  <span className="text-zinc-700 break-words flex-1 sm:px-3">{st.preview}</span>
                  <span className="text-zinc-400 tabular-nums shrink-0">{st.tokenCount} tok</span>
                </div>
              ))}
            </div>

            <div className="border border-zinc-200 overflow-x-auto max-h-52 overflow-y-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 sticky top-0">
                  <tr>
                    <th className="py-1.5 px-3 font-medium">Raw Token</th>
                    <th className="py-1.5 px-3 font-medium">Cleaned</th>
                    <th className="py-1.5 px-3 font-medium">Lemma Output</th>
                    <th className="py-1.5 px-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {trace.stage1Preprocessing.tokenTable.map((row, idx) => (
                    <tr
                      key={`${row.raw}-${idx}`}
                      className={row.droppedReason ? "text-zinc-400 bg-zinc-50/50" : "text-zinc-900"}
                    >
                      <td className="py-1 px-3">{row.raw}</td>
                      <td className="py-1 px-3">{row.normalized || "—"}</td>
                      <td className="py-1 px-3 font-semibold">{row.finalForm || "—"}</td>
                      <td className="py-1 px-3">
                        {row.droppedReason ? `dropped (${row.droppedReason})` : "kept"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Stage 2 & 3: TF-IDF Vector & Cosine Matches */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6 border-b border-zinc-200">
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Stage 2 &amp; 3 / Non-Zero TF-IDF Vector ({trace.stage2And3Representation.activeVectorDimensions} of{" "}
                {trace.stage2And3Representation.corpusVocabSize} dims)
              </h3>
              <div className="border border-zinc-200 overflow-x-auto max-h-56 overflow-y-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 sticky top-0">
                    <tr>
                      <th className="py-1.5 px-3 font-medium">Term</th>
                      <th className="py-1.5 px-3 font-medium">TF</th>
                      <th className="py-1.5 px-3 font-medium">IDF</th>
                      <th className="py-1.5 px-3 font-medium">L2 Weight</th>
                      <th className="py-1.5 px-3 font-medium">Corpus DF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {trace.stage2And3Representation.tfidfFeatures.map((f) => (
                      <tr key={f.term}>
                        <td className="py-1 px-3 font-semibold text-zinc-950">{f.term}</td>
                        <td className="py-1 px-3 tabular-nums text-zinc-600">{f.tf}</td>
                        <td className="py-1 px-3 tabular-nums text-zinc-600">{f.idf}</td>
                        <td className="py-1 px-3 tabular-nums font-semibold text-zinc-950">
                          {f.weight.toFixed(4)}
                        </td>
                        <td className="py-1 px-3 tabular-nums text-zinc-600">{f.inCorpusDocs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Closest Real Scraped Reviews (Cosine Similarity)
              </h3>
              <div className="border border-zinc-200 divide-y divide-zinc-100">
                {trace.stage2And3Representation.topSimilarReviews.map((m) => (
                  <div key={m.id} className="p-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2 font-mono">
                      <span className="font-semibold text-zinc-950">
                        {m.plugin} · {m.stars}★ · {m.hf_sentiment}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="tabular-nums text-zinc-700">
                          Cosine {m.similarity.toFixed(3)}
                        </span>
                        <a
                          href={m.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline text-zinc-950"
                        >
                          Source &#8599;
                        </a>
                      </div>
                    </div>
                    <p className="text-zinc-700 leading-snug">
                      <strong>{m.title}:</strong> {m.body.slice(0, 140)}
                      {m.body.length > 140 ? "..." : ""}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stage 4: Contrastive Language Modeling */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Stage 4 / Contrastive Bigram Language Model Perplexity
              </h3>
              <span className="text-xs font-mono text-zinc-950 font-semibold">
                {trace.stage4LanguageModeling.verdict}
              </span>
            </div>

            <div className="grid grid-cols-2 border border-zinc-200 divide-x divide-zinc-200">
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">1–2★ Negative LM Perplexity</p>
                <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                  {trace.stage4LanguageModeling.negPerplexity}
                </p>
              </div>
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">4–5★ Positive LM Perplexity</p>
                <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                  {trace.stage4LanguageModeling.posPerplexity}
                </p>
              </div>
            </div>

            <div className="border border-zinc-200 p-3 text-xs font-mono text-zinc-700 leading-relaxed">
              <span className="text-zinc-500">Bigram transitions (Negative LM): </span>
              {trace.stage4LanguageModeling.negTokenSteps
                .map((s) => `${s.context}→${s.word} (${s.prob})`)
                .join(" · ")}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
