# SIC NLP Class

## Task 1 — PluginPulse: WordPress Plugin Feedback Intelligence

End-to-end NLP and Hugging Face project built on **600 real WordPress.org plugin reviews** (`WooCommerce`, `Elementor`, `Yoast SEO`, `Wordfence`, balanced 120 reviews per star rating 1–5★) scraped directly with `BeautifulSoup` and linked back to every original review webpage.

### Directory Structure (`task-1/`)

- `python/01_scrape_reviews.py` — Multi-threaded `requests` + `BeautifulSoup` scraper extracting 600 real reviews with verifiable `source_url` links into `data/raw_scraped_reviews.csv` and `data/raw_scraped_reviews.json`.
- `python/02_nlp_and_hf_pipeline.py` — Runs the complete 5-stage NLP pipeline (Preprocessing, TF-IDF & Bigram PMI Mining, Cosine Representation & K-Means, Contrastive 1–2★ vs 4–5★ Language Modeling) plus pretrained Hugging Face `distilbert-base-uncased-finetuned-sst-2-english` (83.1% accuracy on 480 polarized reviews, 157 hidden-churn alerts flagged) and `typeform/distilbert-base-uncased-mnli` Zero-Shot Root-Cause Triage into `data/analyzed_dataset.json`.
- `app/` — Minimal monochrome Next.js App Router product:
  - `/` (`Ask`) — Clean Ask-first interface that abstracts pipeline complexity so users can ask questions or paste feedback and immediately inspect answers backed by source reviews (`POST /api/ask`).
  - `/reviews` (`Reviews (600)`) — Filterable explorer of all 600 scraped reviews with TF-IDF Cosine Similarity neighbor search and clickable `Open Source ↗` links.
  - `/details` (`View Details`) — Interactive `Run NLP Pipeline` runner (`POST /api/run-pipeline`) displaying live intermediate NLP outputs, exact inputs fed to the Hugging Face DistilBERT models, model outputs, evaluation metrics, and Python scripts.
