"""The real people of 1926: a head for each one, and the clothes and things that cast.py does not have.

Who they are, and which outfit and thing each one gets, is in _data/game_characters.yml.
"""
import math
import pathlib
import re

import cast
import rare
from clay import blob, clay, cyl, lathe, ring, text, tube
from steam import belt, brass, copper, gear, steel, strap

Z = cast.HEAD_Z
WHITE, SILVER, GREY, DARK, BROWN, AUBURN = "#ece8df", "#c9c5be", "#8f8a84", "ink", "#4a2f22", "#8a4a2a"
CREAM = "#f3ead6"
KHAKI, DRAB = "#b7a37a", "#5b5f4d"

CAST = [dict(re.findall(r"(\w+): (\w+)", line)) for line in
        (pathlib.Path(__file__).resolve().parents[2] / "_data" / "game_characters.yml").read_text(encoding="utf-8").splitlines() if line.startswith("- {")]


# ---- hair ----

def cap(col, low=0.0):
    blob((0, 0.2, Z + 0.2 - low), (2.2, 1.72, 1.62), col, p=3)


def part(col, side=1, puff=1.0, top=True):
    """Short hair, combed from a side parting. top=False: under a hat."""
    cap(col)
    if top:
        blob((side * -0.22, -0.52, Z + 0.72), (1.6, 0.8, 0.46 * puff), col, p=2.5, rot=(0, side * -9, 0))
        blob((side * 0.8, -0.46, Z + 0.66), (0.62, 0.7, 0.4 * puff), col, p=2.5, rot=(0, side * 24, 0))
    for s in (-1, 1):
        blob((s * 1.03, -0.25, Z + 0.16), (0.2, 0.42, 0.62), col, p=2.6)


def bald(col, puff=0.4):
    """Hair only around the ears and the back."""
    for s in (-1, 1):
        for k in range(3):
            blob((s * (1.02 + 0.03 * k), -0.18 + 0.24 * k, Z + 0.12 + 0.13 * (k % 2)), (puff, 0.5, 0.62), col, rot=(0, s * 10, 0), lump=0.04)
    blob((0, 0.5, Z - 0.02), (2.16, 1.2, 1.2), col, p=3)


def wild(col, size=1.0):
    cap(col)
    for k in range(15):
        a = math.radians(-14 + k * 14.9)
        blob((1.1 * math.cos(a), -0.1 - 0.18 * (k % 2), Z + 0.3 + 0.78 * math.sin(a)), (0.66 * size, 0.6, 0.4), col, rot=(0, -math.degrees(a) + 16 * (-1) ** k, 0), lump=0.05, seg=44)
    for k in range(6):
        blob((-0.75 + 0.3 * k, -0.5, Z + 0.78 + 0.07 * (k % 2)), (0.52, 0.6, 0.38), col, rot=(0, 30 - 12 * k, 0), lump=0.05, seg=44)


def swept(col, puff=1.0):
    """A mane, combed back."""
    cap(col)
    for k in range(5):
        x = -0.8 + 0.4 * k
        blob((x, -0.42, Z + 0.8 + 0.1 * (1 - abs(x))), (0.56, 0.95, 0.5 * puff), col, rot=(-18, x * 28, 0))
    for s in (-1, 1):
        blob((s * 1.06, -0.16, Z + 0.2), (0.34, 0.6, 0.86), col, p=2.6)


def parted(col):
    """A middle parting that frames the forehead."""
    cap(col)
    for s in (-1, 1):
        blob((s * 0.52, -0.62, Z + 0.62), (1.18, 0.56, 0.42), col, rot=(0, s * 22, 0))
        blob((s * 1.04, -0.32, Z + 0.12), (0.3, 0.56, 0.84), col, p=2.6)


def bun(col, top=True):
    parted(col)
    if top:
        blob((0, 0.1, Z + 1.12), (0.86, 0.8, 0.62), col, lump=0.03)
    else:
        for s in (-1, 1):
            blob((s * 1.12, 0.2, Z - 0.36), (0.5, 0.6, 0.6), col, lump=0.03)


def updo(col, size=1.0):
    """The big soft roll of the turn of the century."""
    cap(col)
    for k in range(9):
        a = math.radians(4 + k * 21.5)
        blob((1.04 * math.cos(a), -0.4, Z + 0.24 + 0.68 * math.sin(a)), (0.62 * size, 0.7, 0.5 * size), col, rot=(0, -math.degrees(a) + 90, 0), seg=44)
    blob((0, 0.05, Z + 1.06), (1.2 * size, 1.0, 0.6 * size), col)


def bob(col, waves=False, top=True):
    cap(col)
    blob((0, 0.2, Z - 0.05), (2.3, 1.5, 1.36), col, p=3.2)
    if top:
        blob((-0.24, -0.6, Z + 0.68), (1.62, 0.6, 0.42), col, p=2.6, rot=(0, 10, 0))
        blob((0.8, -0.54, Z + 0.6), (0.6, 0.6, 0.46), col, p=2.5, rot=(0, 30, 0))
    for s in (-1, 1):
        for k in range(3):
            blob((s * (1.05 + (0.07 * (k % 2) if waves else 0)), -0.42, Z + 0.28 - 0.32 * k), (0.4, 0.62, 0.46), col, p=2.3)


def braids(col):
    parted(col)
    for s in (-1, 1):
        for k in range(6):
            blob((s * (1.06 - 0.03 * k), -0.36 - 0.03 * k, Z - 0.2 - k * 0.27), (0.38 - k * 0.02, 0.38 - k * 0.02, 0.38), col)


# ---- beards, moustaches, glasses ----

def beard(col, long=0.0, wide=1.0):
    for s in (-1, 1):
        for k, (x, z) in enumerate(((1.0, -0.14), (0.93, -0.42), (0.72, -0.66))):
            blob((s * x * wide, -0.5 - 0.1 * k, Z + z), (0.42, 0.62, 0.46), col, lump=0.04, seg=48)
    blob((0, -0.72, Z - 0.8 - long * 0.42), (1.36 * wide, 0.56, 0.52 + long), col, p=2.3, taper=-0.25, lump=0.04)
    for s in (-1, 0, 1):
        blob((s * 0.34 * wide, -0.84, Z - 0.86 - long * 0.62), (0.44, 0.42, 0.5 + long * 0.8), col, lump=0.05, seg=48)


def goatee(col, long=0.0):
    blob((0, -0.84, Z - 0.8 - long / 2), (0.52, 0.36, 0.44 + long), col, taper=-0.45, lump=0.03)


def stache(col, w=0.4, r=0.09, tip=-0.08, up=0.0):
    """tip: how far the ends hang (negative) or curl up (positive)"""
    for s in (-1, 1):
        tube([(s * 0.02, -0.98, Z - 0.35 + up), (s * w * 0.5, -1.0, Z - 0.38 + up), (s * w, -0.95, Z - 0.38 + tip + up)], r, col, taper=[1, 1.15, 0.45])


def toothbrush(col):
    blob((0, -0.96, Z - 0.37), (0.28, 0.14, 0.17), col, p=4)


def specs(mat=None, r=0.33, y=-0.97):
    mat = mat or brass()
    for s in (-1, 1):
        ring((s * 0.5, y, Z - 0.1), r, 0.04, mat, (90, 0, 0))
        tube([(s * (0.49 + r), y + 0.03, Z - 0.06), (s * 1.0, -0.72, Z - 0.02)], 0.028, mat)
    tube([(r - 0.51, y - 0.01, Z - 0.04), (0, y - 0.04, Z + 0.01), (0.51 - r, y - 0.01, Z - 0.04)], 0.032, mat)


def brows(col, r=0.075):
    for s in (-1, 1):
        tube([(s * 0.76, -0.86, Z + 0.21), (s * 0.5, -0.94, Z + 0.32), (s * 0.24, -0.94, Z + 0.27)], r, col, taper=[0.6, 1.1, 0.9])


def fringe_curl(col):
    tube([(0.1, -0.86, Z + 0.62), (0.02, -0.97, Z + 0.46), (-0.16, -0.97, Z + 0.42), (-0.18, -0.96, Z + 0.53)], 0.055, col, taper=[1.4, 1, 0.8, 0.4])


# ---- hats ----

def topper(col, band):
    z = Z + 0.76
    cyl((0, 0.05, z), 1.28, 0.12, col)
    cyl((0, 0.05, z + 0.48), 0.92, 0.92, col, r2=0.97, bevel=0.08)
    cyl((0, 0.05, z + 0.18), 0.95, 0.22, band)


def bowler(col, band="ink"):
    z = Z + 0.68
    blob((0, 0.04, z + 0.22), (2.04, 1.9, 1.22), col, p=2.3)
    lathe((0, 0.04, z), [(0.9, 0.02), (1.3, 0.02), (1.38, 0.12), (1.3, 0.12), (0.9, 0.12)], col)
    ring((0, 0.04, z + 0.16), 1.0, 0.075, band)


def cloche(col, band):
    blob((0, 0.12, Z + 0.52), (2.36, 2.02, 1.42), col, p=2.6)
    ring((0, 0.04, Z + 0.36), 1.16, 0.12, band, (4, 0, 0))
    blob((0.86, -0.82, Z + 0.46), (0.36, 0.2, 0.36), band)


def kalpak(col):
    lathe((0, 0.06, Z + 0.5), [(0, 0), (1.12, 0), (1.16, 0.2), (0.98, 0.95), (0.86, 1.02), (0, 1.0)], col)


def fur_hat(col):
    for k in range(20):
        a = 2 * math.pi * k / 20
        blob((1.05 * math.cos(a), 0.05 + 0.95 * math.sin(a), Z + 0.72), (0.5, 0.5, 0.62), col, lump=0.06, seg=36)
    blob((0, 0.05, Z + 0.86), (1.9, 1.7, 0.6), "ink")


def skullcap(col):
    blob((0, 0.12, Z + 0.76), (1.66, 1.5, 0.5), col, p=2.6)


def beret(col):
    blob((0.14, 0.06, Z + 0.86), (2.4, 2.1, 0.6), col, p=2.2, rot=(0, 9, 0))
    tube([(0.12, 0.04, Z + 1.12), (0.15, 0.04, Z + 1.28)], 0.05, col)


def turban(cap_col, wrap):
    """The hat of a Sephardi chief rabbi."""
    blob((0, 0.08, Z + 0.9), (1.9, 1.75, 0.74), cap_col, p=2.8)
    for k in range(3):
        ring((0, 0.05, Z + 0.54 + 0.13 * k), 1.12 - 0.03 * k, 0.12, wrap, (4 - 4 * k, 0, 0))


def bow(x, z, col, size=1.0):
    for s in (-1, 1):
        blob((x + s * 0.17 * size, -0.66, z), (0.32 * size, 0.18, 0.26 * size), col, rot=(0, s * -16, 0))
    blob((x, -0.72, z), (0.14 * size, 0.14, 0.14 * size), col, seg=24)


def keffiyeh():
    blob((0, 0.24, Z + 0.22), (2.44, 1.8, 1.72), "white", p=2.9)
    for s in (-1, 1):
        blob((s * 1.1, -0.2, Z - 0.56), (0.36, 0.86, 1.8), "white", p=2.8, rot=(0, s * -5, 0))
    for dz in (0, 0.17):
        ring((0, 0.08, Z + 0.64 + dz), 1.1, 0.08, "ink", (4, 0, 0))


def tiara(stone, points=7, size=1.0):
    for k in range(points):
        a = math.radians(-90 + (k - (points - 1) / 2) * 20)
        x, y = 1.02 * math.cos(a), 0.06 + 1.0 * math.sin(a)
        h = (0.34 + 0.09 * (points // 2 - abs(k - points // 2))) * size
        cyl((x, y, Z + 0.78 + h / 2), 0.13, h, brass(), r2=0.05, bevel=0.02)
        blob((x, y, Z + 0.8 + h), (0.17, 0.17, 0.17), clay(stone, "shiny"), seg=24)
    ring((0, 0.06, Z + 0.76), 1.03, 0.08, brass(), (4, 0, 0))


def plumes():
    """The cocked hat with white feathers of the High Commissioner."""
    cyl((0, 0.05, Z + 0.7), 1.24, 0.12, "ink")
    blob((0, 0.05, Z + 0.98), (2.0, 1.7, 0.76), "ink", p=2.6)
    ring((0, 0.05, Z + 0.8), 1.0, 0.07, brass())
    for k in range(9):
        a = math.radians(20 + 17.5 * k)
        blob((0.74 * math.cos(a), -0.12, Z + 1.3 + 0.22 * math.sin(a)), (0.36, 0.5, 0.6), "white", rot=(0, 90 - math.degrees(a), 0), lump=0.06, seg=40)
    cyl((0.94, -0.62, Z + 0.78), 0.17, 0.08, brass(), rot=(78, 0, 14))


def flowers(*cols):
    n = len(cols)
    for k, col in enumerate(cols):
        a = math.radians(158 - k * 136 / (n - 1))
        x, z = 0.98 * math.cos(a), Z + 0.42 + 0.72 * math.sin(a)
        for p in range(5):
            b = 2 * math.pi * p / 5
            blob((x + 0.15 * math.cos(b), -0.62, z + 0.15 * math.sin(b)), (0.27, 0.2, 0.27), col, seg=30)
        blob((x, -0.74, z), (0.17, 0.12, 0.17), "yellow", seg=24)


def swim_cap():
    blob((0, 0.14, Z + 0.3), (2.24, 1.86, 1.62), "red", p=3)
    for s in (-1, 1):
        ring((s * 0.42, -0.93, Z + 0.62), 0.3, 0.07, "ink", (80, 0, 0))
        cyl((s * 0.42, -0.93, Z + 0.62), 0.28, 0.06, clay("sky", "shiny"), rot=(80, 0, 0), bevel=0.02)
    tube([(-0.72, -0.86, Z + 0.62), (-1.1, -0.3, Z + 0.6)], 0.05, "ink")
    tube([(0.72, -0.86, Z + 0.62), (1.1, -0.3, Z + 0.6)], 0.05, "ink")


def nemes(col, stripe):
    """The striped headcloth of the pharaohs."""
    blob((0, 0.2, Z + 0.24), (2.44, 1.86, 1.78), col, p=3)
    for dz, r in ((0.52, 1.16), (0.72, 1.08), (0.9, 0.94)):
        ring((0, 0.16, Z + dz), r, 0.05, stripe, (6, 0, 0))
    for s in (-1, 1):
        blob((s * 1.16, -0.1, Z - 0.5), (0.46, 0.8, 1.7), col, p=3, rot=(0, s * -8, 0))
        for k in range(5):
            blob((s * (1.17 + 0.03 * k), -0.12, Z + 0.1 - 0.29 * k), (0.5, 0.86, 0.1), stripe, p=4)
    tube([(0, -0.9, Z + 0.5), (0, -1.08, Z + 0.7), (0, -1.0, Z + 0.96)], 0.07, brass(), taper=[1.2, 1, 1.5])


def bonnet(col, bow):
    blob((0, 0.24, Z + 0.16), (2.4, 1.66, 1.9), col, p=2.8)
    for k in range(15):
        a = math.radians(-38 + k * 18.3)
        blob((1.14 * math.cos(a), -0.4, Z + 0.06 + 0.98 * math.sin(a)), (0.36, 0.34, 0.36), "white", seg=32)
    for s in (-1, 1):
        blob((0.86 + s * 0.2, -0.66, Z + 0.78 - s * 0.1), (0.4, 0.2, 0.3), bow, rot=(0, 28 - s * 14, 0))
    blob((0.86, -0.76, Z + 0.78), (0.16, 0.14, 0.16), bow, seg=24)


def baby_curl(col):
    tube([(-0.06, -0.84, Z + 0.7), (0.14, -0.96, Z + 0.58), (0.06, -0.98, Z + 0.42), (-0.08, -0.96, Z + 0.5)], 0.07, col, taper=[1.4, 1.1, 0.9, 0.5])


def peaked(col, band):
    """An officer's cap."""
    blob((0, 0.04, Z + 0.94), (2.36, 2.1, 0.5), col, p=2.6, rot=(-5, 0, 0))
    ring((0, 0.03, Z + 0.68), 1.05, 0.13, band)
    blob((0, -1.0, Z + 0.58), (1.46, 0.66, 0.12), "brown", p=2.5, rot=(16, 0, 0))
    blob((0, -1.08, Z + 0.78), (0.24, 0.12, 0.24), brass(), seg=24)


def ringlets(col):
    parted(col)
    for s in (-1, 1):
        for x, y in ((1.08, -0.42), (1.14, -0.04)):
            for k in range(5):
                blob((s * (x + 0.04 * (k % 2)), y, Z + 0.06 - 0.24 * k), (0.4, 0.4, 0.3), col, lump=0.03, seg=40)


def headband(col):
    ring((0, 0.03, Z + 0.5), 1.14, 0.13, col, (6, 0, 0))


def cigar():
    tube([(0.12, -0.9, Z - 0.5), (0.36, -1.24, Z - 0.56)], 0.075, "brown")
    blob((0.38, -1.27, Z - 0.565), (0.15, 0.1, 0.15), clay("orange", "glow"), seg=24)


def sidara(col):
    """The folded cap that Faisal made the hat of Iraq."""
    blob((0, 0.04, Z + 0.72), (2.24, 1.96, 0.62), col, p=3.4)
    blob((0, 0.0, Z + 1.06), (1.5, 2.06, 0.76), col, p=2.2, rot=(-7, 0, 0), taper=0.45)
    tube([(0, -0.96, Z + 0.78), (0, -0.62, Z + 1.32), (0, 0.4, Z + 1.42)], 0.05, "ink")
    blob((0, -1.0, Z + 0.62), (0.22, 0.1, 0.22), brass(), seg=24)


def coffee():
    """A brass coffee pot."""
    lathe((0, 0, -0.05), [(0, 0), (0.3, 0), (0.34, 0.24), (0.15, 0.56), (0.2, 0.76), (0.16, 0.8), (0.04, 1.02), (0, 1.02)], brass())
    tube([(-0.14, 0, 0.6), (-0.4, 0, 0.72), (-0.56, 0, 0.6)], 0.06, brass(), taper=[1.4, 1, 0.6])
    tube([(0.2, 0, 0.7), (0.5, 0, 0.62), (0.32, 0, 0.16)], 0.05, brass())
    for dx, z in ((0.02, 1.18), (0.1, 1.38)):
        blob((dx, 0, z), (0.17, 0.12, 0.17), "white", lump=0.06, seg=28)


# ---- who: brow colour, and what goes on the head ----

LOOKS = {
    "golda": ("brown", lambda: bun(BROWN, top=False)),
    "yanait": ("ink", lambda: (bob(DARK, waves=True, top=False), cast.hat_grower())),
    "devorah": ("ink", lambda: bob(DARK)),
    "bengurion": ("ink", lambda: (bald("#6b625b", 0.62), brows("#4d4540"))),
    "benzvi": ("brown", lambda: (part(BROWN), specs("ink"), stache(BROWN, 0.42, 0.1), goatee(BROWN))),
    "hankin": ("brown", lambda: (swept("#6b5a4c", 1.1), beard("#6b5a4c", 0.75), stache("#6b5a4c", 0.45, 0.11),
                                 [blob((s * 1.12, 0.0, Z - 0.7 - 0.3 * k), (0.5, 0.6, 0.6), "#6b5a4c", lump=0.04) for s in (-1, 1) for k in (0, 1)])),
    "dizengoff": ("brown", lambda: (part(GREY), stache(GREY, 0.46, 0.12, 0.04), goatee(GREY, 0.12), cast.hat_architect())),
    "ford": ("brown", lambda: part(SILVER, -1, 0.9)),
    "mussolini": ("ink", lambda: (brows("ink", 0.085), blob((0, 0.5, Z - 0.1), (2.12, 1.2, 1.1), "charcoal", p=3), blob((0, -0.82, Z - 0.74), (0.86, 0.36, 0.34), "skin1"),
                                  blob((0, 0.05, Z + 0.86), (2.3, 1.94, 0.6), "ink", p=3), ring((0, 0.04, Z + 0.64), 1.07, 0.1, "ink"), gear((0, -1.03, Z + 0.86), 0.2, rot=(86, 0, 0)))),
    "stalin": ("ink", lambda: (swept(DARK, 1.15), brows("ink"), stache(DARK, 0.52, 0.13, -0.1))),
    "gandhi": ("brown", lambda: (specs("ink", 0.34), stache(SILVER, 0.36, 0.08), [blob((s * 1.12, 0.02, Z - 0.1), (0.2, 0.42, 0.5), "skin3") for s in (-1, 1)])),
    "houdini": ("ink", lambda: (cap(DARK), brows("ink"), [blob((s * 0.54, -0.5, Z + 0.78), (1.1, 0.86, 0.56), DARK, rot=(0, s * 16, 0), lump=0.04) for s in (-1, 1)],
                                [blob((s * 1.06, -0.2, Z + 0.26), (0.36, 0.5, 0.7), DARK, lump=0.04) for s in (-1, 1)])),
    "monet": ("brown", lambda: (bald(WHITE), beard(WHITE, 0.72, 1.06), stache(WHITE, 0.5, 0.12), cast.hat_brimmed("cream", "tan", 1.4))),
    "buber": ("ink", lambda: (part(DARK), beard("#3a2c25", 0.42), stache("#3a2c25", 0.44, 0.1))),
    "shochat": ("brown", lambda: (braids(BROWN), cast.hat_guard())),
    "szold": ("brown", lambda: bun(WHITE)),
    "ticho": ("brown", lambda: (bun(AUBURN, top=False), ring((0, 0.03, Z + 0.52), 1.13, 0.11, "teal", (6, 0, 0)))),
    "rovina": ("ink", lambda: (braids(DARK), blob((0, 0.24, Z + 0.4), (2.4, 1.76, 1.5), "white", p=2.8))),
    "jabotinsky": ("brown", lambda: (part(DARK, -1, 0.9), specs(r=0.32))),
    "plumer": ("brown", lambda: (part(WHITE, top=False), stache(WHITE, 0.56, 0.15, -0.12), plumes())),
    "abdullah": ("ink", lambda: (keffiyeh(), stache(DARK, 0.42, 0.09), goatee(DARK, 0.05), brows("ink", 0.06))),
    "rutenberg": ("brown", lambda: (part("#6b625b", 1, 0.9), specs("ink", 0.35), stache("#6b625b", 0.34, 0.09))),
    "bialik": ("brown", lambda: (bald("#7a5c48", 0.24), brows("brown", 0.06), stache("#7a5c48", 0.34, 0.08))),
    "freud": ("brown", lambda: (part(SILVER, 1, 0.85), specs("ink", 0.34), beard(WHITE, 0.16, 0.98), stache(WHITE, 0.42, 0.1))),
    "weizmann": ("brown", lambda: (bald("#3a2c25", 0.22), stache("#3a2c25", 0.4, 0.09, 0.03), goatee("#3a2c25", 0.18))),
    "trotsky": ("ink", lambda: (wild(DARK, 0.85), specs(steel(), 0.32), stache(DARK, 0.44, 0.09, 0.05), goatee(DARK, 0.2))),
    "ataturk": ("#c0935a", lambda: (part("#c0935a", top=False), brows("#a87c46", 0.07), kalpak("charcoal"))),
    "kook": ("brown", lambda: (beard(SILVER, 0.6, 1.02), stache(SILVER, 0.44, 0.1), fur_hat("#5a3a28"), [blob((s * 1.08, -0.3, Z - 0.05), (0.26, 0.4, 0.8), SILVER) for s in (-1, 1)])),
    "tchernichovsky": ("ink", lambda: (cast.hair("curls", "#33241d"), stache("#33241d", 0.54, 0.11, 0.05, -0.03))),
    "rachel": ("brown", lambda: (bob("#5b3b29", waves=True), ring((0, 0.03, Z + 0.5), 1.13, 0.09, "sky", (6, 0, 0)))),
    "christie": ("brown", lambda: (bob("#8a5a38", waves=True, top=False), cloche("wine", "mustard"))),
    "rothschild": ("brown", lambda: (bald(WHITE), beard(WHITE, 0.22), stache(WHITE, 0.46, 0.11, 0.04), topper("ink", "charcoal"))),
    "edison": ("brown", lambda: (part(WHITE, 1, 1.15), brows(SILVER, 0.085))),
    "churchill": ("brown", lambda: (bald("#b0785a", 0.24), brows("#b0785a", 0.05), bowler("ink", "charcoal"), cigar())),
    "einstein": ("brown", lambda: (wild(WHITE, 1.1), brows("#6b625b", 0.07), stache("#a39c93", 0.44, 0.12))),
    # ---- the second fifty ----
    "raab": ("ink", lambda: (swept(DARK, 0.9), [blob((s * 1.1, 0.0, Z - 0.3), (0.5, 0.8, 0.8), DARK, lump=0.05) for s in (-1, 1)])),
    "haskina": ("brown", lambda: (bun("#7a4b30"), blob((0.7, -0.62, Z + 0.78), (0.4, 0.24, 0.3), "red"), blob((0.98, -0.5, Z + 0.66), (0.4, 0.24, 0.3), "red"))),
    "kipnis": ("ink", lambda: (bob("#3a2620", waves=True), tube([(-1.0, -0.5, Z + 0.5), (0, -1.0, Z + 0.56), (1.0, -0.5, Z + 0.5)], 0.05, brass()))),
    "katznelson": ("ink", lambda: (wild(DARK, 0.75), stache(DARK, 0.46, 0.12, -0.08))),
    "gutman": ("brown", lambda: (part("#5b3b29", top=False), cast.hat_brimmed("yellow", "tan", 1.45))),
    "uzg": ("ink", lambda: (wild("#a8502a", 1.05), brows("#7c3a1e", 0.07))),
    "rosacohen": ("brown", lambda: (bun("#3f2b22", top=False), blob((0, 0.08, Z + 0.84), (2.3, 2.1, 0.5), "red", p=2.4, rot=(-6, 0, 0)))),
    "kagan": ("brown", lambda: (bun("#5b3b29"), specs(steel(), 0.32), blob((0, -0.06, Z + 0.86), (1.4, 1.1, 0.34), "white", p=3), blob((0, -0.66, Z + 0.86), (0.24, 0.08, 0.08), "red", p=4), blob((0, -0.66, Z + 0.86), (0.08, 0.08, 0.24), "red", p=4))),
    "allenby": ("brown", lambda: (part(SILVER, top=False), brows(SILVER, 0.075), stache(SILVER, 0.44, 0.11, -0.04), peaked(KHAKI, "wine"))),
    "balfour": ("brown", lambda: (bald(WHITE, 0.36), stache(WHITE, 0.52, 0.13, -0.12), specs(r=0.31))),
    "aaronsohn": ("brown", lambda: updo("#a8683a", 0.98)),
    "herzl": ("ink", lambda: (part(DARK, 1, 1.05), brows("ink", 0.07), beard(DARK, 0.8, 0.98), stache(DARK, 0.42, 0.1))),
    "benavi": ("ink", lambda: (part(DARK, 1, 1.1), brows("ink", 0.06), stache(DARK, 0.4, 0.08, 0.05), specs(r=0.31))),
    "scholem": ("ink", lambda: (part(DARK, -1, 0.8), brows("ink", 0.065), [blob((s * 1.17, -0.08, Z - 0.06), (0.26, 0.46, 0.6), "skin1") for s in (-1, 1)])),
    "tutankhamun": ("ink", lambda: (nemes(brass(), "navy"), brows("ink", 0.05), goatee(clay("navy", "shiny"), 0.4),
                                    [tube([(s * 0.7, -0.86, Z - 0.1), (s * 0.98, -0.72, Z - 0.06)], 0.035, "ink") for s in (-1, 1)])),
    "kafka": ("ink", lambda: (parted(DARK), brows("ink", 0.075), [blob((s * 1.16, -0.1, Z - 0.1), (0.24, 0.44, 0.56), "skin1") for s in (-1, 1)])),
    # ---- the people of the yishuv ----
    "goldberg": ("ink", lambda: (bob("#33241d", waves=True), beret("teal"))),
    "zelda": ("brown", lambda: (braids("#5b3b29"), [bow(s * 1.0, Z - 1.5, "sky") for s in (-1, 1)])),
    "senesh": ("brown", lambda: (bob("#6b4630"), bow(0.62, Z + 0.86, "red", 1.5))),
    "damari": ("ink", lambda: (ringlets(DARK), ring((0, 0.03, Z + 0.5), 1.14, 0.1, "wine", (6, 0, 0)), [blob((0.24 * k, -1.08 + 0.05 * abs(k), Z + 0.46), (0.14, 0.08, 0.18), brass(), seg=20) for k in range(-3, 4)])),
    "alterman": ("ink", lambda: (part(DARK, 1, 0.75), brows("ink", 0.06), [blob((s * 1.15, -0.06, Z - 0.08), (0.24, 0.42, 0.54), "skin1") for s in (-1, 1)])),
    "shlonsky": ("ink", lambda: (swept("#3a2c25", 1.35), [blob((s * 1.1, -0.1, Z + 0.5), (0.5, 0.7, 0.7), "#3a2c25", lump=0.05) for s in (-1, 1)], brows("ink", 0.08))),
    "agnon": ("brown", lambda: (bald("#6b5a4c", 0.28), blob((0, 0.1, Z + 0.8), (2.0, 1.8, 0.66), "ink", p=2.8), brows("#6b5a4c", 0.06))),
    "rubin": ("ink", lambda: (cast.hair("curls", "#2a201b"), brows("ink", 0.085))),
    "agadati": ("ink", lambda: (part(clay("ink", "shiny"), -1, 0.8), brows("ink", 0.07), ring((-1.08, -0.2, Z - 0.42), 0.12, 0.035, brass(), (0, 90, 0)))),
    "dayan": ("brown", lambda: (part("#7a4b30", 1, 0.9, top=False), cast.hat_pioneer(), blob((0.3, -0.92, Z + 0.4), (0.5, 0.24, 0.24), "#7a4b30", rot=(0, 14, 0)))),
    "rabin": ("brown", lambda: cast.hair("wave", "#c8854a")),
    "eshkol": ("ink", lambda: (part("#2f2622", 1, 0.8), brows("ink", 0.08), specs("ink", 0.36))),
    "zaid": ("ink", lambda: (keffiyeh(), stache("#4a3326", 0.56, 0.13, -0.12), brows("#4a3326", 0.075))),
    "sadeh": ("brown", lambda: (bald("#4a3a30", 0.36), beard("#4a3a30", 0.02), stache("#4a3a30", 0.42, 0.1), specs(steel(), 0.33))),
    "ussishkin": ("brown", lambda: (bald(SILVER, 0.36), beard(SILVER, 0.16, 1.04), stache(SILVER, 0.5, 0.13), brows(GREY, 0.095))),
    "ahadhaam": ("brown", lambda: (bald(GREY, 0.3), stache(GREY, 0.44, 0.11), goatee(GREY, 0.3), specs(r=0.31))),
    "klausner": ("brown", lambda: (swept(GREY, 0.85), stache(GREY, 0.5, 0.12, 0.05), goatee(GREY, 0.08), specs("ink", 0.33))),
    "uziel": ("ink", lambda: (beard("#3a2c25", 0.36), stache("#3a2c25", 0.44, 0.1), turban("ink", "navy"))),
    "chofetzchaim": ("brown", lambda: (beard(WHITE, 0.72, 1.0), stache(WHITE, 0.44, 0.11), [blob((s * 1.08, -0.3, Z - 0.05), (0.26, 0.4, 0.8), WHITE) for s in (-1, 1)],
                                       blob((0, 0.08, Z + 0.86), (2.36, 2.1, 0.56), "ink", p=2.5), blob((0, -1.0, Z + 0.66), (1.5, 0.6, 0.13), clay("ink", "shiny"), p=2.5, rot=(14, 0, 0)))),
    "barilan": ("ink", lambda: (part("#3a2c25", 1, 0.7), skullcap("navy"), specs(r=0.32), stache("#3a2c25", 0.38, 0.09), goatee("#3a2c25", 0.2))),
    "samuel": ("ink", lambda: (part("#3a2c25", -1, 0.85), brows("ink", 0.08), stache("#3a2c25", 0.48, 0.13, -0.06), [blob((s * 1.07, -0.3, Z + 0.2), (0.2, 0.36, 0.4), GREY) for s in (-1, 1)])),
    "storrs": ("brown", lambda: (part("#8a6a4c", 1, 0.7), stache("#8a6a4c", 0.4, 0.08, 0.06), peaked("#b7a37a", "red"))),
    "sokolow": ("brown", lambda: (stache(SILVER, 0.5, 0.11, 0.08), goatee(SILVER, 0.22), bald(SILVER, 0.3), topper("ink", "navy"))),
    "lamdan": ("ink", lambda: (part("#2f2622", -1, 1.05), specs("ink", 0.32), brows("ink", 0.06))),
    "melnikov": ("ink", lambda: (part("#4a3226", top=False), [blob((s * 1.1, -0.1 + 0.2 * k, Z + 0.22 - 0.2 * k), (0.44, 0.5, 0.5), "#4a3226", lump=0.05) for s in (-1, 1) for k in (0, 1)], stache("#4a3226", 0.46, 0.11), beret("wine"))),
    "schatz": ("brown", lambda: (swept(GREY, 1.1), [blob((s * 1.1, 0.0, Z - 0.3), (0.46, 0.8, 0.8), GREY, lump=0.05) for s in (-1, 1)], beard(GREY, 0.5, 1.02), stache(GREY, 0.46, 0.12))),
    "arlosoroff": ("ink", lambda: (part("#2a201b", 1, 0.85), specs("ink", 0.37))),
    "vilnai": ("brown", lambda: (part("#7a4b30", top=False), cast.hat_brimmed("tan", "brown", 1.44), specs(steel(), 0.31))),
    "yellin": ("brown", lambda: (bald(SILVER, 0.34), beard(SILVER, 0.04), stache(SILVER, 0.46, 0.12), specs(r=0.32), cast.hat_brimmed("cream", "ink", 1.34))),
    "levinkipnis": ("brown", lambda: (cast.hair("wave", "#4a2f22"), specs(brass(), 0.36))),
    "benyehuda": ("brown", lambda: (part("#6b4a38", 1, 0.8), specs(), stache("#6b4a38", 0.42, 0.1), goatee("#6b4a38", 0.42))),
    # ---- added at the end of the year ----
    "curie": ("brown", lambda: (updo("#a49a90", 0.95), blob((0.1, 0.0, Z + 1.24), (0.8, 0.7, 0.5), "#a49a90", lump=0.05))),
    "baker": ("ink", lambda: (blob((0, 0.12, Z + 0.24), (2.14, 1.8, 1.5), clay("ink", "shiny"), p=3), fringe_curl(clay("ink", "shiny")),
                              [blob((s * 1.06, -0.42, Z - 0.46), (0.2, 0.2, 0.3), brass()) for s in (-1, 1)])),
    "chaplin": ("ink", lambda: (cast.hair("curls", DARK), toothbrush("ink"), brows("ink", 0.06), bowler("ink", "charcoal"))),
    "ederle": ("brown", swim_cap),
    "hirohito": ("ink", lambda: (part(DARK, -1, 0.7), specs(r=0.32), stache(DARK, 0.28, 0.06))),
    "faisal": ("ink", lambda: (part(DARK, top=False), brows("ink", 0.07), stache(DARK, 0.4, 0.08), goatee(DARK, 0.08), [blob((s * 1.0, -0.42, Z - 0.3), (0.16, 0.44, 0.5), DARK) for s in (-1, 1)], sidara("#8d7a52"))),
    "persitz": ("brown", lambda: (bob("#4a2f22", waves=True), [blob((s * 1.12, -0.36, Z - 0.5), (0.16, 0.16, 0.16), clay("white", "shiny"), seg=24) for s in (-1, 1)])),
    "maisel": ("brown", lambda: (bun("#6b4a38", top=False), blob((0, 0.2, Z + 0.44), (2.36, 1.8, 1.4), "orange", p=2.8), blob((0.5, -0.86, Z + 0.7), (0.3, 0.16, 0.3), "yellow", seg=30))),
    "maimon": ("ink", lambda: (bun("#3a2c25"), specs("ink", 0.33))),
    "trumpeldor": ("brown", lambda: (part("#5b3b29", -1, top=False), brows("#5b3b29", 0.07), peaked("#5b5f4d", "brown"))),
    # ---- added for the launch: more of the yishuv, and of the women in the stories ----
    "paula": ("brown", lambda: (bob("#4a2f22", top=False), specs("ink", 0.34), blob((0, 0.05, Z + 0.72), (2.16, 1.9, 0.8), "#4a2f22", p=2.6), blob((0.5, -0.8, Z + 0.74), (0.7, 0.3, 0.3), "#4a2f22", rot=(0, 20, 0)))),
    "zeidzweig": ("brown", lambda: (braids("#8a5a38"), peaked(DRAB, "red"))),
    "zefira": ("ink", lambda: (ringlets(DARK), blob((0, 0.2, Z + 0.5), (2.34, 1.8, 1.24), "mustard", p=2.8), [blob((0.26 * k, -0.94 + 0.05 * abs(k), Z + 0.56), (0.13, 0.09, 0.13), "red", seg=20) for k in range(-3, 4)],
                               [ring((s * 1.1, -0.3, Z - 0.44), 0.15, 0.035, brass(), (0, 90, 0)) for s in (-1, 1)])),
    "hemda": ("brown", lambda: (updo(GREY, 0.94), blob((0.1, 0.0, Z + 1.2), (0.84, 0.74, 0.46), GREY, lump=0.04), specs(r=0.3))),
    "elsa": ("brown", lambda: (swept(SILVER, 1.1), [blob((s * 1.12, -0.1, Z - 0.22), (0.5, 0.8, 0.8), SILVER, lump=0.05) for s in (-1, 1)])),
    "montagu": ("brown", lambda: (bun("#6b5a4c", top=False), skullcap("ink"), specs(steel(), 0.32))),
    "esther": ("ink", lambda: (ringlets("#33241d"), tiara("red", 7, 0.8))),
    "nordau": ("brown", lambda: (bald(WHITE, 0.3), beard(WHITE, 0.36, 1.04), stache(WHITE, 0.48, 0.13), brows(SILVER, 0.095))),
    "kisch": ("brown", lambda: (part("#5b3b29", top=False), stache("#5b3b29", 0.3, 0.08), brows("#5b3b29", 0.06), peaked(KHAKI, "brown"))),
    "sonnenfeld": ("brown", lambda: (beard(WHITE, 0.95, 1.0), stache(WHITE, 0.42, 0.11), fur_hat("#8a5a38"), [blob((s * 1.08, -0.34, Z - 0.1), (0.26, 0.4, 1.0), WHITE) for s in (-1, 1)])),
    "sharett": ("ink", lambda: (part("#2a201b", -1, 0.95), stache("#2a201b", 0.3, 0.075), brows("ink", 0.065))),
    "smilansky": ("brown", lambda: (stache(GREY, 0.5, 0.12, -0.06), goatee(GREY, 0.1), cast.hat_brimmed("yellow", "green", 1.5))),
}


def head(who):
    me = next(c for c in CAST if c["id"] == who)
    brow, dress = LOOKS[who]
    cast.face(cast.BASES[me["face"]]["skin"], brow, me["g"] == "f")
    dress()


# ---- clothes ----

def sash(col, side=1):
    tube([(side * 0.44, -0.36, 1.92), (0, -0.56, 1.5), (side * -0.5, -0.42, 1.02)], 0.09, col)


def ribbons():
    for k, c in enumerate(("red", "sky", "mustard")):
        blob((0.2 + 0.13 * k, -0.52, 1.62), (0.12, 0.07, 0.14), c, p=5, seg=24)
    for s in (-1, 1):
        blob((s * 0.55, -0.02, 1.96), (0.4, 0.46, 0.12), brass(), p=3)


def long_coat(col, hem=0.42):
    lathe((0, 0.02, hem), [(0, 0), (0.72, 0), (0.74, 0.05), (0.6, 0.6), (0.52, 0.95), (0, 1.0)], col)


def banana_skirt():
    for k in range(13):
        a = 2 * math.pi * k / 13
        c, s = math.cos(a), math.sin(a)
        tube([(0.56 * c, 0.52 * s, 1.1), (1.0 * c, 0.96 * s, 0.94), (1.0 * c, 0.96 * s, 0.5)], 0.12, "yellow", taper=[0.6, 1.2, 0.5])


# as in cast.OUTFITS: coat colour, torso() options, trousers for everyone?, extra details
OUTFITS = {
    "couture": ("ink", dict(lapels=False, buttons=False, legs="ink"), False, lambda f: (cast.pearls(), ring((0, -0.02, 1.96), 0.5, 0.1, "white", (6, 0, 0)))),
    "gown": ("#e4dcec", dict(lapels=False, buttons=False, legs="lilac"), False, lambda f: (sash("navy"), cast.pearls())),
    "bananas": ("teal", dict(lapels=False, buttons=False, legs="teal"), False, lambda f: (cast.pearls(), banana_skirt())),
    "tehuana": ("wine", dict(lapels=False, buttons=False, legs="green"), False,
                lambda f: (ring((0, -0.02, 1.9), 0.6, 0.17, "mustard", (8, 0, 0)), [blob((0.4 * x, -0.58, 1.62 - 0.12 * (1 - abs(x))), (0.17, 0.12, 0.17), clay("teal", "shiny"), seg=24) for x in (-1, -0.5, 0, 0.5, 1)])),
    "swim": ("navy", dict(lapels=False, buttons=False, legs="navy", shoes="skin1"), True,
             lambda f: ([blob((0, -0.03, z), (1.27, 0.93, 0.12), "white", p=3.2) for z in (1.28, 1.52)], cast.neckcloth("white"))),
    "leah": ("white", dict(lapels=False, buttons=False, legs="white"), False, lambda f: (tube([(-0.5, -0.42, 1.16), (0, -0.58, 1.12), (0.5, -0.42, 1.16)], 0.06, "cream"), ring((0, -0.02, 1.95), 0.5, 0.09, "cream", (6, 0, 0)))),
    "cardigan": ("lilac", dict(shirt="white", buttons=False, legs="#6f5a7c"), False, lambda f: tube([(-0.3, -0.48, 1.9), (-0.17, -0.62, 1.4), (0, -0.62, 1.24), (0.17, -0.62, 1.4), (0.3, -0.48, 1.9)], 0.04, clay("green", "shiny"))),
    "blouse": ("#cfe0e6", dict(lapels=False, buttons=False, legs="navy"), False, lambda f: (ring((0, -0.02, 1.95), 0.5, 0.11, "white", (6, 0, 0)), cast.bowtie("navy"))),
    "tweed": ("#7d6a55", dict(shirt="white", legs="#5e5043"), False, lambda f: blob((0, -0.58, 1.84), (0.2, 0.14, 0.24), clay("teal", "shiny")) if f else cast.tie("ink")),
    "rabbi": ("ink", dict(shirt="white", legs="ink", buttons=False), False, lambda f: None if f else long_coat("ink")),
    "duce": (DRAB, dict(shirt="ink", legs=DRAB), True, lambda f: (cast.tie("ink"), strap(), belt(), ribbons())),
    "tunic": ("#8b8a68", dict(lapels=False, legs="#4d5540"), True, lambda f: (ring((0, -0.02, 1.95), 0.48, 0.12, "#8b8a68", (6, 0, 0)), [blob((s * 0.27, -0.48, 1.6), (0.3, 0.12, 0.26), "#7c7b5b", p=4) for s in (-1, 1)])),
    "marshal": ("white", dict(lapels=False, legs="white"), True, lambda f: (sash("wine", -1), ribbons(), ring((0, -0.02, 1.95), 0.48, 0.1, brass(), (6, 0, 0)))),
    "tennis": ("white", dict(lapels=False, buttons=False, legs="white", shoes="cream"), False, lambda f: (cast.neckcloth("orange"), [ring((0, 0, 0.62 + 0.14 * k), 0.8 - 0.07 * k, 0.02, "sky") for k in (0, 1)])),
    "greek": ("cream", dict(lapels=False, buttons=False, legs="cream", shoes="skin1"), False, lambda f: (cast.neckcloth("red"), tube([(0.4, -0.45, 1.95), (0.62, -0.6, 1.4), (0.74, -0.62, 0.7), (0.92, -0.6, 0.3)], 0.13, "red"), ring((0, -0.01, 1.14), 0.56, 0.05, brass()))),
    "tutu": ("white", dict(lapels=False, buttons=False, legs="pink", shoes="pink"), True, lambda f: [lathe((0, 0, 0.86 + 0.09 * k), [(0.4, 0.05), (1.05 - 0.14 * k, -0.05), (1.07 - 0.14 * k, 0), (0.4, 0.13)], ("white", "cream")[k % 2]) for k in range(3)]),
    "lab": ("white", dict(shirt="sky", legs="navy"), False, lambda f: (cast.tie("wine"), blob((0.34, -0.46, 1.36), (0.28, 0.1, 0.26), "#e6e0d2", p=5), tube([(0.36, -0.54, 1.44), (0.36, -0.54, 1.66)], 0.03, "red"))),
    "pinstripe": ("charcoal", dict(shirt="#33406b", legs="charcoal"), True, lambda f: (cast.tie("white"), [tube([(x, -0.44 + abs(x) * 0.18, 1.0), (x * 0.9, -0.44 + abs(x) * 0.22, 1.44)], 0.012, "cream") for x in (-0.44, -0.3, 0.3, 0.44)], blob((0.42, -0.42, 1.68), (0.2, 0.14, 0.2), "red", lump=0.06))),
    "lounge": (CREAM, dict(shirt="white", legs=CREAM), True, lambda f: cast.bowtie("ink")),
    "striped": ("white", dict(lapels=False, buttons=False, legs="tan", shoes="brown"), True, lambda f: [blob((0, 0, z), (1.27 - 0.1 * (z - 1), 0.95 - 0.06 * (z - 1), 0.09), "navy", p=3.2) for z in (1.06, 1.26, 1.46, 1.66)]),
    "uniform": (KHAKI, dict(shirt="cream", legs=KHAKI, shoes="brown"), True, lambda f: (cast.tie("#8d7a52"), strap(), belt(), ribbons())),
    "baby": ("white", dict(lapels=False, buttons=False, legs="white", shoes="sky"), False, lambda f: (ring((0, -0.02, 1.95), 0.5, 0.12, "sky", (6, 0, 0)), [blob((0, -0.5, z), (0.12, 0.08, 0.12), "sky", seg=24) for z in (1.6, 1.4)], ring((0, 0, 0.52), 0.86, 0.05, "sky"))),
    "pharaoh": ("cream", dict(lapels=False, buttons=False, legs="white", shoes="tan"), False,
                lambda f: ([ring((0, -0.02, 1.96 - 0.12 * k), 0.52 + 0.07 * k, 0.085, m, (10, 0, 0)) for k, m in enumerate((brass(), "navy", brass(), "teal"))], ring((0, 0, 1.06), 0.6, 0.08, brass()), blob((0, -0.62, 0.8), (0.3, 0.1, 0.56), "navy", p=4))),
    "robe": ("white", dict(lapels=False, buttons=False, legs=None), True,
             lambda f: ([blob((s * 0.31, -0.02, 0.34), (0.36, 0.38, 0.7), "skin3", p=3) for s in (-1, 1)], [blob((s * 0.33, -0.14, 0.1), (0.46, 0.74, 0.22), "tan", p=3) for s in (-1, 1)],
                        lathe((0, 0.02, 0.56), [(0, 0), (0.7, 0), (0.68, 0.3), (0.5, 0.8), (0, 0.85)], "white"), tube([(0.5, -0.3, 1.94), (0.1, -0.56, 1.6), (-0.5, -0.42, 1.2)], 0.15, "cream"))),
    "emir": ("cream", dict(lapels=False, buttons=False, legs=None), True,
             lambda f: ([blob((s * 0.3, -0.16, 0.1), (0.46, 0.74, 0.24), "brown", p=3) for s in (-1, 1)], long_coat("cream", 0.16), long_coat("cream", 0.5), belt(1.04),
                        [tube([(s * 0.42, -0.3, 1.94), (s * 0.5, -0.48, 1.4), (s * 0.62, -0.46, 0.7), (s * 0.66, -0.4, 0.2)], 0.15, "#4a3326") for s in (-1, 1)])),
}


# ---- in the raised hand ----

def scissors():
    for s in (-1, 1):
        ring((s * 0.17, 0, 0.1), 0.15, 0.045, brass(), (90, 0, 0))
        tube([(s * 0.1, 0, 0.24), (0, 0, 0.52), (s * -0.17, 0, 1.12)], 0.06, steel(), taper=[0.9, 1.2, 0.4])
    blob((0, -0.07, 0.52), (0.12, 0.08, 0.12), brass(), seg=24)


def blocks():
    for x, z, c, r in ((-0.2, 0.32, "red", 4), (0.24, 0.32, "sky", -5), (0.02, 0.76, "yellow", 9)):
        blob((x, 0, z), (0.44, 0.44, 0.42), c, p=8, rot=(0, r, 12))


def flower():
    tube([(0, 0, -0.45), (0.03, 0, 0.2), (0, 0, 0.7)], 0.045, "green")
    blob((0.17, 0, 0.2), (0.36, 0.09, 0.17), "green", rot=(0, -30, 0))
    for k in range(6):
        a = math.pi * k / 3
        blob((0.2 * math.cos(a), 0, 0.84 + 0.2 * math.sin(a)), (0.3, 0.2, 0.3), "red", seg=36)
    blob((0, -0.1, 0.84), (0.24, 0.16, 0.24), "yellow", seg=30)


def car():
    """A Model T."""
    blob((0, 0, 0.42), (1.2, 0.5, 0.26), "ink", p=5)
    blob((0.16, 0, 0.68), (0.66, 0.48, 0.36), "ink", p=6)
    blob((0.16, -0.23, 0.7), (0.46, 0.06, 0.2), clay("glass", "shiny"), p=5)
    blob((0.14, 0, 0.89), (0.8, 0.54, 0.08), "charcoal", p=5)
    blob((-0.6, 0, 0.47), (0.07, 0.4, 0.28), brass(), p=5)
    for x in (-0.38, 0.4):
        for y in (-0.27, 0.27):
            ring((x, y, 0.26), 0.17, 0.045, "ink", (90, 0, 0))
            cyl((x, y, 0.26), 0.13, 0.05, "tan", rot=(90, 0, 0), bevel=0.01)
    tube([(0, 0, -0.05), (0, 0, 0.32)], 0.04, brass())


def megaphone():
    lathe((-0.2, 0, 0.1), [(0.08, 0), (0.12, 0.1), (0.2, 0.55), (0.42, 0.98), (0.45, 1.0), (0.38, 0.96), (0.14, 0.5), (0.04, 0.1)], copper(), rot=(0, 52, -14))


def pipe():
    tube([(-0.5, 0, 0.62), (-0.18, 0, 0.42), (0.14, 0, 0.24)], 0.055, "ink")
    lathe((0.24, 0, 0.12), [(0, 0), (0.17, 0.03), (0.22, 0.2), (0.2, 0.44), (0.13, 0.44), (0, 0.36)], "brown")
    blob((0.26, 0, 0.86), (0.26, 0.2, 0.22), "white", lump=0.06)
    blob((0.38, 0, 1.12), (0.18, 0.14, 0.16), "white", lump=0.06)


def staff():
    tube([(0, 0, -1.55), (0.02, 0, 0), (-0.03, 0, 1.2)], 0.07, "brown")


def cuffs():
    for x, z, r in ((-0.05, 0.36, 0), (0.42, 0.86, 30)):
        ring((x, 0, z), 0.25, 0.065, steel(), (90, 0, 0))
        blob((x + 0.2, 0, z - 0.18), (0.2, 0.14, 0.2), steel(), p=5, rot=(0, r, 0))
    for k in range(3):
        ring((0.12 + 0.07 * k, 0, 0.55 + 0.05 * k), 0.07, 0.025, steel(), (90, 40 * (k % 2), 0))


def banner():
    """The blue and white flag."""
    tube([(0, 0, -0.5), (0, 0, 1.5)], 0.05, "tan")
    blob((0.5, 0, 1.12), (0.98, 0.07, 0.7), "white", p=7)
    for dz in (-0.23, 0.23):
        blob((0.5, -0.01, 1.12 + dz), (0.97, 0.08, 0.1), "#2f62a8", p=7)
    for turn in (90, -90):
        p = [(0.5 + 0.15 * math.cos(math.radians(turn + 120 * k)), -0.05, 1.12 + 0.15 * math.sin(math.radians(turn + 120 * k))) for k in range(3)]
        for k in range(3):
            tube([p[k], p[(k + 1) % 3]], 0.017, "#2f62a8")


def ball():
    blob((0, 0, 0.48), (0.88, 0.88, 0.88), "#9a5f35", lump=0.004)
    for r in ((90, 0, 0), (0, 0, 0), (0, 90, 0)):
        ring((0, 0, 0.48), 0.435, 0.018, "ink", r)
    for k in range(3):
        tube([(-0.08, -0.45, 0.4 + 0.08 * k), (0.08, -0.45, 0.4 + 0.08 * k)], 0.02, "cream")


def pawn():
    lathe((0, 0, 0.05), [(0, 0), (0.33, 0), (0.33, 0.1), (0.24, 0.17), (0.12, 0.34), (0.11, 0.6), (0.22, 0.66), (0.22, 0.72), (0, 0.74)], clay("ink", "shiny"))
    blob((0, 0, 0.94), (0.42, 0.42, 0.42), clay("ink", "shiny"))


def cigar_up():
    tube([(-0.32, 0, 0.12), (0.34, 0, 0.44)], 0.1, "brown")
    ring((-0.1, 0, 0.23), 0.1, 0.03, brass(), (0, 64, 0))
    blob((0.38, 0, 0.46), (0.2, 0.18, 0.2), clay("orange", "glow"), seg=24)
    for x, z, s in ((0.42, 0.74, 0.2), (0.34, 0.98, 0.26), (0.46, 1.26, 0.2)):
        blob((x, 0, z), (s, 0.16, s), "white", lump=0.06)


def mast():
    for s in (-1, 1):
        tube([(s * 0.24, 0, -0.05), (0, 0, 1.0)], 0.04, steel())
    for z in (0.18, 0.45, 0.7):
        w = 0.24 * (1 - z / 1.05)
        tube([(-w, 0, z), (w, 0, z)], 0.03, steel())
    blob((0, 0, 1.06), (0.2, 0.2, 0.2), clay("red", "glow"), seg=24)
    for r in (0.26, 0.42):
        for s in (-1, 1):
            tube([(s * r * math.cos(math.radians(a)), 0, 1.06 + r * math.sin(math.radians(a))) for a in (-32, 0, 32)], 0.032, clay("yellow", "glow"))


def cup():
    lathe((0, 0, -0.02), [(0, 0), (0.27, 0), (0.27, 0.14), (0.08, 0.2), (0.07, 0.38), (0.3, 0.56), (0.37, 1.0), (0.3, 1.0), (0, 0.6)], brass())
    for s in (-1, 1):
        tube([(s * 0.33, 0, 0.9), (s * 0.54, 0, 0.84), (s * 0.48, 0, 0.6), (s * 0.27, 0, 0.55)], 0.04, brass())


def milk():
    lathe((0, 0, -0.02), [(0, 0), (0.25, 0), (0.27, 0.06), (0.27, 0.56), (0.13, 0.8), (0.13, 0.98), (0, 0.98)], clay("white", "shiny"))
    cyl((0, 0, 1.0), 0.15, 0.09, "red")
    blob((0, -0.26, 0.32), (0.3, 0.06, 0.24), "sky", p=5)


def lighthouse():
    for k in range(4):
        r = 0.28 - 0.035 * k
        cyl((0, 0, 0.1 + 0.22 * k), r, 0.22, ("red", "white")[k % 2], r2=r - 0.035, bevel=0.01)
    cyl((0, 0, 0.9), 0.2, 0.06, "ink")
    cyl((0, 0, 1.03), 0.12, 0.2, clay("yellow", "glow"))
    cyl((0, 0, 1.2), 0.18, 0.16, "red", r2=0.02)
    for s in (-1, 1):
        tube([(s * 0.2, 0, 1.03), (s * 0.5, 0, 1.03 + 0.08)], 0.035, clay("mustard", "glow"), taper=[0.6, 1.4])


def flask():
    lathe((0, 0, 0), [(0, 0), (0.36, 0), (0.38, 0.08), (0.12, 0.6), (0.12, 0.86), (0.17, 0.9), (0.1, 0.9), (0, 0.86)], clay("glass", "glass"))
    lathe((0, 0, 0.03), [(0, 0), (0.33, 0), (0.33, 0.07), (0.21, 0.32), (0, 0.33)], clay("#8be36b", "glow"))
    for x, z, s in ((0.05, 0.5, 0.09), (-0.04, 0.68, 0.07), (0.08, 1.06, 0.12), (-0.08, 1.26, 0.09)):
        blob((x, 0, z), (s, s, s), clay("#8be36b", "glow"), seg=24)


def bloom(petals, heart, n=6, size=0.3):
    tube([(0, 0, -0.45), (0.03, 0, 0.2), (0, 0, 0.7)], 0.045, "green")
    blob((0.17, 0, 0.2), (0.36, 0.09, 0.17), "green", rot=(0, -30, 0))
    for k in range(n):
        a = 2 * math.pi * k / n
        blob((0.24 * math.cos(a), 0, 0.86 + 0.24 * math.sin(a)), (size + 0.08, 0.14, size * 0.7), petals, rot=(0, -math.degrees(a), 0), seg=32)
    blob((0, -0.1, 0.86), (0.22, 0.14, 0.22), heart, seg=30)


def drum():
    cyl((0, 0, 0.36), 0.42, 0.5, "red")
    for z in (0.12, 0.6):
        ring((0, 0, z), 0.42, 0.045, brass())
    cyl((0, 0, 0.63), 0.39, 0.04, "cream", bevel=0.01)
    for k in range(5):
        a = math.radians(200 + 35 * k)
        tube([(0.43 * math.cos(a), 0.43 * math.sin(a), 0.14), (0.43 * math.cos(a + 0.3), 0.43 * math.sin(a + 0.3), 0.58)], 0.02, "cream")
    for s in (-1, 1):
        tube([(s * 0.1, -0.1, 0.7), (s * 0.42, -0.1, 1.08)], 0.035, "tan")


def notes():
    for x, z in ((-0.2, 0.3), (0.3, 0.42)):
        blob((x, 0, z), (0.32, 0.2, 0.24), clay("ink", "shiny"), rot=(0, -20, 0))
        tube([(x + 0.13, 0, z), (x + 0.13, 0, z + 0.68)], 0.035, "ink")
    tube([(-0.07, 0, 0.98), (0.43, 0, 1.1)], 0.075, "ink")


def racket():
    tube([(0, 0, -0.3), (0, 0, 0.42)], 0.06, "tan")
    pts = [(0.32 * math.cos(math.radians(a)), 0, 0.84 + 0.42 * math.sin(math.radians(a))) for a in range(0, 360, 30)]
    tube(pts, 0.05, "brown", closed=True)
    for k in (-0.18, -0.06, 0.06, 0.18):
        tube([(k, 0, 0.84 - 0.36), (k, 0, 0.84 + 0.36)], 0.01, "cream")
        tube([(-0.27, 0, 0.84 + k * 1.3), (0.27, 0, 0.84 + k * 1.3)], 0.01, "cream")


def clapper():
    blob((0.04, 0, 0.4), (0.96, 0.1, 0.62), "ink", p=8)
    for rot, z in ((0, 0.76), (-16, 0.98)):
        blob((0.04, 0, z), (0.98, 0.11, 0.15), "white", p=8, rot=(0, rot, 0))
        for k in range(3):
            blob((-0.26 + 0.3 * k, -0.03, z - math.tan(math.radians(rot)) * (-0.3 + 0.3 * k)), (0.13, 0.1, 0.15), "ink", p=6, rot=(0, rot + 24, 0))
    text((0.04, -0.07, 0.38), "1926", 0.26, "white")


def swan():
    blob((0.06, 0, 0.3), (0.86, 0.5, 0.46), "white", lump=0.03)
    blob((0.3, 0, 0.5), (0.56, 0.4, 0.3), "white", rot=(0, -28, 0), lump=0.05)
    tube([(-0.28, 0, 0.36), (-0.48, 0, 0.66), (-0.26, 0, 0.94), (-0.4, 0, 1.06)], 0.09, "white", taper=[1.4, 1, 0.9, 1.2])
    blob((-0.56, 0, 1.03), (0.24, 0.1, 0.1), "orange")
    blob((-0.42, -0.1, 1.1), (0.05, 0.04, 0.05), "ink", seg=20)


def lipstick():
    cyl((0, 0, 0.2), 0.18, 0.5, clay("ink", "shiny"))
    cyl((0, 0, 0.55), 0.15, 0.26, brass())
    cyl((0, 0, 0.82), 0.12, 0.34, clay("red", "shiny"), r2=0.07)


def atom():
    blob((0, 0, 0.6), (0.26, 0.26, 0.26), clay("red", "shiny"))
    for turn in (0, 60, 120):
        c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        pts = [(0.5 * math.cos(math.radians(a)) * c - 0.17 * math.sin(math.radians(a)) * s, 0, 0.6 + 0.5 * math.cos(math.radians(a)) * s + 0.17 * math.sin(math.radians(a)) * c) for a in range(0, 360, 30)]
        tube(pts, 0.025, brass(), closed=True)
        blob(pts[1], (0.13, 0.13, 0.13), clay("teal", "shiny"), seg=24)


def trumpet():
    tube([(-0.5, 0, 0.3), (0.3, 0, 0.62)], 0.05, brass())
    tube([(-0.3, 0, 0.36), (-0.24, 0, 0.16), (0.12, 0, 0.3), (0.1, 0, 0.54)], 0.045, brass())
    lathe((0.2, 0, 0.58), [(0.05, 0), (0.08, 0.2), (0.16, 0.36), (0.32, 0.46), (0.32, 0.48), (0.1, 0.38), (0.02, 0.2)], brass(), rot=(0, 68, 0))
    for k in range(3):
        cyl((-0.16 + 0.12 * k, 0, 0.56 + 0.05 * k), 0.04, 0.2, "cream", bevel=0.01)


def flag_red():
    tube([(0, 0, -0.5), (0, 0, 1.5)], 0.05, "tan")
    blob((0.48, 0, 1.14), (0.94, 0.07, 0.62), "red", p=6)


def placard():
    tube([(0, 0, -0.7), (0, 0, 0.6)], 0.05, "tan")
    blob((0, 0, 0.92), (1.24, 0.09, 0.66), "white", p=9)
    blob((0, 0.01, 0.92), (1.34, 0.07, 0.76), "#5a3f78", p=9)
    text((0, -0.07, 1.02), "VOTES", 0.27, "#5a3f78")
    text((0, -0.07, 0.78), "FOR WOMEN", 0.15, "green")


def stetho():
    for s in (-1, 1):
        tube([(s * 0.2, 0, 1.1), (s * 0.26, 0, 0.8), (0, 0, 0.5)], 0.035, steel())
    tube([(0, 0, 0.5), (0.02, 0, 0.2), (0.34, -0.02, 0.12), (0.4, -0.02, 0.4)], 0.04, "ink")
    cyl((0.4, -0.05, 0.5), 0.16, 0.08, steel(), rot=(90, 0, 0))


def wheel():
    ring((0.02, 0, 0.5), 0.46, 0.065, "brown", (90, 0, 0))
    for a in (90, 210, 330):
        tube([(0.02, 0, 0.5), (0.02 + 0.44 * math.cos(math.radians(a)), 0, 0.5 + 0.44 * math.sin(math.radians(a)))], 0.04, steel())
    blob((0.02, -0.04, 0.5), (0.24, 0.12, 0.24), clay("green", "shiny"))


def key():
    ring((0, 0, 0.96), 0.24, 0.07, brass(), (90, 0, 0))
    tube([(0, 0, 0.72), (0, 0, -0.3)], 0.065, brass())
    for z, w in ((-0.24, 0.3), (-0.04, 0.22)):
        blob((w / 2, 0, z), (w, 0.11, 0.12), brass(), p=6)


def tower():
    for x, h in ((-0.3, 0.86), (0.3, 0.86), (-0.1, 1.16), (0.12, 1.08)):
        lathe((x, 0, 0), [(0, 0), (0.15, 0), (0.15, h * 0.4), (0.1, h * 0.75), (0.03, h), (0, h)], "tan")
        blob((x, 0, h + 0.03), (0.12, 0.12, 0.12), clay("red", "shiny"), seg=20)
        for k in range(3):
            blob((x, -0.13 + 0.015 * k, h * (0.3 + 0.17 * k)), (0.06, 0.05, 0.1), "brown", seg=20)
    blob((0, 0, 0.08), (0.92, 0.34, 0.2), "tan", p=6)


def airship():
    tube([(0, 0, 0), (0, 0, 0.3)], 0.035, brass())
    blob((0, 0, 0.62), (1.34, 0.5, 0.5), clay("silver", "metal"), lump=0.003)
    blob((-0.05, 0, 0.34), (0.4, 0.16, 0.13), "brown", p=4)
    for dz in (-0.2, 0.2):
        blob((0.56, 0, 0.62 + dz), (0.24, 0.05, 0.22), "red", p=3)


def bear():
    fur = "#c98a3c"
    blob((0, 0, 0.26), (0.6, 0.5, 0.58), fur)
    blob((0, -0.06, 0.34), (0.62, 0.48, 0.3), "red")
    blob((0, 0, 0.76), (0.56, 0.5, 0.5), fur)
    for s in (-1, 1):
        blob((s * 0.21, 0, 1.0), (0.2, 0.14, 0.2), fur)
        blob((s * 0.33, -0.08, 0.3), (0.18, 0.2, 0.34), fur, rot=(0, s * -26, 0))
        blob((s * 0.17, -0.2, 0.04), (0.24, 0.3, 0.2), fur)
        blob((s * 0.1, -0.24, 0.82), (0.06, 0.05, 0.07), "ink", seg=20)
    blob((0, -0.24, 0.7), (0.24, 0.16, 0.18), "cream")
    blob((0, -0.32, 0.74), (0.09, 0.06, 0.07), "ink", seg=20)


def pigeon():
    blob((0.04, 0, 0.36), (0.72, 0.42, 0.44), "white", rot=(0, 16, 0))
    blob((-0.28, 0, 0.66), (0.32, 0.3, 0.32), "white")
    blob((-0.46, 0, 0.64), (0.14, 0.09, 0.09), "orange")
    blob((-0.32, -0.14, 0.7), (0.06, 0.04, 0.06), "ink", seg=20)
    blob((0.46, 0, 0.26), (0.42, 0.3, 0.12), "#dfe3e6", rot=(0, 18, 0))
    blob((0.12, -0.18, 0.52), (0.5, 0.1, 0.4), "#cfd6db", rot=(0, -34, 0))
    cyl((-0.02, -0.12, 0.1), 0.06, 0.16, "red", rot=(0, 90, 0), bevel=0.02)


def ankh():
    pts = [(0.19 * math.cos(math.radians(a)), 0, 0.92 + 0.26 * math.sin(math.radians(a))) for a in range(0, 360, 30)]
    tube(pts, 0.065, brass(), closed=True)
    tube([(0, 0, 0.68), (0, 0, -0.2)], 0.08, brass())
    tube([(-0.32, 0, 0.6), (0.32, 0, 0.6)], 0.08, brass())
    blob((0, -0.07, 0.6), (0.16, 0.08, 0.16), clay("teal", "shiny"), seg=24)


def rattle():
    tube([(0, 0, -0.2), (0, 0, 0.44)], 0.06, "cream")
    ring((0, 0, -0.26), 0.12, 0.045, "cream", (90, 0, 0))
    blob((0, 0, 0.7), (0.58, 0.58, 0.58), clay("sky", "shiny"))
    ring((0, 0, 0.7), 0.29, 0.045, "white")
    blob((0, -0.28, 0.82), (0.12, 0.06, 0.12), clay("yellow", "shiny"), seg=24)


def egg():
    lathe((0, 0, 0), [(0, 0), (0.24, 0), (0.2, 0.08), (0.07, 0.16), (0.1, 0.26), (0, 0.26)], brass())
    blob((0, 0, 0.64), (0.62, 0.62, 0.82), clay("teal", "shiny"), taper=0.14, lump=0.002)
    for z, r in ((0.5, 0.31), (0.74, 0.29)):
        ring((0, 0, z), r, 0.03, brass())
    for k in range(5):
        a = math.radians(210 + 30 * k)
        blob((0.31 * math.cos(a), 0.31 * math.sin(a), 0.62), (0.1, 0.08, 0.1), clay("red", "shiny"), seg=20)
    blob((0, 0, 1.08), (0.12, 0.12, 0.14), brass(), seg=20)


def beetle():
    blob((0, 0, 0.5), (0.62, 0.36, 0.84), clay("#4a2c1c", "shiny"))
    tube([(0, -0.18, 0.86), (0, -0.2, 0.14)], 0.018, "ink")
    blob((0, 0, 0.98), (0.4, 0.3, 0.28), "ink")
    for s in (-1, 1):
        tube([(s * 0.08, -0.04, 1.08), (s * 0.18, -0.06, 1.3), (s * 0.34, -0.06, 1.34)], 0.022, "ink")
        blob((s * 0.1, -0.14, 1.02), (0.08, 0.05, 0.08), "white", seg=20)
        for z in (0.3, 0.54, 0.76):
            tube([(s * 0.26, 0, z), (s * 0.5, 0, z + 0.1), (s * 0.58, 0, z - 0.1)], 0.028, "ink")


def slingshot():
    tube([(0, 0, -0.35), (0, 0, 0.42)], 0.07, "brown")
    for s in (-1, 1):
        tube([(0, 0, 0.4), (s * 0.26, 0, 0.66), (s * 0.3, 0, 1.02)], 0.065, "brown")
        tube([(s * 0.3, -0.03, 0.98), (s * 0.14, -0.26, 0.86), (0, -0.32, 0.82)], 0.025, "red")
    blob((0, -0.34, 0.82), (0.17, 0.1, 0.14), "tan", seg=24)


def blue_box():
    """The collection box of the Jewish National Fund."""
    blob((0, 0, 0.5), (0.74, 0.44, 0.86), "#2f62a8", p=8)
    blob((0, 0, 0.95), (0.78, 0.48, 0.08), "white", p=8)
    blob((0, -0.02, 1.0), (0.34, 0.08, 0.04), "ink", p=6, seg=24)
    blob((0, -0.22, 0.5), (0.5, 0.03, 0.42), "white", p=8)
    for turn in (90, -90):
        p = [(0.15 * math.cos(math.radians(turn + 120 * k)), -0.25, 0.5 + 0.15 * math.sin(math.radians(turn + 120 * k))) for k in range(3)]
        for k in range(3):
            tube([p[k], p[(k + 1) % 3]], 0.018, "#2f62a8")


def suitcase():
    ring((0, 0, 0.04), 0.15, 0.04, "ink", (90, 0, 0))
    blob((0, 0, -0.34), (1.0, 0.34, 0.66), "#8a5a38", p=7)
    for x in (-0.28, 0.28):
        blob((x, 0, -0.34), (0.1, 0.37, 0.69), "#4a2f22", p=7)
        blob((x, -0.19, -0.16), (0.13, 0.05, 0.11), brass(), p=5, seg=24)


def stone_lion():
    """A small model of the roaring lion of Tel Hai: sitting up, head thrown back."""
    stone, mane = "#cfc5b0", "#a89a80"
    blob((0.04, 0, 0.06), (0.96, 0.5, 0.2), "#8f8a84", p=7)
    blob((0.16, 0, 0.4), (0.5, 0.42, 0.62), stone, rot=(0, -18, 0))
    for s in (-1, 1):
        tube([(-0.06, s * 0.12, 0.56), (-0.16, s * 0.13, 0.2)], 0.085, stone)
    for k in range(9):
        a = 2 * math.pi * k / 9
        blob((0.1 + 0.05 * math.cos(a), 0.26 * math.sin(a), 0.9 + 0.3 * math.cos(a)), (0.36, 0.3, 0.32), mane, lump=0.05, seg=32)
    blob((-0.08, 0, 0.94), (0.42, 0.42, 0.44), stone)
    blob((-0.3, 0, 1.08), (0.34, 0.3, 0.16), stone, rot=(0, 26, 0))
    blob((-0.24, 0, 0.78), (0.28, 0.26, 0.1), stone, rot=(0, -24, 0))
    blob((-0.28, 0, 0.93), (0.22, 0.26, 0.2), "#7a2f2a", seg=24)
    blob((-0.46, 0, 1.16), (0.1, 0.16, 0.09), "ink", seg=24)
    blob((-0.2, -0.2, 1.12), (0.07, 0.05, 0.07), "ink", seg=20)
    tube([(0.38, 0, 0.2), (0.56, 0, 0.42), (0.48, 0, 0.7)], 0.045, stone)
    blob((0.47, 0, 0.76), (0.15, 0.14, 0.19), mane, seg=24)


def dreidel():
    tube([(0, 0, 0.92), (0, 0, 1.2)], 0.055, "tan")
    blob((0, 0, 0.62), (0.62, 0.62, 0.62), "red", p=7, rot=(0, 0, 28))
    lathe((0, 0, 0.0), [(0, 0), (0.08, 0.06), (0.36, 0.34), (0, 0.36)], "red")
    for x, col in ((-0.13, "yellow"), (0.13, "yellow")):
        tube([(x - 0.04, -0.4, 0.78), (x - 0.04, -0.41, 0.5)], 0.035, col)
    tube([(-0.2, -0.39, 0.78), (0.13, -0.42, 0.78)], 0.035, "yellow")


HOLD = {n: cast._up(fn, **k) for n, fn, k in (
    ("iris", lambda: bloom("#3b2450", "yellow", 5, 0.4), {}), ("chrysanthemum", lambda: bloom("yellow", "mustard", 12, 0.3), {}),
    ("drum", drum, {}), ("notes", notes, {}), ("racket", racket, {}), ("clapper", clapper, {}), ("swan", swan, {}), ("lipstick", lipstick, {}), ("atom", atom, {}), ("trumpet", trumpet, {}),
    ("flagred", flag_red, dict(scale=0.9)), ("placard", placard, dict(scale=0.9)), ("stetho", stetho, {}), ("wheel", wheel, {}), ("key", key, {}), ("tower", tower, {}), ("airship", airship, dict(scale=0.9)),
    ("bear", bear, dict(scale=0.95)), ("pigeon", pigeon, {}), ("ankh", ankh, {}), ("rattle", rattle, {}), ("egg", egg, {}), ("beetle", beetle, dict(scale=0.9)),
    ("slingshot", slingshot, {}), ("bluebox", blue_box, {}), ("suitcase", suitcase, {}), ("stonelion", stone_lion, {}), ("dreidel", dreidel, {}), ("hammer", cast._hammer, {}),
    ("coffee", coffee, {}), ("scissors", scissors, {}), ("blocks", blocks, {}), ("flower", flower, {}), ("car", car, {}), ("megaphone", megaphone, {}), ("pipe", pipe, {}), ("staff", staff, {}),
    ("cuffs", cuffs, {}), ("banner", banner, dict(scale=0.9)), ("ball", ball, dict(scale=0.95)), ("pawn", pawn, {}), ("cigar", cigar_up, {}), ("mast", mast, {}), ("cup", cup, {}),
    ("milk", milk, {}), ("lighthouse", lighthouse, {}), ("flask", flask, {}), ("bulb", rare.bulb, {}), ("cane", rare.cane, {}), ("hourglass", rare.hourglass, dict(dz=0.12)), ("spyglass", rare.spyglass, {}),
    ("lantern", cast._lantern, dict(dz=-0.06)), ("hoe", cast._hoe, {}), ("orange", cast._orange, dict(dz=0.04)), ("jug", cast._jug, {}), ("pencil", cast._pencil, {}), ("plan", cast._plan, {}),
    ("quill", cast._quill, {}), ("plane", cast._plane, dict(dz=0.1)), ("letter", cast._letter, {}), ("magnifier", cast._magnifier, {}), ("mask", cast._mask, {}),
    ("gramophone", cast._gramophone, dict(dz=0.1, scale=1.15)), ("book", cast._book, {}), ("newspaper", cast._newspaper, {}), ("palette", cast._palette, {}))}
cast.OUTFITS.update(OUTFITS)
