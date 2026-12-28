"""Draw the pattern behind each kind of character card: assets/game/backs/<place>.webp.

    python scripts/game_art/backs.py        (needs pillow)

Cream lines on a transparent card of 1080x1350, laid over the wall colour of the person. The same files are used by
game.css, by picture() in game.js and by share_pages.py. The top corners stay quiet: the score and the logo are there.
"""
import math
import pathlib

from PIL import Image, ImageDraw

OUT = pathlib.Path(__file__).resolve().parents[2] / "assets" / "game" / "backs"
W, H, FLOOR, K = 1080, 1350, 1000, 2  # K: drawn larger, for smooth edges
CREAM = (255, 248, 232)


def canvas():
    im = Image.new("L", (W * K, H * K), 0)
    return im, ImageDraw.Draw(im)


def save(name, im):
    """im: how strong the cream is at each point."""
    OUT.mkdir(parents=True, exist_ok=True)
    alpha = im.resize((W, H), Image.LANCZOS)
    layer = Image.new("RGBA", (W, H), CREAM + (0,))
    layer.putalpha(alpha)
    layer.save(OUT / f"{name}.webp", quality=85, method=6)


def land():
    """Hills, ploughed in rows."""
    im, d = canvas()
    hills = [(520, 70, 760, 0.4, 20), (640, 60, 620, 2.6, 34), (770, 50, 840, 4.4, 50)]
    for base, height, length, phase, tone in hills:
        def edge(x, drop=0):
            return base + drop + height * math.sin(x / length * 2 * math.pi + phase) * (1 - drop / 420)
        points = [(x * K, edge(x) * K) for x in range(0, W + 1, 6)]
        d.polygon(points + [(W * K, FLOOR * K), (0, FLOOR * K)], fill=tone)
        for drop in range(26, 300, 26):
            d.line([(x * K, edge(x, drop) * K) for x in range(0, W + 1, 6)], fill=tone + 22, width=3 * K)
    save("land", im)


def city():
    """Flat roofs and windows, as in the young Tel Aviv."""
    im, d = canvas()
    back = [(0, 620, 150), (150, 540, 110), (260, 660, 120), (700, 640, 120), (820, 520, 120), (940, 600, 140)]
    front = [(0, 790, 120), (120, 710, 130), (250, 830, 140), (690, 820, 130), (820, 730, 120), (940, 780, 140)]
    for row, tone, gap in ((back, 24, 46), (front, 44, 42)):
        for x, top, wide in row:
            d.rectangle((x * K, top * K, (x + wide - 6) * K, FLOOR * K), fill=tone)
            d.rectangle(((x + 14) * K, (top - 16) * K, (x + wide // 2) * K, top * K), fill=tone)
            for wy in range(top + 26, FLOOR - 30, gap):
                for wx in range(x + 16, x + wide - 34, 36):
                    d.rectangle((wx * K, wy * K, (wx + 18) * K, (wy + 22) * K), fill=tone + 34)
    save("city", im)


def world():
    """The lines of a globe that is larger than the card."""
    im, d = canvas()
    cx, cy, r = 540, 575, 860
    for deg in range(-75, 90, 15):
        rx = abs(r * math.sin(math.radians(deg)))
        if rx > 1:
            d.ellipse(((cx - rx) * K, (cy - r) * K, (cx + rx) * K, (cy + r) * K), outline=44, width=4 * K)
        y = cy + r * math.sin(math.radians(deg))
        half = r * math.cos(math.radians(deg))
        d.line(((cx - half) * K, y * K, (cx + half) * K, y * K), fill=44, width=4 * K)
    d.line((cx * K, 0, cx * K, FLOOR * K), fill=44, width=4 * K)
    save("world", im)


def spirit():
    """Rows of arches, one behind the other."""
    im, d = canvas()
    size = 135
    for row, y in enumerate(range(-20, FLOOR + size, size // 2)):
        for x in range(-size + (row % 2) * size // 2, W + size, size):
            for ring, tone in ((0, 40), (20, 0), (26, 40), (44, 0), (50, 26)):
                box = ((x + ring) * K, (y + ring) * K, (x + size - ring) * K, (y + size - ring) * K)
                d.ellipse(box, fill=tone if ring != 0 else 0, outline=tone, width=4 * K)
    save("spirit", im)


if __name__ == "__main__":
    land()
    city()
    world()
    spirit()
    print(OUT)
