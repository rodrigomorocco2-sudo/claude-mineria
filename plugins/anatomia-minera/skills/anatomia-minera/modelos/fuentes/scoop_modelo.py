# Modela un scoop tipo CAT R1700 a partir de vistas de referencia (lateral y superior).
# Las coordenadas de los perfiles están tomadas en píxeles de la vista lateral (x hacia el frente, y hacia abajo,
# suelo en y = 390, parte trasera en x = 35) y se pasan a metros con S. Ejes: x adelante, y izquierda, z arriba.
#   blender -b -P scoop_modelo.py -- salida.blend vista_prefijo
import math
import sys

import bmesh
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
OUT, PREVIEW = args[0], args[1]
S = 11.0 / 1400  # metros por píxel: 11 m de largo total


def P(px, py):
    return ((px - 35) * S, (390 - py) * S)


bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {}


def mat(name, rgb):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    mats[name] = m
    return m


mat("pintura", (0.85, 0.6, 0.1))
mat("negro", (0.05, 0.05, 0.05))
mat("vidrio", (0.35, 0.45, 0.5))
mat("acero", (0.6, 0.6, 0.6))


def finish(obj, material, bevel=0.0, segments=2):
    obj.data.materials.append(mats[material])
    obj.name = material
    if bevel:
        b = obj.modifiers.new("bisel", "BEVEL")
        b.width = bevel
        b.segments = segments
        b.limit_method = "ANGLE"
    return obj


def profile(points_px, y0, y1, material, bevel=0.0):
    """Perfil lateral (cóncavo o convexo) extruido de y0 a y1."""
    pts = [P(*p) for p in points_px]
    bm = bmesh.new()
    verts = [bm.verts.new((x, y0, z)) for x, z in pts]
    face = bm.faces.new(verts)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    for v in [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]:
        v.co.y = y1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("perfil")
    bm.to_mesh(me)
    obj = bpy.data.objects.new("perfil", me)
    bpy.context.scene.collection.objects.link(obj)
    return finish(obj, material, bevel)


def box(x0, x1, y0, y1, z0, z1, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    obj = bpy.context.object
    obj.scale = (x1 - x0, y1 - y0, z1 - z0)
    bpy.ops.object.transform_apply(scale=True)
    return finish(obj, material, bevel)


def cyl(x, y, z, r, depth, axis, material, verts=32, bevel=0.0):
    rot = {"y": (math.pi / 2, 0, 0), "x": (0, math.pi / 2, 0), "z": (0, 0, 0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, vertices=verts, location=(x, y, z), rotation=rot)
    return finish(bpy.context.object, material, bevel, 3)


def tube(points, r, material):
    curve = bpy.data.curves.new("tubo", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = r
    curve.bevel_resolution = 2
    sp = curve.splines.new("POLY")
    sp.points.add(len(points) - 1)
    for p, c in zip(sp.points, points):
        p.co = (*c, 1)
    obj = bpy.data.objects.new("tubo", curve)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj.select_set(False)
    return finish(obj, material)


def arch(cx, cy, r, a0, a1, n=10):
    return [(cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a))) for a in [a0 + (a1 - a0) * i / n for i in range(n + 1)]]


# --- Bastidor trasero: motor, depósitos y paso de la rueda trasera (centro 565, 285; radio 105 px).
HW = 1.28  # medio ancho del bastidor trasero (vista superior: ~2,55 m)
rear = [(62, 302), (40, 152), (98, 120), (630, 128), (795, 140), (800, 328), (690, 328)] + arch(565, 285, 122, 0, 180) + [(445, 318), (150, 318)]
# El bastidor trasero va en tres capas a lo ancho: dos costados y un centro, con el compartimiento del motor
# abierto en el costado derecho (un hueco con el motor y sus piezas a la vista), y el canto de arriba achaflanado.
profile(rear, -HW + 0.28, HW, "pintura", 0.1)
bay = [(120, 290), (110, 150), (450, 150), (450, 290)]
lower = [(62, 302), (55, 290), (445, 290), (445, 318), (150, 318)]
upper = [(40, 152), (98, 120), (630, 128), (795, 140), (800, 160), (450, 150), (110, 150), (45, 165)]
side_front = [(450, 150), (800, 160), (800, 328), (690, 328)] + arch(565, 285, 122, 0, 180)
for poly in (lower, upper, side_front):
    profile(poly, -HW, -HW + 0.3, "pintura", 0.05)
profile(bay, -HW + 0.18, -HW + 0.28, "acero")
# Piezas del motor en el compartimiento abierto: bloque, acumulador, filtros y mangueras.
box(P(150, 0)[0], P(300, 0)[0], -HW + 0.02, -HW + 0.25, P(0, 285)[1], P(0, 205)[1], "acero", 0.04)
cyl(P(330, 0)[0], -HW + 0.14, P(0, 210)[1], 0.17, 0.5, "z", "negro", 20, 0.04)
for xs in (200, 235):
    cyl(P(xs, 0)[0], -HW + 0.12, P(0, 185)[1], 0.07, 0.3, "z", "acero", 12)
tube([(P(130, 0)[0], -HW + 0.1, P(0, 240)[1]), (P(200, 0)[0], -HW + 0.05, P(0, 200)[1]), (P(320, 0)[0], -HW + 0.1, P(0, 170)[1])], 0.035, "negro")
tube([(P(140, 0)[0], -HW + 0.08, P(0, 270)[1]), (P(260, 0)[0], -HW + 0.04, P(0, 190)[1]), (P(420, 0)[0], -HW + 0.1, P(0, 230)[1])], 0.03, "negro")
# Marco trasero alrededor de la rejilla del radiador, con faros y parachoques.
x0, z0 = P(40, 300)
box(x0 - 0.12, x0 + 0.05, -HW + 0.15, HW - 0.15, z0 - 0.2, z0 + 0.25, "pintura", 0.03)
box(-0.02, 0.05, -0.75, 0.75, P(0, 285)[1], P(0, 175)[1], "negro")
for y in (-HW + 0.05, HW - 0.25):
    box(-0.12, 0.08, y, y + 0.2, P(0, 290)[1], P(0, 160)[1], "pintura", 0.03)
    box(-0.13, -0.11, y + 0.04, y + 0.16, P(0, 200)[1], P(0, 170)[1], "negro")
for xs in (430, 470, 510):
    box(P(xs, 0)[0], P(xs + 30, 0)[0], -0.85, 0.85, P(0, 128)[1] - 0.02, P(0, 128)[1] + 0.03, "negro")
# Tambor del enfriador en el costado derecho y tanque redondo.
cyl(*P(390, 0)[:1], -HW - 0.08, P(0, 190)[1], 0.42, 0.18, "y", "pintura", 36, 0.03)
cyl(P(390, 0)[0], -HW - 0.18, P(0, 190)[1], 0.18, 0.06, "y", "acero", 24)
cyl(P(310, 0)[0], -HW - 0.12, P(0, 165)[1], 0.12, 0.35, "z", "negro", 16)
# Faldón del costado con perforaciones.
for i in range(4):
    box(P(285 + i * 20, 0)[0], P(295 + i * 20, 0)[0], -HW - 0.01, -HW + 0.02, P(0, 290)[1], P(0, 260)[1], "negro")

# --- Cabina a la izquierda, sobre el bastidor trasero, con su techo FOPS más ancho y ventanas.
cab = [(625, 140), (642, 60), (782, 60), (792, 140)]
profile(cab, 0.12, 1.42, "pintura", 0.05)
profile([(590, 62), (600, 40), (810, 40), (815, 62)], 0.0, 1.5, "pintura", 0.04)
profile([(655, 135), (662, 80), (755, 80), (755, 135)], 1.42, 1.44, "vidrio")
profile([(784, 80), (790, 80), (790, 135), (784, 135)], 0.35, 1.25, "vidrio")
box(P(793, 0)[0] - 0.01, P(793, 0)[0] + 0.01, 0.35, 1.25, P(0, 132)[1], P(0, 82)[1], "vidrio")

# --- Articulación y bastidor delantero, angosto entre las llantas.
cyl(P(812, 0)[0], 0, P(0, 220)[1], 0.25, 1.0, "z", "acero", 24)
front = [(815, 300), (815, 135), (862, 104), (1075, 100), (1112, 140), (1105, 300)]
profile(front, -0.62, 0.62, "pintura", 0.04)
# Faros sobre el bastidor delantero.
for xs, ys in ((865, 0.45), (1000, 0.5), (1030, -0.5)):
    box(P(xs, 0)[0], P(xs + 22, 0)[0], ys - 0.13, ys + 0.13, P(0, 104)[1], P(0, 72)[1], "pintura", 0.02)
    box(P(xs + 21, 0)[0], P(xs + 23, 0)[0], ys - 0.09, ys + 0.09, P(0, 100)[1], P(0, 78)[1], "negro")

# --- Llantas (rueda trasera y delantera), con aro y cubo.
TR, TW = 0.86, 0.66
for cx, cz in ((P(565, 285)), (P(1020, 278))):
    for side in (1, -1):
        y = side * (HW - TW / 2)
        cyl(cx, y, TR, TR, TW, "y", "negro", 40, 0.12)
        cyl(cx, y + side * 0.02, TR, TR * 0.56, TW, "y", "pintura", 32)
        cyl(cx, y + side * (TW / 2 + 0.03), TR, TR * 0.22, 0.08, "y", "pintura", 24, 0.02)

# --- Brazos de levante, cilindro de volteo y cucharón.
for y in (0.48, -0.62):
    profile([(990, 118), (1010, 98), (1190, 128), (1180, 150)], y, y + 0.14, "pintura", 0.02)
tube([(*[P(905, 0)[0]], 0, P(0, 170)[1]), (P(1150, 0)[0], 0, P(0, 112)[1])], 0.1, "acero")
BW = 1.45
bucket_side = [(1435, 340), (1150, 336), (1118, 300), (1120, 172), (1168, 120), (1280, 108), (1302, 118)]
for y in (BW - 0.06, -BW):
    profile(bucket_side, y, y + 0.06, "pintura", 0.01)
# Fondo y respaldo curvo del cucharón: una cinta a lo ancho con espesor.
curve = [(1430, 338), (1300, 337), (1150, 334), (1124, 312), (1118, 280), (1120, 172), (1165, 122)]
bm = bmesh.new()
rows = []
for y in (-BW + 0.03, BW - 0.03):
    rows.append([bm.verts.new((P(*c)[0], y, P(*c)[1])) for c in curve])
for i in range(len(curve) - 1):
    bm.faces.new((rows[0][i], rows[0][i + 1], rows[1][i + 1], rows[1][i]))
me = bpy.data.meshes.new("cuchara")
bm.to_mesh(me)
shell = bpy.data.objects.new("cuchara", me)
bpy.context.scene.collection.objects.link(shell)
sol = shell.modifiers.new("espesor", "SOLIDIFY")
sol.thickness = 0.07
finish(shell, "pintura")
# Refuerzos del respaldo y dientes de la cuchilla.
for y in (-0.25, 0.25):
    profile([(1160, 125), (1290, 112), (1300, 122), (1175, 140)], y - 0.05, y + 0.05, "pintura")
for i in range(6):
    y = -BW + 0.25 + i * (2 * BW - 0.5) / 5
    box(P(1425, 0)[0], P(1445, 0)[0] + 0.12, y - 0.1, y + 0.1, P(0, 340)[1], P(0, 330)[1], "acero", 0.01)

# Mangueras de la articulación.
for y in (0.3, -0.3):
    tube([(P(780, 0)[0], y, P(0, 200)[1]), (P(812, 0)[0], y * 1.4, P(0, 240)[1]), (P(850, 0)[0], y, P(0, 205)[1])], 0.045, "negro")

# Todo apoyado en el suelo.
bpy.ops.object.select_all(action="SELECT")
low = min((o.matrix_world @ Vector(c)).z for o in bpy.context.scene.objects if o.type == "MESH" for c in o.bound_box)
for o in bpy.context.scene.objects:
    o.location.z -= low
bpy.ops.wm.save_as_mainfile(filepath=OUT)

# Vistas para comparar con las referencias.
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_cavity = True
scene.render.resolution_x, scene.render.resolution_y = 1400, 700
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
scene.collection.objects.link(cam)
cam.data.type = "ORTHO"
cam.data.ortho_scale = 12.5
scene.camera = cam
centre = Vector((5.5, 0, 1.3))
for name, d in {"lado": (0, -1, 0), "iso": (1, -1, 0.8), "atras": (-1, -0.8, 0.6), "arriba": (0, 0, 1)}.items():
    d = Vector(d).normalized()
    cam.location = centre + d * 30
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = f"{PREVIEW}_{name}.png"
    bpy.ops.render.render(write_still=True)
print("listo")
