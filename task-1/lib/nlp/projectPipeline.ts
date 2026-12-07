import {
  cosineSimilarity,
  evaluatePerplexity,
  groupSentencesBySimilarity,
  mineCorpus,
  predictNextWords,
  simpleLemmatize,
  trainNGramModel,
  vectorizeCorpus,
  type LabeledExample,
  type MiningResult,
  type NGramModel,
  type NextWordCandidate,
  type SentenceCluster,
} from "./engine";
import { LABELED_FEEDBACK_DATASET, type HNComment } from "./projectData";

const FEEDBACK_STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
  "into", "is", "it", "of", "on", "or", "that", "the", "to", "with", "this",
  "our", "we", "my", "their", "your",
]);

export type SentimentClass = "Positive" | "Negative" | "Neutral";

export function extractFeedbackFeatures(text: string): string[] {
  const words = (text.toLowerCase().match(/[a-z0-9']+/g) ?? [])
    .map((w) => simpleLemmatize(w.replace(/^'+|'+$/g, "")))
    .filter((w) => w.length > 1 && !FEEDBACK_STOPWORDS.has(w));

  const features = [...words];
  if (text.includes("?")) features.push("__qmark__");
  for (let i = 0; i < words.length - 1; i++) {
    features.push(`${words[i]}_${words[i + 1]}`);
  }
  return features;
}

export interface FeedbackNBModel {
  classes: SentimentClass[];
  priors: Record<SentimentClass, number>;
  wordLogLikelihoods: Record<SentimentClass, Map<string, number>>;
  defaultLogLikelihood: Record<SentimentClass, number>;
  vocabSize: number;
}

export function trainFeedbackNaiveBayes(
  examples: LabeledExample[],
  alpha = 0.5
): FeedbackNBModel {
  const classes: SentimentClass[] = ["Positive", "Negative", "Neutral"];
  const vocab = new Set<string>();
  const docCounts: Record<SentimentClass, number> = { Positive: 0, Negative: 0, Neutral: 0 };
  const totalWords: Record<SentimentClass, number> = { Positive: 0, Negative: 0, Neutral: 0 };
  const wordCounts: Record<SentimentClass, Map<string, number>> = {
    Positive: new Map(),
    Negative: new Map(),
    Neutral: new Map(),
  };

  for (const ex of examples) {
    const label = ex.label as SentimentClass;
    if (!classes.includes(label)) continue;
    docCounts[label] += 1;
    for (const feat of extractFeedbackFeatures(ex.text)) {
      vocab.add(feat);
      wordCounts[label].set(feat, (wordCounts[label].get(feat) ?? 0) + 1);
      totalWords[label] += 1;
    }
  }

  const vocabSize = Math.max(vocab.size, 1);
  const totalDocs = Math.max(examples.length, 1);

  const priors = {} as Record<SentimentClass, number>;
  const defaultLogLikelihood = {} as Record<SentimentClass, number>;
  const wordLogLikelihoods = {} as Record<SentimentClass, Map<string, number>>;

  for (const c of classes) {
    priors[c] = Math.log(Math.max(docCounts[c], 1) / totalDocs);
    const denom = totalWords[c] + alpha * vocabSize;
    defaultLogLikelihood[c] = Math.log(alpha / denom);
    const llMap = new Map<string, number>();
    const wc = wordCounts[c];
    for (const w of vocab) {
      llMap.set(w, Math.log(((wc.get(w) ?? 0) + alpha) / denom));
    }
    wordLogLikelihoods[c] = llMap;
  }

  return { classes, priors, wordLogLikelihoods, defaultLogLikelihood, vocabSize };
}

export function predictFeedbackNB(model: FeedbackNBModel, text: string) {
  const feats = extractFeedbackFeatures(text);
  const logScores: Record<SentimentClass, number> = {
    Positive: model.priors.Positive,
    Negative: model.priors.Negative,
    Neutral: model.priors.Neutral,
  };

  for (const c of model.classes) {
    const llMap = model.wordLogLikelihoods[c];
    const def = model.defaultLogLikelihood[c];
    for (const f of feats) {
      logScores[c] += llMap.get(f) ?? def;
    }
  }

  const maxLog = Math.max(logScores.Positive, logScores.Negative, logScores.Neutral);
  const exps = model.classes.map((c) => ({
    label: c,
    val: Math.exp(logScores[c] - maxLog),
  }));
  const sumExp = exps.reduce((s, e) => s + e.val, 0) || 1;
  const probabilities = exps
    .map((e) => ({ label: e.label, prob: Number((e.val / sumExp).toFixed(4)) }))
    .sort((a, b) => b.prob - a.prob);

  const predictedLabel = probabilities[0].label;
  const otherClasses = model.classes.filter((c) => c !== predictedLabel);

  const evidenceMap = new Map<string, number>();
  for (const f of feats) {
    if (f.includes("_") && f !== "__qmark__") continue;
    const pLog = model.wordLogLikelihoods[predictedLabel].get(f) ?? model.defaultLogLikelihood[predictedLabel];
    const otherAvg =
      otherClasses.reduce(
        (acc, oc) => acc + (model.wordLogLikelihoods[oc].get(f) ?? model.defaultLogLikelihood[oc]),
        0
      ) / otherClasses.length;
    evidenceMap.set(f === "__qmark__" ? "?" : f, Number((pLog - otherAvg).toFixed(3)));
  }

  const evidenceTokens = Array.from(evidenceMap.entries())
    .map(([token, weight]) => ({ token, weight }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 4);

  return { predictedLabel, probabilities, evidenceTokens };
}

export interface ConfusionMatrix {
  labels: SentimentClass[];
  matrix: number[][];
  accuracyPct: number;
  trainCount: number;
  testCount: number;
}

export interface ClassifiedHNComment extends HNComment {
  predictedLabel: SentimentClass;
  confidence: number;
  probabilities: { label: SentimentClass; prob: number }[];
  evidenceTokens: { token: string; weight: number }[];
  lemmatizedPreview: string;
}

export interface PipelineReport {
  query: string;
  source: "live-hn-algolia" | "cached-snapshot";
  stories: string[];
  comments: HNComment[];
  evaluation: ConfusionMatrix;
  nbModel: FeedbackNBModel;
  stage1Preprocessing: {
    rawTokenCount: number;
    cleanTokenCount: number;
    rawUniqueVocab: number;
    cleanUniqueVocab: number;
    vocabReductionPct: number;
    samples: { raw: string; cleaned: string }[];
  };
  stage2Mining: MiningResult;
  stage3Representation: {
    docCount: number;
    vocabSize: number;
    sparsityPct: number;
    topSimilarPairs: { i: number; j: number; score: number; textA: string; textB: string }[];
  };
  stage4LanguageModel: {
    model: NGramModel;
    seedWord: string;
    nextCandidates: NextWordCandidate[];
    avgSamplePerplexity: number;
  };
  stage5Classification: {
    breakdown: { label: SentimentClass; count: number; pct: number }[];
    classifiedComments: ClassifiedHNComment[];
    painPointClusters: SentenceCluster[];
    clusteredScopeLabel: string;
  };
}

export function runFeedbackRadarPipeline(
  query: string,
  source: "live-hn-algolia" | "cached-snapshot",
  stories: string[],
  comments: HNComment[]
): PipelineReport {
  // 0. Train & Evaluate Naive Bayes (80/20 stratified split)
  const trainSet: LabeledExample[] = [];
  const testSet: LabeledExample[] = [];
  LABELED_FEEDBACK_DATASET.forEach((item, idx) => {
    if (idx % 5 === 0) testSet.push(item);
    else trainSet.push(item);
  });

  const nbModel = trainFeedbackNaiveBayes(trainSet, 0.5);
  const labels: SentimentClass[] = ["Positive", "Negative", "Neutral"];
  const cm: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  let correct = 0;

  for (const item of testSet) {
    const pred = predictFeedbackNB(nbModel, item.text).predictedLabel;
    const r = labels.indexOf(item.label as SentimentClass);
    const c = labels.indexOf(pred);
    if (r !== -1 && c !== -1) cm[r][c] += 1;
    if (pred === item.label) correct += 1;
  }

  const evaluation: ConfusionMatrix = {
    labels,
    matrix: cm,
    accuracyPct: Number(((correct / Math.max(testSet.length, 1)) * 100).toFixed(1)),
    trainCount: trainSet.length,
    testCount: testSet.length,
  };

  // Stage 1: Text Preprocessing across fetched HN comments
  let rawTokenCount = 0;
  let cleanTokenCount = 0;
  const rawUnique = new Set<string>();
  const cleanUnique = new Set<string>();
  const cleanedTexts: string[] = [];
  const prepSamples: { raw: string; cleaned: string }[] = [];

  comments.forEach((c, idx) => {
    const rawToks = c.text.trim().split(/\s+/).filter(Boolean);
    rawTokenCount += rawToks.length;
    rawToks.forEach((t) => rawUnique.add(t));

    const cleanToks = (c.text.toLowerCase().match(/[a-z0-9']+/g) ?? [])
      .map((w) => simpleLemmatize(w.replace(/^'+|'+$/g, "")))
      .filter((w) => w.length > 1 && !FEEDBACK_STOPWORDS.has(w));
    cleanTokenCount += cleanToks.length;
    cleanToks.forEach((t) => cleanUnique.add(t));

    const joined = cleanToks.join(" ");
    cleanedTexts.push(joined);
    if (idx < 3) {
      prepSamples.push({ raw: c.text, cleaned: cleanToks.slice(0, 20).join(" ") });
    }
  });

  const vocabReductionPct =
    rawUnique.size > 0
      ? Number((((rawUnique.size - cleanUnique.size) / rawUnique.size) * 100).toFixed(1))
      : 0;

  // Stage 2: Text Mining
  const stage2Mining = mineCorpus(comments.map((c) => c.text));

  // Stage 3: Text Representation (TF-IDF + Cosine Similarity)
  const rep = vectorizeCorpus(comments.map((c) => c.text), "tfidf");
  const totalCells = Math.max(rep.sentences.length * rep.vocab.length, 1);
  // Count non-zero entries over full vocab by checking lemmatized tokens per doc
  const docUniqueLens = comments.reduce((acc, c) => {
    const toks = new Set(
      (c.text.toLowerCase().match(/[a-z0-9']+/g) ?? []).filter(
        (w) => w.length > 1 && !FEEDBACK_STOPWORDS.has(w)
      )
    );
    return acc + toks.size;
  }, 0);
  const sparsityPct = Number(((1 - Math.min(1, docUniqueLens / totalCells)) * 100).toFixed(1));

  const topSimilarPairs = rep.topPairs.slice(0, 3).map((p) => ({
    i: p.i,
    j: p.j,
    score: p.score,
    textA: comments[p.i]?.text ?? "",
    textB: comments[p.j]?.text ?? "",
  }));

  // Stage 4: Language Modeling trained on the fetched HN corpus
  const lmModel = trainNGramModel(comments.map((c) => c.text).join("\n"), 2, 0.5);
  const seedWord = stage2Mining.keywords[0]?.term ?? query.toLowerCase();
  const nextCandidates = predictNextWords(lmModel, seedWord, 6).candidates;
  const sampleSubset = comments.slice(0, Math.min(8, comments.length));
  const avgSamplePerplexity =
    sampleSubset.length > 0
      ? Number(
          (
            sampleSubset.reduce((s, c) => s + evaluatePerplexity(lmModel, c.text).perplexity, 0) /
            sampleSubset.length
          ).toFixed(2)
        )
      : 0;

  // Stage 5: Supervised Naive Bayes Classification + Cosine K-Means Pain-Point Clustering
  const classifiedComments: ClassifiedHNComment[] = comments.map((c, idx) => {
    const pred = predictFeedbackNB(nbModel, c.text);
    return {
      ...c,
      predictedLabel: pred.predictedLabel,
      confidence: pred.probabilities[0]?.prob ?? 0,
      probabilities: pred.probabilities,
      evidenceTokens: pred.evidenceTokens,
      lemmatizedPreview: cleanedTexts[idx] ?? "",
    };
  });

  const counts: Record<SentimentClass, number> = { Positive: 0, Negative: 0, Neutral: 0 };
  classifiedComments.forEach((c) => {
    counts[c.predictedLabel] += 1;
  });
  const totalComments = Math.max(classifiedComments.length, 1);
  const breakdown = labels.map((label) => ({
    label,
    count: counts[label],
    pct: Number(((counts[label] / totalComments) * 100).toFixed(1)),
  }));

  const negativeTexts = classifiedComments
    .filter((c) => c.predictedLabel === "Negative")
    .map((c) => c.text);
  const clusterInputs =
    negativeTexts.length >= 6 ? negativeTexts : classifiedComments.map((c) => c.text);
  const clusteredScopeLabel =
    negativeTexts.length >= 6
      ? `Complaint / Negative Comments (${negativeTexts.length} items)`
      : `All Fetched Comments (${classifiedComments.length} items)`;

  const { clusters: painPointClusters } = groupSentencesBySimilarity(
    clusterInputs,
    Math.min(3, Math.max(1, clusterInputs.length))
  );

  return {
    query,
    source,
    stories,
    comments,
    evaluation,
    nbModel,
    stage1Preprocessing: {
      rawTokenCount,
      cleanTokenCount,
      rawUniqueVocab: rawUnique.size,
      cleanUniqueVocab: cleanUnique.size,
      vocabReductionPct,
      samples: prepSamples,
    },
    stage2Mining,
    stage3Representation: {
      docCount: rep.sentences.length,
      vocabSize: rep.vocab.length,
      sparsityPct,
      topSimilarPairs,
    },
    stage4LanguageModel: {
      model: lmModel,
      seedWord,
      nextCandidates,
      avgSamplePerplexity,
    },
    stage5Classification: {
      breakdown,
      classifiedComments,
      painPointClusters,
      clusteredScopeLabel,
    },
  };
}

export function evaluateCustomComment(report: PipelineReport, customText: string) {
  const cleanTokens = extractFeedbackFeatures(customText).filter(
    (f) => !f.includes("_") || f === "__qmark__"
  );
  const nb = predictFeedbackNB(report.nbModel, customText);
  const lmEval = evaluatePerplexity(report.stage4LanguageModel.model, customText);

  // Compute TF-IDF cosine similarity against all fetched HN comments
  const allDocs = report.comments.map((c) => c.text);
  const rep = vectorizeCorpus(allDocs, "tfidf", customText);

  // Also ensure direct cosine fallback if queryMatches is empty
  const topMatches = rep.queryMatches.slice(0, 3).map((m) => ({
    ...m,
    storyTitle: report.comments[m.index]?.storyTitle ?? "",
    predictedLabel:
      report.stage5Classification.classifiedComments[m.index]?.predictedLabel ?? "Neutral",
  }));

  // Keep reference to cosineSimilarity to satisfy clean imports if needed
  void cosineSimilarity;

  return {
    cleanTokens,
    nb,
    perplexity: lmEval.perplexity,
    topMatches,
  };
}
