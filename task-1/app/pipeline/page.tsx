import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { DATASET } from "@/lib/data";
import { PYTHON_CODE } from "@/lib/nlp/pythonCode";

export default function PipelinePage() {
  const {
    metadata,
    stage1_preprocessing,
    stage2_mining,
    stage3_representation,
    stage4_language_modeling,
    stage5_huggingface_eval,
    reviews,
  } = DATASET;

  const reviewById = new Map(reviews.map((r) => [r.id, r]));

  return (
    <article className="space-y-10">
      <header className="space-y-2 pb-6 border-b border-zinc-200">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          Technical Audit &amp; Reproducible Pipeline
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
          5-Stage NLP Pipeline &amp; Pretrained Hugging Face Models
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 max-w-3xl leading-relaxed">
          Complete breakdown of the Python scraping script, preprocessing metrics, TF-IDF mining,
          Cosine vector space, contrastive N-gram language modeling, and pretrained Hugging Face
          DistilBERT evaluation across all {metadata.total_reviews} scraped reviews.
        </p>
      </header>

      {/* Stage 1: Preprocessing */}
      <section className="space-y-4 pb-8 border-b border-zinc-200">
        <div className="space-y-1">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            01 / Stage 1 — Text Preprocessing (Cleaning, Stopwords &amp; Lemmatization)
          </h2>
          <p className="text-sm text-zinc-700">
            Stripped WordPress revision-log boilerplate, HTML tags, URLs, punctuation, and
            stopwords, then lemmatized inflected tokens across all 600 scraped documents.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 border border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
          <div className="p-3">
            <p className="text-[11px] font-mono text-zinc-500">Raw Tokens</p>
            <p className="text-lg font-mono font-semibold tabular-nums">
              {stage1_preprocessing.raw_token_count.toLocaleString()}
            </p>
          </div>
          <div className="p-3">
            <p className="text-[11px] font-mono text-zinc-500">Clean Lemmas</p>
            <p className="text-lg font-mono font-semibold tabular-nums">
              {stage1_preprocessing.clean_token_count.toLocaleString()}
            </p>
          </div>
          <div className="p-3">
            <p className="text-[11px] font-mono text-zinc-500">Unique Vocabulary</p>
            <p className="text-lg font-mono font-semibold tabular-nums">
              {stage1_preprocessing.raw_vocab_size.toLocaleString()} &rarr;{" "}
              {stage1_preprocessing.clean_vocab_size.toLocaleString()}
            </p>
          </div>
          <div className="p-3">
            <p className="text-[11px] font-mono text-zinc-500">Vocab Reduction</p>
            <p className="text-lg font-mono font-semibold tabular-nums">
              {stage1_preprocessing.vocab_reduction_pct}%
            </p>
          </div>
        </div>

        <div className="border border-zinc-200 divide-y divide-zinc-100 text-xs font-mono">
          {stage1_preprocessing.samples.map((s) => (
            <div key={s.id} className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="text-zinc-500 break-words">
                <span className="text-zinc-950 font-semibold">
                  [{s.id} · {s.plugin}] Raw:{" "}
                </span>
                {s.raw}
              </div>
              <div className="text-zinc-900 break-words">
                <span className="text-zinc-500">Lemmatized: </span>
                {s.lemmatized}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stage 2: Text Mining */}
      <section className="space-y-4 pb-8 border-b border-zinc-200">
        <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          02 / Stage 2 — Text Mining (TF-IDF Keywords &amp; Bigram PMI Collocations)
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-zinc-200 overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                <tr>
                  <th className="py-2 px-3 font-medium">Top Term</th>
                  <th className="py-2 px-3 font-medium">Doc Freq</th>
                  <th className="py-2 px-3 font-medium">TF-IDF Sum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {stage2_mining.global_keywords.slice(0, 10).map((kw) => (
                  <tr key={kw.term}>
                    <td className="py-1.5 px-3 font-semibold text-zinc-950">{kw.term}</td>
                    <td className="py-1.5 px-3 tabular-nums text-zinc-600">{kw.doc_freq}</td>
                    <td className="py-1.5 px-3 tabular-nums text-zinc-900">{kw.tfidf_sum}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-zinc-200 overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                <tr>
                  <th className="py-2 px-3 font-medium">Mined Bigram Phrase</th>
                  <th className="py-2 px-3 font-medium">Count</th>
                  <th className="py-2 px-3 font-medium">PMI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {stage2_mining.global_bigrams.map((bg) => (
                  <tr key={bg.bigram}>
                    <td className="py-1.5 px-3 font-semibold text-zinc-950">{bg.bigram}</td>
                    <td className="py-1.5 px-3 tabular-nums text-zinc-600">{bg.count}</td>
                    <td className="py-1.5 px-3 tabular-nums text-zinc-900">{bg.pmi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Stage 3: Text Representation & K-Means */}
      <section className="space-y-4 pb-8 border-b border-zinc-200">
        <div className="space-y-1">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            03 / Stage 3 — Text Representation (TF-IDF Matrix &amp; K-Means Clusters)
          </h2>
          <p className="text-sm text-zinc-700">
            Vectorized all {stage3_representation.matrix_shape[0]} reviews into a{" "}
            <code className="font-mono text-xs bg-zinc-100 px-1">
              {stage3_representation.matrix_shape[0]} &times;{" "}
              {stage3_representation.matrix_shape[1]}
            </code>{" "}
            L2-normalized TF-IDF matrix ({stage3_representation.sparsity_pct}% sparse,{" "}
            {stage3_representation.non_zero_entries.toLocaleString()} non-zero entries) and
            grouped them via Cosine K-Means (k=5).
          </p>
        </div>

        <div className="border border-zinc-200 divide-y divide-zinc-100">
          {stage3_representation.kmeans_clusters.map((cl) => (
            <div key={cl.cluster_id} className="p-3.5 space-y-1 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                <span className="font-semibold text-zinc-950">
                  Cluster {cl.cluster_id} ({cl.size} reviews)
                </span>
                <span className="text-zinc-600">Keywords: {cl.keywords.join(", ")}</span>
              </div>
              <p className="text-zinc-600">
                Sample:{" "}
                {cl.sample_review_ids
                  .map((id) => reviewById.get(id)?.title)
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Stage 4: Contrastive Language Modeling */}
      <section className="space-y-4 pb-8 border-b border-zinc-200">
        <div className="space-y-1">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            04 / Stage 4 — Contrastive Language Modeling (1–2★ Negative LM vs. 4–5★ Positive LM)
          </h2>
          <p className="text-sm text-zinc-700">
            Trained two separate Bigram Markov models with Laplace smoothing (&alpha;=0.5): Negative
            LM ({stage4_language_modeling.neg_transitions.toLocaleString()} transitions, vocab{" "}
            {stage4_language_modeling.neg_vocab_size}) vs. Positive LM (
            {stage4_language_modeling.pos_transitions.toLocaleString()} transitions, vocab{" "}
            {stage4_language_modeling.pos_vocab_size}). Negative LM perplexity rises from{" "}
            <strong>{stage4_language_modeling.neg_in_domain_perplexity}</strong> on negative reviews
            to <strong>{stage4_language_modeling.neg_on_pos_perplexity}</strong> on positive
            reviews.
          </p>
        </div>

        <div className="border border-zinc-200 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
              <tr>
                <th className="py-2 px-3 font-medium">Seed Word</th>
                <th className="py-2 px-3 font-medium">Next Words in 1–2★ Negative LM</th>
                <th className="py-2 px-3 font-medium">Next Words in 4–5★ Positive LM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {stage4_language_modeling.seed_comparisons.map((row) => (
                <tr key={row.seed}>
                  <td className="py-2 px-3 font-semibold text-zinc-950">{row.seed}</td>
                  <td className="py-2 px-3 text-zinc-700">
                    {row.negative_next
                      .map((w) => `${w.word} (${(w.prob * 100).toFixed(1)}%)`)
                      .join(", ") || "—"}
                  </td>
                  <td className="py-2 px-3 text-zinc-700">
                    {row.positive_next
                      .map((w) => `${w.word} (${(w.prob * 100).toFixed(1)}%)`)
                      .join(", ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Stage 5: Hugging Face Model Evaluation */}
      <section className="space-y-4 pb-8 border-b border-zinc-200">
        <div className="space-y-1">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            05 / Stage 5 — Pretrained Hugging Face Models &amp; Ground-Truth Evaluation
          </h2>
          <p className="text-sm text-zinc-700">
            Ran <code className="font-mono text-xs bg-zinc-100 px-1">{metadata.sentiment_model}</code>{" "}
            for sentiment classification and{" "}
            <code className="font-mono text-xs bg-zinc-100 px-1">{metadata.zeroshot_model}</code>{" "}
            for zero-shot root-cause triage. Evaluated sentiment predictions against all{" "}
            {stage5_huggingface_eval.evaluated_samples} polarized star-rated reviews (1–2★ vs.
            4–5★).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="grid grid-cols-2 border border-zinc-200 divide-x divide-y divide-zinc-200">
            <div className="p-3">
              <p className="text-[11px] font-mono text-zinc-500">Overall Accuracy</p>
              <p className="text-xl font-mono font-semibold tabular-nums">
                {stage5_huggingface_eval.accuracy_pct}%
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] font-mono text-zinc-500">Negative F1</p>
              <p className="text-xl font-mono font-semibold tabular-nums">
                {stage5_huggingface_eval.negative_f1}%
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] font-mono text-zinc-500">Positive F1</p>
              <p className="text-xl font-mono font-semibold tabular-nums">
                {stage5_huggingface_eval.positive_f1}%
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] font-mono text-zinc-500">Hidden Churn Flagged</p>
              <p className="text-xl font-mono font-semibold tabular-nums">
                {stage5_huggingface_eval.hidden_churn_total}
              </p>
            </div>
          </div>

          <div className="border border-zinc-200 overflow-x-auto">
            <table className="w-full text-center text-xs font-mono">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                <tr>
                  <th className="py-2 px-3 text-left font-medium">Actual \ Predicted</th>
                  <th className="py-2 px-3 font-medium">NEGATIVE</th>
                  <th className="py-2 px-3 font-medium">POSITIVE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {stage5_huggingface_eval.confusion_matrix.map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-3 text-left font-semibold bg-zinc-50 text-zinc-950">
                      {stage5_huggingface_eval.confusion_matrix_labels[idx]}
                    </td>
                    {row.map((val, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-2.5 px-3 tabular-nums ${
                          idx === cIdx ? "bg-zinc-950 text-white font-semibold" : "text-zinc-600"
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Reproducible Python Code */}
      <section className="space-y-6">
        <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          06 / Reproducible Python Scraper &amp; Hugging Face Pipeline Scripts
        </h2>
        <CodeBlock filename="python/01_scrape_reviews.py" code={PYTHON_CODE.scraper} />
        <CodeBlock filename="python/02_nlp_and_hf_pipeline.py" code={PYTHON_CODE.pipeline} />
      </section>

      <nav className="pt-6 border-t border-zinc-200 flex items-center justify-between text-xs sm:text-sm font-mono">
        <Link href="/reviews" className="text-zinc-600 hover:text-zinc-950">
          &larr; Scraped Reviews (600)
        </Link>
        <Link href="/" className="text-zinc-950 hover:underline">
          Product Health &rarr;
        </Link>
      </nav>
    </article>
  );
}
