# Modelos 3D

Mallas convertidas con `scripts/blender_malla.py` y dibujadas con `kit/malla.mjs`. Cada figura que use una debe
llevar su crédito en el pie.

| Archivo | Equipo | Origen | Licencia | Crédito para el pie |
|---|---|---|---|---|
| `jumbo.json` (15 000 caras, para simuladores) y `jumbo-detalle.json` (30 000, para figuras grandes) | Jumbo de un brazo | "Mining Drill Rig" de tagika en Sketchfab (sketchfab.com/models/b7f7217e13fb4bd78c05fcb9b1537bb9), generado con Meshy | CC BY 4.0 | Modelo del jumbo: "Mining Drill Rig", tagika (Sketchfab), CC BY 4.0. |

Conversión usada: `--largo 11.5 --adelante -x --colores --pliegue 55` (largo supuesto para un jumbo de un brazo
con viga de 12 pies; el modelo no corresponde a un equipo con ficha). Piezas por color de la textura:
`pintura`, `negro`, `azul`, `acero`. Es una sola pieza: la pluma no se puede mover por separado.

| `scoop.json` (4 234 caras) | Scoop (LHD) tipo CAT R1700 | Modelado para esta skill en Blender con `modelos/fuentes/scoop_modelo.py`, a partir de vistas de referencia | Propio | No necesita crédito. |

El scoop se rehace con `blender -b -P modelos/fuentes/scoop_modelo.py -- scoop.blend vista` y se convierte con
`scripts/blender_malla.py scoop.blend scoop.json --adelante x` (sin `--colores`: las piezas salen de los materiales
`pintura`, `negro`, `vidrio`, `acero`). Mide 11,3 m; en los simuladores se escala según el tamaño del cucharón.
