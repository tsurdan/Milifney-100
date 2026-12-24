"""Steampunk fittings shared by the dolls and the items."""
import math

import bpy
from mathutils import Vector

from clay import blob, clay, cyl, lathe, ring, tube


def brass():
    return clay("#c08a35", "metal")


def copper():
    return clay("#b9623a", "metal")


def steel():
    return clay("silver", "metal")


def gear(loc, r, mat=None, rot=(90, 0, 0), teeth=10, h=0.12, hub="ink"):
    """Toothed wheel facing -Y by default."""
    mat = mat or brass()
    outline = []
    for t in range(teeth):
        a0 = 2 * math.pi * t / teeth
        step = 2 * math.pi / teeth
        for f, k in ((0.0, 0.8), (0.12, 1.0), (0.42, 1.0), (0.54, 0.8), (0.77, 0.79)):
            outline.append((r * k * math.cos(a0 + step * f), r * k * math.sin(a0 + step * f)))
    n = len(outline)
    verts = [(x, y, z) for z in (-h / 2, h / 2) for x, y in outline]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    faces += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new("gear")
    me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new("gear", me)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = [math.radians(a) for a in rot]
    me.materials.append(mat)
    bev = ob.modifiers.new("bevel", "BEVEL")
    bev.width = min(h * 0.28, r * 0.06)
    bev.segments = 3
    normal = ob.rotation_euler.to_matrix() @ Vector((0, 0, 1))
    front = Vector(loc) + normal * h * 0.5
    ring(tuple(front), r * 0.52, r * 0.075, mat, rot)
    cyl(tuple(front), r * 0.24, h * 0.7, hub, rot=rot, bevel=0.03)
    return ob


def gauge(loc, r, rot=(90, 0, 0), needle=40):
    """Pressure gauge with a cream face."""
    n = Vector((0, 0, 1))
    from mathutils import Euler
    e = Euler([math.radians(a) for a in rot]).to_matrix()
    n, right, up = e @ n, e @ Vector((1, 0, 0)), e @ Vector((0, 1, 0))
    c = Vector(loc)
    cyl(loc, r, r * 0.45, brass(), rot=rot, bevel=r * 0.15)
    cyl(tuple(c + n * r * 0.2), r * 0.78, r * 0.16, "cream", rot=rot, bevel=0.01)
    f = c + n * r * 0.31
    for a in range(-120, 121, 40):
        d = up * math.cos(math.radians(a)) + right * math.sin(math.radians(a))
        blob(tuple(f + d * r * 0.58), (r * 0.13,) * 3, "ink", seg=16, lump=0)
    d = up * math.cos(math.radians(needle)) + right * math.sin(math.radians(needle))
    tube([tuple(f - d * r * 0.15), tuple(f + d * r * 0.5)], r * 0.07, "red")


def rivets(points, size=0.09, mat=None):
    for p in points:
        blob(p, (size,) * 3, mat or brass(), seg=20, lump=0)


def wind_key(loc, s=1.0, rot_z=0):
    """Clockwork key standing on +Z."""
    x, y, z = loc
    cyl((x, y, z + 0.12 * s), 0.06 * s, 0.26 * s, brass())
    c, sn = math.cos(math.radians(rot_z)), math.sin(math.radians(rot_z))
    for k in (-1, 1):
        ring((x + k * 0.17 * s * c, y + k * 0.17 * s * sn, z + 0.34 * s), 0.13 * s, 0.05 * s, brass(), (90, 0, rot_z))


def chimney(x, y, z0, z1, puff=True):
    """Copper exhaust pipe with a flared brass mouth and clay steam."""
    tube([(x * 0.35, y + 0.35, z0), (x * 0.85, y + 0.3, z0 - 0.05), (x, y, z0 + 0.3), (x, y, z1)], 0.12, copper())
    for z in (z0 + 0.62, z1 - 0.12):
        ring((x, y, z), 0.13, 0.05, brass())
    lathe((x, y, z1), [(0.1, 0), (0.15, 0.06), (0.24, 0.24), (0.2, 0.24), (0.1, 0.1)], brass())
    if puff:
        for dx, dz, s in ((0.0, 0.42, 0.3), (-0.12, 0.66, 0.38), (0.12, 0.8, 0.3), (-0.02, 1.02, 0.24)):
            blob((x + dx, y, z1 + dz), (s, s * 0.9, s * 0.85), "white", seg=36, lump=0.03)


def strap(gear_at=0.5):
    """Leather bandolier across the chest."""
    a, b, c = (-0.5, -0.36, 1.84), (0.02, -0.56, 1.44), (0.5, -0.42, 0.98)
    tube([a, b, c], 0.1, "brown")
    gear((0.02, -0.66, 1.46), 0.22, h=0.09)
    rivets([(-0.3, -0.56, 1.68), (0.3, -0.58, 1.22)], 0.08)


def belt(z=0.98):
    cyl((0, 0, z), 0.63, 0.17, "brown", bevel=0.05)
    blob((0, -0.63, z), (0.3, 0.1, 0.24), brass(), p=5)
    blob((0, -0.68, z), (0.15, 0.06, 0.1), "brown", p=5)
    rivets([(s * k, -math.sqrt(0.4 - k * k), z) for s in (-1, 1) for k in (0.27, 0.42)], 0.07)
