"""Doll parts for the game. Every doll shares one skeleton, so any outfit, hat or item fits any face.

Dolls face -Y, feet at z=0, head centre at z=HEAD_Z. "L" is the doll's hand on the left of the picture.
"""
import math

from mathutils import Vector

from clay import blob, clay, cyl, group_transform, lathe, ring, text, tube
from steam import belt, brass, gauge, gear, rivets, steel, strap

HEAD_Z = 2.75
Z = HEAD_Z

# ---- faces: the four dolls to choose from ----

BASES = {
    "a": dict(skin="skin3", hair="curls", color="ink", female=False),
    "b": dict(skin="skin1", hair="long", color="orange", female=True),
    "c": dict(skin="skin1", hair="wave", color="brown", female=False),
    "d": dict(skin="skin4", hair="bob", color="ink", female=True),
}


def skull(skin):
    blob((0, 0, Z), (2.05, 1.75, 1.66), skin, p=3.1, lump=0.006)
    for s in (-1, 1):
        blob((s * 1.03, 0.05, Z - 0.12), (0.2, 0.34, 0.4), skin)


def face(skin, brow, lashes):
    skull(skin)
    for s in (-1, 1):
        blob((s * 0.5, -0.83, Z - 0.1), (0.36, 0.2, 0.38), clay("ink", "shiny"), lump=0)
        blob((s * 0.5 - 0.07, -0.93, Z - 0.01), (0.08, 0.04, 0.09), clay("white", "glow"), seg=24, lump=0)
        tube([(s * 0.72, -0.82, Z + 0.2), (s * 0.5, -0.88, Z + 0.3), (s * 0.28, -0.88, Z + 0.29)], 0.038, brow)
        blob((s * 0.76, -0.79, Z - 0.38), (0.3, 0.08, 0.2), "pink", rot=(0, 0, s * 18))
        if lashes:
            for k in (0, 1):
                tube([(s * 0.65, -0.87, Z - 0.02 + k * 0.07), (s * (0.78 - k * 0.03), -0.85, Z + 0.02 + k * 0.09)], 0.02, "ink")
    blob((0, -0.9, Z - 0.24), (0.2, 0.2, 0.17), skin)
    tube([(-0.2, -0.85, Z - 0.42), (0, -0.87, Z - 0.53), (0.2, -0.85, Z - 0.42)], 0.03, "wine")


def hair(style, col):
    if style in ("bob", "wave", "long"):
        blob((0, 0.2, Z + 0.2), (2.2, 1.72, 1.62), col, p=3)
    if style == "wave":
        for i, x in enumerate((-0.78, -0.3, 0.2, 0.68)):
            blob((x, -0.62, Z + 0.7 + 0.06 * (i % 2)), (0.68, 0.62, 0.48), col, rot=(0, 20, 0))
        for s in (-1, 1):
            blob((s * 1.03, -0.3, Z + 0.1), (0.24, 0.42, 0.72), col, p=2.6)
    if style == "bob":
        blob((0, 0.2, Z - 0.15), (2.34, 1.5, 1.5), col, p=3.4)
        for s in (-1, 1):
            blob((s * 1.02, -0.4, Z - 0.16), (0.36, 0.72, 1.36), col, p=3, rot=(0, s * -4, 0))
            tube([(s * 1.02, -0.68, Z - 0.62), (s, -0.86, Z - 0.72), (s * 0.84, -0.9, Z - 0.62)], 0.09, col, taper=[1.2, 1, 0.4])
        blob((0, -0.68, Z + 0.6), (1.95, 0.5, 0.48), col, p=3.4)
    if style == "long":
        for s in (-1, 1):
            blob((s * 0.52, -0.64, Z + 0.64), (1.15, 0.54, 0.42), col, rot=(0, s * 20, 0))
            for k in range(5):
                blob((s * (1.08 - 0.02 * k), -0.28 - 0.04 * k, Z - 0.05 - k * 0.3), (0.42 - k * 0.03, 0.42 - k * 0.03, 0.42), col)
            blob((s, -0.44, Z - 1.42), (0.26, 0.26, 0.16), "red")
    if style == "curls":
        blob((0, 0.2, Z + 0.18), (2.1, 1.7, 1.55), col, p=3)
        for k in range(26):
            a, r = k * 2.4, 0.14 + 0.19 * math.sqrt(k)
            x, y = r * math.cos(a), r * math.sin(a)
            blob((x * 1.05, y * 0.8 + 0.02, Z + 0.86 - 0.24 * r * r), (0.52, 0.5, 0.44), col, seg=40)
        for s in (-1, 1):
            for k in range(2):
                blob((s * 1.06, -0.26 + 0.12 * k, Z + 0.35 - k * 0.3), (0.4, 0.42, 0.42), col, seg=40)


def head(b):
    v = BASES[b]
    face(v["skin"], "ink" if v["color"] == "ink" else "brown", v["female"])
    hair(v["hair"], v["color"])


def lids(b):
    for s in (-1, 1):
        blob((s * 0.5, -0.84, Z - 0.1), (0.44, 0.24, 0.46), BASES[b]["skin"], lump=0)
        tube([(s * 0.5 - 0.17, -0.94, Z - 0.13), (s * 0.5, -0.98, Z - 0.19), (s * 0.5 + 0.17, -0.94, Z - 0.13)], 0.028, "ink")


# ---- arms ----

L_DOWN, R_DOWN, R_UP = (-1, 26, 8), (1, 26, 8), (1, 97, 36)


def _arm(pose):
    s, out, fwd = pose
    o, f = math.radians(out), math.radians(fwd)
    return Vector((s * 0.55, -0.02, 1.8)), Vector((s * math.sin(o), -math.sin(f) * math.cos(min(o, 1.2)), -math.cos(o) * math.cos(f))).normalized()


def hand_at(pose):
    sh, d = _arm(pose)
    return tuple(sh + d * 1.08)


def sleeve(pose, coat):
    sh, d = _arm(pose)
    tube([tuple(sh), tuple(sh + d * 0.46 + Vector((0, 0.03, 0))), tuple(sh + d * 0.92)], 0.2, coat, taper=[1, 1.02, 0.95])
    turn = [math.degrees(a) for a in d.to_track_quat("Z", "Y").to_euler()]
    cyl(tuple(sh + d * 0.86), 0.235, 0.2, brass(), rot=turn, bevel=0.05)


def hand(pose, skin):
    blob(hand_at(pose), (0.36, 0.36, 0.38), skin)


# ---- outfits: name -> (colours, details) ----

def torso(coat, shirt="white", legs="charcoal", shoes="ink", skirt=None, lapels=True, buttons=True):
    for s in (-1, 1) if legs else ():
        blob((s * 0.31, 0, 0.45), (0.48, 0.5, 0.95), legs, p=3)
        blob((s * 0.33, -0.12, 0.13), (0.54, 0.8, 0.3), shoes, p=3)
        blob((s * 0.33, -0.44, 0.23), (0.2, 0.1, 0.12), brass(), p=4)
    if skirt:
        lathe((0, 0, 0.46), [(0, 0), (0.86, 0), (0.9, 0.06), (0.62, 0.75), (0.5, 0.95), (0, 1.0)], skirt)
    blob((0, 0, 1.4), (1.22, 0.92, 1.28), coat, p=3.2, taper=0.22)
    if lapels:
        blob((0, -0.36, 1.62), (0.5, 0.26, 0.66), shirt, p=3)
        for s in (-1, 1):
            tube([(s * 0.1, -0.5, 1.28), (s * 0.24, -0.5, 1.58), (s * 0.3, -0.4, 1.92)], 0.075, coat, taper=[0.6, 1.1, 1])
    if buttons:
        for z in (1.18, 0.98):
            blob((0, -0.47, z), (0.11, 0.07, 0.11), brass(), seg=24)


def bowtie(col):
    for s in (-1, 1):
        blob((s * 0.19, -0.56, 1.86), (0.32, 0.18, 0.26), col, p=2.6, rot=(0, s * -12, 0))
    blob((0, -0.6, 1.86), (0.15, 0.16, 0.17), col)


def tie(col):
    blob((0, -0.54, 1.86), (0.17, 0.14, 0.15), col)
    tube([(0, -0.54, 1.82), (0, -0.56, 1.6), (0, -0.54, 1.36)], 0.085, col, taper=[0.7, 1, 1.2])


def neckcloth(col, tail=False):
    ring((0, -0.02, 1.98), 0.52, 0.17, col, (6, 0, 0))
    if tail:
        tube([(0.24, -0.52, 1.92), (0.32, -0.62, 1.55), (0.3, -0.58, 1.2)], 0.14, col)


def apron(col, z=1.2):
    blob((0, -0.42, z), (0.94, 0.2, 0.95), col, p=4)
    for s in (-1, 1):
        tube([(s * 0.3, -0.48, z + 0.4), (s * 0.34, -0.36, 1.92)], 0.055, col)


def braces(col):
    for s in (-1, 1):
        tube([(s * 0.3, -0.42, 0.98), (s * 0.33, -0.48, 1.4), (s * 0.3, -0.34, 1.9)], 0.06, col)


def pearls():
    for k in range(9):
        a = math.pi * (k + 0.5) / 9
        blob((-0.42 * math.cos(a), -0.53, 1.88 - 0.33 * math.sin(a)), (0.13, 0.13, 0.13), clay("white", "shiny"), seg=24)


def cape(col):
    blob((0, 0.24, 1.2), (1.75, 0.62, 1.75), col, p=3, taper=0.35)
    ring((0, -0.02, 1.98), 0.54, 0.15, "white", (6, 0, 0))


def sailor_collar():
    blob((0, -0.12, 1.86), (1.16, 0.84, 0.24), "navy", p=3)
    for s in (-1, 1):
        tube([(s * 0.44, -0.44, 1.86), (s * 0.2, -0.58, 1.6), (0, -0.56, 1.38)], 0.085, "navy")
    blob((0, -0.62, 1.4), (0.24, 0.16, 0.2), "red")


def paint_spots():
    for x, z, c, s in ((-0.3, 1.5, "red", 0.17), (0.26, 1.22, "yellow", 0.2), (-0.12, 1.12, "green", 0.14), (0.34, 1.56, "orange", 0.12), (0.02, 1.4, "white", 0.12)):
        blob((x, -0.45 - 0.05 * (1.8 - z), z), (s, 0.09, s * 0.9), c, seg=30, lump=0.06)


# coat colour, torso() options, trousers for everyone?, extra details
OUTFITS = {
    "plain": ("sky", dict(lapels=False, buttons=False, legs="tan", shoes="brown"), True, lambda f: None),
    "guard": ("olive", dict(lapels=False, legs="tan", shoes="brown"), True, lambda f: (strap(), belt())),
    "pioneer": ("white", dict(lapels=False, buttons=False, legs="navy", shoes="brown"), True, lambda f: (belt(), neckcloth("red"))),
    "grower": ("cream", dict(lapels=False, buttons=False, legs="green", shoes="brown"), False, lambda f: apron("green")),
    "digger": ("tan", dict(shirt="cream", legs="brown", shoes="brown"), True, lambda f: (belt(), neckcloth("cream"))),
    "editor": ("white", dict(lapels=False, buttons=False, legs="brown"), False, lambda f: (braces("red"), tie("ink"))),
    "gazoz": ("sky", dict(lapels=False, buttons=False, legs="navy"), False, lambda f: (apron("white"), bowtie("red"), gauge((0, -0.56, 1.34), 0.19))),
    "architect": ("teal", dict(shirt="cream", legs="cream"), False, lambda f: bowtie("mustard")),
    "poet": ("charcoal", dict(shirt="white", legs="charcoal"), False, lambda f: neckcloth("wine", tail=True)),
    "pilot": ("brown", dict(lapels=False, legs="tan", shoes="ink"), True, lambda f: (belt(), neckcloth("white", tail=True))),
    "diplomat": ("ink", dict(shirt="white", legs="grey"), False, lambda f: bowtie("red")),
    "agent": ("tan", dict(shirt="white", legs="charcoal"), True, lambda f: (belt(), tie("ink"))),
    "explorer": ("red", dict(lapels=False, legs="navy", shoes="brown"), True, lambda f: (belt(), ring((0, -0.02, 1.98), 0.55, 0.2, "white", (6, 0, 0)))),
    "actor": ("wine", dict(shirt="cream", legs="ink"), False, lambda f: cape("wine")),
    "dancer": ("mustard", dict(shirt="cream", legs="cream"), False, lambda f: pearls() if f else bowtie("wine")),
    "scholar": ("navy", dict(shirt="white", legs="charcoal"), False, lambda f: tie("mustard")),
    "seer": ("lilac", dict(lapels=False, buttons=False, legs="lilac", shoes="ink"), False, lambda f: (cape("lilac"), gear((0, -0.56, 1.5), 0.2))),
    "sailor": ("white", dict(lapels=False, buttons=False, legs="navy"), True, lambda f: sailor_collar()),
    "worker": ("grey", dict(lapels=False, buttons=False, legs="#456a94", shoes="brown"), True,
               lambda f: (apron("#456a94", 1.22), rivets([(-0.3, -0.53, 1.6), (0.3, -0.53, 1.6)], 0.11), neckcloth("red"))),
    "printer": ("cream", dict(lapels=False, buttons=False, legs="charcoal"), False, lambda f: (apron("ink"), tie("wine"))),
    "painter": ("sky", dict(lapels=False, buttons=False, legs="tan", shoes="brown"), False, lambda f: (paint_spots(), bowtie("red"))),
    "smith": ("charcoal", dict(lapels=False, buttons=False, legs="grey"), True, lambda f: (apron("brown", 1.16), belt(1.02))),
    "cobbler": ("mustard", dict(lapels=False, buttons=False, legs="brown"), False, lambda f: (braces("brown"), apron("tan", 1.08))),
}


def outfit(name, female):
    coat, opts, trousers, extra = OUTFITS[name]
    opts = dict(opts)
    if female and not trousers:
        opts["skirt"] = opts["legs"] if opts["legs"] not in ("cream", "charcoal", "grey") else coat
        opts["legs"] = "cream" if opts["legs"] != "cream" else "tan"
        opts["buttons"] = False
    torso(coat, **opts)
    extra(female)


# ---- hats ----

def hat_brimmed(col, band, r=1.42):
    z = Z + 0.74
    lathe((0, 0.05, z), [(0, 0), (r, -0.05), (r + 0.03, 0.04), (1.0, 0.13), (0.86, 0.62), (0.55, 0.74), (0, 0.68)], col, rot=(-4, 0, 0))
    ring((0, 0.05, z + 0.2), 0.95, 0.09, band, (-4, 0, 0))


def hat_guard():
    hat_brimmed("brown", "tan")
    gear((-0.5, -0.94, Z + 0.98), 0.2, rot=(84, 0, -18))


def hat_pioneer():
    blob((0, 0.08, Z + 0.72), (2.44, 2.12, 1.0), "white", p=2.6)
    blob((0, -0.98, Z + 0.46), (1.5, 0.5, 0.16), "white", p=2.4, rot=(18, 0, 0))


def hat_grower():
    z = Z + 0.72
    lathe((0, 0.06, z), [(0, 0), (1.6, -0.06), (1.63, 0.02), (1.02, 0.12), (0.9, 0.58), (0.55, 0.76), (0, 0.8)], "yellow")
    ring((0, 0.06, z + 0.17), 1.0, 0.09, "green")
    blob((0.66, -0.78, z + 0.24), (0.34, 0.3, 0.34), "orange")
    blob((0.9, -0.62, z + 0.38), (0.3, 0.1, 0.18), "green", rot=(0, -30, 30))


def hat_digger():
    z = Z + 0.66
    blob((0, 0.05, z + 0.24), (2.36, 2.1, 1.3), "cream", p=2.3)
    lathe((0, 0.05, z), [(0.9, 0.05), (1.44, -0.1), (1.46, -0.02), (1.0, 0.16)], "cream", rot=(-3, 0, 0))
    ring((0, 0.05, z + 0.12), 1.13, 0.08, "tan", (-3, 0, 0))
    cyl((0, 0.05, z + 0.9), 0.12, 0.12, "tan")


def hat_editor():
    ring((0, 0.04, Z + 0.52), 1.1, 0.11, "ink")
    blob((0, -1.02, Z + 0.48), (1.8, 0.95, 0.14), clay("green", "shiny"), p=2.6, rot=(14, 0, 0))


def hat_gazoz():
    z = Z + 0.94
    blob((0, 0.02, z), (1.9, 1.3, 0.62), "white", p=3.2)
    blob((0, -0.02, z - 0.16), (2.02, 1.42, 0.3), "red", p=3.2)


def hat_architect():
    z = Z + 0.76
    cyl((0, 0.05, z), 1.3, 0.12, "cream")
    cyl((0, 0.05, z + 0.28), 0.95, 0.52, "cream", bevel=0.08)
    cyl((0, 0.05, z + 0.17), 0.98, 0.2, "teal")


def hat_poet():
    blob((0.14, 0.04, Z + 0.86), (2.5, 2.15, 0.66), "wine", p=2.2, rot=(0, 8, 0))
    ring((0, 0.02, Z + 0.66), 1.04, 0.09, "wine")
    tube([(0.1, 0.02, Z + 1.14), (0.12, 0.02, Z + 1.34)], 0.06, "wine")


def hat_pilot():
    blob((0, 0.3, Z + 0.32), (2.42, 1.86, 1.74), "brown", p=3)
    for s in (-1, 1):
        blob((s * 1.12, -0.14, Z - 0.22), (0.36, 0.78, 0.98), "brown", p=2.8)
        cyl((s * 0.46, -0.9, Z + 0.72), 0.37, 0.3, "ink", rot=(78, 0, 0), bevel=0.08)
        ring((s * 0.46, -1.05, Z + 0.75), 0.28, 0.065, brass(), (78, 0, 0))
        cyl((s * 0.46, -1.04, Z + 0.75), 0.26, 0.08, clay("teal", "shiny"), rot=(78, 0, 0))
    blob((0, -0.98, Z + 0.72), (0.3, 0.2, 0.14), "ink")


def hat_diplomat():
    z = Z + 0.78
    cyl((0, 0.05, z), 1.3, 0.12, "ink")
    cyl((0, 0.05, z + 0.6), 0.92, 1.16, "ink", r2=0.98, bevel=0.08)
    cyl((0, 0.05, z + 0.18), 0.95, 0.24, "red")


def hat_agent():
    hat_brimmed("charcoal", "ink", 1.36)
    blob((0, -0.35, Z + 1.42), (0.5, 0.9, 0.2), "ink")


def hat_explorer():
    for k in range(17):
        a = math.radians(-52 + k * 17.75)
        blob((1.17 * math.cos(a), -0.3, Z + 0.02 + 1.03 * math.sin(a)), (0.5, 0.62, 0.5), "white", seg=36, lump=0.05)
    blob((0, 0.24, Z + 0.1), (2.36, 1.5, 1.98), "red", p=2.8)


def hat_actor():
    z = Z + 0.82
    lathe((0, 0.02, z), [(0.98, -0.12), (1.06, -0.12), (1.1, 0.2), (1.0, 0.2)], brass())
    for k in range(9):
        a = 2 * math.pi * k / 9 - math.pi / 2
        x, y = 1.05 * math.cos(a), 0.02 + 1.05 * math.sin(a)
        cyl((x, y, z + 0.32), 0.2, 0.42, brass(), r2=0.03, bevel=0.02)
        blob((x, y, z + 0.58), (0.17, 0.17, 0.17), clay("red", "shiny"), seg=24)


def hat_dancer():
    ring((0, 0, Z + 0.46), 1.14, 0.1, brass(), (4, 0, 0))
    blob((0.52, -1.1, Z + 0.56), (0.42, 0.18, 0.42), clay("red", "shiny"))
    ring((0.52, -1.14, Z + 0.56), 0.22, 0.05, brass(), (86, 0, 8))


def hat_scholar():
    z = Z + 0.82
    blob((0, 0.05, z - 0.02), (2.2, 1.9, 0.62), "navy", p=2.8)
    blob((0, 0.02, z + 0.36), (2.5, 2.3, 0.13), "navy", p=9, rot=(-6, 0, 0))
    tube([(0, 0, z + 0.45), (0.8, -0.7, z + 0.42), (1.12, -0.98, z + 0.3), (1.14, -1.0, z - 0.1)], 0.045, "mustard")
    cyl((1.14, -1.0, z - 0.26), 0.1, 0.32, "mustard")


def hat_seer():
    z = Z + 0.66
    blob((0, 0.04, z), (2.46, 2.1, 0.36), "navy", p=3.1)
    lathe((0, 0.04, z + 0.06), [(0, 0), (1.06, 0), (0.86, 0.5), (0.5, 1.0), (0.2, 1.4), (0, 1.5)], "navy")
    for x, zz, s in ((-0.42, 0.42, 0.2), (0.3, 0.72, 0.16), (0.46, 0.3, 0.13), (-0.1, 1.0, 0.12)):
        blob((x, -0.99 + zz * 0.55, z + zz), (s, 0.1, s), clay("yellow", "glow"), seg=24)


def hat_sailor():
    z = Z + 0.86
    cyl((0, 0.02, z), 1.0, 0.3, "white", bevel=0.08)
    blob((0, 0.02, z + 0.16), (1.7, 1.6, 0.34), "white", p=2.6)
    cyl((0, 0.02, z - 0.13), 1.02, 0.13, "navy")
    for k in (0, 1):
        tube([(0.9, 0.3, z - 0.12), (1.16, 0.2, z - 0.3 - k * 0.1), (1.24 + k * 0.08, 0.1, z - 0.66)], 0.055, "navy")


def hat_worker():
    blob((0, 0.04, Z + 0.84), (2.3, 2.1, 0.62), "charcoal", p=2.4, rot=(-7, 0, 0))
    blob((0, -1.0, Z + 0.62), (1.5, 0.72, 0.15), "ink", p=2.5, rot=(14, 0, 0))


def hat_printer():
    """The folded newspaper hat of the pressmen."""
    z = Z + 1.0
    blob((0, 0.02, z), (1.94, 1.36, 0.62), "white", p=6)
    blob((0, 0.0, z - 0.18), (2.06, 1.48, 0.26), "cream", p=6)
    for k, w in enumerate((1.3, 1.5, 1.4)):
        tube([(-w / 2, -0.67, z + 0.2 - k * 0.11), (w / 2, -0.67, z + 0.2 - k * 0.11)], 0.02, "charcoal")
    text((0, -0.75, z - 0.18), "1926", 0.22, "ink")


def hat_painter():
    blob((-0.16, 0.04, Z + 0.86), (2.55, 2.15, 0.62), "ink", p=2.2, rot=(0, -9, 0))
    ring((0, 0.02, Z + 0.66), 1.04, 0.09, "ink")
    tube([(-0.12, 0.02, Z + 1.12), (-0.14, 0.02, Z + 1.32)], 0.06, "ink")


def hat_smith():
    blob((0, 0.06, Z + 0.68), (2.26, 1.96, 0.9), "red", p=2.7)
    ring((0, 0.04, Z + 0.5), 1.08, 0.1, "wine")
    for dz, dx, turn in ((0.1, 0.22, -30), (-0.18, 0.12, 40)):
        blob((1.12 + dx, 0.1, Z + 0.42 + dz), (0.42, 0.16, 0.24), "red", rot=(0, turn, 0))


def hat_cobbler():
    blob((0, 0.06, Z + 0.78), (1.96, 1.8, 0.66), "brown", p=2.7)
    ring((0, 0.05, Z + 0.62), 0.99, 0.09, "tan")
    for s in (-1, 1):
        ring((s * 0.27, -0.93, Z + 0.72), 0.2, 0.045, brass(), (72, 0, 0))
        cyl((s * 0.27, -0.92, Z + 0.72), 0.19, 0.04, clay("glass", "glass"), rot=(72, 0, 0), bevel=0.01)


HATS = {k[4:]: v for k, v in globals().items() if k.startswith("hat_") and k != "hat_brimmed"}


# ---- items ----

def in_hand(fn, pose, scale=1.0, rot=(0, 0, 0), dx=0.0, dy=-0.16, dz=0.0):
    x, y, z = hand_at(pose)
    group_transform(fn, (x + dx, y + dy, z + dz), scale, rot)


def _up(fn, **k):
    return lambda: in_hand(fn, R_UP, **k)


def _lantern():
    ring((0, 0, 0.02), 0.2, 0.04, brass(), (90, 0, 0))
    cyl((0, 0, -0.26), 0.2, 0.12, brass(), r2=0.08)
    cyl((0, 0, -0.55), 0.24, 0.46, clay("yellow", "glow"))
    for k in range(4):
        a = math.pi * (k + 0.5) / 2
        tube([(0.25 * math.cos(a), 0.25 * math.sin(a), -0.3), (0.25 * math.cos(a), 0.25 * math.sin(a), -0.8)], 0.03, brass())
    cyl((0, 0, -0.84), 0.3, 0.12, brass())


def _hoe():
    tube([(0, 0, -1.3), (0, 0, 1.25)], 0.075, "tan")
    blob((-0.24, -0.02, 1.2), (0.62, 0.12, 0.42), clay("silver", "metal"), p=4, rot=(0, 14, 0))


def _orange():
    blob((0, 0, 0.36), (0.72, 0.72, 0.7), "orange", lump=0.004)
    tube([(0, 0, 0.68), (0.03, 0, 0.84)], 0.045, "brown")
    blob((0.22, -0.02, 0.84), (0.44, 0.12, 0.22), "green", rot=(0, -22, 0))


def _jug():
    lathe((0, 0, -0.12), [(0, 0), (0.16, 0), (0.36, 0.3), (0.36, 0.5), (0.16, 0.76), (0.14, 0.92), (0.22, 1.0), (0.16, 1.0), (0, 0.9)], "#b9623a")
    ring((0, 0, 0.34), 0.36, 0.035, "ink")
    for s in (-1, 1):
        tube([(s * 0.15, 0, 0.74), (s * 0.4, 0, 0.72), (s * 0.35, 0, 0.42)], 0.05, "#b9623a")


def _pencil():
    cyl((0, 0, 0.2), 0.11, 1.15, "red", rot=(0, 14, 0))
    cyl((0.17, 0, 0.86), 0.11, 0.26, "cream", r2=0.02, rot=(0, 14, 0), bevel=0.01)
    blob((0.2, 0, 0.98), (0.07, 0.07, 0.09), "ink", seg=24)


def _siphon():
    lathe((0, 0, -0.1), [(0, 0), (0.27, 0), (0.3, 0.06), (0.3, 0.55), (0.26, 0.68), (0.13, 0.82), (0, 0.84)], clay("sky", "shiny"))
    cyl((0, 0, 0.2), 0.31, 0.24, "cream")
    cyl((0, 0, 0.8), 0.13, 0.13, clay("silver", "metal"))
    tube([(0, 0, 0.82), (-0.22, 0, 0.87), (-0.32, 0, 0.7)], 0.045, clay("silver", "metal"))
    tube([(0.02, 0, 0.88), (0.2, 0, 0.95), (0.34, 0, 0.85)], 0.04, "red")


def _plan():
    cyl((0.05, 0, 0.1), 0.15, 1.5, "white", rot=(0, 62, 0), bevel=0.02)
    cyl((0.05, 0, 0.1), 0.16, 0.16, "teal", rot=(0, 62, 0))


def _quill():
    tube([(-0.06, 0, -0.35), (0.0, 0, 0.2), (0.22, 0, 1.0)], 0.03, "cream")
    for k in range(7):
        t = k / 6
        blob((0.04 + 0.2 * t, 0, 0.3 + 0.75 * t), (0.44 - 0.25 * abs(t - 0.35), 0.07, 0.26), "white", rot=(0, -28, 0), seg=36)


def _plane():
    blob((0, 0, 0.42), (1.1, 0.26, 0.28), "red", rot=(0, 10, 0))
    for z in (0.36, 0.72):
        blob((-0.16, 0, z), (0.34, 1.3, 0.07), "cream", p=5)
    for y in (-0.45, 0.45):
        tube([(-0.16, y, 0.36), (-0.16, y, 0.72)], 0.025, brass())
    blob((0.5, 0, 0.44), (0.2, 0.5, 0.06), "cream", p=4)
    blob((0.5, 0, 0.56), (0.2, 0.06, 0.3), "cream", p=3)
    blob((-0.58, 0, 0.5), (0.05, 0.12, 0.56), brass(), rot=(18, 0, 0))
    tube([(0, 0, 0), (0, 0, 0.3)], 0.04, brass())


def _letter():
    blob((0, 0, 0.36), (1.0, 0.09, 0.68), "white", p=8, rot=(0, -8, 0))
    tube([(-0.46, -0.06, 0.72), (-0.03, -0.08, 0.36), (0.43, -0.06, 0.6)], 0.022, "tan")
    blob((-0.02, -0.09, 0.34), (0.26, 0.1, 0.26), clay("red", "shiny"))


def _magnifier():
    ring((0.2, 0, 0.72), 0.34, 0.06, brass(), (90, 0, 0))
    cyl((0.2, 0, 0.72), 0.32, 0.05, clay("glass", "glass"), rot=(90, 0, 0), bevel=0.02)
    tube([(-0.02, 0, 0.42), (-0.18, 0, -0.05)], 0.085, "wine")


def _flag():
    tube([(0, 0, -0.5), (0, 0, 1.5)], 0.05, "tan")
    blob((0, 0, 1.54), (0.14, 0.14, 0.14), brass(), seg=24)
    blob((0.44, 0, 1.18), (0.86, 0.07, 0.52), "mustard", p=6)


def _mask():
    blob((0, 0, 0.55), (0.86, 0.24, 1.0), "cream", p=2.4)
    for s in (-1, 1):
        blob((s * 0.2, -0.11, 0.66), (0.2, 0.08, 0.12), "ink", rot=(0, s * 14, 0))
    tube([(-0.22, -0.1, 0.36), (0, -0.13, 0.26), (0.22, -0.1, 0.36)], 0.045, "red")
    tube([(0, 0, 0.1), (0, 0, -0.35)], 0.04, brass())


def _gramophone():
    blob((0, 0, 0.12), (0.72, 0.6, 0.26), "brown", p=5)
    cyl((0, 0, 0.27), 0.25, 0.04, "ink")
    tube([(0.24, 0.1, 0.26), (0.28, 0.12, 0.48), (0.1, 0.05, 0.6)], 0.04, brass())
    lathe((0.06, 0.02, 0.58), [(0.04, 0), (0.07, 0.1), (0.15, 0.2), (0.3, 0.29), (0.42, 0.32), (0.42, 0.34), (0.26, 0.31), (0.1, 0.2), (0.02, 0.1)], brass(), rot=(58, 0, -18))


def _book():
    blob((0, 0, 0.36), (0.78, 0.26, 0.98), "wine", p=7, rot=(0, 8, 12))
    blob((0.05, -0.02, 0.36), (0.72, 0.18, 0.9), "white", p=8, rot=(0, 8, 12))
    blob((-0.02, -0.12, 0.36), (0.74, 0.06, 0.96), "wine", p=7, rot=(0, 8, 12))
    blob((0, -0.16, 0.44), (0.32, 0.04, 0.2), brass(), p=4, rot=(0, 8, 12))


def _star():
    tube([(0, 0, -0.4), (0, 0, 0.55)], 0.05, "brown")
    for k in range(5):
        a = math.radians(90 + 72 * k)
        cyl((0.24 * math.cos(a), 0, 0.86 + 0.24 * math.sin(a)), 0.18, 0.36, clay("yellow", "glow"), r2=0.02, rot=(0, 90 - math.degrees(a), 0), bevel=0.02)
    blob((0, 0, 0.86), (0.42, 0.2, 0.42), clay("yellow", "glow"))


def _anchor():
    ring((0, 0, 0.84), 0.13, 0.045, brass(), (90, 0, 0))
    tube([(0, 0, 0.72), (0, 0, -0.3)], 0.075, steel())
    tube([(-0.26, 0, 0.5), (0.26, 0, 0.5)], 0.06, steel())
    tube([(-0.44, 0, 0.02), (-0.34, 0, -0.26), (0, 0, -0.42), (0.34, 0, -0.26), (0.44, 0, 0.02)], 0.075, steel())
    for s in (-1, 1):
        blob((s * 0.45, 0, 0.06), (0.26, 0.12, 0.2), steel(), rot=(0, s * -40, 0))


def _wrench():
    tube([(0, 0, -0.5), (0, 0, 0.66)], 0.095, steel())
    for s in (-1, 1):
        blob((s * 0.17, 0, 0.88), (0.18, 0.17, 0.42), steel(), p=3, rot=(0, s * 10, 0))
    blob((0, 0, 0.7), (0.46, 0.17, 0.22), steel(), p=3)
    ring((0, 0, -0.56), 0.13, 0.07, steel(), (90, 0, 0))


def _newspaper():
    blob((0.05, 0.05, 0.42), (0.86, 0.06, 1.14), "cream", p=9, rot=(0, 14, 0))
    blob((0, -0.02, 0.42), (0.86, 0.06, 1.14), "white", p=9, rot=(0, 8, 0))
    def page():
        text((0, 0, 0.42), "1926", 0.25, "ink")
        blob((0.17, 0, 0.1), (0.3, 0.03, 0.3), "grey", p=6)
        for k in range(3):
            tube([(-0.32, 0, 0.2 - k * 0.1), (-0.06, 0, 0.2 - k * 0.1)], 0.016, "charcoal")
            tube([(-0.32, 0, -0.16 - k * 0.1), (0.32, 0, -0.16 - k * 0.1)], 0.016, "charcoal")
    group_transform(page, (0, -0.06, 0.42), 1, (0, 8, 0))


def _palette():
    blob((0.14, 0, 0.42), (1.06, 0.1, 0.86), "tan", p=2.3, rot=(0, -12, 0))
    blob((-0.08, -0.05, 0.2), (0.2, 0.06, 0.17), "brown", seg=24)
    for x, z, c in ((-0.18, 0.56, "red"), (0.02, 0.7, "yellow"), (0.27, 0.72, "green"), (0.48, 0.56, "navy"), (0.5, 0.32, "white"), (0.3, 0.2, "orange")):
        blob((x, -0.07, z), (0.2, 0.12, 0.17), c, seg=30, lump=0.05)
    tube([(-0.12, -0.1, -0.2), (-0.32, -0.1, 0.94)], 0.035, "brown")
    blob((-0.34, -0.1, 1.06), (0.12, 0.1, 0.26), "red", rot=(0, -10, 0))


def _hammer():
    tube([(0, 0, -0.55), (0, 0, 0.72)], 0.075, "tan")
    blob((0.02, 0, 0.84), (0.84, 0.36, 0.38), steel(), p=5)
    blob((-0.4, 0, 0.84), (0.14, 0.42, 0.44), steel(), p=4)


def _boot():
    blob((0.02, 0, 0.6), (0.42, 0.4, 0.86), "brown", p=2.8)
    blob((-0.17, 0, 0.2), (0.8, 0.42, 0.36), "brown", p=2.6)
    blob((-0.16, 0, 0.03), (0.86, 0.46, 0.1), "ink", p=3)
    blob((0.12, 0, -0.04), (0.26, 0.42, 0.14), "ink", p=4)
    ring((0.02, 0, 1.0), 0.19, 0.045, "tan")
    for k in range(3):
        tube([(-0.17, -0.12, 0.44 + k * 0.15), (-0.12, -0.21, 0.47 + k * 0.15), (0.04, -0.22, 0.44 + k * 0.15)], 0.022, "cream")


SIGNATURE = {
    "guard": _up(_lantern, dz=-0.06), "pioneer": _up(_hoe), "grower": _up(_orange, dz=0.04), "digger": _up(_jug),
    "editor": _up(_pencil), "gazoz": _up(_siphon), "architect": _up(_plan), "poet": _up(_quill), "pilot": _up(_plane, dz=0.1),
    "diplomat": _up(_letter), "agent": _up(_magnifier), "explorer": _up(_flag, scale=0.9), "actor": _up(_mask),
    "dancer": _up(_gramophone, dz=0.1, scale=1.15), "scholar": _up(_book), "seer": _up(_star),
    "sailor": _up(_anchor), "worker": _up(_wrench), "printer": _up(_newspaper), "painter": _up(_palette), "smith": _up(_hammer), "cobbler": _up(_boot, dz=0.06),
}


def basket():
    x, y, z = hand_at(L_DOWN)
    tube([(x - 0.4, y - 0.05, z - 0.45), (x - 0.28, y - 0.05, z - 0.02), (x + 0.28, y - 0.05, z - 0.02), (x + 0.4, y - 0.05, z - 0.45)], 0.05, "brown")
    lathe((x, y - 0.05, z - 0.86), [(0, 0), (0.34, 0), (0.46, 0.42), (0.42, 0.44), (0, 0.4)], "tan")
    ring((x, y - 0.05, z - 0.44), 0.45, 0.05, "brown")
    for dx, dy in ((-0.22, -0.12), (0.2, -0.14), (0.0, 0.16), (0.0, -0.22)):
        blob((x + dx, y - 0.05 + dy, z - 0.34), (0.36, 0.36, 0.36), "orange", lump=0.004, seg=40)


def medal():
    for s in (-1, 1):
        tube([(s * 0.36, -0.42, 1.94), (s * 0.08, -0.66, 1.44)], 0.07, "red")
    gear((0, -0.72, 1.28), 0.3, teeth=12)


def monocle():
    ring((0.5, -0.97, Z - 0.1), 0.3, 0.055, brass(), (90, 0, 0))
    tube([(0.79, -0.94, Z - 0.15), (0.96, -0.9, Z - 0.6), (0.72, -0.86, Z - 0.8)], 0.025, brass())


def glasses():
    for s in (-1, 1):
        ring((s * 0.5, -0.97, Z - 0.1), 0.31, 0.045, brass(), (90, 0, 0))
        tube([(s * 0.8, -0.94, Z - 0.06), (s * 0.94, -0.8, Z - 0.03)], 0.03, brass())
    tube([(-0.2, -0.98, Z - 0.06), (0, -1.02, Z), (0.2, -0.98, Z - 0.06)], 0.035, brass())


def moustache():
    for s in (-1, 1):
        tube([(s * 0.03, -0.97, Z - 0.38), (s * 0.25, -1.0, Z - 0.43), (s * 0.5, -0.93, Z - 0.38), (s * 0.62, -0.88, Z - 0.22)], 0.1, "ink", taper=[0.9, 1.1, 0.7, 0.25])


PET = (-2.08, -0.75, 0)


def train():
    def build():
        blob((0, 0, 0.26), (1.5, 0.62, 0.16), "ink", p=6)
        cyl((-0.2, 0, 0.62), 0.29, 0.94, "green", rot=(0, 90, 0), bevel=0.06)
        for x in (-0.5, -0.05):
            ring((x, 0, 0.62), 0.29, 0.03, brass(), (0, 90, 0))
        cyl((-0.68, 0, 0.62), 0.2, 0.06, brass(), rot=(0, 90, 0))
        blob((0.48, 0, 0.78), (0.52, 0.64, 0.92), "red", p=5)
        blob((0.48, 0, 1.26), (0.66, 0.76, 0.12), "ink", p=5)
        blob((0.46, -0.32, 0.92), (0.26, 0.06, 0.26), "sky", p=5)
        cyl((-0.46, 0, 1.02), 0.09, 0.34, "ink", r2=0.15)
        blob((-0.06, 0, 0.94), (0.2, 0.2, 0.2), brass())
        for x in (-0.5, -0.08, 0.42):
            for y in (-0.3, 0.3):
                cyl((x, y, 0.2), 0.2, 0.1, "red", rot=(90, 0, 0))
                cyl((x, y * 1.18, 0.2), 0.07, 0.06, brass(), rot=(90, 0, 0))
        for dx, dz, s in ((0, 0.3, 0.2), (0.1, 0.52, 0.28), (0.02, 0.76, 0.2)):
            blob((-0.46 + dx, 0, 1.1 + dz), (s, s, s), "white", seg=36, lump=0.03)
    group_transform(build, PET, 0.95, (0, 0, 14))


def football():
    x, y, _ = PET
    blob((x + 0.2, y, 0.46), (0.92, 0.92, 0.92), "tan", lump=0.004)
    for rot in ((90, 0, 0), (0, 0, 0), (0, 90, 0)):
        ring((x + 0.2, y, 0.46), 0.46, 0.018, "brown", rot)


# ---- rare and legendary items, each from a real story ----

SKY = (1.8, -0.2, 4.1)


def _eyes(points, size=0.13):
    for p in points:
        blob(p, (size, 0.08, size * 1.15), clay("ink", "shiny"), seg=24)


def lion():
    def build():
        blob((0, 0.16, 0.5), (0.82, 0.8, 1.0), "mustard")
        for s in (-1, 1):
            blob((s * 0.24, -0.26, 0.3), (0.24, 0.26, 0.6), "mustard", p=2.6)
            blob((s * 0.26, -0.36, 0.09), (0.3, 0.36, 0.18), "mustard")
            blob((s * 0.46, 0.2, 0.16), (0.36, 0.56, 0.3), "mustard")
        for k in range(12):
            a = 2 * math.pi * k / 12
            blob((0.5 * math.cos(a), -0.04, 1.2 + 0.48 * math.sin(a)), (0.4, 0.36, 0.4), "#a8541f", seg=36, lump=0.04)
        blob((0, -0.2, 1.2), (0.86, 0.6, 0.8), "mustard", p=2.4)
        for s in (-1, 1):
            blob((s * 0.36, -0.12, 1.6), (0.24, 0.16, 0.24), "mustard")
            blob((s * 0.1, -0.5, 1.05), (0.24, 0.18, 0.18), "cream")
        blob((0, -0.58, 1.13), (0.14, 0.1, 0.1), "ink", seg=24)
        _eyes([(-0.2, -0.49, 1.26), (0.2, -0.49, 1.26)])
        tube([(0.4, 0.4, 0.3), (0.72, 0.4, 0.4), (0.78, 0.36, 0.8)], 0.06, "mustard")
        blob((0.78, 0.34, 0.92), (0.2, 0.2, 0.28), "#a8541f")
    group_transform(build, PET, 0.98, (0, 0, 8))


def sphinx():
    def build():
        blob((0.34, 0.1, 0.36), (1.3, 0.7, 0.7), "tan", p=2.8)
        for s in (-1, 1):
            blob((-0.46, s * 0.2, 0.13), (0.86, 0.24, 0.26), "tan", p=3)
        blob((0.86, 0.1, 0.34), (0.5, 0.82, 0.66), "tan")
        blob((-0.2, -0.02, 0.76), (0.56, 0.56, 0.6), "tan", p=2.6)
        blob((-0.18, 0.04, 1.2), (1.02, 0.6, 0.94), "mustard", p=3, taper=0.25)
        for z, w in ((0.92, 0.98), (1.12, 0.96), (1.32, 0.9)):
            for s in (-1, 1):
                tube([(-0.18 + s * w * 0.5, -0.1, z), (-0.18 + s * w * 0.36, -0.27, z + 0.02)], 0.035, "teal")
        blob((-0.2, -0.2, 1.16), (0.62, 0.4, 0.66), "tan", p=2.5)
        blob((-0.2, -0.3, 1.5), (0.5, 0.2, 0.12), "teal", p=3)
        _eyes([(-0.34, -0.4, 1.2), (-0.07, -0.4, 1.2)], 0.1)
        tube([(-0.28, -0.4, 0.98), (-0.2, -0.42, 0.96), (-0.12, -0.4, 0.98)], 0.02, "brown")
        blob((0.2, 0, 0.02), (2.1, 1.2, 0.12), "cream", p=2.4)
    group_transform(build, (PET[0] + 0.02, PET[1], 0.02), 0.68, (0, 0, 10))


def menorah():
    def build():
        g = brass()
        cyl((0, 0, 0.08), 0.42, 0.16, g, r2=0.34)
        cyl((0, 0, 0.24), 0.24, 0.18, g, r2=0.12)
        tube([(0, 0, 0.2), (0, 0, 1.5)], 0.075, g)
        for k, r in enumerate((0.26, 0.5, 0.74)):
            pts = [(r * math.cos(math.radians(a)), 0, 1.45 + r * 1.05 * math.sin(math.radians(a))) for a in range(180, 361, 20)]
            tube(pts, 0.06, g)
        for x in (-0.74, -0.5, -0.26, 0, 0.26, 0.5, 0.74):
            cyl((x, 0, 1.52), 0.095, 0.12, g, r2=0.12)
            blob((x, 0, 1.72), (0.12, 0.12, 0.26), clay("yellow", "glow"), taper=0.7, seg=28)
        for z in (0.5, 0.95):
            blob((0, 0, z), (0.24, 0.24, 0.16), g)
    group_transform(build, (PET[0] + 0.06, PET[1], 0), 0.86)


def zeppelin():
    def build():
        blob((0, 0, 0), (1.5, 0.56, 0.58), clay("silver", "metal"), p=2.1)
        for x in (-0.36, 0, 0.36):
            r = 0.275 * math.sqrt(1 - (x / 0.78) ** 2)
            ring((x, 0, 0), r, 0.018, "red", (0, 90, 0))
        for rot in ((0, 0, 0), (90, 0, 0)):
            blob((0.66, 0, 0), (0.34, 0.62, 0.05), "red", p=3, rot=rot)
        blob((-0.08, -0.02, -0.33), (0.44, 0.2, 0.17), "brown", p=4)
        for x in (-0.2, -0.06, 0.08):
            blob((x, -0.13, -0.32), (0.08, 0.03, 0.07), "yellow", seg=16)
    group_transform(build, SKY, 0.76, (0, -8, 0))


def monkey():
    def build():
        fur, skin = "brown", "tan"
        blob((0, 0.05, 0.46), (0.62, 0.52, 0.8), "red", p=2.6)
        for s in (-1, 1):
            blob((s * 0.2, -0.16, 0.12), (0.28, 0.5, 0.24), fur)
        blob((0, 0, 1.16), (0.98, 0.8, 0.84), fur, p=2.4)
        blob((0, -0.24, 1.02), (0.72, 0.44, 0.46), skin)
        for s in (-1, 1):
            blob((s * 0.17, -0.3, 1.24), (0.34, 0.22, 0.34), skin)
            blob((s * 0.54, 0.02, 1.18), (0.2, 0.26, 0.36), fur)
            blob((s * 0.57, -0.04, 1.18), (0.13, 0.2, 0.25), skin)
        _eyes([(-0.17, -0.42, 1.22), (0.17, -0.42, 1.22)], 0.14)
        tube([(-0.16, -0.46, 0.97), (0.02, -0.48, 0.92), (0.19, -0.44, 1.0)], 0.022, "ink")
        cyl((0.04, 0, 1.7), 0.3, 0.34, "wine", r2=0.24)
        tube([(0.04, 0, 1.88), (0.26, -0.12, 1.86), (0.34, -0.16, 1.68)], 0.022, "ink")
        tube([(0.26, -0.1, 0.66), (0.5, -0.24, 0.74), (0.6, -0.3, 0.9)], 0.09, fur)
        tube([(-0.26, -0.1, 0.66), (-0.42, -0.26, 0.5), (-0.3, -0.34, 0.38)], 0.09, fur)
        blob((0.66, -0.36, 1.1), (0.62, 0.06, 0.46), "white", p=7, rot=(0, 8, 0))
        text((0.66, -0.41, 1.1), "50$", 0.25, "red", rot=(90, -8, 0))
        tube([(-0.2, 0.3, 0.2), (-0.62, 0.34, 0.2), (-0.74, 0.3, 0.6), (-0.58, 0.28, 0.76)], 0.05, fur)
    group_transform(build, (PET[0] - 0.08, PET[1], 0), 1.0)


def calf():
    def build():
        g = clay("#d9a02e", "metal")
        blob((0, 0, 0.12), (1.5, 0.86, 0.24), "wine", p=6)
        for x in (-0.3, 0.3):
            for y in (-0.15, 0.17):
                blob((x, y, 0.5), (0.19, 0.19, 0.6), g, p=3)
        blob((0, 0, 0.94), (1.08, 0.58, 0.6), g)
        blob((-0.52, -0.06, 1.3), (0.5, 0.46, 0.56), g)
        blob((-0.66, -0.16, 1.16), (0.4, 0.4, 0.32), g)
        for s in (-1, 1):
            blob((-0.46, -0.06 + s * 0.3, 1.42), (0.14, 0.3, 0.16), g, rot=(s * 14, 0, 0))
            tube([(-0.46, -0.06 + s * 0.12, 1.54), (-0.48, -0.06 + s * 0.24, 1.68), (-0.5, -0.06 + s * 0.16, 1.84)], 0.045, "cream", taper=[1.2, 1, 0.4])
        _eyes([(-0.68, -0.26, 1.34), (-0.46, -0.3, 1.36)], 0.1)
        tube([(0.52, 0, 1.08), (0.7, 0, 0.9), (0.66, 0, 0.66)], 0.04, g)
        blob((0.66, 0, 0.6), (0.12, 0.12, 0.2), g)
    group_transform(build, (PET[0] + 0.1, PET[1], 0), 0.84, (0, 0, 10))


def mars():
    def build():
        blob((0, 0, 0), (0.92, 0.92, 0.92), "#cf5a2b", lump=0.012)
        for x, z, s in ((-0.2, 0.18, 0.24), (0.2, -0.06, 0.3), (-0.12, -0.24, 0.18), (0.14, 0.28, 0.14)):
            y = -math.sqrt(max(0.46 ** 2 - x * x - z * z, 0.01))
            blob((x, y, z), (s, 0.09, s), "#8f3218", rot=(math.degrees(z / 0.46), 0, math.degrees(x / 0.46)), seg=36)
        ring((0, 0, 0), 0.72, 0.045, brass(), (22, 16, 0))
        blob((0.66, -0.2, 0.2), (0.15, 0.15, 0.15), clay("white", "shiny"), seg=24)
    group_transform(build, SKY, 0.76)


import finds  # noqa: E402  (both of these use the skeleton above)
import rare  # noqa: E402

OUTFITS.update(rare.OUTFITS)
HATS.update(rare.HATS)
SIGNATURE.update({"inventor": _up(rare.bulb), "baron": _up(rare.cane), "historian": _up(rare.hourglass, dz=0.12), "captain": _up(rare.spyglass)})

ITEMS = {  # name -> (slot, builder)
    "basket": ("hand", basket), "honey": ("hand", finds.honey), "violin": ("hand", finds.violin), "bottle": ("hand", finds.bottle),
    "pizza": ("hand", finds.pizza), "tarbush": ("hand", finds.tarbush), "handcuffs": ("hand", finds.handcuffs),
    "medal": ("neck", medal), "compass": ("neck", finds.compass),
    "monocle": ("face", monocle), "glasses": ("face", glasses), "moustache": ("face", moustache),
    "train": ("side", train), "football": ("side", football), "camel": ("side", finds.camel), "radio": ("side", finds.radio),
    "telegraph": ("side", finds.telegraph), "lion": ("side", lion), "sphinx": ("side", sphinx), "menorah": ("side", menorah),
    "spinning": ("side", finds.spinning), "monet": ("side", finds.monet), "rocket": ("side", finds.rocket),
    "monkey": ("side", monkey), "calf": ("side", calf), "zeppelin": ("sky", zeppelin), "mars": ("sky", mars),
}
