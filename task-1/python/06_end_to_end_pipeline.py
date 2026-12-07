"""End-to-End Mini Project: Live Tech Feedback & Pain-Point Radar (Hacker News API -> 5-Stage NLP)."""

import html
import json
import math
import re
import urllib.parse
import urllib.request
from collections import Counter

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "but", "by", "can", "for", "from",
    "had", "has", "have", "in", "into", "is", "it", "just", "more", "not", "of",
    "on", "or", "our", "that", "the", "they", "this", "to", "was", "we", "were",
    "what", "when", "with", "you", "your",
}


def lemmatize(w: str) -> str:
    if w.endswith("ies") and len(w) > 4:
        return w[:-3] + "y"
    if w.endswith("es") and len(w) > 4:
        return w[:-2]
    if w.endswith("s") and not w.endswith("ss") and len(w) > 3:
        return w[:-1]
    if w.endswith("ing") and len(w) > 5:
        return w[:-3]
    if w.endswith("ed") and len(w) > 4:
        return w[:-2]
    return w


# === 1. LIVE INGESTION (Hacker News Algolia Search API) ===
def fetch_hn_comments(query: str = "Docker", limit: int = 30) -> list[str]:
    qs = urllib.parse.urlencode(
        {"query": query, "tags": "story", "numericFilters": "num_comments>15", "hitsPerPage": 5}
    )
    req = urllib.request.Request(
        f"https://hn.algolia.com/api/v1/search?{qs}",
        headers={"User-Agent": "SIC-NLP-Feedback-Radar/1.0"},
    )
    stories = json.loads(urllib.request.urlopen(req, timeout=8).read()).get("hits", [])
    stories = [s for s in stories if "who is hiring" not in (s.get("title") or "").lower()][:3]

    comments = []
    for st in stories:
        c_qs = urllib.parse.urlencode({"tags": f"comment,story_{st['objectID']}", "hitsPerPage": 20})
        c_req = urllib.request.Request(
            f"https://hn.algolia.com/api/v1/search?{c_qs}",
            headers={"User-Agent": "SIC-NLP-Feedback-Radar/1.0"},
        )
        hits = json.loads(urllib.request.urlopen(c_req, timeout=8).read()).get("hits", [])
        for h in hits:
            raw = html.unescape(re.sub(r"<[^>]+>", " ", h.get("comment_text") or ""))
            cleaned = " ".join(re.sub(r"https?://\S+", "", raw).split())
            if 45 <= len(cleaned) <= 420:
                comments.append(cleaned)
            if len(comments) >= limit:
                return comments
    return comments


# === 2. STAGE 1 (Preprocessing) & FEATURE EXTRACTION ===
def extract_features(text: str) -> list[str]:
    words = [lemmatize(w) for w in re.findall(r"[a-z0-9']+", text.lower()) if len(w) > 1]
    tokens = [w for w in words if w not in STOPWORDS]
    feats = list(tokens)
    if "?" in text:
        feats.append("__qmark__")
    feats.extend(f"{tokens[i]}_{tokens[i + 1]}" for i in range(len(tokens) - 1))
    return feats


# === 3. TRAINING NAIVE BAYES ON LABELED FEEDBACK (80/20 Split) ===
def train_naive_bayes(samples: list[tuple[str, str]], alpha: float = 0.5) -> dict:
    classes = ["Positive", "Negative", "Neutral"]
    vocab = set()
    wc = {c: Counter() for c in classes}
    tot = Counter()
    doc_cnt = Counter(lbl for lbl, _ in samples)

    for lbl, txt in samples:
        for f in extract_features(txt):
            vocab.add(f)
            wc[lbl][f] += 1
            tot[lbl] += 1

    v_size = max(len(vocab), 1)
    priors = {c: math.log(max(doc_cnt[c], 1) / len(samples)) for c in classes}
    ll = {
        c: {w: math.log((wc[c][w] + alpha) / (tot[c] + alpha * v_size)) for w in vocab}
        for c in classes
    }
    default_ll = {c: math.log(alpha / (tot[c] + alpha * v_size)) for c in classes}
    return {"classes": classes, "priors": priors, "ll": ll, "default_ll": default_ll}


def predict_sentiment(model: dict, text: str) -> tuple[str, dict[str, float]]:
    feats = extract_features(text)
    scores = {
        c: model["priors"][c] + sum(model["ll"][c].get(f, model["default_ll"][c]) for f in feats)
        for c in model["classes"]
    }
    m = max(scores.values())
    exps = {c: math.exp(scores[c] - m) for c in model["classes"]}
    z = sum(exps.values()) or 1.0
    probs = {c: round(exps[c] / z, 3) for c in model["classes"]}
    return max(probs, key=probs.get), probs


# === 4. RUN COMPLETE END-TO-END PIPELINE ===
if __name__ == "__main__":
    labeled_train = [
        ("Positive", "Great performance, fast build times, and clean reliable API."),
        ("Positive", "Works smoothly with clear documentation and low memory usage."),
        ("Negative", "Constant memory leaks, crashes repeatedly, and terrible slow builds."),
        ("Negative", "Breaking changes and forced login walls frustrate developers."),
        ("Neutral", "Does this release support ARM64 Linux containers natively?"),
        ("Neutral", "How does this compare to Podman for rootless builds?"),
    ]
    nb_model = train_naive_bayes(labeled_train)

    live_comments = fetch_hn_comments("Docker", limit=15)
    tfidf_terms = Counter(
        w for c in live_comments for w in re.findall(r"[a-z0-9]+", c.lower())
        if len(w) > 2 and w not in STOPWORDS
    )
    sentiment_counts = Counter(predict_sentiment(nb_model, c)[0] for c in live_comments)

    print("Fetched live HN comments:", len(live_comments))
    print("Top mined terms:", tfidf_terms.most_common(6))
    print("Sentiment breakdown:", dict(sentiment_counts))
    print("Sample prediction:", predict_sentiment(nb_model, "Slow container pulls and memory leaks broke CI."))
