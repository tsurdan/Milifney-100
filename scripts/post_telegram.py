#!/usr/bin/env python3
"""Post new articles to Telegram channel after tweet fetch."""

import os
import time
from pathlib import Path

import requests

from post_via_make import LIVE_WAIT_SECONDS, parse_post, wait_until_live  # robust YAML front-matter parsing (handles multi-line image_alt, etc.)

REPO_ROOT = Path(__file__).resolve().parent.parent
POSTS_DIR = REPO_ROOT / "_posts"
STATE_FILE = REPO_ROOT / "scripts" / ".last_telegram_post"
SITE_URL = "https://milifney100.com"
IGNORE_MARKER = "**"  # in image_alt — post is skipped on every channel, including the website

BOT_TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "")
CHAT_ID = os.environ.get("TELEGRAM_CHAT_ID", "")


def get_last_posted_timestamp():
    """Get the timestamp of the last post sent to Telegram."""
    if STATE_FILE.exists():
        return STATE_FILE.read_text().strip()
    return ""


def save_last_posted_timestamp(ts):
    """Save the latest posted timestamp."""
    STATE_FILE.write_text(ts)


def get_new_posts(since_filename):
    """Get posts newer than the last posted one, sorted by date."""
    posts = []
    for f in sorted(POSTS_DIR.glob("*.md")):
        if f.name > since_filename:
            posts.append(f)
    return posts


def build_post_url(filepath):
    """Build the website URL for a post from its filename."""
    # Filename: 2026-05-25-tweet_id.md
    name = filepath.stem  # 2026-05-25-tweet_id
    parts = name.split("-", 3)  # ['2026', '05', '25', 'tweet_id']
    if len(parts) >= 4:
        year, month, day, slug = parts[0], parts[1], parts[2], parts[3]
        # Posts use 1926 dates in URLs (100 years back)
        # Read actual date from front matter
        post_data = parse_post(filepath)
        date_str = post_data["date"]
        if date_str and "T" in date_str:
            date_part = date_str.split("T")[0]
            y, m, d = date_part.split("-")
            return f"{SITE_URL}/{y}/{m}/{d}/{slug}/"
        return f"{SITE_URL}/{year}/{month}/{day}/{slug}/"
    return SITE_URL


def send_telegram_message(text, image_url=None):
    """Send a message to the Telegram channel."""
    if not BOT_TOKEN or not CHAT_ID:
        print("  [SKIP] No TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID set")
        return False

    api_url = f"https://api.telegram.org/bot{BOT_TOKEN}"

    # Try to send with local image file
    local_image = None
    if image_url and image_url.startswith("/"):
        local_path = REPO_ROOT / image_url.lstrip("/")
        if local_path.exists():
            local_image = local_path

    if local_image:
        if len(text) <= 1024:
            # Send photo with caption
            with open(local_image, "rb") as f:
                resp = requests.post(f"{api_url}/sendPhoto", data={
                    "chat_id": CHAT_ID,
                    "caption": text,
                    "parse_mode": "HTML",
                }, files={"photo": f}, timeout=30)
        else:
            # Caption too long — send photo then text separately
            with open(local_image, "rb") as f:
                requests.post(f"{api_url}/sendPhoto", data={
                    "chat_id": CHAT_ID,
                }, files={"photo": f}, timeout=30)
            resp = requests.post(f"{api_url}/sendMessage", data={
                "chat_id": CHAT_ID,
                "text": text,
                "parse_mode": "HTML",
                "disable_web_page_preview": True,
            }, timeout=30)
    else:
        # Send text only
        resp = requests.post(f"{api_url}/sendMessage", data={
            "chat_id": CHAT_ID,
            "text": text,
            "parse_mode": "HTML",
            "disable_web_page_preview": False,
        }, timeout=30)

    if resp.status_code == 200:
        return True
    else:
        print(f"  [ERROR] Telegram API: {resp.status_code} - {resp.text}")
        return False


def format_message(post_data, url):
    """Format the Telegram message."""
    title = post_data["title"]
    body = post_data["body"]

    msg = f"<b>{title}</b>\n\n{body}\n\n<a href=\"{url}\">קראו עוד באתר</a>"

    return msg


def main():
    print("=== Telegram poster ===")

    if not BOT_TOKEN or not CHAT_ID:
        print("No TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID configured. Skipping.")
        return

    last_filename = get_last_posted_timestamp()
    print(f"Last posted file: {last_filename or '(none)'}")

    # Get all post files sorted
    all_posts = sorted(POSTS_DIR.glob("*.md"))
    if not all_posts:
        print("No posts found.")
        return

    # Filter new posts
    if last_filename:
        new_posts = [p for p in all_posts if p.name > last_filename]
    else:
        # First run: only post the latest one (don't spam 800+ posts)
        new_posts = all_posts[-1:]

    if not new_posts:
        print("No new posts to send.")
        return

    print(f"Found {len(new_posts)} new post(s) to send.")
    deadline = time.monotonic() + LIVE_WAIT_SECONDS

    for filepath in new_posts:
        post_data = parse_post(filepath)

        if IGNORE_MARKER in post_data.get("image_alt", ""):
            print(f"  [SKIP] Ignored post (marked with '**'): {post_data['title']}")
            save_last_posted_timestamp(filepath.name)
            continue

        if post_data["skip_social"]:
            print(f"  [SKIP] Website-only or hidden post: {post_data['title']}")
            save_last_posted_timestamp(filepath.name)
            continue

        url = build_post_url(filepath)
        if not wait_until_live(url, deadline):
            print(f"  [WAIT] Not deployed yet, retrying next run: {url}")
            break

        print(f"  Sending: {post_data['title']}")
        msg = format_message(post_data, url)
        image = post_data.get("image", "")

        success = send_telegram_message(msg, image if image else None)
        if success:
            print(f"  ✓ Sent!")
            save_last_posted_timestamp(filepath.name)
        else:
            print(f"  ✗ Failed, stopping.")
            break


if __name__ == "__main__":
    main()
