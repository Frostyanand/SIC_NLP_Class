import Link from "next/link";
import { LiveTriageBox } from "@/components/LiveTriageBox";
import { DATASET } from "@/lib/data";

export default function ProductHealthPage() {
  const { metadata, plugin_summaries, stage5_huggingface_eval, reviews } = DATASET;

  const rootCauseAgg = new Map<string, number>();
  for (const r of reviews) {
    rootCauseAgg.set(r.root_cause, (rootCauseAgg.get(r.root_cause) ?? 0) + 1);
  }
  const causeBreakdown = Array.from(rootCauseAgg.entries())
    .map(([label, count]) => ({
      label,
      count,
      pct: Number(((count / reviews.length) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.count - a.count);

  const highRiskChurnSamples = reviews
    .filter((r) => r.hidden_churn && r.stars >= 4)
    .sort((a, b) => b.hf_sentiment_score - a.hf_sentiment_score)
    .slice(0, 6);

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="space-y-2 pb-6 border-b border-zinc-200">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          SaaS Churn &amp; Release Risk Intelligence · n={metadata.total_reviews} Scraped Reviews
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
          WordPress Plugin Release Health &amp; Root-Cause Triage
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 max-w-3xl leading-relaxed">
          Scraped from public{" "}
          <a
            href="https://wordpress.org/support/plugin/woocommerce/reviews/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-zinc-900"
          >
            WordPress.org review pages
          </a>{" "}
          across four flagship software products (WooCommerce, Elementor, Yoast SEO, Wordfence).
          Every review is processed through Preprocessing, TF-IDF Mining, Cosine Representation,
          Contrastive N-gram Language Modeling, and two pretrained Hugging Face DistilBERT models.
        </p>
      </header>

      {/* Executive KPIs */}
      <section className="grid grid-cols-2 sm:grid-cols-4 border border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
        <div className="p-4">
          <p className="text-[11px] font-mono uppercase text-zinc-500">Scraped Reviews</p>
          <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
            {metadata.total_reviews}
          </p>
          <p className="text-[11px] font-mono text-zinc-500 mt-0.5">120 per star rating (1–5★)</p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-mono uppercase text-zinc-500">DistilBERT Accuracy</p>
          <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
            {stage5_huggingface_eval.accuracy_pct}%
          </p>
          <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
            vs. {stage5_huggingface_eval.evaluated_samples} polarized stars
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-mono uppercase text-zinc-500">Hidden Churn Alerts</p>
          <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
            {stage5_huggingface_eval.hidden_churn_total}
          </p>
          <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
            3–5★ reviews flagged NEGATIVE
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-mono uppercase text-zinc-500">Top Complaint Driver</p>
          <p className="text-lg sm:text-xl font-mono font-semibold mt-1">
            {causeBreakdown.find((c) => c.label !== "Feature Praise")?.label ?? "—"}
          </p>
          <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
            via Zero-Shot MNLI Triage
          </p>
        </div>
      </section>

      {/* Per-Plugin Health Scorecard */}
      <section className="space-y-3 pb-8 border-b border-zinc-200">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            01 / Plugin Health &amp; Mined Pain-Point Comparison
          </h2>
          <span className="text-xs font-mono text-zinc-500">
            150 balanced reviews per product (30 per star rating)
          </span>
        </div>

        <div className="border border-zinc-200 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
              <tr>
                <th className="py-2.5 px-3 font-medium">Product</th>
                <th className="py-2.5 px-3 font-medium">Reviews</th>
                <th className="py-2.5 px-3 font-medium">Avg Stars</th>
                <th className="py-2.5 px-3 font-medium">HF Negative %</th>
                <th className="py-2.5 px-3 font-medium">Hidden Churn</th>
                <th className="py-2.5 px-3 font-medium">Top Mined Negative Bigrams</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {plugin_summaries.map((ps) => (
                <tr key={ps.plugin}>
                  <td className="py-3 px-3 font-semibold text-zinc-950">{ps.plugin}</td>
                  <td className="py-3 px-3 tabular-nums text-zinc-700">{ps.review_count}</td>
                  <td className="py-3 px-3 tabular-nums text-zinc-700">{ps.avg_stars}★</td>
                  <td className="py-3 px-3 tabular-nums font-semibold text-zinc-950">
                    {ps.hf_negative_pct}%
                  </td>
                  <td className="py-3 px-3 tabular-nums text-zinc-900">
                    {ps.hidden_churn_count} alerts
                  </td>
                  <td className="py-3 px-3 text-zinc-600">
                    {ps.negative_bigrams
                      .slice(0, 3)
                      .map((b) => b.bigram)
                      .join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Root Cause Breakdown + Hidden Churn Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8 border-b border-zinc-200">
        <div className="space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            02 / Zero-Shot Root-Cause Distribution (DistilBERT MNLI)
          </h2>
          <div className="border border-zinc-200 divide-y divide-zinc-100">
            {causeBreakdown.map((item) => (
              <div key={item.label} className="p-3 space-y-1.5">
                <div className="flex items-baseline justify-between text-xs font-mono">
                  <span className="font-semibold text-zinc-950">{item.label}</span>
                  <span className="text-zinc-600 tabular-nums">
                    {item.count} reviews ({item.pct}%)
                  </span>
                </div>
                <div className="w-full h-1.5 bg-zinc-200">
                  <div
                    className="h-1.5 bg-zinc-950"
                    style={{ width: `${Math.round(item.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              03 / Hidden Churn Alerts (4–5★ Rating, Negative Text)
            </h2>
            <Link href="/reviews" className="text-xs font-mono underline text-zinc-700">
              View all &rarr;
            </Link>
          </div>
          <div className="border border-zinc-200 divide-y divide-zinc-100">
            {highRiskChurnSamples.map((r) => (
              <div key={r.id} className="p-3 space-y-1 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                  <span className="font-semibold text-zinc-950">
                    {r.plugin} · {r.stars}★ &rarr; NEGATIVE (
                    {(r.hf_sentiment_score * 100).toFixed(1)}%)
                  </span>
                  <a
                    href={r.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-zinc-950 hover:text-zinc-600"
                  >
                    Open Source &#8599;
                  </a>
                </div>
                <p className="text-zinc-800 leading-relaxed">
                  <strong>{r.title}:</strong> {r.body.slice(0, 175)}
                  {r.body.length > 175 ? "..." : ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live New Review / Ticket Triage */}
      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            04 / Live Ticket &amp; Review Triage
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            Paste any unseen user review or bug complaint to classify its sentiment &amp; root cause,
            compare its perplexity under the Negative vs. Positive Language Models, and surface the 3
            closest real scraped reviews via Cosine Similarity.
          </p>
        </div>
        <LiveTriageBox />
      </section>
    </div>
  );
}
