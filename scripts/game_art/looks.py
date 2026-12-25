"""The real people of 1926: a head for each one, and the clothes and things that cast.py does not have.

Who they are, and which outfit and thing each one gets, is in _data/game_characters.yml.
"""
import math
import pathlib
import re

import cast
import rare
from clay import blob, clay, cyl, lathe, ring, tube
from steam import belt, brass, copper, gear, steel, strap

Z = cast.HEAD_Z
WHITE, SILVER, GREY, DARK, BROWN, AUBURN = "#ece8df", "#c9c5be", "#8f8a84", "ink", "#4a2f22", "#8a4a2a"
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


def cigar():
    tube([(0.12, -0.9, Z - 0.5), (0.36, -1.24, Z - 0.56)], 0.075, "brown")
    blob((0.38, -1.27, Z - 0.565), (0.15, 0.1, 0.15), clay("orange", "glow"), seg=24)


# ---- who: brow colour, and what goes on the head ----

LOOKS = {
    "golda": ("brown", lambda: bun(BROWN, top=False)),
    "yanait": ("ink", lambda: (bob(DARK, waves=True, top=False), cast.hat_grower())),
    "chanel": ("ink", lambda: (bob(DARK, top=False), cloche("cream", "ink"))),
    "montessori": ("brown", lambda: updo(GREY, 0.95)),
    "elsa": ("brown", lambda: updo("#a08d7c", 1.12)),
    "elena": ("ink", lambda: (updo(DARK), tiara("sky", 7))),
    "baker": ("ink", lambda: (blob((0, 0.12, Z + 0.24), (2.14, 1.8, 1.5), clay("ink", "shiny"), p=3), fringe_curl(clay("ink", "shiny")),
                              [blob((s * 1.06, -0.42, Z - 0.46), (0.2, 0.2, 0.3), brass()) for s in (-1, 1)])),
    "kahlo": ("ink", lambda: (parted(DARK), flowers("red", "pink", "red", "orange", "red"), brows("ink", 0.06), tube([(-0.26, -0.94, Z + 0.28), (0, -0.95, Z + 0.24), (0.26, -0.94, Z + 0.28)], 0.045, "ink"))),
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
    "chaplin": ("ink", lambda: (cast.hair("curls", DARK), toothbrush("ink"), brows("ink", 0.06), bowler("ink", "charcoal"))),
    "houdini": ("ink", lambda: (cap(DARK), brows("ink"), [blob((s * 0.54, -0.5, Z + 0.78), (1.1, 0.86, 0.56), DARK, rot=(0, s * 16, 0), lump=0.04) for s in (-1, 1)],
                                [blob((s * 1.06, -0.2, Z + 0.26), (0.36, 0.5, 0.7), DARK, lump=0.04) for s in (-1, 1)])),
    "monet": ("brown", lambda: (bald(WHITE), beard(WHITE, 0.72, 1.06), stache(WHITE, 0.5, 0.12), cast.hat_brimmed("cream", "tan", 1.4))),
    "buber": ("ink", lambda: (part(DARK), beard("#3a2c25", 0.42), stache("#3a2c25", 0.44, 0.1))),
    "shochat": ("brown", lambda: (braids(BROWN), cast.hat_guard())),
    "szold": ("brown", lambda: bun(WHITE)),
    "ticho": ("brown", lambda: (bun(AUBURN, top=False), ring((0, 0.03, Z + 0.52), 1.13, 0.11, "teal", (6, 0, 0)))),
    "montagu": ("brown", lambda: (part("#6b5a4c", 1, 1.1), specs())),
    "woolf": ("brown", lambda: (parted("#6b4a38"), blob((0, 0.75, Z - 0.35), (1.5, 0.7, 0.8), "#6b4a38"), [blob((s * 1.1, 0.1, Z - 0.34), (0.42, 0.7, 0.6), "#6b4a38") for s in (-1, 1)])),
    "ederle": ("brown", swim_cap),
    "keller": ("brown", lambda: updo("#7a4b30", 0.92)),
    "rovina": ("ink", lambda: (braids(DARK), blob((0, 0.24, Z + 0.4), (2.4, 1.76, 1.5), "white", p=2.8))),
    "jabotinsky": ("brown", lambda: (part(DARK, -1, 0.9), specs(r=0.32))),
    "plumer": ("brown", lambda: (part(WHITE, top=False), stache(WHITE, 0.56, 0.15, -0.12), plumes())),
    "abdullah": ("ink", lambda: (keffiyeh(), stache(DARK, 0.42, 0.09), goatee(DARK, 0.05), brows("ink", 0.06))),
    "rutenberg": ("brown", lambda: (part("#6b625b", 1, 0.9), specs("ink", 0.35), stache("#6b625b", 0.34, 0.09))),
    "bialik": ("brown", lambda: (bald("#7a5c48", 0.24), brows("brown", 0.06), stache("#7a5c48", 0.34, 0.08))),
    "freud": ("brown", lambda: (part(SILVER, 1, 0.85), specs("ink", 0.34), beard(WHITE, 0.16, 0.98), stache(WHITE, 0.42, 0.1))),
    "marconi": ("brown", lambda: part(BROWN, -1, 0.75)),
    "weizmann": ("brown", lambda: (bald("#3a2c25", 0.22), stache("#3a2c25", 0.4, 0.09, 0.03), goatee("#3a2c25", 0.18))),
    "byrd": ("brown", lambda: (cast.hat_explorer(), blob((-0.1, -0.72, Z + 0.7), (1.3, 0.42, 0.3), "#9a6a3c", p=2.4, rot=(0, -8, 0)))),
    "trotsky": ("ink", lambda: (wild(DARK, 0.85), specs(steel(), 0.32), stache(DARK, 0.44, 0.09, 0.05), goatee(DARK, 0.2))),
    "ataturk": ("#c0935a", lambda: (part("#c0935a", top=False), brows("#a87c46", 0.07), kalpak("charcoal"))),
    "kook": ("brown", lambda: (beard(SILVER, 0.6, 1.02), stache(SILVER, 0.44, 0.1), fur_hat("#5a3a28"), [blob((s * 1.08, -0.3, Z - 0.05), (0.26, 0.4, 0.8), SILVER) for s in (-1, 1)])),
    "tchernichovsky": ("ink", lambda: (cast.hair("curls", "#33241d"), stache("#33241d", 0.54, 0.11, 0.05, -0.03))),
    "rachel": ("brown", lambda: (bob("#5b3b29", waves=True), ring((0, 0.03, Z + 0.5), 1.13, 0.09, "sky", (6, 0, 0)))),
    "curie": ("brown", lambda: (updo("#a49a90", 0.95), blob((0.1, 0.0, Z + 1.24), (0.8, 0.7, 0.5), "#a49a90", lump=0.05))),
    "marie": ("brown", lambda: (parted("#b98a4e"), blob((0, 0.42, Z - 0.1), (2.6, 1.0, 2.2), "white", p=2.7), tiara("teal", 9, 1.25),
                                [blob((s * 1.12, -0.5, Z - 0.42 - 0.2 * k), (0.2, 0.2, 0.2), clay("white", "shiny"), seg=24) for s in (-1, 1) for k in (0, 1)])),
    "christie": ("brown", lambda: (bob("#8a5a38", waves=True, top=False), cloche("wine", "mustard"))),
    "rothschild": ("brown", lambda: (bald(WHITE), beard(WHITE, 0.22), stache(WHITE, 0.46, 0.11, 0.04), topper("ink", "charcoal"))),
    "edison": ("brown", lambda: (part(WHITE, 1, 1.15), brows(SILVER, 0.085))),
    "churchill": ("brown", lambda: (bald("#b0785a", 0.24), brows("#b0785a", 0.05), bowler("ink", "charcoal"), cigar())),
    "einstein": ("brown", lambda: (wild(WHITE, 1.1), brows("#6b625b", 0.07), stache("#a39c93", 0.44, 0.12))),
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


HOLD = {n: cast._up(fn, **k) for n, fn, k in (
    ("scissors", scissors, {}), ("blocks", blocks, {}), ("flower", flower, {}), ("car", car, {}), ("megaphone", megaphone, {}), ("pipe", pipe, {}), ("staff", staff, {}),
    ("cuffs", cuffs, {}), ("banner", banner, dict(scale=0.9)), ("ball", ball, dict(scale=0.95)), ("pawn", pawn, {}), ("cigar", cigar_up, {}), ("mast", mast, {}), ("cup", cup, {}),
    ("milk", milk, {}), ("lighthouse", lighthouse, {}), ("flask", flask, {}), ("bulb", rare.bulb, {}), ("cane", rare.cane, {}), ("hourglass", rare.hourglass, dict(dz=0.12)), ("spyglass", rare.spyglass, {}),
    ("lantern", cast._lantern, dict(dz=-0.06)), ("hoe", cast._hoe, {}), ("orange", cast._orange, dict(dz=0.04)), ("jug", cast._jug, {}), ("pencil", cast._pencil, {}), ("plan", cast._plan, {}),
    ("quill", cast._quill, {}), ("plane", cast._plane, dict(dz=0.1)), ("letter", cast._letter, {}), ("magnifier", cast._magnifier, {}), ("mask", cast._mask, {}),
    ("gramophone", cast._gramophone, dict(dz=0.1, scale=1.15)), ("book", cast._book, {}), ("newspaper", cast._newspaper, {}), ("palette", cast._palette, {}))}
cast.OUTFITS.update(OUTFITS)
