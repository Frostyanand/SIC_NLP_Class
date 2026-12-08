import analyzedJson from "@/data/analyzed_dataset.json";
import {
  classifyWithNaiveBayes,
  cosineSimilarity,
  evaluatePerplexity,
  tokenizeBasic,
  trainNaiveBayes,
  trainNGramModel,
  type LabeledExample,
  type NaiveBayesModel,
  type NGramModel,
} from "@/lib/nlp/engine";

export interface SimilarRef {
  id: string;
  score: number;
}

export interface AnalyzedReview {
  id: string;
  plugin: string;
  stars: number;
  title: string;
  body: string;
  author: string;
  date_label: string;
  source_url: string;
  lemmatized_preview: string;
  hf_sentiment: "POSITIVE" | "NEGATIVE";
  hf_sentiment_score: number;
  root_cause: string;
  root_cause_score: number;
  hidden_churn: boolean;
  kmeans_cluster: number;
  similar: SimilarRef[];
}

export interface PluginSummary {
  plugin: string;
  review_count: number;
  avg_stars: number;
  hf_negative_pct: number;
  hidden_churn_count: number;
  top_causes: { label: string; count: number; pct: number }[];
  negative_keywords: { term: string; weight: number }[];
  negative_bigrams: { bigram: string; count: number; pmi: number }[];
}

export interface AnalyzedDataset {
  metadata: {
    total_reviews: number;
    plugins: string[];
    source_site: string;
    sentiment_model: string;
    zeroshot_model: string;
  };
  stage1_preprocessing: {
    raw_token_count: number;
    clean_token_count: number;
    raw_vocab_size: number;
    clean_vocab_size: number;
    vocab_reduction_pct: number;
    samples: { id: string; plugin: string; raw: string; lemmatized: string }[];
  };
  stage2_mining: {
    global_keywords: { term: string; doc_freq: number; tfidf_sum: number }[];
    global_bigrams: { bigram: string; count: number; pmi: number }[];
  };
  stage3_representation: {
    matrix_shape: [number, number];
    non_zero_entries: number;
    sparsity_pct: number;
    kmeans_clusters: {
      cluster_id: number;
      size: number;
      keywords: string[];
      sample_review_ids: string[];
    }[];
  };
  stage4_language_modeling: {
    neg_vocab_size: number;
    neg_transitions: number;
    pos_vocab_size: number;
    pos_transitions: number;
    neg_in_domain_perplexity: number;
    neg_on_pos_perplexity: number;
    seed_comparisons: {
      seed: string;
      negative_next: { word: string; count: number; prob: number }[];
      positive_next: { word: string; count: number; prob: number }[];
    }[];
  };
  stage5_huggingface_eval: {
    evaluated_samples: number;
    accuracy_pct: number;
    confusion_matrix_labels: string[];
    confusion_matrix: number[][];
    negative_f1: number;
    positive_f1: number;
    hidden_churn_total: number;
  };
  plugin_summaries: PluginSummary[];
  reviews: AnalyzedReview[];
}

export const DATASET = analyzedJson as unknown as AnalyzedDataset;

interface TriageArtifacts {
  sentimentModel: NaiveBayesModel;
  causeModel: NaiveBayesModel;
  negLm: NGramModel;
  posLm: NGramModel;
  vocabIndex: Map<string, number>;
  idf: number[];
  docVectors: number[][];
}

let cachedArtifacts: TriageArtifacts | null = null;

function getTriageArtifacts(): TriageArtifacts {
  if (cachedArtifacts) return cachedArtifacts;

  const reviews = DATASET.reviews;
  const fullTexts = reviews.map((r) => `${r.title}. ${r.body}`);

  const sentExamples: LabeledExample[] = reviews.map((r, i) => ({
    label: r.hf_sentiment,
    text: fullTexts[i],
  }));
  const causeExamples: LabeledExample[] = reviews.map((r, i) => ({
    label: r.root_cause,
    text: fullTexts[i],
  }));

  const sentimentModel = trainNaiveBayes(sentExamples, 0.5);
  const causeModel = trainNaiveBayes(causeExamples, 0.5);

  const negCorpus = fullTexts.filter((_, i) => reviews[i].stars <= 2).join("\n");
  const posCorpus = fullTexts.filter((_, i) => reviews[i].stars >= 4).join("\n");
  const negLm = trainNGramModel(negCorpus, 2, 0.5);
  const posLm = trainNGramModel(posCorpus, 2, 0.5);

  const docTokens = fullTexts.map((t) => tokenizeBasic(t, true));
  const dfMap = new Map<string, number>();
  for (const toks of docTokens) {
    for (const t of new Set(toks)) {
      dfMap.set(t, (dfMap.get(t) ?? 0) + 1);
    }
  }
  const vocab = Array.from(dfMap.keys()).sort();
  const vocabIndex = new Map(vocab.map((t, idx) => [t, idx]));
  const N = reviews.length;
  const idf = vocab.map((t) => Math.log((N + 1) / ((dfMap.get(t) ?? 0) + 1)) + 1);

  const encode = (tokens: string[]): number[] => {
    const vec = new Array(vocab.length).fill(0);
    for (const t of tokens) {
      const idx = vocabIndex.get(t);
      if (idx !== undefined) vec[idx] += 1;
    }
    for (let i = 0; i < vec.length; i++) {
      if (vec[i] > 0) vec[i] *= idf[i];
    }
    const norm = Math.sqrt(vec.reduce((s, x) => s + x * x, 0));
    return norm > 0 ? vec.map((x) => x / norm) : vec;
  };

  const docVectors = docTokens.map(encode);

  cachedArtifacts = {
    sentimentModel,
    causeModel,
    negLm,
    posLm,
    vocabIndex,
    idf,
    docVectors,
  };
  return cachedArtifacts;
}

export function triageNewReview(text: string) {
  const art = getTriageArtifacts();
  const sentRes = classifyWithNaiveBayes(art.sentimentModel, [text])[0];
  const causeRes = classifyWithNaiveBayes(art.causeModel, [text])[0];

  const negPerp = evaluatePerplexity(art.negLm, text).perplexity;
  const posPerp = evaluatePerplexity(art.posLm, text).perplexity;

  const toks = tokenizeBasic(text, true);
  const qVec = new Array(art.idf.length).fill(0);
  for (const t of toks) {
    const idx = art.vocabIndex.get(t);
    if (idx !== undefined) qVec[idx] += 1;
  }
  for (let i = 0; i < qVec.length; i++) {
    if (qVec[i] > 0) qVec[i] *= art.idf[i];
  }
  const norm = Math.sqrt(qVec.reduce((s, x) => s + x * x, 0));
  const normQ = norm > 0 ? qVec.map((x) => x / norm) : qVec;

  const topMatches = DATASET.reviews
    .map((r, idx) => ({
      id: r.id,
      plugin: r.plugin,
      stars: r.stars,
      title: r.title,
      body: r.body,
      hf_sentiment: r.hf_sentiment,
      root_cause: r.root_cause,
      source_url: r.source_url,
      similarity: Number(cosineSimilarity(normQ, art.docVectors[idx]).toFixed(3)),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);

  return {
    tokens: toks,
    sentiment: sentRes?.predictedLabel ?? "NEGATIVE",
    sentimentProbs: sentRes?.probabilities ?? [],
    rootCause: causeRes?.predictedLabel ?? "Bug & Broken Update",
    rootCauseProbs: (causeRes?.probabilities ?? []).slice(0, 3),
    evidenceTokens: sentRes?.evidenceTokens ?? [],
    negPerplexity: negPerp,
    posPerplexity: posPerp,
    lmComparison:
      negPerp < posPerp
        ? "Closer to 1–2★ Complaint Language Model"
        : "Closer to 4–5★ Praise Language Model",
    topMatches,
  };
}
