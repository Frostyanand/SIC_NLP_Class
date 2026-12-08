export const STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
  "any", "are", "as", "at", "be", "because", "been", "before", "being", "below",
  "between", "both", "but", "by", "can", "could", "did", "do", "does", "doing",
  "down", "during", "each", "few", "for", "from", "further", "had", "has", "have",
  "having", "he", "her", "here", "hers", "herself", "him", "himself", "his", "how",
  "i", "if", "in", "into", "is", "it", "its", "itself", "just", "me", "more",
  "most", "my", "myself", "no", "nor", "not", "now", "of", "off", "on", "once",
  "only", "or", "other", "our", "ours", "ourselves", "out", "over", "own", "s",
  "same", "she", "should", "so", "some", "such", "t", "than", "that", "the",
  "their", "theirs", "them", "themselves", "then", "there", "these", "they",
  "this", "those", "through", "to", "too", "under", "until", "up", "very", "was",
  "we", "were", "what", "when", "where", "which", "while", "who", "whom", "why",
  "will", "with", "you", "your", "yours", "yourself", "yourselves",
  "wp", "paragraph", "class", "div", "span", "html", "href", "http", "https",
  "don", "didn", "doesn", "isn", "aren", "wasn", "won", "couldn", "wouldn",
  "shouldn", "ve", "ll", "re", "im", "ive",
]);

export function splitNonEmptyLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function tokenizeBasic(text: string, removeStopwords = true): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
  const cleaned = matches
    .map((w) => w.replace(/^'+|'+$/g, ""))
    .filter((w) => w.length > 1 || /^\d+$/.test(w));
  if (!removeStopwords) return cleaned;
  return cleaned.filter((w) => !STOPWORDS.has(w));
}

// ============================================================================
// 1. TEXT MINING
// ============================================================================

export interface MinedKeyword {
  term: string;
  docFreq: number;
  totalCount: number;
  tfidfScore: number;
}

export interface MinedCollocation {
  bigram: string;
  count: number;
  pmi: number;
}

export interface MiningResult {
  documentCount: number;
  totalTokens: number;
  uniqueVocab: number;
  lexicalDiversity: number;
  avgTokensPerDoc: number;
  keywords: MinedKeyword[];
  collocations: MinedCollocation[];
  namedCandidates: { term: string; count: number }[];
  numericSignals: string[];
  centralSentence: { index: number; text: string; score: number } | null;
}

export function mineCorpus(sentences: string[]): MiningResult {
  const docs = sentences.filter((s) => s.trim().length > 0);
  const N = docs.length;
  if (N === 0) {
    return {
      documentCount: 0,
      totalTokens: 0,
      uniqueVocab: 0,
      lexicalDiversity: 0,
      avgTokensPerDoc: 0,
      keywords: [],
      collocations: [],
      namedCandidates: [],
      numericSignals: [],
      centralSentence: null,
    };
  }

  const allRawTokens = docs.flatMap((d) => tokenizeBasic(d, false));
  const uniqueRaw = new Set(allRawTokens);
  const docTokens = docs.map((d) => tokenizeBasic(d, true));

  const termCounts = new Map<string, number>();
  const docFreqs = new Map<string, number>();

  for (const tokens of docTokens) {
    const seen = new Set<string>();
    for (const t of tokens) {
      termCounts.set(t, (termCounts.get(t) ?? 0) + 1);
      if (!seen.has(t)) {
        docFreqs.set(t, (docFreqs.get(t) ?? 0) + 1);
        seen.add(t);
      }
    }
  }

  const idfMap = new Map<string, number>();
  for (const [term, df] of docFreqs.entries()) {
    idfMap.set(term, Math.log((N + 1) / (df + 1)) + 1);
  }

  const corpusTfidf = new Map<string, number>();
  const sentenceScores: { index: number; text: string; score: number }[] = [];

  docTokens.forEach((tokens, idx) => {
    const len = tokens.length || 1;
    const localCounts = new Map<string, number>();
    for (const t of tokens) localCounts.set(t, (localCounts.get(t) ?? 0) + 1);

    let sentenceWeight = 0;
    for (const [term, cnt] of localCounts.entries()) {
      const tf = cnt / len;
      const weight = tf * (idfMap.get(term) ?? 1);
      corpusTfidf.set(term, (corpusTfidf.get(term) ?? 0) + weight);
      sentenceWeight += weight;
    }
    sentenceScores.push({
      index: idx,
      text: docs[idx],
      score: Number(sentenceWeight.toFixed(4)),
    });
  });

  const keywords: MinedKeyword[] = Array.from(corpusTfidf.entries())
    .map(([term, score]) => ({
      term,
      docFreq: docFreqs.get(term) ?? 0,
      totalCount: termCounts.get(term) ?? 0,
      tfidfScore: Number(score.toFixed(4)),
    }))
    .sort((a, b) => b.tfidfScore - a.tfidfScore || b.totalCount - a.totalCount)
    .slice(0, 12);

  // Bigram collocations using PMI
  const unigramCounts = new Map<string, number>();
  const bigramCounts = new Map<string, number>();
  let totalUnigrams = 0;
  let totalBigrams = 0;

  for (const tokens of docTokens) {
    for (let i = 0; i < tokens.length; i++) {
      unigramCounts.set(tokens[i], (unigramCounts.get(tokens[i]) ?? 0) + 1);
      totalUnigrams++;
      if (i + 1 < tokens.length) {
        const bg = `${tokens[i]} ${tokens[i + 1]}`;
        bigramCounts.set(bg, (bigramCounts.get(bg) ?? 0) + 1);
        totalBigrams++;
      }
    }
  }

  const collocations: MinedCollocation[] = Array.from(bigramCounts.entries())
    .filter(([, count]) => count >= 2 || totalBigrams < 40)
    .map(([bg, count]) => {
      const [w1, w2] = bg.split(" ");
      const pBg = count / (totalBigrams || 1);
      const pW1 = (unigramCounts.get(w1) ?? 1) / (totalUnigrams || 1);
      const pW2 = (unigramCounts.get(w2) ?? 1) / (totalUnigrams || 1);
      const pmi = Math.log2(pBg / (pW1 * pW2));
      return {
        bigram: bg,
        count,
        pmi: Number(pmi.toFixed(3)),
      };
    })
    .sort((a, b) => b.count - a.count || b.pmi - a.pmi)
    .slice(0, 8);

  // Capitalized entity-like candidates (ignoring sentence-initial words unless seen mid-sentence)
  const midSentenceCaps = new Map<string, number>();
  for (const doc of docs) {
    const words = doc.match(/\b[A-Za-z][A-Za-z0-9-]*\b/g) ?? [];
    words.forEach((w, idx) => {
      if (idx > 0 && /^[A-Z][a-zA-Z0-9-]*$/.test(w) && !STOPWORDS.has(w.toLowerCase())) {
        midSentenceCaps.set(w, (midSentenceCaps.get(w) ?? 0) + 1);
      }
    });
  }
  const namedCandidates = Array.from(midSentenceCaps.entries())
    .map(([term, count]) => ({ term, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const numericSignals = Array.from(
    new Set(docs.flatMap((d) => d.match(/\$?\d+(?:[.,]\d+)?%?/g) ?? []))
  ).slice(0, 10);

  sentenceScores.sort((a, b) => b.score - a.score);

  return {
    documentCount: N,
    totalTokens: allRawTokens.length,
    uniqueVocab: uniqueRaw.size,
    lexicalDiversity: Number((uniqueRaw.size / (allRawTokens.length || 1)).toFixed(3)),
    avgTokensPerDoc: Number((allRawTokens.length / N).toFixed(1)),
    keywords,
    collocations,
    namedCandidates,
    numericSignals,
    centralSentence: sentenceScores[0] ?? null,
  };
}

// ============================================================================
// 2. TEXT PREPROCESSING
// ============================================================================

export interface PreprocessOptions {
  lowercase: boolean;
  stripPunctuation: boolean;
  removeStopwords: boolean;
  mode: "none" | "stem" | "lemma";
}

export interface TokenTrace {
  raw: string;
  normalized: string;
  finalForm: string;
  droppedReason: string | null;
}

export interface PreprocessStage {
  label: string;
  preview: string;
  tokenCount: number;
}

export interface PreprocessResult {
  stages: PreprocessStage[];
  tokenTable: TokenTrace[];
  rawTokenCount: number;
  finalTokenCount: number;
  rawUniqueCount: number;
  finalUniqueCount: number;
  vocabReductionPct: number;
  finalTokens: string[];
}

const IRREGULAR_LEMMAS: Record<string, string> = {
  am: "be", is: "be", are: "be", was: "be", were: "be", been: "be", being: "be",
  has: "have", had: "have", having: "have",
  does: "do", did: "do", doing: "do", done: "do",
  went: "go", goes: "go", going: "go", gone: "go",
  ran: "run", running: "run", runs: "run",
  better: "good", best: "good", worse: "bad", worst: "bad",
  studies: "study", studying: "study", studied: "study",
  models: "model", modeling: "model", modelled: "model",
  running_: "run", tokens: "token", tokenized: "tokenize", tokenizing: "tokenize",
  processing: "process", processed: "process", processes: "process",
  analyzing: "analyze", analyzed: "analyze", analyses: "analysis",
  corpora: "corpus", mice: "mouse", children: "child", teeth: "tooth",
  written: "write", wrote: "write", writing: "write",
  predicting: "predict", predicted: "predict", predictions: "prediction",
  classified: "classify", classifying: "classify", classifies: "classify",
  learned: "learn", learning: "learn", learns: "learn",
  computers: "computer", computing: "compute", computed: "compute",
};

export function simplePorterStem(word: string): string {
  let w = word.toLowerCase();
  if (w.length <= 3) return w;

  if (w.endsWith("sses")) w = w.slice(0, -2);
  else if (w.endsWith("ies")) w = w.slice(0, -2);
  else if (w.endsWith("ss")) {
    // keep ss
  } else if (w.endsWith("s") && w.length > 3) w = w.slice(0, -1);

  if (w.endsWith("ational")) w = w.slice(0, -5) + "e";
  else if (w.endsWith("tional")) w = w.slice(0, -2);
  else if (w.endsWith("izer")) w = w.slice(0, -1);
  else if (w.endsWith("ation")) w = w.slice(0, -5) + "e";
  else if (w.endsWith("ator")) w = w.slice(0, -2) + "e";
  else if (w.endsWith("iveness")) w = w.slice(0, -4);
  else if (w.endsWith("fulness")) w = w.slice(0, -4);
  else if (w.endsWith("ousness")) w = w.slice(0, -4);
  else if (w.endsWith("ment") && w.length > 6) w = w.slice(0, -4);
  else if (w.endsWith("ness") && w.length > 6) w = w.slice(0, -4);
  else if (w.endsWith("ingly") && w.length > 6) w = w.slice(0, -5);
  else if (w.endsWith("edly") && w.length > 5) w = w.slice(0, -4);
  else if (w.endsWith("ing") && w.length > 5) w = w.slice(0, -3);
  else if (w.endsWith("ed") && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith("ly") && w.length > 4) w = w.slice(0, -2);

  if (w.length > 3 && w[w.length - 1] === w[w.length - 2] && !"lsz".includes(w[w.length - 1])) {
    w = w.slice(0, -1);
  }
  return w;
}

export function simpleLemmatize(word: string): string {
  const w = word.toLowerCase();
  if (IRREGULAR_LEMMAS[w]) return IRREGULAR_LEMMAS[w];
  if (w.length <= 3) return w;
  if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
  if (w.endsWith("ied") && w.length > 4) return w.slice(0, -3) + "y";
  if (w.endsWith("ches") || w.endsWith("shes") || w.endsWith("xes") || w.endsWith("sses")) {
    return w.slice(0, -2);
  }
  if (w.endsWith("s") && !w.endsWith("ss") && w.length > 3) return w.slice(0, -1);
  if (w.endsWith("ing") && w.length > 5) {
    const base = w.slice(0, -3);
    if (base.length > 2 && base[base.length - 1] === base[base.length - 2]) {
      return base.slice(0, -1);
    }
    if (/[vcg]$/.test(base) || ["updat", "creat", "mak", "sav", "us", "chang", "forc", "releas"].includes(base)) {
      return base + "e";
    }
    return base;
  }
  if (w.endsWith("ed") && w.length > 4 && !w.endsWith("eed")) {
    const base = w.slice(0, -2);
    if (base.length > 2 && base[base.length - 1] === base[base.length - 2]) {
      return base.slice(0, -1);
    }
    if (["updat", "creat", "us", "chang", "forc", "releas", "remov", "bas"].includes(base)) {
      return base + "e";
    }
    return base;
  }
  return w;
}

export function preprocessText(text: string, options: PreprocessOptions): PreprocessResult {
  const rawWhitespaceTokens = text.trim().split(/\s+/).filter(Boolean);
  const stages: PreprocessStage[] = [
    {
      label: "1. Raw Input",
      preview: rawWhitespaceTokens.slice(0, 45).join(" "),
      tokenCount: rawWhitespaceTokens.length,
    },
  ];

  let workingText = text.replace(/https?:\/\/\S+|www\.\S+/gi, " ").replace(/<[^>]+>/g, " ");
  if (options.lowercase) {
    workingText = workingText.toLowerCase();
    const tks = workingText.trim().split(/\s+/).filter(Boolean);
    stages.push({
      label: "2. Lowercased",
      preview: tks.slice(0, 45).join(" "),
      tokenCount: tks.length,
    });
  }

  let tokens: string[];
  if (options.stripPunctuation) {
    const cleaned = workingText.replace(/[^a-zA-Z\s]/g, " ");
    tokens = cleaned.trim().split(/\s+/).filter(Boolean);
    stages.push({
      label: "3. Punctuation & Digits Removed",
      preview: tokens.slice(0, 45).join(" "),
      tokenCount: tokens.length,
    });
  } else {
    tokens = workingText.trim().split(/\s+/).filter(Boolean);
    stages.push({
      label: "3. Tokenized (Punctuation Preserved)",
      preview: tokens.slice(0, 45).join(" "),
      tokenCount: tokens.length,
    });
  }

  const rawTokensNorm = rawWhitespaceTokens.map((t) => t.trim());
  const traces: TokenTrace[] = [];

  for (const raw of rawTokensNorm) {
    let norm = options.lowercase ? raw.toLowerCase() : raw;
    if (/^https?:\/\//i.test(norm) || /^<[^>]+>$/.test(norm)) {
      traces.push({ raw, normalized: "", finalForm: "", droppedReason: "URL / markup" });
      continue;
    }
    if (options.stripPunctuation) {
      norm = norm.replace(/[^a-zA-Z]/g, "");
    }
    if (!norm) {
      traces.push({ raw, normalized: "", finalForm: "", droppedReason: "punctuation / digit" });
      continue;
    }
    if (options.removeStopwords && STOPWORDS.has(norm.toLowerCase())) {
      traces.push({ raw, normalized: norm, finalForm: "", droppedReason: "stopword" });
      continue;
    }
    let finalForm = norm;
    if (options.mode === "stem") finalForm = simplePorterStem(norm);
    else if (options.mode === "lemma") finalForm = simpleLemmatize(norm);
    traces.push({ raw, normalized: norm, finalForm, droppedReason: null });
  }

  const afterStopwords = options.removeStopwords
    ? tokens.filter((t) => !STOPWORDS.has(t.toLowerCase()))
    : tokens;

  if (options.removeStopwords) {
    stages.push({
      label: "4. Stopwords Removed",
      preview: afterStopwords.slice(0, 45).join(" "),
      tokenCount: afterStopwords.length,
    });
  }

  const finalTokens = afterStopwords.map((t) => {
    if (options.mode === "stem") return simplePorterStem(t);
    if (options.mode === "lemma") return simpleLemmatize(t);
    return t;
  });

  if (options.mode !== "none") {
    stages.push({
      label: options.mode === "stem" ? "5. Porter Stemmed" : "5. Lemmatized",
      preview: finalTokens.slice(0, 45).join(" "),
      tokenCount: finalTokens.length,
    });
  }

  const rawUniqueCount = new Set(rawWhitespaceTokens).size;
  const finalUniqueCount = new Set(finalTokens).size;
  const vocabReductionPct =
    rawUniqueCount > 0
      ? Number((((rawUniqueCount - finalUniqueCount) / rawUniqueCount) * 100).toFixed(1))
      : 0;

  return {
    stages,
    tokenTable: traces.slice(0, 48),
    rawTokenCount: rawWhitespaceTokens.length,
    finalTokenCount: finalTokens.length,
    rawUniqueCount,
    finalUniqueCount,
    vocabReductionPct,
    finalTokens,
  };
}

// ============================================================================
// 3. TEXT REPRESENTATION (BoW, TF-IDF & COSINE SIMILARITY)
// ============================================================================

export interface RepresentationResult {
  sentences: string[];
  vocab: string[];
  displayVocab: string[];
  matrix: number[][];
  similarityMatrix: number[][];
  topPairs: { i: number; j: number; score: number }[];
  queryMatches: { index: number; sentence: string; score: number }[];
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function vectorizeCorpus(
  sentences: string[],
  mode: "bow" | "tfidf",
  querySentence?: string
): RepresentationResult {
  const docs = sentences.filter((s) => s.trim().length > 0);
  const docTokens = docs.map((d) => tokenizeBasic(d, true));

  const dfMap = new Map<string, number>();
  const totalFreqMap = new Map<string, number>();
  for (const tokens of docTokens) {
    const seen = new Set<string>();
    for (const t of tokens) {
      totalFreqMap.set(t, (totalFreqMap.get(t) ?? 0) + 1);
      if (!seen.has(t)) {
        dfMap.set(t, (dfMap.get(t) ?? 0) + 1);
        seen.add(t);
      }
    }
  }

  const vocab = Array.from(dfMap.keys()).sort();
  const vocabIndex = new Map(vocab.map((t, idx) => [t, idx]));
  const N = docs.length;
  const idf = vocab.map((t) => Math.log((N + 1) / ((dfMap.get(t) ?? 0) + 1)) + 1);

  const encode = (tokens: string[]): number[] => {
    const vec = new Array(vocab.length).fill(0);
    for (const t of tokens) {
      const idx = vocabIndex.get(t);
      if (idx !== undefined) vec[idx] += 1;
    }
    if (mode === "bow") return vec;

    // TF-IDF with L2 normalization (matches sklearn TfidfVectorizer)
    for (let i = 0; i < vec.length; i++) {
      if (vec[i] > 0) vec[i] = vec[i] * idf[i];
    }
    let norm = 0;
    for (const v of vec) norm += v * v;
    norm = Math.sqrt(norm);
    if (norm > 0) {
      for (let i = 0; i < vec.length; i++) vec[i] = Number((vec[i] / norm).toFixed(4));
    }
    return vec;
  };

  const fullVectors = docTokens.map(encode);

  // Pick top 10 most informative vocab columns for clean display in table
  const colImportance = vocab.map((term, colIdx) => {
    const sum = fullVectors.reduce((acc, row) => acc + row[colIdx], 0);
    return { term, colIdx, sum, freq: totalFreqMap.get(term) ?? 0 };
  });
  colImportance.sort((a, b) => b.sum - a.sum || b.freq - a.freq);
  const topCols = colImportance.slice(0, 10);
  const displayVocab = topCols.map((c) => c.term);
  const matrix = fullVectors.map((row) => topCols.map((c) => row[c.colIdx]));

  const similarityMatrix: number[][] = Array.from({ length: N }, (_, i) =>
    Array.from({ length: N }, (_, j) =>
      Number(cosineSimilarity(fullVectors[i], fullVectors[j]).toFixed(3))
    )
  );

  const topPairs: { i: number; j: number; score: number }[] = [];
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      topPairs.push({ i, j, score: similarityMatrix[i][j] });
    }
  }
  topPairs.sort((a, b) => b.score - a.score);

  let queryMatches: { index: number; sentence: string; score: number }[] = [];
  if (querySentence && querySentence.trim().length > 0) {
    const qVec = encode(tokenizeBasic(querySentence, true));
    queryMatches = docs
      .map((sentence, index) => ({
        index,
        sentence,
        score: Number(cosineSimilarity(qVec, fullVectors[index]).toFixed(3)),
      }))
      .sort((a, b) => b.score - a.score);
  }

  return {
    sentences: docs,
    vocab,
    displayVocab,
    matrix,
    similarityMatrix,
    topPairs: topPairs.slice(0, 8),
    queryMatches,
  };
}

// ============================================================================
// 4. LANGUAGE MODELING (N-GRAM + LAPLACE SMOOTHING + PERPLEXITY)
// ============================================================================

export interface NGramModel {
  n: 2 | 3;
  alpha: number;
  vocab: string[];
  vocabSize: number;
  totalNGrams: number;
  contextCounts: Map<string, number>;
  ngramCounts: Map<string, number>;
}

export interface NextWordCandidate {
  word: string;
  count: number;
  probability: number;
}

export interface PerplexityResult {
  perplexity: number;
  avgLogProb: number;
  steps: { context: string; word: string; count: number; prob: number }[];
}

function tokenizeLM(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9']+|[.!?]/g) ?? []).filter(
    (t) => t !== "." && t !== "!" && t !== "?"
  );
}

export function trainNGramModel(corpusText: string, n: 2 | 3, alpha: number): NGramModel {
  const sentences = corpusText
    .split(/[.!?\n]+/)
    .map((s) => tokenizeLM(s))
    .filter((toks) => toks.length > 0);

  const vocabSet = new Set<string>(["</s>"]);
  const contextCounts = new Map<string, number>();
  const ngramCounts = new Map<string, number>();
  let totalNGrams = 0;

  for (const toks of sentences) {
    for (const t of toks) vocabSet.add(t);
    const padded = [...Array(n - 1).fill("<s>"), ...toks, "</s>"];
    for (let i = n - 1; i < padded.length; i++) {
      const ctx = padded.slice(i - (n - 1), i).join(" ");
      const target = padded[i];
      const key = `${ctx}|||${target}`;
      contextCounts.set(ctx, (contextCounts.get(ctx) ?? 0) + 1);
      ngramCounts.set(key, (ngramCounts.get(key) ?? 0) + 1);
      totalNGrams++;
    }
  }

  return {
    n,
    alpha,
    vocab: Array.from(vocabSet).sort(),
    vocabSize: vocabSet.size,
    totalNGrams,
    contextCounts,
    ngramCounts,
  };
}

export function predictNextWords(
  model: NGramModel,
  prefixText: string,
  topK = 8
): { contextUsed: string; candidates: NextWordCandidate[] } {
  const tokens = tokenizeLM(prefixText);
  const needed = model.n - 1;
  const ctxTokens =
    tokens.length >= needed
      ? tokens.slice(-needed)
      : [...Array(needed - tokens.length).fill("<s>"), ...tokens];
  const ctx = ctxTokens.join(" ");
  const ctxCount = model.contextCounts.get(ctx) ?? 0;
  const denom = ctxCount + model.alpha * model.vocabSize;

  const candidates: NextWordCandidate[] = model.vocab
    .filter((w) => w !== "<s>")
    .map((word) => {
      const cnt = model.ngramCounts.get(`${ctx}|||${word}`) ?? 0;
      const prob = (cnt + model.alpha) / (denom || 1);
      return { word, count: cnt, probability: prob };
    })
    .sort((a, b) => b.probability - a.probability || a.word.localeCompare(b.word))
    .slice(0, topK);

  return { contextUsed: ctx, candidates };
}

export function evaluatePerplexity(model: NGramModel, sentence: string): PerplexityResult {
  const tokens = tokenizeLM(sentence);
  if (tokens.length === 0) {
    return { perplexity: 0, avgLogProb: 0, steps: [] };
  }
  const padded = [...Array(model.n - 1).fill("<s>"), ...tokens, "</s>"];
  const steps: { context: string; word: string; count: number; prob: number }[] = [];
  let sumLogProb = 0;

  for (let i = model.n - 1; i < padded.length; i++) {
    const ctx = padded.slice(i - (model.n - 1), i).join(" ");
    const word = padded[i];
    const ctxCount = model.contextCounts.get(ctx) ?? 0;
    const cnt = model.ngramCounts.get(`${ctx}|||${word}`) ?? 0;
    const prob = (cnt + model.alpha) / (ctxCount + model.alpha * model.vocabSize || 1);
    sumLogProb += Math.log(prob);
    steps.push({ context: ctx, word, count: cnt, prob });
  }

  const avgLogProb = sumLogProb / steps.length;
  const perplexity = Math.exp(-avgLogProb);
  return {
    perplexity: Number(perplexity.toFixed(2)),
    avgLogProb: Number(avgLogProb.toFixed(4)),
    steps,
  };
}

export function generateFromLM(
  model: NGramModel,
  seedText: string,
  maxTokens = 16,
  deterministic = false
): string {
  const seedTokens = tokenizeLM(seedText);
  const generated = [...seedTokens];

  for (let step = 0; step < maxTokens; step++) {
    const needed = model.n - 1;
    const ctxTokens =
      generated.length >= needed
        ? generated.slice(-needed)
        : [...Array(needed - generated.length).fill("<s>"), ...generated];
    const ctx = ctxTokens.join(" ");
    const ctxCount = model.contextCounts.get(ctx) ?? 0;
    const denom = ctxCount + model.alpha * model.vocabSize;

    const dist = model.vocab
      .filter((w) => w !== "<s>")
      .map((word) => {
        const cnt = model.ngramCounts.get(`${ctx}|||${word}`) ?? 0;
        return { word, prob: (cnt + model.alpha) / (denom || 1) };
      })
      .sort((a, b) => b.prob - a.prob);

    if (dist.length === 0) break;

    let chosen = dist[0].word;
    if (!deterministic) {
      // Top-5 temperature-free weighted sample for readable classroom generation
      const topPool = dist.slice(0, 5);
      const poolSum = topPool.reduce((acc, item) => acc + item.prob, 0);
      let r = Math.random() * poolSum;
      for (const item of topPool) {
        r -= item.prob;
        if (r <= 0) {
          chosen = item.word;
          break;
        }
      }
    }

    if (chosen === "</s>") break;
    generated.push(chosen);
  }

  return generated.join(" ");
}

// ============================================================================
// 5. TEXT CLASSIFICATION (NAIVE BAYES + COSINE SIMILARITY GROUPING)
// ============================================================================

export interface LabeledExample {
  label: string;
  text: string;
}

export interface NaiveBayesModel {
  classes: string[];
  classPriors: Map<string, number>;
  wordLogLikelihoods: Map<string, Map<string, number>>;
  defaultLogLikelihood: Map<string, number>;
  vocabSize: number;
}

export interface NBClassificationResult {
  sentence: string;
  predictedLabel: string;
  probabilities: { label: string; prob: number }[];
  evidenceTokens: { token: string; weight: number }[];
}

export function trainNaiveBayes(examples: LabeledExample[], alpha = 1.0): NaiveBayesModel {
  const valid = examples.filter((e) => e.label.trim() && e.text.trim());
  const classes = Array.from(new Set(valid.map((e) => e.label.trim()))).sort();
  const vocabSet = new Set<string>();
  const classDocCounts = new Map<string, number>();
  const classWordCounts = new Map<string, Map<string, number>>();
  const classTotalWords = new Map<string, number>();

  for (const c of classes) {
    classDocCounts.set(c, 0);
    classWordCounts.set(c, new Map());
    classTotalWords.set(c, 0);
  }

  for (const ex of valid) {
    const c = ex.label.trim();
    classDocCounts.set(c, (classDocCounts.get(c) ?? 0) + 1);
    const tokens = tokenizeBasic(ex.text, true);
    const wc = classWordCounts.get(c)!;
    for (const t of tokens) {
      vocabSet.add(t);
      wc.set(t, (wc.get(t) ?? 0) + 1);
      classTotalWords.set(c, (classTotalWords.get(c) ?? 0) + 1);
    }
  }

  const vocabSize = Math.max(vocabSet.size, 1);
  const totalDocs = Math.max(valid.length, 1);
  const classPriors = new Map<string, number>();
  const wordLogLikelihoods = new Map<string, Map<string, number>>();
  const defaultLogLikelihood = new Map<string, number>();

  for (const c of classes) {
    classPriors.set(c, Math.log((classDocCounts.get(c) ?? 0) / totalDocs));
    const denom = (classTotalWords.get(c) ?? 0) + alpha * vocabSize;
    defaultLogLikelihood.set(c, Math.log(alpha / denom));
    const llMap = new Map<string, number>();
    const wc = classWordCounts.get(c)!;
    for (const w of vocabSet) {
      llMap.set(w, Math.log(((wc.get(w) ?? 0) + alpha) / denom));
    }
    wordLogLikelihoods.set(c, llMap);
  }

  return {
    classes,
    classPriors,
    wordLogLikelihoods,
    defaultLogLikelihood,
    vocabSize,
  };
}

export function classifyWithNaiveBayes(
  model: NaiveBayesModel,
  sentences: string[]
): NBClassificationResult[] {
  return sentences
    .filter((s) => s.trim().length > 0)
    .map((sentence) => {
      const tokens = tokenizeBasic(sentence, true);
      const logScores = new Map<string, number>();

      for (const c of model.classes) {
        let score = model.classPriors.get(c) ?? 0;
        const llMap = model.wordLogLikelihoods.get(c)!;
        const defLL = model.defaultLogLikelihood.get(c) ?? 0;
        for (const t of tokens) {
          score += llMap.get(t) ?? defLL;
        }
        logScores.set(c, score);
      }

      const maxLog = Math.max(...Array.from(logScores.values()));
      const expScores = model.classes.map((c) => ({
        label: c,
        exp: Math.exp((logScores.get(c) ?? maxLog) - maxLog),
      }));
      const sumExp = expScores.reduce((acc, item) => acc + item.exp, 0) || 1;
      const probabilities = expScores
        .map((item) => ({
          label: item.label,
          prob: Number((item.exp / sumExp).toFixed(4)),
        }))
        .sort((a, b) => b.prob - a.prob);

      const predictedLabel = probabilities[0]?.label ?? "Unknown";

      // Compute token evidence: log P(w|pred) - avg log P(w|other)
      const predLL = model.wordLogLikelihoods.get(predictedLabel);
      const otherClasses = model.classes.filter((c) => c !== predictedLabel);
      const evidenceMap = new Map<string, number>();

      for (const t of tokens) {
        if (!predLL) continue;
        const pScore = predLL.get(t) ?? model.defaultLogLikelihood.get(predictedLabel) ?? 0;
        const otherAvg =
          otherClasses.length > 0
            ? otherClasses.reduce(
                (acc, oc) =>
                  acc +
                  (model.wordLogLikelihoods.get(oc)?.get(t) ??
                    model.defaultLogLikelihood.get(oc) ??
                    0),
                0
              ) / otherClasses.length
            : pScore;
        evidenceMap.set(t, Number((pScore - otherAvg).toFixed(3)));
      }

      const evidenceTokens = Array.from(evidenceMap.entries())
        .map(([token, weight]) => ({ token, weight }))
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 5);

      return {
        sentence,
        predictedLabel,
        probabilities,
        evidenceTokens,
      };
    });
}

export interface SentenceCluster {
  clusterId: number;
  topKeywords: string[];
  members: {
    index: number;
    sentence: string;
    similarityToCentroid: number;
    mostSimilarIndex: number;
    mostSimilarSentence: string;
    mostSimilarScore: number;
  }[];
}

export function groupSentencesBySimilarity(
  sentences: string[],
  k: number
): { clusters: SentenceCluster[]; similarityMatrix: number[][] } {
  const docs = sentences.filter((s) => s.trim().length > 0);
  const N = docs.length;
  if (N === 0) return { clusters: [], similarityMatrix: [] };

  const numClusters = Math.max(1, Math.min(k, N));
  const docTokens = docs.map((d) => tokenizeBasic(d, true));

  const dfMap = new Map<string, number>();
  for (const toks of docTokens) {
    for (const t of new Set(toks)) {
      dfMap.set(t, (dfMap.get(t) ?? 0) + 1);
    }
  }
  const vocab = Array.from(dfMap.keys()).sort();
  const vocabIndex = new Map(vocab.map((t, idx) => [t, idx]));
  const idf = vocab.map((t) => Math.log((N + 1) / ((dfMap.get(t) ?? 0) + 1)) + 1);

  const vectors: number[][] = docTokens.map((toks) => {
    const v = new Array(vocab.length).fill(0);
    for (const t of toks) {
      const idx = vocabIndex.get(t);
      if (idx !== undefined) v[idx] += 1;
    }
    for (let i = 0; i < v.length; i++) {
      if (v[i] > 0) v[i] *= idf[i];
    }
    const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
    return norm > 0 ? v.map((x) => x / norm) : v;
  });

  const similarityMatrix = Array.from({ length: N }, (_, i) =>
    Array.from({ length: N }, (_, j) => Number(cosineSimilarity(vectors[i], vectors[j]).toFixed(3)))
  );

  // Deterministic furthest-first centroid initialization
  const chosenIndices: number[] = [0];
  while (chosenIndices.length < numClusters) {
    let bestIdx = 0;
    let lowestMaxSim = Infinity;
    for (let i = 0; i < N; i++) {
      if (chosenIndices.includes(i)) continue;
      const maxSimToExisting = Math.max(
        ...chosenIndices.map((ci) => cosineSimilarity(vectors[i], vectors[ci]))
      );
      if (maxSimToExisting < lowestMaxSim) {
        lowestMaxSim = maxSimToExisting;
        bestIdx = i;
      }
    }
    chosenIndices.push(bestIdx);
  }

  let centroids = chosenIndices.map((idx) => [...vectors[idx]]);
  const assignments = new Array(N).fill(0);

  for (let iter = 0; iter < 15; iter++) {
    let changed = false;
    for (let i = 0; i < N; i++) {
      let bestCluster = 0;
      let bestSim = -1;
      for (let c = 0; c < numClusters; c++) {
        const sim = cosineSimilarity(vectors[i], centroids[c]);
        if (sim > bestSim) {
          bestSim = sim;
          bestCluster = c;
        }
      }
      if (assignments[i] !== bestCluster) {
        assignments[i] = bestCluster;
        changed = true;
      }
    }
    if (!changed && iter > 0) break;

    centroids = Array.from({ length: numClusters }, (_, c) => {
      const members = vectors.filter((_, idx) => assignments[idx] === c);
      if (members.length === 0) return centroids[c];
      const mean = new Array(vocab.length).fill(0);
      for (const m of members) {
        for (let d = 0; d < vocab.length; d++) mean[d] += m[d];
      }
      const norm = Math.sqrt(mean.reduce((s, x) => s + x * x, 0));
      return norm > 0 ? mean.map((x) => x / norm) : mean;
    });
  }

  const clusters: SentenceCluster[] = [];
  for (let c = 0; c < numClusters; c++) {
    const memberIndices = assignments
      .map((a, idx) => (a === c ? idx : -1))
      .filter((idx) => idx !== -1);
    if (memberIndices.length === 0) continue;

    const centroid = centroids[c];
    const topKeywords = vocab
      .map((term, idx) => ({ term, weight: centroid[idx] }))
      .filter((item) => item.weight > 0)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 4)
      .map((item) => item.term);

    const members = memberIndices.map((idx) => {
      let mostSimilarIndex = idx;
      let mostSimilarScore = -1;
      for (let j = 0; j < N; j++) {
        if (j === idx) continue;
        if (similarityMatrix[idx][j] > mostSimilarScore) {
          mostSimilarScore = similarityMatrix[idx][j];
          mostSimilarIndex = j;
        }
      }
      return {
        index: idx,
        sentence: docs[idx],
        similarityToCentroid: Number(cosineSimilarity(vectors[idx], centroid).toFixed(3)),
        mostSimilarIndex,
        mostSimilarSentence: docs[mostSimilarIndex] ?? "",
        mostSimilarScore: Number(Math.max(0, mostSimilarScore).toFixed(3)),
      };
    });

    clusters.push({
      clusterId: clusters.length + 1,
      topKeywords,
      members,
    });
  }

  return { clusters, similarityMatrix };
}
