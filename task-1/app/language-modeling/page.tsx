"use client";

import { useMemo, useState } from "react";
import { TaskPageShell } from "@/components/TaskPageShell";
import { LM_SAMPLES } from "@/lib/nlp/datasets";
import {
  evaluatePerplexity,
  generateFromLM,
  predictNextWords,
  trainNGramModel,
} from "@/lib/nlp/engine";
import { PYTHON_CODE } from "@/lib/nlp/pythonCode";

export default function LanguageModelingPage() {
  const [activeSampleId, setActiveSampleId] = useState(LM_SAMPLES[0].id);
  const [corpusText, setCorpusText] = useState(LM_SAMPLES[0].corpus);
  const [prefix, setPrefix] = useState(LM_SAMPLES[0].prefix);
  const [testSentence, setTestSentence] = useState(LM_SAMPLES[0].testSentence);
  const [nOrder, setNOrder] = useState<2 | 3>(3);
  const [alpha, setAlpha] = useState<number>(0.5);
  const [generatedOutput, setGeneratedOutput] = useState<string>("");

  const model = useMemo(
    () => trainNGramModel(corpusText, nOrder, alpha),
    [corpusText, nOrder, alpha]
  );

  const prediction = useMemo(
    () => predictNextWords(model, prefix, 7),
    [model, prefix]
  );

  const perplexityEval = useMemo(
    () => evaluatePerplexity(model, testSentence),
    [model, testSentence]
  );

  const handleLoadSample = (id: string) => {
    const found = LM_SAMPLES.find((s) => s.id === id);
    if (!found) return;
    setActiveSampleId(id);
    setCorpusText(found.corpus);
    setPrefix(found.prefix);
    setTestSentence(found.testSentence);
    setGeneratedOutput("");
  };

  const handleGenerate = (deterministic: boolean) => {
    setGeneratedOutput(generateFromLM(model, prefix, 16, deterministic));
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
            with configurable Laplace smoothing &alpha;.
          </p>
          <p>
            Once trained on the corpus, you can inspect the exact conditional next-word probability
            distribution for any prefix, score any test sentence&apos;s perplexity token-by-token, and
            sample autoregressive text continuations.
          </p>
        </>
      }
      howToRun={[
        "Load a preset training corpus or type your own sentences.",
        "Select Bigram (N=2) or Trigram (N=3) and smoothing alpha.",
        "Edit the prompt prefix or test sentence to view live probabilities and perplexity.",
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
                  onClick={() => setNOrder(2)}
                  className={`px-2.5 py-1 cursor-pointer ${
                    nOrder === 2 ? "bg-zinc-950 text-white" : "bg-white text-zinc-700"
                  }`}
                >
                  Bigram (N=2)
                </button>
                <button
                  type="button"
                  onClick={() => setNOrder(3)}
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
                    onClick={() => setAlpha(val)}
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
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
              <label htmlFor="lm-corpus">Training Corpus</label>
              <span>
                Vocab: {model.vocabSize} &middot; Trained N-grams: {model.totalNGrams}
              </span>
            </div>
            <textarea
              id="lm-corpus"
              rows={6}
              value={corpusText}
              onChange={(e) => {
                setActiveSampleId("custom");
                setCorpusText(e.target.value);
              }}
              className="w-full border border-zinc-300 bg-white p-3 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
            />
          </div>

          {/* Inference Split: Next Word + Generation | Perplexity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Next-Word Prediction & Generation */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="lm-prefix" className="block text-xs font-mono text-zinc-500">
                  Prompt Prefix (Active context:{" "}
                  <code className="text-zinc-950">{prediction.contextUsed}</code>)
                </label>
                <input
                  id="lm-prefix"
                  type="text"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value)}
                  className="w-full border border-zinc-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
                />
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
                    {prediction.candidates.map((cand) => (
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
                {generatedOutput && (
                  <div className="border border-zinc-950 p-3 text-xs sm:text-sm font-mono text-zinc-950 bg-zinc-50">
                    {generatedOutput}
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
                <input
                  id="lm-test"
                  type="text"
                  value={testSentence}
                  onChange={(e) => setTestSentence(e.target.value)}
                  className="w-full border border-zinc-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-zinc-900 focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div className="grid grid-cols-2 border border-zinc-200 divide-x divide-zinc-200">
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Sentence Perplexity</p>
                  <p className="text-xl font-mono font-semibold tabular-nums text-zinc-950">
                    {perplexityEval.perplexity}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[11px] font-mono text-zinc-500">Avg Log Probability</p>
                  <p className="text-xl font-mono font-semibold tabular-nums text-zinc-950">
                    {perplexityEval.avgLogProb}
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
                    {perplexityEval.steps.map((step, i) => (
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
        </div>
      }
      interpretation={
        <>
          <p>
            Trained an <strong>N={nOrder}</strong> Markov model over{" "}
            <strong>{model.totalNGrams}</strong> observed transitions across a{" "}
            <strong>{model.vocabSize}-word</strong> vocabulary with Laplace smoothing{" "}
            <strong>&alpha;={alpha}</strong>.
          </p>
          {prediction.candidates[0] && (
            <p>
              Given the active context{" "}
              <code className="font-mono bg-white border border-zinc-200 px-1">
                {prediction.contextUsed}
              </code>
              , the model assigns the highest next-token probability to{" "}
              <code className="font-mono bg-white border border-zinc-200 px-1">
                {prediction.candidates[0].word}
              </code>{" "}
              ({(prediction.candidates[0].probability * 100).toFixed(1)}%).
            </p>
          )}
          <p>
            On the test sentence, the model measured perplexity{" "}
            <strong>{perplexityEval.perplexity}</strong>. Try typing an out-of-domain sentence (e.g.,{" "}
            <em>&ldquo;purple elephants eat bananas&rdquo;</em>) to watch perplexity jump sharply as
            each unseen transition falls back to smoothed probability mass.
          </p>
        </>
      }
      pythonFilename="python/04_language_modeling.py"
      pythonCode={PYTHON_CODE.languageModeling}
      prevLink={{ href: "/text-representation", label: "3. Text Representation" }}
      nextLink={{ href: "/classification", label: "5. Text Classification" }}
    />
  );
}
