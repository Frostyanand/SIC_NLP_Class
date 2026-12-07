"""Task 3: Text Representation — Bag-of-Words, TF-IDF & Cosine Similarity."""

import math
import re
from collections import Counter

STOPWORDS = {"a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in", "is", "of", "on", "or", "the", "to", "with"}


def tokenize(text: str) -> list[str]:
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if len(w) > 1 and w not in STOPWORDS]


def cosine_similarity(v1: list[float], v2: list[float]) -> float:
    dot = sum(a * b for a, b in zip(v1, v2))
    n1 = math.sqrt(sum(a * a for a in v1))
    n2 = math.sqrt(sum(b * b for b in v2))
    return dot / (n1 * n2) if n1 and n2 else 0.0


# === 1. TRAINING / FITTING (Learn Vocabulary & IDF Weights) ===
def fit_tfidf_vectorizer(sentences: list[str]) -> dict:
    doc_tokens = [tokenize(s) for s in sentences]
    df = Counter()
    for tokens in doc_tokens:
        df.update(set(tokens))
    vocab = sorted(df.keys())
    n_docs = len(sentences)
    idf = {term: math.log((n_docs + 1) / (df[term] + 1)) + 1.0 for term in vocab}
    return {"vocab": vocab, "idf": idf}


# === 2. INFERENCE (Vectorize Sentences & Compute Cosine Similarity) ===
def transform_tfidf(vectorizer: dict, sentences: list[str]) -> list[list[float]]:
    vocab = vectorizer["vocab"]
    idf = vectorizer["idf"]
    vectors = []
    for s in sentences:
        counts = Counter(tokenize(s))
        vec = [counts[t] * idf[t] for t in vocab]
        norm = math.sqrt(sum(x * x for x in vec))
        vectors.append([x / norm for x in vec] if norm else vec)
    return vectors


if __name__ == "__main__":
    corpus = [
        "Neural networks learn dense vector representations from text.",
        "Deep learning models transform words into numerical vectors.",
        "Fresh pasta dough requires flour, eggs, and steady kneading.",
    ]
    vec_model = fit_tfidf_vectorizer(corpus)
    doc_vecs = transform_tfidf(vec_model, corpus)
    query_vec = transform_tfidf(vec_model, ["Neural models convert text into vectors."])[0]
    for idx, doc in enumerate(corpus):
        print(f"Sim(query, doc[{idx}]) = {cosine_similarity(query_vec, doc_vecs[idx]):.3f} | {doc}")
