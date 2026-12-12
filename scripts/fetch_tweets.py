#!/usr/bin/env python3
"""Fetch tweets from @Milifney100 via FxTwitter API (free, no key required)."""

import json
import os
import re
import time
import requests
from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path

from PIL import Image

from gemini_tagging import tag_pending_posts
from image_meta import size_updates
from post_enrichment import enrich_pending_posts
from post_io import format_value
from source_links import source_updates

USERNAME = "Milifney100"
# Numeric X user ID of @Milifney100. Profile requests use `id:<n>` so FxTwitter skips its
# handle -> ID lookup, which fails independently (as a "User not found" 404) during X outages.
USER_ID = "1939308652034498561"
API_BASE = "https://api.fxtwitter.com/2/profile"
FEED_HOSTS = ("fxtwitter.com", "fixupx.com")
FEED_ATTEMPTS = 8
TIMELINE_ATTEMPTS = 3
# The account posts several times a day; if every source has been failing and the newest
# tweet we have is older than this, treat it as a real outage and fail the run loudly.
MAX_OUTAGE_HOURS = 48

REPO_ROOT = Path(__file__).resolve().parent.parent
POSTS_DIR = REPO_ROOT / "_posts"
IMAGES_DIR = REPO_ROOT / "assets" / "images" / "tweets"
STATE_FILE = REPO_ROOT / "scripts" / ".last_fetch_timestamp"
# Tweet IDs of posts hard-deleted from the admin panel, so a later fetch doesn't recreate them.
DELETED_IDS_FILE = REPO_ROOT / "scripts" / ".deleted_tweet_ids"

# Pagination settings — be polite to FxTwitter
PAGE_DELAY = 4       # seconds between API requests
MAX_PAGES = 120      # safety cap (~10 tweets/page → ~1200 max)

# Image optimization — downloaded images are often much larger than displayed
MAX_IMAGE_WIDTH = 1280
JPEG_QUALITY = 82


def fetch_timeline_api(since_timestamp=None, with_replies=False):
    """Fetch tweets from the FxTwitter profile timeline with pagination.

    Returns (tweets, complete). complete is False when the endpoint kept failing part-way
    (FxTwitter answers 500 — or a bogus 404 — whenever X's UserTweets query is degraded).
    Failures there are independent per request, so each page is retried before giving up.
    with_replies=1 makes FxTwitter use a different X query (UserTweetsAndReplies), which can
    keep working while the default one is down; replies to others are filtered out later.
    """
    url = f"{API_BASE}/id:{USER_ID}/statuses"
    all_tweets = []
    cursor = None
    since = int(since_timestamp) if since_timestamp else 0

    for page in range(MAX_PAGES):
        params = {}
        if since_timestamp:
            params["since"] = since_timestamp
        if with_replies:
            params["with_replies"] = 1
        if cursor:
            params["cursor"] = cursor

        data = None
        for attempt in range(TIMELINE_ATTEMPTS):
            try:
                resp = requests.get(url, params=params, timeout=30)
                if resp.status_code == 204:
                    return all_tweets, True
                if resp.ok:
                    data = resp.json()
                    break
                reason = f"HTTP {resp.status_code}"
            except requests.RequestException as exc:
                reason = type(exc).__name__
            print(f"  Timeline page {page + 1} attempt {attempt + 1}/{TIMELINE_ATTEMPTS} failed ({reason})")
            time.sleep(PAGE_DELAY)
        if data is None:
            return all_tweets, False

        results = data.get("results", [])
        if not results:
            break

        all_tweets.extend(results)
        print(f"  Page {page + 1}: +{len(results)} tweets (total: {len(all_tweets)})")

        # Pages are newest-first: once one reaches tweets we already have, older pages add nothing
        if since and min(t.get("created_timestamp", 0) for t in results) <= since:
            break

        next_cursor = data.get("cursor", {}).get("bottom")
        if not next_cursor:
            break
        cursor = next_cursor

        # Wait between pages — don't hammer the API
        time.sleep(PAGE_DELAY)

    return all_tweets, True


def snowflake_timestamp(tweet_id):
    """Unix seconds encoded in a tweet ID (Twitter snowflake epoch 2010-11-04)."""
    return ((int(tweet_id) >> 22) + 1288834974657) // 1000


def fetch_feed_ids():
    """Tweet IDs currently in the FxEmbed RSS feed.

    The feed is built from the same X query that is broken for the timeline API, so uncached
    requests fail ~40% of the time (404). Failures are independent per request, so retry —
    alternating the two FxEmbed hosts, with a cache-busting parameter so we never read a stale
    cached copy. Raises if every attempt fails, so an outage is never mistaken for "no tweets".
    """
    last_error = None
    for attempt in range(FEED_ATTEMPTS):
        host = FEED_HOSTS[attempt % len(FEED_HOSTS)]
        url = f"https://{host}/{USERNAME}/feed.xml"
        try:
            resp = requests.get(url, params={"t": int(time.time())}, timeout=30,
                                headers={"User-Agent": "Mozilla/5.0"})
            ids = set(re.findall(r"<guid[^>]*>[^<]*/status/(\d+)</guid>", resp.text))
            if resp.ok and ids:
                return ids
            last_error = f"HTTP {resp.status_code} from {host}"
        except requests.RequestException as exc:
            last_error = f"{type(exc).__name__} from {host}"
        print(f"  Feed attempt {attempt + 1}/{FEED_ATTEMPTS} failed ({last_error})")
        time.sleep(3)
    raise RuntimeError(f"FxEmbed RSS feed unavailable after {FEED_ATTEMPTS} attempts: {last_error}")


def fetch_from_feed(since_timestamp=None):
    """Fallback source: discover new tweet IDs from the FxEmbed RSS feed, then load each one.

    The feed and /status/{id} use different X queries than the profile timeline, so they keep
    working while the timeline endpoint is down. Tweets are loaded oldest-first and loading stops
    at the first failure, so the saved timestamp can never skip over a tweet we failed to get.
    """
    ids = fetch_feed_ids()

    since = int(since_timestamp) if since_timestamp else 0
    new_ids = sorted((i for i in ids if snowflake_timestamp(i) > since), key=int)
    tweets = []
    for tweet_id in new_ids:
        tweet = fetch_single_tweet(tweet_id)
        if not tweet:
            print(f"  Could not load tweet {tweet_id}; stopping so it is retried next run")
            break
        tweets.append(tweet)
        time.sleep(1)
    print(f"  Feed fallback: {len(ids)} tweets in feed, {len(tweets)} new")
    return tweets


def fetch_timeline(since_timestamp=None):
    """Fetch new tweets, trying independent X query paths until one answers completely.

    Order: default timeline, timeline with replies, RSS feed. A source only counts as
    "nothing new" when it answers completely; if every source fails the run raises, so an
    upstream outage is never mistaken for an empty timeline.
    """
    collected = {}
    for with_replies in (False, True):
        tweets, complete = fetch_timeline_api(since_timestamp, with_replies=with_replies)
        if complete:
            return tweets
        collected.update({t["id"]: t for t in tweets})
        print(f"  Timeline ({'with replies' if with_replies else 'default'}) unavailable")

    print("  Using FxEmbed RSS feed fallback")
    collected.update({t["id"]: t for t in fetch_from_feed(since_timestamp)})
    return list(collected.values())


def optimize_image(data, ext):
    """Resize/compress image bytes to a sane web size. Leaves gifs/animations untouched.

    Returns (data, ext). For PNGs without real transparency, also tries JPEG
    re-encoding and switches to it when meaningfully smaller — lossless PNG barely
    shrinks photo-like tweet screenshots, JPEG usually cuts them 3-10x.
    """
    if ext not in ("jpg", "jpeg", "png"):
        return data, ext
    try:
        im = Image.open(BytesIO(data))
        im.load()
    except Exception:
        return data, ext
    if getattr(im, "is_animated", False):
        return data, ext

    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)

    if im.width > MAX_IMAGE_WIDTH:
        ratio = MAX_IMAGE_WIDTH / im.width
        im = im.resize((MAX_IMAGE_WIDTH, round(im.height * ratio)), Image.LANCZOS)

    if ext in ("jpg", "jpeg"):
        buf = BytesIO()
        rgb_im = im.convert("RGB") if im.mode != "RGB" else im
        rgb_im.save(buf, format="JPEG", quality=JPEG_QUALITY, optimize=True)
        return buf.getvalue(), "jpg"

    png_buf = BytesIO()
    im.save(png_buf, format="PNG", optimize=True)
    png_bytes = png_buf.getvalue()
    if has_alpha:
        return png_bytes, "png"

    jpeg_buf = BytesIO()
    rgb_im = im.convert("RGB") if im.mode != "RGB" else im
    rgb_im.save(jpeg_buf, format="JPEG", quality=JPEG_QUALITY, optimize=True)
    jpeg_bytes = jpeg_buf.getvalue()

    if len(jpeg_bytes) < len(png_bytes) * 0.8:
        return jpeg_bytes, "jpg"
    return png_bytes, "png"


def download_image(url, tweet_id):
    """Download a tweet image, optimize it, and return its repo-relative path."""
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    existing = list(IMAGES_DIR.glob(f"{tweet_id}.*"))
    if existing:
        return f"/assets/images/tweets/{existing[0].name}"

    ext = url.rsplit(".", 1)[-1].split("?")[0]
    if ext not in ("jpg", "jpeg", "png", "gif", "webp"):
        ext = "jpg"
    resp = requests.get(url, timeout=30)
    resp.raise_for_status()
    data, ext = optimize_image(resp.content, ext)
    filename = f"{tweet_id}.{ext}"
    (IMAGES_DIR / filename).write_bytes(data)
    return f"/assets/images/tweets/{filename}"


def collect_images(tweet):
    """Get all (url, alt_text) pairs from a tweet."""
    media = tweet.get("media") or {}
    return [(p["url"], p.get("altText", "")) for p in media.get("photos", []) if p.get("url")]


def clean_text(text):
    """Remove t.co URLs that Twitter appends for media."""
    return re.sub(r"\s*https://t\.co/\S+", "", text).strip()


def get_reply_info(tweet):
    """Extract reply screen_name and parent status ID from a tweet.

    Handles both formats:
      v2 profile endpoint: replying_to = {"screen_name": "...", "status": "..."}
      single-tweet endpoint: replying_to = "screen_name", replying_to_status = "id"
    """
    rt = tweet.get("replying_to")
    if rt is None:
        return None, None
    if isinstance(rt, dict):
        return rt.get("screen_name"), rt.get("status")
    return str(rt), tweet.get("replying_to_status")


def is_self_reply(tweet):
    """Check if a tweet is a reply to the same account (thread continuation)."""
    screen_name, _ = get_reply_info(tweet)
    if not screen_name:
        return False
    return screen_name.lower() == USERNAME.lower()


def is_reply_to_other(tweet):
    """Check if a tweet is a reply to a different user."""
    screen_name, _ = get_reply_info(tweet)
    if not screen_name:
        return False
    return screen_name.lower() != USERNAME.lower()


def fetch_single_tweet(tweet_id):
    """Fetch a single tweet by ID from the FxTwitter API."""
    url = f"https://api.fxtwitter.com/{USERNAME}/status/{tweet_id}"
    for attempt in range(3):
        try:
            resp = requests.get(url, timeout=30)
            if resp.status_code == 200:
                return resp.json().get("tweet")
        except Exception:
            pass
        if attempt < 2:
            time.sleep(3)
    return None


def merge_threads(tweets):
    """Group self-reply threads into single posts.

    Walks each self-reply chain upward to find the thread root, fetching any
    missing intermediate tweets from the API.  Then groups all chain members
    under their root and merges text + images oldest-to-newest.
    """
    by_id = {t["id"]: t for t in tweets}
    root_cache = {}          # tweet_id -> root_id
    fetch_failures = set()   # IDs we already failed to fetch

    def resolve_root(tweet_id):
        """Walk up the reply chain to the thread root, fetching gaps."""
        if tweet_id in root_cache:
            return root_cache[tweet_id]

        path = []            # IDs visited on the way up
        current_id = tweet_id

        while True:
            if current_id in root_cache:
                root = root_cache[current_id]
                break

            current = by_id.get(current_id)
            if current is None:
                # Missing from batch — try to fetch
                if current_id in fetch_failures:
                    root = current_id
                    break
                fetched = fetch_single_tweet(current_id)
                if fetched:
                    print(f"    Fetched missing thread tweet {current_id}")
                    by_id[current_id] = fetched
                    current = fetched
                    time.sleep(1)
                else:
                    fetch_failures.add(current_id)
                    root = current_id
                    break

            if not is_self_reply(current):
                root = current_id
                break

            _, parent_id = get_reply_info(current)
            if not parent_id or parent_id in path:
                root = current_id
                break

            path.append(current_id)
            current_id = parent_id

        for tid in path:
            root_cache[tid] = root
        root_cache[tweet_id] = root
        return root

    # --- assign every usable tweet to a thread root ---
    groups = {}   # root_id -> set of tweet IDs
    for t in tweets:
        if t.get("reposted_by"):
            continue
        if is_reply_to_other(t):
            continue
        root_id = resolve_root(t["id"])
        groups.setdefault(root_id, set()).add(t["id"])

    # --- add fetched intermediaries into their groups ---
    # Build forward links so we can walk *down* from the root
    child_map = {}
    for tid, t in by_id.items():
        _, parent_id = get_reply_info(t)
        if parent_id and is_self_reply(t):
            child_map.setdefault(parent_id, []).append(tid)

    # For each group walk forward from the root to pick up fetched tweets
    expanded_groups = {}
    for root_id, members in groups.items():
        all_ids = set(members)
        queue = [root_id]
        visited = set()
        while queue:
            cid = queue.pop(0)
            if cid in visited:
                continue
            visited.add(cid)
            if cid in by_id:
                all_ids.add(cid)
            for child_id in child_map.get(cid, []):
                queue.append(child_id)
        expanded_groups[root_id] = all_ids

    # --- merge each thread into one item ---
    merged = []
    for root_id, member_ids in expanded_groups.items():
        thread_tweets = [by_id[mid] for mid in member_ids if mid in by_id]
        thread_tweets.sort(key=lambda t: t.get("created_timestamp", 0))

        chain_texts = []
        chain_images = []
        for t in thread_tweets:
            text = clean_text(t.get("text", ""))
            if text:
                chain_texts.append(text)
            chain_images.extend(collect_images(t))

        head = thread_tweets[0]
        merged.append({
            "id": head["id"],
            "created_timestamp": head.get("created_timestamp", 0),
            "tweet_id": head["id"],
            "merged_text": "\n\n".join(chain_texts),
            "images": chain_images,
        })

    return merged


def load_deleted_ids():
    if not DELETED_IDS_FILE.exists():
        return set()
    return {line.strip() for line in DELETED_IDS_FILE.read_text(encoding="utf-8").splitlines() if line.strip()}


def split_title_body(text):
    """First line = title, rest = body (the same convention as the tweets)."""
    lines = text.split("\n", 1)
    title = lines[0].strip()
    body = lines[1].strip() if len(lines) > 1 else ""
    # Lines made only of '>' are thread-continuation markers typed in the tweets
    body = re.sub(r"^>+[ \t]*$", "", body, flags=re.MULTILINE)
    body = re.sub(r"\n{3,}", "\n\n", body).strip()
    return title, body


def create_post(item, manual=False):
    """Create a Jekyll markdown post from a merged tweet. Returns True if new.

    `manual=True` is used for posts written in the admin panel: they go through
    exactly the same steps, but are flagged so they are never sent to social channels.
    """
    text = item["merged_text"]
    if not text:
        return False
    if item["tweet_id"] in load_deleted_ids():
        return False

    created_ts = item["created_timestamp"]
    created = datetime.fromtimestamp(created_ts, tz=timezone.utc)

    # The account posts news from exactly 100 years ago
    historical_date = created.replace(year=created.year - 100)

    if "title" in item:  # admin panel: the title and body arrive separately, the body is already markdown
        title, body = item["title"], item["body"]
    else:
        title, body = split_title_body(text)

    # Avoid duplicate posts
    POSTS_DIR.mkdir(parents=True, exist_ok=True)
    date_str = created.strftime("%Y-%m-%d")
    tweet_id = item["tweet_id"]
    filename = f"{date_str}-{tweet_id}.md"
    filepath = POSTS_DIR / filename
    if filepath.exists():
        return False

    # Download first image
    image_path = ""
    image_alt = ""
    if item["images"]:
        img_url, img_alt = item["images"][0]
        image_path = download_image(img_url, tweet_id)
        image_alt = img_alt

    # Build front matter
    source_fields = source_updates(image_alt, historical_date.date().isoformat())
    image_alt = source_fields.pop("image_alt", image_alt)  # '#N' article refs are removed from the caption
    safe_title = json.dumps(title, ensure_ascii=False)[1:-1]  # JSON escaping is valid inside a YAML double-quoted string
    safe_alt = image_alt.replace('"', '\\"')
    fm = [
        "---",
        "layout: post",
        f'title: "{safe_title}"',
        f"date: {historical_date.isoformat()}",
        f'tweet_id: "{tweet_id}"',
    ]
    if image_path:
        fm.append(f"image: {image_path}")
        if image_alt:
            fm.append(f'image_alt: "{safe_alt}"')
        for key, value in size_updates(image_path).items():
            fm.append(f"{key}: {value}")
    for key, value in source_fields.items():
        fm.append(f"{key}: {format_value(value)}")
    if manual:
        fm.append("manual: true")
    fm.append("---")
    fm.append("")

    # Build body — include additional images as markdown
    parts = []
    if body:
        parts.append(body)
    for i, (img_url, alt) in enumerate(item["images"][1:]):
        local = download_image(img_url, f"{tweet_id}_{i + 1}")
        parts.append(f"\n![{alt}]({local})")
    parts.append("")

    filepath.write_text("\n".join(fm) + "\n".join(parts), encoding="utf-8")
    print(f"  Created: {filename}")
    return True


def main():
    # Read last fetch timestamp (to avoid re-fetching)
    since_ts = None
    if STATE_FILE.exists():
        since_ts = STATE_FILE.read_text(encoding="utf-8").strip()

    print(f"Fetching tweets for @{USERNAME} via FxTwitter API...")
    try:
        tweets = fetch_timeline(since_ts)
    except Exception as exc:  # noqa: BLE001 - every upstream source failed this run
        # The timestamp is left untouched, so the next run (10 min later) picks up everything
        # missed. Failing here would also skip the rest of the workflow (admin requests, data
        # regeneration, distribution), so only fail once the outage is genuinely long.
        hours = (time.time() - int(since_ts or 0)) / 3600
        if hours > MAX_OUTAGE_HOURS:
            raise RuntimeError(f"No tweets fetched for {hours:.0f}h — X/FxTwitter source is down") from exc
        print(f"::warning::All tweet sources unavailable ({exc}); will retry next run")
        tweets = []

    count = 0
    if not tweets:
        print("No new tweets found.")
    else:
        # Merge threads and process oldest-first
        items = merge_threads(tweets)
        items.sort(key=lambda t: t.get("created_timestamp", 0))
        count = sum(1 for t in items if create_post(t))

        # Save the latest timestamp for next run
        latest_ts = max(t.get("created_timestamp", 0) for t in tweets)
        STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
        STATE_FILE.write_text(str(latest_ts), encoding="utf-8")

    print(f"Done. Created {count} new post(s).")

    # Best-effort — also retries any post left untagged by a previous failed run
    api_key = os.environ.get("GEMINI_API_KEY", "")
    tag_pending_posts(api_key)
    # Modern-Hebrew standfirst, SEO title, entities and stories. Capped per run so a backlog
    # never slows the workflow; the rest is done locally with scripts/enrich_posts.py.
    try:
        enrich_pending_posts(api_key, limit=10)
    except Exception as exc:  # noqa: BLE001 - must never fail the workflow
        print(f"Enrichment skipped: {exc}")


if __name__ == "__main__":
    main()
