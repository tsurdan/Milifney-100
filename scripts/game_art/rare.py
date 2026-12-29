"""The four rare characters: sitting on something they built.

Head and hands stay exactly where every other doll has them, so faces and items still fit.
"""
import math

import cast
from clay import blob, clay, cyl, lathe, ring, tube
from steam import belt, brass, chimney, copper, gauge, gear, rivets, steel, strap

HEAD_Z = 2.75
Z = HEAD_Z
CREAM_SUIT = "#fbf6ea"
TWEED = "#8a6d45"


def vest(col):
    for s in (-1, 1):
        blob((s * 0.33, -0.1, 1.38), (0.6, 0.84, 1.12), col, p=3.2, taper=0.12)
    for z in (1.6, 1.36, 1.12):
        blob((0.1, -0.55, z), (0.1, 0.07, 0.1), brass(), seg=24)


def legs(col, shoes):
    """Thighs forward, knees apart, feet dangling."""
    for s in (-1, 1):
        blob((s * 0.36, -0.46, 0.9), (0.52, 1.06, 0.5), col, p=2.8, rot=(0, 0, s * 10))
        blob((s * 0.45, -0.88, 0.62), (0.46, 0.46, 0.74), col, p=2.8, rot=(0, s * -5, 0))
        blob((s * 0.5, -1.04, 0.24), (0.5, 0.78, 0.3), shoes, p=3, rot=(0, 0, s * 14))
        blob((s * 0.57, -1.36, 0.33), (0.2, 0.1, 0.12), brass(), p=4, rot=(0, 0, s * 14))


# ---- the chairs ----

def seat(cushion, frame, back):
    """An armchair whose arms are just below the resting hand."""
    blob((0, 0.12, 0.3), (1.9, 1.3, 0.56), frame, p=5)
    blob((0, 0.0, 0.62), (1.72, 1.4, 0.3), cushion, p=3.4)
    blob((0, 0.66, 1.5), (2.2, 0.4, 2.0), back, p=3.6)
    for s in (-1, 1):
        blob((s * 1.12, 0.04, 0.34), (0.3, 1.24, 0.66), frame, p=4)
        cyl((s * 1.12, -0.02, 0.6), 0.15, 1.2, cushion, rot=(90, 0, 0), bevel=0.06)
        ring((s * 1.12, -0.62, 0.6), 0.13, 0.035, brass(), (90, 0, 0))
        blob((s * 1.02, 0.56, 2.5), (0.24, 0.24, 0.24), brass())
        blob((s * 0.8, -0.5, 0.07), (0.26, 0.26, 0.14), brass())


def seat_boiler():
    g = copper()
    seat("wine", "brown", g)
    cyl((0, 0.74, 1.4), 1.22, 2.2, g, bevel=0.3)
    for z in (0.8, 1.55, 2.25):
        ring((0, 0.74, z), 1.23, 0.06, brass())
        rivets([(1.27 * math.sin(math.radians(a)), 0.74 - 1.27 * math.cos(math.radians(a)), z) for a in range(-80, 81, 16)], 0.075)
    gauge((-1.06, 0.02, 1.9), 0.26, rot=(90, 0, -38), needle=60)
    gauge((1.08, 0.04, 1.2), 0.2, rot=(90, 0, 38), needle=-30)
    gear((0, -0.6, 0.34), 0.24, h=0.1)


def seat_velvet():
    seat("wine", brass(), "wine")
    for x in (-0.84, -0.42, 0, 0.42, 0.84):
        for z in (1.2, 1.75, 2.2):
            blob((x, 0.45, z), (0.1, 0.1, 0.1), brass(), seg=20)
    tube([(-1.08, 0.6, 1.2), (-1.08, 0.6, 2.3), (-0.5, 0.6, 2.66), (0.5, 0.6, 2.66), (1.08, 0.6, 2.3), (1.08, 0.6, 1.2)], 0.09, brass())
    gear((0, -0.58, 0.34), 0.24, h=0.1)


def seat_books():
    """A throne of old volumes, held together by brass."""
    cols = ("wine", "navy", "green", "mustard", "brown", "teal")
    for k, z in enumerate((0.1, 0.3, 0.5)):
        turn = (0, 0, (k - 1) * 3)
        blob((0.04 * (k % 2), 0.05, z), (1.9 - 0.06 * k, 1.36, 0.19), cols[k], p=7, rot=turn)
        blob((0.04 * (k % 2), -0.01, z), (1.82 - 0.06 * k, 1.34, 0.12), "cream", p=7, rot=turn)
    blob((0, 0, 0.66), (1.6, 1.3, 0.18), "tan", p=3.4)
    for k, h in enumerate((1.9, 2.15, 1.8, 2.25, 2.1, 1.85, 2.2, 1.95)):
        x = -1.08 + k * 0.31
        blob((x, 0.66, 0.5 + h / 2), (0.29, 0.6, h), cols[(k * 5 + 1) % 6], p=6)
        for f in (0.8, 0.66):
            blob((x, 0.37, 0.5 + h * f), (0.27, 0.05, 0.06), brass(), p=5)
    for s in (-1, 1):
        tube([(s * 1.12, 0.6, 0.5), (s * 1.14, 0.1, 0.6), (s * 1.12, -0.6, 0.56), (s * 1.12, -0.62, 0.05)], 0.09, brass())
        gear((s * 1.14, -0.66, 0.56), 0.2, h=0.09)


def seat_bridge():
    seat("brown", "teal", "brown")
    for s in (-1, 1):
        ring((s * 0.86, 0.44, 1.92), 0.2, 0.05, brass(), (90, 0, 0))
        cyl((s * 0.86, 0.45, 1.92), 0.18, 0.06, clay("teal", "shiny"), rot=(90, 0, 0))
        tube([(s * 1.14, 0.62, 0.7), (s * 1.16, 0.62, 2.0), (s * 1.02, 0.62, 2.5)], 0.08, brass())
    rivets([(x, -0.56, 0.3) for x in (-0.8, -0.5, 0.5, 0.8)], 0.09)
    gauge((0, -0.56, 0.32), 0.22, needle=20)


# ---- what they wear, chair included ----

def look_inventor(f):
    seat_boiler()
    legs("charcoal", "brown")
    vest("brown")
    strap()
    belt(1.0)
    cast.bowtie("teal")


def look_baron(f):
    seat_velvet()
    legs(CREAM_SUIT, "ink")
    cast.bowtie("mustard")
    tube([(-0.5, -0.44, 1.32), (-0.28, -0.56, 1.14), (0, -0.52, 1.22)], 0.03, brass())
    blob((0.42, -0.42, 1.68), (0.2, 0.14, 0.2), "red", lump=0.06)
    blob((0.42, -0.4, 1.56), (0.08, 0.06, 0.18), "green")


def look_historian(f):
    seat_books()
    legs(TWEED, "brown")
    vest("teal")
    cast.tie("wine")
    tube([(-0.44, -0.5, 1.3), (-0.2, -0.6, 1.1), (0.1, -0.58, 1.3)], 0.03, brass())
    cyl((-0.42, -0.54, 1.24), 0.13, 0.07, brass(), rot=(80, 0, -10))


def look_captain(f):
    seat_bridge()
    legs("white", "ink")
    for s in (-1, 1):
        for z in (1.66, 1.42, 1.18):
            blob((s * 0.2, -0.5, z), (0.12, 0.08, 0.12), brass(), seg=24)
        blob((s * 0.58, -0.02, 1.98), (0.46, 0.5, 0.14), brass(), p=3)
        for k in range(4):
            tube([(s * 0.78, -0.2 + 0.12 * k, 1.96), (s * 0.8, -0.2 + 0.12 * k, 1.82)], 0.035, brass())
    cast.neckcloth("white")
    belt(1.0)


# coat colour, torso() options, trousers for everyone, details
OUTFITS = {
    "inventor": ("white", dict(lapels=False, buttons=False, legs=None), True, look_inventor),
    "baron": (CREAM_SUIT, dict(shirt="cream", legs=None), True, look_baron),
    "historian": (TWEED, dict(shirt="white", legs=None, buttons=False), True, look_historian),
    "captain": ("navy", dict(lapels=False, legs=None, buttons=False), True, look_captain),
}


# ---- hats ----

def hat_inventor():
    z = Z + 0.74
    lathe((0, 0.05, z), [(0, 0), (1.34, -0.05), (1.37, 0.03), (0.98, 0.12), (0.9, 0.86), (0.7, 0.98), (0, 0.98)], "brown", rot=(-4, 0, 0))
    ring((0, 0.05, z + 0.2), 0.97, 0.09, brass(), (-4, 0, 0))
    for s in (-1, 1):
        cyl((s * 0.36, -0.92, z + 0.36), 0.31, 0.26, brass(), rot=(80, 0, 0), bevel=0.07)
        cyl((s * 0.36, -1.05, z + 0.38), 0.23, 0.08, clay("teal", "shiny"), rot=(80, 0, 0))
    gear((-0.86, -0.5, z + 0.62), 0.26, rot=(84, 0, -52), h=0.09)
    gear((0.8, -0.56, z + 0.72), 0.2, rot=(84, 0, 48), h=0.09, mat=copper())


def hat_baron():
    z = Z + 0.78
    cyl((0, 0.05, z), 1.3, 0.12, CREAM_SUIT)
    cyl((0, 0.05, z + 0.57), 0.86, 1.1, CREAM_SUIT, r2=0.88, bevel=0.08)
    cyl((0, 0.05, z + 0.2), 0.9, 0.24, brass())
    gear((0.42, -0.83, z + 0.24), 0.23, rot=(88, 0, 24), h=0.09)
    blob((0.33, -0.87, z + 0.62), (0.17, 0.08, 0.74), "red", rot=(0, 14, 0), taper=0.3)


def hat_historian():
    z = Z + 0.74
    lathe((0, 0.05, z), [(0, 0), (1.28, 0.0), (1.33, 0.09), (1.28, 0.12), (0.98, 0.1), (0.92, 0.5), (0.62, 0.8), (0, 0.9)], "charcoal", rot=(-4, 0, 0))
    ring((0, 0.05, z + 0.19), 0.97, 0.09, brass(), (-4, 0, 0))
    cyl((0, -0.9, z + 0.42), 0.36, 0.14, brass(), rot=(78, 0, 0))
    cyl((0, -0.97, z + 0.44), 0.29, 0.08, "cream", rot=(78, 0, 0), bevel=0.01)
    for a in range(0, 360, 30):
        r = math.radians(a)
        blob((0.23 * math.sin(r), -1.02, z + 0.45 + 0.23 * math.cos(r)), (0.045, 0.03, 0.045), "ink", seg=12)
    tube([(0, -1.04, z + 0.44), (0, -1.04, z + 0.62)], 0.022, "ink")
    tube([(0, -1.04, z + 0.44), (0.12, -1.04, z + 0.38)], 0.026, "red")


def hat_captain():
    z = Z + 0.8
    blob((0, 0.0, z + 0.34), (2.42, 2.16, 0.56), "white", p=2.5, rot=(-8, 0, 0))
    cyl((0, 0.02, z + 0.02), 1.02, 0.34, "navy")
    ring((0, 0.02, z - 0.08), 1.03, 0.05, brass())
    blob((0, -1.02, z - 0.12), (1.6, 0.72, 0.13), clay("ink", "shiny"), p=2.5, rot=(16, 0, 0))
    gear((0, -1.06, z + 0.16), 0.24, h=0.08)
    for s in (-1, 1):
        for k in range(3):
            blob((s * (0.32 + 0.14 * k), -1.02 + 0.04 * k, z + 0.04 + 0.06 * k), (0.2, 0.07, 0.09), brass(), rot=(0, s * -28, 0), seg=20)


HATS = {k[4:]: v for k, v in globals().items() if k.startswith("hat_")}


# ---- in the raised hand ----

def bulb():
    cyl((0, 0, 0.12), 0.17, 0.3, brass())
    for z in (0.04, 0.13, 0.22):
        ring((0, 0, z), 0.17, 0.025, brass())
    blob((0, 0, 0.66), (0.78, 0.74, 0.86), clay("yellow", "glow"), lump=0.003)
    for a in range(20, 161, 35):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        tube([(0.54 * c, 0, 0.68 + 0.54 * s), (0.7 * c, 0, 0.68 + 0.7 * s)], 0.035, clay("mustard", "glow"))


def cane():
    tube([(0, 0, -1.55), (0, 0, 0.28)], 0.07, "ink")
    cyl((0, 0, 0.3), 0.11, 0.12, brass())
    blob((0, 0, 0.5), (0.36, 0.36, 0.36), brass())
    blob((0, -0.12, 0.54), (0.2, 0.2, 0.2), clay("red", "shiny"))
    cyl((0, 0, -1.5), 0.09, 0.14, brass())


def hourglass():
    for z in (-0.02, 0.9):
        cyl((0, 0, z), 0.36, 0.11, brass())
    for a in (45, 135, 225, 315):
        x, y = 0.29 * math.cos(math.radians(a)), 0.29 * math.sin(math.radians(a))
        tube([(x, y, 0), (x, y, 0.88)], 0.035, brass())
    lathe((0, 0, 0.04), [(0.22, 0), (0.24, 0.16), (0.05, 0.4), (0.24, 0.64), (0.22, 0.8)], clay("glass", "glass"))
    cyl((0, 0, 0.14), 0.2, 0.2, "mustard", r2=0.07)
    cyl((0, 0, 0.6), 0.05, 0.18, "mustard", r2=0.17)


def spyglass():
    for x, r in ((-0.34, 0.13), (0.02, 0.17), (0.4, 0.21)):
        cyl((x, 0, 0.3 + x * 0.42), r, 0.42, "brown", rot=(0, 67, 0))
        ring((x + 0.19, 0, 0.3 + (x + 0.19) * 0.42), r, 0.045, brass(), (0, 67, 0))
    ring((-0.54, 0, 0.07), 0.13, 0.05, brass(), (0, 67, 0))
    cyl((0.61, 0, 0.56), 0.19, 0.05, clay("teal", "shiny"), rot=(0, 67, 0))


# ---- behind the chair ----

def scene_inventor():
    chimney(-1.72, 0.7, 0.2, 2.0)
    blob((1.9, 0.3, 0.36), (0.95, 0.8, 0.72), "tan", p=8)
    for z in (0.1, 0.62):
        blob((1.9, -0.1, z), (0.98, 0.06, 0.14), "brown", p=6)
    gear((1.72, 0.2, 1.0), 0.34, h=0.12)
    gear((2.18, 0.15, 0.92), 0.24, h=0.12, mat=copper())
    # a coil that is about to do something
    cyl((2.3, 0.75, 0.9), 0.12, 1.3, copper())
    for k in range(6):
        ring((2.3, 0.75, 1.0 + k * 0.1), 0.17, 0.04, copper())
    blob((2.3, 0.75, 1.76), (0.42, 0.42, 0.36), steel())
    tube([(2.18, 0.6, 1.98), (2.02, 0.6, 2.14), (2.14, 0.6, 2.2), (1.96, 0.6, 2.4)], 0.03, clay("sky", "glow"))


def scene_baron():
    # the winery: a barrel, two bottles, a pile of coins and a vine
    cyl((1.95, 0.5, 0.62), 0.52, 1.24, "tan", bevel=0.16)
    for z in (0.22, 0.46, 0.8, 1.04):
        ring((1.95, 0.5, z), 0.52, 0.045, brass())
    for x, c in ((1.74, "green"), (2.12, "wine")):
        lathe((x, 0.4, 1.24), [(0, 0), (0.14, 0), (0.15, 0.4), (0.05, 0.56), (0.05, 0.78), (0, 0.78)], clay(c, "shiny"))
        blob((x, 0.26, 1.44), (0.2, 0.06, 0.2), "cream", p=5)
    for x, y, n in ((1.52, -0.2, 3), (1.84, -0.3, 5), (2.16, -0.2, 2)):
        for k in range(n):
            cyl((x + 0.015 * (k % 2), y, 0.05 + k * 0.09), 0.17, 0.085, brass(), bevel=0.03)
    lathe((-1.88, 0.8, 0), [(0, 0), (0.3, 0), (0.4, 0.5), (0.44, 0.5), (0.44, 0.62), (0, 0.58)], copper())
    tube([(-1.95, 0.85, 0.5), (-1.8, 0.85, 0.9), (-1.85, 0.8, 1.72)], 0.08, "brown")
    for k in range(10):
        a, r = k * 2.4, 0.11 * math.sqrt(max(0, 6 - abs(k - 3))) * 0.7
        blob((-1.85 + r * math.cos(a), 0.66, 1.44 - 0.075 * k), (0.22, 0.22, 0.22), clay("#5b2d5e", "shiny"), seg=24)
    blob((-1.85, 0.7, 1.66), (0.46, 0.1, 0.32), "green")
    blob((-2.1, 0.8, 1.2), (0.44, 0.1, 0.34), "green", rot=(0, 20, 0))


def scene_historian():
    for k, (w, c) in enumerate(((1.0, "wine"), (0.9, "navy"), (0.96, "mustard"), (0.8, "green"))):
        turn = (0, 0, (k % 2) * 12 - 6)
        blob((1.92, 0.3, 0.12 + k * 0.21), (w, 0.76, 0.2), c, p=7, rot=turn)
        blob((1.92, 0.25, 0.12 + k * 0.21), (w - 0.08, 0.76, 0.12), "cream", p=7, rot=turn)
    # a brass globe on top
    cyl((1.92, 0.3, 0.92), 0.2, 0.1, brass())
    blob((1.92, 0.3, 1.34), (0.7, 0.7, 0.7), "sky", lump=0.004)
    for x, z, s in ((-0.1, 0.1, 0.3), (0.14, -0.08, 0.24), (-0.05, -0.2, 0.16)):
        y = 0.3 - math.sqrt(0.35 ** 2 - x * x - z * z)
        blob((1.92 + x, y, 1.34 + z), (s, 0.05, s * 0.8), "green", rot=(math.degrees(z / 0.35), 0, math.degrees(x / 0.35)), seg=30, lump=0.08)
    ring((1.92, 0.3, 1.34), 0.42, 0.035, brass(), (90, 24, 0))
    # scrolls in a stand
    lathe((-1.9, 0.7, 0), [(0, 0), (0.32, 0), (0.36, 0.7), (0.3, 0.74), (0, 0.7)], copper())
    for dx, h, rot in ((-0.2, 1.5, -9), (0.07, 1.8, 2), (0.26, 1.45, 11)):
        cyl((-1.9 + dx, 0.72, h * 0.72), 0.1, h * 0.9, "cream", rot=(0, rot, 0), bevel=0.02)


def scene_captain():
    # the engine telegraph
    cyl((1.95, 0.35, 0.1), 0.36, 0.2, brass())
    cyl((1.95, 0.35, 0.6), 0.13, 0.95, brass())
    cyl((1.95, 0.35, 1.32), 0.46, 0.36, brass(), rot=(90, 0, 0))
    cyl((1.95, 0.15, 1.32), 0.38, 0.08, "cream", rot=(90, 0, 0), bevel=0.01)
    for a in range(-90, 91, 30):
        s, c = math.sin(math.radians(a)), math.cos(math.radians(a))
        tube([(1.95 + 0.2 * s, 0.1, 1.32 + 0.2 * c), (1.95 + 0.32 * s, 0.1, 1.32 + 0.32 * c)], 0.018, "ink")
    tube([(1.95, 0.06, 1.32), (2.16, 0.06, 1.62), (2.3, 0.0, 1.84)], 0.045, "red")
    blob((2.32, 0.0, 1.88), (0.17, 0.17, 0.17), "red")
    # a lifebuoy, and a funnel far behind
    ring((-1.95, 0.35, 0.55), 0.4, 0.15, "white", (90, 0, 0))
    for a in (45, 135, 225, 315):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        blob((-1.95 + 0.4 * c, 0.35, 0.55 + 0.4 * s), (0.36, 0.35, 0.22), "red", p=3, rot=(0, -a, 0), seg=36)
    cyl((-1.75, 1.1, 1.3), 0.3, 1.9, "red")
    cyl((-1.75, 1.1, 2.2), 0.32, 0.3, "ink")
    cyl((-1.75, 1.1, 1.75), 0.315, 0.2, "white")


SCENES = {k[6:]: v for k, v in globals().items() if k.startswith("scene_")}
