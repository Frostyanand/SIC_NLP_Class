# PluginPulse — Complete Project & Viva Explanation Guide

- **Live Deployment:** https://sic-nlp-task-1.vercel.app
- **Reviews Explorer (600 Scraped Records):** https://sic-nlp-task-1.vercel.app/reviews
- **Pipeline & Model Audit:** https://sic-nlp-task-1.vercel.app/details
- **GitHub Repository:** https://github.com/Frostyanand/SIC_NLP_Class (`task-1/`)

---

## 1. Real-World Problem & 30-Second Pitch

**Problem:** Software and SaaS teams rely on 1–5★ star ratings to judge release health, but star averages hide *why* users are frustrated and miss **"hidden churn"**—users who leave 3–5★ ratings out of politeness while complaining in text about broken updates, slow performance, or paywalls.

**Solution:** **PluginPulse** scrapes **600 real user reviews** across four major WordPress ecosystem plugins, runs a 5-stage NLP pipeline plus two pretrained **Hugging Face DistilBERT** models, and exposes:
- **`Ask` (`/`):** A clean natural-language product interface where you ask a question or paste a user complaint and immediately get grounded insights backed by source reviews.
- **`Reviews (600)` (`/reviews`):** A filterable explorer of all 600 scraped reviews with TF-IDF Cosine similarity matching and direct **`Open Source ↗`** links to the original WordPress.org pages.
- **`View Details` (`/details`):** An interactive technical audit where you can click **Run NLP Pipeline** to execute Stages 1–4 live on the raw scraped reviews and inspect the exact inputs and outputs of the Hugging Face models.

---

## 2. Data Collection: Where & How We Scraped (600 Samples)

### Source Websites
All 600 samples were scraped directly from public WordPress.org support review pages (`https://wordpress.org/support/plugin/<slug>/reviews/`):
1. **WooCommerce** (`woocommerce`) — E-commerce (`150` reviews)
2. **Elementor** (`elementor`) — Page Builder (`150` reviews)
3. **Yoast SEO** (`wordpress-seo`) — Search Engine Optimization (`150` reviews)
4. **Wordfence** (`wordfence`) — Security & Firewall (`150` reviews)

### Balanced Sampling Strategy
Instead of scraping only the newest reviews (which skews heavily 5★ or 1★), `python/01_scrape_reviews.py` queries each plugin's star rating filter (`?filter=1` through `?filter=5` across pages 1–2) and keeps **30 English reviews per star tier per plugin**:
- `4 plugins × 5 star tiers × 30 reviews = 600 total reviews`
- Exact distribution: **120 reviews each for 1★, 2★, 3★, 4★, and 5★** (mean star rating = `3.0★` per plugin by design).

### How `BeautifulSoup` Scrapes Each Record
1. **Listing Extraction:** Parses `li.bbp-body > ul` from the review index HTML to collect each review's permalink (`a.bbp-topic-permalink`), star rating (`div.wporg-ratings[aria-label]`), author, and relative date.
2. **Detail Page Scraping:** Fetches `760` candidate review pages (`https://wordpress.org/support/topic/<slug>/`) concurrently via `ThreadPoolExecutor(max_workers=14)`.
3. **HTML Cleaning & Filtering:** Extracts `div.bbp-topic-content`, decomposes `<script>`, `<style>`, and `ul.bbp-topic-revision-log` tags, strips trailing `"This topic was modified ..."` WordPress revision footers, filters to English reviews (`>= 85%` ASCII alphabetic ratio and `>= 35` characters), and saves both:
   - `data/raw_scraped_reviews.csv`
   - `data/raw_scraped_reviews.json`

### Proving Authenticity Live
Open `/reviews` (or `data/raw_scraped_reviews.csv`) and click **`Open Source ↗`** on any row to open the exact live `wordpress.org/support/topic/.../` webpage in the browser.

---

## 3. Step-by-Step NLP Pipeline (`python/02_nlp_and_hf_pipeline.py`)

### Stage 1 — Text Preprocessing
- **Operations:** Lowercasing, URL/HTML tag stripping, WordPress revision-log removal, alphabetic tokenization (`len >= 2`), stopword & contraction-fragment filtering (`don`, `didn`, `isn`, etc.), and rule/dictionary lemmatization (`crashes → crash`, `updating → update`, `broken → break`).
- **Observed Python Pipeline Metrics:**
  - Raw tokens: **`40,749`** → Clean lemmatized tokens: **`22,084`**
  - Unique vocabulary: **`8,441`** → **`3,942`** (**`53.3%` vocabulary reduction**; `58.7%` in the live TypeScript runner on `/details` with additional HTML-class stopword filtering).

### Stage 2 — Text Mining
- **Operations:**
  - Ranks domain keywords by summed **TF-IDF weight** (`TfidfVectorizer(max_features=2500, min_df=2)`).
  - Extracts multi-word collocations using **Bigram Pointwise Mutual Information (PMI)**:
    $$\text{PMI}(w_1, w_2) = \log_2 \frac{P(w_1, w_2)}{P(w_1)P(w_2)}$$
- **Observed Global Results:**
  - Top keywords: `plugin` (DF `290`, TF-IDF `37.33`), `good` (`169`, `24.15`), `site` (`158`, `21.24`), `seo` (`92`, `19.81`), `great` (`113`, `17.83`).
  - Top bigrams: `free version` (`50` occurrences, PMI `5.957`), `seo plugin` (`41`, PMI `3.213`), `page builder` (`36`, PMI `6.348`), `yoast seo` (`30`, PMI `5.115`), `plugin wordpress` (`28`, PMI `3.022`).
- **Per-Plugin Negative Bigrams (1–2★ reviews):**
  - **Wordfence:** `free version`, `security plugin`, `pay version`, `break site`
  - **WooCommerce:** `third party`, `party plugin`, `plug ins`, `add ons`
  - **Elementor:** `page builder`, `plugin elementor`, `long time`
  - **Yoast SEO:** `wordpress seo`, `plugin wordpress`

### Stage 3 — Text Representation & Unsupervised Clustering
- **Vector Space:** Converts all 600 cleaned reviews into an L2-normalized TF-IDF matrix of shape **`600 × 1,766`** (`15,543` non-zero entries, **`98.53%` sparse**).
- **Similarity & Clustering:**
  1. Computes pairwise **Cosine Similarity** (`cosine_similarity`) to retrieve the top 3 nearest reviews for every record.
  2. Runs **`KMeans(n_clusters=5, random_state=42)`** over the TF-IDF vectors to surface 5 unsupervised discussion clusters.

### Stage 4 — Contrastive Language Modeling
- **Operations:** Trains two separate **Bigram Markov Language Models** with Laplace smoothing ($\alpha = 0.5$):
  - **Negative LM (1–2★ reviews):** `19,751` bigram transitions across `3,335` vocabulary tokens.
  - **Positive LM (4–5★ reviews):** `10,997` bigram transitions across `2,257` vocabulary tokens.
- **Observed Perplexity Contrast:**
  - Negative LM perplexity on negative reviews: **`835.87`**
  - Negative LM perplexity on positive reviews: **`2019.48`**
  - This confirms statistically that dissatisfied and satisfied users use distinct word transitions (e.g., after `"support"` or `"free"`).

---

## 4. Pretrained Hugging Face Models Used

Both models are loaded from the **Hugging Face Hub** via `transformers.pipeline` and use the **DistilBERT** architecture (a 6-layer knowledge-distilled Transformer derived from `bert-base-uncased`).

| Property | Model 1: Sentiment Classifier | Model 2: Zero-Shot Root-Cause Triage |
|---|---|---|
| **Hugging Face ID** | `distilbert-base-uncased-finetuned-sst-2-english` | `typeform/distilbert-base-uncased-mnli` |
| **Source / Fine-Tuning** | DistilBERT fine-tuned on SST-2 (Stanford Sentiment Treebank) | DistilBERT fine-tuned by Typeform on MNLI (Multi-Genre Natural Language Inference) |
| **Architecture Class** | `DistilBertForSequenceClassification` | `DistilBertForSequenceClassification` |
| **Total Parameters** | **`66,955,010`** (`66.96M`) | **`66,955,779`** (`66.96M`) |
| **Transformer Layers** | `6` | `6` |
| **Attention Heads / Layer** | `12` | `12` |
| **Hidden Dimension (`dim`)** | `768` | `768` |
| **FFN Inner Dim (`hidden_dim`)** | `3,072` | `3,072` |
| **Vocabulary Size** | `30,522` (WordPiece uncased) | `30,522` (WordPiece uncased) |
| **Max Position Embeddings** | `512` tokens | `512` tokens (truncated to `256` tokens / `800` chars per review) |
| **Output Head** | `2` classes: `NEGATIVE`, `POSITIVE` | `3` NLI classes: `ENTAILMENT`, `NEUTRAL`, `CONTRADICTION` |

### How Stage 5 Runs Both Models Together
1. **Model 1 (`distilbert-base-uncased-finetuned-sst-2-english`)** scores all 600 reviews (`title + body`) as `POSITIVE` or `NEGATIVE` with confidence scores.
2. **Model 2 (`typeform/distilbert-base-uncased-mnli`)** runs zero-shot NLI classification on all reviews predicted `NEGATIVE` or rated `1–2★` across 4 actionable complaint categories:
   - `Bug & Broken Update`
   - `Performance & Bloat`
   - `Pricing & Paywall`
   - `Customer Support`
   *(Reviews rated `3–5★` with `POSITIVE` sentiment are assigned `Feature Praise`.)*

---

## 5. Exact Results & Key Findings

### Sentiment Evaluation vs. Ground-Truth Stars (`n = 480` Polarized Reviews)
Evaluated against the `240` negative (`1–2★`) and `240` positive (`4–5★`) reviews:
- **Overall Accuracy:** **`83.1%`**
- **Negative F1:** **`85.1%`**
- **Positive F1:** **`80.6%`**

| Actual \ Predicted | `NEGATIVE` | `POSITIVE` |
|---|---|---|
| **`NEGATIVE` (`1–2★`)** | **231** | 9 |
| **`POSITIVE` (`4–5★`)** | 72 | **168** |

### Root-Cause Distribution (`n = 600`)
- `Feature Praise`: **`186`**
- `Customer Support`: **`174`**
- `Performance & Bloat`: **`93`**
- `Bug & Broken Update`: **`92`**
- `Pricing & Paywall`: **`55`**

### Hidden Churn Discovery (`157` Alerts)
- **`157` reviews** rated `3–5★` were predicted `NEGATIVE` by DistilBERT with `>= 85%` confidence.
- **Per-Plugin Breakdown:**

| Plugin | Reviews | Avg Stars | HF Negative % | Hidden Churn Alerts |
|---|---|---|---|---|
| **Wordfence** | 150 | 3.0★ | **73.3%** | **47** |
| **WooCommerce** | 150 | 3.0★ | **66.7%** | **36** |
| **Elementor** | 150 | 3.0★ | **65.3%** | **39** |
| **Yoast SEO** | 150 | 3.0★ | **64.7%** | **35** |

---

## 6. How the Deployed Web App Works

- **`/` (`Ask` — `app/api/ask/route.ts`):** Abstracts technical complexity. When a user asks a question or pastes a review:
  1. Detects or applies the plugin scope (`WooCommerce`, `Elementor`, `Yoast SEO`, `Wordfence`, or `All`).
  2. Uses TF-IDF Cosine Similarity to retrieve the top matching real reviews.
  3. Aggregates DistilBERT sentiment and zero-shot root-cause counts across those matches and classifies the input tone via Multinomial Naive Bayes trained on the 600 annotated reviews.
  4. Returns a plain-English summary, driver breakdown, recurring user phrases, and supporting reviews with clickable `Open Source ↗` links.
- **`/reviews` (`Reviews (600)`):** Searchable, filterable view over `data/analyzed_dataset.json` with `Find Similar (Cosine)` and `Open Source ↗` verification links.
- **`/details` (`View Details` — `app/api/run-pipeline/route.ts`):** Executes Stages 1–4 live across all 600 records in `data/raw_scraped_reviews.json`, displays the exact text/lemma inputs fed to the Hugging Face models alongside their outputs and confusion matrix, and shows the full Python scripts.

---

## 7. Likely Viva / Professor Q&A

1. **Why did 72 of the 4–5★ reviews get predicted as `NEGATIVE` by DistilBERT?**
   - Many 3–4★ reviews contain critical complaints alongside polite stars (e.g., *"Every other update BREAKS MY CSS..."*), which is the exact **hidden churn** signal the tool catches. In addition, SST-2 is a binary model with no neutral class, so mixed/caveated reviews lean `NEGATIVE`.
2. **Why DistilBERT instead of BERT-base (`110M`) or RoBERTa-large (`355M`)?**
   - DistilBERT uses knowledge distillation to cut layers from 12 to **6** (`66.96M` parameters), cutting CPU batch inference time across 600 reviews to under 2 minutes while keeping ~97% of BERT's accuracy.
3. **How does zero-shot classification work in `typeform/distilbert-base-uncased-mnli` without fine-tuning on WordPress reviews?**
   - It is trained on NLI (premise → hypothesis entailment). Each review is treated as the premise, each custom category (`Bug & Broken Update`, `Pricing & Paywall`, etc.) becomes a hypothesis, and the model outputs `P(ENTAILMENT)` across the labels.
4. **Why wasn't `3★` included in the accuracy calculation?**
   - Because DistilBERT SST-2 is binary (`POSITIVE`/`NEGATIVE`), `3★` reviews are neutral/mixed. Accuracy (`83.1%`) is measured strictly on the `480` polarized reviews (`1–2★` vs `4–5★`), while `3–5★` reviews with `>= 85%` negative text are surfaced separately as **Hidden Churn Alerts**.
5. **Why does Vercel run TF-IDF + Naive Bayes live on `/api/ask` instead of running PyTorch per request?**
   - Vercel serverless functions have strict bundle-size and cold-start limits incompatible with PyTorch (`torch` + model weights). Heavy Hugging Face Transformer inference runs in `python/02_nlp_and_hf_pipeline.py` over the 600 scraped reviews, and the deployed API serves instant (`< 50 ms`) retrieval and distilled classification on top of those enriched outputs.
