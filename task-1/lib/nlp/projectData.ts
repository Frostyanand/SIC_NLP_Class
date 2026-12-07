import type { LabeledExample } from "./engine";

export interface HNComment {
  id: string;
  author: string;
  storyTitle: string;
  createdAt: string;
  text: string;
}

export interface CachedSnapshot {
  stories: string[];
  comments: HNComment[];
}

export const PROJECT_PRESETS = [
  { id: "Docker", label: "Sample 1: Docker" },
  { id: "Next.js", label: "Sample 2: Next.js" },
  { id: "Samsung", label: "Sample 3: Samsung" },
] as const;

export const LABELED_FEEDBACK_DATASET: LabeledExample[] = [
  {
    "label": "Positive",
    "text": "Great performance and fast build times after upgrading our production cluster."
  },
  {
    "label": "Positive",
    "text": "Love how clean and reliable the API feels compared to older tooling."
  },
  {
    "label": "Positive",
    "text": "Works smoothly out of the box with clear documentation and zero configuration issues."
  },
  {
    "label": "Positive",
    "text": "Battery life is impressive and the display stays bright and sharp outdoors."
  },
  {
    "label": "Positive",
    "text": "Awesome stability in production, low memory usage, and helpful error messages."
  },
  {
    "label": "Positive",
    "text": "Best developer experience we adopted this year; onboarding was fast and easy."
  },
  {
    "label": "Positive",
    "text": "Super reliable deployments and fast startup speed even on modest hardware."
  },
  {
    "label": "Positive",
    "text": "Clean architecture, solid compatibility, and responsive open source maintainers."
  },
  {
    "label": "Positive",
    "text": "Switched last month and cold start latency dropped significantly with stable throughput."
  },
  {
    "label": "Positive",
    "text": "Excellent build quality, silent cooling fan, and great battery efficiency."
  },
  {
    "label": "Positive",
    "text": "Really appreciate the sensible defaults, clean logs, and easy debugging workflow."
  },
  {
    "label": "Positive",
    "text": "Fast incremental builds and accurate TypeScript types saved our team hours."
  },
  {
    "label": "Positive",
    "text": "Solid upgrade path with zero breaking regressions and improved memory efficiency."
  },
  {
    "label": "Positive",
    "text": "Works reliably across Linux and macOS with predictable performance under load."
  },
  {
    "label": "Positive",
    "text": "Great value for money, durable hardware, and crisp screen clarity."
  },
  {
    "label": "Positive",
    "text": "Helpful community support, clean documentation, and smooth setup process."
  },
  {
    "label": "Positive",
    "text": "Impressive speed boost after enabling local caching in our CI pipeline."
  },
  {
    "label": "Positive",
    "text": "Very happy with the stability, clean UI, and low resource footprint."
  },
  {
    "label": "Positive",
    "text": "Simple configuration, fast execution, and reliable automated rollbacks."
  },
  {
    "label": "Positive",
    "text": "Love the lightweight runtime and straightforward documentation examples."
  },
  {
    "label": "Positive",
    "text": "Consistent performance and smooth developer workflow across local and cloud environments."
  },
  {
    "label": "Positive",
    "text": "Strong ecosystem, great tooling, and rock-solid production reliability."
  },
  {
    "label": "Positive",
    "text": "Noticeably faster startup and cleaner error reporting than previous versions."
  },
  {
    "label": "Positive",
    "text": "Excellent hardware ergonomics, crisp keyboard, and long battery endurance."
  },
  {
    "label": "Positive",
    "text": "Painless migration, clean defaults, and fast test execution."
  },
  {
    "label": "Positive",
    "text": "Appreciated how fast the maintainers fixed that bug and shipped a clean patch."
  },
  {
    "label": "Positive",
    "text": "Zero downtime over months in production with predictable memory usage."
  },
  {
    "label": "Positive",
    "text": "Great open source tooling that simplified our entire deployment workflow."
  },
  {
    "label": "Positive",
    "text": "Very smooth user experience, fast rendering, and zero noticeable lag."
  },
  {
    "label": "Positive",
    "text": "Reliable sync, clean design, and impressive battery life on daily commutes."
  },
  {
    "label": "Positive",
    "text": "Fast query speed, low memory footprint, and clear setup instructions."
  },
  {
    "label": "Positive",
    "text": "Works great on ARM laptops with silent fans and solid battery performance."
  },
  {
    "label": "Positive",
    "text": "Super clean interface, intuitive controls, and reliable background sync."
  },
  {
    "label": "Positive",
    "text": "Great reliability and noticeably faster compile times on large repositories."
  },
  {
    "label": "Positive",
    "text": "Clean API surface, fast runtime, and great backward compatibility."
  },
  {
    "label": "Positive",
    "text": "Very pleased with the crisp display, fast charging, and sturdy build quality."
  },
  {
    "label": "Positive",
    "text": "Helpful documentation and fast local builds made prototyping effortless."
  },
  {
    "label": "Positive",
    "text": "Solid performance improvement and lower CPU usage after the latest update."
  },
  {
    "label": "Positive",
    "text": "Love how fast and predictable container builds run with the new caching layer."
  },
  {
    "label": "Positive",
    "text": "Clean engineering, fast response times, and reliable production behavior."
  },
  {
    "label": "Negative",
    "text": "Constant memory leaks and high CPU usage drain battery within two hours."
  },
  {
    "label": "Negative",
    "text": "Breaking changes in every release force painful rewrites and waste time."
  },
  {
    "label": "Negative",
    "text": "Crashes repeatedly on Windows with cryptic error messages and broken plugins."
  },
  {
    "label": "Negative",
    "text": "Slow build times, bloated dependencies, and terrible cold start latency."
  },
  {
    "label": "Negative",
    "text": "Forced login walls and invasive telemetry inside paid software are unacceptable."
  },
  {
    "label": "Negative",
    "text": "Frustrating pricing hikes while free limits keep shrinking every quarter."
  },
  {
    "label": "Negative",
    "text": "Outdated documentation, broken examples, and unresponsive customer support."
  },
  {
    "label": "Negative",
    "text": "Thermal throttling under load causes noisy fans and sluggish UI freezes."
  },
  {
    "label": "Negative",
    "text": "Regression in the latest update broke caching and caused production timeouts."
  },
  {
    "label": "Negative",
    "text": "Too much hidden magic and brittle configuration make debugging a nightmare."
  },
  {
    "label": "Negative",
    "text": "Poor battery life, laggy scrolling, and flaky Bluetooth connectivity."
  },
  {
    "label": "Negative",
    "text": "Vendor lock-in and confusing licensing terms frustrate enterprise teams."
  },
  {
    "label": "Negative",
    "text": "The upgrade corrupted local state and failed silently with 502 gateway errors."
  },
  {
    "label": "Negative",
    "text": "Excessive disk bloat and slow background daemons stall the whole laptop."
  },
  {
    "label": "Negative",
    "text": "Bug reports get ignored for months while unstable features keep shipping."
  },
  {
    "label": "Negative",
    "text": "Terrible release quality; clearly shipped without proper regression testing."
  },
  {
    "label": "Negative",
    "text": "Rate limits and slow container pulls blocked our automated CI deployments."
  },
  {
    "label": "Negative",
    "text": "Unusable offline without mandatory cloud authentication and account sync."
  },
  {
    "label": "Negative",
    "text": "Memory spikes crash the dev server during normal file edits and hot reload."
  },
  {
    "label": "Negative",
    "text": "Flimsy hardware hinges, dim screen, and overpriced replacement parts."
  },
  {
    "label": "Negative",
    "text": "Confusing stack traces hide the real root cause of runtime failures."
  },
  {
    "label": "Negative",
    "text": "Ads in the default system menu feel intrusive and degrade the user experience."
  },
  {
    "label": "Negative",
    "text": "Broken file watcher performance makes saving files lag for several seconds."
  },
  {
    "label": "Negative",
    "text": "Awful customer service and impossible subscription cancellation dark patterns."
  },
  {
    "label": "Negative",
    "text": "High RAM consumption and frequent crashes make the tool unreliable daily."
  },
  {
    "label": "Negative",
    "text": "Slow startup, bloated bundle size, and frustrating breaking API changes."
  },
  {
    "label": "Negative",
    "text": "Deleting community repositories without warning destroyed developer trust."
  },
  {
    "label": "Negative",
    "text": "Frequent timeout failures and stale cache bugs broke production checkout."
  },
  {
    "label": "Negative",
    "text": "Disappointing performance regression and noisy fan spin even when idle."
  },
  {
    "label": "Negative",
    "text": "Painful upgrade process with broken dependencies and zero migration tooling."
  },
  {
    "label": "Negative",
    "text": "Laggy interface, high latency, and annoying popups asking to re-authenticate."
  },
  {
    "label": "Negative",
    "text": "Unreliable builds and cryptic permission errors wasted half our sprint."
  },
  {
    "label": "Negative",
    "text": "Terrible battery drain after the update and overheating during video calls."
  },
  {
    "label": "Negative",
    "text": "Overcomplicated setup, slow runtime, and frustrating error handling."
  },
  {
    "label": "Negative",
    "text": "Broken backward compatibility forced us to pin old versions indefinitely."
  },
  {
    "label": "Negative",
    "text": "Slow network requests, frequent 500 errors, and poor diagnostic logs."
  },
  {
    "label": "Negative",
    "text": "Invasive tracking telemetry and annoying upsell banners everywhere."
  },
  {
    "label": "Negative",
    "text": "Crashes on startup whenever background sync encounters large files."
  },
  {
    "label": "Negative",
    "text": "High CPU spikes, sluggish scrolling, and unreliable search indexing."
  },
  {
    "label": "Negative",
    "text": "Frustrating bugs in caching headers broke stale page invalidation."
  },
  {
    "label": "Neutral",
    "text": "Does this release support ARM64 Linux containers natively?"
  },
  {
    "label": "Neutral",
    "text": "How does this compare to Podman for rootless container builds?"
  },
  {
    "label": "Neutral",
    "text": "Is there an official migration guide for moving from Pages Router to App Router?"
  },
  {
    "label": "Neutral",
    "text": "Which flag disables automatic background updates in the config file?"
  },
  {
    "label": "Neutral",
    "text": "The release notes list updated caching headers and Node 22 support."
  },
  {
    "label": "Neutral",
    "text": "What hardware specifications are required to run the local daemon?"
  },
  {
    "label": "Neutral",
    "text": "Can someone explain the difference between bind mounts and named volumes?"
  },
  {
    "label": "Neutral",
    "text": "Has anyone benchmarked cold start differences between Node 22 and Bun?"
  },
  {
    "label": "Neutral",
    "text": "According to the announcement, the new policy starts next month."
  },
  {
    "label": "Neutral",
    "text": "Are regional pricing tiers listed anywhere in the documentation?"
  },
  {
    "label": "Neutral",
    "text": "Does the 55-inch TV model use the same panel as last year's version?"
  },
  {
    "label": "Neutral",
    "text": "Could you share the exact CLI flags used to reproduce that trace?"
  },
  {
    "label": "Neutral",
    "text": "When did legacy TLS 1.1 support get removed from the client library?"
  },
  {
    "label": "Neutral",
    "text": "Has anybody tested compatibility with Windows Subsystem for Linux 2?"
  },
  {
    "label": "Neutral",
    "text": "What is the maximum file size limit allowed per upload on the free tier?"
  },
  {
    "label": "Neutral",
    "text": "How many gigabytes of RAM does the background service reserve by default?"
  },
  {
    "label": "Neutral",
    "text": "Is an API key required for read-only public search queries?"
  },
  {
    "label": "Neutral",
    "text": "Where are environment variables loaded from during local development?"
  },
  {
    "label": "Neutral",
    "text": "Which port does the local development server bind to by default?"
  },
  {
    "label": "Neutral",
    "text": "Does anyone know if prebuilt wheels exist for Python 3.13?"
  },
  {
    "label": "Neutral",
    "text": "The specification defines three header fields and an optional JSON payload."
  },
  {
    "label": "Neutral",
    "text": "We currently run PostgreSQL 16 alongside Redis in a standard compose file."
  },
  {
    "label": "Neutral",
    "text": "Both frameworks compile TypeScript using SWC or esbuild under the hood."
  },
  {
    "label": "Neutral",
    "text": "The repository contains sample datasets, configuration files, and tests."
  },
  {
    "label": "Neutral",
    "text": "Usually teams configure environment settings inside a local env file."
  },
  {
    "label": "Neutral",
    "text": "The panel includes HDMI 2.1 ports, optical audio out, and Ethernet."
  },
  {
    "label": "Neutral",
    "text": "How do you configure custom domain redirects inside the router config?"
  },
  {
    "label": "Neutral",
    "text": "Does the desktop client support Wayland natively on Ubuntu 24.04?"
  },
  {
    "label": "Neutral",
    "text": "What license does the community edition use for commercial internal deployments?"
  },
  {
    "label": "Neutral",
    "text": "Can you run static exports without deploying a Node server runtime?"
  },
  {
    "label": "Neutral",
    "text": "Which version introduced support for React Server Components by default?"
  },
  {
    "label": "Neutral",
    "text": "Are there official benchmarks comparing memory usage across runtime versions?"
  },
  {
    "label": "Neutral",
    "text": "How long does the standard LTS support window last for major releases?"
  },
  {
    "label": "Neutral",
    "text": "What storage driver is configured by default on Debian installations?"
  },
  {
    "label": "Neutral",
    "text": "Do the enterprise plans include single sign-on and audit log exports?"
  },
  {
    "label": "Neutral",
    "text": "Could someone link the changelog entry describing the new scheduler behavior?"
  },
  {
    "label": "Neutral",
    "text": "Is there a command line flag to export metrics in JSON format?"
  },
  {
    "label": "Neutral",
    "text": "Which database engine is bundled in the default starter template?"
  },
  {
    "label": "Neutral",
    "text": "How does automatic cache revalidation differ from manual tag invalidation?"
  },
  {
    "label": "Neutral",
    "text": "When is the next scheduled maintenance window for the registry mirror?"
  }
];

export const CACHED_HN_SNAPSHOTS: Record<string, CachedSnapshot> = {
  "Docker": {
    "stories": [
      "Docker cannot be downloaded without logging into Docker Store",
      "Docker is deleting Open Source organisations - what you need to know",
      "Tell HN: Docker pull fails in Spain due to football Cloudflare block",
      "Docker Hub Hacked – 190k accounts, GitHub tokens revoked, builds disabled"
    ],
    "comments": [
      {
        "id": "17844970",
        "author": "Fnoord",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-26",
        "text": "If you like the Synology software stack you can also use XPenology which is pretty much DSM but then for non-Synology devices. Linux-based, so btrfs instead of ZFS."
      },
      {
        "id": "17829816",
        "author": "jjeaff",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-23",
        "text": "Anything popular is up to date. But many windows programs have their own update methods anyway. So in some cases, you install the older version, but then update when asked."
      },
      {
        "id": "17820272",
        "author": "jimktrains2",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "How so? My account still exists after a few emails with the mods."
      },
      {
        "id": "17819796",
        "author": "amaccuish",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "Well if I want my account deleted, then they do in fact have an obligation."
      },
      {
        "id": "17818441",
        "author": "deadbunny",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "I had the tab open for a while so didn't see their reply. So no, not \"necessary\" just accidental. Sorry to have cause you such mental anguish by answering your question which would have been answered if you had read any of the thread or the linked GH issue."
      },
      {
        "id": "17817356",
        "author": "jpic",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "If you care about free software, why not run a free OS ? just wondering ..."
      },
      {
        "id": "17816626",
        "author": "School-Cotton",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "Many distros (I’d guess almost all of them) bundle proprietary software. The Nvidia graphics drivers are the first example I can think of. (This could be out of date since I haven’t dealt with it in several years)"
      },
      {
        "id": "17816434",
        "author": "dang",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "Please don't respond to a bad comment by breaking the site guidelines yourself. Your comment would be fine without the first paragraph."
      },
      {
        "id": "17816432",
        "author": "dang",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "Would you please not argue uncivilly like this on HN?"
      },
      {
        "id": "17816245",
        "author": "tannhaeuser",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "How so? Distros provide source code, unlike Docker images."
      },
      {
        "id": "17815367",
        "author": "jimktrains2",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "I'm American, hence the GDPR doesn't apply. I also believe they have no obligation to delete my account."
      },
      {
        "id": "17815108",
        "author": "amaccuish",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "Then let your relevant supervisory authority know."
      },
      {
        "id": "17815088",
        "author": "fudoo",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-22",
        "text": "Great, that's what I wanted from containers, more systems to run."
      },
      {
        "id": "17814188",
        "author": "40four",
        "storyTitle": "Docker cannot be downloaded without logging into Docker Store",
        "createdAt": "2018-08-21",
        "text": "Wish I would have found those direct download links before. They got me! Sneaky bastards :)"
      },
      {
        "id": "35303626",
        "author": "yencabulator",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-25",
        "text": "Many things have had individual bad incidents. Docker has had many , and they've been of incredibly naive kind. To compare Docker to the kind of careful engineering done in e.g. airplanes is just silly. The commits to Docker (\"Moby\") have historically been underwhelming. Docker is to containers as what MongoDB was to NoSQL."
      },
      {
        "id": "35218442",
        "author": "yrro",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-19",
        "text": "The funny thing is that I don't think anyone has ever had to pay a Linux distribution for hosting packages of their open source software... :thinking face:"
      },
      {
        "id": "35215495",
        "author": "WastingMyTime89",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-19",
        "text": "Did Docker standardise the container format? I always was under the impression that they had great marketing but were mostly capitalising on tech built by other (mostly Google to be honest) which failed to properly market them."
      },
      {
        "id": "35212453",
        "author": "drdaeman",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-18",
        "text": "Concurrently, with both versions usable? I was not aware of this. Could you please give me a brief primer how it works? Thanks!"
      },
      {
        "id": "35198954",
        "author": "ZiiS",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-17",
        "text": "I mean AWS/GCP/Azure provide extremely good and cheep Docker compatible image registries; and also happen to have high margin products allowing you to run containers in their cloud. The is no way Docker can compete if they only offer a image registry."
      },
      {
        "id": "35193302",
        "author": "tsuujin",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-17",
        "text": "They didn’t ask for a perfectly reasonable explanation."
      },
      {
        "id": "35192808",
        "author": "froggit",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-17",
        "text": "Yeah, but with a sudden fire there's a good chance there's at least a rudimentary disaster recovery plan lying around to kick things off. How many ppl have a DRP for \"docker bends open source over and goes smash?\""
      },
      {
        "id": "35189741",
        "author": "web3-is-a-scam",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-16",
        "text": "What do you mean? Running containers with docker is free as in beer, as well as docker itself being free as in speech. Do you mean docker desktop? Any reasonably proficient developer can install docker as cli only and doesn't even need the lousy electron app..."
      },
      {
        "id": "35188328",
        "author": "thinkmassive",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-16",
        "text": "The regsync utility is very useful for this purpose. It’s part of this excellent regclient project:"
      },
      {
        "id": "35187635",
        "author": "freedomben",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-16",
        "text": "it would be fun if we could simulate the world where systemd was written in Ada and then read all the comments/criticism"
      },
      {
        "id": "35187031",
        "author": "sumtechguy",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-16",
        "text": "That is not a youner/older thing. That is just someone who does not understand the tech they are working with. I had one dude about 10 years ago roll into our org with the source code from another company. He saw nothing wrong with it. Our lawyers disagreed. I never let it past the code review stage."
      },
      {
        "id": "35186990",
        "author": "Zetice",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-16",
        "text": "Fair, but I’m also fair to call that out, I think! And I do try to do less Brent things, I think there was a degree of amnesty given to Brent that we can improve on. We can all be more Bill, even if we’re still SMEs. Something something managing up, or getting the kinds of Bill jobs to make the changes."
      },
      {
        "id": "35186598",
        "author": "heleninboodler",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-16",
        "text": "\"Reflects general sentiment\" seems like quite a stretch. It doesn't take many upvotes to float to the top."
      },
      {
        "id": "35185277",
        "author": "nickstinemates",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-16",
        "text": "All references to it are redirects now, but here's a HN discussion on the topic[1]. Here's the content on the wayback machine[2] 1: 2:"
      },
      {
        "id": "35185108",
        "author": "rendaw",
        "storyTitle": "Docker is deleting Open Source organisations - what you need to know",
        "createdAt": "2023-03-16",
        "text": "Per > Tutum is not a real PaaS, it runs containers in the user infrastructure and can be easily adapted to run on-premise Which doesn't sound like managed container hosting to me. Their site is gone though so I'm not really sure. There was 0 discussion around their shutdown, if they did have a managed solution I'm curious why it failed. Too early?"
      },
      {
        "id": "47777370",
        "author": "pajamasam",
        "storyTitle": "Tell HN: Docker pull fails in Spain due to football Cloudflare block",
        "createdAt": "2026-04-15",
        "text": "You think other CDNs are immune from the kinds of issues Cloudfare has?"
      },
      {
        "id": "47773126",
        "author": "Self-Perfection",
        "storyTitle": "Tell HN: Docker pull fails in Spain due to football Cloudflare block",
        "createdAt": "2026-04-15",
        "text": "kudos to guys who already started to work in that direction! They track blockings:"
      },
      {
        "id": "47771423",
        "author": "subscribed",
        "storyTitle": "Tell HN: Docker pull fails in Spain due to football Cloudflare block",
        "createdAt": "2026-04-14",
        "text": "In this case it would be a huge air siren on the list father's head when his tracker is blocked form the upstream. What a wonderful idea!"
      },
      {
        "id": "47770961",
        "author": "albertfdp",
        "storyTitle": "Tell HN: Docker pull fails in Spain due to football Cloudflare block",
        "createdAt": "2026-04-14",
        "text": "It looks like this is only going to get worse, as Telefonica will now block on Champions League matches but also on tennis and golf tournaments."
      },
      {
        "id": "47765469",
        "author": "RiverCrochet",
        "storyTitle": "Tell HN: Docker pull fails in Spain due to football Cloudflare block",
        "createdAt": "2026-04-14",
        "text": "If you're a normal person, you still can't, but it definitely looks like you can by ad-supported social networks. If you have 20 million followers on Facebook, your posts aren't guaranteed to reach them, unless you pay Facebook as an advertiser. Running a web server that handles and actually gets 20 million simultaneous connections for any length of time requires you to spend/have money or not be a normal person."
      },
      {
        "id": "47761566",
        "author": "admiralrohan",
        "storyTitle": "Tell HN: Docker pull fails in Spain due to football Cloudflare block",
        "createdAt": "2026-04-14",
        "text": "Easier to boycott La liga matches. They are the root problem."
      },
      {
        "id": "47761549",
        "author": "admiralrohan",
        "storyTitle": "Tell HN: Docker pull fails in Spain due to football Cloudflare block",
        "createdAt": "2026-04-14",
        "text": "Few years back when Indian govt banned porn websites, they also blocked football news websites like Bleacher report. People at the top has no idea about ground reality."
      }
    ]
  },
  "Next.js": {
    "stories": [
      "Next.js is infuriating",
      "RCE Vulnerability in React and Next.js",
      "Next.js 2.0",
      "Next.js – A small framework for server-rendered universal JavaScript apps"
    ],
    "comments": [
      {
        "id": "45196748",
        "author": "Aldipower",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-10",
        "text": "To some extend they are, sure. A framework is there to assist and help you. If you mess things up, then to some extend the framework wasn't very helpful or even distracting."
      },
      {
        "id": "45195394",
        "author": "berkes",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-10",
        "text": "My point was not that windows doesn't have Inotify (or the other stuff) but that it does it different to Unix. Or, if you insist, that Unix is inconsistent with how windows does it. Which is what those wrappers and abstractions do: they expose a single api to e.g. detect file changes that works with inotify, readdirectorychanges, etc."
      },
      {
        "id": "45193627",
        "author": "0xblinq",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-10",
        "text": "+1 for this stack. Adonis + Inertia works wonderfully well. It's the best of both worlds. And the simplicity of this architecture is something to admire. It's very easy to know what's going on at every point: It's just requests, responses, middlewares and routes/views. Simple and easy, while still super powerful."
      },
      {
        "id": "45193603",
        "author": "0xblinq",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-10",
        "text": "You must be building extremely simple/minimal frontends with near to zero interactivity requirements. Otherwise \"no javascript\" and \"no livewire\" just doesn't work."
      },
      {
        "id": "45146267",
        "author": "kyleee",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-06",
        "text": "I trust your and parent’s comment 1000x more than rauch and leerob and will give angular a go next time I can"
      },
      {
        "id": "45135530",
        "author": "Loxicon",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-05",
        "text": "The answer: PHP, no framework. I have customers, but no tech problems."
      },
      {
        "id": "45135495",
        "author": "rozenmd",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-05",
        "text": "You don't understand why being able to freely pick your vendors might lead to a better experience?"
      },
      {
        "id": "45130352",
        "author": "fragmede",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-04",
        "text": "Hm could you explain further? Why is React Router going to lead to a better experience?"
      },
      {
        "id": "45130263",
        "author": "fragmede",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-04",
        "text": "Oh hey, insults. Those are fun. spoken like someone who's not experienced enough to realize that duplicated code needs to be kept in sync, and then when it inevitably isn't, it'll lead to incidents, and also can't write JavaScript without using leftpad."
      },
      {
        "id": "45129168",
        "author": "camdenreslink",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-04",
        "text": "Just by bringing up k8s you are making their point. It should be dead simple to do logging without having to set up hardly anything. I shouldn't even need to know what a sidecar container is."
      },
      {
        "id": "45126685",
        "author": "mb2100",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-04",
        "text": "This. It's what inspired me to build a static site generator and web framework built from first principles:"
      },
      {
        "id": "45121487",
        "author": "pas",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-03",
        "text": "Main address (if a company registered address): 440 N Barranca Ave #4133, Covina, CA 91723 from"
      },
      {
        "id": "45121460",
        "author": "dumbledoren",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-03",
        "text": "The real question is how the hell some circles were able to push such complexity onto mainstream tech and what will it take to prevent it from happening again."
      },
      {
        "id": "45120225",
        "author": "tobyhinloopen",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-03",
        "text": "I don’t think you actually answered the question but I totally don’t mind because it was a fun read. Old Vue is nice, we still have some Vue apps and they’re just running without major headaches. I do recall some distinct issues with properties introduced on objects after initiating the component not being reactive, but it has mostly been an acceptable experience"
      },
      {
        "id": "45120115",
        "author": "arnorhs",
        "storyTitle": "Next.js is infuriating",
        "createdAt": "2025-09-03",
        "text": "Yes, those have been really decent IIRC - don't remember ever having issues upgrading"
      },
      {
        "id": "46225004",
        "author": "cced",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-10",
        "text": "Yeah but even there, how do you get dynamic routes for static builds?"
      },
      {
        "id": "46179860",
        "author": "morshu9001",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-07",
        "text": "It took me a while to appreciate JS too. Thought it was just the beginner language until I used it. Also had to learn the hard way that a web backend is hard to do efficiently without an event loop."
      },
      {
        "id": "46177872",
        "author": "alisonkisk",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-07",
        "text": "It's essentially impossible to deploy a non trivial NodeJS (including NextJS, Vercel, React, etc) project without critical vulnerabilities that npm will warn explicitly warn you about but be unable to avoid due to dependency hell of many packages depending unmaintained garbage that pins vulnerable versions of other packages."
      },
      {
        "id": "46172384",
        "author": "bartread",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-06",
        "text": "Yeah, I spent years in Java and then even longer in .NET and it felt like everything I was getting a bit fed up of in those worlds had invaded JS. 20 years ago I could never have imagined defending JS as a language but, as time wore on, I started to appreciate its more stripped back syntax. And then a lot of what’s been added in later ES standards has been great so it seems even more unnecessary to layer TS on top."
      },
      {
        "id": "46162185",
        "author": "ectospheno",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-05",
        "text": "What does data in a program do apart from eventually modify behavior?"
      },
      {
        "id": "46157935",
        "author": "halflife",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-05",
        "text": "The angular material design library is so much better than the react one. And it is supported by google. The material CDK is amazing to create custom components easily"
      },
      {
        "id": "46157619",
        "author": "bfelbo",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-05",
        "text": "It’s infuriating how US-centric some OSS maintainers can be. Really sad if the OOS ecosystem also have to fragment into pieces like much of the internet is starting to."
      },
      {
        "id": "46155884",
        "author": "testjag",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-05",
        "text": "How do hackers exploit it? Can I test it on my site?"
      },
      {
        "id": "46155880",
        "author": "testjag",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-05",
        "text": "How do hacker exploit it? I want to test on my websites"
      },
      {
        "id": "46154059",
        "author": "oliverpk",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-04",
        "text": "So this can be avoided by using react like a normal person... client side rendering + bundled with vite"
      },
      {
        "id": "46153956",
        "author": "zbentley",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-04",
        "text": "Curious, not critical: got links to the warnings that were given about this approach over the years? I’m interested in learning more about the history here."
      },
      {
        "id": "46153573",
        "author": "morshu9001",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-04",
        "text": "I think JS is still overall more popular than TS, but if your team forces TS then yeah. It's like Java devs reluctantly switched to JS and were like, this needs more boilerplate."
      },
      {
        "id": "46153556",
        "author": "morshu9001",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-04",
        "text": "Was going to say, I only vaguely look at Angular code from adjacent projects at work, and noticed all of a sudden the entire structure changed with the ngModule deprecation thing. Glad I'm not knee-deep in that."
      },
      {
        "id": "46153507",
        "author": "morshu9001",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-04",
        "text": "Not the ones that changed to the non-ngModule way"
      },
      {
        "id": "46152314",
        "author": "paulhebert",
        "storyTitle": "RCE Vulnerability in React and Next.js",
        "createdAt": "2025-12-04",
        "text": "This is an odd philosophy. There are lots of things in life that may be “good enough.” I prefer the things that are better than that"
      },
      {
        "id": "14020256",
        "author": "chiefalchemist",
        "storyTitle": "Next.js 2.0",
        "createdAt": "2017-04-03",
        "text": "You might think that. As might I :) What I'm suggesting is you ask your mother, father, grandparents,other developers, the person working the counter at the cafe, etc. Listen closely. I'm not so sure there's massive support to believe UXs are improving noticably."
      },
      {
        "id": "13989254",
        "author": "sctb",
        "storyTitle": "Next.js 2.0",
        "createdAt": "2017-03-29",
        "text": "Personal attacks are not OK on Hacker News, and if you won't stop breaking the guidelines we have to ban the account."
      },
      {
        "id": "13980935",
        "author": "foxylion",
        "storyTitle": "Next.js 2.0",
        "createdAt": "2017-03-28",
        "text": "It is so much slower because it uses another API which requires multiple requests to get the same data."
      },
      {
        "id": "13976268",
        "author": "TeeWEE",
        "storyTitle": "Next.js 2.0",
        "createdAt": "2017-03-28",
        "text": "Looks cool. But everybody who thinks of building a webapp, try todo it without react if you don't need it. For example is MUCH MUCH slower than normal hacker news. And its also much more difficult to maintain, and less future proof. Greetings"
      },
      {
        "id": "13975718",
        "author": "NoGravitas",
        "storyTitle": "Next.js 2.0",
        "createdAt": "2017-03-28",
        "text": "Not to mention, HTTP2 mitigates a lot of this, without the downside of huge upfront downloads."
      },
      {
        "id": "13975633",
        "author": "always_good",
        "storyTitle": "Next.js 2.0",
        "createdAt": "2017-03-28",
        "text": "Well, I'm talking about easy vs simple. I never got a local PHP(+Apache+MySQL) env working simply back then. easyphp.exe and wamp.exe are two good examples of what I mean."
      }
    ]
  },
  "Samsung": {
    "stories": [
      "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
      "Samsung “space zoom” moon shots are fake, and here is the proof",
      "Samsung TV owners complain about increasingly obtrusive ads",
      "Root shell on Samsung TV"
    ],
    "comments": [
      {
        "id": "21977135",
        "author": "o-__-o",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-07",
        "text": "I went for the 55 and mine just arrived. technically speaking it's better than the TCL and HiSense I was looking at. can't complain for the price, it's bright and fast response. its not future proof, so don't expect 120hz and there's absolutely no features to write about (I don't think even HDMI-CEC volume control works :\\) but hey $219 got me a big ass panel that won't report my porn habits to the mothership"
      },
      {
        "id": "21977109",
        "author": "o-__-o",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-07",
        "text": "my 55 came in. it's seriously a panel. there are better panels out there (love my LG OLED), but you can't complain for the price."
      },
      {
        "id": "21970896",
        "author": "lonelappde",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-06",
        "text": "No doubt it's a judgment call for the court, but your car radio is farther from the engine then your TV wifi module is from the TV receiver. Your TV is all likely to be on the same DC circuit, maybe even all soldered together on one board."
      },
      {
        "id": "21956025",
        "author": "Dunedan",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-04",
        "text": "3G phones are unfortunately no better choice than 2G phones, because the 3G networks of most operators will be not running much longer than their 2G networks. Here in Europe operators often even plan to shut down their 3G networks prior to their 2G networks. Kyocera indeed seems to have some 4G \"dumb\" feature phones: That's quite interesting. Thanks for the pointers."
      },
      {
        "id": "21951531",
        "author": "wonderhamster",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-03",
        "text": "I work on this technology(not for Samsung), they do not upload the screenshots. They upload a cryptographic hash of the image and match it to known content. Also, this is true of nearly every smart TV available for purchase and quickly being integrated into projectors. If you want to turn off the functionality, you will have to go through the feature sets of the devices."
      },
      {
        "id": "21948864",
        "author": "baot",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-03",
        "text": "Sorry, I'm not as enlightened as you. Which self driving car do you own?"
      },
      {
        "id": "21944842",
        "author": "thw0rted",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-03",
        "text": "Hulu more than doubles their subscription price to hide ads. Do you really think that they're making less net revenue per subscription from ad-viewing users than ad-free ones?"
      },
      {
        "id": "21939860",
        "author": "sudosysgen",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-02",
        "text": "It's been a while ago but I think it was either a Kyocera, or one of those Samsung dumb phones. Otherwise there's also the 3310 refresh, although that's 3G."
      },
      {
        "id": "21931729",
        "author": "smolder",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-01",
        "text": "Oh yeah, diesels suck air all the time whereas gas engines are creating a strong vacuum, which is a lot of effort. They turn at higher rpm than diesels, too."
      },
      {
        "id": "21927959",
        "author": "ric2b",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2020-01-01",
        "text": "How does Capitalism force capitalism to grow? There's nothing wrong with a stable company that distributes it's profits via dividends."
      },
      {
        "id": "21925464",
        "author": "m463",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2019-12-31",
        "text": "I tend to behave like you do, but it's a lot of work."
      },
      {
        "id": "21916592",
        "author": "nesky",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2019-12-30",
        "text": "I think it's safe to say once we're at that stage the tv's simply won't work unless connected to the network."
      },
      {
        "id": "21916567",
        "author": "nesky",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2019-12-30",
        "text": "You'll have to buy the monthly subscription fee to have your toast without ads."
      },
      {
        "id": "21915245",
        "author": "Crosseye_Jack",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2019-12-30",
        "text": "Eldest Child: \"DAD!!!! Why doesn't the WiFi work in the media room!!!!\" Thinking about it, That is an added bonus... ;-)"
      },
      {
        "id": "21914453",
        "author": "Jolter",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2019-12-30",
        "text": "Unfortunately, their panels are usually not up to par. If you have specific examples, I'd be interested in learning about them."
      },
      {
        "id": "21913130",
        "author": "troydavis",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2019-12-30",
        "text": "Vizio is much better about privacy, almost entirely due to . Eventually the FTC (or a state AG) will get tired enough of Samsung's anti-consumer shenanigans to run with it and see what happens, and/or Samsung will do something that they don't clearly and fully disclose and step into the FTC's world."
      },
      {
        "id": "21911450",
        "author": "PeterStuer",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2019-12-30",
        "text": "My whole country has been blanketed in public WiFi access points as they were included in all but the most high end tiers of consumer broadband installations by all ISP's. Any device with WiFi can already get to the Internet regardless of your own network firewall settings using these."
      },
      {
        "id": "21911036",
        "author": "amatecha",
        "storyTitle": "Samsung TVs May Upload Screenshots for Automatic Content Recognition",
        "createdAt": "2019-12-30",
        "text": "Hm nice, thanks. Yeah I have also heard that displays intended for big advertising installations are a good option, but those often have low refresh rate or long image persistence (or whatever the term is), so they're not very suitable for movies and gaming."
      },
      {
        "id": "35151241",
        "author": "iggldiggl",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-14",
        "text": "Depending on the country and specific circumstances, such photographs might be covered by ."
      },
      {
        "id": "35147307",
        "author": "tonymillion",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-14",
        "text": "Or no AI enhancements, since you have the raw photo sensor data, even better you can pick your own AI algorithms to apply to the image. E.g. from the raw data we know the sensor, we can train a specific AI to enhance the image from the known physical properties of the CCD"
      },
      {
        "id": "35135596",
        "author": "mavili",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-13",
        "text": "Ah yes, now I get it! I either didnt read the article clearly or you outline the steps much better than the article does! My bad."
      },
      {
        "id": "35133358",
        "author": "account42",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-13",
        "text": "So now not only are there AI-imagined details in your images but those details are also different depending on which device the image is viewed on. Lovely."
      },
      {
        "id": "35132651",
        "author": "N19PEDL2",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-13",
        "text": "Another option could be to always include the original unprocessed picture in every photo file. Some image formats (e.g. HEIF) already allow to store multiple images in the same file."
      },
      {
        "id": "35129878",
        "author": "mapremap",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-13",
        "text": "The guy got off because he was legitimately acting in self-defense."
      },
      {
        "id": "35129848",
        "author": "alwayslikethis",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-13",
        "text": "Secure boot in practice always become slave boot. The user loses control to even control the operating system running on his device. It is the final nail in the coffin for the already dying concept of general purpose computing. What measures can the government implement to combat this? AI image modification is realistically possible even on consumer hardware running locally. There is no going back."
      },
      {
        "id": "35127495",
        "author": "theptip",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "It’s a fair point but with high enough resolution (and perhaps GPS baked into the trusted data) I suspect it would be very hard to actually forge a digital image from an analog source. Likewise depth fields and other potential forms of sensor augmentation."
      },
      {
        "id": "35125830",
        "author": "hef19898",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "Between Nikon and Canon, the choice comes down to taste and personal preferences. Both are equally good. Same goes for mirrorless between Nikon, Canon, Sony, Fujifilm or Panasonic. Whatever you pick, it is not wrong or a mistake."
      },
      {
        "id": "35125400",
        "author": "max47",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "canon is also a great choice because the ef mount is larger than most other dslr and it can fit pretty much every dslr lens that exists (vintage and new) without the need for an expense adapter that has optical elements. You can even 3d print them"
      },
      {
        "id": "35125184",
        "author": "tiborsaas",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "I'm 40 and did the same thing, bought a cheap analog camera with black and white film to shoot fun photos on my birthday party :) The film is still at the lab, but I guess it's worth the wait."
      },
      {
        "id": "35124170",
        "author": "theptip",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "I think anything analog is going to be suspect; you can take a photo of a digital image and it could look like a real analog image. Absent a chain of custody (perhaps including GPS baked into the signed image data blob), I think analog artifacts will become untrustable. Unless you can physically date them to pre-generative era!"
      },
      {
        "id": "35123253",
        "author": "hef19898",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "If you start from scratch, used mirrorless bodies are good value as well. Lenses tend to be on rather expensive so. I consider myself lucky so, old screw drive AF Nikkor lenses don't auto-focus on mirrorless, and thus rather cheap atm. The old AI-s lenses on the other hand are manual focus anyway, and since they are optically really good, are becoming more expensive now."
      },
      {
        "id": "35122931",
        "author": "LorenPechtel",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "It doesn't even need AI to be problematic. Pinch-zoom has no business being used in the courtroom as it inherently can introduce issues. However, a fixed integer ratio blowup of the image shouldn't be problematic. (2:1 is fine. 1.9:1 inherently can't guarantee it doesn't introduce artifacts.)"
      },
      {
        "id": "35121184",
        "author": "SamBam",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "I just wanted to say that the experiment at the end where you had half the moon and the whole moon was brilliant, and perfectly illustrated the problem in a single picture. If anyone hasn't seen that they should."
      },
      {
        "id": "35120003",
        "author": "themoonisachees",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "I'm not so confident either, especially when you consider than whatever input the NN gets is probably downscaled to hell from however many gigapixels the sensor has, otherwise good luck running it on a phone with 8GB of ram."
      },
      {
        "id": "35119746",
        "author": "ansgri",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "A bit offtopic, but — a5100 is even cheaper, more compact (!) and has exact same imaging hardware, just with a slight artificial fps limitation. I've long ago upgraded to a6400 and still use the a5100 all the time when I don't plan any serious shooting."
      },
      {
        "id": "35119449",
        "author": "bluesign",
        "storyTitle": "Samsung “space zoom” moon shots are fake, and here is the proof",
        "createdAt": "2023-03-12",
        "text": "Or just simply embed the original data from the sensor"
      }
    ]
  }
};
