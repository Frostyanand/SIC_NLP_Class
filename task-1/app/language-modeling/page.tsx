"use client";

import { useState } from "react";
import { TaskPageShell } from "@/components/TaskPageShell";
import { LM_SAMPLES } from "@/lib/nlp/datasets";
import {
  evaluatePerplexity,
  generateFromLM,
  predictNextWords,
  trainNGramModel,
  type NGramModel,
  type NextWordCandidate,
  type PerplexityResult,
} from "@/lib/nlp/engine";
import { PYTHON_CODE } from "@/lib/nlp/pythonCode";

interface LMRunOutput {
  model: NGramModel;
  prediction: { contextUsed: string; candidates: NextWordCandidate[] };
  perplexityEval: PerplexityResult;
  generatedOutput: string;
  durationMs: number | null;
}

function executeLanguageModel(
  corpusText: string,
  nOrder: 2 | 3,
  alpha: number,
  prefix: string,
  testSentence: string,
  measure = true
): LMRunOutput {
  const t0 = measure && typeof performance !== "undefined" ? performance.now() : 0;
  const model = trainNGramModel(corpusText, nOrder, alpha);
  const prediction = predictNextWords(model, prefix, 7);
  const perplexityEval = evaluatePerplexity(model, testSentence);
  const t1 = measure && typeof performance !== "undefined" ? performance.now() : 0;
  return {
    model,
    prediction,
    perplexityEval,
    generatedOutput: "",
    durationMs: measure ? Number(Math.max(0.01, t1 - t0).toFixed(2)) : null,
  };
}

export default function LanguageModelingPage() {
  const [activeSampleId, setActiveSampleId] = useState(LM_SAMPLES[0].id);
  const [corpusText, setCorpusText] = useState(LM_SAMPLES[0].corpus);
  const [prefix, setPrefix] = useState(LM_SAMPLES[0].prefix);
  const [testSentence, setTestSentence] = useState(LM_SAMPLES[0].testSentence);
  const [nOrder, setNOrder] = useState<2 | 3>(3);
  const [alpha, setAlpha] = useState<number>(0.5);
  const [output, setOutput] = useState<LMRunOutput | null>(() =>
    executeLanguageModel(
      LM_SAMPLES[0].corpus,
      3,
      0.5,
      LM_SAMPLES[0].prefix,
      LM_SAMPLES[0].testSentence,
      false
    )
  );

  const handleLoadSample = (id: string) => {
    const found = LM_SAMPLES.find((s) => s.id === id);
    if (!found) return;
    setActiveSampleId(id);
    setCorpusText(found.corpus);
    setPrefix(found.prefix);
    setTestSentence(found.testSentence);
    setOutput(null);
  };

  const handleTrainAndRun = () => {
    setOutput(executeLanguageModel(corpusText, nOrder, alpha, prefix, testSentence));
  };

  const handleRunInferenceOnly = () => {
    const t0 = typeof performance !== "undefined" ? performance.now() : 0;
    const activeModel = output?.model ?? trainNGramModel(corpusText, nOrder, alpha);
    const prediction = predictNextWords(activeModel, prefix, 7);
    const perplexityEval = evaluatePerplexity(activeModel, testSentence);
    const t1 = typeof performance !== "undefined" ? performance.now() : 0;
    setOutput({
      model: activeModel,
      prediction,
      perplexityEval,
      generatedOutput: output?.generatedOutput ?? "",
      durationMs: Number(Math.max(0.01, t1 - t0).toFixed(2)),
    });
  };

  const handleGenerate = (deterministic: boolean) => {
    const activeModel = output?.model ?? trainNGramModel(corpusText, nOrder, alpha);
    const generated = generateFromLM(activeModel, prefix, 16, deterministic);
    setOutput((prev) =>
      prev
        ? { ...prev, generatedOutput: generated }
        : {
            ...executeLanguageModel(corpusText, nOrder, alpha, prefix, testSentence),
            generatedOutput: generated,
          }
    );
  };

  return (
    <TaskPageShell
      stepNumber="04"
      title="Language Modeling"
      subtitle="Estimating word-sequence probabilities using Markov N-gram models, Laplace smoothing, next-word prediction, and perplexity."
      topicExplanation={
        <>
          <p>
            A <strong>Language Model</strong> assigns a probability{" "}
            <code className="font-mono text-xs">P(w1, w2, ..., wn)</code> to any sequence of words.
            Using the Markov assumption, an <strong>N-gram model</strong> predicts the next word
            solely from the previous <code className="font-mono text-xs">N - 1</code> words.
          </p>
          <p>
            <strong>Laplace (Add-&alpha;) smoothing</strong> reserves probability mass for unseen
            contexts so perplexity never collapses to infinity. Lower <strong>Perplexity</strong>{" "}
            means the model predicts the test sentence with less surprise.
          </p>
        </>
      }
      demoSpec={
        <>
          <p>
            This demo trains an in-browser <strong>Bigram (N=2) or Trigram (N=3) Language Model</strong>{" "}
            with configurable Laplace smoothing &alpha; when you click{" "}
            <strong>Train &amp; Run Model</strong>.
          </p>
          <p>
            Once trained on the corpus, you can update the prompt prefix or test sentence and click{" "}
            <strong>Run Inference</strong> to inspect conditional next-word probabilities, token-by-token
            perplexity, and autoregressive continuations.
          </p>
        </>
      }
      howToRun={[
        "Load a preset training corpus or type your own sentences, then choose N (2 or 3) and alpha.",
        "Click 'Train & Run Model' to build the N-gram count tables and evaluate initial inference.",
        "Edit the Prompt Prefix or Test Sentence and click 'Run Inference' or 'Sample Continuation'.",
      ]}
      demo={
        <div className="space-y-6">
          {/* Sample & Hyperparameters */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {LM_SAMPLES.map((sample) => (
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

            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <div className="flex border border-zinc-300">
                <button
                  type="button"
                  onClick={() => {
                    setNOrder(2);
                    setOutput(null);
                  }}
                  className={`px-2.5 py-1 cursor-pointer ${
                    nOrder === 2 ? "bg-zinc-950 text-white" : "bg-white text-zinc-700"
                  }`}
                >
                  Bigram (N=2)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNOrder(3);
                    setOutput(null);
                  }}
                  className={`px-2.5 py-1 cursor-pointer ${
                    nOrder === 3 ? "bg-zinc-950 text-white" : "bg-white text-zinc-700"
                  }`}
                >
                  Trigram (N=3)
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-zinc-500">&alpha;:</span>
                {[0.1, 0.5, 1.0].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setAlpha(val);
                      setOutput(null);
                    }}
                    className={`px-2 py-1 border cursor-pointer ${
                      alpha === val
                        ? "bg-zinc-950 text-white border-zinc-950"
                        : "bg-white text-zinc-700 border-zinc-300"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Training Corpus */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
              <label htmlFor="lm-corpus">Training Corpus</label>
              <span>
                {output
                  ? `Vocab: ${output.model.vocabSize} · Trained N-grams: ${output.model.totalNGrams}`
                  : "Not trained on current input yet"}
              </span>
            </div>
            <textarea
              id="lm-corpus"
              rows={6}
              value={corpusText}
              onChange={(e) => {
                setActiveSampleId("custom");
                setCorpusText(e.target.value);
                setOutput(null);
              }}
              className="w-full border border-zinc-300 bg-white p-3 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleTrainAndRun}
                className="px-4 py-2 text-xs sm:text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Train &amp; Run Model
              </button>
              <span className="text-xs font-mono text-zinc-500">
                {output
                  ? output.durationMs !== null
                    ? `Trained & evaluated live in ${output.durationMs} ms`
                    : "Ready — click Train & Run Model to re-train live"
                  : "Corpus or settings changed — click Train & Run Model"}
              </span>
            </div>
          </div>

          {output ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Next-Word Prediction & Generation */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="lm-prefix" className="block text-xs font-mono text-zinc-500">
                    Prompt Prefix (Active context:{" "}
                    <code className="text-zinc-950">{output.prediction.contextUsed}</code>)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="lm-prefix"
                      type="text"
                      value={prefix}
                      onChange={(e) => setPrefix(e.target.value)}
                      className="flex-1 min-w-0 border border-zinc-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
                    />
                    <button
                      type="button"
                      onClick={handleRunInferenceOnly}
                      className="px-3 py-2 text-xs font-mono border border-zinc-950 bg-white text-zinc-950 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
                    >
                      Predict
                    </button>
                  </div>
                </div>

                <div className="border border-zinc-200 overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                      <tr>
                        <th className="py-2 px-3 font-medium">Candidate Word</th>
                        <th className="py-2 px-3 font-medium">Count</th>
                        <th className="py-2 px-3 font-medium">P(w | ctx)</th>
                        <th className="py-2 px-3 font-medium w-24">Dist</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {output.prediction.candidates.map((cand) => (
                        <tr key={cand.word}>
                          <td className="py-1.5 px-3 font-semibold text-zinc-950">{cand.word}</td>
                          <td className="py-1.5 px-3 tabular-nums text-zinc-600">{cand.count}</td>
                          <td className="py-1.5 px-3 tabular-nums text-zinc-900">
                            {(cand.probability * 100).toFixed(1)}%
                          </td>
                          <td className="py-1.5 px-3">
                            <div className="w-full h-1.5 bg-zinc-200">
                              <div
                                className="h-1.5 bg-zinc-950"
                                style={{
                                  width: `${Math.min(100, Math.round(cand.probability * 200))}%`,
                                }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleGenerate(false)}
                      className="px-3 py-1.5 text-xs font-mono bg-zinc-950 text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      Sample Continuation
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGenerate(true)}
                      className="px-3 py-1.5 text-xs font-mono border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                    >
                      Greedy Continuation
                    </button>
                  </div>
                  {output.generatedOutput && (
                    <div className="border border-zinc-950 p-3 text-xs sm:text-sm font-mono text-zinc-950 bg-zinc-50">
                      {output.generatedOutput}
                    </div>
                  )}
                </div>
              </div>

              {/* Perplexity Evaluation */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="lm-test" className="block text-xs font-mono text-zinc-500">
                    Evaluate Test Sentence Perplexity
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="lm-test"
                      type="text"
                      value={testSentence}
                      onChange={(e) => setTestSentence(e.target.value)}
                      className="flex-1 min-w-0 border border-zinc-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
                    />
                    <button
                      type="button"
                      onClick={handleRunInferenceOnly}
                      className="px-3 py-2 text-xs font-mono border border-zinc-950 bg-white text-zinc-950 hover:bg-zinc-100 whitespace-nowrap cursor-pointer"
                    >
                      Score
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 border border-zinc-200 divide-x divide-zinc-200">
                  <div className="p-3">
                    <p className="text-[11px] font-mono text-zinc-500">Sentence Perplexity</p>
                    <p className="text-xl font-mono font-semibold tabular-nums text-zinc-950">
                      {output.perplexityEval.perplexity}
                    </p>
                  </div>
                  <div className="p-3">
                    <p className="text-[11px] font-mono text-zinc-500">Avg Log Probability</p>
                    <p className="text-xl font-mono font-semibold tabular-nums text-zinc-950">
                      {output.perplexityEval.avgLogProb}
                    </p>
                  </div>
                </div>

                <div className="border border-zinc-200 overflow-x-auto max-h-64 overflow-y-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 sticky top-0">
                      <tr>
                        <th className="py-2 px-3 font-medium">Context</th>
                        <th className="py-2 px-3 font-medium">Token</th>
                        <th className="py-2 px-3 font-medium">Count</th>
                        <th className="py-2 px-3 font-medium">Prob</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {output.perplexityEval.steps.map((step, i) => (
                        <tr key={i}>
                          <td className="py-1.5 px-3 text-zinc-500">{step.context}</td>
                          <td className="py-1.5 px-3 font-semibold text-zinc-950">{step.word}</td>
                          <td className="py-1.5 px-3 tabular-nums text-zinc-600">{step.count}</td>
                          <td className="py-1.5 px-3 tabular-nums text-zinc-900">
                            {step.prob.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-zinc-300 p-6 text-center text-xs font-mono text-zinc-500">
              Click <strong>Train &amp; Run Model</strong> above to build the N-gram probability
              tables and evaluate next-word predictions and perplexity.
            </div>
          )}
        </div>
      }
      interpretation={
        output ? (
          <>
            <p>
              Trained an <strong>N={output.model.n}</strong> Markov model over{" "}
              <strong>{output.model.totalNGrams}</strong> observed transitions across a{" "}
              <strong>{output.model.vocabSize}-word</strong> vocabulary with Laplace smoothing{" "}
              <strong>&alpha;={output.model.alpha}</strong>.
            </p>
            {output.prediction.candidates[0] && (
              <p>
                Given the active context{" "}
                <code className="font-mono bg-white border border-zinc-200 px-1">
                  {output.prediction.contextUsed}
                </code>
                , the model assigns the highest next-token probability to{" "}
                <code className="font-mono bg-white border border-zinc-200 px-1">
                  {output.prediction.candidates[0].word}
                </code>{" "}
                ({(output.prediction.candidates[0].probability * 100).toFixed(1)}%).
              </p>
            )}
            <p>
              On the test sentence, the model measured perplexity{" "}
              <strong>{output.perplexityEval.perplexity}</strong>. Try typing an out-of-domain
              sentence (e.g., <em>&ldquo;purple elephants eat bananas&rdquo;</em>) and clicking{" "}
              <strong>Score</strong> to watch perplexity jump sharply as unseen transitions fall back
              to smoothed probability mass.
            </p>
          </>
        ) : (
          <p>
            Click <strong>Train &amp; Run Model</strong> to train on the selected corpus and compute
            live predictions and perplexity.
          </p>
        )
      }
      pythonFilename="python/04_language_modeling.py"
      pythonCode={PYTHON_CODE.languageModeling}
      prevLink={{ href: "/text-representation", label: "3. Text Representation" }}
      nextLink={{ href: "/classification", label: "5. Text Classification" }}
    />
  );
}
