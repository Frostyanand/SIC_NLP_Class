import Link from "next/link";

const MODULES = [
  {
    num: "01",
    href: "/text-mining",
    title: "Text Mining",
    method: "TF-IDF Keywords · Bigram PMI · Central Sentence",
    summary:
      "Extract salient domain terms, frequent multi-word collocations, numeric signals, and the most representative sentence from unstructured text corpora.",
  },
  {
    num: "02",
    href: "/text-preprocessing",
    title: "Text Preprocessing",
    method: "Lowercasing · Noise Removal · Stopwords · Stem / Lemma",
    summary:
      "Inspect raw noisy text transform step-by-step into clean canonical tokens and measure vocabulary size reduction.",
  },
  {
    num: "03",
    href: "/text-representation",
    title: "Text Representation",
    method: "Bag-of-Words · TF-IDF Vectors · Cosine Similarity",
    summary:
      "Convert 5–10 sentences into numerical vectors, inspect the document-term matrix, and compute pairwise cosine similarity.",
  },
  {
    num: "04",
    href: "/language-modeling",
    title: "Language Modeling",
    method: "Bigram / Trigram · Laplace Smoothing · Perplexity",
    summary:
      "Train an N-gram probability model on a corpus, inspect next-word distributions, score sentence perplexity, and generate continuations.",
  },
  {
    num: "05",
    href: "/classification",
    title: "Text Classification",
    method: "Multinomial Naive Bayes · Cosine Similarity Grouping",
    summary:
      "Classify unseen sentences into learned categories with word-level evidence, or group 5–10 sentences automatically by cosine similarity.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <header className="space-y-3 pb-8 border-b border-zinc-200">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          Natural Language Processing — Classroom Interactive Lab
        </p>
        <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-zinc-950">
          End-to-End NLP Project &amp; Core Pipeline Modules
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 max-w-2xl leading-relaxed">
          Start with the live <strong>End-to-End Project</strong> that fetches real Hacker News
          developer discussions and runs all five NLP stages into a sentiment and pain-point report,
          or inspect each algorithm individually across tabs 1–5.
        </p>
      </header>

      {/* Featured End-to-End Mini Project Row */}
      <section className="border border-zinc-950 p-5 sm:p-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            Complete Mini Project
          </p>
          <span className="text-xs font-mono text-zinc-600">
            Hacker News API &rarr; 5-Stage NLP &rarr; Sentiment &amp; Pain-Point Radar
          </span>
        </div>
        <h2 className="text-lg sm:text-xl font-semibold text-zinc-950">
          Live Tech Feedback &amp; Pain-Point Radar
        </h2>
        <p className="text-sm text-zinc-700 leading-relaxed max-w-2xl">
          Enter any product or technology (such as Docker, Next.js, or Samsung), fetch live
          comments from the Hacker News Algolia API, train and evaluate a Multinomial Naive Bayes
          model (80/20 split), run Preprocessing, Mining, TF-IDF Similarity, and N-gram LM, and
          output categorized sentiment + recurring complaint themes.
        </p>
        <div className="pt-1">
          <Link
            href="/project"
            className="inline-block px-4 py-2 text-xs sm:text-sm font-mono bg-zinc-950 text-white hover:bg-zinc-800 transition-colors"
          >
            Open End-to-End Project &rarr;
          </Link>
        </div>
      </section>

      <section aria-label="NLP Topics Index" className="space-y-3">
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          Individual Algorithm Explorers (Topics 01–05)
        </p>
        <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
          {MODULES.map((mod) => (
            <Link
              key={mod.href}
              href={mod.href}
              className="group block py-5 sm:py-6 hover:bg-zinc-50 transition-colors -mx-2 px-2"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="text-xs font-mono text-zinc-400 group-hover:text-zinc-950">
                    {mod.num}
                  </span>
                  <h2 className="text-base sm:text-lg font-semibold text-zinc-950 group-hover:underline">
                    {mod.title}
                  </h2>
                </div>
                <span className="text-xs font-mono text-zinc-500 pl-7 sm:pl-0">
                  {mod.method}
                </span>
              </div>
              <p className="mt-2 pl-7 text-sm text-zinc-600 leading-relaxed max-w-2xl">
                {mod.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
