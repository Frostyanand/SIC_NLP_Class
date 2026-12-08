import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { DetailsRunner } from "@/components/DetailsRunner";
import { LiveReviewTracer } from "@/components/LiveReviewTracer";
import { DATASET } from "@/lib/data";
import { PYTHON_CODE } from "@/lib/nlp/pythonCode";

export default function ViewDetailsPage() {
  return (
    <article className="space-y-10">
      <header className="space-y-2 pb-6 border-b border-zinc-200">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          Pipeline Internals &amp; Model Audit
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
          Scraped Data, NLP Pipeline &amp; Live Model Execution
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 max-w-2xl leading-relaxed">
          Test any unseen comment or review live through every NLP stage and classifier below, or
          run the batch pipeline across all {DATASET.metadata.total_reviews} scraped WordPress.org
          reviews to inspect what gets fed into the Hugging Face DistilBERT models.
        </p>
        <div className="pt-2">
          <Link
            href="/reviews"
            className="text-xs font-mono underline text-zinc-950 hover:text-zinc-600"
          >
            Browse all {DATASET.metadata.total_reviews} raw scraped reviews &amp; source links &rarr;
          </Link>
        </div>
      </header>

      <LiveReviewTracer />

      <section className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          02 / Full 600-Review Corpus Pipeline &amp; Hugging Face Evaluation
        </h2>
        <DetailsRunner />
      </section>

      <section className="space-y-6 pt-4 border-t border-zinc-200">
        <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          03 / Python Scraper &amp; Hugging Face Pipeline Source
        </h2>
        <CodeBlock filename="python/01_scrape_reviews.py" code={PYTHON_CODE.scraper} />
        <CodeBlock filename="python/02_nlp_and_hf_pipeline.py" code={PYTHON_CODE.pipeline} />
      </section>

      <nav className="pt-6 border-t border-zinc-200 flex items-center justify-between text-xs sm:text-sm font-mono">
        <Link href="/reviews" className="text-zinc-600 hover:text-zinc-950">
          &larr; Reviews (600)
        </Link>
        <Link href="/" className="text-zinc-950 hover:underline">
          Ask &rarr;
        </Link>
      </nav>
    </article>
  );
}
