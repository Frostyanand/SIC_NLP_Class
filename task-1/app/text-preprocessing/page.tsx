"use client";

import { useState } from "react";
import { TaskPageShell } from "@/components/TaskPageShell";
import { PREPROCESSING_SAMPLES } from "@/lib/nlp/datasets";
import { preprocessText, type PreprocessOptions, type PreprocessResult } from "@/lib/nlp/engine";
import { PYTHON_CODE } from "@/lib/nlp/pythonCode";

function executePreprocess(
  text: string,
  options: PreprocessOptions,
  measure = true
): { result: PreprocessResult; durationMs: number | null } {
  const t0 = measure && typeof performance !== "undefined" ? performance.now() : 0;
  const result = preprocessText(text, options);
  const t1 = measure && typeof performance !== "undefined" ? performance.now() : 0;
  return {
    result,
    durationMs: measure ? Number(Math.max(0.01, t1 - t0).toFixed(2)) : null,
  };
}

export default function TextPreprocessingPage() {
  const [activeSampleId, setActiveSampleId] = useState(PREPROCESSING_SAMPLES[0].id);
  const [inputText, setInputText] = useState(PREPROCESSING_SAMPLES[0].text);
  const [lowercase, setLowercase] = useState(true);
  const [stripPunctuation, setStripPunctuation] = useState(true);
  const [removeStopwords, setRemoveStopwords] = useState(true);
  const [mode, setMode] = useState<"none" | "stem" | "lemma">("lemma");
  const [output, setOutput] = useState<{
    result: PreprocessResult;
    durationMs: number | null;
  } | null>(() =>
    executePreprocess(
      PREPROCESSING_SAMPLES[0].text,
      {
        lowercase: true,
        stripPunctuation: true,
        removeStopwords: true,
        mode: "lemma",
      },
      false
    )
  );

  const result = output?.result ?? null;

  const handleLoadSample = (id: string) => {
    const found = PREPROCESSING_SAMPLES.find((s) => s.id === id);
    if (!found) return;
    setActiveSampleId(id);
    setInputText(found.text);
    setOutput(null);
  };

  const handleRun = () => {
    setOutput(
      executePreprocess(inputText, {
        lowercase,
        stripPunctuation,
        removeStopwords,
        mode,
      })
    );
  };

  return (
    <TaskPageShell
      stepNumber="02"
      title="Text Preprocessing"
      subtitle="Cleaning noisy human text into canonical, low-sparsity tokens through normalization, stopword filtering, stemming, and lemmatization."
      topicExplanation={
        <>
          <p>
            Raw text contains casing differences, punctuation, URLs, HTML tags, emojis, and
            inflected forms (<em>running</em>, <em>runs</em>, <em>ran</em>). Without normalization,
            a downstream model treats each variant as an unrelated dimension.
          </p>
          <p>
            <strong>Stemming</strong> chops suffixes heuristically (fast, sometimes crude), whereas{" "}
            <strong>Lemmatization</strong> maps inflected words back to valid dictionary base forms
            (<em>ran &rarr; run</em>, <em>studies &rarr; study</em>).
          </p>
        </>
      }
      demoSpec={
        <>
          <p>
            This workbench implements a toggleable <strong>5-Stage Normalization Pipeline</strong>.
            Choose your flags and click <strong>Run Preprocessing</strong> to watch raw tokens
            transform live into the final vocabulary.
          </p>
          <p>
            It displays every intermediate pipeline snapshot plus a per-token audit table showing
            which tokens were normalized, stemmed/lemmatized, or dropped as noise/stopwords.
          </p>
        </>
      }
      howToRun={[
        "Pick a sample text or paste noisy text with URLs, punctuation, and varied verb forms.",
        "Toggle Lowercase, Punctuation Removal, Stopwords, and Stemming vs. Lemmatization.",
        "Click 'Run Preprocessing' to compute the pipeline stages and vocabulary reduction.",
      ]}
      demo={
        <div className="space-y-6">
          {/* Sample Selector */}
          <div className="flex flex-wrap gap-2">
            {PREPROCESSING_SAMPLES.map((sample) => (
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

          {/* Pipeline Controls */}
          <div className="border border-zinc-200 p-4 space-y-4 bg-zinc-50">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lowercase}
                  onChange={(e) => {
                    setLowercase(e.target.checked);
                    setOutput(null);
                  }}
                  className="accent-zinc-950"
                />
                <span>Lowercase</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stripPunctuation}
                  onChange={(e) => {
                    setStripPunctuation(e.target.checked);
                    setOutput(null);
                  }}
                  className="accent-zinc-950"
                />
                <span>Strip Punctuation &amp; Digits</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeStopwords}
                  onChange={(e) => {
                    setRemoveStopwords(e.target.checked);
                    setOutput(null);
                  }}
                  className="accent-zinc-950"
                />
                <span>Remove Stopwords</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono pt-2 border-t border-zinc-200">
              <span className="text-zinc-500 mr-2">Morphology Mode:</span>
              {(
                [
                  { id: "none", label: "None" },
                  { id: "stem", label: "Porter Stemming" },
                  { id: "lemma", label: "Lemmatization" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setMode(opt.id);
                    setOutput(null);
                  }}
                  className={`px-2.5 py-1 border cursor-pointer ${
                    mode === opt.id
                      ? "bg-zinc-950 text-white border-zinc-950"
                      : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Raw Input */}
          <div className="space-y-2">
            <label htmlFor="prep-input" className="block text-xs font-mono text-zinc-500">
              Raw Input Text
            </label>
            <textarea
              id="prep-input"
              rows={5}
              value={inputText}
              onChange={(e) => {
                setActiveSampleId("custom");
                setInputText(e.target.value);
                setOutput(null);
              }}
              className="w-full border border-zinc-300 bg-white p-3 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleRun}
                className="px-4 py-2 text-xs sm:text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Run Preprocessing
              </button>
              <span className="text-xs font-mono text-zinc-500">
                {output
                  ? output.durationMs !== null
                    ? `Computed live in ${output.durationMs} ms`
                    : "Ready — click Run Preprocessing to re-compute live"
                  : "Settings or text changed — click Run Preprocessing"}
              </span>
            </div>
          </div>

          {result ? (
            <>
              {/* Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Raw Tokens</p>
                  <p className="text-lg font-mono font-semibold tabular-nums">
                    {result.rawTokenCount}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Final Tokens</p>
                  <p className="text-lg font-mono font-semibold tabular-nums">
                    {result.finalTokenCount}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Unique Vocab</p>
                  <p className="text-lg font-mono font-semibold tabular-nums">
                    {result.rawUniqueCount} &rarr; {result.finalUniqueCount}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Vocab Reduction</p>
                  <p className="text-lg font-mono font-semibold tabular-nums">
                    {result.vocabReductionPct}%
                  </p>
                </div>
              </div>

              {/* Stage-by-Stage Trace */}
              <div className="space-y-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                  Stage-by-Stage Pipeline Output
                </h3>
                <div className="divide-y divide-zinc-200 border border-zinc-200">
                  {result.stages.map((stage) => (
                    <div key={stage.label} className="p-3 space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-semibold text-zinc-950">{stage.label}</span>
                        <span className="text-zinc-500 tabular-nums">{stage.tokenCount} tokens</span>
                      </div>
                      <p className="text-xs font-mono text-zinc-700 break-words leading-relaxed">
                        {stage.preview || "(empty)"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Per-Token Audit Table */}
              <div className="space-y-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                  Token Transformation Audit
                </h3>
                <div className="border border-zinc-200 overflow-x-auto max-h-80 overflow-y-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 sticky top-0">
                      <tr>
                        <th className="py-2 px-3 font-medium">Raw Token</th>
                        <th className="py-2 px-3 font-medium">Cleaned</th>
                        <th className="py-2 px-3 font-medium">Final Output</th>
                        <th className="py-2 px-3 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {result.tokenTable.map((row, idx) => (
                        <tr
                          key={`${row.raw}-${idx}`}
                          className={
                            row.droppedReason ? "text-zinc-400 bg-zinc-50/50" : "text-zinc-900"
                          }
                        >
                          <td className="py-1.5 px-3">{row.raw}</td>
                          <td className="py-1.5 px-3">{row.normalized || "—"}</td>
                          <td className="py-1.5 px-3 font-semibold">{row.finalForm || "—"}</td>
                          <td className="py-1.5 px-3">
                            {row.droppedReason ? `dropped (${row.droppedReason})` : "kept"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="border border-dashed border-zinc-300 p-6 text-center text-xs font-mono text-zinc-500">
              Click <strong>Run Preprocessing</strong> above to execute the normalization pipeline on
              the current text and flags.
            </div>
          )}
        </div>
      }
      interpretation={
        result ? (
          <>
            <p>
              Starting from <strong>{result.rawTokenCount}</strong> whitespace tokens (
              {result.rawUniqueCount} unique forms), the active pipeline reduced the output to{" "}
              <strong>{result.finalTokenCount}</strong> tokens and{" "}
              <strong>{result.finalUniqueCount}</strong> unique vocabulary entries — a{" "}
              <strong>{result.vocabReductionPct}%</strong> reduction in vocabulary sparsity.
            </p>
            <p>
              Notice how switching between <strong>Porter Stemming</strong> and{" "}
              <strong>Lemmatization</strong> changes inflected words: stemming trims suffixes
              mechanically (sometimes producing truncated stems), while lemmatization preserves real
              dictionary words like <em>run</em> and <em>study</em>.
            </p>
          </>
        ) : (
          <p>
            Click <strong>Run Preprocessing</strong> to generate the live normalization trace and
            interpretation.
          </p>
        )
      }
      pythonFilename="python/02_text_preprocessing.py"
      pythonCode={PYTHON_CODE.preprocessing}
      prevLink={{ href: "/text-mining", label: "1. Text Mining" }}
      nextLink={{ href: "/text-representation", label: "3. Text Representation" }}
    />
  );
}
