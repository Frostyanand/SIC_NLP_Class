"use client";

import { useMemo, useState } from "react";
import { TaskPageShell } from "@/components/TaskPageShell";
import { REPRESENTATION_SAMPLES } from "@/lib/nlp/datasets";
import { splitNonEmptyLines, vectorizeCorpus } from "@/lib/nlp/engine";
import { PYTHON_CODE } from "@/lib/nlp/pythonCode";

export default function TextRepresentationPage() {
  const [activeSampleId, setActiveSampleId] = useState(REPRESENTATION_SAMPLES[0].id);
  const [sentencesText, setSentencesText] = useState(
    REPRESENTATION_SAMPLES[0].sentences.join("\n")
  );
  const [queryText, setQueryText] = useState(REPRESENTATION_SAMPLES[0].query);
  const [mode, setMode] = useState<"bow" | "tfidf">("tfidf");
  const [selectedDocIdx, setSelectedDocIdx] = useState<number>(0);

  const lines = useMemo(() => splitNonEmptyLines(sentencesText), [sentencesText]);
  const result = useMemo(
    () => vectorizeCorpus(lines, mode, queryText),
    [lines, mode, queryText]
  );

  const handleLoadSample = (id: string) => {
    const found = REPRESENTATION_SAMPLES.find((s) => s.id === id);
    if (!found) return;
    setActiveSampleId(id);
    setSentencesText(found.sentences.join("\n"));
    setQueryText(found.query);
    setSelectedDocIdx(0);
  };

  const safeSelectedIdx = Math.min(selectedDocIdx, Math.max(0, result.sentences.length - 1));
  const selectedNeighbors = useMemo(() => {
    if (result.sentences.length === 0) return [];
    return result.sentences
      .map((s, idx) => ({
        idx,
        sentence: s,
        score: result.similarityMatrix[safeSelectedIdx]?.[idx] ?? 0,
      }))
      .filter((item) => item.idx !== safeSelectedIdx)
      .sort((a, b) => b.score - a.score);
  }, [result, safeSelectedIdx]);

  return (
    <TaskPageShell
      stepNumber="03"
      title="Text Representation"
      subtitle="Mapping variable-length sentences into fixed-length numerical vectors via Bag-of-Words, TF-IDF, and Cosine Similarity."
      topicExplanation={
        <>
          <p>
            Models cannot compute dot products or angles over raw strings.{" "}
            <strong>Text Representation</strong> projects each sentence into a{" "}
            <em>|V|-dimensional vector</em> where each axis corresponds to a vocabulary word.
          </p>
          <p>
            <strong>Bag-of-Words (BoW)</strong> stores raw frequencies, whereas{" "}
            <strong>TF-IDF</strong> downweights globally common words and L2-normalizes vectors so
            that <strong>Cosine Similarity</strong> measures topic alignment cleanly regardless of
            sentence length.
          </p>
        </>
      }
      demoSpec={
        <>
          <p>
            This demo fits a vocabulary over 5–10 sentences, constructs the{" "}
            <strong>Document–Term Matrix</strong> in either BoW or TF-IDF mode, and computes the
            full <strong>N &times; N Cosine Similarity Matrix</strong>.
          </p>
          <p>
            You can also type a separate query sentence to project it into the fitted vector space
            and rank the closest matching sentences in real time.
          </p>
        </>
      }
      howToRun={[
        "Choose one of the 3 preset sentence sets or enter 5–10 sentences (one per line).",
        "Toggle between Bag-of-Words and TF-IDF weighting.",
        "Click any sentence row in the similarity table or enter a query sentence to rank matches.",
      ]}
      demo={
        <div className="space-y-6">
          {/* Sample Selector & Mode Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {REPRESENTATION_SAMPLES.map((sample) => (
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

            <div className="flex items-center border border-zinc-300 self-start shrink-0">
              <button
                type="button"
                onClick={() => setMode("bow")}
                className={`px-3 py-1.5 text-xs font-mono whitespace-nowrap cursor-pointer ${
                  mode === "bow" ? "bg-zinc-950 text-white" : "bg-white text-zinc-700"
                }`}
              >
                Bag-of-Words
              </button>
              <button
                type="button"
                onClick={() => setMode("tfidf")}
                className={`px-3 py-1.5 text-xs font-mono whitespace-nowrap cursor-pointer ${
                  mode === "tfidf" ? "bg-zinc-950 text-white" : "bg-white text-zinc-700"
                }`}
              >
                TF-IDF (L2)
              </button>
            </div>
          </div>

          {/* Sentences Input + Query Input */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                <label htmlFor="rep-sentences">Corpus Sentences (1 per line)</label>
                <span>
                  {result.sentences.length} sentences &middot; {result.vocab.length} vocab terms
                </span>
              </div>
              <textarea
                id="rep-sentences"
                rows={7}
                value={sentencesText}
                onChange={(e) => {
                  setActiveSampleId("custom");
                  setSentencesText(e.target.value);
                }}
                className="w-full border border-zinc-300 bg-white p-3 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
              />
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="rep-query" className="block text-xs font-mono text-zinc-500">
                  Query Sentence (Inference)
                </label>
                <input
                  id="rep-query"
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  className="w-full border border-zinc-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
                  placeholder="Type a sentence to match..."
                />
              </div>

              <div className="border border-zinc-200 p-3 space-y-2">
                <p className="text-[11px] font-mono uppercase text-zinc-500">
                  Top Query Matches
                </p>
                <div className="divide-y divide-zinc-100">
                  {result.queryMatches.slice(0, 4).map((m) => (
                    <div key={m.index} className="py-1.5 flex items-start justify-between gap-2 text-xs">
                      <span className="text-zinc-800 leading-snug">
                        <span className="font-mono text-zinc-400 mr-1">S{m.index + 1}</span>
                        {m.sentence}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-zinc-950 shrink-0">
                        {m.score.toFixed(3)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Document-Term Matrix */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              Document–Term Matrix (Top {result.displayVocab.length} Vocabulary Axes)
            </h3>
            <div className="border border-zinc-200 overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                  <tr>
                    <th className="py-2 px-3 font-medium">Doc</th>
                    {result.displayVocab.map((term) => (
                      <th key={term} className="py-2 px-2.5 font-medium text-right">
                        {term}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {result.matrix.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      onClick={() => setSelectedDocIdx(rIdx)}
                      className={`cursor-pointer transition-colors ${
                        safeSelectedIdx === rIdx ? "bg-zinc-100" : "hover:bg-zinc-50"
                      }`}
                    >
                      <td className="py-1.5 px-3 font-semibold text-zinc-950 whitespace-nowrap">
                        S{rIdx + 1}
                      </td>
                      {row.map((val, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-1.5 px-2.5 text-right tabular-nums ${
                            val > 0 ? "text-zinc-950 font-semibold" : "text-zinc-300"
                          }`}
                        >
                          {mode === "bow" ? val : val.toFixed(2)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Similarity Matrix + Selected Sentence Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Pairwise Cosine Similarity Matrix (Click Row to Inspect)
              </h3>
              <div className="border border-zinc-200 overflow-x-auto">
                <table className="w-full text-center text-[11px] font-mono">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                    <tr>
                      <th className="py-1.5 px-2 text-left">ID</th>
                      {result.sentences.map((_, idx) => (
                        <th key={idx} className="py-1.5 px-1.5">
                          S{idx + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {result.similarityMatrix.map((row, i) => (
                      <tr
                        key={i}
                        onClick={() => setSelectedDocIdx(i)}
                        className={`cursor-pointer ${
                          safeSelectedIdx === i ? "ring-1 ring-inset ring-zinc-950" : ""
                        }`}
                      >
                        <td className="py-1.5 px-2 text-left font-semibold text-zinc-950 bg-zinc-50">
                          S{i + 1}
                        </td>
                        {row.map((val, j) => {
                          const isDiag = i === j;
                          const bgStyle = isDiag
                            ? "bg-zinc-950 text-white"
                            : val >= 0.35
                            ? "bg-zinc-800 text-white"
                            : val >= 0.15
                            ? "bg-zinc-300 text-zinc-950"
                            : val > 0
                            ? "bg-zinc-100 text-zinc-700"
                            : "bg-white text-zinc-300";
                          return (
                            <td key={j} className={`py-1.5 px-1.5 tabular-nums ${bgStyle}`}>
                              {val.toFixed(2)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Most Similar to S{safeSelectedIdx + 1}
              </h3>
              <div className="border border-zinc-200 p-3 bg-zinc-50 text-xs font-mono text-zinc-900">
                <span className="text-zinc-500">Selected: </span>
                {result.sentences[safeSelectedIdx] ?? "—"}
              </div>
              <div className="border border-zinc-200 divide-y divide-zinc-100">
                {selectedNeighbors.slice(0, 5).map((item) => (
                  <div
                    key={item.idx}
                    className="p-2.5 flex items-start justify-between gap-3 text-xs"
                  >
                    <span className="text-zinc-800">
                      <span className="font-mono text-zinc-400 mr-1.5">S{item.idx + 1}</span>
                      {item.sentence}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-zinc-950 shrink-0">
                      {item.score.toFixed(3)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      }
      interpretation={
        result.topPairs.length > 0 ? (
          <>
            <p>
              Every sentence was projected into a <strong>{result.vocab.length}-dimensional</strong>{" "}
              vector space ({mode === "bow" ? "raw Bag-of-Words counts" : "L2-normalized TF-IDF"}).
              Most entries are zero (sparse vectors) because each short sentence only uses a handful
              of vocabulary words.
            </p>
            <p>
              The closest sentence pair in the corpus is{" "}
              <strong>
                S{result.topPairs[0].i + 1} &harr; S{result.topPairs[0].j + 1}
              </strong>{" "}
              with cosine similarity <strong>{result.topPairs[0].score.toFixed(3)}</strong>, while
              sentences from unrelated topics score near <strong>0.000</strong> because their
              vectors are orthogonal.
            </p>
            {result.queryMatches[0] && (
              <p>
                For the query sentence,{" "}
                <strong>S{result.queryMatches[0].index + 1}</strong> ranked #1 (cosine{" "}
                <strong>{result.queryMatches[0].score.toFixed(3)}</strong>): &ldquo;
                {result.queryMatches[0].sentence}&rdquo;.
              </p>
            )}
          </>
        ) : (
          <p>Enter at least two sentences to inspect vectorization and pairwise cosine similarity.</p>
        )
      }
      pythonFilename="python/03_text_representation.py"
      pythonCode={PYTHON_CODE.representation}
      prevLink={{ href: "/text-preprocessing", label: "2. Text Preprocessing" }}
      nextLink={{ href: "/language-modeling", label: "4. Language Modeling" }}
    />
  );
}
