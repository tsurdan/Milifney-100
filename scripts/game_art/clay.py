"""Soft plasticine modelling helpers on top of Blender's Python module (bpy)."""
import math
import random

import bpy
from mathutils import Vector

PALETTE = {
    "cream": "#f0e2c4", "white": "#f6f1e6", "ink": "#241f1d", "red": "#a3211f", "wine": "#6d1a24",
    "mustard": "#d79a2b", "teal": "#2f6f73", "navy": "#2b3a5c", "olive": "#6f7440", "brown": "#6b432c",
    "tan": "#b98a5a", "grey": "#8b8781", "charcoal": "#45403d", "pink": "#dd8f8c", "green": "#4f8a4b",
    "yellow": "#f0c43c", "orange": "#dd7430", "sky": "#8fb9c4", "lilac": "#9b86ab", "silver": "#b9bcc0",
    "gold": "#c99a3a", "glass": "#cfe6e8",
    "skin1": "#f0c3a0", "skin2": "#dda57c", "skin3": "#b97c54", "skin4": "#8a5638",
}


def rgba(name):
    h = PALETTE.get(name, name).lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb] + [1]


_mats = {}


def clay(name, kind="clay"):
    """Matte modelling clay with finger dents. kind: clay | shiny | metal | glass | glow."""
    key = (name, kind)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(f"{name}-{kind}")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = rgba(name)
    if kind == "clay":
        b.inputs["Roughness"].default_value = 0.62
        b.inputs["Subsurface Weight"].default_value = 0.12
        b.inputs["Subsurface Radius"].default_value = (0.08, 0.05, 0.03)
        b.inputs["Coat Weight"].default_value = 0.08
        b.inputs["Coat Roughness"].default_value = 0.4
    elif kind == "shiny":
        b.inputs["Roughness"].default_value = 0.12
        b.inputs["Coat Weight"].default_value = 0.6
        b.inputs["Coat Roughness"].default_value = 0.05
    elif kind == "metal":
        b.inputs["Metallic"].default_value = 0.85
        b.inputs["Roughness"].default_value = 0.34
    elif kind == "glass":
        b.inputs["Roughness"].default_value = 0.08
        b.inputs["Alpha"].default_value = 0.35
        b.inputs["Coat Weight"].default_value = 1.0
    elif kind == "glow":
        b.inputs["Emission Color"].default_value = rgba(name)
        b.inputs["Emission Strength"].default_value = 0.35
    if kind in ("clay", "metal"):
        coord = nt.nodes.new("ShaderNodeTexCoord")
        dents = nt.nodes.new("ShaderNodeTexNoise")
        dents.inputs["Scale"].default_value = 3.2
        dents.inputs["Detail"].default_value = 2
        prints = nt.nodes.new("ShaderNodeTexWave")
        prints.inputs["Scale"].default_value = 9
        prints.inputs["Distortion"].default_value = 9
        prints.inputs["Detail"].default_value = 1
        grain = nt.nodes.new("ShaderNodeTexNoise")
        grain.inputs["Scale"].default_value = 60
        mix = nt.nodes.new("ShaderNodeMath")
        mix.operation = "MULTIPLY_ADD"
        mix.inputs[1].default_value = 0.045
        mix2 = nt.nodes.new("ShaderNodeMath")
        mix2.operation = "MULTIPLY_ADD"
        mix2.inputs[1].default_value = 0.035
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.42 if kind == "clay" else 0.15
        bump.inputs["Distance"].default_value = 0.16
        for n in (dents, prints, grain):
            nt.links.new(coord.outputs["Object"], n.inputs["Vector"])
        nt.links.new(prints.outputs["Fac"], mix.inputs[0])
        nt.links.new(dents.outputs["Fac"], mix.inputs[2])
        nt.links.new(grain.outputs["Fac"], mix2.inputs[0])
        nt.links.new(mix.outputs[0], mix2.inputs[2])
        nt.links.new(mix2.outputs[0], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    _mats[key] = m
    return m


def _finish(ob, mat, rot):
    ob.rotation_euler = [math.radians(a) for a in rot]
    ob.data.materials.append(mat if not isinstance(mat, str) else clay(mat))
    for p in getattr(ob.data, "polygons", []):
        p.use_smooth = True
    return ob


def blob(loc, size, mat, p=2.0, rot=(0, 0, 0), taper=0.0, lump=0.012, seg=72):
    """Superellipsoid: p=2 is a ball, p=5 a soft box. taper > 0 narrows the top."""
    rng = random.Random(str((loc, size)))
    ph = [rng.uniform(0, 6.28) for _ in range(6)]
    verts, faces = [], []
    rings = seg // 2
    hx, hy, hz = (s / 2 for s in size)
    for i in range(rings + 1):
        th = math.pi * i / rings
        for j in range(seg):
            a = 2 * math.pi * j / seg
            d = (math.sin(th) * math.cos(a), math.sin(th) * math.sin(a), math.cos(th))
            k = sum(abs(c) ** p for c in d) ** (-1 / p)
            w = 1 + lump * (math.sin(3 * d[0] + ph[0]) + math.sin(4 * d[1] + ph[1]) + math.sin(3.5 * d[2] + ph[2]))
            x, y, z = (c * k * w for c in d)
            t = 1 - taper * (z + 1) / 2
            verts.append((x * hx * t, y * hy * t, z * hz))
    for i in range(rings):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            faces.append((a, a + seg, b + seg, b))
    me = bpy.data.meshes.new("blob")
    me.from_pydata(verts, [], faces)
    me.validate()
    ob = bpy.data.objects.new("blob", me)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    return _finish(ob, mat, rot)


def cyl(loc, r, h, mat, r2=None, rot=(0, 0, 0), bevel=0.05):
    """Rounded cylinder or cone, h along local Z."""
    r2 = r if r2 is None else r2
    bevel = min(bevel, h / 2.05, max(min(r, max(r2, 0.02)) * 0.9, 0.005))
    prof = [(0, -h / 2)]
    for k in range(6):
        a = math.pi / 2 * k / 5
        prof.append((r - bevel + bevel * math.sin(a), -h / 2 + bevel - bevel * math.cos(a)))
    for k in range(6):
        a = math.pi / 2 * k / 5
        prof.append((r2 - bevel + bevel * math.cos(a), h / 2 - bevel + bevel * math.sin(a)))
    prof.append((0, h / 2))
    return lathe(loc, prof, mat, rot)


def lathe(loc, profile, mat, rot=(0, 0, 0), seg=72):
    verts, faces = [], []
    for r, z in profile:
        for j in range(seg):
            a = 2 * math.pi * j / seg
            w = 1 + 0.008 * math.sin(3 * a + z * 5)
            verts.append((max(r, 0.0005) * math.cos(a) * w, max(r, 0.0005) * math.sin(a) * w, z))
    for i in range(len(profile) - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new("lathe")
    me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new("lathe", me)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    return _finish(ob, mat, rot)


def tube(points, r, mat, closed=False, taper=None):
    cu = bpy.data.curves.new("tube", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new("NURBS")
    sp.points.add(len(points) - 1)
    for i, pt in enumerate(points):
        sp.points[i].co = (*pt, 1)
        if taper:
            sp.points[i].radius = taper[i]
    sp.use_cyclic_u = closed
    sp.use_endpoint_u = not closed
    sp.order_u = min(4, len(points))
    sp.resolution_u = 12
    ob = bpy.data.objects.new("tube", cu)
    bpy.context.collection.objects.link(ob)
    cu.materials.append(clay(mat) if isinstance(mat, str) else mat)
    if not closed:
        for pt, k in ((points[0], 0), (points[-1], -1)):
            s = r * (taper[k] if taper else 1)
            blob(pt, (2 * s,) * 3, mat, seg=24, lump=0)
    return ob


def ring(loc, R, r, mat, rot=(0, 0, 0)):
    n = 48
    prof = [(R + r * math.cos(2 * math.pi * k / 16), r * math.sin(2 * math.pi * k / 16)) for k in range(17)]
    return lathe(loc, prof, mat, rot, seg=n)


def text(loc, s, size, mat, rot=(90, 0, 0), depth=0.03):
    cu = bpy.data.curves.new("text", "FONT")
    cu.body = s
    cu.size = size
    cu.extrude = depth
    cu.bevel_depth = 0.008
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    ob = bpy.data.objects.new("text", cu)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = [math.radians(a) for a in rot]
    cu.materials.append(clay(mat))
    return ob


def group_transform(fn, loc=(0, 0, 0), scale=1.0, rot=(0, 0, 0)):
    """Build something around the origin with fn(), then move it as one piece."""
    before = set(bpy.data.objects)
    fn()
    root = bpy.data.objects.new("root", None)
    bpy.context.collection.objects.link(root)
    for ob in set(bpy.data.objects) - before - {root}:
        if ob.parent is None:
            ob.parent = root
    root.location = loc
    root.scale = (scale,) * 3
    root.rotation_euler = [math.radians(a) for a in rot]
    return root


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


def _area(loc, target, size, power, color):
    li = bpy.data.lights.new("area", "AREA")
    li.shape = "DISK"
    li.size = size
    li.energy = power
    li.color = color
    ob = bpy.data.objects.new("area", li)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def stage(center, height, res, path, samples=80, yaw=14, pitch=5, floor=False):
    """Soft studio light, transparent background, orthographic-ish portrait lens."""
    sc = bpy.context.scene
    d = height * 3.4
    y, p = math.radians(yaw), math.radians(pitch)
    c = Vector(center)
    cam_loc = c + Vector((-math.sin(y) * math.cos(p), -math.cos(y) * math.cos(p), math.sin(p))) * d
    cam = bpy.data.cameras.new("cam")
    cam.sensor_fit = "VERTICAL"
    cam.angle = 2 * math.atan(height / 2 / d)
    cob = bpy.data.objects.new("cam", cam)
    bpy.context.collection.objects.link(cob)
    cob.location = cam_loc
    cob.rotation_euler = (c - cam_loc).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cob
    s = height / 5
    _area(c + Vector((-4.5, -6, 5.5)) * s, c, 4.5 * s, 620 * s * s, (1, 0.95, 0.88))
    _area(c + Vector((6, -5, 1.5)) * s, c, 5 * s, 170 * s * s, (0.86, 0.92, 1))
    _area(c + Vector((3.5, 5, 5)) * s, c, 3 * s, 420 * s * s, (1, 0.93, 0.82))
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (1, 0.97, 0.93, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.42
    sc.world = w
    if floor:
        bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0))
        bpy.context.object.is_shadow_catcher = True
    sc.render.engine = "CYCLES"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
