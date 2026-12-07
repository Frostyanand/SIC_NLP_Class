import type { LabeledExample } from "./engine";

export const MINING_SAMPLES = [
  {
    id: "ai-news",
    label: "Sample 1: AI & Semiconductor Briefs (10 lines)",
    lines: [
      "Samsung Electronics unveiled a new 3nm neural processor for edge inference devices.",
      "Edge inference reduces cloud latency by 45% in real-time speech translation.",
      "Transformer language models rely on matrix multiplication across GPU memory bandwidth.",
      "Samsung Research published open benchmarks evaluating quantized neural models on mobile chips.",
      "Quantized neural models preserve 98.2% accuracy while shrinking memory footprint.",
      "Semiconductor fabrication plants require extreme ultraviolet lithography for sub-5nm nodes.",
      "On-device natural language processing enables private voice assistants without internet access.",
      "Mobile chips increasingly pair dedicated NPU cores with high-bandwidth LPDDR5X memory.",
      "Developers optimize transformer attention layers to run smoothly on smartphone hardware.",
      "Hardware-aware quantization bridges deep learning research and consumer semiconductor products.",
    ],
  },
  {
    id: "climate-energy",
    label: "Sample 2: Grid & Clean Energy Reports (9 lines)",
    lines: [
      "Solar photovoltaic installations grew by 32% across industrial microgrids in 2025.",
      "Utility-scale lithium battery storage stabilizes renewable grid frequency during peak evening demand.",
      "Offshore wind turbines generate consistent baseload power along coastal transmission corridors.",
      "Smart grid sensors detect voltage fluctuations and reroute electricity automatically.",
      "Battery storage costs fell 18% due to iron-phosphate cathode chemistry improvements.",
      "Industrial microgrids combine solar arrays with battery storage to cut diesel backup usage.",
      "Transmission bottlenecks delay clean energy interconnection in rural solar regions.",
      "Grid-forming inverters allow solar and wind farms to maintain stable AC grid inertia.",
      "Demand-response algorithms shift electric vehicle charging away from evening peak hours.",
    ],
  },
  {
    id: "product-reviews",
    label: "Sample 3: Hardware Product Reviews (10 lines)",
    lines: [
      "Battery life easily lasts 14 hours of continuous coding and browser tabs.",
      "The matte display eliminates glare completely under bright classroom fluorescent lighting.",
      "Keyboard key travel feels crisp, quiet, and comfortable during long typing sessions.",
      "Fan noise remains silent during web browsing, though compilation warms the chassis slightly.",
      "USB-C charging reaches 80% capacity in 42 minutes using the compact 65W adapter.",
      "The aluminum chassis resists fingerprints and feels rigid without adding backpack weight.",
      "Trackpad palm rejection works reliably while typing long technical documents.",
      "Speaker clarity is decent for lecture recordings, though bass response stays minimal.",
      "Battery life drops to 8 hours when running local container builds continuously.",
      "Overall build quality and matte display ergonomics justify the mid-range price tag.",
    ],
  },
];

export const PREPROCESSING_SAMPLES = [
  {
    id: "noisy-social",
    label: "Sample 1: Noisy Social Posts",
    text: `OMG!! Running 3 different NLP models right now @ https://demo.local/test #MachineLearning 🚀
The students were studying tokenization, stemming, and lemmatization in today's class!!
Wait... why are computers classifying "running", "runs", and "ran" as completely DIFFERENT words?!
Check <div class="note">results</div>: 92.5% accuracy achieved after cleaning noisy punctuation & stopwords!`,
  },
  {
    id: "academic-abstract",
    label: "Sample 2: Research Abstract Excerpt",
    text: `Natural language processing systems are rapidly evolving for multilingual document understanding.
In this paper, we analyzed 12,400 clinical records containing abbreviated terms, formatting artifacts, and irregular verbs.
Our experiments demonstrate that normalizing morphological variants (e.g., "studies", "studying", "studied") reduces vocabulary sparsity by 38.4% without harming downstream classification!`,
  },
  {
    id: "support-tickets",
    label: "Sample 3: Customer Support Logs",
    text: `[TICKET #4091] User reported: "My payment FAILED twice!! Can't login to https://pay.example.com/billing :("
[TICKET #4092] Customer was trying to cancel subscriptions, got charged $49.99 unexpectedly...
[TICKET #4093] Requesting invoice PDFs for March & April — accounts were merged yesterday.`,
  },
];

export const REPRESENTATION_SAMPLES = [
  {
    id: "mixed-topics",
    label: "Sample 1: Mixed Topics (10 sentences)",
    query: "Neural networks learn vector representations from large text corpora.",
    sentences: [
      "Neural networks learn dense vector representations from text.",
      "Deep learning models transform words into numerical vectors.",
      "Cosine similarity measures the angle between two document vectors.",
      "Fresh pasta dough requires flour, eggs, and steady kneading.",
      "Simmer the tomato sauce slowly with garlic and fresh basil leaves.",
      "Roasting coffee beans develops rich caramel and chocolate aromas.",
      "Orbital telescopes capture infrared light from distant galaxies.",
      "Mars rovers analyze ancient riverbeds for traces of liquid water.",
      "Solar flares eject charged particles toward Earth's magnetic field.",
      "TF-IDF weights rare informative words higher than common stopwords.",
    ],
  },
  {
    id: "nlp-concepts",
    label: "Sample 2: Overlapping NLP Sentences (8 sentences)",
    query: "How do sparse TF-IDF vectors compare sentence similarity?",
    sentences: [
      "Bag of words counts word occurrences without tracking word order.",
      "TF-IDF scales word counts by inverse document frequency across the corpus.",
      "Cosine similarity computes vector alignment regardless of sentence length.",
      "Euclidean distance grows larger when documents have different word counts.",
      "Stopword filtering removes frequent function words before vectorization.",
      "Stemming chops word suffixes to merge related morphological forms.",
      "Bigram features capture adjacent two-word phrases in text vectors.",
      "Sparse document vectors contain mostly zeros across a large vocabulary.",
    ],
  },
  {
    id: "paraphrase-contrast",
    label: "Sample 3: Paraphrases vs. Contrasts (8 sentences)",
    query: "The server crashed because memory usage exceeded the limit.",
    sentences: [
      "The backend server crashed after memory consumption hit the maximum limit.",
      "High RAM usage caused the web server process to crash suddenly.",
      "Database backups completed successfully overnight with zero errors.",
      "Automated backups ran cleanly and verified all database snapshots.",
      "Students trained a linear classifier on labeled movie reviews.",
      "The sentiment model predicted positive ratings on movie review datasets.",
      "Heavy rain delayed regional flights at the international airport.",
      "Airport departures were postponed due to severe thunderstorm weather.",
    ],
  },
];

export const LM_SAMPLES = [
  {
    id: "nlp-prose",
    label: "Sample 1: NLP Lecture Notes",
    prefix: "the language model",
    testSentence: "the language model predicts the next word",
    corpus: `the language model predicts the next word in a sequence.
a bigram language model uses the previous word to estimate probability.
a trigram language model uses the previous two words as context.
smooth probability distributions prevent zero probability on unseen words.
the neural network learns vector representations from the training corpus.
the training corpus shapes every probability estimate in the language model.
good language models assign high probability to fluent natural sentences.
high perplexity means the language model is surprised by the test sentence.
low perplexity means the language model predicts the test sentence well.`,
  },
  {
    id: "shakespeare",
    label: "Sample 2: Classical Verse Patterns",
    prefix: "to be or",
    testSentence: "to be or not to be",
    corpus: `to be or not to be that is the question.
whether tis nobler in the mind to suffer the slings and arrows.
all the world is a stage and all the men and women merely players.
some are born great some achieve greatness and some have greatness thrust upon them.
the course of true love never did run smooth.
love looks not with the eyes but with the mind.
brevity is the soul of wit and tediousness the limbs.
we know what we are but know not what we may be.`,
  },
  {
    id: "weather-chat",
    label: "Sample 3: Simple Conversational Corpus",
    prefix: "i will go",
    testSentence: "i will go to the library today",
    corpus: `i will go to the library today to study machine learning.
i will go to the cafe after class with my friends.
we can train the model on clean text data tomorrow.
we can test the model on new sentences after training.
she likes to read books about algorithms and probability.
he likes to write clean python code for data analysis.
the weather is sunny today and the sky is clear.
the weather is cold tonight so bring a warm jacket.`,
  },
];

export const CLASSIFICATION_SUPERVISED_SAMPLES: {
  id: string;
  label: string;
  train: LabeledExample[];
  testSentences: string[];
}[] = [
  {
    id: "topic-3class",
    label: "Sample 1: News Topics (Tech / Sports / Finance)",
    train: [
      { label: "Tech", text: "New neural chip accelerates machine learning inference on laptops." },
      { label: "Tech", text: "Open source compiler update improves WebAssembly runtime memory speed." },
      { label: "Tech", text: "Cloud database engine adds vector indexing for semantic search queries." },
      { label: "Tech", text: "Smartphone operating system ships end to end encrypted messaging." },
      { label: "Sports", text: "Striker scored two goals in stoppage time to win the championship match." },
      { label: "Sports", text: "Olympic sprinter broke the stadium track record in the final heat." },
      { label: "Sports", text: "Basketball coach praised defensive rebounds during the playoff series." },
      { label: "Sports", text: "Tennis champion advanced to the semifinal after three tiebreak sets." },
      { label: "Finance", text: "Central bank held interest rates steady amid cooling inflation figures." },
      { label: "Finance", text: "Quarterly corporate earnings beat Wall Street revenue forecasts." },
      { label: "Finance", text: "Bond yields climbed after treasury auction demand softened." },
      { label: "Finance", text: "Retail bank expanded small business credit lines for manufacturing." },
    ],
    testSentences: [
      "The software team deployed a faster compiler for neural network inference.",
      "Our goalkeeper saved a penalty kick in the final minute of the match.",
      "Inflation cooled slightly while treasury bond yields edged higher.",
      "Investors reviewed quarterly revenue guidance before the central bank meeting.",
      "The midfielder delivered an assist to seal the playoff victory.",
      "Vector search indexing reduced query latency across cloud servers.",
    ],
  },
  {
    id: "sentiment-3class",
    label: "Sample 2: Product Sentiment (Positive / Negative / Neutral)",
    train: [
      { label: "Positive", text: "Fantastic build quality, fast performance, and crisp display clarity." },
      { label: "Positive", text: "Setup took five minutes and the battery easily lasted all day." },
      { label: "Positive", text: "Super responsive keyboard and silent cooling fans, highly recommended." },
      { label: "Negative", text: "Terrible battery drain, constant overheating, and sluggish software bugs." },
      { label: "Negative", text: "The charger broke within two weeks and customer support never replied." },
      { label: "Negative", text: "Disappointing screen brightness and flimsy plastic hinges." },
      { label: "Neutral", text: "Package arrived on Tuesday afternoon in standard cardboard box." },
      { label: "Neutral", text: "Includes a 65W power adapter, braided cable, and printed manual." },
      { label: "Neutral", text: "Device weighs 1.4 kilograms and supports Wi-Fi 6E connectivity." },
    ],
    testSentences: [
      "Amazing battery life and super crisp screen, I love using it daily.",
      "Software crashes constantly and the plastic hinge feels flimsy.",
      "The box includes a USB-C cable and quick start manual.",
      "Overheating fans and terrible battery drain ruined my workflow.",
      "Fast setup and responsive keyboard made coding enjoyable.",
    ],
  },
  {
    id: "support-triage",
    label: "Sample 3: Support Triage (Billing / Technical / Account)",
    train: [
      { label: "Billing", text: "Duplicate credit card charge appeared on my monthly subscription invoice." },
      { label: "Billing", text: "Please refund the accidental annual renewal and update tax receipt." },
      { label: "Billing", text: "Payment failed when updating expired Visa card on billing page." },
      { label: "Technical", text: "API endpoint returns 502 gateway timeout error on POST requests." },
      { label: "Technical", text: "Dashboard chart fails to render after uploading CSV dataset." },
      { label: "Technical", text: "Python SDK throws SSL certificate verification error on Windows." },
      { label: "Account", text: "Forgot password reset link expired before I could verify two-factor code." },
      { label: "Account", text: "Need to transfer workspace ownership and add a new team member." },
      { label: "Account", text: "Locked out of account after changing authenticator phone number." },
    ],
    testSentences: [
      "My credit card was charged twice for the monthly subscription invoice.",
      "The API server keeps returning a 502 timeout error during uploads.",
      "I lost my two-factor authenticator phone and cannot reset my password.",
      "Can you add two new teammates to our workspace account?",
      "Downloading the billing tax receipt throws an unexpected server error.",
    ],
  },
];

export const CLASSIFICATION_SIMILARITY_SAMPLES = [
  {
    id: "ten-mixed",
    label: "Sample 1: 10 Mixed Sentences (3 Topic Clusters)",
    k: 3,
    sentences: [
      "Python scripts clean noisy datasets before training machine learning models.",
      "TF-IDF vectors convert text documents into weighted numerical features.",
      "Cosine similarity groups sentences that share informative keywords.",
      "Sourdough bread rises slowly when wild yeast ferments the flour.",
      "Simmer roasted tomatoes with garlic and olive oil for rich pasta sauce.",
      "Freshly ground espresso beans brew aromatic coffee under high pressure.",
      "Satellite telescopes observe distant exoplanets orbiting faint stars.",
      "Mars landers drill into basalt rock to examine mineral composition.",
      "Solar wind particles collide with Earth's upper atmosphere near the poles.",
      "Supervised Naive Bayes models predict category labels from word probabilities.",
    ],
  },
  {
    id: "ten-nlp-pipeline",
    label: "Sample 2: 10 NLP & Systems Sentences (3 Clusters)",
    k: 3,
    sentences: [
      "Tokenization splits raw sentences into individual words and symbols.",
      "Lemmatization maps inflected verbs back to their dictionary base form.",
      "Stopword removal filters common words like the, is, and of.",
      "Docker containers package application dependencies for consistent cloud deployment.",
      "Kubernetes orchestrates container replicas across distributed worker nodes.",
      "Load balancers route incoming HTTP traffic across healthy backend servers.",
      "SQL indexes speed up relational table lookups on primary keys.",
      "Database transactions guarantee atomic commits even during power loss.",
      "PostgreSQL query planners choose hash joins for large table merges.",
      "Porter stemming strips word suffixes to reduce vocabulary size.",
    ],
  },
  {
    id: "ten-campus",
    label: "Sample 3: 10 Campus & Daily Sentences (3 Clusters)",
    k: 3,
    sentences: [
      "The morning lecture covered probability theory and Bayes theorem.",
      "Students submitted their Python notebooks before the Friday deadline.",
      "Exam review sessions start at 4 PM in the main auditorium.",
      "Heavy monsoon rain flooded the streets near the railway station.",
      "Afternoon thunderstorms delayed evening commuter trains by thirty minutes.",
      "The weather forecast predicts cool winds and clear skies tomorrow.",
      "The basketball team practiced free throws and zone defense drills.",
      "Our college striker scored twice in the inter-university football match.",
      "Badminton doubles finals begin right after the track relay race.",
      "Professor shared sample datasets for the natural language processing assignment.",
    ],
  },
];
