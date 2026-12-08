import Link from "next/link";
import { AskWorkspace } from "@/components/AskWorkspace";
import { DATASET } from "@/lib/data";

export default function HomePage() {
  const { metadata, plugin_summaries } = DATASET;

  return (
    <div className="space-y-12">
      {/* Clean Product Hero + Ask Bar */}
      <section className="space-y-6 pb-10 border-b border-zinc-200">
        <header className="space-y-2">
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-zinc-950">
            Ask anything about WordPress plugin feedback.
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 max-w-2xl leading-relaxed">
            Search and analyze {metadata.total_reviews} real user reviews from WooCommerce,
            Elementor, Yoast SEO, and Wordfence — or paste a user complaint to classify its root
            cause and find matching reports.
          </p>
        </header>

        <AskWorkspace />
      </section>

      {/* Clean Product Overview Table (Abstracted — no ML jargon) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            Tracked Plugins Overview
          </h2>
          <div className="flex items-center gap-4 text-xs font-mono">
            <Link href="/reviews" className="underline text-zinc-700 hover:text-zinc-950">
              Browse all {metadata.total_reviews} reviews &rarr;
            </Link>
            <Link href="/details" className="underline text-zinc-950 hover:text-zinc-600">
              View NLP &amp; Model Details &rarr;
            </Link>
          </div>
        </div>

        <div className="border border-zinc-200 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
              <tr>
                <th className="py-2.5 px-3 font-medium">Plugin</th>
                <th className="py-2.5 px-3 font-medium">Reviews</th>
                <th className="py-2.5 px-3 font-medium">Avg Rating</th>
                <th className="py-2.5 px-3 font-medium">Negative Feedback</th>
                <th className="py-2.5 px-3 font-medium">Top Complaint Theme</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {plugin_summaries.map((ps) => {
                const topComplaint =
                  ps.top_causes
                    .filter((c) => c.label !== "Feature Praise")
                    .sort((a, b) => b.count - a.count)[0]?.label ?? "—";
                return (
                  <tr key={ps.plugin}>
                    <td className="py-3 px-3 font-semibold text-zinc-950">{ps.plugin}</td>
                    <td className="py-3 px-3 tabular-nums text-zinc-700">{ps.review_count}</td>
                    <td className="py-3 px-3 tabular-nums text-zinc-700">{ps.avg_stars}★</td>
                    <td className="py-3 px-3 tabular-nums text-zinc-950">
                      {ps.hf_negative_pct}%
                    </td>
                    <td className="py-3 px-3 text-zinc-700">{topComplaint}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
