import { NextRequest, NextResponse } from "next/server";
import { CACHED_HN_SNAPSHOTS, type HNComment } from "@/lib/nlp/projectData";

interface AlgoliaHit {
  objectID?: string;
  author?: string;
  comment_text?: string;
  story_title?: string;
  title?: string;
  created_at?: string;
  parent_id?: number;
  story_id?: number;
  num_comments?: number;
}

function cleanHNHtml(raw: string): string {
  const withSpaces = raw
    .replace(/<p>/gi, " ")
    .replace(/<a[^>]*>.*?<\/a>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/https?:\/\/\S+/gi, "");

  // Drop quoted reply fragments starting with '>'
  const lines = withSpaces
    .split(/\r?\n/)
    .map((ln) => ln.trim())
    .filter((ln) => ln.length > 0 && !ln.startsWith(">"));

  return lines.join(" ").replace(/\s+/g, " ").trim();
}

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("query") ?? "Docker").trim();
  const limit = Math.min(45, Math.max(12, Number(request.nextUrl.searchParams.get("limit") ?? 36)));

  if (!query) {
    return NextResponse.json({ error: "Query parameter is required." }, { status: 400 });
  }

  try {
    const storyParams = new URLSearchParams({
      query,
      tags: "story",
      numericFilters: "num_comments>15",
      hitsPerPage: "8",
    });

    const storyRes = await fetch(
      `https://hn.algolia.com/api/v1/search?${storyParams.toString()}`,
      {
        headers: { "User-Agent": "SIC-NLP-Feedback-Radar/1.0" },
        signal: AbortSignal.timeout(7000),
        cache: "no-store",
      }
    );

    if (!storyRes.ok) {
      throw new Error(`HN story search returned HTTP ${storyRes.status}`);
    }

    const storyJson = (await storyRes.json()) as { hits?: AlgoliaHit[] };
    const stories = (storyJson.hits ?? [])
      .filter((s) => !(s.title ?? "").toLowerCase().includes("who is hiring"))
      .slice(0, 4);

    const collected: HNComment[] = [];
    const seen = new Set<string>();

    // Fetch direct comments on the top matching stories (preferring top-level comments)
    await Promise.all(
      stories.map(async (st) => {
        if (!st.objectID) return;
        const cParams = new URLSearchParams({
          tags: `comment,story_${st.objectID}`,
          hitsPerPage: "30",
        });
        const cRes = await fetch(
          `https://hn.algolia.com/api/v1/search?${cParams.toString()}`,
          {
            headers: { "User-Agent": "SIC-NLP-Feedback-Radar/1.0" },
            signal: AbortSignal.timeout(7000),
            cache: "no-store",
          }
        );
        if (!cRes.ok) return;
        const cJson = (await cRes.json()) as { hits?: AlgoliaHit[] };
        const hits = (cJson.hits ?? []).sort((a, b) => {
          const aTop = a.parent_id === Number(st.objectID) ? 0 : 1;
          const bTop = b.parent_id === Number(st.objectID) ? 0 : 1;
          return aTop - bTop;
        });

        for (const h of hits) {
          const cleaned = cleanHNHtml(h.comment_text ?? "");
          if (cleaned.length < 45 || cleaned.length > 420) continue;
          const dedupeKey = cleaned.slice(0, 75).toLowerCase();
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);
          collected.push({
            id: String(h.objectID ?? collected.length),
            author: h.author ?? "anonymous",
            storyTitle: st.title ?? query,
            createdAt: (h.created_at ?? "").slice(0, 10),
            text: cleaned,
          });
        }
      })
    );

    // If story threads returned fewer than 18 comments, supplement via direct comment search
    if (collected.length < 18) {
      const directParams = new URLSearchParams({
        query,
        tags: "comment",
        hitsPerPage: "40",
      });
      const dRes = await fetch(
        `https://hn.algolia.com/api/v1/search?${directParams.toString()}`,
        {
          headers: { "User-Agent": "SIC-NLP-Feedback-Radar/1.0" },
          signal: AbortSignal.timeout(7000),
          cache: "no-store",
        }
      );
      if (dRes.ok) {
        const dJson = (await dRes.json()) as { hits?: AlgoliaHit[] };
        for (const h of dJson.hits ?? []) {
          const sTitle = h.story_title ?? "";
          if (
            sTitle.toLowerCase().includes("who is hiring") ||
            sTitle.toLowerCase().includes("who wants to be hired")
          ) {
            continue;
          }
          const cleaned = cleanHNHtml(h.comment_text ?? "");
          if (cleaned.length < 45 || cleaned.length > 420) continue;
          const dedupeKey = cleaned.slice(0, 75).toLowerCase();
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);
          collected.push({
            id: String(h.objectID ?? collected.length),
            author: h.author ?? "anonymous",
            storyTitle: sTitle || query,
            createdAt: (h.created_at ?? "").slice(0, 10),
            text: cleaned,
          });
        }
      }
    }

    const finalComments = collected.slice(0, limit);
    if (finalComments.length === 0) {
      return NextResponse.json(
        { error: `No Hacker News discussion comments found for "${query}". Try a broader tech term.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      source: "live-hn-algolia",
      query,
      stories: stories.map((s) => s.title ?? query),
      comments: finalComments,
    });
  } catch (err) {
    // Fallback to verified cached snapshot if topic matches one of our presets
    const matchedKey = Object.keys(CACHED_HN_SNAPSHOTS).find(
      (k) => k.toLowerCase() === query.toLowerCase()
    );
    if (matchedKey) {
      const snap = CACHED_HN_SNAPSHOTS[matchedKey];
      return NextResponse.json({
        source: "cached-snapshot",
        query: matchedKey,
        stories: snap.stories,
        comments: snap.comments.slice(0, limit),
      });
    }

    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to fetch live Hacker News API: ${err.message}`
            : "Failed to fetch live Hacker News API.",
      },
      { status: 502 }
    );
  }
}
