"use client";

import { useState } from "react";
import { TaskPageShell } from "@/components/TaskPageShell";
import { MINING_SAMPLES } from "@/lib/nlp/datasets";
import { mineCorpus, splitNonEmptyLines, type MiningResult } from "@/lib/nlp/engine";
import { PYTHON_CODE } from "@/lib/nlp/pythonCode";

function executeMining(
  text: string,
  measure = true
): { result: MiningResult; durationMs: number | null } {
  const t0 = measure && typeof performance !== "undefined" ? performance.now() : 0;
  const result = mineCorpus(splitNonEmptyLines(text));
  const t1 = measure && typeof performance !== "undefined" ? performance.now() : 0;
  return {
    result,
    durationMs: measure ? Number(Math.max(0.01, t1 - t0).toFixed(2)) : null,
  };
}

export default function TextMiningPage() {
  const [activeSampleId, setActiveSampleId] = useState(MINING_SAMPLES[0].id);
  const [inputText, setInputText] = useState(MINING_SAMPLES[0].lines.join("\n"));
  const [output, setOutput] = useState<{
    result: MiningResult;
    durationMs: number | null;
  } | null>(() => executeMining(MINING_SAMPLES[0].lines.join("\n"), false));

  const lineCount = splitNonEmptyLines(inputText).length;
  const result = output?.result ?? null;
  const maxTfidf = result?.keywords[0]?.tfidfScore || 1;

  const handleLoadSample = (id: string) => {
    const found = MINING_SAMPLES.find((s) => s.id === id);
    if (!found) return;
    setActiveSampleId(id);
    setInputText(found.lines.join("\n"));
    setOutput(null);
  };

  const handleRun = () => {
    setOutput(executeMining(inputText));
  };

  return (
    <TaskPageShell
      stepNumber="01"
      title="Text Mining"
      subtitle="Discovering salient terms, multi-word collocations, entity signals, and representative sentences from raw unstructured documents."
      topicExplanation={
        <>
          <p>
            <strong>Text Mining</strong> turns raw, unlabeled text collections into structured,
            interpretable signals without needing manual labels. Instead of reading every line
            manually, statistical weighting identifies what a corpus is actually about.
          </p>
          <p>
            By combining <strong>TF-IDF</strong> (rewarding terms that appear consistently in key
            sentences without appearing everywhere) and <strong>Pointwise Mutual Information (PMI)</strong>{" "}
            for adjacent word pairs, we surface both single keywords and multi-word domain phrases.
          </p>
        </>
      }
      demoSpec={
        <>
          <p>
            This demo implements an unsupervised <strong>Corpus Term &amp; Collocation Miner</strong>{" "}
            running live in your browser on every click of <strong>Run Text Miner</strong>.
          </p>
          <p>
            It computes corpus statistics (vocabulary size and lexical diversity), ranks top keywords
            by summed TF-IDF weight, extracts high-PMI bigrams, detects capitalized entity candidates
            and numeric figures, and selects the single most central sentence.
          </p>
        </>
      }
      howToRun={[
        "Click any preset corpus (9–10 lines) or edit the text box below (1 sentence per line).",
        "Click 'Run Text Miner' to execute TF-IDF, PMI, and centrality calculation on the spot.",
        "Inspect the keyword weights, bigrams, and central sentence below.",
      ]}
      demo={
        <div className="space-y-6">
          {/* Sample Selector */}
          <div className="flex flex-wrap gap-2">
            {MINING_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample(sample.id)}
                className={`px-3 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                  activeSampleId === sample.id
                    ? "bg-zinc-950 text-white border-zinc-950"
                    : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
                }`}
              >
                {sample.label}
              </button>
            ))}
          </div>

          {/* Input Textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
              <label htmlFor="mining-input">Corpus Input (one sentence/document per line)</label>
              <span>{lineCount} documents</span>
            </div>
            <textarea
              id="mining-input"
              rows={7}
              value={inputText}
              onChange={(e) => {
                setActiveSampleId("custom");
                setInputText(e.target.value);
                setOutput(null);
              }}
              className="w-full border border-zinc-300 bg-white p-3 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
              placeholder="Enter 5-10 sentences, one per line..."
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleRun}
                className="px-4 py-2 text-xs sm:text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Run Text Miner
              </button>
              <span className="text-xs font-mono text-zinc-500">
                {output
                  ? output.durationMs !== null
                    ? `Computed live in ${output.durationMs} ms`
                    : "Ready — click Run Text Miner to re-compute live"
                  : "Input loaded — click Run Text Miner to compute"}
              </span>
            </div>
          </div>

          {result ? (
            <>
              {/* Summary Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-5 border border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Documents</p>
                  <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                    {result.documentCount}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Total Tokens</p>
                  <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                    {result.totalTokens}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Unique Vocab</p>
                  <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                    {result.uniqueVocab}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Lexical Diversity</p>
                  <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                    {result.lexicalDiversity}
                  </p>
                </div>
                <div className="p-3 col-span-2 sm:col-span-1">
                  <p className="text-[11px] font-mono text-zinc-500">Avg Words/Doc</p>
                  <p className="text-lg font-mono font-semibold tabular-nums text-zinc-950">
                    {result.avgTokensPerDoc}
                  </p>
                </div>
              </div>

              {/* Keywords & Collocations */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                    Top Mined Keywords (TF-IDF)
                  </h3>
                  <div className="border border-zinc-200 overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                        <tr>
                          <th className="py-2 px-3 font-medium">Term</th>
                          <th className="py-2 px-3 font-medium">DF</th>
                          <th className="py-2 px-3 font-medium">Count</th>
                          <th className="py-2 px-3 font-medium">TF-IDF</th>
                          <th className="py-2 px-3 font-medium w-24">Weight</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {result.keywords.map((kw) => (
                          <tr key={kw.term}>
                            <td className="py-2 px-3 font-medium text-zinc-950">{kw.term}</td>
                            <td className="py-2 px-3 tabular-nums text-zinc-600">{kw.docFreq}</td>
                            <td className="py-2 px-3 tabular-nums text-zinc-600">{kw.totalCount}</td>
                            <td className="py-2 px-3 tabular-nums text-zinc-900">
                              {kw.tfidfScore.toFixed(3)}
                            </td>
                            <td className="py-2 px-3">
                              <div className="w-full h-1.5 bg-zinc-200">
                                <div
                                  className="h-1.5 bg-zinc-950"
                                  style={{ width: `${Math.round((kw.tfidfScore / maxTfidf) * 100)}%` }}
                                />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                      Mined Bigram Collocations (PMI)
                    </h3>
                    <div className="border border-zinc-200 overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                          <tr>
                            <th className="py-2 px-3 font-medium">Phrase</th>
                            <th className="py-2 px-3 font-medium">Freq</th>
                            <th className="py-2 px-3 font-medium">PMI</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                          {result.collocations.length > 0 ? (
                            result.collocations.map((col) => (
                              <tr key={col.bigram}>
                                <td className="py-2 px-3 text-zinc-950 font-medium">{col.bigram}</td>
                                <td className="py-2 px-3 tabular-nums text-zinc-600">{col.count}</td>
                                <td className="py-2 px-3 tabular-nums text-zinc-900">{col.pmi}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={3} className="py-3 px-3 text-zinc-500">
                                Enter more lines with repeated phrases to surface collocations.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-zinc-200 p-3 space-y-1.5">
                      <h4 className="text-[11px] font-mono uppercase text-zinc-500">
                        Capitalized Entities
                      </h4>
                      <p className="text-xs font-mono text-zinc-900 leading-relaxed">
                        {result.namedCandidates.length > 0
                          ? result.namedCandidates.map((n) => `${n.term} (${n.count})`).join(", ")
                          : "None detected mid-sentence"}
                      </p>
                    </div>
                    <div className="border border-zinc-200 p-3 space-y-1.5">
                      <h4 className="text-[11px] font-mono uppercase text-zinc-500">
                        Numeric Signals
                      </h4>
                      <p className="text-xs font-mono text-zinc-900 leading-relaxed">
                        {result.numericSignals.length > 0
                          ? result.numericSignals.join(", ")
                          : "None detected"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Central Sentence */}
              {result.centralSentence && (
                <div className="border border-zinc-950 p-4 space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                    <span>Most Central Sentence (Line #{result.centralSentence.index + 1})</span>
                    <span className="text-zinc-950">
                      TF-IDF Sum: {result.centralSentence.score.toFixed(3)}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-950 font-medium leading-relaxed">
                    &ldquo;{result.centralSentence.text}&rdquo;
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="border border-dashed border-zinc-300 p-6 text-center text-xs font-mono text-zinc-500">
              Input updated. Click <strong>Run Text Miner</strong> above to compute TF-IDF keywords,
              collocations, and sentence centrality live.
            </div>
          )}
        </div>
      }
      interpretation={
        result && result.keywords.length > 0 ? (
          <>
            <p>
              Across <strong>{result.documentCount}</strong> documents ({result.totalTokens} total
              tokens, <strong>{result.uniqueVocab}</strong> unique terms), the miner suppressed
              common stopwords and scored domain-bearing vocabulary.
            </p>
            <p>
              The strongest signal term is{" "}
              <code className="font-mono bg-white border border-zinc-200 px-1">
                {result.keywords[0].term}
              </code>{" "}
              (appearing in {result.keywords[0].docFreq} documents, TF-IDF{" "}
              {result.keywords[0].tfidfScore.toFixed(3)}), followed by{" "}
              {result.keywords
                .slice(1, 4)
                .map((k) => k.term)
                .join(", ")}
              .
              {result.collocations[0] && (
                <>
                  {" "}
                  Adjacent word co-occurrence surfaced{" "}
                  <code className="font-mono bg-white border border-zinc-200 px-1">
                    {result.collocations[0].bigram}
                  </code>{" "}
                  (PMI {result.collocations[0].pmi}) as the tightest multi-word phrase.
                </>
              )}
            </p>
            {result.centralSentence && (
              <p>
                Line #{result.centralSentence.index + 1} scored highest overall because it packs the
                densest concentration of high-IDF corpus terms, making it the strongest single-line
                extractive summary.
              </p>
            )}
          </>
        ) : (
          <p>
            Click <strong>Run Text Miner</strong> after loading a sample or entering your own lines
            to inspect the computed interpretation.
          </p>
        )
      }
      pythonFilename="python/01_text_mining.py"
      pythonCode={PYTHON_CODE.mining}
      nextLink={{ href: "/text-preprocessing", label: "2. Text Preprocessing" }}
    />
  );
}
