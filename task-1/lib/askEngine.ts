import rawJson from "@/data/raw_scraped_reviews.json";
import { DATASET, triageNewReview, type AnalyzedReview } from "@/lib/data";
import {
  cosineSimilarity,
  evaluatePerplexity,
  groupSentencesBySimilarity,
  mineCorpus,
  predictNextWords,
  preprocessText,
  splitNonEmptyLines,
  tokenizeBasic,
  trainNGramModel,
} from "@/lib/nlp/engine";

interface RawReview {
  id: string;
  plugin: string;
  plugin_slug: string;
  stars: number;
  title: string;
  body: string;
  author: string;
  date_label: string;
  source_url: string;
  listing_url: string;
}

const RAW_REVIEWS = rawJson as RawReview[];

const PLUGIN_ALIASES: Record<string, string> = {
  woocommerce: "WooCommerce",
  woo: "WooCommerce",
  elementor: "Elementor",
  yoast: "Yoast SEO",
  seo: "Yoast SEO",
  wordfence: "Wordfence",
};

const STOP_QUERY_WORDS = new Set([
  "why", "what", "how", "when", "where", "which", "who", "are", "is", "do",
  "does", "users", "people", "saying", "about", "with", "for", "the", "and",
  "after", "most", "top", "complaints", "issues", "problems", "reviews",
  "happy", "unhappy", "plugin", "plugins", "wordpress", "worth", "good", "bad",
]);

export interface AskResponse {
  query: string;
  scopedPlugin: string;
  summary: string;
  matchedCount: number;
  sentimentBreakdown: { negativePct: number; positivePct: number; avgStars: number };
  topDrivers: { label: string; count: number; pct: number }[];
  keyThemes: string[];
  queryClassification: {
    sentiment: string;
    rootCause: string;
    confidencePct: number;
  };
  evidenceReviews: {
    id: string;
    plugin: string;
    stars: number;
    title: string;
    body: string;
    sentiment: string;
    rootCause: string;
    sourceUrl: string;
    relevance: number;
  }[];
}

export function answerProductQuestion(query: string, pluginFilter = "All"): AskResponse {
  const lowerQ = query.toLowerCase();

  // Auto-detect plugin if user selected "All" and named one in their question
  let scopedPlugin = pluginFilter;
  if (scopedPlugin === "All") {
    for (const [alias, canonical] of Object.entries(PLUGIN_ALIASES)) {
      if (lowerQ.includes(alias)) {
        scopedPlugin = canonical;
        break;
      }
    }
  }

  const pool: AnalyzedReview[] =
    scopedPlugin === "All"
      ? DATASET.reviews
      : DATASET.reviews.filter((r) => r.plugin === scopedPlugin);

  // Build TF-IDF space over the scoped pool
  const docs = pool.map((r) => `${r.title}. ${r.body}`);
  const docTokens = docs.map((d) => tokenizeBasic(d, true));
  const dfMap = new Map<string, number>();
  for (const toks of docTokens) {
    for (const t of new Set(toks)) dfMap.set(t, (dfMap.get(t) ?? 0) + 1);
  }
  const vocab = Array.from(dfMap.keys()).sort();
  const vocabIdx = new Map(vocab.map((t, i) => [t, i]));
  const N = pool.length;
  const idf = vocab.map((t) => Math.log((N + 1) / ((dfMap.get(t) ?? 0) + 1)) + 1);

  const encode = (toks: string[]): number[] => {
    const v = new Array(vocab.length).fill(0);
    for (const t of toks) {
      const idx = vocabIdx.get(t);
      if (idx !== undefined) v[idx] += 1;
    }
    for (let i = 0; i < v.length; i++) if (v[i] > 0) v[i] *= idf[i];
    const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
    return norm > 0 ? v.map((x) => x / norm) : v;
  };

  // Query intent bias (if asking about bugs, pricing, speed, support, or negative)
  const qTokens = tokenizeBasic(query, true).filter((t) => !STOP_QUERY_WORDS.has(t));
  const wantsNegative =
    /\b(unhappy|complain|complaint|complaints|break|breaks|broken|bug|bugs|slow|bloat|issue|issues|problem|problems|fail|error|worst|bad|hate|frustrat|churn|pricing|paywall|expensive|support)\b/i.test(
      query
    );
  const wantsPositive = /\b(like|love|best|praise|great|pros|strength|recommend)\b/i.test(query);

  const qVec = encode(qTokens.length > 0 ? qTokens : tokenizeBasic(query, true));

  const scored = pool.map((r, idx) => {
    let sim = cosineSimilarity(qVec, encode(docTokens[idx]));
    if (wantsNegative && r.hf_sentiment === "NEGATIVE") sim += 0.08;
    if (wantsPositive && r.hf_sentiment === "POSITIVE") sim += 0.08;
    return { review: r, sim };
  });

  scored.sort((a, b) => b.sim - a.sim);

  // Relevant slice: top items with positive similarity (or top 25 in scope if broad question)
  const strongMatches = scored.filter((s) => s.sim > 0.09);
  const analysisSlice = (
    strongMatches.length >= 6 ? strongMatches.slice(0, 25) : scored.slice(0, 25)
  ).map((s) => s.review);

  const negCount = analysisSlice.filter((r) => r.hf_sentiment === "NEGATIVE").length;
  const posCount = analysisSlice.length - negCount;
  const negativePct = Number(((negCount / Math.max(analysisSlice.length, 1)) * 100).toFixed(1));
  const positivePct = Number(((posCount / Math.max(analysisSlice.length, 1)) * 100).toFixed(1));
  const avgStars = Number(
    (
      analysisSlice.reduce((sum, r) => sum + r.stars, 0) / Math.max(analysisSlice.length, 1)
    ).toFixed(2)
  );

  const causeCounts = new Map<string, number>();
  for (const r of analysisSlice) {
    causeCounts.set(r.root_cause, (causeCounts.get(r.root_cause) ?? 0) + 1);
  }
  const topDrivers = Array.from(causeCounts.entries())
    .map(([label, count]) => ({
      label,
      count,
      pct: Number(((count / Math.max(analysisSlice.length, 1)) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.count - a.count);

  const mined = mineCorpus(analysisSlice.map((r) => `${r.title}. ${r.body}`));
  const keyThemes =
    mined.collocations.length > 0
      ? mined.collocations.slice(0, 5).map((c) => c.bigram)
      : mined.keywords.slice(0, 5).map((k) => k.term);

  const triage = triageNewReview(query);

  const scopeLabel = scopedPlugin === "All" ? "all 4 plugins" : scopedPlugin;
  const topDriver = topDrivers.find((d) => d.label !== "Feature Praise") ?? topDrivers[0];
  const secondDriver = topDrivers.filter((d) => d.label !== topDriver?.label)[0];

  const summary =
    `Across the ${analysisSlice.length} closest matching reviews for ${scopeLabel} (out of ${pool.length} scraped), ` +
    `${negativePct}% carry negative sentiment and ${positivePct}% are positive (average ${avgStars}★). ` +
    (topDriver
      ? `The primary driver is ${topDriver.label} (${topDriver.pct}%)${
          secondDriver ? `, followed by ${secondDriver.label} (${secondDriver.pct}%)` : ""
        }. `
      : "") +
    (keyThemes.length > 0
      ? `Recurring phrases mentioned by users include ${keyThemes.slice(0, 3).join(", ")}.`
      : "");

  return {
    query,
    scopedPlugin,
    summary,
    matchedCount: analysisSlice.length,
    sentimentBreakdown: { negativePct, positivePct, avgStars },
    topDrivers: topDrivers.slice(0, 4),
    keyThemes,
    queryClassification: {
      sentiment: triage.sentiment,
      rootCause: triage.rootCause,
      confidencePct: Number(((triage.sentimentProbs[0]?.prob ?? 0) * 100).toFixed(1)),
    },
    evidenceReviews: scored.slice(0, 5).map(({ review, sim }) => ({
      id: review.id,
      plugin: review.plugin,
      stars: review.stars,
      title: review.title,
      body: review.body,
      sentiment: review.hf_sentiment,
      rootCause: review.root_cause,
      sourceUrl: review.source_url,
      relevance: Number(Math.min(1, Math.max(0, sim)).toFixed(3)),
    })),
  };
}

export function runLivePipelineOnScraped() {
  const t0 = performance.now();
  const docs = RAW_REVIEWS.map((r) => `${r.title}. ${r.body}`);

  // Stage 1: Preprocessing live across all 600 raw scraped docs
  const joinedAll = docs.join("\n");
  const prep = preprocessText(joinedAll, {
    lowercase: true,
    stripPunctuation: true,
    removeStopwords: true,
    mode: "lemma",
  });

  const samplePreviews = [0, 150, 300, 450]
    .filter((i) => i < RAW_REVIEWS.length)
    .map((i) => {
      const single = preprocessText(docs[i], {
        lowercase: true,
        stripPunctuation: true,
        removeStopwords: true,
        mode: "lemma",
      });
      return {
        id: RAW_REVIEWS[i].id,
        plugin: RAW_REVIEWS[i].plugin,
        stars: RAW_REVIEWS[i].stars,
        raw: docs[i].slice(0, 200),
        preprocessed: single.finalTokens.slice(0, 22).join(" "),
      };
    });

  // Stage 2: Text Mining live across all 600 scraped docs
  const mined = mineCorpus(docs);

  // Stage 3: Text Representation & Clustering (sample 60 representative docs for fast live K-Means + full vocab metrics)
  const docTokens = docs.map((d) => tokenizeBasic(d, true));
  const vocabSet = new Set<string>();
  let nnz = 0;
  for (const toks of docTokens) {
    const uniq = new Set(toks);
    nnz += uniq.size;
    for (const t of uniq) vocabSet.add(t);
  }
  const sparsityPct = Number(
    ((1 - nnz / Math.max(docs.length * vocabSet.size, 1)) * 100).toFixed(2)
  );
  const { clusters } = groupSentencesBySimilarity(
    splitNonEmptyLines(docs.slice(0, 80).join("\n")),
    4
  );

  // Stage 4: Contrastive Bigram Language Modeling (1-2★ Negative vs 4-5★ Positive)
  const negCorpus = docs.filter((_, i) => RAW_REVIEWS[i].stars <= 2).join("\n");
  const posCorpus = docs.filter((_, i) => RAW_REVIEWS[i].stars >= 4).join("\n");
  const negLm = trainNGramModel(negCorpus, 2, 0.5);
  const posLm = trainNGramModel(posCorpus, 2, 0.5);

  const seedWords = ["support", "update", "version", "plugin", "free"];
  const seedComparisons = seedWords.map((seed) => ({
    seed,
    negativeNext: predictNextWords(negLm, seed, 4),
    positiveNext: predictNextWords(posLm, seed, 4),
  }));

  const negSamples = docs.filter((_, i) => RAW_REVIEWS[i].stars <= 2).slice(0, 20);
  const posSamples = docs.filter((_, i) => RAW_REVIEWS[i].stars >= 4).slice(0, 20);
  const negInDomainPerplexity = Number(
    (
      negSamples.reduce((s, d) => s + evaluatePerplexity(negLm, d).perplexity, 0) /
      Math.max(negSamples.length, 1)
    ).toFixed(2)
  );
  const negOnPosPerplexity = Number(
    (
      posSamples.reduce((s, d) => s + evaluatePerplexity(negLm, d).perplexity, 0) /
      Math.max(posSamples.length, 1)
    ).toFixed(2)
  );

  const t1 = performance.now();

  // Stage 5: Exact Model Inputs Fed into Pretrained Hugging Face Models + Model Outputs
  const modelFeedSamples = [0, 25, 160, 315, 470, 520]
    .filter((i) => i < DATASET.reviews.length)
    .map((i) => {
      const r = DATASET.reviews[i];
      return {
        id: r.id,
        plugin: r.plugin,
        stars: r.stars,
        modelInput: `${r.title}. ${r.body}`.slice(0, 180),
        preprocessedTokens: r.lemmatized_preview,
        hfSentiment: r.hf_sentiment,
        hfSentimentScore: r.hf_sentiment_score,
        hfRootCause: r.root_cause,
        hfRootCauseScore: r.root_cause_score,
        hiddenChurn: r.hidden_churn,
        sourceUrl: r.source_url,
      };
    });

  return {
    durationMs: Number(Math.max(0.1, t1 - t0).toFixed(1)),
    totalScraped: RAW_REVIEWS.length,
    stage1: {
      rawTokenCount: prep.rawTokenCount,
      cleanTokenCount: prep.finalTokenCount,
      rawUniqueCount: prep.rawUniqueCount,
      cleanUniqueCount: prep.finalUniqueCount,
      vocabReductionPct: prep.vocabReductionPct,
      samples: samplePreviews,
    },
    stage2: {
      keywords: mined.keywords.slice(0, 10),
      collocations: mined.collocations.slice(0, 8),
    },
    stage3: {
      matrixShape: [docs.length, vocabSet.size],
      nonZeroEntries: nnz,
      sparsityPct,
      sampleClusters: clusters.map((c) => ({
        clusterId: c.clusterId,
        size: c.members.length,
        keywords: c.topKeywords,
      })),
    },
    stage4: {
      negVocabSize: negLm.vocabSize,
      negTransitions: negLm.totalNGrams,
      posVocabSize: posLm.vocabSize,
      posTransitions: posLm.totalNGrams,
      negInDomainPerplexity,
      negOnPosPerplexity,
      seedComparisons,
    },
    stage5ModelFeed: {
      sentimentModel: DATASET.metadata.sentiment_model,
      zeroshotModel: DATASET.metadata.zeroshot_model,
      evaluation: DATASET.stage5_huggingface_eval,
      pluginSummaries: DATASET.plugin_summaries,
      feedSamples: modelFeedSamples,
    },
  };
}

export function traceSingleReviewPipeline(text: string, stars?: number) {
  const t0 = performance.now();

  // Stage 1: Step-by-step preprocessing trace on the user's comment
  const prep = preprocessText(text, {
    lowercase: true,
    stripPunctuation: true,
    removeStopwords: true,
    mode: "lemma",
  });

  // Stage 2 & 3: TF-IDF coordinates against the 600-review corpus vocabulary
  const docs = DATASET.reviews.map((r) => `${r.title}. ${r.body}`);
  const docTokens = docs.map((d) => tokenizeBasic(d, true));
  const dfMap = new Map<string, number>();
  for (const toks of docTokens) {
    for (const t of new Set(toks)) {
      dfMap.set(t, (dfMap.get(t) ?? 0) + 1);
    }
  }
  const N = docs.length;
  const inputTokens = tokenizeBasic(text, true);
  const inputCounts = new Map<string, number>();
  for (const t of inputTokens) {
    inputCounts.set(t, (inputCounts.get(t) ?? 0) + 1);
  }

  const rawWeights: { term: string; tf: number; idf: number; weight: number; inCorpusDocs: number }[] = [];
  let normSq = 0;
  for (const [term, tf] of inputCounts.entries()) {
    const df = dfMap.get(term) ?? 0;
    const idf = Math.log((N + 1) / (df + 1)) + 1;
    const rawW = tf * idf;
    normSq += rawW * rawW;
    rawWeights.push({ term, tf, idf: Number(idf.toFixed(3)), weight: rawW, inCorpusDocs: df });
  }
  const l2Norm = Math.sqrt(normSq) || 1;
  const tfidfFeatures = rawWeights
    .map((item) => ({
      ...item,
      weight: Number((item.weight / l2Norm).toFixed(4)),
    }))
    .sort((a, b) => b.weight - a.weight);

  // Stage 4: Contrastive Negative (1-2★) vs Positive (4-5★) Language Model scoring
  const negCorpus = docs.filter((_, i) => DATASET.reviews[i].stars <= 2).join("\n");
  const posCorpus = docs.filter((_, i) => DATASET.reviews[i].stars >= 4).join("\n");
  const negLm = trainNGramModel(negCorpus, 2, 0.5);
  const posLm = trainNGramModel(posCorpus, 2, 0.5);
  const negEval = evaluatePerplexity(negLm, text);
  const posEval = evaluatePerplexity(posLm, text);

  // Stage 5: Model inference (trained on the 600 HF-DistilBERT-labeled reviews) + Cosine top matches
  const triage = triageNewReview(text);
  const topSentProb = triage.sentimentProbs[0]?.prob ?? 0;
  const hiddenChurnDetected = Boolean(
    stars !== undefined &&
      stars >= 3 &&
      triage.sentiment === "NEGATIVE" &&
      topSentProb >= 0.85
  );

  const t1 = performance.now();

  return {
    durationMs: Number(Math.max(0.1, t1 - t0).toFixed(2)),
    rawInput: text,
    stars: stars ?? null,
    stage1Preprocessing: {
      stages: prep.stages,
      tokenTable: prep.tokenTable,
      rawTokenCount: prep.rawTokenCount,
      finalTokenCount: prep.finalTokenCount,
      vocabReductionPct: prep.vocabReductionPct,
      finalTokens: prep.finalTokens,
    },
    stage2And3Representation: {
      corpusVocabSize: dfMap.size,
      activeVectorDimensions: tfidfFeatures.length,
      tfidfFeatures,
      topSimilarReviews: triage.topMatches,
    },
    stage4LanguageModeling: {
      negPerplexity: negEval.perplexity,
      posPerplexity: posEval.perplexity,
      verdict:
        negEval.perplexity < posEval.perplexity
          ? "Closer to 1–2★ Complaint Language Model"
          : "Closer to 4–5★ Praise Language Model",
      negTokenSteps: negEval.steps.slice(0, 12).map((s) => ({
        context: s.context,
        word: s.word,
        prob: Number(s.prob.toFixed(5)),
      })),
    },
    stage5ModelOutput: {
      modelDescription:
        "Multinomial Naive Bayes distilled from the 600 Hugging Face DistilBERT (SST-2 & MNLI) predictions",
      predictedSentiment: triage.sentiment,
      sentimentProbabilities: triage.sentimentProbs,
      predictedRootCause: triage.rootCause,
      rootCauseProbabilities: triage.rootCauseProbs,
      evidenceTokens: triage.evidenceTokens,
      hiddenChurnDetected,
    },
  };
}
