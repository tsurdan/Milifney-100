# Milifney-100

News website, but news from 100 years ago.  
Auto-synced from [@Milifney100](https://x.com/Milifney100) on X/Twitter.

## How It Works

1. **GitHub Actions** runs a cron job every 6 hours
2. A Python script fetches new tweets from `@Milifney100` via the [FxTwitter API](https://github.com/FxEmbed/FxEmbed) (free, no API key needed)
3. Each tweet becomes a Jekyll post (markdown + downloaded image)
4. If a `GEMINI_API_KEY` repo secret is set, new posts are auto-tagged (1-3 tags from the fixed vocabulary in `_data/tags.yml`) via the Gemini API — optional, the fetch still works without it
5. The commit triggers **GitHub Pages** to rebuild the static site

Everything is 100% free: FxTwitter API (no key) + GitHub Actions (free for public repos) + GitHub Pages (free).

## Setup

### 1. Enable GitHub Pages

1. Go to **Settings → Pages** in this repo
2. Under **Source**, select **Deploy from a branch**
3. Choose the `main` branch, root folder (`/`)
4. Save — your site will be live at `https://<username>.github.io/Milifney-100/`

> If you use a custom domain or a `username.github.io` repo, set `baseurl` in `_config.yml` accordingly.

### 2. Run the First Fetch

1. Go to **Actions → Fetch Tweets**
2. Click **Run workflow** (manual trigger)
3. The script fetches recent tweets, creates markdown posts, and pushes them
4. GitHub Pages will rebuild the site automatically

After that, the cron runs every 6 hours to pick up new tweets. No API key or secrets required (unless you also want auto-tagging — see below).

### 3. (Optional) Enable Tag Auto-Tagging

New posts can be auto-tagged (1-3 tags from the fixed vocabulary in `_data/tags.yml`) using the free-tier Gemini API:

1. Get a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Add it to **Settings → Secrets and variables → Actions** as `GEMINI_API_KEY`
3. Existing posts can be backfilled locally with `python scripts/tag_posts.py` (see the script's docstring)

Without this secret, `fetch_tweets.py` still runs normally — it just skips tagging.

### 4. (Optional) Admin panel: post, edit and delete articles from the site

Type `admin` in the site search to open `/admin/`. Three hardcoded Google accounts can sign in and then: **1.** post a new article, **2.** edit an article, **3.** delete (hide, or permanently delete) an article, **4.** send the newsletter.

Writing an article works like tweeting, with a proper editor: a separate title field, a rich-text box (bold, italic, links, lists, quotes; no markdown characters to type), an image and its caption. The date is now minus 100 years, and the tags, standfirst, SEO title, entities, stories, sources and URL are produced by the same pipeline as for tweets. Admin-written posts are flagged `manual: true` and are **website only** (never sent to Telegram, Facebook or Instagram). The editor is [Quill](https://quilljs.com/), with [Turndown](https://github.com/mixmark-io/turndown) converting its output to the markdown posts are stored in (and [marked](https://marked.js.org/) loading existing posts), all loaded from pinned, integrity-checked CDN URLs on `/admin/` only.

Sign-in: after one Google sign-in the Worker issues its own 30-day session token (kept in the browser's localStorage and renewed each time the panel is opened), so admins aren't asked to sign in again. It is signed with the `SESSION_SECRET` secret, falling back to `GITHUB_PAT`; removing an email from `ADMIN_EMAILS` ends that admin's session immediately.

How it works:

1. `/admin/` signs the admin in with Google and sends the Google ID token to the Cloudflare Worker (`newsletter-worker/`), which verifies it and checks the email against the `ADMIN_EMAILS` allowlist.
2. The Worker commits a request file (`_admin_inbox/*.json`, plus any uploaded images) and dispatches the **Admin Post** workflow.
3. `scripts/admin_apply.py` applies the request with the same code used for tweets (create / edit / hide / restore / hard delete), then the workflow tags and enriches the post, regenerates the site data and pushes. `fetch-tweets.yml` also applies any pending requests, and both workflows share one concurrency group.

One-time setup:

1. **Google OAuth client** — in [Google Cloud Console](https://console.cloud.google.com/apis/credentials) create an OAuth client ID of type *Web application*, with authorized JavaScript origins `https://milifney100.com` and `http://localhost:4000`. Put the client ID in `admin_google_client_id` in `_config.yml` and in `GOOGLE_CLIENT_ID` in `newsletter-worker/wrangler.toml`.
2. **Worker secrets** (from `newsletter-worker/`): `npx wrangler secret put ADMIN_EMAILS` (the three Google emails, comma-separated). Make sure `GITHUB_PAT` has **Contents: Read and write** and **Actions: Read and write**. `ADMIN_PASSWORD` is no longer used and can be removed.
3. Deploy the Worker (`npx wrangler deploy`). Run its tests with `npm test`.

Hard-deleted tweet IDs are listed in `scripts/.deleted_tweet_ids` so `fetch_tweets.py` never recreates them.

### 5. Topic intros, stories and search indexing

Topic pages (`/topics/<entity>/`) can have a hand-written intro in `_data/topic_intros.yml`, and story pages take theirs from `_data/stories.yml`. Write intros in the site's voice: present tense, as of the time of the news, never in hindsight. The first sentence also becomes the page's meta description.

Indexing rules: day pages (`/1926/09/06/`) are always `noindex, follow`. To hide a single post from search (for example an announcement about the project's channels), add `robots: "noindex, follow"` to its front matter. `sitemap.xml` is a sitemap index that points to one sitemap per page type (`sitemap-pages`, `-hubs`, `-archive`, `-posts`), and pages marked `noindex` are left out of it.

Each fetch run also notifies Bing and other IndexNow search engines (`scripts/ping_indexnow.py`). The public key file is `/cfcfbc2649b10760072d46c39a562bb7.txt`, and `scripts/.last_indexnow_post` records the last post sent. Its first run sends every indexable URL once; after that it sends only new posts, and only once they are live.

### 6. The game (`/game/`)

"עד כמה אתם חיים את ההיסטוריה?" runs entirely in the browser: 12 timed history questions, then a pause, and 3 ungraded questions about the player. At the end the player turns into one of 92 real people.

- **A round** is 13 graded questions and 2 about the player (`ROUTE` in `assets/game/game.js`). Those two are drawn for every round (`ABOUT`): two text questions, or one and the choice between two pictures. The length of a round is also `ROUND_LENGTH` in `newsletter-worker/src/game.js`, so after changing it deploy the Worker *before* pushing. The personal ones always come last, after a pause (`pause()`). Nothing moves on by itself: the player presses "הלאה".
- **Difficulty** follows the place in the round: 2 easy questions, 4 medium, 7 hard (`STEPS`, `stage()`). Two misses in a row bring one easier question, and a right answer brings the player back up, so the help comes when it is needed and never makes the whole round easy. It also has a price: an easier question is worth less (`WORTH`), and a round of easy questions only stays under 500 points. At every level the wrong answers must be possible ones, never jokes: a silly answer gives the right one away. 
- **No repeats**: the browser remembers what was asked, and a question comes back only after all the others of its kind. The same goes for the characters. (`game-seen` and `game-cast` in `localStorage`.)
- **Score**: up to 1,000. A right answer earns 80% of its worth, up to 12% more for speed (all of it in the first 5 seconds) and up to 8% more for a streak. A question closes after 25 seconds.
- **The first round**: about 100 questions, the best stories of the year, have `top: true`. Until a player finishes a round, most of the questions (`BEST` in `game.js`, about 11 of the 13) come from them; later rounds use the whole bank. They are spread over the places of the round (kind and level), so that no question is in more than about a quarter of the first rounds. The mark is also in the admin panel ("לסיבוב הראשון").
- **Questions**: `_data/game_questions.yml`. In a good question the answer is the story itself (what happened, who, where, why), about something people cared about in 1926, and it can be worked out by reasoning. Don't use a story as an excuse for general trivia. Everything is seen from 1926: no question about what happened later, and no wrong answer that did not exist yet. The check script refuses "how many" questions. The first answer is the correct one, and `level` is 1 to 3: how many Israeli players would get it right, *with these wrong answers* (most, about half to three quarters, fewer than half). `post` is the file name in `_posts/` without `.md`; a `year: 2026` headline needs a real `source` link.
- **Personal questions**: `mood` and `drive` in `_data/game_questions.yml`. The order of the options is what they mean, and the game shuffles them. Each one is a moment in the life of 1926 (a ship at Jaffa, a stormy meeting, a night guard in the orchard), never a general personality quiz about love, family or work: if it could be asked today, it does not belong here. No answer looks like the "right" one.
- **Characters**: `_data/game_characters.yml`. This is an Israeli game: mostly people of the yishuv and the Zionist movement, and everyone is either very well known or has a story on the site (`post`). The score decides the `rank` exactly (`RANKS`; the player is never told): under 350 points rank 1, under 700 rank 2, from 700 rank 3. Most players get rank 1 or 2, so most characters are there. Rank 4 is legendary, and always a surprise: it can happen in any round, with a chance that grows with the score, from 1% to 25% (`legendary()`). It is the only place for people who were already dead in 1926 (`ghost`). Which one of them: first the two personal questions, `mood` (how you act) and `drive` (what moves you), then `place` (the subjects the player knows and the picture they like), and right answers to questions about that person (`about`). The character is always of the same gender as the doll chosen at the start (`g`). Try to spread the combinations of `mood`, `drive` and `place`; the check script prints how common each character is.
- **Items**: `_data/game_items.yml`. An item is only given for a right answer to a question about it (`item` in the questions). Most questions are about items as long as the doll has room (`ITEMS` in `game.js`). `tier` is 0 (ordinary), 1 (rare) or 2 (legendary), and a round gives one special item at most. A streak brings more questions about special items (`LUCK` in `game.js`); those are framed, announced, and named on the shared card. `assets/game/items/` holds the portrait of each item.
- **Card colours**: drawn at random for every round from `_data/game_colors.yml` (`dye()`), so that a feed full of cards stays varied. `color` of a character only sets its fixed link preview. The background says how rare the card is, by the character's `rank` or a special item: plain, soft halos, brass rings (a rare item), sun rays (rank 3), and brass sun rays (rank 4 or a legendary item). Keep it quiet: the doll and its items are the picture. `night: true` colours are for rank 4 only, and the check script refuses a wall that is too light.
- **The headline** of the real story appears after every answer, like a cutting from the paper (`cutting()`), and opens the story in a box over the game (`tellMore`). A picture that is only a scan of the newspaper text is not shown there (`isCutting()`; a picture whose `image_alt` says "בתמונה" always is). The texts come from `/game/stories.json`, which loads after the round starts.
- **Admin**: `/admin/` → "ניהול המשחק" (`assets/admin/game-admin.js`, `newsletter-worker/src/game.js`): statistics, editing and adding questions, editing characters, and removing either. Saving makes one commit to `_data/`. Removing sets `"off": true` (with the quotes: Jekyll reads a bare `off` as false): the game skips it, it can be returned, and shared links keep working. When characters change, `game-share.yml` redraws their previews.
- **Statistics**: one anonymous record per round, sent once (at the end, or when leaving in the middle), goes to the Worker (`/game/log`) and into a D1 database (binding `GAME_DB` in `newsletter-worker/wrangler.toml`). Sharing is counted only in Google Analytics (`game_share`). Without the binding the game works and nothing is recorded. Questions are identified by a hash of their text (`keyOf`), so rewording one starts its numbers again.
- **"Better than 80% of the players"**: the answer to a finished round is how all the others ever did (`others` in `newsletter-worker/src/game.js`): how many rounds had each result. One row (`tallies`) holds the counts of the whole game, for this and for the admin panel; a round adds its own part once (`countsOf`), so old rounds are never read again and refreshing the panel is one read. A new kind of number has to be added to `countsOf`; the full rounds stay in `rounds`. To start from zero (before the launch, after testing), run in the D1 console: `DELETE FROM rounds; DELETE FROM tallies;`. The end screen shows one line, the most flattering true thing about the round (`compliment` in `game.js`), and it is not part of the shared text: a share of the players beaten in a subject, the score, speed, streak or items, or, with fewer than 30 rounds to compare with or nothing above half, what was good in the round itself. After a great round (700 points, or better than 85% of the players) it is always about the whole round. Otherwise the one shown has the highest share plus what that kind of comparison is worth (`PRAISE`): the total score first, then a subject, a streak, and last speed and items. Never anything that is not true; never a share under 50%.
- **Showing or hiding it**: `game_public` in `_config.yml`. While it is `false` the game works by direct link only: no home page strip, footer link, sitemap entry or search indexing.
- **Phones**: the opening and the questions are locked to the screen. The card at the end is measured once, by `--tall` (`measure()`), because the height of the screen changes when the address bar hides while scrolling. The bottom of the end page is left empty on purpose: the browsers inside other apps (X) cover it with a bar. `.g-paper` is the piece of old newspaper.
- **Code**: `game.html`, `assets/game/game.js` (rules, screens, share picture), `assets/game/doll.js` (the living doll), `assets/game/game.css`.
- **Check after any change**: `jekyll build`, then `node scripts/check_game.js`. For the Worker: `npm test` in `newsletter-worker/`.
- **Check after new art**: `python scripts/check_card.py` makes sure no hat or item covers a text on the shared card.
- **See everything at once**: `python scripts/game_art/overview.py` writes `/game/all/`, a page for the site managers with all characters, items, questions and answers. It is published but not linked or indexed. Run it again after changing the questions.
- **Art**: `scripts/game_art/cast.py` models the dolls, hats and items in clay, with the heads and clothes of the real people in `looks.py`, the seated outfits in `rare.py` and `thrones.py` (everyone of rank 3 and 4 sits on a steampunk seat with their own things around it; add the outfit to `SEATED` in `doll.js`) and most items in `finds.py`. `python scripts/game_art/render.py [name ...]` renders them as stackable layers (needs `pip install bpy pillow`), and `python scripts/game_art/share_pages.py` redraws the share pages in `game/` and their previews for characters that changed (`--all` after new art).

Google Analytics receives `game_start`, `game_complete` (character and score), `game_share`, `game_details`, `game_source`, `game_find` and `game_follow`.

## Project Structure

```
├── _config.yml                  # Jekyll config
├── _layouts/
│   ├── default.html             # Base HTML layout (RTL, Hebrew fonts)
│   └── post.html                # Single article page
├── _posts/                      # Auto-generated markdown posts
├── assets/
│   ├── css/style.css            # Newspaper-style theme
│   └── images/tweets/           # Downloaded tweet images
├── scripts/
│   ├── fetch_tweets.py          # Tweet fetcher script (also tags new posts, if configured)
│   ├── admin_apply.py           # Applies admin-panel requests (_admin_inbox/) to posts
│   ├── gemini_tagging.py        # Shared Gemini auto-tagging logic
│   ├── tag_posts.py             # One-time local backfill CLI for tagging existing posts
│   └── requirements.txt         # Python deps
├── .github/workflows/
│   ├── fetch-tweets.yml         # Cron + manual trigger workflow
│   ├── admin-post.yml           # Applies admin-panel requests, dispatched by the Worker
│   └── game-share.yml           # Redraws game previews after characters change
├── admin.html                   # Admin panel (/admin/)
└── index.html                   # Home page (article grid)
```

## Local Development

```bash
# Install Jekyll
gem install bundler jekyll

# Serve locally
bundle exec jekyll serve
# → http://localhost:4000

# Test the fetcher (no API key needed!)
python scripts/fetch_tweets.py
```
