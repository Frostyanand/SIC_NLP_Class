"""Task 1: Text Mining — TF-IDF Keyword Extraction & Bigram PMI Collocations."""

import math
import re
from collections import Counter

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
    "into", "is", "it", "of", "on", "or", "that", "the", "to", "with", "while",
}


def tokenize(text: str) -> list[str]:
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    return [t for t in tokens if len(t) > 1 and t not in STOPWORDS]


# === 1. TRAINING / FITTING (Build Corpus Statistics & IDF Weights) ===
def fit_text_miner(corpus: list[str]) -> dict:
    doc_tokens = [tokenize(doc) for doc in corpus]
    num_docs = len(doc_tokens)

    doc_freq = Counter()
    term_freq_total = Counter()
    unigrams = Counter()
    bigrams = Counter()

    for tokens in doc_tokens:
        doc_freq.update(set(tokens))
        term_freq_total.update(tokens)
        unigrams.update(tokens)
        for i in range(len(tokens) - 1):
            bigrams[(tokens[i], tokens[i + 1])] += 1

    idf = {
        term: math.log((num_docs + 1) / (df + 1)) + 1.0
        for term, df in doc_freq.items()
    }
    return {
        "idf": idf,
        "doc_freq": doc_freq,
        "term_freq_total": term_freq_total,
        "unigrams": unigrams,
        "bigrams": bigrams,
    }


# === 2. INFERENCE (Extract Keywords, Bigram PMI & Central Sentence) ===
def run_mining_inference(miner: dict, corpus: list[str], top_k: int = 8) -> dict:
    idf = miner["idf"]
    corpus_tfidf = Counter()
    sentence_scores = []

    for idx, doc in enumerate(corpus):
        tokens = tokenize(doc)
        counts = Counter(tokens)
        length = max(len(tokens), 1)
        doc_score = 0.0
        for term, cnt in counts.items():
            weight = (cnt / length) * idf.get(term, 1.0)
            corpus_tfidf[term] += weight
            doc_score += weight
        sentence_scores.append((doc_score, idx, doc))

    total_uni = max(sum(miner["unigrams"].values()), 1)
    total_bi = max(sum(miner["bigrams"].values()), 1)
    collocations = []
    for (w1, w2), cnt in miner["bigrams"].items():
        if cnt >= 2:
            p_bi = cnt / total_bi
            p_w1 = miner["unigrams"][w1] / total_uni
            p_w2 = miner["unigrams"][w2] / total_uni
            pmi = math.log2(p_bi / (p_w1 * p_w2))
            collocations.append((f"{w1} {w2}", cnt, round(pmi, 3)))

    collocations.sort(key=lambda x: (-x[1], -x[2]))
    sentence_scores.sort(reverse=True)

    return {
        "top_keywords": [
            (term, miner["doc_freq"][term], round(score, 4))
            for term, score in corpus_tfidf.most_common(top_k)
        ],
        "top_collocations": collocations[:5],
        "central_sentence": sentence_scores[0] if sentence_scores else None,
    }


if __name__ == "__main__":
    sample_corpus = [
        "Samsung Electronics unveiled a new 3nm neural processor for edge inference devices.",
        "Edge inference reduces cloud latency by 45% in real-time speech translation.",
        "Samsung Research published open benchmarks evaluating quantized neural models on mobile chips.",
        "Quantized neural models preserve 98.2% accuracy while shrinking memory footprint.",
        "On-device natural language processing enables private voice assistants without internet access.",
    ]
    model = fit_text_miner(sample_corpus)
    results = run_mining_inference(model, sample_corpus)
    print("Top Keywords (term, df, tfidf):", results["top_keywords"])
    print("Top Collocations (bigram, count, pmi):", results["top_collocations"])
    print("Central Sentence:", results["central_sentence"])
