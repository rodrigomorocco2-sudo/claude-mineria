# Convierte un modelo 3D (glb, gltf, obj, fbx, stl, blend) en una malla liviana para kit/malla.mjs.
#
#   blender -b -P scripts/blender_malla.py -- entrada.glb salida.json [--largo 8.9] [--caras 3000]
#           [--adelante x|-x|y|-y] [--partes nombre1,nombre2] [--demo]
#
# Junta todos los objetos de malla, aplica sus modificadores y transformaciones, lo simplifica hasta unas
# `--caras` caras (decimate), lo apoya en el piso (z = 0), lo centra a lo ancho, lo gira para que mire hacia +x
# y lo escala para que mida `--largo` metros. Guarda:
#   { "v": [[x, y, z], ...] en metros, "f": [[i, j, k, ...], ...], "p": [índice de pieza por cara],
#     "partes": [nombres], "e": [[i, j], ...] aristas marcadas (ángulo > 30° o borde), "medidas": {...} }
# Las piezas salen de los objetos o materiales del modelo, para pintarlas distinto (cuerpo, llantas, vidrio).
# `--demo` arma una pieza de prueba con formas curvas y huecas en vez de leer un archivo.
import json
import math
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def option(name, default):
    if name in argv:
        return argv[argv.index(name) + 1]
    return default


demo = "--demo" in argv
paths = [a for a in argv if not a.startswith("--") and argv[argv.index(a) - 1] not in ("--largo", "--caras", "--adelante", "--partes", "--pliegue", "--planar")]
source = None if demo else paths[0]
target = paths[-1]
length = float(option("--largo", "0"))
faces = int(option("--caras", "3000"))
forward = option("--adelante", "x")
# Ángulo mínimo entre caras para marcar una arista. 30° en modelos limpios; 50–60° en escaneos o modelos hechos
# con IA, cuya superficie irregular llena el dibujo de rayas.
crease = float(option("--pliegue", "30"))

bpy.ops.wm.read_factory_settings(use_empty=True)

if demo:
    # Pieza de prueba: un cuerpo con chaflanes y un hueco, dos llantas y una cabina inclinada.
    bpy.ops.mesh.primitive_cube_add(size=1)
    body = bpy.context.object
    body.name = "cuerpo"
    body.scale = (4.0, 1.1, 0.5)
    body.location = (0, 0, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    bev = body.modifiers.new("chaflan", "BEVEL")
    bev.width = 0.18
    bev.segments = 3
    for x in (-1.3, 1.3):
        for y in (-1.25, 1.25):
            bpy.ops.mesh.primitive_cylinder_add(radius=0.62, depth=0.45, vertices=28, location=(x, y, 0.62), rotation=(math.pi / 2, 0, 0))
            bpy.context.object.name = "llanta"
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.6, -0.55, 1.95))
    cab = bpy.context.object
    cab.name = "cabina"
    cab.scale = (1.2, 0.9, 0.9)
    bpy.ops.object.transform_apply(scale=True)
    me = cab.data
    for v in me.vertices:
        if v.co.z > 0 and v.co.x > 0:
            v.co.x -= 0.35
else:
    ext = source.lower().rsplit(".", 1)[-1]
    if ext in ("glb", "gltf"):
        bpy.ops.import_scene.gltf(filepath=source)
    elif ext == "obj":
        bpy.ops.wm.obj_import(filepath=source)
    elif ext == "fbx":
        bpy.ops.import_scene.fbx(filepath=source)
    elif ext == "stl":
        bpy.ops.wm.stl_import(filepath=source)
    elif ext == "blend":
        bpy.ops.wm.open_mainfile(filepath=source)
    else:
        raise SystemExit("formato no soportado: " + ext)

meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
if not meshes:
    raise SystemExit("el modelo no tiene mallas")

# Una malla por objeto con todo aplicado, y el nombre de pieza de cada cara (objeto, o material si lo hay).
deps = bpy.context.evaluated_depsgraph_get()
bm = bmesh.new()
names = []
part_layer = bm.faces.layers.int.new("parte")


def part_of(obj, face_material):
    mats = obj.data.materials
    label = obj.name.split(".")[0]
    if mats and face_material < len(mats) and mats[face_material]:
        label = label + "/" + mats[face_material].name.split(".")[0]
    if label not in names:
        names.append(label)
    return names.index(label)


for obj in meshes:
    ev = obj.evaluated_get(deps)
    me = ev.to_mesh()
    me.transform(obj.matrix_world)
    start = len(bm.faces)
    tmp = bmesh.new()
    tmp.from_mesh(me)
    labels = [part_of(obj, f.material_index) for f in tmp.faces]
    tmp.to_mesh(me)
    tmp.free()
    bm.from_mesh(me)
    bm.faces.ensure_lookup_table()
    for i, label in enumerate(labels):
        bm.faces[start + i][part_layer] = label
    ev.to_mesh_clear()

bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)

# Orientación: el modelo debe mirar hacia +x.
turn = {"x": 0, "-x": math.pi, "y": -math.pi / 2, "-y": math.pi / 2}[forward]
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(turn, 3, "Z"))

# Simplificación: decimate colapsando aristas hasta el número de caras pedido.
out = bpy.data.meshes.new("malla")
bm.to_mesh(out)
bm.free()
obj = bpy.data.objects.new("malla", out)
bpy.context.scene.collection.objects.link(obj)
# --suavizar: borra la superficie irregular (escaneos, modelos hechos con IA) antes de simplificar. Primero
# simplifica con colapso de aristas a un número intermedio, para que los planos se vuelvan planos, y luego
# junta las caras casi coplanares (decimate "planar") en polígonos más grandes.
if "--suavizar" in argv and len(out.polygons) > faces * 4:
    pre = obj.modifiers.new("previo", "DECIMATE")
    pre.ratio = faces * 4 / len(out.polygons)
    sm = obj.modifiers.new("suavizar", "SMOOTH")
    sm.factor = 0.5
    sm.iterations = 2
    flat = obj.modifiers.new("planos", "DECIMATE")
    flat.decimate_type = "DISSOLVE"
    flat.angle_limit = math.radians(float(option("--planar", "8")))
    ev = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    out = bpy.data.meshes.new_from_object(ev)
    obj.modifiers.clear()
    obj.data = out
if len(out.polygons) > faces:
    dec = obj.modifiers.new("simplificar", "DECIMATE")
    dec.ratio = faces / len(out.polygons)
    dec.use_collapse_triangulate = False
    ev = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    out = bpy.data.meshes.new_from_object(ev)

# Apoyar en el piso, centrar a lo ancho, poner el frente en x = 0 y escalar al largo pedido.
xs = [v.co.x for v in out.vertices]
ys = [v.co.y for v in out.vertices]
zs = [v.co.z for v in out.vertices]
size = max(xs) - min(xs)
scale = length / size if length > 0 else 1
shift = Vector((-max(xs), -(max(ys) + min(ys)) / 2, -min(zs)))
verts = [[round((v.co.x + shift.x) * scale, 4), round((v.co.y + shift.y) * scale, 4), round((v.co.z + shift.z) * scale, 4)] for v in out.vertices]

bm = bmesh.new()
bm.from_mesh(out)
layer = bm.faces.layers.int.get("parte")
bm.faces.ensure_lookup_table()
face_list = [[v.index for v in f.verts] for f in bm.faces]
part_list = [f[layer] if layer else 0 for f in bm.faces]

# --colores: cuando el modelo viene en una sola pieza (escaneos, modelos hechos con IA), las piezas salen del
# color de la textura en el centro de cada cara: pintura, negro (llantas, mangueras), azul y acero.
if "--colores" in argv:
    import colorsys

    import numpy as np

    image = None
    for mat in bpy.data.materials:
        if mat.use_nodes:
            for node in mat.node_tree.nodes:
                if node.type == "TEX_IMAGE" and node.image and any(link.to_socket.name == "Base Color" for link in node.outputs[0].links):
                    image = node.image
    uv = bm.loops.layers.uv.active
    if image is None or uv is None:
        raise SystemExit("--colores necesita una textura de color y coordenadas UV")
    w, h = image.size
    px = np.empty(w * h * 4, dtype=np.float32)
    image.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)
    names = ["pintura", "negro", "azul", "acero"]
    part_list = []
    for f in bm.faces:
        u = sum(l[uv].uv.x for l in f.loops) / len(f.loops) % 1
        v = sum(l[uv].uv.y for l in f.loops) / len(f.loops) % 1
        r, g, b = px[min(h - 1, int(v * h)), min(w - 1, int(u * w)), :3]
        hue, sat, val = colorsys.rgb_to_hsv(float(r), float(g), float(b))
        if sat > 0.35 and 0.05 < hue < 0.2 and val > 0.25:
            part_list.append(0)
        elif sat > 0.3 and 0.5 < hue < 0.72:
            part_list.append(2)
        elif val < 0.33:
            part_list.append(1)
        else:
            part_list.append(3)
    layer = True
edges = []
for e in bm.edges:
    if len(e.link_faces) != 2:
        edges.append([e.verts[0].index, e.verts[1].index])
    else:
        a, b = e.link_faces
        if a.normal.angle(b.normal, 0) > math.radians(crease) or part_list[a.index] != part_list[b.index]:
            edges.append([e.verts[0].index, e.verts[1].index])
bm.free()

data = {
    "v": verts,
    "f": face_list,
    "p": part_list,
    "partes": names or ["cuerpo"],
    "e": edges,
    "medidas": {
        "largo": round((max(xs) - min(xs)) * scale, 3),
        "ancho": round((max(ys) - min(ys)) * scale, 3),
        "alto": round((max(zs) - min(zs)) * scale, 3),
        "caras": len(face_list),
    },
}
with open(target, "w", encoding="utf8") as fh:
    json.dump(data, fh, separators=(",", ":"))
print("malla", target, data["medidas"], "piezas", data["partes"])
