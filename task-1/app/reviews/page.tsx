import Link from "next/link";
import { ReviewsExplorer } from "@/components/ReviewsExplorer";
import { DATASET } from "@/lib/data";

export default function ReviewsPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2 pb-6 border-b border-zinc-200">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          Scraped Dataset · data/raw_scraped_reviews.csv
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
          All {DATASET.metadata.total_reviews} Scraped WordPress Reviews
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 max-w-2xl leading-relaxed">
          Browse, search, and filter every scraped review across WooCommerce, Elementor, Yoast SEO,
          and Wordfence. Click <strong>Open Source &#8599;</strong> on any entry to verify the live
          review page on WordPress.org.
        </p>
      </header>

      <ReviewsExplorer
        reviews={DATASET.reviews}
        plugins={DATASET.metadata.plugins}
      />

      <nav className="pt-6 border-t border-zinc-200 flex items-center justify-between text-xs sm:text-sm font-mono">
        <Link href="/" className="text-zinc-600 hover:text-zinc-950">
          &larr; Ask
        </Link>
        <Link href="/details" className="text-zinc-950 hover:underline">
          View Details &rarr;
        </Link>
      </nav>
    </div>
  );
}
