"""Task 5: Text Classification — Multinomial Naive Bayes & Cosine Similarity Grouping."""

import math
import re
from collections import Counter, defaultdict

STOPWORDS = {"a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in", "is", "of", "on", "or", "the", "to", "with"}


def tokenize(text: str) -> list[str]:
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if len(w) > 1 and w not in STOPWORDS]


# === 1. TRAINING / FITTING (Multinomial Naive Bayes with Laplace Smoothing) ===
def train_naive_bayes(samples: list[tuple[str, str]], alpha: float = 1.0) -> dict:
    classes = sorted({label for label, _ in samples})
    class_docs = Counter(label for label, _ in samples)
    word_counts = {c: Counter() for c in classes}
    total_words = Counter()
    vocab = set()

    for label, text in samples:
        for tok in tokenize(text):
            vocab.add(tok)
            word_counts[label][tok] += 1
            total_words[label] += 1

    vocab_size = max(len(vocab), 1)
    total_docs = len(samples)
    priors = {c: math.log(class_docs[c] / total_docs) for c in classes}
    likelihoods = {}
    default_ll = {}
    for c in classes:
        denom = total_words[c] + alpha * vocab_size
        default_ll[c] = math.log(alpha / denom)
        likelihoods[c] = {w: math.log((word_counts[c][w] + alpha) / denom) for w in vocab}

    return {"classes": classes, "priors": priors, "likelihoods": likelihoods, "default_ll": default_ll}


# === 2. INFERENCE (Predict Labels + Cosine Similarity Grouping) ===
def predict_naive_bayes(model: dict, sentences: list[str]) -> list[tuple[str, dict[str, float]]]:
    results = []
    for s in sentences:
        tokens = tokenize(s)
        log_scores = {}
        for c in model["classes"]:
            score = model["priors"][c]
            for t in tokens:
                score += model["likelihoods"][c].get(t, model["default_ll"][c])
            log_scores[c] = score
        m = max(log_scores.values())
        exps = {c: math.exp(log_scores[c] - m) for c in model["classes"]}
        z = sum(exps.values())
        probs = {c: round(exps[c] / z, 4) for c in model["classes"]}
        best = max(probs, key=probs.get)
        results.append((best, probs))
    return results


def cosine_nearest_neighbors(sentences: list[str]) -> list[tuple[int, int, float]]:
    doc_tokens = [tokenize(s) for s in sentences]
    df = Counter(t for toks in doc_tokens for t in set(toks))
    vocab = sorted(df.keys())
    n = len(sentences)
    idf = {t: math.log((n + 1) / (df[t] + 1)) + 1.0 for t in vocab}

    vecs = []
    for toks in doc_tokens:
        c = Counter(toks)
        v = [c[t] * idf[t] for t in vocab]
        norm = math.sqrt(sum(x * x for x in v))
        vecs.append([x / norm for x in v] if norm else v)

    nearest = []
    for i in range(n):
        best_j, best_sim = -1, -1.0
        for j in range(n):
            if i == j:
                continue
            sim = sum(a * b for a, b in zip(vecs[i], vecs[j]))
            if sim > best_sim:
                best_j, best_sim = j, sim
        nearest.append((i, best_j, round(best_sim, 3)))
    return nearest


if __name__ == "__main__":
    train_data = [
        ("Tech", "Neural chip accelerates machine learning inference."),
        ("Sports", "Striker scored two goals to win the championship match."),
        ("Finance", "Central bank held interest rates steady amid cooling inflation."),
    ]
    nb = train_naive_bayes(train_data)
    tests = [
        "Software team optimized neural network inference.",
        "Goalkeeper saved a penalty kick in the final match.",
    ]
    print("Naive Bayes Predictions:", predict_naive_bayes(nb, tests))
    print("Nearest Neighbors:", cosine_nearest_neighbors(tests + [t[1] for t in train_data]))
