"""Make sure nothing the doll wears can cover a text on the shared card. Run after rendering new art.

    python scripts/check_card.py        (needs pillow)
"""
import pathlib
import sys

from PIL import Image

LAYERS = pathlib.Path(__file__).resolve().parents[1] / "assets" / "game" / "layers"
X, Y, SIZE = 65, 132, 950  # where picture() in assets/game/game.js draws the doll, on a card of 1080x1350
TEXTS = {"score": (50, 40, 405, 176), "points": (60, 180, 180, 228), "site name": (735, 34, 1024, 134), "first line": (415, 1050, 665, 1100), "name": (40, 1092, 1040, 1350)}

problems = []
for path in sorted(LAYERS.glob("*.webp")):
    alpha = Image.open(path).getchannel("A").resize((SIZE, SIZE)).point(lambda v: 255 * (v > 60))
    sides = [("", alpha)]
    if path.stem.startswith("item-"):
        sides.append((" (right)", alpha.transpose(Image.Transpose.FLIP_LEFT_RIGHT)))
    for side, a in sides:
        x = X if not side else 1080 - X - SIZE
        for text, (l, t, r, b) in TEXTS.items():
            if a.crop((l - x, t - Y, r - x, b - Y)).getbbox():
                problems.append(f"{path.stem}{side} covers the {text}")
print("\n".join(problems) or f"OK: {len(list(LAYERS.glob('*.webp')))} layers, no text covered")
sys.exit(bool(problems))
