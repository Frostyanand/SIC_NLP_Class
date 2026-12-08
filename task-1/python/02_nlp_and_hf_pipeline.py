"""End-to-End 5-Stage NLP Pipeline + Pretrained Hugging Face Models on 600 Scraped Reviews."""

import json
import math
import re
from collections import Counter
from pathlib import Path

import numpy as np
from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.metrics.pairwise import cosine_similarity
from transformers import pipeline

STOPWORDS = {
    "a", "about", "after", "all", "also", "am", "an", "and", "any", "are", "as", "at",
    "be", "because", "been", "before", "being", "between", "both", "but", "by", "can",
    "could", "did", "do", "does", "doing", "down", "during", "each", "even", "few",
    "for", "from", "further", "get", "got", "had", "has", "have", "having", "he",
    "her", "here", "hers", "him", "his", "how", "however", "i", "if", "in", "into",
    "is", "it", "its", "just", "like", "me", "more", "most", "my", "no", "nor", "not",
    "now", "of", "off", "on", "once", "only", "or", "other", "our", "out", "over",
    "own", "really", "same", "she", "should", "so", "some", "such", "than", "that",
    "the", "their", "them", "then", "there", "these", "they", "this", "those",
    "through", "to", "too", "under", "until", "up", "use", "used", "using", "very",
    "was", "we", "were", "what", "when", "where", "which", "while", "who", "why",
    "will", "with", "would", "you", "your",
    "don", "didn", "doesn", "isn", "aren", "wasn", "weren", "won", "couldn", "wouldn", "shouldn",
    "ve", "ll", "re", "im", "ive",
}

IRREGULAR_LEMMAS = {
    "am": "be", "is": "be", "are": "be", "was": "be", "were": "be", "been": "be",
    "has": "have", "had": "have", "does": "do", "did": "do", "went": "go", "goes": "go",
    "ran": "run", "running": "run", "better": "good", "best": "good", "worse": "bad",
    "worst": "bad", "crashes": "crash", "crashed": "crash", "crashing": "crash",
    "updates": "update", "updated": "update", "updating": "update",
    "plugins": "plugin", "sites": "site", "pages": "page", "issues": "issue",
    "errors": "error", "features": "feature", "reviews": "review", "users": "user",
    "works": "work", "worked": "work", "working": "work", "broken": "break",
    "broke": "break", "breaking": "break", "charging": "charge", "charged": "charge",
    "paying": "pay", "paid": "pay", "slowed": "slow", "loading": "load", "loaded": "load",
}

COMPLAINT_CAUSE_LABELS = [
    "Bug & Broken Update",
    "Performance & Bloat",
    "Pricing & Paywall",
    "Customer Support",
]

ROOT_CAUSE_LABELS = [
    *COMPLAINT_CAUSE_LABELS,
    "Feature Praise",
]


def lemmatize_word(w: str) -> str:
    w = w.lower()
    if w in IRREGULAR_LEMMAS:
        return IRREGULAR_LEMMAS[w]
    if w.endswith("ies") and len(w) > 4:
        return w[:-3] + "y"
    if w.endswith("ied") and len(w) > 4:
        return w[:-3] + "y"
    if w.endswith(("ches", "shes", "xes", "sses")):
        return w[:-2]
    if w.endswith("s") and not w.endswith("ss") and len(w) > 3:
        return w[:-1]
    if w.endswith("ing") and len(w) > 5:
        base = w[:-3]
        return base[:-1] if len(base) > 2 and base[-1] == base[-2] else base
    if w.endswith("ed") and len(w) > 4:
        base = w[:-2]
        return base[:-1] if len(base) > 2 and base[-1] == base[-2] else base
    return w


def preprocess_doc(text: str) -> list[str]:
    clean = re.sub(r"https?://\S+|<[^>]+>", " ", text.lower())
    raw_words = re.findall(r"[a-z]{2,}", clean)
    return [lemmatize_word(w) for w in raw_words if w not in STOPWORDS and len(lemmatize_word(w)) > 1]


def compute_bigram_pmi(token_lists: list[list[str]], min_count: int = 4, top_k: int = 10) -> list[dict]:
    uni = Counter()
    bi = Counter()
    total_u = 0
    total_b = 0
    for toks in token_lists:
        for i, t in enumerate(toks):
            uni[t] += 1
            total_u += 1
            if i + 1 < len(toks):
                bi[(toks[i], toks[i + 1])] += 1
                total_b += 1

    rows = []
    for (w1, w2), cnt in bi.items():
        if cnt < min_count or w1 == w2:
            continue
        p_bi = cnt / max(total_b, 1)
        p_1 = uni[w1] / max(total_u, 1)
        p_2 = uni[w2] / max(total_u, 1)
        pmi = math.log2(p_bi / (p_1 * p_2))
        rows.append({"bigram": f"{w1} {w2}", "count": cnt, "pmi": round(pmi, 3)})
    rows.sort(key=lambda x: (-x["count"], -x["pmi"]))
    return rows[:top_k]


def train_bigram_lm(texts: list[str], alpha: float = 0.5) -> dict:
    vocab = {"</s>"}
    ctx_cnt = Counter()
    bi_cnt = Counter()
    for txt in texts:
        toks = [w for w in re.findall(r"[a-z']+", txt.lower()) if len(w) > 1]
        if not toks:
            continue
        vocab.update(toks)
        padded = ["<s>"] + toks + ["</s>"]
        for i in range(1, len(padded)):
            ctx_cnt[padded[i - 1]] += 1
            bi_cnt[(padded[i - 1], padded[i])] += 1
    return {
        "vocab": sorted(vocab),
        "vocab_size": len(vocab),
        "ctx_cnt": ctx_cnt,
        "bi_cnt": bi_cnt,
        "alpha": alpha,
        "total_transitions": sum(bi_cnt.values()),
    }


def lm_next_words(lm: dict, seed: str, top_k: int = 5) -> list[dict]:
    seed = seed.lower().strip()
    denom = lm["ctx_cnt"][seed] + lm["alpha"] * lm["vocab_size"]
    cands = []
    for w in lm["vocab"]:
        if w in ("<s>", "</s>"):
            continue
        cnt = lm["bi_cnt"][(seed, w)]
        if cnt > 0:
            cands.append({"word": w, "count": cnt, "prob": round((cnt + lm["alpha"]) / denom, 4)})
    cands.sort(key=lambda x: (-x["prob"], -x["count"]))
    return cands[:top_k]


def lm_perplexity(lm: dict, text: str) -> float:
    toks = [w for w in re.findall(r"[a-z']+", text.lower()) if len(w) > 1]
    if not toks:
        return 0.0
    padded = ["<s>"] + toks + ["</s>"]
    log_sum = 0.0
    for i in range(1, len(padded)):
        c, w = padded[i - 1], padded[i]
        denom = lm["ctx_cnt"][c] + lm["alpha"] * lm["vocab_size"]
        p = (lm["bi_cnt"][(c, w)] + lm["alpha"]) / max(denom, 1.0)
        log_sum += math.log(p)
    return round(math.exp(-log_sum / len(padded[1:])), 2)


def main():
    data_dir = Path(__file__).resolve().parent.parent / "data"
    raw_path = data_dir / "raw_scraped_reviews.json"
    reviews = json.loads(raw_path.read_text(encoding="utf-8"))
    print(f"Loaded {len(reviews)} raw scraped reviews.")

    texts = [f"{r['title']}. {r['body']}".strip() for r in reviews]

    # === STAGE 1: TEXT PREPROCESSING ===
    raw_tokens_all = [re.findall(r"\S+", t) for t in texts]
    raw_vocab = {tok for doc in raw_tokens_all for tok in doc}
    clean_tokens_all = [preprocess_doc(t) for t in texts]
    clean_vocab = {tok for doc in clean_tokens_all for tok in doc}

    raw_token_count = sum(len(d) for d in raw_tokens_all)
    clean_token_count = sum(len(d) for d in clean_tokens_all)
    vocab_reduction_pct = round(((len(raw_vocab) - len(clean_vocab)) / max(len(raw_vocab), 1)) * 100, 1)

    prep_samples = [
        {
            "id": reviews[i]["id"],
            "plugin": reviews[i]["plugin"],
            "raw": texts[i][:240],
            "lemmatized": " ".join(clean_tokens_all[i][:28]),
        }
        for i in [0, 150, 300, 450]
        if i < len(reviews)
    ]

    # === STAGE 2 & 3: TEXT MINING & TF-IDF REPRESENTATION ===
    joined_clean = [" ".join(toks) for toks in clean_tokens_all]
    vectorizer = TfidfVectorizer(max_features=2500, min_df=2)
    tfidf_matrix = vectorizer.fit_transform(joined_clean)
    vocab_terms = np.array(vectorizer.get_feature_names_out())

    n_docs, n_vocab = tfidf_matrix.shape
    nnz = tfidf_matrix.nnz
    sparsity_pct = round((1.0 - (nnz / max(n_docs * n_vocab, 1))) * 100, 2)

    # Global top TF-IDF terms
    term_weights = np.asarray(tfidf_matrix.sum(axis=0)).ravel()
    doc_freqs = np.asarray((tfidf_matrix > 0).sum(axis=0)).ravel()
    top_idx = term_weights.argsort()[::-1][:15]
    global_keywords = [
        {
            "term": str(vocab_terms[idx]),
            "doc_freq": int(doc_freqs[idx]),
            "tfidf_sum": round(float(term_weights[idx]), 2),
        }
        for idx in top_idx
    ]
    global_bigrams = compute_bigram_pmi(clean_tokens_all, min_count=4, top_k=10)

    # Pairwise cosine similarity -> top 3 nearest neighbors for every review
    sim_matrix = cosine_similarity(tfidf_matrix)
    np.fill_diagonal(sim_matrix, -1.0)
    nearest_neighbors = []
    for i in range(n_docs):
        top3 = sim_matrix[i].argsort()[::-1][:3]
        nearest_neighbors.append(
            [{"id": reviews[j]["id"], "score": round(float(sim_matrix[i, j]), 3)} for j in top3]
        )

    # Unsupervised K-Means (k=5) topic discovery
    km = KMeans(n_clusters=5, random_state=42, n_init=10)
    cluster_labels = km.fit_predict(tfidf_matrix)
    kmeans_clusters = []
    for c_id in range(5):
        member_indices = [idx for idx, lbl in enumerate(cluster_labels) if lbl == c_id]
        centroid = km.cluster_centers_[c_id]
        kw_indices = centroid.argsort()[::-1][:5]
        kmeans_clusters.append(
            {
                "cluster_id": c_id + 1,
                "size": len(member_indices),
                "keywords": [str(vocab_terms[k]) for k in kw_indices],
                "sample_review_ids": [reviews[idx]["id"] for idx in member_indices[:3]],
            }
        )

    # === STAGE 4: CONTRASTIVE LANGUAGE MODELING (Negative 1-2★ vs Positive 4-5★) ===
    neg_texts = [texts[i] for i, r in enumerate(reviews) if r["stars"] <= 2]
    pos_texts = [texts[i] for i, r in enumerate(reviews) if r["stars"] >= 4]
    neg_lm = train_bigram_lm(neg_texts, alpha=0.5)
    pos_lm = train_bigram_lm(pos_texts, alpha=0.5)

    seed_words = ["support", "update", "version", "plugin", "free"]
    contrastive_lm = {
        "neg_vocab_size": neg_lm["vocab_size"],
        "neg_transitions": neg_lm["total_transitions"],
        "pos_vocab_size": pos_lm["vocab_size"],
        "pos_transitions": pos_lm["total_transitions"],
        "neg_in_domain_perplexity": round(float(np.mean([lm_perplexity(neg_lm, t) for t in neg_texts[:30]])), 2),
        "neg_on_pos_perplexity": round(float(np.mean([lm_perplexity(neg_lm, t) for t in pos_texts[:30]])), 2),
        "seed_comparisons": [
            {
                "seed": sw,
                "negative_next": lm_next_words(neg_lm, sw, 4),
                "positive_next": lm_next_words(pos_lm, sw, 4),
            }
            for sw in seed_words
        ],
    }

    # === STAGE 5: PRETRAINED HUGGING FACE MODELS ===
    print("Running Hugging Face DistilBERT Sentiment across 600 reviews...")
    sent_pipe = pipeline(
        "sentiment-analysis",
        model="distilbert-base-uncased-finetuned-sst-2-english",
        truncation=True,
        max_length=512,
    )
    sent_outputs = sent_pipe(texts, batch_size=32)

    print("Running Hugging Face Zero-Shot NLI (Root-Cause Triage on Negative/At-Risk Reviews)...")
    zshot_pipe = pipeline(
        "zero-shot-classification",
        model="typeform/distilbert-base-uncased-mnli",
        truncation=True,
        max_length=256,
    )
    complaint_indices = [
        idx
        for idx, (r, s_out) in enumerate(zip(reviews, sent_outputs))
        if s_out["label"] == "NEGATIVE" or r["stars"] <= 2
    ]
    complaint_texts = [texts[idx][:800] for idx in complaint_indices]
    zshot_complaint_outputs = zshot_pipe(
        complaint_texts,
        candidate_labels=COMPLAINT_CAUSE_LABELS,
        batch_size=16,
    )
    zshot_by_idx = dict(zip(complaint_indices, zshot_complaint_outputs))

    # Evaluate DistilBERT Sentiment against Polarized Ground Truth (1-2★ = NEGATIVE, 4-5★ = POSITIVE)
    y_true = []
    y_pred = []
    for r, s_out in zip(reviews, sent_outputs):
        if r["stars"] <= 2:
            y_true.append("NEGATIVE")
            y_pred.append(s_out["label"])
        elif r["stars"] >= 4:
            y_true.append("POSITIVE")
            y_pred.append(s_out["label"])

    acc = round(float(accuracy_score(y_true, y_pred)) * 100, 1)
    cm = confusion_matrix(y_true, y_pred, labels=["NEGATIVE", "POSITIVE"]).tolist()
    cls_rep = classification_report(
        y_true, y_pred, labels=["NEGATIVE", "POSITIVE"], output_dict=True
    )

    # Assemble enriched records
    enriched_reviews = []
    for idx, (r, s_out) in enumerate(zip(reviews, sent_outputs)):
        hf_sent = s_out["label"]
        hf_sent_score = round(float(s_out["score"]), 4)
        z_out = zshot_by_idx.get(idx)
        if z_out is not None:
            top_cause = z_out["labels"][0]
            top_cause_score = round(float(z_out["scores"][0]), 4)
        else:
            top_cause = "Feature Praise"
            top_cause_score = hf_sent_score
        hidden_churn = bool(r["stars"] >= 3 and hf_sent == "NEGATIVE" and hf_sent_score >= 0.85)

        enriched_reviews.append(
            {
                "id": r["id"],
                "plugin": r["plugin"],
                "stars": r["stars"],
                "title": r["title"],
                "body": r["body"],
                "author": r["author"],
                "date_label": r["date_label"],
                "source_url": r["source_url"],
                "lemmatized_preview": " ".join(clean_tokens_all[idx][:24]),
                "hf_sentiment": hf_sent,
                "hf_sentiment_score": hf_sent_score,
                "root_cause": top_cause,
                "root_cause_score": top_cause_score,
                "hidden_churn": hidden_churn,
                "kmeans_cluster": int(cluster_labels[idx]) + 1,
                "similar": nearest_neighbors[idx],
            }
        )

    # Per-plugin health & pain-point summary
    plugin_summaries = []
    for plugin_name in sorted({r["plugin"] for r in enriched_reviews}):
        sub = [r for r in enriched_reviews if r["plugin"] == plugin_name]
        sub_indices = [idx for idx, r in enumerate(enriched_reviews) if r["plugin"] == plugin_name]
        neg_indices = [idx for idx in sub_indices if reviews[idx]["stars"] <= 2]

        avg_stars = round(sum(r["stars"] for r in sub) / len(sub), 2)
        neg_pct = round(sum(1 for r in sub if r["hf_sentiment"] == "NEGATIVE") / len(sub) * 100, 1)
        churn_alerts = sum(1 for r in sub if r["hidden_churn"])

        cause_counts = Counter(r["root_cause"] for r in sub)
        top_causes = [
            {"label": lbl, "count": cause_counts.get(lbl, 0), "pct": round(cause_counts.get(lbl, 0) / len(sub) * 100, 1)}
            for lbl in ROOT_CAUSE_LABELS
        ]

        # Mine top negative pain-point keywords & bigrams specifically for this plugin's 1-2★ reviews
        neg_sub_vecs = tfidf_matrix[neg_indices].sum(axis=0) if neg_indices else tfidf_matrix[sub_indices].sum(axis=0)
        neg_arr = np.asarray(neg_sub_vecs).ravel()
        neg_top_terms = [
            {"term": str(vocab_terms[k]), "weight": round(float(neg_arr[k]), 2)}
            for k in neg_arr.argsort()[::-1][:6]
        ]
        neg_bigrams = compute_bigram_pmi([clean_tokens_all[i] for i in neg_indices], min_count=2, top_k=5)

        plugin_summaries.append(
            {
                "plugin": plugin_name,
                "review_count": len(sub),
                "avg_stars": avg_stars,
                "hf_negative_pct": neg_pct,
                "hidden_churn_count": churn_alerts,
                "top_causes": top_causes,
                "negative_keywords": neg_top_terms,
                "negative_bigrams": neg_bigrams,
            }
        )

    bundle = {
        "metadata": {
            "total_reviews": len(enriched_reviews),
            "plugins": [p["plugin"] for p in plugin_summaries],
            "source_site": "https://wordpress.org/support/plugin/",
            "sentiment_model": "distilbert-base-uncased-finetuned-sst-2-english",
            "zeroshot_model": "typeform/distilbert-base-uncased-mnli",
        },
        "stage1_preprocessing": {
            "raw_token_count": raw_token_count,
            "clean_token_count": clean_token_count,
            "raw_vocab_size": len(raw_vocab),
            "clean_vocab_size": len(clean_vocab),
            "vocab_reduction_pct": vocab_reduction_pct,
            "samples": prep_samples,
        },
        "stage2_mining": {
            "global_keywords": global_keywords,
            "global_bigrams": global_bigrams,
        },
        "stage3_representation": {
            "matrix_shape": [int(n_docs), int(n_vocab)],
            "non_zero_entries": int(nnz),
            "sparsity_pct": sparsity_pct,
            "kmeans_clusters": kmeans_clusters,
        },
        "stage4_language_modeling": contrastive_lm,
        "stage5_huggingface_eval": {
            "evaluated_samples": len(y_true),
            "accuracy_pct": acc,
            "confusion_matrix_labels": ["NEGATIVE (1-2★)", "POSITIVE (4-5★)"],
            "confusion_matrix": cm,
            "negative_f1": round(cls_rep["NEGATIVE"]["f1-score"] * 100, 1),
            "positive_f1": round(cls_rep["POSITIVE"]["f1-score"] * 100, 1),
            "hidden_churn_total": sum(1 for r in enriched_reviews if r["hidden_churn"]),
        },
        "plugin_summaries": plugin_summaries,
        "reviews": enriched_reviews,
    }

    out_path = data_dir / "analyzed_dataset.json"
    out_path.write_text(json.dumps(bundle, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote analyzed dataset -> {out_path} ({out_path.stat().st_size // 1024} KB)")
    print(f"DistilBERT Sentiment Accuracy vs Polarized Stars: {acc}% (n={len(y_true)})")
    print("Hidden Churn Alerts (3-5★ with >=85% NEGATIVE text):", bundle["stage5_huggingface_eval"]["hidden_churn_total"])


if __name__ == "__main__":
    main()
