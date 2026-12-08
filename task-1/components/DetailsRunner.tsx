"use client";

import { useState } from "react";

interface LivePipelineOutput {
  durationMs: number;
  totalScraped: number;
  stage1: {
    rawTokenCount: number;
    cleanTokenCount: number;
    rawUniqueCount: number;
    cleanUniqueCount: number;
    vocabReductionPct: number;
    samples: {
      id: string;
      plugin: string;
      stars: number;
      raw: string;
      preprocessed: string;
    }[];
  };
  stage2: {
    keywords: { term: string; docFreq: number; totalCount: number; tfidfScore: number }[];
    collocations: { bigram: string; count: number; pmi: number }[];
  };
  stage3: {
    matrixShape: [number, number];
    nonZeroEntries: number;
    sparsityPct: number;
    sampleClusters: { clusterId: number; size: number; keywords: string[] }[];
  };
  stage4: {
    negVocabSize: number;
    negTransitions: number;
    posVocabSize: number;
    posTransitions: number;
    negInDomainPerplexity: number;
    negOnPosPerplexity: number;
    seedComparisons: {
      seed: string;
      negativeNext: { candidates: { word: string; count: number; probability: number }[] };
      positiveNext: { candidates: { word: string; count: number; probability: number }[] };
    }[];
  };
  stage5ModelFeed: {
    sentimentModel: string;
    zeroshotModel: string;
    evaluation: {
      evaluated_samples: number;
      accuracy_pct: number;
      confusion_matrix_labels: string[];
      confusion_matrix: number[][];
      negative_f1: number;
      positive_f1: number;
      hidden_churn_total: number;
    };
    feedSamples: {
      id: string;
      plugin: string;
      stars: number;
      modelInput: string;
      preprocessedTokens: string;
      hfSentiment: string;
      hfSentimentScore: number;
      hfRootCause: string;
      hfRootCauseScore: number;
      hiddenChurn: boolean;
      sourceUrl: string;
    }[];
  };
}

export function DetailsRunner() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LivePipelineOutput | null>(null);

  const handleRunPipeline = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/run-pipeline", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to run pipeline");
      setResult(data as LivePipelineOutput);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pipeline execution failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Run Action Strip */}
      <div className="border border-zinc-200 p-4 sm:p-5 bg-zinc-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            Live Pipeline Execution on Raw Scraped Reviews
          </p>
          <p className="text-xs sm:text-sm text-zinc-700">
            Runs Preprocessing, TF-IDF Mining, Cosine Representation, and Contrastive Language
            Modeling live across all 600 reviews in{" "}
            <code className="font-mono text-xs bg-white px-1 border border-zinc-200">
              raw_scraped_reviews.json
            </code>
            , then displays the exact inputs and outputs of the pretrained Hugging Face models.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleRunPipeline}
          className="px-4 py-2.5 text-xs sm:text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading ? "Running Pipeline..." : "Run NLP Pipeline"}
        </button>
      </div>

      {error && <p className="text-xs font-mono text-zinc-950">Error: {error}</p>}

      {!result ? (
        <div className="border border-dashed border-zinc-300 p-8 text-center text-xs sm:text-sm font-mono text-zinc-500">
          Click <strong>Run NLP Pipeline</strong> above to process the 600 scraped reviews live and
          inspect intermediate NLP outputs, Hugging Face model inputs, and final predictions.
        </div>
      ) : (
        <div className="space-y-10">
          <p className="text-xs font-mono text-zinc-600">
            Executed live over <strong>{result.totalScraped}</strong> raw scraped reviews in{" "}
            <strong className="text-zinc-950">{result.durationMs} ms</strong>.
          </p>

          {/* Stage 1: Preprocessing */}
          <section className="space-y-4 pb-8 border-b border-zinc-200">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              Stage 1 / Text Preprocessing (Cleaning, Stopwords &amp; Lemmatization)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Raw Tokens</p>
                <p className="text-lg font-mono font-semibold tabular-nums">
                  {result.stage1.rawTokenCount.toLocaleString()}
                </p>
              </div>
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Clean Lemmas</p>
                <p className="text-lg font-mono font-semibold tabular-nums">
                  {result.stage1.cleanTokenCount.toLocaleString()}
                </p>
              </div>
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Unique Vocabulary</p>
                <p className="text-lg font-mono font-semibold tabular-nums">
                  {result.stage1.rawUniqueCount.toLocaleString()} &rarr;{" "}
                  {result.stage1.cleanUniqueCount.toLocaleString()}
                </p>
              </div>
              <div className="p-3">
                <p className="text-[11px] font-mono text-zinc-500">Vocab Reduction</p>
                <p className="text-lg font-mono font-semibold tabular-nums">
                  {result.stage1.vocabReductionPct}%
                </p>
              </div>
            </div>

            <div className="border border-zinc-200 divide-y divide-zinc-100 text-xs font-mono">
              {result.stage1.samples.map((s) => (
                <div key={s.id} className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="text-zinc-500 break-words">
                    <span className="text-zinc-950 font-semibold">
                      [{s.id} · {s.plugin} {s.stars}★] Raw:{" "}
                    </span>
                    {s.raw}
                  </div>
                  <div className="text-zinc-900 break-words">
                    <span className="text-zinc-500">Preprocessed: </span>
                    {s.preprocessed}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Stage 2: Text Mining */}
          <section className="space-y-4 pb-8 border-b border-zinc-200">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              Stage 2 / Text Mining (TF-IDF Keywords &amp; Bigram PMI)
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                    {result.stage2.keywords.map((kw) => (
                      <tr key={kw.term}>
                        <td className="py-1.5 px-3 font-semibold text-zinc-950">{kw.term}</td>
                        <td className="py-1.5 px-3 tabular-nums text-zinc-600">{kw.docFreq}</td>
                        <td className="py-1.5 px-3 tabular-nums text-zinc-900">
                          {kw.tfidfScore.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border border-zinc-200 overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                    <tr>
                      <th className="py-2 px-3 font-medium">Bigram Collocation</th>
                      <th className="py-2 px-3 font-medium">Count</th>
                      <th className="py-2 px-3 font-medium">PMI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {result.stage2.collocations.map((c) => (
                      <tr key={c.bigram}>
                        <td className="py-1.5 px-3 font-semibold text-zinc-950">{c.bigram}</td>
                        <td className="py-1.5 px-3 tabular-nums text-zinc-600">{c.count}</td>
                        <td className="py-1.5 px-3 tabular-nums text-zinc-900">{c.pmi}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Stage 3 & Stage 4 */}
          <section className="space-y-4 pb-8 border-b border-zinc-200">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              Stage 3 &amp; 4 / TF-IDF Vector Space &amp; Contrastive Language Modeling
            </h3>
            <p className="text-sm text-zinc-700">
              Vectorized into a{" "}
              <code className="font-mono text-xs bg-zinc-100 px-1">
                {result.stage3.matrixShape[0]} &times; {result.stage3.matrixShape[1]}
              </code>{" "}
              TF-IDF space ({result.stage3.sparsityPct}% sparse). Contrastive Bigram LMs (1–2★
              Negative vs 4–5★ Positive) measured perplexity{" "}
              <strong>{result.stage4.negInDomainPerplexity}</strong> on negative reviews vs{" "}
              <strong>{result.stage4.negOnPosPerplexity}</strong> on positive reviews.
            </p>

            <div className="border border-zinc-200 overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                  <tr>
                    <th className="py-2 px-3 font-medium">Seed Word</th>
                    <th className="py-2 px-3 font-medium">1–2★ Negative LM Next Words</th>
                    <th className="py-2 px-3 font-medium">4–5★ Positive LM Next Words</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {result.stage4.seedComparisons.map((row) => (
                    <tr key={row.seed}>
                      <td className="py-2 px-3 font-semibold text-zinc-950">{row.seed}</td>
                      <td className="py-2 px-3 text-zinc-700">
                        {row.negativeNext.candidates
                          .slice(0, 3)
                          .map((c) => `${c.word} (${(c.probability * 100).toFixed(1)}%)`)
                          .join(", ")}
                      </td>
                      <td className="py-2 px-3 text-zinc-700">
                        {row.positiveNext.candidates
                          .slice(0, 3)
                          .map((c) => `${c.word} (${(c.probability * 100).toFixed(1)}%)`)
                          .join(", ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Stage 5: Model Feed & Hugging Face Outputs */}
          <section className="space-y-5 pb-8 border-b border-zinc-200">
            <div className="space-y-1">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Stage 5 / What Gets Fed Into Hugging Face Models &amp; Resulting Outputs
              </h3>
              <p className="text-sm text-zinc-700">
                Cleaned text sequences and mined issue categories are fed into{" "}
                <code className="font-mono text-xs bg-zinc-100 px-1">
                  {result.stage5ModelFeed.sentimentModel}
                </code>{" "}
                and{" "}
                <code className="font-mono text-xs bg-zinc-100 px-1">
                  {result.stage5ModelFeed.zeroshotModel}
                </code>
                . Below are sample inputs alongside the exact model outputs and ground-truth
                evaluation.
              </p>
            </div>

            <div className="border border-zinc-200 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-200 font-mono text-zinc-500">
                  <tr>
                    <th className="py-2 px-3 font-medium">Review</th>
                    <th className="py-2 px-3 font-medium">Input Fed to Model &amp; Lemmas</th>
                    <th className="py-2 px-3 font-medium">DistilBERT Sentiment</th>
                    <th className="py-2 px-3 font-medium">MNLI Root Cause</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {result.stage5ModelFeed.feedSamples.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                        <span className="font-semibold text-zinc-950">{s.id}</span>
                        <span className="block text-zinc-500">
                          {s.plugin} · {s.stars}★
                        </span>
                        <a
                          href={s.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline text-zinc-950"
                        >
                          Source &#8599;
                        </a>
                      </td>
                      <td className="py-2.5 px-3 max-w-md space-y-1">
                        <p className="text-zinc-900">{s.modelInput}...</p>
                        <p className="font-mono text-[11px] text-zinc-500">
                          Lemmas: {s.preprocessedTokens}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                        <span className="font-semibold text-zinc-950">{s.hfSentiment}</span>
                        <span className="block text-zinc-500 tabular-nums">
                          {(s.hfSentimentScore * 100).toFixed(1)}%
                          {s.hiddenChurn ? " · Hidden Churn" : ""}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                        <span className="font-semibold text-zinc-950">{s.hfRootCause}</span>
                        <span className="block text-zinc-500 tabular-nums">
                          {(s.hfRootCauseScore * 100).toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Ground-Truth Evaluation & Confusion Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              <div className="grid grid-cols-2 border border-zinc-200 divide-x divide-y divide-zinc-200">
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Accuracy vs Polarized Stars</p>
                  <p className="text-xl font-mono font-semibold tabular-nums">
                    {result.stage5ModelFeed.evaluation.accuracy_pct}%
                  </p>
                  <p className="text-[11px] font-mono text-zinc-500">
                    n={result.stage5ModelFeed.evaluation.evaluated_samples}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Hidden Churn Detected</p>
                  <p className="text-xl font-mono font-semibold tabular-nums">
                    {result.stage5ModelFeed.evaluation.hidden_churn_total}
                  </p>
                  <p className="text-[11px] font-mono text-zinc-500">3–5★ flagged NEGATIVE</p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Negative F1</p>
                  <p className="text-xl font-mono font-semibold tabular-nums">
                    {result.stage5ModelFeed.evaluation.negative_f1}%
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Positive F1</p>
                  <p className="text-xl font-mono font-semibold tabular-nums">
                    {result.stage5ModelFeed.evaluation.positive_f1}%
                  </p>
                </div>
              </div>

              <div className="border border-zinc-200 overflow-x-auto">
                <table className="w-full text-center text-xs font-mono">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                    <tr>
                      <th className="py-2 px-3 text-left font-medium">Actual \ Predicted</th>
                      <th className="py-2 px-3 font-medium">NEGATIVE</th>
                      <th className="py-2 px-3 font-medium">POSITIVE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {result.stage5ModelFeed.evaluation.confusion_matrix.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 text-left font-semibold bg-zinc-50 text-zinc-950">
                          {result.stage5ModelFeed.evaluation.confusion_matrix_labels[idx]}
                        </td>
                        {row.map((val, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-2.5 px-3 tabular-nums ${
                              idx === cIdx
                                ? "bg-zinc-950 text-white font-semibold"
                                : "text-zinc-600"
                            }`}
                          >
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
