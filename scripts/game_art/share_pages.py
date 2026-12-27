"""Build the share pages of /game/: a tiny page and a 1200x630 preview per character.

Run after changing _data/game_characters.yml or re-rendering the layers:
    pip install pillow pyyaml python-bidi
    python scripts/game_art/share_pages.py
"""
import pathlib
import tempfile
import urllib.request

import yaml
from bidi.algorithm import get_display
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
LAYERS = ROOT / "assets" / "game" / "layers"
SHARE = ROOT / "assets" / "game" / "share"
PAGES = ROOT / "game"
LOGO = ROOT / "assets" / "images" / "branding" / "favicon-192.png"
FONT_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/frankruhllibre/FrankRuhlLibre%5Bwght%5D.ttf"
# Same colours as .card in assets/game/game.css.
WALLS = {"land": "#55734a", "city": "#cf7c2a", "world": "#2b6777", "spirit": "#8b2d38"}
LEGEND = "#1c2347"
SUN, CREAM, BRASS = "#f3d9a0", "#fff8e8", "#d8a748"
TITLE = "עד כמה אתם חיים את ההיסטוריה?"


def font(size, weight=900):
    path = pathlib.Path(tempfile.gettempdir()) / "FrankRuhlLibre.ttf"
    if not path.exists():
        urllib.request.urlretrieve(FONT_URL, path)
    f = ImageFont.truetype(str(path), size, layout_engine=ImageFont.Layout.BASIC)
    f.set_variation_by_axes([weight])
    return f


def doll(c, items=()):
    """c: a character. items: (slot, name) pairs, slot is one of side, neck, hand, face"""
    face, outfit, by = c["face"], c["outfit"], dict(items)
    names = [by.get("sky"), f"scene-{outfit}" if (LAYERS / f"scene-{outfit}.webp").exists() else None, by.get("side"), f"body-{outfit}-{c['g']}", f"hand-l-{face}", by.get("neck"), by.get("hand"), f"arm-{outfit}",
             f"hand-up-{face}", f"sign-{c['hold']}", f"head-{c['id']}", by.get("face")]
    im = Image.new("RGBA", (900, 900), "#3a2618")
    d = Image.new("L", im.size)
    ImageDraw.Draw(d).ellipse((306, 824, 630, 856), fill=42)
    im.putalpha(d.filter(ImageFilter.GaussianBlur(3)))
    for n in filter(None, names):
        im = Image.alpha_composite(im, Image.open(LAYERS / f"{n}.webp").convert("RGBA"))
    return im


def backdrop(wall, x, r, rare=False):
    big = Image.new("RGB", (2400, 1260), wall)
    for gap, width in ((26, 6), (12, 14)) if rare else ():
        ImageDraw.Draw(big).ellipse(((x - r - gap) * 2, (315 - r - gap) * 2, (x + r + gap) * 2, (315 + r + gap) * 2), outline=BRASS, width=width)
    ImageDraw.Draw(big).ellipse(((x - r) * 2, (315 - r) * 2, (x + r) * 2, (315 + r) * 2), fill=SUN)
    return big.resize((1200, 630), Image.LANCZOS)


def put(canvas, im, size, x, y):
    im = im.resize((size, size), Image.LANCZOS)
    canvas.paste(im, (x, y), im)


def line(d, text, x, y, size, color, weight=900, width=560):
    while d.textlength(get_display(text), font=font(size, weight)) > width:
        size -= 2
    d.text((x, y), get_display(text), font=font(size, weight), fill=color, anchor="mm")


def signature(im, x, y):
    """The site's logo and name, centered on x."""
    d, text, f = ImageDraw.Draw(im), get_display("חדשות מלפני מאה"), font(38, 700)
    w, size = d.textlength(text, font=f), 64
    left = int(x - (w + 16 + size) / 2)
    d.text((left, y), text, font=f, fill=CREAM, anchor="lm")
    put(im, Image.open(LOGO).convert("RGBA"), size, int(left + w + 16), y - size // 2)


def main():
    cast = yaml.safe_load((ROOT / "_data" / "game_characters.yml").read_text(encoding="utf-8"))
    SHARE.mkdir(parents=True, exist_ok=True)
    PAGES.mkdir(exist_ok=True)
    for old in [*PAGES.glob("*.html"), *SHARE.glob("*.jpg")]:
        old.unlink()
    for c in cast:
        slug, name, was = c["id"], c["name"], "ב-1926 הייתי הרוח של" if c.get("ghost") else "ב-1926 הייתי"
        im = backdrop(LEGEND if c["rank"] == 4 else WALLS[c["place"]], 300, 270 if c["rank"] > 2 else 285, c["rank"] > 2)
        put(im, doll(c), 660, -62, -12)
        d = ImageDraw.Draw(im)
        line(d, was, 895, 205, 44, CREAM, 700)
        line(d, name, 895, 300, 112, CREAM, width=520)
        signature(im, 895, 405)
        im.save(SHARE / f"{slug}.jpg", quality=86, optimize=True)
        front = {
            "layout": "game-result", "title": f"{was} {name}. ומי אתם?", "character_id": slug,
            "description": "12 שאלות על 1926 נגד השעון. בסוף מגלים איזו דמות היסטורית הייתם אז.", "permalink": f"/game/{slug}/",
            "image": f"/assets/game/share/{slug}.jpg", "image_w": 1200, "image_h": 630,
            "body_class": "game-page", "robots": "noindex, follow", "ads": False,
        }
        (PAGES / f"{slug}.html").write_text(
            "---\n" + yaml.safe_dump(front, allow_unicode=True, sort_keys=False, width=1000) + "---\n", encoding="utf-8", newline="\n")
    by = {c["id"]: c for c in cast}
    im = backdrop(WALLS["world"], 330, 300)
    # people of the yishuv: this is an Israeli game
    put(im, doll(by["golda"]), 510, 196, 100)
    put(im, doll(by["bialik"]), 510, -100, 100)
    d = ImageDraw.Draw(im)
    line(d, "עד כמה אתם חיים", 920, 255, 80, CREAM, width=450)
    line(d, "את ההיסטוריה?", 920, 341, 80, CREAM, width=450)
    signature(im, 920, 440)
    im.save(SHARE / "game.jpg", quality=86, optimize=True)
    # the doll on the home page strip
    doll(by["golda"]).crop((130, 60, 860, 870)).resize((365, 405), Image.LANCZOS).save(SHARE / "home.webp", quality=88)
    print("done")


if __name__ == "__main__":
    main()
