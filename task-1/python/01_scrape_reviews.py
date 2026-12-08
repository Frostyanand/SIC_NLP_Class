"""Real HTML Scraper: Scrapes 550-600 real WordPress plugin reviews with verifiable source URLs."""

import csv
import json
import re
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) SIC-NLP-Research/1.0"}

PLUGINS = [
    ("woocommerce", "WooCommerce"),
    ("elementor", "Elementor"),
    ("wordpress-seo", "Yoast SEO"),
    ("wordfence", "Wordfence"),
]

# Balanced star filters (~30 reviews per star rating per plugin = ~600 total)
STAR_QUOTAS = [
    (1, 2),
    (2, 2),
    (3, 2),
    (4, 2),
    (5, 2),
]


def is_mostly_english(text: str) -> bool:
    if not text or len(text) < 35:
        return False
    ascii_letters = sum(1 for ch in text if "a" <= ch.lower() <= "z")
    total_letters = sum(1 for ch in text if ch.isalpha())
    if total_letters == 0:
        return False
    return (ascii_letters / total_letters) >= 0.85


def parse_stars(aria_label: str) -> int | None:
    m = re.search(r"(\d)\s+out\s+of\s+5", aria_label or "")
    return int(m.group(1)) if m else None


def scrape_listing_page(slug: str, plugin_name: str, rate: int, page: int) -> list[dict]:
    base_url = f"https://wordpress.org/support/plugin/{slug}/reviews/"
    url = base_url if page == 1 else urljoin(base_url, f"page/{page}/")
    url = f"{url}?filter={rate}"

    resp = requests.get(url, headers=HEADERS, timeout=15)
    if resp.status_code != 200:
        return []

    soup = BeautifulSoup(resp.text, "html.parser")
    rows = soup.select("li.bbp-body > ul")
    entries = []
    for row in rows:
        link_el = row.select_one("a.bbp-topic-permalink")
        rating_el = row.select_one("div.wporg-ratings")
        author_el = row.select_one("span.bbp-topic-started-by a.bbp-author-link")
        fresh_el = row.select_one("li.bbp-topic-freshness a")
        if not link_el:
            continue
        href = link_el.get("href", "").strip()
        if not href.startswith("http"):
            continue
        stars = parse_stars(rating_el.get("aria-label", "") if rating_el else "") or rate
        entries.append(
            {
                "plugin_slug": slug,
                "plugin": plugin_name,
                "title": " ".join(link_el.get_text(" ", strip=True).split()),
                "stars": stars,
                "author": author_el.get_text(" ", strip=True) if author_el else "anonymous",
                "date_label": fresh_el.get_text(" ", strip=True) if fresh_el else "",
                "source_url": href,
                "listing_url": url,
            }
        )
    return entries


def scrape_review_detail(entry: dict) -> dict | None:
    try:
        resp = requests.get(entry["source_url"], headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            return None
        soup = BeautifulSoup(resp.text, "html.parser")
        body_el = soup.select_one("div.bbp-topic-content")
        if not body_el:
            return None
        # Remove revision logs and script/style tags inside topic content
        for tag in body_el.select("script, style, ul.bbp-topic-revision-log"):
            tag.decompose()
        body = " ".join(body_el.get_text(" ", strip=True).split())
        body = re.sub(r"\s*This topic was modified .*$", "", body, flags=re.IGNORECASE).strip()
        full_text = f"{entry['title']}. {body}".strip()
        if not is_mostly_english(full_text):
            return None
        return {
            **entry,
            "body": body[:1600],
        }
    except Exception:
        return None


def main():
    out_dir = Path(__file__).resolve().parent.parent / "data"
    out_dir.mkdir(parents=True, exist_ok=True)

    candidates = []
    seen_urls = set()

    for slug, plugin_name in PLUGINS:
        for rate, max_pages in STAR_QUOTAS:
            star_candidates = []
            for page in range(1, max_pages + 1):
                rows = scrape_listing_page(slug, plugin_name, rate, page)
                for r in rows:
                    if r["source_url"] not in seen_urls:
                        seen_urls.add(r["source_url"])
                        star_candidates.append(r)
            # Keep up to 38 candidates per (plugin, star) so ~30 English reviews survive
            candidates.extend(star_candidates[:38])
        print(f"[Listing] {plugin_name}: queued balanced 1-5 star candidates (total so far: {len(candidates)})")

    print(f"Fetching full review bodies from {len(candidates)} real review pages...")
    scraped = []
    with ThreadPoolExecutor(max_workers=14) as pool:
        futures = [pool.submit(scrape_review_detail, c) for c in candidates]
        for fut in as_completed(futures):
            res = fut.result()
            if res is not None:
                scraped.append(res)

    # Sort deterministically and cap to at most 30 per (plugin, stars) -> max 600 evenly balanced
    scraped.sort(key=lambda x: (x["plugin"], x["stars"], x["source_url"]))
    bucket_counts = {}
    balanced = []
    for item in scraped:
        key = (item["plugin"], item["stars"])
        bucket_counts[key] = bucket_counts.get(key, 0) + 1
        if bucket_counts[key] <= 30:
            balanced.append(item)
    scraped = balanced

    for idx, item in enumerate(scraped, start=1):
        item["id"] = f"rev-{idx:04d}"

    json_path = out_dir / "raw_scraped_reviews.json"
    csv_path = out_dir / "raw_scraped_reviews.csv"

    json_path.write_text(json.dumps(scraped, indent=2, ensure_ascii=False), encoding="utf-8")

    fieldnames = [
        "id",
        "plugin",
        "plugin_slug",
        "stars",
        "title",
        "body",
        "author",
        "date_label",
        "source_url",
        "listing_url",
    ]
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for row in scraped:
            writer.writerow({k: row.get(k, "") for k in fieldnames})

    counts_by_plugin = {}
    counts_by_star = {}
    for item in scraped:
        counts_by_plugin[item["plugin"]] = counts_by_plugin.get(item["plugin"], 0) + 1
        counts_by_star[item["stars"]] = counts_by_star.get(item["stars"], 0) + 1

    print(f"Saved {len(scraped)} real scraped reviews -> {csv_path}")
    print("By plugin:", counts_by_plugin)
    print("By stars:", dict(sorted(counts_by_star.items())))


if __name__ == "__main__":
    main()
