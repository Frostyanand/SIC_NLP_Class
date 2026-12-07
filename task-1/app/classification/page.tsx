"use client";

import { useMemo, useState } from "react";
import { TaskPageShell } from "@/components/TaskPageShell";
import {
  CLASSIFICATION_SIMILARITY_SAMPLES,
  CLASSIFICATION_SUPERVISED_SAMPLES,
} from "@/lib/nlp/datasets";
import {
  classifyWithNaiveBayes,
  groupSentencesBySimilarity,
  splitNonEmptyLines,
  trainNaiveBayes,
  type LabeledExample,
} from "@/lib/nlp/engine";
import { PYTHON_CODE } from "@/lib/nlp/pythonCode";

function parseLabeledLines(text: string): LabeledExample[] {
  return splitNonEmptyLines(text)
    .map((line) => {
      const sep = line.indexOf("|");
      if (sep === -1) return null;
      return {
        label: line.slice(0, sep).trim(),
        text: line.slice(sep + 1).trim(),
      };
    })
    .filter((item): item is LabeledExample => item !== null && !!item.label && !!item.text);
}

function serializeLabeledLines(items: LabeledExample[]): string {
  return items.map((item) => `${item.label} | ${item.text}`).join("\n");
}

export default function ClassificationPage() {
  const [mode, setMode] = useState<"similarity" | "supervised">("similarity");

  // Mode A: Sentence Similarity Grouping (5-10 sentences -> clusters + most similar)
  const [simSampleId, setSimSampleId] = useState(CLASSIFICATION_SIMILARITY_SAMPLES[0].id);
  const [simSentencesText, setSimSentencesText] = useState(
    CLASSIFICATION_SIMILARITY_SAMPLES[0].sentences.join("\n")
  );
  const [clusterK, setClusterK] = useState<number>(CLASSIFICATION_SIMILARITY_SAMPLES[0].k);

  // Mode B: Supervised Naive Bayes
  const [supSampleId, setSupSampleId] = useState(CLASSIFICATION_SUPERVISED_SAMPLES[0].id);
  const [trainText, setTrainText] = useState(
    serializeLabeledLines(CLASSIFICATION_SUPERVISED_SAMPLES[0].train)
  );
  const [testText, setTestText] = useState(
    CLASSIFICATION_SUPERVISED_SAMPLES[0].testSentences.join("\n")
  );

  // Compute Mode A
  const simLines = useMemo(() => splitNonEmptyLines(simSentencesText), [simSentencesText]);
  const simResult = useMemo(
    () => groupSentencesBySimilarity(simLines, clusterK),
    [simLines, clusterK]
  );

  // Compute Mode B
  const parsedTrain = useMemo(() => parseLabeledLines(trainText), [trainText]);
  const nbModel = useMemo(() => trainNaiveBayes(parsedTrain, 1.0), [parsedTrain]);
  const testLines = useMemo(() => splitNonEmptyLines(testText), [testText]);
  const nbResults = useMemo(
    () => classifyWithNaiveBayes(nbModel, testLines),
    [nbModel, testLines]
  );

  const loadSimSample = (id: string) => {
    const found = CLASSIFICATION_SIMILARITY_SAMPLES.find((s) => s.id === id);
    if (!found) return;
    setSimSampleId(id);
    setSimSentencesText(found.sentences.join("\n"));
    setClusterK(found.k);
  };

  const loadSupSample = (id: string) => {
    const found = CLASSIFICATION_SUPERVISED_SAMPLES.find((s) => s.id === id);
    if (!found) return;
    setSupSampleId(id);
    setTrainText(serializeLabeledLines(found.train));
    setTestText(found.testSentences.join("\n"));
  };

  const flatSimPairs = useMemo(() => {
    return simResult.clusters.flatMap((c) =>
      c.members.map((m) => ({
        ...m,
        clusterId: c.clusterId,
        keywords: c.topKeywords,
      }))
    );
  }, [simResult]);

  const topSimilarPair = useMemo(() => {
    if (flatSimPairs.length === 0) return null;
    return [...flatSimPairs].sort((a, b) => b.mostSimilarScore - a.mostSimilarScore)[0];
  }, [flatSimPairs]);

  return (
    <TaskPageShell
      stepNumber="05"
      title="Text Classification"
      subtitle="Grouping similar sentences automatically via TF-IDF Cosine Similarity and classifying unseen sentences with Multinomial Naive Bayes."
      topicExplanation={
        <>
          <p>
            <strong>Text Classification</strong> assigns documents to coherent groups. When labeled
            training data is available, a supervised classifier like{" "}
            <strong>Multinomial Naive Bayes</strong> learns class priors and word likelihoods{" "}
            <code className="font-mono text-xs">P(w | class)</code> to predict categories.
          </p>
          <p>
            When sentences are unlabeled, <strong>TF-IDF Cosine Similarity &amp; K-Means</strong>{" "}
            finds each sentence&apos;s nearest neighbor and groups semantically aligned sentences
            together automatically.
          </p>
        </>
      }
      demoSpec={
        <>
          <p>
            This page provides two interactive classification workflows in one place:
          </p>
          <p>
            <strong>1. Similarity Grouping (5–10 sentences):</strong> Enter 5–10 sentences or pick
            one of three 10-sentence presets to group similar sentences into topic clusters and
            inspect each sentence&apos;s single most similar match.{" "}
            <strong>2. Supervised Naive Bayes:</strong> Train on labeled examples and classify a
            batch of test sentences with posterior probabilities and word-level evidence.
          </p>
        </>
      }
      howToRun={[
        "Switch between Cosine Similarity Grouping and Supervised Naive Bayes below.",
        "Load one of the 3 preset datasets or enter your own 5–10 sentences.",
        "Inspect assigned groups, nearest-neighbor cosine scores, or Naive Bayes class probabilities.",
      ]}
      demo={
        <div className="space-y-6">
          {/* Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 pb-4">
            <button
              type="button"
              onClick={() => setMode("similarity")}
              className={`px-3.5 py-2 text-xs font-mono border cursor-pointer transition-colors ${
                mode === "similarity"
                  ? "bg-zinc-950 text-white border-zinc-950"
                  : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
              }`}
            >
              Mode A: Cosine Similarity Grouping (5–10 Sentences)
            </button>
            <button
              type="button"
              onClick={() => setMode("supervised")}
              className={`px-3.5 py-2 text-xs font-mono border cursor-pointer transition-colors ${
                mode === "supervised"
                  ? "bg-zinc-950 text-white border-zinc-950"
                  : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
              }`}
            >
              Mode B: Supervised Multinomial Naive Bayes
            </button>
          </div>

          {mode === "similarity" ? (
            <div className="space-y-6">
              {/* Preset 10-sentence sets + K selector */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {CLASSIFICATION_SIMILARITY_SAMPLES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => loadSimSample(sample.id)}
                      className={`px-3 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                        simSampleId === sample.id
                          ? "bg-zinc-950 text-white border-zinc-950"
                          : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-mono">
                  <span className="text-zinc-500">Groups (k):</span>
                  {[2, 3, 4].map((kVal) => (
                    <button
                      key={kVal}
                      type="button"
                      onClick={() => setClusterK(kVal)}
                      className={`px-2.5 py-1 border cursor-pointer ${
                        clusterK === kVal
                          ? "bg-zinc-950 text-white border-zinc-950"
                          : "bg-white text-zinc-700 border-zinc-300"
                      }`}
                    >
                      {kVal}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5-10 Sentences Textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                  <label htmlFor="cls-sim-input">
                    Enter 5–10 Sentences (1 per line — model groups similar ones together)
                  </label>
                  <span>{simLines.length} sentences</span>
                </div>
                <textarea
                  id="cls-sim-input"
                  rows={8}
                  value={simSentencesText}
                  onChange={(e) => {
                    setSimSampleId("custom");
                    setSimSentencesText(e.target.value);
                  }}
                  className="w-full border border-zinc-300 bg-white p-3 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
                  placeholder="Enter 5 to 10 sentences, one per line..."
                />
              </div>

              {/* Cluster Groups Output */}
              <div className="space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                  Grouped Clusters &amp; Most Similar Sentence Matches
                </h3>
                <div className="divide-y divide-zinc-200 border border-zinc-200">
                  {simResult.clusters.map((cluster) => (
                    <div key={cluster.clusterId} className="p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 pb-2 border-b border-zinc-100">
                        <span className="text-xs font-mono font-semibold text-zinc-950">
                          Group {cluster.clusterId} ({cluster.members.length} sentences)
                        </span>
                        <span className="text-xs font-mono text-zinc-500">
                          Keywords: {cluster.topKeywords.join(", ") || "—"}
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {cluster.members.map((m) => (
                          <div
                            key={m.index}
                            className="pl-3 border-l-2 border-zinc-950 space-y-1"
                          >
                            <p className="text-xs sm:text-sm text-zinc-950">
                              <span className="font-mono text-zinc-400 mr-1.5">
                                S{m.index + 1}
                              </span>
                              {m.sentence}
                            </p>
                            <p className="text-xs font-mono text-zinc-500">
                              Most similar &rarr;{" "}
                              <span className="text-zinc-900 font-medium">
                                S{m.mostSimilarIndex + 1}
                              </span>{" "}
                              (cosine{" "}
                              <span className="text-zinc-950 font-semibold tabular-nums">
                                {m.mostSimilarScore.toFixed(3)}
                              </span>
                              ): &ldquo;{m.mostSimilarSentence}&rdquo;
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Supervised Sample Selector */}
              <div className="flex flex-wrap gap-2">
                {CLASSIFICATION_SUPERVISED_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => loadSupSample(sample.id)}
                    className={`px-3 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                      supSampleId === sample.id
                        ? "bg-zinc-950 text-white border-zinc-950"
                        : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
                    }`}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              {/* Training + Test Inputs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                    <label htmlFor="cls-train">Training Data (Label | Sentence)</label>
                    <span>
                      {parsedTrain.length} docs &middot; {nbModel.classes.length} classes
                    </span>
                  </div>
                  <textarea
                    id="cls-train"
                    rows={8}
                    value={trainText}
                    onChange={(e) => {
                      setSupSampleId("custom");
                      setTrainText(e.target.value);
                    }}
                    className="w-full border border-zinc-300 bg-white p-3 text-xs font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                    <label htmlFor="cls-test">Test Sentences to Classify (1 per line)</label>
                    <span>{testLines.length} sentences</span>
                  </div>
                  <textarea
                    id="cls-test"
                    rows={8}
                    value={testText}
                    onChange={(e) => setTestText(e.target.value)}
                    className="w-full border border-zinc-300 bg-white p-3 text-xs font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
                  />
                </div>
              </div>

              {/* Predictions Table */}
              <div className="space-y-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                  Naive Bayes Batch Predictions
                </h3>
                <div className="border border-zinc-200 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-50 border-b border-zinc-200 font-mono text-zinc-500">
                      <tr>
                        <th className="py-2 px-3 font-medium">Test Sentence</th>
                        <th className="py-2 px-3 font-medium">Predicted</th>
                        <th className="py-2 px-3 font-medium">Class Probabilities</th>
                        <th className="py-2 px-3 font-medium">Top Word Evidence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {nbResults.map((res, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 text-zinc-900 max-w-xs">{res.sentence}</td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-zinc-950 whitespace-nowrap">
                            {res.predictedLabel}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-zinc-600 tabular-nums whitespace-nowrap">
                            {res.probabilities
                              .map((p) => `${p.label}: ${(p.prob * 100).toFixed(1)}%`)
                              .join(" · ")}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-zinc-700">
                            {res.evidenceTokens.map((e) => e.token).join(", ") || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      }
      interpretation={
        mode === "similarity" ? (
          simResult.clusters.length > 0 ? (
            <>
              <p>
                The model converted all <strong>{simLines.length}</strong> input sentences into
                L2-normalized TF-IDF vectors and grouped them into{" "}
                <strong>{simResult.clusters.length}</strong> distinct clusters using cosine
                distance.
              </p>
              {topSimilarPair && (
                <p>
                  The strongest pairwise similarity in the current set is between{" "}
                  <strong>
                    S{topSimilarPair.index + 1} &harr; S{topSimilarPair.mostSimilarIndex + 1}
                  </strong>{" "}
                  (cosine <strong>{topSimilarPair.mostSimilarScore.toFixed(3)}</strong>), placing
                  them directly in <strong>Group {topSimilarPair.clusterId}</strong> defined by
                  keywords{" "}
                  <code className="font-mono bg-white border border-zinc-200 px-1">
                    {topSimilarPair.keywords.join(", ")}
                  </code>
                  .
                </p>
              )}
            </>
          ) : (
            <p>Enter at least two sentences above to run similarity grouping.</p>
          )
        ) : (
          <>
            <p>
              Multinomial Naive Bayes learned class priors and word log-likelihoods over{" "}
              <strong>{parsedTrain.length}</strong> labeled documents across{" "}
              <strong>{nbModel.classes.length}</strong> classes ({nbModel.classes.join(", ")}) with
              a vocabulary of <strong>{nbModel.vocabSize}</strong> tokens.
            </p>
            {nbResults[0] && (
              <p>
                For the first test sentence (&ldquo;{nbResults[0].sentence}&rdquo;), the model
                predicted <strong>{nbResults[0].predictedLabel}</strong> at{" "}
                <strong>
                  {((nbResults[0].probabilities[0]?.prob ?? 0) * 100).toFixed(1)}%
                </strong>{" "}
                confidence, driven primarily by tokens{" "}
                <code className="font-mono bg-white border border-zinc-200 px-1">
                  {nbResults[0].evidenceTokens.map((e) => e.token).join(", ")}
                </code>
                .
              </p>
            )}
          </>
        )
      }
      pythonFilename="python/05_classification.py"
      pythonCode={PYTHON_CODE.classification}
      prevLink={{ href: "/language-modeling", label: "4. Language Modeling" }}
    />
  );
}
