"""Render the doll layers used by /game/.

The page stacks these transparent pictures (body, hands, sleeve, head, eyelids, items), so the
doll can breathe and blink, and anything it finds lands exactly where it is worn.

Needs Blender as a Python module, which is not a dependency of the site itself:
    pip install bpy pillow
    python scripts/game_art/render.py                 # everything
    python scripts/game_art/render.py head-a item-    # only layers whose name starts with these
    python scripts/game_art/render.py --missing       # only layers that have no picture yet

Writes WebP files to assets/game/layers, and small portraits of the items to assets/game/items.
"""
import pathlib
import sys
import tempfile
import time

sys.path.insert(0, str(pathlib.Path(__file__).parent))

import bpy  # noqa: E402
from PIL import Image  # noqa: E402

import cast  # noqa: E402
import clay  # noqa: E402
import looks  # noqa: E402

OUT = pathlib.Path(__file__).resolve().parents[2] / "assets" / "game" / "layers"
THUMBS = OUT.parent / "items"
SIZE = 900


def added(fn):
    before = set(bpy.data.objects)
    fn()
    return set(bpy.data.objects) - before


def jobs():
    """name -> (what to show, what only casts shadows, what to cut out)"""
    def skull():
        cast.skull("skin1")

    def anybody():
        cast.torso("sky", lapels=False, buttons=False)

    for b, v in cast.BASES.items():
        if b in "bc":
            yield f"head-{b}", lambda b=b: cast.head(b), None, None
        yield f"lids-{b}", lambda b=b: cast.lids(b), None, None
        for tag, pose in (("l", cast.L_DOWN), ("r", cast.R_DOWN), ("up", cast.R_UP)):
            if tag != "r" or b in "bc":
                yield f"hand-{tag}-{b}", lambda s=v["skin"], p=pose: cast.hand(p, s), None, None
    for who in looks.CAST:
        yield f"head-{who['id']}", lambda n=who["id"]: looks.head(n), None, None
    worn = {("plain", "m"), ("plain", "f")} | {(who["outfit"], who["g"]) for who in looks.CAST}
    for name, g in sorted(worn):
        yield f"body-{name}-{g}", lambda n=name, g=g: (cast.outfit(n, g == "f"), cast.sleeve(cast.L_DOWN, cast.OUTFITS[n][0])), skull, None
    for name in sorted({n for n, _ in worn}):
        yield f"arm-{name}", lambda n=name: cast.sleeve(cast.R_DOWN if n == "plain" else cast.R_UP, cast.OUTFITS[n][0]), skull, None
    for name in sorted({who["hold"] for who in looks.CAST}):
        yield f"sign-{name}", looks.HOLD[name], None, None
    for name in cast.rare.OUTFITS:
        yield f"scene-{name}", lambda n=name: cast.rare.scene(n), None, None
    for name, (slot, fn) in cast.ITEMS.items():
        cut = {"face": skull, "neck": anybody, "hand": lambda: cast.hand(cast.L_DOWN, "skin1")}.get(slot)
        yield f"item-{name}", fn, None, cut


def portrait(img, item):
    """The item alone, for the announcement and the collection."""
    THUMBS.mkdir(parents=True, exist_ok=True)
    img = img.crop(img.getbbox())
    side = max(img.size)
    square = Image.new("RGBA", (side, side))
    square.paste(img, ((side - img.width) // 2, (side - img.height) // 2))
    square.resize((300, 300), Image.LANCZOS).save(THUMBS / f"{item}.webp", quality=84, method=6)


def render(name, show, shadow, cut, samples):
    clay.reset()
    added(show)
    if shadow:
        for ob in added(shadow):
            ob.visible_camera = False
            ob.scale = (0.8, 0.8, 0.8)  # a softer shadow, or the neck turns black when the head tilts
            ob.location.z += 0.2
    if cut:
        for ob in added(cut):
            ob.is_holdout = True
    png = str(pathlib.Path(tempfile.gettempdir()) / "game-layer.png")
    clay.stage((-0.12, 0, 2.3), 5.5, (SIZE, SIZE), png, samples, yaw=-11)
    OUT.mkdir(parents=True, exist_ok=True)
    img = Image.open(png)
    img.save(OUT / f"{name}.webp", quality=84, alpha_quality=90, method=6)
    if name.startswith("item-"):
        portrait(img, name[5:])


if __name__ == "__main__":
    args = sys.argv[1:]
    missing = "--missing" in args
    args = [a for a in args if a != "--missing"]
    samples = int(args.pop(0)) if args and args[0].isdigit() else 40
    for name, *spec in jobs():
        if args and not any(name.startswith(a) for a in args):
            continue
        if missing and (OUT / f"{name}.webp").exists():
            continue
        t = time.time()
        render(name, *spec, samples)
        print(f"{name} {time.time() - t:.0f}s", flush=True)
