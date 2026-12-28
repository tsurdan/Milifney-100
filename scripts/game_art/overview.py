"""Write an overview of the game: every character, item and question, with the answers.

    python scripts/game_art/overview.py
    -> game/all/index.html  (published at /game/all/ for the site managers: not linked from anywhere, not indexed)
"""
import html
import json
import pathlib
import re

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "game" / "all" / "index.html"
SITE = "https://milifney100.com"
PLACE = {"land": "ארץ", "city": "עיר", "world": "עולם", "spirit": "רוח"}
MOOD = {"bold": "נועז", "social": "חברותי", "careful": "קפדן", "dreamer": "חולם"}
DRIVE = {"lead": "להנהיג", "build": "לבנות", "create": "ליצור", "know": "לדעת"}
TOPIC = {"world": "עולם", "yishuv": "יישוב", "city": "תל אביב", "spirit": "תרבות ורוח"}
RANK = {1: "ציון נמוך", 2: "ציון בינוני", 3: "ציון גבוה: דמויות נדירות", 4: "אגדיות: נדירות מאוד, בהגרלה"}
TIER = ["", "נדיר", "אגדי"]
LOOK = {"color": "צבע", "bw": "שחור לבן"}
e = html.escape


def load(name):
    return yaml.safe_load((ROOT / "_data" / name).read_text(encoding="utf-8"))


ITEMS = load("game_items.yml")
ITEM = {i["id"]: i["name"] for i in ITEMS}


def post_link(q):
    if q.get("source"):
        return f'<a href="{e(q["source"])}" target="_blank" rel="noopener">מקור מ-2026</a>'
    if not q.get("post"):
        return "<i>מומצאת</i>"
    path = ROOT / "_posts" / f'{q["post"]}.md'
    front = path.read_text(encoding="utf-8").split("---", 2)[1]
    y, m, d = re.search(r"^date:\s*(\d{4})-(\d\d)-(\d\d)", front, re.M).groups()
    title = yaml.safe_load(re.search(r"^title:.*$", front, re.M)[0])["title"]
    slug = q["post"][11:]
    return f'<a href="{SITE}/{y}/{m}/{d}/{slug}/" target="_blank" rel="noopener">{e(title[:70])}</a>'


def row(q, answers, extra=""):
    cells = "".join(f'<b class="{"ok" if right else ""}">{e(str(a))}</b>' for a, right in answers)
    item = f'<small>{ITEM[q["item"]]}</small>' if q.get("item") else ""
    level = f'<small class="lv">{"●" * q["level"]}{" הוסרה מהמשחק" if q.get("off") else ""}</small>' if q.get("level") else ""
    return f'<li>{level}<h3>{e(q["text"])}{extra}</h3><p>{cells}</p><footer>{post_link(q)}{item}</footer></li>'


def main():
    bank, cast = load("game_questions.yml"), load("game_characters.yml")
    parts = []

    def section(title, rows):
        parts.append(f'<h2>{title} <span>{len(rows)}</span></h2><ul class="qs">{"".join(rows)}</ul>')

    for t, name in TOPIC.items():
        section(name, [row(q, [(a, i == 0) for i, a in enumerate(q["answers"])]) for q in bank["facts"] if q["topic"] == t])
    section("אמת או בדיה", [row(q, [("אמת", q["real"]), ("בדיה", not q["real"])]) for q in bank["claims"]])
    section("1926 או 2026", [row(q, [(1926, q["year"] == 1926), (2026, q["year"] == 2026)]) for q in bank["years"]])
    section("מה זה בעברית של אז", [
        row(q, [(a, i == 0) for i, a in enumerate(q["answers"])], f'<em>{e(q["quote"])}</em>') for q in bank["words"]])
    section("מי אמר", [row(q, [(a, i == 0) for i, a in enumerate(q["answers"])]) for q in bank["quotes"]])
    section("מדוע?", [row(q, [(a, i == 0) for i, a in enumerate(q["answers"])]) for q in bank["why"]])
    for title, kind, names in (("עליכם, בלי ניקוד: איך אתם פועלים", "mood", MOOD), ("עליכם, בלי ניקוד: מה מניע אתכם", "drive", DRIVE)):
        section(title, [
            f'<li><h3>{e(q["text"])}</h3><p>' + "".join(f"<b>{e(o)}<small>{n}</small></b>" for o, n in zip(q["options"], names.values())) + "</p></li>"
            for q in bank[kind]])
    section("עליכם, בלי ניקוד: איזו תמונה מוצאת חן בעיניכם?", [
        f'<li><img src="../../assets/game/photos/{p["id"]}.webp" alt="" loading="lazy"><h3>{e(p["alt"])}<em>{PLACE[p["place"]]}, {LOOK[p["look"]]}</em></h3><footer>{post_link(p)}</footer></li>'
        for p in bank["photos"]])

    def figure(c):
        story = f'<small>{post_link(c)}</small>' if c.get("post") else ""
        return (f'<figure><div data-face="{c["face"]}" data-character="{c["id"]}"></div>'
                f'<figcaption>{"הרוח של " if c.get("ghost") else ""}{e(c["name"])}<small>{PLACE[c["place"]]} + {MOOD[c["mood"]]} + {DRIVE[c["drive"]]}{" (הוסרה מהמשחק)" if c.get("off") else ""}</small><small>{e(c["line"])}</small>{story}</figcaption></figure>')

    dolls = "".join(f'<h3>{name}</h3><div class="cast">{"".join(figure(c) for c in cast if c["rank"] == r)}</div>' for r, name in RANK.items())
    items = "".join(
        f'<figure><div data-face="{"cb"[n % 2]}" data-item="{i["id"]}"></div><figcaption>{i["name"]}<small>{TIER[i["tier"]]}</small></figcaption></figure>' for n, i in enumerate(ITEMS))
    total = sum(len(bank[k]) for k in ("facts", "claims", "years", "words", "quotes", "why"))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(f"""<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>כל הדמויות והשאלות</title>
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@700;900&family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/game/game.css">
<style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{ background: #ece1cb; color: #2a1e17; font: 1rem/1.5 'Open Sans', sans-serif; max-width: 1180px; margin: 0 auto; padding: 1.5rem 1rem 4rem; }}
h1, h2, h3, figcaption {{ font-family: 'Frank Ruhl Libre', David, serif; }}
h1 {{ font-size: 2.3rem; font-weight: 900; }}
h2 {{ font-size: 1.7rem; font-weight: 900; margin: 2.6rem 0 .9rem; }}
h2 span {{ color: #8b1a1a; font-size: 1.2rem; }}
nav {{ display: flex; gap: 1.2rem; margin-top: .4rem; }} a {{ color: #8b1a1a; }}
#cast ~ h3 {{ font-size: 1.3rem; margin: 1.2rem 0 .6rem; }}
.cast {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 1rem; }}
.cast.small {{ grid-template-columns: repeat(auto-fill, minmax(165px, 1fr)); }}
figure {{ background: #fbf7ee; border-radius: 14px; padding: 0 .5rem .9rem; text-align: center; overflow: hidden; }}
figcaption {{ font-weight: 900; font-size: 1.2rem; line-height: 1.3; }}
small {{ display: block; font: 400 .85rem 'Open Sans', sans-serif; color: #6b594a; }}
.qs {{ list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: .8rem; }}
.qs li {{ background: #fbf7ee; border-radius: 14px; padding: .9rem 1rem; display: flex; flex-direction: column; gap: .55rem; }}
.qs h3 {{ font-size: 1.2rem; font-weight: 900; line-height: 1.3; }} em {{ display: block; font: 400 .95rem 'Open Sans', sans-serif; color: #6b594a; }}
.qs p {{ display: flex; flex-wrap: wrap; gap: .35rem; }}
.qs b {{ font-weight: 600; background: #ece1cb; border-radius: 8px; padding: .2rem .65rem; }} .qs b.ok {{ background: #2f6b4f; color: #fff; }}
.qs img {{ width: 100%; border-radius: 8px; }}
.qs .lv {{ color: #8b1a1a; letter-spacing: 2px; line-height: 1; }}
.qs footer {{ margin-top: auto; font-size: .88rem; display: flex; justify-content: space-between; gap: .8rem; }}
</style></head><body>
<h1>כל הדמויות והשאלות</h1>
<nav><a href="#cast">{len(cast)} דמויות</a><a href="#items">{len(ITEM)} חפצים</a><a href="#questions">{total} שאלות</a></nav>
<h2 id="cast">דמויות <span>{len(cast)}</span></h2>{dolls}
<h2 id="items">חפצים <span>{len(ITEM)}</span></h2><div class="cast small">{items}</div>
<div id="questions">{"".join(parts)}</div>
<script src="../../assets/game/doll.js"></script>
<script>
var CAST = {json.dumps({c['id']: c for c in cast}, ensure_ascii=False)};
document.querySelectorAll('[data-face]').forEach(function (at) {{
  var d = GameDoll('../../', at.dataset.face);
  if (at.dataset.character) d.dress(CAST[at.dataset.character]);
  if (at.dataset.item) d.give(at.dataset.item);
  at.append(d.el);
}});
</script></body></html>
""", encoding="utf-8", newline="\n")
    print(OUT)


if __name__ == "__main__":
    main()
