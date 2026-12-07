"use client";

import Link from "next/link";
import { useState } from "react";
import { CodeBlock } from "@/components/CodeBlock";
import {
  CACHED_HN_SNAPSHOTS,
  PROJECT_PRESETS,
  type HNComment,
} from "@/lib/nlp/projectData";
import {
  evaluateCustomComment,
  runFeedbackRadarPipeline,
  type PipelineReport,
  type SentimentClass,
} from "@/lib/nlp/projectPipeline";
import { PYTHON_CODE } from "@/lib/nlp/pythonCode";

function runSnapshotSync(query: string, measure: boolean): {
  report: PipelineReport;
  durationMs: number | null;
} {
  const snap = CACHED_HN_SNAPSHOTS[query] ?? CACHED_HN_SNAPSHOTS["Docker"];
  const t0 = measure && typeof performance !== "undefined" ? performance.now() : 0;
  const report = runFeedbackRadarPipeline(
    query,
    "cached-snapshot",
    snap.stories,
    snap.comments
  );
  const t1 = measure && typeof performance !== "undefined" ? performance.now() : 0;
  return {
    report,
    durationMs: measure ? Number(Math.max(0.01, t1 - t0).toFixed(2)) : null,
  };
}

export default function EndToEndProjectPage() {
  const [queryInput, setQueryInput] = useState<string>("Docker");
  const [activePreset, setActivePreset] = useState<string>("Docker");
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [sentimentFilter, setSentimentFilter] = useState<"All" | SentimentClass>("All");
  const [showRawComments, setShowRawComments] = useState(false);

  const [pipelineState, setPipelineState] = useState<{
    report: PipelineReport;
    durationMs: number | null;
  } | null>(() => runSnapshotSync("Docker", false));

  const [customComment, setCustomComment] = useState<string>(
    "Slow container pulls and memory leaks broke our CI deployments today."
  );
  const [customInference, setCustomInference] = useState<ReturnType<
    typeof evaluateCustomComment
  > | null>(null);

  const handleSelectPreset = (presetId: string) => {
    setActivePreset(presetId);
    setQueryInput(presetId);
    setFetchError(null);
    setPipelineState(null);
    setCustomInference(null);
  };

  const handleFetchLiveAndRun = async () => {
    const trimmed = queryInput.trim();
    if (!trimmed) {
      setFetchError("Enter a product, framework, or technology keyword first.");
      return;
    }

    setIsLoading(true);
    setFetchError(null);
    setCustomInference(null);

    try {
      const res = await fetch(
        `/api/hn-feedback?query=${encodeURIComponent(trimmed)}&limit=36`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        source?: "live-hn-algolia" | "cached-snapshot";
        query?: string;
        stories?: string[];
        comments?: HNComment[];
        error?: string;
      };

      if (!res.ok || !data.comments || data.comments.length === 0) {
        throw new Error(data.error ?? `API returned status ${res.status}`);
      }

      const t0 = performance.now();
      const report = runFeedbackRadarPipeline(
        data.query ?? trimmed,
        data.source ?? "live-hn-algolia",
        data.stories ?? [],
        data.comments
      );
      const t1 = performance.now();
      setPipelineState({
        report,
        durationMs: Number(Math.max(0.01, t1 - t0).toFixed(2)),
      });
      setSentimentFilter("All");
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Failed to fetch live Hacker News comments."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunCachedSnapshot = () => {
    const matched = Object.keys(CACHED_HN_SNAPSHOTS).find(
      (k) => k.toLowerCase() === queryInput.trim().toLowerCase()
    );
    const target = matched ?? "Docker";
    setFetchError(null);
    setCustomInference(null);
    setSentimentFilter("All");
    setPipelineState(runSnapshotSync(target, true));
  };

  const handleRunCustomComment = () => {
    if (!pipelineState || !customComment.trim()) return;
    setCustomInference(evaluateCustomComment(pipelineState.report, customComment.trim()));
  };

  const report = pipelineState?.report ?? null;
  const filteredComments = report
    ? report.stage5Classification.classifiedComments.filter(
        (c) => sentimentFilter === "All" || c.predictedLabel === sentimentFilter
      )
    : [];

  return (
    <article className="space-y-10">
      {/* Header */}
      <header className="space-y-2 pb-6 border-b border-zinc-200">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          End-to-End NLP Mini Project
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
          Live Tech Feedback &amp; Pain-Point Radar
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 max-w-2xl leading-relaxed">
          An end-to-end NLP application that ingests real developer and user discussions from the
          public Hacker News Algolia API, runs all five pipeline stages in sequence, and produces a
          sentiment breakdown with clustered recurring pain points.
        </p>
      </header>

      {/* Architecture & Problem Explanation */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-8 border-b border-zinc-200">
        <div className="space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            01 / Real-World Problem &amp; Data Source
          </h2>
          <p className="text-sm text-zinc-800 leading-relaxed">
            Engineering and product teams cannot manually read hundreds of forum threads to find
            out whether users are praising a release or reporting regressions. We query{" "}
            <code className="font-mono text-xs bg-zinc-100 px-1">hn.algolia.com/api/v1/search</code>{" "}
            (no API key required) for any technology keyword and extract up to 36 real discussion
            comments across top threads.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            02 / Connected 5-Stage Pipeline &amp; Model
          </h2>
          <p className="text-sm text-zinc-800 leading-relaxed">
            A supervised <strong>Multinomial Naive Bayes</strong> classifier is trained on a
            120-example labeled feedback dataset (80% train / 20% held-out test) with lemmatized
            unigrams and bigrams. Live fetched comments then flow sequentially through{" "}
            <strong>Preprocessing &rarr; Mining &rarr; TF-IDF Representation &rarr; N-gram LM &rarr; Naive Bayes + Cosine Clustering</strong>.
          </p>
        </div>
      </section>

      {/* Controls & Sample Inputs */}
      <section className="space-y-5 pb-8 border-b border-zinc-200">
        <div className="space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            03 / Fetch Input &amp; Execute Pipeline
          </h2>
          <ol className="flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-1 text-xs font-mono text-zinc-600">
            <li>
              <span className="text-zinc-950 font-semibold">1.</span> Pick a preset topic or type any
              tech/product query (e.g., Rust, Linux, PostgreSQL, Cursor).
            </li>
            <li>
              <span className="text-zinc-950 font-semibold">2.</span> Click &ldquo;Fetch Live HN &amp;
              Run Pipeline&rdquo; to scrape real API comments and run all 5 stages.
            </li>
          </ol>
        </div>

        <div className="flex flex-wrap gap-2">
          {PROJECT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className={`px-3 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                activePreset === preset.id
                  ? "bg-zinc-950 text-white border-zinc-950"
                  : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              aria-label="Technology or product query"
              value={queryInput}
              onChange={(e) => {
                setActivePreset("custom");
                setQueryInput(e.target.value);
                setPipelineState(null);
                setCustomInference(null);
              }}
              placeholder="Enter any topic (e.g., Docker, Next.js, Samsung, Rust, Linux)..."
              className="flex-1 border border-zinc-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
            />
            <button
              type="button"
              disabled={isLoading}
              onClick={handleFetchLiveAndRun}
              className="px-4 py-2 text-xs sm:text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isLoading ? "Fetching Live HN..." : "Fetch Live HN & Run Pipeline"}
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleRunCachedSnapshot}
              className="px-3 py-2 text-xs font-mono border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              Run Offline Snapshot
            </button>
          </div>

          <div className="text-xs font-mono text-zinc-500">
            {fetchError ? (
              <span className="text-zinc-950 font-semibold">Error: {fetchError}</span>
            ) : pipelineState ? (
              pipelineState.durationMs !== null ? (
                <span>
                  Source:{" "}
                  <strong className="text-zinc-950">
                    {pipelineState.report.source === "live-hn-algolia"
                      ? "Live Hacker News API"
                      : "Cached HN Snapshot"}
                  </strong>{" "}
                  · {pipelineState.report.comments.length} comments · Executed full 5-stage pipeline
                  in <strong className="text-zinc-950">{pipelineState.durationMs} ms</strong>
                </span>
              ) : (
                <span>
                  Loaded verified snapshot for <strong>{pipelineState.report.query}</strong> — edit
                  or click <strong>Fetch Live HN &amp; Run Pipeline</strong> to query fresh live
                  threads.
                </span>
              )
            ) : (
              <span>
                Query &ldquo;{queryInput}&rdquo; ready — click{" "}
                <strong>Fetch Live HN &amp; Run Pipeline</strong> to ingest comments and compute.
              </span>
            )}
          </div>
        </div>
      </section>

      {report ? (
        <>
          {/* Dataset, Ingestion & Supervised Model Evaluation */}
          <section className="space-y-5 pb-8 border-b border-zinc-200">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              04 / Ingestion Details &amp; Naive Bayes 80/20 Evaluation
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 border border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Comments Fetched</p>
                <p className="text-lg font-mono font-semibold tabular-nums">
                  {report.comments.length}
                </p>
              </div>
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Matched HN Threads</p>
                <p className="text-lg font-mono font-semibold tabular-nums">
                  {report.stories.length}
                </p>
              </div>
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">NB Train / Test Split</p>
                <p className="text-lg font-mono font-semibold tabular-nums">
                  {report.evaluation.trainCount} / {report.evaluation.testCount}
                </p>
              </div>
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Held-Out Test Accuracy</p>
                <p className="text-lg font-mono font-semibold tabular-nums">
                  {report.evaluation.accuracyPct}%
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-500">
                  Source Hacker News Threads for &ldquo;{report.query}&rdquo;
                </p>
                <ul className="border border-zinc-200 divide-y divide-zinc-100 text-xs text-zinc-800">
                  {report.stories.map((st, idx) => (
                    <li key={idx} className="p-2.5 font-mono">
                      <span className="text-zinc-400 mr-2">T{idx + 1}</span>
                      {st}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setShowRawComments((v) => !v)}
                  className="text-xs font-mono underline text-zinc-700 hover:text-zinc-950 cursor-pointer"
                >
                  {showRawComments ? "Hide raw fetched comments" : "Inspect raw fetched comments"}
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-500">
                  Naive Bayes 3&times;3 Confusion Matrix (Held-Out 24 Samples)
                </p>
                <div className="border border-zinc-200 overflow-x-auto">
                  <table className="w-full text-center text-xs font-mono">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                      <tr>
                        <th className="py-2 px-3 text-left font-medium">Actual \ Pred</th>
                        {report.evaluation.labels.map((lbl) => (
                          <th key={lbl} className="py-2 px-3 font-medium">
                            {lbl}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {report.evaluation.matrix.map((row, rIdx) => (
                        <tr key={rIdx}>
                          <td className="py-2 px-3 text-left font-semibold text-zinc-950 bg-zinc-50">
                            {report.evaluation.labels[rIdx]}
                          </td>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-2 px-3 tabular-nums ${
                                rIdx === cIdx
                                  ? "font-semibold bg-zinc-950 text-white"
                                  : "text-zinc-600"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {showRawComments && (
              <div className="border border-zinc-200 max-h-64 overflow-y-auto divide-y divide-zinc-100 text-xs font-mono">
                {report.comments.slice(0, 12).map((c, idx) => (
                  <div key={c.id} className="p-2.5 text-zinc-700">
                    <span className="text-zinc-400 mr-2">#{idx + 1}</span>
                    {c.text}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Stages 1, 2, 3, 4 Connected Inspection */}
          <section className="space-y-8 pb-8 border-b border-zinc-200">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              05 / Stages 1–4 Pipeline Trace (Preprocessing &rarr; Mining &rarr; TF-IDF &rarr; LM)
            </h2>

            {/* Stage 1: Preprocessing */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <h3 className="text-sm font-semibold text-zinc-950">
                  Stage 1 — Text Preprocessing (HTML Strip, Stopwords &amp; Lemmatization)
                </h3>
                <span className="text-xs font-mono text-zinc-500">
                  {report.stage1Preprocessing.rawTokenCount} raw &rarr;{" "}
                  {report.stage1Preprocessing.cleanTokenCount} clean tokens (
                  {report.stage1Preprocessing.vocabReductionPct}% vocab reduction)
                </span>
              </div>
              <div className="border border-zinc-200 divide-y divide-zinc-100 text-xs font-mono">
                {report.stage1Preprocessing.samples.map((s, idx) => (
                  <div key={idx} className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="text-zinc-500 break-words">
                      <span className="text-zinc-950 font-semibold">Raw: </span>
                      {s.raw.slice(0, 160)}
                      {s.raw.length > 160 ? "..." : ""}
                    </div>
                    <div className="text-zinc-900 break-words">
                      <span className="text-zinc-500">Lemmatized: </span>
                      {s.cleaned}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage 2 + Stage 3 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-zinc-950">
                  Stage 2 — Text Mining (TF-IDF Keywords &amp; PMI Bigrams)
                </h3>
                <div className="border border-zinc-200 overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                      <tr>
                        <th className="py-2 px-3 font-medium">Keyword</th>
                        <th className="py-2 px-3 font-medium">Docs</th>
                        <th className="py-2 px-3 font-medium">TF-IDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {report.stage2Mining.keywords.slice(0, 7).map((kw) => (
                        <tr key={kw.term}>
                          <td className="py-1.5 px-3 font-semibold text-zinc-950">{kw.term}</td>
                          <td className="py-1.5 px-3 tabular-nums text-zinc-600">{kw.docFreq}</td>
                          <td className="py-1.5 px-3 tabular-nums text-zinc-900">
                            {kw.tfidfScore.toFixed(3)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {report.stage2Mining.collocations.length > 0 && (
                  <p className="text-xs font-mono text-zinc-600">
                    Top Bigram Phrases:{" "}
                    {report.stage2Mining.collocations
                      .slice(0, 4)
                      .map((c) => `${c.bigram} (PMI ${c.pmi})`)
                      .join(" · ")}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-950">
                  Stage 3 &amp; 4 — TF-IDF Vector Space &amp; Corpus Bigram LM
                </h3>
                <div className="grid grid-cols-3 border border-zinc-200 divide-x divide-zinc-200 text-xs font-mono">
                  <div className="p-2.5">
                    <span className="text-zinc-500 block text-[11px]">Matrix Shape</span>
                    <span className="font-semibold text-zinc-950">
                      {report.stage3Representation.docCount}&times;
                      {report.stage3Representation.vocabSize}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <span className="text-zinc-500 block text-[11px]">Sparsity</span>
                    <span className="font-semibold text-zinc-950">
                      {report.stage3Representation.sparsityPct}%
                    </span>
                  </div>
                  <div className="p-2.5">
                    <span className="text-zinc-500 block text-[11px]">Avg LM Perplexity</span>
                    <span className="font-semibold text-zinc-950">
                      {report.stage4LanguageModel.avgSamplePerplexity}
                    </span>
                  </div>
                </div>

                <div className="border border-zinc-200 p-3 space-y-1.5 text-xs font-mono">
                  <p className="text-zinc-500">
                    Bigram LM transitions after &ldquo;
                    <span className="text-zinc-950 font-semibold">
                      {report.stage4LanguageModel.seedWord}
                    </span>
                    &rdquo;:
                  </p>
                  <p className="text-zinc-900">
                    {report.stage4LanguageModel.nextCandidates
                      .slice(0, 5)
                      .map((c) => `${c.word} (${(c.probability * 100).toFixed(1)}%)`)
                      .join(" · ")}
                  </p>
                </div>

                {report.stage3Representation.topSimilarPairs[0] && (
                  <div className="border border-zinc-200 p-3 space-y-1 text-xs">
                    <p className="font-mono text-zinc-500">
                      Closest Cosine Comment Pair (score{" "}
                      <strong className="text-zinc-950">
                        {report.stage3Representation.topSimilarPairs[0].score.toFixed(3)}
                      </strong>
                      ):
                    </p>
                    <p className="text-zinc-800">
                      1. {report.stage3Representation.topSimilarPairs[0].textA.slice(0, 120)}...
                    </p>
                    <p className="text-zinc-800">
                      2. {report.stage3Representation.topSimilarPairs[0].textB.slice(0, 120)}...
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Stage 5: Tangible Final Output */}
          <section className="space-y-6 pb-8 border-b border-zinc-200">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              06 / Stage 5 Final Output — Sentiment Breakdown &amp; Pain-Point Clusters
            </h2>

            {/* Sentiment Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
              {report.stage5Classification.breakdown.map((item) => (
                <div key={item.label} className="p-4 space-y-2">
                  <div className="flex items-baseline justify-between font-mono">
                    <span className="text-xs uppercase text-zinc-500">{item.label}</span>
                    <span className="text-xs text-zinc-600 tabular-nums">
                      {item.count} comments
                    </span>
                  </div>
                  <p className="text-2xl font-mono font-semibold tabular-nums text-zinc-950">
                    {item.pct}%
                  </p>
                  <div className="w-full h-1.5 bg-zinc-200">
                    <div
                      className="h-1.5 bg-zinc-950"
                      style={{ width: `${Math.round(item.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Actionable Pain-Point / Topic Clusters */}
            <div className="space-y-2">
              <p className="text-xs font-mono text-zinc-500">
                Recurring Theme Clusters (Cosine K-Means on{" "}
                {report.stage5Classification.clusteredScopeLabel})
              </p>
              <div className="divide-y divide-zinc-200 border border-zinc-200">
                {report.stage5Classification.painPointClusters.map((cluster) => (
                  <div key={cluster.clusterId} className="p-4 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className="text-xs font-mono font-semibold text-zinc-950">
                        Cluster {cluster.clusterId} ({cluster.members.length} comments)
                      </span>
                      <span className="text-xs font-mono text-zinc-600">
                        Theme keywords: {cluster.topKeywords.join(", ") || "—"}
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-zinc-800">
                      {cluster.members.slice(0, 3).map((m) => (
                        <li key={m.index} className="pl-3 border-l-2 border-zinc-950">
                          {m.sentence}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Filterable Classified Comments Table */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-mono text-zinc-500">
                  Naive Bayes Comment-by-Comment Classification
                </p>
                <div className="flex flex-wrap gap-1.5 text-xs font-mono">
                  {(["All", "Negative", "Positive", "Neutral"] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setSentimentFilter(lbl)}
                      className={`px-2.5 py-1 border cursor-pointer ${
                        sentimentFilter === lbl
                          ? "bg-zinc-950 text-white border-zinc-950"
                          : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-zinc-200 overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 border-b border-zinc-200 font-mono text-zinc-500 sticky top-0">
                    <tr>
                      <th className="py-2 px-3 font-medium">Fetched HN Comment</th>
                      <th className="py-2 px-3 font-medium">Predicted</th>
                      <th className="py-2 px-3 font-medium">Conf.</th>
                      <th className="py-2 px-3 font-medium">Word Evidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredComments.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 px-3 text-zinc-900 max-w-md leading-relaxed">
                          {c.text}
                          <span className="block text-[11px] font-mono text-zinc-400 mt-0.5">
                            Thread: {c.storyTitle}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-zinc-950 whitespace-nowrap">
                          {c.predictedLabel}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-zinc-600 whitespace-nowrap">
                          {(c.confidence * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-3 font-mono text-zinc-700">
                          {c.evidenceTokens.map((e) => e.token).join(", ") || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Live Custom Comment Sandbox */}
          <section className="space-y-4 pb-8 border-b border-zinc-200">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              07 / Test the Trained Pipeline on Any New Comment
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600">
              Enter any unseen sentence below to run the trained Naive Bayes classifier, inspect its
              perplexity under the fetched Hacker News Bigram LM, and find the 3 closest matching
              real comments by TF-IDF Cosine Similarity.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                aria-label="Test comment input"
                value={customComment}
                onChange={(e) => setCustomComment(e.target.value)}
                className="flex-1 border border-zinc-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
              />
              <button
                type="button"
                onClick={handleRunCustomComment}
                className="px-4 py-2 text-xs sm:text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
              >
                Classify &amp; Match Comment
              </button>
            </div>

            {customInference && (
              <div className="border border-zinc-950 p-4 space-y-4 bg-zinc-50">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                  <div>
                    <span className="text-zinc-500 block">Naive Bayes Prediction</span>
                    <span className="text-base font-semibold text-zinc-950">
                      {customInference.nb.predictedLabel} (
                      {((customInference.nb.probabilities[0]?.prob ?? 0) * 100).toFixed(1)}%)
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Class Probabilities</span>
                    <span className="text-zinc-900">
                      {customInference.nb.probabilities
                        .map((p) => `${p.label}: ${(p.prob * 100).toFixed(1)}%`)
                        .join(" · ")}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Corpus LM Perplexity</span>
                    <span className="text-base font-semibold text-zinc-950">
                      {customInference.perplexity}
                    </span>
                  </div>
                </div>

                <div className="text-xs font-mono text-zinc-700">
                  <span className="text-zinc-500">Lemmatized tokens: </span>
                  {customInference.cleanTokens.join(", ") || "—"}
                  {" · "}
                  <span className="text-zinc-500">Top evidence: </span>
                  {customInference.nb.evidenceTokens.map((e) => e.token).join(", ") || "—"}
                </div>

                <div className="space-y-1.5 pt-2 border-t border-zinc-200">
                  <p className="text-xs font-mono text-zinc-500">
                    Top 3 Most Similar Real Hacker News Comments (Cosine Similarity):
                  </p>
                  {customInference.topMatches.map((m) => (
                    <div
                      key={m.index}
                      className="text-xs flex items-start justify-between gap-3 py-1 border-b border-zinc-200 last:border-b-0"
                    >
                      <span className="text-zinc-900">
                        <span className="font-mono text-zinc-500 mr-1.5">
                          [{m.predictedLabel}]
                        </span>
                        {m.sentence}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-zinc-950 shrink-0">
                        {m.score.toFixed(3)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="border border-dashed border-zinc-300 p-8 text-center text-xs sm:text-sm font-mono text-zinc-500">
          Topic <strong>&ldquo;{queryInput}&rdquo;</strong> is ready. Click{" "}
          <strong>Fetch Live HN &amp; Run Pipeline</strong> above to ingest live comments and run
          all 5 NLP stages.
        </section>
      )}

      {/* Exact Python Pipeline */}
      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            08 / End-to-End Python Code (API Ingestion + Naive Bayes)
          </h2>
          <p className="text-xs text-zinc-600">
            Standalone Python script demonstrating live Hacker News ingestion, preprocessing,
            Naive Bayes training, and inference.
          </p>
        </div>
        <CodeBlock
          filename="python/06_end_to_end_pipeline.py"
          code={PYTHON_CODE.endToEnd}
        />
      </section>

      <nav className="pt-6 border-t border-zinc-200 flex items-center justify-between text-xs sm:text-sm font-mono">
        <Link href="/" className="text-zinc-600 hover:text-zinc-950">
          &larr; Overview
        </Link>
        <Link href="/text-mining" className="text-zinc-950 hover:underline">
          1. Text Mining &rarr;
        </Link>
      </nav>
    </article>
  );
}
