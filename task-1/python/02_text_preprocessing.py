"""Task 2: Text Preprocessing — Cleaning, Stopwords, Stemming & Lemmatization."""

import re

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
    "is", "it", "of", "on", "or", "that", "the", "this", "to", "was", "were", "with",
}

IRREGULAR_LEMMAS = {
    "am": "be", "is": "be", "are": "be", "was": "be", "were": "be",
    "ran": "run", "running": "run", "runs": "run",
    "studies": "study", "studying": "study", "studied": "study",
    "models": "model", "modeling": "model", "classifying": "classify",
}


def porter_stem(word: str) -> str:
    w = word.lower()
    if len(w) <= 3:
        return w
    if w.endswith("ies"):
        w = w[:-2]
    elif w.endswith("s") and not w.endswith("ss"):
        w = w[:-1]
    for suffix, min_len in [("ing", 5), ("ed", 4), ("ly", 4)]:
        if w.endswith(suffix) and len(w) > min_len:
            w = w[: -len(suffix)]
            break
    return w


def lemmatize(word: str) -> str:
    w = word.lower()
    if w in IRREGULAR_LEMMAS:
        return IRREGULAR_LEMMAS[w]
    if w.endswith("ies") and len(w) > 4:
        return w[:-3] + "y"
    if w.endswith("s") and not w.endswith("ss") and len(w) > 3:
        return w[:-1]
    return w


# === 1. TRAINING / FITTING (Configure Normalization Pipeline Rules) ===
def build_preprocessor(remove_stopwords: bool = True, mode: str = "lemma") -> dict:
    return {
        "lowercase": True,
        "strip_urls_html": True,
        "remove_stopwords": remove_stopwords,
        "mode": mode,
    }


# === 2. INFERENCE (Transform Raw Text Into Canonical Tokens) ===
def preprocess_inference(pipeline: dict, raw_text: str) -> list[str]:
    text = raw_text
    if pipeline["strip_urls_html"]:
        text = re.sub(r"https?://\S+|<[^>]+>", " ", text)
    if pipeline["lowercase"]:
        text = text.lower()
    tokens = re.findall(r"[a-z]+", text)
    if pipeline["remove_stopwords"]:
        tokens = [t for t in tokens if t not in STOPWORDS]
    if pipeline["mode"] == "stem":
        tokens = [porter_stem(t) for t in tokens]
    elif pipeline["mode"] == "lemma":
        tokens = [lemmatize(t) for t in tokens]
    return tokens


if __name__ == "__main__":
    raw = 'The students were studying "running", "runs", and "ran" @ https://demo.local!!'
    pipe = build_preprocessor(remove_stopwords=True, mode="lemma")
    print("Clean tokens:", preprocess_inference(pipe, raw))
