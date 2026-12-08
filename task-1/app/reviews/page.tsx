import Link from "next/link";
import { ReviewsExplorer } from "@/components/ReviewsExplorer";
import { DATASET } from "@/lib/data";

export default function ReviewsPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2 pb-6 border-b border-zinc-200">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          Verifiable Scraped Corpus · data/raw_scraped_reviews.csv
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
          600 Scraped WordPress Reviews &amp; Source Links
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 max-w-3xl leading-relaxed">
          Every row below was scraped directly from WordPress.org using{" "}
          <code className="font-mono text-xs bg-zinc-100 px-1">BeautifulSoup</code>. Click{" "}
          <strong>Open Source &#8599;</strong> on any review to open its live webpage in a new tab,
          or click <strong>Find Similar (Cosine)</strong> to inspect its top TF-IDF neighbors.
        </p>
      </header>

      <ReviewsExplorer
        reviews={DATASET.reviews}
        plugins={DATASET.metadata.plugins}
      />

      <nav className="pt-6 border-t border-zinc-200 flex items-center justify-between text-xs sm:text-sm font-mono">
        <Link href="/" className="text-zinc-600 hover:text-zinc-950">
          &larr; Product Health
        </Link>
        <Link href="/pipeline" className="text-zinc-950 hover:underline">
          NLP &amp; HF Pipeline &rarr;
        </Link>
      </nav>
    </div>
  );
}
