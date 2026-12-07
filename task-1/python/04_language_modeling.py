"""Task 4: Language Modeling — N-Gram Model with Laplace Smoothing & Perplexity."""

import math
import re
from collections import Counter


def tokenize_sentences(corpus: str) -> list[list[str]]:
    lines = [s.strip() for s in re.split(r"[.!?\n]+", corpus) if s.strip()]
    return [re.findall(r"[a-z0-9']+", line.lower()) for line in lines]


# === 1. TRAINING / FITTING (Count Contexts & N-Grams) ===
def train_ngram_lm(corpus: str, n: int = 3, alpha: float = 0.5) -> dict:
    sentences = tokenize_sentences(corpus)
    vocab = {"</s>"}
    context_counts = Counter()
    ngram_counts = Counter()

    for tokens in sentences:
        if not tokens:
            continue
        vocab.update(tokens)
        padded = ["<s>"] * (n - 1) + tokens + ["</s>"]
        for i in range(n - 1, len(padded)):
            ctx = tuple(padded[i - (n - 1) : i])
            target = padded[i]
            context_counts[ctx] += 1
            ngram_counts[(ctx, target)] += 1

    return {
        "n": n,
        "alpha": alpha,
        "vocab": sorted(vocab),
        "context_counts": context_counts,
        "ngram_counts": ngram_counts,
    }


# === 2. INFERENCE (Next-Word Probabilities & Perplexity Scoring) ===
def next_word_probs(model: dict, prefix: str, top_k: int = 5) -> list[tuple[str, float]]:
    n, alpha = model["n"], model["alpha"]
    tokens = re.findall(r"[a-z0-9']+", prefix.lower())
    ctx = tuple((["<s>"] * (n - 1) + tokens)[-(n - 1) :])
    denom = model["context_counts"][ctx] + alpha * len(model["vocab"])
    probs = [
        (w, (model["ngram_counts"][(ctx, w)] + alpha) / denom)
        for w in model["vocab"]
    ]
    probs.sort(key=lambda x: -x[1])
    return probs[:top_k]


def sentence_perplexity(model: dict, sentence: str) -> float:
    n, alpha = model["n"], model["alpha"]
    tokens = re.findall(r"[a-z0-9']+", sentence.lower())
    padded = ["<s>"] * (n - 1) + tokens + ["</s>"]
    log_sum = 0.0
    steps = 0
    for i in range(n - 1, len(padded)):
        ctx = tuple(padded[i - (n - 1) : i])
        w = padded[i]
        denom = model["context_counts"][ctx] + alpha * len(model["vocab"])
        p = (model["ngram_counts"][(ctx, w)] + alpha) / denom
        log_sum += math.log(p)
        steps += 1
    return math.exp(-log_sum / max(steps, 1))


if __name__ == "__main__":
    corpus = (
        "the language model predicts the next word.\n"
        "good language models assign high probability to fluent sentences.\n"
        "low perplexity means the language model predicts well.\n"
    )
    lm = train_ngram_lm(corpus, n=3, alpha=0.5)
    print("Next after 'the language model':", next_word_probs(lm, "the language model"))
    print("Perplexity('the language model predicts'):", round(sentence_perplexity(lm, "the language model predicts"), 2))
