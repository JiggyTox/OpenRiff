"""OpenRiff website 3D kit. Models original stage gear, exports stage.glb and renders Cycles stills.
usage: python build.py glb | render <name> <samples> <width>"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix

import os
HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, 'tex', '')
OUT = os.path.join(HERE, 'out', '')
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mat(name, color=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, tex=None, scale=1.0, emit=None, strength=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.06
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    if tex:
        nor = nt.nodes.new('ShaderNodeNormalMap')
        nor.inputs['Strength'].default_value = 1.0
        for kind, sock in (('n', None), ('r', 'Roughness')):
            t = nt.nodes.new('ShaderNodeTexImage')
            t.image = bpy.data.images.load(TEX + f'{tex}_{kind}.jpg', check_existing=True)
            t.image.colorspace_settings.name = 'Non-Color'
            if kind == 'n':
                nt.links.new(t.outputs['Color'], nor.inputs['Color'])
                nt.links.new(nor.outputs['Normal'], b.inputs['Normal'])
            else:
                nt.links.new(t.outputs['Color'], b.inputs[sock])
        if tex == 'wood':
            t = nt.nodes.new('ShaderNodeTexImage')
            t.image = bpy.data.images.load(TEX + 'wood_d.jpg', check_existing=True)
            nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m


M = dict(
    tolex=mat('tolex', (0.012, 0.011, 0.011), 0.6, tex='tolex'),
    cloth=mat('cloth', (0.022, 0.019, 0.016), 0.85, tex='cloth'),
    wood=mat('wood', (0.16, 0.09, 0.05), 0.45, tex='wood'),
    chrome=mat('chrome', (0.75, 0.76, 0.78), 0.18, 1.0),
    steel=mat('steel', (0.32, 0.33, 0.35), 0.42, 1.0),
    black=mat('black', (0.008, 0.008, 0.009), 0.35),
    gold=mat('gold', (0.62, 0.43, 0.18), 0.3, 1.0),
    cream=mat('cream', (0.72, 0.66, 0.52), 0.35, coat=0.5),
    paint=mat('paint', (0.28, 0.008, 0.006), 0.28, 0.35, coat=1.0),
    board=mat('board', (0.035, 0.018, 0.009), 0.4),
    skin=mat('skin', (0.75, 0.73, 0.68), 0.55),
    cymbal=mat('cymbal', (0.68, 0.48, 0.17), 0.26, 1.0),
    lens=mat('lens', (0.9, 0.9, 0.9), 0.2, emit=(1, 0.93, 0.85), strength=6),
    led=mat('led', (0.9, 0.1, 0.05), 0.3, emit=(1, 0.12, 0.05), strength=8),
)


def cube_uv(me, size):
    uv = me.uv_layers.new(name='UVMap') if not me.uv_layers else me.uv_layers[0]
    for p in me.polygons:
        n = p.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        a, b = [(1, 2), (0, 2), (0, 1)][ax]
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv = (co[a] / size, co[b] / size)


def obj(name, bm, material, parent=None, smooth=False, uv=0.5):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    me.materials.append(M[material])
    cube_uv(me, uv)
    if smooth:
        me.shade_auto_smooth() if hasattr(me, 'shade_auto_smooth') else None
        for p in me.polygons:
            p.use_smooth = True
        try:
            me.set_sharp_from_angle(angle=math.radians(38))
        except AttributeError:
            pass
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    o.parent = parent
    return o


def box(name, size, loc, material, parent=None, bevel=0.0, seg=2, rot=(0, 0, 0), uv=0.5):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, affect='EDGES', profile=0.5)
    o = obj(name, bm, material, parent, smooth=bool(bevel), uv=uv)
    o.location = loc
    o.rotation_euler = rot
    return o


def cyl(name, r, depth, loc, material, parent=None, rot=(0, 0, 0), seg=24, r2=None, bevel=0.0, caps=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=depth)
    if bevel:
        edges = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle() > 1]
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, affect='EDGES', profile=0.5)
    o = obj(name, bm, material, parent, smooth=True)
    o.location = loc
    o.rotation_euler = rot
    return o


def tube(name, a, b, r, material, parent=None, seg=8):
    a, b = Vector(a), Vector(b)
    d = b - a
    o = cyl(name, r, d.length, (a + b) / 2, material, parent, seg=seg)
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    return o


def empty(name, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    scene.collection.objects.link(o)
    o.location = loc
    return o


# ---------- amplifier stack (front faces -Y) ----------
def cabinet(root, z, w, h, d, name):
    box(name + 'body', (w, d, h), (0, 0, z + h / 2), 'tolex', root, bevel=0.025, uv=0.35)
    box(name + 'frame', (w - 0.07, 0.02, h - 0.07), (0, -d / 2 - 0.002, z + h / 2), 'black', root, bevel=0.006)
    box(name + 'grille', (w - 0.11, 0.02, h - 0.11), (0, -d / 2 - 0.012, z + h / 2), 'cloth', root, bevel=0.004, uv=0.16)
    for sx in (-1, 1):
        for sz in (0, 1):
            for dy in (-1, 1):
                box(name + 'corner', (0.075, 0.075, 0.075), (sx * (w / 2 - 0.033), dy * (d / 2 - 0.033), z + 0.033 + sz * (h - 0.066)), 'steel', root, bevel=0.026)
    # piping round the grille
    for a, b in (((-1, 0), (1, 0)), ((-1, 1), (1, 1)), ((-1, 0), (-1, 1)), ((1, 0), (1, 1))):
        p = lambda q: (q[0] * (w / 2 - 0.05), -d / 2 - 0.022, z + 0.05 + q[1] * (h - 0.1))
        tube(name + 'pipe', p(a), p(b), 0.007, 'cream', root)


def amp():
    root = empty('amp')
    cabinet(root, 0.06, 0.96, 0.82, 0.42, 'low')
    cabinet(root, 0.885, 0.96, 0.82, 0.42, 'high')
    for sx in (-0.4, 0.4):
        cyl('foot', 0.04, 0.06, (sx, -0.12, 0.03), 'black', root)
        cyl('foot', 0.04, 0.06, (sx, 0.12, 0.03), 'black', root)
    z = 1.71
    box('headbody', (0.9, 0.34, 0.3), (0, 0, z + 0.15), 'tolex', root, bevel=0.03, uv=0.35)
    box('panel', (0.78, 0.012, 0.085), (0, -0.172, z + 0.095), 'gold', root, bevel=0.004)
    box('headgrille', (0.78, 0.012, 0.1), (0, -0.172, z + 0.215), 'cloth', root, bevel=0.004, uv=0.12)
    for i in range(9):
        x = -0.3 + i * 0.062
        cyl('knob', 0.019, 0.03, (x, -0.19, z + 0.095), 'black', root, rot=(math.pi / 2, 0, 0), seg=20, bevel=0.004)
        a = random.uniform(-2.2, 2.2)
        box('tick', (0.003, 0.002, 0.016), (x + math.sin(a) * 0.008, -0.207, z + 0.095 + math.cos(a) * 0.008), 'cream', root, rot=(0, a, 0))
    cyl('jewel', 0.011, 0.014, (0.33, -0.182, z + 0.095), 'led', root, rot=(math.pi / 2, 0, 0))
    box('switch', (0.016, 0.02, 0.04), (-0.355, -0.185, z + 0.095), 'chrome', root, bevel=0.004)
    for sx in (-0.16, 0.16):
        cyl('handlepost', 0.012, 0.04, (sx, 0, z + 0.315), 'chrome', root)
    tube('handle', (-0.17, 0, z + 0.338), (0.17, 0, z + 0.338), 0.016, 'black', root)
    return root


# ---------- lighting truss and moving head ----------
def truss():
    root = empty('truss')
    L, s = 2.0, 0.13
    corners = [(-s, -s), (s, -s), (s, s), (-s, s)]
    for y, z in corners:
        tube('chord', (-L / 2, y, z), (L / 2, y, z), 0.022, 'steel', root)
    n = 5
    for i in range(n):
        x0, x1 = -L / 2 + i * L / n, -L / 2 + (i + 1) * L / n
        for k in range(4):
            (y0, z0), (y1, z1) = corners[k], corners[(k + 1) % 4]
            if i % 2:
                (y0, z0), (y1, z1) = (y1, z1), (y0, z0)
            tube('brace', (x0, y0, z0), (x1, y1, z1), 0.011, 'steel', root, seg=6)
    return root


def lamp():
    """Origin at the pivot of the head; the lens looks down -Z."""
    root = empty('lamp')
    box('base', (0.24, 0.2, 0.09), (0, 0, 0.27), 'black', root, bevel=0.025)
    for sx in (-0.145, 0.145):
        box('yoke', (0.035, 0.07, 0.27), (sx, 0, 0.11), 'black', root, bevel=0.012)
        cyl('pivot', 0.036, 0.03, (sx * 1.14, 0, 0), 'steel', root, rot=(0, math.pi / 2, 0))
    cyl('can', 0.11, 0.24, (0, 0, -0.02), 'black', root, bevel=0.02)
    cyl('dome', 0.075, 0.07, (0, 0, 0.13), 'black', root, r2=0.03)
    cyl('bezel', 0.118, 0.03, (0, 0, -0.14), 'steel', root, bevel=0.006)
    cyl('glass', 0.09, 0.012, (0, 0, -0.157), 'lens', root)
    return root


# ---------- electric guitar, original body shape; lies in XZ, faces -Y ----------
def catmull(pts, n=8):
    out = []
    for i in range(len(pts)):
        p0, p1, p2, p3 = (Vector(pts[(i + k - 1) % len(pts)]) for k in range(4))
        for j in range(n):
            t = j / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return out


def slab(name, outline, y, depth, material, parent, bevel=0.0, seg=3, uv=0.3):
    bm = bmesh.new()
    vs = [bm.verts.new((p[0], y + depth / 2, p[1])) for p in outline]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, -depth, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel:
        edges = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle() > 1]
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=seg, affect='EDGES', profile=0.6, clamp_overlap=True)
    return obj(name, bm, material, parent, smooth=True, uv=uv)


def guitar():
    """Origin at the middle of the instrument; 1.02 m long, neck up +Z."""
    root = empty('guitar')
    body = catmull([(0, -0.47), (0.12, -0.45), (0.18, -0.36), (0.155, -0.27), (0.12, -0.215), (0.15, -0.14),
                    (0.19, -0.045), (0.155, -0.035), (0.095, -0.105), (0.04, -0.115), (-0.04, -0.11),
                    (-0.085, -0.075), (-0.135, -0.01), (-0.165, -0.035), (-0.145, -0.125), (-0.115, -0.21),
                    (-0.165, -0.295), (-0.18, -0.385), (-0.11, -0.455)])
    slab('body', body, 0, 0.052, 'paint', root, bevel=0.017)
    guard = catmull([(-0.075, -0.13), (0.03, -0.14), (0.085, -0.15), (0.095, -0.24), (0.075, -0.31), (0.1, -0.365),
                     (0.05, -0.385), (-0.05, -0.345), (-0.09, -0.27), (-0.095, -0.2)], 6)
    slab('guard', guard, -0.028, 0.006, 'cream', root, bevel=0.0018, seg=1)
    for z in (-0.175, -0.275):
        box('pickup', (0.098, 0.016, 0.042), (0, -0.037, z), 'black', root, bevel=0.006)
        for i in range(6):
            cyl('pole', 0.0042, 0.004, (-0.035 + i * 0.014, -0.046, z), 'chrome', root, rot=(math.pi / 2, 0, 0), seg=10)
    box('bridge', (0.1, 0.02, 0.028), (0, -0.038, -0.34), 'chrome', root, bevel=0.005)
    for i in range(6):
        box('saddle', (0.01, 0.012, 0.022), (-0.035 + i * 0.014, -0.05, -0.338), 'chrome', root, bevel=0.002)
    for x, z in ((0.11, -0.3), (0.12, -0.365), (0.085, -0.415)):
        cyl('knob', 0.019, 0.022, (x, -0.038, z), 'chrome', root, rot=(math.pi / 2, 0, 0), bevel=0.004)
    cyl('jack', 0.011, 0.012, (0.16, -0.028, -0.39), 'chrome', root, rot=(math.pi / 2, 0, 0))
    # neck, fingerboard, frets
    slab('neck', [(-0.031, -0.14), (0.031, -0.14), (0.024, 0.34), (-0.024, 0.34)], -0.022, 0.028, 'wood', root, bevel=0.009, uv=0.6)
    slab('board', [(-0.029, -0.145), (0.029, -0.145), (0.0225, 0.335), (-0.0225, 0.335)], -0.039, 0.008, 'board', root, bevel=0.0015, seg=1)
    scale = 0.648
    for k in range(1, 22):
        z = 0.335 - scale * (1 - 2 ** (-k / 12))
        if z < -0.14:
            break
        w = 0.045 + (0.335 - z) / 0.48 * 0.013
        box('fret', (w, 0.004, 0.0026), (0, -0.0442, z), 'chrome', root, bevel=0.0009, seg=1)
        if k in (3, 5, 7, 9, 12, 15, 17, 19):
            zz = 0.335 - scale * (1 - 2 ** (-(k - 0.5) / 12))
            for x in ((-0.012, 0.012) if k == 12 else (0,)):
                cyl('dot', 0.0046, 0.0012, (x, -0.0434, zz), 'cream', root, rot=(math.pi / 2, 0, 0), seg=14)
    box('nut', (0.046, 0.009, 0.006), (0, -0.044, 0.338), 'cream', root, bevel=0.0015)
    head = catmull([(-0.026, 0.335), (0.027, 0.335), (0.033, 0.4), (0.062, 0.475), (0.075, 0.548), (0.045, 0.535),
                    (0.008, 0.51), (-0.035, 0.49), (-0.048, 0.43), (-0.03, 0.38)], 5)
    slab('head', head, -0.018, 0.018, 'paint', root, bevel=0.004, seg=2)
    for i in range(6):
        z = 0.365 + i * 0.024
        x = -0.046 - 0.004 * math.sin(i)
        cyl('peg', 0.0045, 0.028, (x - 0.004, -0.018, z), 'chrome', root, rot=(0, math.pi / 2, 0), seg=10)
        box('button', (0.01, 0.01, 0.018), (x - 0.022, -0.018, z), 'chrome', root, bevel=0.004)
        cyl('post', 0.0042, 0.022, (-0.022 + 0.003 * i, -0.033, z), 'chrome', root, rot=(math.pi / 2, 0, 0), seg=10)
    for i in range(6):
        t = i / 5
        a = (-0.035 + i * 0.014, -0.0565, -0.338)
        b = (-0.018 + i * 0.0072, -0.05, 0.338)
        tube('string', a, b, 0.00095 - 0.0005 * t, 'chrome', root, seg=5)
        tube('string', b, (-0.022 + 0.003 * (i), -0.043, 0.365 + i * 0.024), 0.0006, 'chrome', root, seg=4)
    return root


# ---------- guitar stand, monitor wedge, mic, drums ----------
def stand():
    root = empty('stand')
    for a in (math.pi * 0.5, math.pi * 1.18, math.pi * 1.82):
        tube('leg', (0, 0.06, 0.17), (math.cos(a) * 0.25, 0.06 + math.sin(a) * 0.22, 0.012), 0.012, 'black', root)
    tube('pole', (0, 0.06, 0.17), (0, 0.06, 0.62), 0.012, 'black', root)
    for sx in (-0.13, 0.13):
        tube('arm', (0, 0.06, 0.19), (sx, -0.04, 0.17), 0.011, 'black', root)
        tube('tip', (sx, -0.04, 0.17), (sx, -0.07, 0.21), 0.013, 'black', root)
    return root


def wedge():
    root = empty('wedge')
    prof = [(-0.2, 0), (0.22, 0), (0.22, 0.3), (0.08, 0.3), (-0.2, 0.09)]  # (y, z)
    bm = bmesh.new()
    vs = [bm.verts.new((-0.3, y, z)) for y, z in prof]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0.6, 0, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.018, segments=2, affect='EDGES', profile=0.5)
    obj('shell', bm, 'tolex', root, smooth=True, uv=0.3)
    ang = math.atan2(0.21, 0.28)
    box('face', (0.5, 0.3, 0.014), (0, -0.062, 0.198), 'cloth', root, bevel=0.004, rot=(ang, 0, 0), uv=0.14)
    return root


def mic():
    root = empty('mic')
    for k in range(3):
        a = k * math.tau / 3 + 0.4
        tube('leg', (0, 0, 0.12), (math.cos(a) * 0.28, math.sin(a) * 0.28, 0.01), 0.011, 'black', root)
    tube('pole', (0, 0, 0.1), (0, 0, 1.3), 0.012, 'chrome', root)
    cyl('clutch', 0.022, 0.06, (0, 0, 1.3), 'black', root)
    tube('boom', (0, 0.12, 1.27), (0, -0.3, 1.5), 0.009, 'chrome', root)
    tube('body', (0, -0.29, 1.495), (0, -0.4, 1.555), 0.022, 'black', root, seg=14)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.043)
    o = obj('ball', bm, 'steel', root, smooth=False)
    o.location = (0, -0.425, 1.568)
    return root


def drum(root, name, r, depth, loc, tilt=0.0):
    g = empty(name, loc)
    g.parent = root
    g.rotation_euler = (tilt, 0, 0)
    cyl(name + 'shell', r, depth, (0, 0, 0), 'paint', g, seg=40, caps=False)
    cyl(name + 'skin', r * 0.97, 0.008, (0, 0, depth / 2), 'skin', g, seg=40)
    for z in (-depth / 2, depth / 2):
        hoop = cyl(name + 'hoop', r * 1.03, 0.025, (0, 0, z), 'chrome', g, seg=40, caps=False)
    for i in range(8):
        a = i * math.tau / 8
        box(name + 'lug', (0.022, 0.022, depth * 0.55), (math.cos(a) * r * 1.02, math.sin(a) * r * 1.02, 0), 'chrome', g, bevel=0.007, rot=(0, 0, a))
    return g


def drums():
    root = empty('drums')
    kick = drum(root, 'kick', 0.3, 0.4, (0, 0, 0.31), math.pi / 2)
    drum(root, 'tom1', 0.15, 0.2, (-0.19, 0.02, 0.76), 0.3)
    drum(root, 'tom2', 0.16, 0.2, (0.19, 0.02, 0.76), 0.3)
    drum(root, 'snare', 0.18, 0.13, (-0.48, 0.12, 0.6), 0.1)
    drum(root, 'floor', 0.22, 0.34, (0.5, 0.14, 0.48), 0.04)
    for x, y, z, r, t in ((-0.68, -0.02, 1.16, 0.23, 0.22), (0.7, 0.0, 1.08, 0.27, 0.2), (-0.82, 0.22, 0.86, 0.17, 0.05)):
        cyl('cymbal', r, 0.035, (x, y, z), 'cymbal', root, rot=(t, 0, 0), r2=0.02, seg=40, caps=False)
        tube('cstand', (x, y, 0.02), (x, y, z), 0.01, 'chrome', root)
        for k in range(3):
            a = k * math.tau / 3
            tube('cleg', (x, y, 0.2), (x + math.cos(a) * 0.18, y + math.sin(a) * 0.18, 0.01), 0.008, 'chrome', root)
    return root


def place(o, loc=(0, 0, 0), rz=0.0, rot=None, scale=1.0):
    o.location = loc
    o.rotation_euler = rot or (0, 0, rz)
    o.scale = (scale,) * 3
    return o


def export_glb():
    deck = empty('deck')
    box('planks', (16, 9, 0.1), (0, 0, -0.05), 'wood', deck, uv=2.2)
    kit = [amp(), truss(), lamp(), guitar(), stand(), wedge(), mic(), drums(), deck]
    # join every kit part per material so the page draws few meshes
    for root in kit:
        groups = {}
        stack = list(root.children)
        meshes = []
        while stack:
            c = stack.pop()
            stack.extend(c.children)
            if c.type == 'MESH':
                meshes.append(c)
        bpy.context.view_layer.update()
        for c in meshes:
            mw = c.matrix_world.copy()
            c.parent = None
            c.data.transform(mw)
            c.matrix_world = Matrix()
            groups.setdefault(c.data.materials[0].name, []).append(c)
        for name, objs in groups.items():
            bpy.ops.object.select_all(action='DESELECT')
            for o in objs:
                o.select_set(True)
            bpy.context.view_layer.objects.active = objs[0]
            if len(objs) > 1:
                bpy.ops.object.join()
            j = bpy.context.view_layer.objects.active
            j.name = f'{root.name}_{name}'
            j.parent = root
        for c in list(root.children):
            if c.type == 'EMPTY':
                bpy.data.objects.remove(c)
    bpy.ops.export_scene.gltf(filepath=OUT + 'stage.glb', export_format='GLB', export_image_format='JPEG',
                              export_jpeg_quality=80, export_apply=True, export_yup=True)
    print('tris', sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons))


# ---------- cinematic stills ----------
def area(loc, target, color, power, size=1.0):
    l = bpy.data.lights.new('a', 'AREA')
    l.energy, l.color, l.size = power, color, size
    o = bpy.data.objects.new('a', l)
    scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def spot(loc, target, color, power, angle=40, blend=0.6):
    l = bpy.data.lights.new('s', 'SPOT')
    l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = power, color, math.radians(angle), blend, 0.08
    o = bpy.data.objects.new('s', l)
    scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def camera(loc, target, lens, fstop=None, focus=None, shift=0.0):
    c = bpy.data.cameras.new('c')
    c.lens, c.shift_x = lens, shift
    o = bpy.data.objects.new('c', c)
    scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if fstop:
        c.dof.use_dof = True
        c.dof.aperture_fstop = fstop
        c.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    scene.camera = o


def floor():
    box('floor', (30, 20, 0.1), (0, 0, -0.05), 'wood', uv=2.2)


def haze(density):
    w = bpy.data.worlds.new('w')
    scene.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.0016, 0.0016, 0.002, 1)
    o = box('haze', (16, 14, 7), (0, 0, 3.45), 'black')
    m = bpy.data.materials.new('vol')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    v = nt.nodes.new('ShaderNodeVolumePrincipled')
    v.inputs['Density'].default_value = density
    v.inputs['Anisotropy'].default_value = 0.45
    nt.links.new(v.outputs['Volume'], nt.nodes['Material Output'].inputs['Volume'])
    o.data.materials.clear()
    o.data.materials.append(m)


WARM, COOL, KEY = (1.0, 0.48, 0.2), (0.3, 0.5, 1.0), (1.0, 0.9, 0.8)


def still(name):
    floor()
    if name == 'guitar':      # hero instrument, for the download panel
        g = place(guitar(), (0, 0, 0.73), rot=(math.radians(-9), math.radians(14), math.radians(-16)))
        place(stand(), (-0.06, 0.02, 0), rz=math.radians(-16))
        place(amp(), (-0.95, 1.5, 0), rz=math.radians(20))
        place(amp(), (1.25, 1.9, 0), rz=math.radians(-24))
        spot((1.6, -1.4, 2.6), (0, 0, 0.75), KEY, 120, 34)
        spot((-1.7, 0.9, 2.2), (0, 0, 0.8), WARM, 420, 36)
        spot((1.5, 1.2, 1.6), (0, 0, 0.6), COOL, 160, 50)
        area((-2.5, -2, 1.2), (0, 0, 0.7), COOL, 8, 2)
        haze(0.045)
        area((1.6, -2.2, 1.5), (0, 0, 0.6), KEY, 22, 1.2)
        camera((0.3, -2.9, 0.98), (0.0, 0, 0.71), 62, 1.8, (0, -0.04, 0.6))
    elif name == 'amps':      # backline at a low angle
        for i, x in enumerate((-2.15, -1.08, 0.0, 1.08, 2.15)):
            if i != 2:
                place(amp(), (x, 0.25 + abs(x) * -0.12, 0), rz=math.radians(-x * 6))
        place(drums(), (0, -0.05, 0.0))
        place(wedge(), (-1.0, -1.25, 0), rz=math.radians(170))
        place(wedge(), (1.05, -1.3, 0), rz=math.radians(190))
        for x, c in ((-2.4, WARM), (-0.8, COOL), (0.8, COOL), (2.4, WARM)):
            place(lamp(), (x, 0.7, 3.0), rot=(math.radians(-28), math.radians(-x * 9), 0))
            spot((x, 0.55, 2.8), (x * 0.35, -1.4, 0), c, 330, 24, 0.35)
        for x in (-2, 0, 2):
            place(truss(), (x, 0.75, 3.35))
        spot((0, -3.5, 3.5), (0, 0, 0.6), KEY, 260, 60)
        area((-3.5, -2.5, 1.5), (0, 0, 1.2), WARM, 40, 1.5)
        area((3.5, -2.5, 1.5), (0, 0, 1.2), COOL, 40, 1.5)
        area((0, -0.6, 4.6), (0, 0.8, 3.4), COOL, 30, 3)
        haze(0.06)
        camera((-0.9, -4.3, 0.72), (0.1, 0, 1.45), 32, 2.2, (0, -0.1, 0.8))
    elif name == 'wide':      # whole stage from the floor, used behind the hero and as share art
        for s in (-1, 1):
            for k in range(2):
                place(amp(), (s * (1.95 + k * 1.02), 0.45 - k * 0.35, 0), rz=math.radians(-s * (8 + k * 9)))
            place(wedge(), (s * 0.95, -1.1, 0), rz=math.radians(180 + s * 12))
        place(drums(), (0, 0.8, 0))
        place(mic(), (0, -0.55, 0))
        place(guitar(), (-1.28, -0.35, 0.73), rot=(math.radians(-9), 0, math.radians(14)))
        place(stand(), (-1.28, -0.35, 0), rz=math.radians(14))
        for x in (-4, -2, 0, 2, 4):
            place(truss(), (x, 0.9, 3.5))
        for i, x in enumerate((-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6)):
            c = (WARM, COOL)[i % 2]
            place(lamp(), (x, 0.85, 3.15), rot=(math.radians(-22), math.radians(-x * 8), 0))
            spot((x, 0.72, 2.95), (x * 0.5, -1.5, 0), c, 260, 17, 0.3)
        spot((0, -4, 3.8), (0, 0, 0.7), KEY, 320, 65)
        area((-4.5, -2.5, 1.5), (-1, 0, 1.0), WARM, 55, 1.5)
        area((4.5, -2.5, 1.5), (1, 0, 1.0), COOL, 55, 1.5)
        area((0, -0.6, 4.8), (0, 0.9, 3.5), COOL, 40, 4)
        spot((-3, 2.6, 2.5), (-1, -0.4, 0.6), WARM, 300, 40)
        haze(0.055)
        camera((0, -6.0, 1.25), (0, 0, 1.62), 33, 3.5, (-1.2, -0.3, 0.8))


def render(name, samples, width):
    still(name)
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.volume_step_rate = 2.0
    scene.cycles.max_bounces = 5
    scene.render.resolution_x = width
    scene.render.resolution_y = width * 9 // 16
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = {'guitar': 0.55, 'amps': 0.9, 'wide': 1.0}[name]
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = OUT + name + '.png'
    bpy.ops.render.render(write_still=True)


args = sys.argv[1:]
if args[0] == 'glb':
    export_glb()
else:
    render(args[1], int(args[2]), int(args[3]))
