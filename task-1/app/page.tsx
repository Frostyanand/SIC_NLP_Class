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
          Five Core NLP Pipeline Demonstrations
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 max-w-2xl leading-relaxed">
          Each tab above opens a dedicated page explaining the theory, the exact model built,
          interactive sample sets alongside custom user input, live mathematical interpretation,
          and the corresponding Python training and inference code.
        </p>
      </header>

      <section aria-label="NLP Topics Index">
        <div className="divide-y divide-zinc-200 border-b border-zinc-200">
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

      <section className="space-y-2 text-xs sm:text-sm text-zinc-600">
        <p className="font-mono text-zinc-950 uppercase tracking-wider text-xs">
          How to Navigate in Demo
        </p>
        <p className="leading-relaxed max-w-2xl">
          Use the top navigation tabs to switch directly between all five topics, load any of the
          preset sample sets with one click, or type your own sentences to observe the models update
          immediately.
        </p>
      </section>
    </div>
  );
}
