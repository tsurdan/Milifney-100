"""The seats of the great and the legendary: each one sits on a machine made for them, with a few things of their own.

Same rules as rare.py: head and hands stay where every other doll has them. A look_ is the clothes and the seat,
a scene_ is what stands at both sides, behind the doll and behind anything it found.
"""
import math
import os

import bpy

import cast
from clay import blob, clay, cyl, group_transform, lathe, ring, text, tube
from rare import legs, seat, seat_boiler, vest
from steam import belt, brass, chimney, copper, gauge, gear, rivets, steel, strap

Z = cast.HEAD_Z
KHAKI = "#b7a37a"
FRONT = (90, 0, 0)


def at(angle, r, x=0.0, z=2.3):
    """A point on a circle that faces the camera, 0 is up."""
    a = math.radians(angle)
    return x + r * math.sin(a), z + r * math.cos(a)


def cog(x, y, z, r, mat, teeth=20, thick=0.13, spokes=0):
    """An open toothed wheel, big enough to show around a head."""
    ring((x, y, z), r, thick, mat, FRONT)
    for k in range(teeth):
        a = 360 * k / teeth
        tx, tz = at(a, r + thick * 1.1, x, z)
        blob((tx, y, tz), (thick * 1.7, thick * 1.7, thick * 1.9), mat, p=5, rot=(0, a, 0), seg=20, lump=0)
    for k in range(spokes):
        tx, tz = at(360 * k / spokes + 20, r, x, z)
        tube([(x, y, z), (tx, y, tz)], thick * 0.6, mat)


def star(x, y, z, r, mat):
    for turn in (0, 180):
        lathe((x, y, z), [(0, -0.04), (r, -0.04), (r, 0.04), (0, 0.04)], mat, rot=(90, turn + 30, 0), seg=3)


def hebrew(loc, s, size, mat, rot=FRONT):
    """Blender's own font has no Hebrew. Without one of these fonts the letter is left out."""
    ob = text(loc, s, size, mat, rot, 0.02)
    for path in ("C:/Windows/Fonts/davidbd.ttf", "C:/Windows/Fonts/arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(path):
            ob.data.font = bpy.data.fonts.load(path, check_existing=True)
            return
    bpy.data.objects.remove(ob)


def lap(col, shoes="ink", trim=None):
    """A skirt or a long coat over the knees."""
    blob((0, -0.42, 0.88), (1.44, 1.18, 0.58), col, p=2.8)
    blob((0, -0.9, 0.56), (1.42, 0.52, 0.86), col, p=2.8, taper=-0.12)
    for s in (-1, 1):
        blob((s * 0.31, -1.12, 0.15), (0.42, 0.66, 0.28), shoes, p=3, rot=(0, 0, s * 8))
    if trim:
        tube([(-0.7, -1.06, 0.24), (0, -1.2, 0.2), (0.7, -1.06, 0.24)], 0.05, trim)


def posts(x, top, mat, r=0.09, ball=0.24):
    for s in (-1, 1):
        cyl((s * x, 0.72, top / 2), r, top, mat)
        blob((s * x, 0.72, top + 0.04), (ball,) * 3, brass(), seg=32)
        for z in (0.9, top - 0.3):
            ring((s * x, 0.72, z), r + 0.02, 0.035, brass())


def books(x, y, z, cols, w=0.9):
    for k, c in enumerate(cols):
        turn = (0, 0, (k % 2) * 12 - 6)
        blob((x, y, z + 0.1 + k * 0.2), (w - 0.05 * (k % 3), 0.74, 0.19), c, p=7, rot=turn)
        blob((x, y - 0.05, z + 0.1 + k * 0.2), (w - 0.1 - 0.05 * (k % 3), 0.74, 0.11), "cream", p=7, rot=turn)
    return z + 0.2 * len(cols)


def crate(x, y, w, h, col="tan", trim="brown"):
    blob((x, y, h / 2), (w, 0.76, h), col, p=8)
    for z in (0.1, h - 0.1):
        blob((x, y - 0.36, z), (w + 0.03, 0.08, 0.13), trim, p=6)
    return h


def pipes(x, y, top, mat=None):
    """Two pipes that climb from the floor, with a valve."""
    mat = mat or copper()
    tube([(x, y, 0.1), (x, y, top * 0.6), (x, y, top)], 0.085, mat)
    for z in (0.35, top - 0.1):
        ring((x, y, z), 0.09, 0.045, brass())
    ring((x, y - 0.16, top * 0.62), 0.16, 0.04, clay("red", "shiny"), FRONT)
    blob((x, y - 0.16, top * 0.62), (0.1, 0.1, 0.1), brass(), seg=20)


def oil_lamp(x, y, z):
    cyl((x, y, z + 0.1), 0.2, 0.2, brass(), r2=0.13)
    blob((x, y, z + 0.44), (0.36, 0.36, 0.46), clay("yellow", "glow"), lump=0)
    cyl((x, y, z + 0.72), 0.11, 0.16, brass(), r2=0.07)
    ring((x, y, z + 0.23), 0.17, 0.035, brass())


def wheat(x, y, h=1.5):
    for k in range(9):
        lean = (k - 4) * 0.075
        tube([(x + lean * 0.4, y, 0.05), (x + lean * 0.5, y, h * 0.5), (x + lean * 1.9, y - 0.05 * (k % 2), h)], 0.03, "mustard")
        blob((x + lean * 2.0, y - 0.05 * (k % 2), h + 0.12), (0.13, 0.13, 0.36), "yellow", rot=(0, lean * 70, 0), seg=24, lump=0.06)
    ring((x, y, h * 0.5), 0.2, 0.06, "red")


def typewriter(x, y, z):
    blob((x, y, z + 0.16), (0.8, 0.62, 0.3), clay("ink", "shiny"), p=5)
    cyl((x, y + 0.08, z + 0.4), 0.1, 0.94, "charcoal", rot=(0, 90, 0))
    blob((x, y + 0.14, z + 0.68), (0.56, 0.04, 0.6), "white", p=8, rot=(-8, 0, 0))
    for r in range(3):
        for k in range(6):
            blob((x - 0.27 + 0.108 * k, y - 0.27 - 0.045 * r, z + 0.3 - 0.075 * r), (0.085,) * 3, "cream", seg=16, lump=0)
    for s in (-1, 1):
        cyl((x + s * 0.5, y + 0.08, z + 0.4), 0.12, 0.06, brass(), rot=(0, 90, 0))


# ---- the great ----

def look_kinneret(f):
    # Rachel: the Kinneret through a brass porthole
    z = 2.45
    cyl((0, 0.98, z), 1.68, 0.08, "sky", rot=FRONT, bevel=0.01)
    blob((-0.95, 0.92, z + 0.3), (1.2, 0.1, 0.9), "olive")
    blob((1.0, 0.92, z + 0.22), (1.1, 0.1, 0.8), "green")
    blob((0, 0.9, z - 0.62), (2.94, 0.1, 1.3), clay("#3d8fae", "shiny"), p=2.6)
    for x, h in ((-1.36, -0.12), (1.36, -0.2), (1.3, -0.5), (-1.3, -0.46)):
        tube([(x - 0.13, 0.82, z + h), (x, 0.82, z + h + 0.05), (x + 0.13, 0.82, z + h)], 0.022, "white")
    ring((0, 0.88, z), 1.72, 0.13, brass(), FRONT)
    rivets([(p[0], 0.74, p[1]) for p in (at(a, 1.72, z=z) for a in range(0, 360, 24))], 0.1, copper())
    seat("teal", "tan", "teal")
    lap("navy")
    ring((0, -0.02, 1.95), 0.5, 0.11, "white", (6, 0, 0))
    cast.bowtie("navy")


def scene_kinneret():
    lathe((-1.9, 0.6, 0), [(0, 0), (0.3, 0), (0.42, 0.52), (0.46, 0.52), (0.46, 0.64), (0, 0.6)], copper())
    for dx, h in ((-0.26, 1.3), (0.02, 1.75), (0.26, 1.42)):
        tube([(-1.9 + dx * 0.4, 0.6, 0.5), (-1.9 + dx * 0.8, 0.6, h * 0.7), (-1.9 + dx, 0.55, h)], 0.04, "green")
        for p in range(5):
            a = 2 * math.pi * p / 5
            blob((-1.9 + dx + 0.14 * math.cos(a), 0.46, h + 0.14 * math.sin(a)), (0.24, 0.12, 0.24), "#5b7fc7", seg=28)
        blob((-1.9 + dx, 0.38, h), (0.14, 0.1, 0.14), "yellow", seg=20)
    blob((-2.12, 0.5, 0.86), (0.4, 0.1, 0.2), "green", rot=(0, 30, 0))
    blob((-1.66, 0.5, 0.9), (0.4, 0.1, 0.2), "green", rot=(0, -30, 0))
    oil_lamp(1.94, 0.3, books(1.94, 0.3, 0.0, ("teal", "cream", "wine", "navy", "mustard")))


def look_general(f):
    # Allenby: a campaign map
    blob((0, 0.96, 2.15), (3.1, 0.1, 2.3), "cream", p=8)
    blob((-1.18, 0.9, 2.15), (0.6, 0.08, 2.16), "sky", p=5)
    tube([(1.3, 0.88, 1.2), (0.95, 0.88, 1.8), (1.32, 0.88, 2.4), (1.12, 0.88, 3.0)], 0.035, "red")
    star(1.12, 0.86, 3.02, 0.15, "red")
    for z in (0.98, 3.32):
        tube([(-1.62, 0.92, z), (1.62, 0.92, z)], 0.09, brass())
    for s in (-1, 1):
        tube([(s * 1.6, 0.92, 0.1), (s * 1.6, 0.92, 3.32)], 0.07, brass())
        blob((s * 1.6, 0.92, 3.34), (0.24,) * 3, brass(), seg=30)
    seat("olive", "brown", "olive")
    gear((0, -0.6, 0.34), 0.24, h=0.1)
    legs(KHAKI, "brown")
    cast.tie("#8d7a52")
    strap()
    belt()
    for k, c in enumerate(("red", "sky", "mustard")):
        blob((0.2 + 0.13 * k, -0.52, 1.62), (0.12, 0.07, 0.14), c, p=5, seg=24)


def scene_general():
    stone = "#d9c7a0"
    cyl((-1.98, 0.6, 0.75), 0.42, 1.5, stone, r2=0.36)
    cyl((-1.98, 0.6, 1.56), 0.46, 0.2, stone)
    for k in range(8):
        a = 2 * math.pi * k / 8 + 0.3
        blob((-1.98 + 0.4 * math.cos(a), 0.6 + 0.4 * math.sin(a), 1.76), (0.2, 0.2, 0.24), stone, p=6, seg=20)
    blob((-1.98, 0.2, 0.36), (0.32, 0.14, 0.66), "brown", p=3)
    for x, z in ((-2.12, 1.1), (-1.84, 1.1)):
        blob((x, 0.22, z), (0.09, 0.08, 0.26), "ink", seg=20)
    # a searchlight
    for dx in (-0.34, 0, 0.34):
        tube([(1.95, 0.4, 0.9), (1.95 + dx, 0.4 - 0.2 * (dx == 0), 0.05)], 0.06, "brown")
    cyl((1.95, 0.3, 1.3), 0.44, 0.5, brass(), rot=(84, 0, 14))
    cyl((1.89, 0.02, 1.33), 0.36, 0.08, clay("yellow", "glow"), rot=(84, 0, 14))
    ring((1.89, 0.03, 1.33), 0.42, 0.055, copper(), (84, 0, 14))


def look_press(f):
    # Bialik: a printing press
    posts(1.36, 3.5, brass(), 0.11, 0.28)
    blob((0, 0.72, 3.56), (3.1, 0.34, 0.3), "brown", p=6)
    cyl((0, 0.72, 3.9), 0.13, 0.6, steel())
    tube([(-0.66, 0.7, 4.16), (0.66, 0.7, 4.16)], 0.07, brass())
    for s in (-1, 1):
        blob((s * 0.68, 0.7, 4.16), (0.24,) * 3, clay("red", "shiny"), seg=30)
    gear((-1.36, 0.56, 2.7), 0.36, h=0.12)
    gear((1.36, 0.56, 3.0), 0.28, h=0.12, mat=copper())
    seat("wine", "brown", "wine")
    legs("brown", "ink")
    cast.braces("red")
    cast.tie("ink")


def scene_press():
    # letters of type, and a samovar for the guests
    for x, z, c, s, r in ((-2.1, 0.32, "tan", "א", 4), (-1.62, 0.32, "brown", "ב", -5), (-1.88, 0.92, "mustard", "ג", 7)):
        blob((x, 0.3, z), (0.56, 0.5, 0.6), c, p=8, rot=(0, r, 0))
        hebrew((x, 0.02, z), s, 0.46, "cream" if c != "mustard" else "ink")
    crate(1.95, 0.35, 0.86, 0.6, "wine", brass())
    cyl((1.95, 0.35, 0.68), 0.22, 0.12, brass())
    lathe((1.95, 0.35, 0.72), [(0, 0), (0.16, 0), (0.36, 0.3), (0.38, 0.62), (0.24, 0.8), (0.12, 0.88), (0.12, 1.0), (0, 1.0)], copper())
    for s in (-1, 1):
        tube([(1.95 + s * 0.34, 0.35, 1.12), (1.95 + s * 0.56, 0.35, 1.2), (1.95 + s * 0.36, 0.35, 1.42)], 0.04, brass())
    tube([(1.95, 0.02, 0.98), (1.95, -0.14, 0.96), (1.95, -0.16, 0.84)], 0.045, brass())
    lathe((1.95, 0.35, 1.72), [(0, 0), (0.12, 0), (0.2, 0.14), (0.12, 0.28), (0, 0.3)], "white")


def look_sleuth(f):
    # Agatha Christie: a compartment on a night train
    blob((0, 0.98, 2.1), (3.0, 0.16, 2.9), "#5a3324", p=8)
    for s in (-1, 1):
        blob((s * 1.18, 0.86, 2.86), (0.46, 0.08, 0.86), "navy", p=6)
        blob((s * 1.18, 0.84, 3.06), (0.12, 0.06, 0.12), clay("yellow", "glow"), seg=20)
        tube([(s * 1.42, 0.8, 1.76), (s * 1.42, 0.62, 1.9), (s * 1.42, 0.6, 2.02)], 0.045, brass())
        cyl((s * 1.42, 0.6, 2.16), 0.24, 0.3, clay("mustard", "glow"), r2=0.12)
    tube([(-1.5, 0.84, 3.52), (1.5, 0.84, 3.52)], 0.07, brass())
    for k in range(9):
        tube([(-1.4 + 0.35 * k, 0.84, 3.52), (-1.4 + 0.35 * k, 0.6, 3.6)], 0.035, brass())
    tube([(-1.5, 0.58, 3.62), (1.5, 0.58, 3.62)], 0.05, brass())
    blob((-0.95, 0.74, 3.78), (0.86, 0.34, 0.36), "#8a5a38", p=6)
    blob((0.9, 0.74, 3.74), (0.7, 0.36, 0.3), "teal", p=6)
    seat("wine", brass(), "wine")
    lap("#5e5043", "brown")
    blob((0, -0.58, 1.84), (0.2, 0.14, 0.24), clay("teal", "shiny"))
    cast.pearls()


def scene_sleuth():
    h = crate(1.95, 0.3, 1.0, 0.72, "#8a5a38", brass())
    typewriter(1.95, 0.25, h)
    # a clue: the poison bottle, and a clock that stopped
    cyl((-1.92, 0.5, 0.42), 0.44, 0.84, "brown")
    lathe((-2.1, 0.32, 0.84), [(0, 0), (0.2, 0), (0.22, 0.42), (0.08, 0.56), (0.08, 0.72), (0, 0.72)], clay("green", "shiny"))
    blob((-2.1, 0.12, 1.06), (0.28, 0.06, 0.26), "cream", p=6)
    text((-2.1, 0.07, 1.06), "X", 0.2, "red")
    cyl((-2.1, 0.32, 1.6), 0.08, 0.14, "tan")
    gauge((-1.68, 0.16, 1.1), 0.25, needle=-60)
    for s in (-1, 1):
        blob((-1.68 + s * 0.15, 0.2, 1.38), (0.17, 0.14, 0.14), brass(), seg=24)


def look_chemist(f):
    # Weizmann: a boiler with its own plumbing
    for s in (-1, 1):
        tube([(s * 0.9, 0.95, 1.2), (s * 1.5, 0.95, 1.6), (s * 1.5, 0.95, 2.6), (s * 1.42, 0.95, 3.3)], 0.12, copper())
        ring((s * 1.49, 0.95, 2.5), 0.13, 0.05, brass())
        blob((s * 1.42, 0.95, 3.44), (0.42, 0.4, 0.42), clay("glass", "shiny"), lump=0)
        blob((s * 1.42, 0.9, 3.38), (0.34, 0.36, 0.28), clay(("orange", "teal")[s > 0], "glow"), lump=0)
        ring((s * 1.42, 0.95, 3.26), 0.13, 0.05, brass())
    seat_boiler()
    legs("grey", "ink")
    cast.bowtie("red")


def flask(x, y, z, col, s=1.0):
    lathe((x, y, z), [(0, 0), (0.3 * s, 0), (0.32 * s, 0.07 * s), (0.1 * s, 0.48 * s), (0.1 * s, 0.7 * s), (0.14 * s, 0.74 * s), (0, 0.74 * s)], clay("glass", "glass"))
    lathe((x, y, z + 0.02), [(0, 0), (0.28 * s, 0), (0.28 * s, 0.07 * s), (0.17 * s, 0.28 * s), (0, 0.28 * s)], clay(col, "glow"))


def scene_chemist():
    lathe((-1.92, 0.6, 0), [(0, 0), (0.44, 0), (0.5, 0.4), (0.42, 0.8), (0.16, 1.0), (0.12, 1.3), (0, 1.3)], copper())
    for z in (0.16, 0.66):
        ring((-1.92, 0.6, z), 0.47, 0.045, brass())
    tube([(-1.92, 0.6, 1.24), (-1.92, 0.6, 1.72), (-2.3, 0.5, 1.6), (-2.34, 0.4, 0.5)], 0.075, brass())
    gauge((-1.92, 0.14, 0.42), 0.18, needle=50)
    crate(1.95, 0.4, 1.04, 0.7)
    flask(1.7, 0.3, 0.7, "#8be36b", 0.95)
    flask(2.2, 0.35, 0.7, "orange", 0.8)
    tube([(1.7, 0.3, 1.38), (1.78, 0.3, 1.66), (2.1, 0.3, 1.62), (2.2, 0.35, 1.28)], 0.035, clay("sky", "shiny"))
    blob((2.24, 0.3, 1.56), (0.22, 0.2, 0.2), "white", lump=0.06, seg=30)


def look_minister(f):
    # Balfour: a bench from the House of Commons
    leather = "#2f6b4f"
    blob((0, 0.94, 2.0), (2.9, 0.26, 2.7), "#5a3a28", p=6)
    blob((0, 0.8, 2.1), (2.6, 0.2, 2.3), leather, p=5)
    for s in (-1, 1):
        for z in (1.6, 2.1, 2.6, 3.0):
            blob((s * 1.16, 0.68, z), (0.1, 0.08, 0.1), brass(), seg=20)
        tube([(s * 1.36, 0.9, 0.2), (s * 1.36, 0.9, 3.2)], 0.12, "#5a3a28")
        cyl((s * 1.36, 0.9, 3.5), 0.16, 0.6, brass(), r2=0.02, bevel=0.01)
        ring((s * 1.36, 0.9, 3.24), 0.16, 0.05, brass())
    cyl((0, 0.94, 3.9), 0.2, 0.9, brass(), r2=0.02, bevel=0.01)
    seat(leather, "#5a3a28", leather)
    legs("grey", "ink")
    cast.bowtie("ink")


def scene_minister():
    # Big Ben, and the letter box
    blob((1.98, 0.55, 0.95), (0.6, 0.56, 1.9), "tan", p=8)
    for z in (0.5, 1.0, 1.5):
        blob((1.98, 0.55, z), (0.66, 0.62, 0.07), "brown", p=8)
    blob((1.98, 0.55, 2.1), (0.74, 0.7, 0.62), "tan", p=8)
    cyl((1.98, 0.18, 2.1), 0.27, 0.06, "white", rot=FRONT, bevel=0.01)
    ring((1.98, 0.17, 2.1), 0.28, 0.04, brass(), FRONT)
    tube([(1.98, 0.12, 2.1), (1.98, 0.12, 2.3)], 0.022, "ink")
    tube([(1.98, 0.12, 2.1), (2.12, 0.12, 2.05)], 0.026, "ink")
    cyl((1.98, 0.55, 2.68), 0.44, 0.56, "teal", r2=0.05, bevel=0.02)
    blob((1.98, 0.55, 3.0), (0.13, 0.13, 0.2), brass(), seg=20)
    cyl((-1.95, 0.4, 0.72), 0.38, 1.4, clay("red", "shiny"))
    cyl((-1.95, 0.4, 0.08), 0.42, 0.16, "ink")
    cyl((-1.95, 0.4, 1.48), 0.44, 0.16, clay("red", "shiny"))
    blob((-1.95, 0.4, 1.58), (0.7, 0.7, 0.22), clay("red", "shiny"))
    blob((-1.95, 0.05, 1.18), (0.4, 0.08, 0.09), "ink", p=5)
    blob((-1.9, -0.04, 1.26), (0.42, 0.05, 0.3), "white", p=8, rot=(0, 10, 0))
    blob((-1.95, 0.03, 0.76), (0.34, 0.06, 0.26), "cream", p=6)


def look_relativity(f):
    # Einstein: the time machine, a clock around his head
    cyl((0, 0.98, 2.4), 1.56, 0.1, "cream", rot=FRONT, bevel=0.02)
    cog(0, 0.94, 2.4, 1.6, brass(), 24, 0.12)
    for k in range(12):
        x, z = at(30 * k, 1.34, z=2.4)
        blob((x, 0.86, z), (0.09, 0.06, 0.26 if k % 3 == 0 else 0.15), "ink", p=5, rot=(0, 30 * k, 0), seg=20)
    for a, r, w in ((-52, 1.42, 0.05), (68, 1.2, 0.07)):
        x, z = at(a, r, z=2.4)
        tube([(0, 0.84, 2.4), (x, 0.84, z)], w, "red" if a < 0 else "ink")
    seat("navy", "brown", "navy")
    gear((0, -0.6, 0.34), 0.24, h=0.1)
    legs("#8a6d45", "brown")
    vest("teal")
    cast.tie("wine")


def scene_relativity():
    for s in (-1, 1):
        tube([(1.95 + s * 0.5, 0.5, 0.04), (1.95 + s * 0.3, 0.6, 2.0)], 0.055, "tan")
    blob((1.95, 0.46, 1.16), (1.3, 0.1, 0.94), "tan", p=8)
    blob((1.95, 0.4, 1.16), (1.16, 0.08, 0.8), "#29483f", p=8)
    text((1.95, 0.33, 1.22), "E=mc²", 0.36, "white")
    tube([(1.5, 0.34, 0.94), (2.3, 0.34, 0.92)], 0.015, "cream")
    # an orrery
    cyl((-1.92, 0.5, 0.08), 0.36, 0.16, brass(), r2=0.24)
    tube([(-1.92, 0.5, 0.1), (-1.92, 0.5, 1.4)], 0.06, brass())
    gear((-1.92, 0.42, 0.62), 0.24, h=0.1, mat=copper())
    blob((-1.92, 0.5, 1.46), (0.42,) * 3, clay("yellow", "glow"), lump=0)
    for r, tilt, a, c, d in ((0.42, 14, 200, "red", 0.15), (0.6, -10, 330, "sky", 0.2)):
        ring((-1.92, 0.5, 1.46), r, 0.022, brass(), (tilt, 0, 0))
        b = math.radians(a)
        blob((-1.92 + r * math.cos(b), 0.5 + r * math.sin(b), 1.46 + r * math.sin(b) * math.sin(math.radians(tilt))), (d,) * 3, clay(c, "shiny"), seg=28)


def look_ark(f):
    # Rav Kook: under an arch of brass pipes
    arch = [at(a, 1.46, z=2.7) for a in range(-90, 91, 18)]
    blob((0, 0.98, 1.7), (2.8, 0.1, 2.4), "navy", p=6)
    cyl((0, 0.98, 2.7), 1.42, 0.1, "navy", rot=FRONT, bevel=0.02)
    for k in range(9):
        x, z = at(-72 + 18 * k, 1.2, z=2.72)
        star(x, 0.88, z, 0.13, clay("yellow", "glow"))
    tube([(-1.46, 0.86, 0.2), (-1.46, 0.86, 1.6)] + [(x, 0.86, z) for x, z in arch] + [(1.46, 0.86, 1.6), (1.46, 0.86, 0.2)], 0.11, brass())
    for s in (-1, 1):
        for z in (0.5, 1.7, 2.6):
            ring((s * 1.46, 0.86, z), 0.12, 0.05, copper())
    blob((0, 0.86, 4.2), (0.34, 0.24, 0.26), brass())
    seat("wine", "brown", "wine")
    gear((0, -0.58, 0.34), 0.24, h=0.1)
    lap("ink")


def scene_ark():
    # a lectern with an open book, and a lamp on a pile of books
    tube([(-1.95, 0.5, 0.1), (-1.95, 0.5, 1.1)], 0.1, "brown")
    cyl((-1.95, 0.5, 0.08), 0.38, 0.14, "brown")
    ring((-1.95, 0.5, 0.6), 0.12, 0.05, brass())
    blob((-1.95, 0.4, 1.2), (0.96, 0.7, 0.1), "brown", p=7, rot=(34, 0, 0))
    for s in (-1, 1):
        blob((-1.95 + s * 0.2, 0.34, 1.29), (0.42, 0.56, 0.09), "white", p=5, rot=(34, s * -8, 0))
        for k in range(4):
            tube([(-1.95 + s * 0.08, 0.16 + 0.1 * k, 1.23 + 0.068 * k), (-1.95 + s * 0.32, 0.16 + 0.1 * k, 1.25 + 0.068 * k)], 0.012, "ink")
    oil_lamp(1.94, 0.3, books(1.94, 0.3, 0.0, ("brown", "navy", "wine", "green", "ink", "mustard"), 0.98))


def look_radium(f):
    # Marie Curie: a crown of glowing tubes
    ring((0, 0.92, 2.35), 1.28, 0.09, brass(), FRONT)
    for k in range(11):
        a = -100 + 20 * k
        (x0, z0), (x1, z1), (x2, z2) = at(a, 1.26, z=2.35), at(a, 1.52, z=2.35), at(a, 1.8, z=2.35)
        cyl((x1, 0.92, z1), 0.105, 0.5, clay("#8be36b", "glow"), rot=(0, a, 0), bevel=0.09)
        cyl((x0 * 1.03, 0.92, 2.35 + (z0 - 2.35) * 1.03), 0.13, 0.14, brass(), rot=(0, a, 0))
        blob((x2, 0.92, z2), (0.12,) * 3, brass(), seg=20)
    seat("charcoal", brass(), "charcoal")
    gauge((0, -0.58, 0.34), 0.22, needle=70)
    lap("ink", "brown")
    ring((0, -0.02, 1.95), 0.5, 0.09, "white", (6, 0, 0))
    blob((0, -0.55, 1.84), (0.17, 0.12, 0.2), clay("#8be36b", "glow"))


def scene_radium():
    crate(1.95, 0.4, 1.04, 0.62)
    flask(2.18, 0.3, 0.62, "#8be36b", 0.95)
    for k in range(3):
        cyl((1.58 + 0.17 * k, 0.3, 0.98), 0.06, 0.6, clay(("sky", "#8be36b", "orange")[k], "glow"), bevel=0.05)
    blob((1.75, 0.3, 0.92), (0.6, 0.2, 0.08), "brown", p=6)
    # her electrometer
    crate(-1.95, 0.45, 0.96, 0.8, "brown", brass())
    gauge((-1.95, 0.02, 0.44), 0.27, needle=48)
    cyl((-1.95, 0.45, 1.1), 0.3, 0.6, copper())
    for z in (0.92, 1.1, 1.28):
        ring((-1.95, 0.45, z), 0.3, 0.035, brass())
    tube([(-1.95, 0.45, 1.4), (-1.95, 0.45, 1.76)], 0.045, brass())
    blob((-1.95, 0.45, 1.84), (0.3,) * 3, steel())


def look_star(f):
    # Josephine Baker: a golden fan
    for k in range(13):
        a = -96 + 16 * k
        x, z = at(a, 1.06, z=2.3)
        blob((x, 0.92 + 0.03 * (k % 2), z), (0.44, 0.12, 1.7), (brass(), clay("teal", "shiny"))[k % 2], rot=(0, a, 0), taper=-0.45)
        x, z = at(a, 1.8, z=2.3)
        blob((x, 0.86, z), (0.17,) * 3, clay("white", "shiny") if k % 2 else clay("red", "shiny"), seg=24)
    gown = "#e9c46a"
    seat("wine", brass(), "wine")
    lap(gown, "wine", brass())
    ring((0, -0.02, 1.2), 0.58, 0.05, brass())
    cast.pearls()
    for k in range(7):
        blob((-0.6 + 0.2 * k, -1.17, 0.34 + 0.05 * abs(k - 3)), (0.1, 0.08, 0.3), brass(), seg=20)


def scene_star():
    crate(1.92, 0.4, 0.94, 0.56, "wine", brass())
    group_transform(cast._gramophone, (1.88, 0.35, 0.58), 1.5, (0, 0, 8))
    # a spotlight
    for dx in (-0.36, 0, 0.36):
        tube([(-1.95, 0.5, 0.9), (-1.95 + dx, 0.5 - 0.2 * (dx == 0), 0.05)], 0.05, "ink")
    tube([(-1.95, 0.5, 0.8), (-1.95, 0.5, 1.9)], 0.06, steel())
    cyl((-1.95, 0.42, 2.1), 0.3, 0.6, "ink", rot=(74, 0, -24), r2=0.36)
    cyl((-1.83, 0.14, 2.02), 0.3, 0.06, clay("yellow", "glow"), rot=(74, 0, -24))


def look_tramp(f):
    # Chaplin: inside the machine
    cog(-1.05, 0.95, 2.35, 0.82, brass(), 16, 0.13, 5)
    cog(1.05, 1.0, 2.75, 0.74, copper(), 14, 0.13, 5)
    cog(0.2, 1.1, 3.55, 0.6, steel(), 12, 0.11, 5)
    seat("charcoal", "brown", "charcoal")
    gear((0, -0.6, 0.34), 0.26, h=0.1)
    legs("grey", "brown")
    cast.tie("ink")
    blob((0.42, -0.42, 1.66), (0.2, 0.14, 0.2), "red", lump=0.06)


def scene_tramp():
    # a film camera, and a street lamp
    for dx in (-0.38, 0.02, 0.4):
        tube([(1.95, 0.4, 1.0), (1.95 + dx, 0.4 - 0.25 * (abs(dx) < 0.1), 0.05)], 0.055, "tan")
    blob((1.95, 0.4, 1.3), (0.78, 0.46, 0.62), "brown", p=7)
    cyl((1.86, 0.08, 1.3), 0.17, 0.3, brass(), rot=FRONT)
    cyl((1.86, -0.08, 1.3), 0.13, 0.05, clay("teal", "shiny"), rot=FRONT)
    for x, r in ((1.74, 0.27), (2.2, 0.24)):
        cyl((x, 0.4, 1.86), r, 0.18, "ink", rot=FRONT)
        cyl((x, 0.29, 1.86), r * 0.4, 0.06, brass(), rot=FRONT)
    tube([(2.34, 0.3, 1.26), (2.5, 0.26, 1.26), (2.5, 0.2, 1.08)], 0.035, steel())
    cyl((-1.95, 0.5, 0.1), 0.28, 0.2, "ink", r2=0.18)
    tube([(-1.95, 0.5, 0.1), (-1.95, 0.5, 2.1)], 0.07, "ink")
    for z in (0.7, 1.9):
        ring((-1.95, 0.5, z), 0.08, 0.04, brass())
    cyl((-1.95, 0.5, 2.36), 0.15, 0.46, clay("yellow", "glow"), r2=0.24)
    cyl((-1.95, 0.5, 2.68), 0.3, 0.2, "ink", r2=0.04)


# ---- the legends ----

def look_visionary(f):
    # Herzl: seven golden stars, as on the flag he drew
    cog(0, 1.0, 2.45, 1.5, brass(), 28, 0.11)
    ring((0, 0.96, 2.45), 1.22, 0.035, brass(), FRONT)
    for k in range(7):
        x, z = at(-90 + 30 * k, 1.5, z=2.45)
        cyl((x, 0.88, z), 0.27, 0.1, "navy", rot=FRONT)
        star(x, 0.8, z, 0.2, clay("yellow", "glow"))
    seat("navy", brass(), "navy")
    gear((0, -0.6, 0.34), 0.24, h=0.1)
    legs("grey", "ink")
    cast.bowtie("white")


def scene_visionary():
    # the steamer that will bring them, and a packed trunk
    blob((1.92, 0.3, 0.12), (1.2, 0.6, 0.22), clay("#3d8fae", "shiny"), p=4)
    blob((1.92, 0.3, 0.46), (1.24, 0.46, 0.44), "ink", p=3, taper=-0.2)
    blob((1.92, 0.3, 0.72), (0.86, 0.38, 0.2), "white", p=6)
    for x in (1.7, 2.06):
        cyl((x, 0.3, 1.04), 0.11, 0.5, "red")
        cyl((x, 0.3, 1.25), 0.12, 0.12, "ink")
    for dx, z, s in ((0.0, 1.5, 0.2), (0.12, 1.7, 0.28), (0.3, 1.9, 0.22)):
        blob((1.7 + dx, 0.3, z), (s, s, s), "white", seg=36, lump=0.05)
    for k in range(4):
        blob((1.6 + 0.2 * k, 0.05, 0.5), (0.1, 0.06, 0.1), brass(), seg=20)
    crate(-1.92, 0.4, 1.04, 0.7, "#8a5a38", brass())
    crate_top = books(-1.92, 0.4, 0.7, ("navy", "wine"), 0.76)
    cyl((-1.92, 0.4, crate_top + 0.04), 0.42, 0.07, "ink")
    cyl((-1.92, 0.4, crate_top + 0.32), 0.28, 0.52, "ink", r2=0.31)
    cyl((-1.92, 0.4, crate_top + 0.14), 0.3, 0.1, "red")


def look_lexicon(f):
    # Ben-Yehuda: a wheel of letters
    cog(0, 1.0, 2.4, 1.5, copper(), 26, 0.12)
    for k, s in enumerate("אבגדהוזחט"):
        a = 100 - 25 * k  # from right to left
        x, z = at(a, 1.5, z=2.4)
        blob((x, 0.86, z), (0.5, 0.16, 0.5), "cream", p=7, rot=(0, a * 0.3, 0), seg=40)
        hebrew((x, 0.75, z), s, 0.4, "ink", (90, -a * 0.3, 0))
    seat("brown", "tan", "brown")
    for k, c in enumerate(("wine", "navy", "green", "mustard")):
        blob((-0.6 + 0.4 * k, -0.52, 0.32), (0.34, 0.2, 0.46), c, p=6)
        blob((-0.6 + 0.4 * k, -0.63, 0.42), (0.3, 0.05, 0.05), brass(), p=5)
    legs("charcoal", "ink")
    cast.tie("mustard")


def scene_lexicon():
    # a cabinet of word cards
    blob((1.96, 0.5, 0.95), (1.0, 0.7, 1.9), "brown", p=8)
    for row in range(4):
        for s in (-1, 1):
            out = 0.26 if (row, s) == (2, -1) else 0
            blob((1.96 + s * 0.23, 0.14 - out, 0.3 + 0.44 * row), (0.4, 0.12 + out, 0.36), "tan", p=7)
            blob((1.96 + s * 0.23, 0.06 - out * 1.5, 0.3 + 0.44 * row), (0.12, 0.08, 0.07), brass(), seg=20)
            if out:
                for k in range(3):
                    blob((1.96 + s * 0.23, 0.08 - 0.1 * k, 1.38 + 0.02 * k), (0.32, 0.03, 0.3), "white", p=8)
    lathe((-1.9, 0.6, 0), [(0, 0), (0.32, 0), (0.36, 0.7), (0.3, 0.74), (0, 0.7)], copper())
    for dx, h, rot in ((-0.2, 1.4, -9), (0.07, 1.7, 2), (0.26, 1.35, 11)):
        cyl((-1.9 + dx, 0.62, h * 0.74), 0.1, h * 0.9, "cream", rot=(0, rot, 0), bevel=0.02)
    gear((-1.9, 0.2, 0.36), 0.22, h=0.08)


def look_telhai(f):
    # Trumpeldor: a wagon wheel and bales of hay
    ring((0, 0.96, 2.35), 1.5, 0.15, "brown", FRONT)
    ring((0, 0.9, 2.35), 1.62, 0.05, steel(), FRONT)
    for k in range(12):
        x, z = at(30 * k + 15, 1.46, z=2.35)
        tube([(0, 0.96, 2.35), (x, 0.96, z)], 0.075, "tan")
        rx, rz = at(30 * k, 1.5, z=2.35)
        blob((rx, 0.8, rz), (0.1,) * 3, brass(), seg=20)
    seat("mustard", "brown", "olive")
    for s in (-1, 1):
        for z in (0.2, 0.44):
            tube([(s * 0.95, -0.52, z), (s * 0.5, -0.55, z)], 0.035, "tan")
    legs(KHAKI, "brown")
    strap()
    belt()
    cast.tie("olive")


def scene_telhai():
    from looks import stone_lion
    blob((1.92, 0.35, 0.36), (1.1, 0.8, 0.72), "#8f8a84", p=5, lump=0.03)
    blob((1.92, 0.35, 0.78), (0.94, 0.68, 0.16), "#a39d94", p=6)
    group_transform(stone_lion, (1.94, 0.35, 0.84), 1.05, (0, 0, 6))
    wheat(-2.12, 0.6, 1.5)
    lathe((-1.66, 0.3, 0), [(0, 0), (0.27, 0), (0.28, 0.5), (0.14, 0.66), (0.14, 0.78), (0.2, 0.82), (0, 0.84)], steel())
    ring((-1.66, 0.3, 0.4), 0.28, 0.03, brass())


def look_nili(f):
    # Sarah Aaronsohn: the dovecote
    for k in range(9):
        a = math.radians(-80 + 20 * k)
        x = 1.5 * math.sin(a)
        tube([(x, 0.95, 0.9), (x, 0.95, 2.6), (x * 0.86, 0.95, 3.4), (x * 0.45, 0.95, 3.95), (0, 0.95, 4.1)], 0.04, brass())
    for z, r in ((1.0, 1.5), (2.5, 1.5), (3.42, 1.24)):
        tube([(-r, 0.92, z), (r, 0.92, z)], 0.06, brass())
    ring((0, 0.95, 4.24), 0.14, 0.045, brass(), FRONT)
    seat("#cfe0e6", brass(), "sky")
    gear((0, -0.6, 0.34), 0.24, h=0.1)
    lap("navy", "brown")
    ring((0, -0.02, 1.95), 0.5, 0.11, "white", (6, 0, 0))
    cast.bowtie("navy")


def scene_nili():
    # a dovecote, and the wild wheat her brother found
    tube([(1.95, 0.5, 0.05), (1.95, 0.5, 1.1)], 0.09, "brown")
    cyl((1.95, 0.5, 0.06), 0.36, 0.12, "brown")
    blob((1.95, 0.5, 1.5), (0.9, 0.7, 0.8), "white", p=7)
    lathe((1.95, 0.5, 1.88), [(0, 0), (0.72, 0), (0.72, 0.06), (0.05, 0.56), (0, 0.56)], "red", rot=(0, 0, 45), seg=4)
    for dx, dz in ((-0.2, 0.14), (0.2, 0.14), (0, -0.18)):
        cyl((1.95 + dx, 0.16, 1.5 + dz), 0.12, 0.06, "ink", rot=FRONT)
        ring((1.95 + dx, 0.14, 1.5 + dz), 0.13, 0.025, brass(), FRONT)
    blob((1.95, 0.1, 1.1), (0.94, 0.3, 0.07), "tan", p=6)
    wheat(-2.08, 0.6, 1.55)
    group_transform(cast._lantern, (-1.66, 0.2, 0.92), 1.0)


def look_sun(f):
    # Tutankhamun: a winged sun
    gold = brass()
    for s in (-1, 1):
        for row, (c, length, z) in enumerate((("navy", 1.5, 3.34), (clay("teal", "shiny"), 1.24, 3.1), (gold, 1.0, 2.86))):
            for k in range(5):
                x = s * (0.75 + 0.27 * k * length / 1.24)
                blob((x, 0.92 - 0.06 * row, z - 0.05 * k * k * 0.5), (0.34, 0.1, 0.72), c if k % 2 or row == 2 else gold, rot=(0, s * -(8 + 7 * k), 0), seg=36)
        tube([(s * 0.3, 0.8, 3.72), (s * 1.1, 0.8, 3.74), (s * 2.0, 0.8, 3.46)], 0.09, gold)
    cyl((0, 0.8, 3.95), 0.36, 0.14, clay("red", "shiny"), rot=FRONT)
    ring((0, 0.76, 3.95), 0.37, 0.06, gold, FRONT)
    posts(1.3, 2.7, gold, 0.1, 0.3)
    seat("navy", gold, gold)
    for k in range(5):
        blob((-0.6 + 0.3 * k, -0.52, 0.32), (0.2, 0.12, 0.34), ("navy", clay("teal", "shiny"), clay("red", "shiny"))[k % 3], p=4)
    lap("white", "tan", gold)
    for k, m in enumerate((gold, "navy", gold, "teal")):
        ring((0, -0.02, 1.96 - 0.12 * k), 0.52 + 0.07 * k, 0.085, m, (10, 0, 0))
    blob((0, -1.17, 0.68), (0.3, 0.1, 0.7), "navy", p=4)


def scene_sun():
    # a pyramid that opens like a machine, and a temple cat
    lathe((1.92, 0.5, 0), [(0, 0), (0.86, 0), (0.86, 0.05), (0.02, 1.36), (0, 1.36)], "#dcb878", rot=(0, 0, 38), seg=4)
    lathe((1.92, 0.5, 0.99), [(0, 0), (0.27, 0), (0.02, 0.42), (0, 0.42)], brass(), rot=(0, 0, 38), seg=4)
    gear((1.86, -0.08, 0.36), 0.25, h=0.1)
    cat = clay("ink", "shiny")
    blob((-1.92, 0.4, 0.16), (0.8, 0.7, 0.32), brass(), p=6)
    blob((-1.92, 0.44, 0.68), (0.5, 0.5, 0.82), cat, taper=0.35)
    for s in (-1, 1):
        blob((-1.92 + s * 0.12, 0.2, 0.5), (0.15, 0.17, 0.5), cat, p=2.6)
        cyl((-1.92 + s * 0.13, 0.36, 1.46), 0.09, 0.26, cat, r2=0.01, bevel=0.01)
        blob((-1.92 + s * 0.1, 0.13, 1.22), (0.08, 0.05, 0.09), clay("yellow", "glow"), seg=20)
    blob((-1.92, 0.34, 1.2), (0.44, 0.42, 0.4), cat)
    ring((-1.92, 0.38, 0.99), 0.17, 0.05, brass())


def look_castle(f):
    # Kafka: an office with no end, and pages that will not burn
    blob((0, 1.0, 1.9), (2.9, 0.24, 3.0), "charcoal", p=8)
    for row in range(5):
        for s in (-1, 1):
            blob((s * 1.12, 0.84, 0.86 + 0.52 * row), (0.5, 0.12, 0.42), "#6b625b", p=7)
            blob((s * 1.12, 0.76, 0.86 + 0.52 * row), (0.17, 0.08, 0.07), brass(), seg=20)
    for k, (a, r, turn) in enumerate(((-78, 1.75, 20), (-52, 1.8, -14), (-26, 1.62, 28), (4, 1.6, -10), (30, 1.7, 16), (56, 1.85, -24))):
        x, z = at(a, r, z=2.4)
        blob((x, 0.6 - 0.05 * (k % 2), z), (0.42, 0.04, 0.54), "white", p=8, rot=(12 * (-1) ** k, turn, 0), seg=40)
        for n in range(3):
            c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
            u = 0.12 - 0.12 * n
            tube([(x - 0.12 * c + u * s, 0.52, z + 0.12 * s + u * c), (x + 0.12 * c + u * s, 0.52, z - 0.12 * s + u * c)], 0.013, "ink")
    seat("ink", "charcoal", "ink")
    gear((0, -0.6, 0.34), 0.24, h=0.1)
    legs("grey", "ink")
    cast.bowtie("red")


def scene_castle():
    # the fire that was never lit under his papers
    for a in (100, 220, 340):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        tube([(1.95 + 0.3 * c, 0.4 + 0.3 * s, 0.7), (1.95 + 0.42 * c, 0.4 + 0.42 * s, 0.04)], 0.055, "ink")
    lathe((1.95, 0.4, 0.6), [(0, 0), (0.24, 0.02), (0.46, 0.3), (0.5, 0.3), (0.5, 0.38), (0, 0.32)], copper())
    for dx, h, c in ((-0.22, 0.6, "orange"), (0.2, 0.7, "orange"), (0, 0.95, "yellow"), (-0.06, 0.6, "red")):
        blob((1.95 + dx, 0.36 - 0.1 * (c == "red"), 0.9 + h / 2), (0.36, 0.26, h), clay(c, "glow"), taper=0.8, seg=36)
    blob((2.22, 0.06, 1.02), (0.4, 0.05, 0.44), "white", p=8, rot=(0, 24, 0))
    blob((1.62, 0.04, 1.0), (0.38, 0.05, 0.4), "cream", p=8, rot=(0, -20, 0))
    # a very tall door, a little open
    blob((-1.95, 0.7, 1.2), (0.96, 0.16, 2.4), "brown", p=9)
    blob((-1.86, 0.62, 1.14), (0.72, 0.1, 2.2), clay("yellow", "glow"), p=9)
    blob((-2.02, 0.52, 1.14), (0.6, 0.1, 2.2), "#5a3a28", p=9)
    for z in (0.66, 1.6):
        blob((-2.02, 0.46, z), (0.38, 0.05, 0.7), "brown", p=8)
    blob((-1.8, 0.44, 1.12), (0.1,) * 3, brass(), seg=20)


def look_stage(f):
    # Hanna Rovina: the curtain opens
    for s in (-1, 1):
        for k in range(5):
            x = s * (0.72 + 0.24 * k)
            blob((x, 0.96 + 0.05 * (k % 2), 2.2 - 0.05 * k), (0.34, 0.24, 3.2), ("red", "wine")[k % 2], p=3, rot=(0, s * (7 - k), 0), seg=40)
        ring((s * 1.34, 0.78, 1.5), 0.36, 0.06, brass(), (70, 0, 0))
    for k in range(7):
        x = -1.5 + 0.5 * k
        blob((x, 0.82, 3.72 - 0.05 * (k % 2)), (0.66, 0.24, 0.62), ("wine", "red")[k % 2], p=2.3, seg=40)
        blob((x, 0.72, 3.38 - 0.05 * (k % 2)), (0.13,) * 3, brass(), seg=20)
    tube([(-1.95, 0.84, 4.02), (1.95, 0.84, 4.02)], 0.1, brass())
    for s in (-1, 1):
        blob((s * 1.98, 0.84, 4.02), (0.3,) * 3, brass(), seg=30)
    seat("wine", brass(), "wine")
    gear((0, -0.6, 0.34), 0.24, h=0.1)
    lap("white", "cream")
    ring((0, -0.02, 1.95), 0.5, 0.09, "cream", (6, 0, 0))


def scene_stage():
    # a playbill of the theatre, and the trunk of the wandering players
    for dx in (-0.42, 0.42):
        tube([(1.95 + dx, 0.5, 0.04), (1.95 + dx * 0.6, 0.56, 2.2)], 0.055, "brown")
    blob((1.95, 0.46, 1.3), (1.04, 0.1, 1.3), "cream", p=9)
    hebrew((1.98, 0.38, 1.62), "הבימה"[::-1], 0.34, "ink")
    tube([(1.56, 0.37, 1.42), (2.34, 0.37, 1.42)], 0.025, "red")
    for k in range(3):
        tube([(1.66, 0.37, 1.22 - 0.17 * k), (2.24, 0.37, 1.22 - 0.17 * k)], 0.018, "ink")
    for k in range(4):
        cyl((1.5 + 0.3 * k, 0.0, 0.14), 0.13, 0.2, brass(), r2=0.1)
        blob((1.5 + 0.3 * k, 0.0, 0.3), (0.2, 0.2, 0.2), clay("yellow", "glow"), seg=24)
    crate(-1.93, 0.4, 1.1, 0.66, "#8a5a38", brass())
    group_transform(cast._mask, (-1.9, 0.3, 0.72), 1.3, (0, 0, -8))


def look_hadassah(f):
    # Henrietta Szold: a red star of David, as on the nurses' caps
    cog(0, 1.0, 2.45, 1.5, brass(), 26, 0.12)
    cyl((0, 0.98, 2.45), 1.42, 0.08, "white", rot=FRONT, bevel=0.01)
    for turn in (0, 180):
        p = [at(turn + 120 * k, 1.34, z=2.45) for k in range(3)]
        for k in range(3):
            (x0, z0), (x1, z1) = p[k], p[(k + 1) % 3]
            tube([(x0, 0.88, z0), (x1, 0.88, z1)], 0.09, clay("red", "shiny"))
    seat("teal", brass(), "teal")
    gauge((0, -0.58, 0.34), 0.22, needle=40)
    lap("#7d6a55", "brown")
    blob((0, -0.58, 1.84), (0.2, 0.14, 0.24), clay("red", "shiny"))


def scene_hadassah():
    # a medicine cabinet, and milk for the babies of Jerusalem
    blob((1.95, 0.5, 0.9), (1.06, 0.6, 1.8), "white", p=9)
    blob((1.95, 0.22, 0.9), (0.9, 0.1, 1.6), "#cfe0e6", p=9)
    for row, cols in enumerate((("teal", "orange", "green"), ("wine", "sky", "mustard"), ("green", "red", "teal"))):
        z = 0.26 + 0.5 * row
        blob((1.95, 0.16, z - 0.06), (0.9, 0.2, 0.05), "tan", p=7)
        for k, c in enumerate(cols):
            cyl((1.68 + 0.27 * k, 0.12, z + 0.12), 0.1, 0.26, clay(c, "shiny"))
            cyl((1.68 + 0.27 * k, 0.12, z + 0.29), 0.05, 0.1, "cream")
    star(1.95, 0.4, 2.06, 0.26, clay("red", "shiny"))
    lathe((-2.02, 0.5, 0), [(0, 0), (0.36, 0), (0.37, 0.72), (0.19, 0.96), (0.19, 1.14), (0.26, 1.2), (0, 1.22)], steel())
    for z in (0.16, 0.62):
        ring((-2.02, 0.5, z), 0.37, 0.03, brass())
    for dx, h in ((-0.1, 0.62), (0.26, 0.54)):
        lathe((-1.62 + dx, 0.1, 0), [(0, 0), (0.15, 0), (0.16, h * 0.6), (0.07, h * 0.82), (0.08, h), (0, h)], clay("white", "shiny"))
        blob((-1.62 + dx, 0.1, h + 0.05), (0.13, 0.13, 0.16), "orange", seg=24)


def look_megillah(f):
    # Queen Esther: an open scroll
    blob((0, 0.98, 2.35), (2.7, 0.1, 2.5), "cream", p=9)
    for s in (-1, 1):
        cyl((s * 1.42, 0.92, 2.35), 0.2, 2.7, "#e6d3a8")
        for z in (0.92, 3.78):
            cyl((s * 1.42, 0.92, z), 0.27, 0.14, brass())
            blob((s * 1.42, 0.92, z + (0.24 if z > 2 else -0.24)), (0.2, 0.2, 0.34), brass(), seg=28)
    for row in range(8):
        for s in (-1, 1):
            w = 0.5 if (row + s) % 3 else 0.4
            tube([(s * 0.7 - w / 2, 0.9, 3.36 - 0.27 * row), (s * 0.7 + w / 2, 0.9, 3.36 - 0.27 * row)], 0.025, "ink")
    seat("#6f3f8f", brass(), "#6f3f8f")
    gear((0, -0.6, 0.34), 0.24, h=0.1)
    lap("#8f5bb0", "wine", brass())
    ring((0, -0.02, 1.2), 0.58, 0.05, brass())
    cast.pearls()


def scene_megillah():
    # a rattle as big as a machine, and a tray of oznei haman
    tube([(1.9, 0.4, 0.05), (1.9, 0.4, 1.3)], 0.1, "brown")
    cyl((1.9, 0.4, 0.06), 0.36, 0.12, "brown")
    blob((1.95, 0.4, 1.5), (1.1, 0.4, 0.52), "red", p=7)
    gear((1.56, 0.12, 1.5), 0.27, h=0.1)
    blob((2.24, 0.16, 1.5), (0.34, 0.1, 0.34), "yellow", p=7)
    tube([(1.56, 0.1, 1.5), (1.56, -0.02, 1.5), (1.34, -0.02, 1.74)], 0.045, brass())
    crate(-1.93, 0.4, 1.0, 0.7, "#6f3f8f", brass())
    cyl((-1.93, 0.36, 0.76), 0.56, 0.07, brass())
    for x, y, z in ((-2.2, 0.3, 0.88), (-1.9, 0.18, 0.88), (-1.64, 0.34, 0.88), (-2.05, 0.4, 1.06), (-1.78, 0.38, 1.06)):
        lathe((x, y, z - 0.06), [(0, 0), (0.24, 0), (0.22, 0.13), (0, 0.13)], "#d9a25a", rot=(8, 0, 20), seg=3)
        blob((x, y - 0.02, z + 0.06), (0.16, 0.14, 0.08), "ink", seg=24)


def look_laurel(f):
    # Max Nordau: a wreath for the man of "muscular Judaism"
    ring((0, 0.96, 2.5), 1.42, 0.07, brass(), FRONT)
    for s in (-1, 1):
        for k in range(10):
            a = s * (168 - 16.5 * k)
            for r, lean in ((1.28, 26), (1.58, -26)):
                x, z = at(a, r, z=2.5)
                blob((x, 0.88, z), (0.2, 0.1, 0.5), ("green", "olive")[k % 2], rot=(0, a + s * (lean - 180), 0), seg=32)
    for s in (-1, 1):
        blob((s * 0.22, 0.8, 1.08), (0.44, 0.16, 0.3), "#2f62a8", rot=(0, s * -18, 0))
    seat("navy", "brown", "navy")
    gear((0, -0.6, 0.34), 0.24, h=0.1)
    legs("charcoal", "ink")
    vest("wine")
    cast.bowtie("ink")


def scene_laurel():
    # his dumbbells, his doctor's bag, and his books
    for z, r in ((0.3, 0.3), (0.86, 0.24)):
        tube([(1.5, 0.34, z), (2.4, 0.34, z)], 0.07, steel())
        for x in (1.52, 2.38):
            blob((x, 0.34, z), (2 * r,) * 3, clay("ink", "shiny"))
    for x in (1.95,):
        blob((x, 0.4, 0.58), (0.9, 0.5, 0.08), "brown", p=6)
    top = books(-1.94, 0.36, 0.0, ("wine", "navy", "olive", "brown"), 1.02)
    blob((-1.94, 0.3, top + 0.28), (0.9, 0.44, 0.54), "#5a3a28", p=4)
    tube([(-2.16, 0.3, top + 0.52), (-2.06, 0.3, top + 0.74), (-1.82, 0.3, top + 0.74), (-1.72, 0.3, top + 0.52)], 0.045, "ink")
    blob((-1.94, 0.06, top + 0.48), (0.2, 0.08, 0.12), brass(), p=5)


# coat colour, torso() options, trousers for everyone, details: as in rare.OUTFITS
_PLAIN, _SHIRT = dict(lapels=False, buttons=False, legs=None), dict(shirt="white", legs=None, buttons=False)
OUTFITS = {name: (coat, opts, True, globals()["look_" + name]) for name, coat, opts in (
    ("kinneret", "#cfe0e6", _PLAIN), ("general", KHAKI, dict(shirt="cream", legs=None)), ("press", "white", _PLAIN), ("sleuth", "#7d6a55", _SHIRT),
    ("chemist", "ink", dict(shirt="white", legs=None)), ("minister", "charcoal", _SHIRT), ("relativity", "#8a6d45", _SHIRT), ("ark", "ink", _SHIRT),
    ("radium", "ink", _PLAIN), ("star", "#e9c46a", _PLAIN), ("tramp", "ink", dict(shirt="white", legs=None)), ("visionary", "ink", dict(shirt="white", legs=None)),
    ("lexicon", "navy", _SHIRT), ("telhai", "#8b8a68", dict(shirt="cream", legs=None)), ("nili", "#cfe0e6", _PLAIN), ("sun", "cream", _PLAIN), ("castle", "ink", dict(shirt="white", legs=None)),
    ("stage", "white", _PLAIN), ("hadassah", "#7d6a55", _SHIRT), ("megillah", "#8f5bb0", _PLAIN), ("laurel", "ink", dict(shirt="white", legs=None)))}
SCENES = {k[6:]: v for k, v in globals().items() if k.startswith("scene_")}
