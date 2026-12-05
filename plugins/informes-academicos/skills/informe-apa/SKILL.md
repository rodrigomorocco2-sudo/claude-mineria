---
name: informe-apa
description: Crea informes, reportes de laboratorio, trabajos y monografías universitarias en Word (.docx) con formato APA 7: portada universitaria con logo opcional, tabla de contenido, Times New Roman 12, interlineado doble, sangría 1,27 cm, títulos APA, figuras y tablas numeradas con nota, y referencias con sangría francesa. Úsala SIEMPRE que el usuario pida un informe, reporte, trabajo, documento académico, monografía o "documento en formato APA", aunque no mencione la skill.
---

# Informe en formato APA (estilo del usuario)

El formato sale de un informe modelo en Word.
Sus estilos (`plantilla/styles.xml`, numeración, encabezado con número de página)
se reutilizan tal cual, así que el resultado queda idéntico. **No construyas el .docx a mano**: escribe un JSON
de contenido y ejecuta el script.

## Flujo de trabajo

1. Reúne lo necesario. Si falta, pregunta brevemente: título, curso, autores (formato `Apellidos, Nombres`),
   docente (opcional), y las imágenes/datos si hay figuras o tablas. Datos por defecto de la portada:
   - universidad: `Universidad Nacional de San Agustín de Arequipa`
   - facultad: `Facultad de Geología, Geofísica y Minas`
   - lugar: `Arequipa – Perú`, anio: año actual
2. Redacta el contenido en español académico (APA 7): tercera persona, citas en el texto `(Autor, año)` o
   `Autor (año)`, y cada cita con su entrada en Referencias. No inventes fuentes, datos ni resultados: si
   no los tienes, deja `[COMPLETAR: ...]` y avísale al usuario.
   **No entregues puro texto:** acompaña cada capítulo con figuras. Usa tres tipos:
   - **Diagramas** (flujos, procesos, clasificaciones, esquemas de bloques): SIEMPRE con el bloque `diagrama`
     (formas nativas de Word, formato del usuario). **Nunca** dibujes diagramas de cajas con matplotlib u otra imagen.
   - **Imágenes referenciales** (fotos o esquemas reales del equipo, método, mineral, lugar): búscalas en fuentes
     de licencia libre (Wikimedia Commons, vía su API) y cítalas en la nota y en Referencias con autor, año,
     título, licencia y URL. Guárdalas en `img/` dentro de la carpeta del informe. Apunta a una por subtema importante.
   - **Gráficos de datos** (curvas, barras): con matplotlib está bien (Times New Roman, fondo blanco).
3. Guarda el JSON (UTF-8) en la carpeta de trabajo, junto a las imágenes (rutas relativas al JSON o absolutas).
4. Ejecuta (desde PowerShell, o desde Bash haciendo antes `cd ~` si la ruta actual es muy larga):
   ```
   python "$HOME/.claude/skills/informe-apa/scripts/generar_informe.py" contenido.json "Nombre del informe.docx"
   ```
   Solo necesita Python estándar (no requiere python-docx).
5. Entrega el .docx. Recuérdale que al abrirlo Word pregunta si actualizar campos: debe responder **Sí**
   para que se llene la tabla de contenido (o clic derecho en el índice → Actualizar campo).

## Formato que aplica (no lo cambies salvo que el usuario lo pida)

| Elemento | Formato |
|---|---|
| Página | Carta 21,59 × 27,94 cm, márgenes 2,54 cm, número de página arriba a la derecha |
| Letra | Times New Roman 12, negro, idioma es-PE |
| Párrafo | Interlineado doble, sangría de primera línea 1,27 cm, alineado a la izquierda |
| Título nivel 1 (`h1`) | Negrita, **a la izquierda** (el usuario no quiere títulos centrados) |
| Título nivel 2 (`h2`) | Negrita, a la izquierda |
| Título nivel 3 (`h3`) | Negrita cursiva, a la izquierda |
| Listas | Viñetas ●, interlineado doble |
| Figuras / tablas | `Figura N` en negrita → título en cursiva → imagen/tabla → `Nota.` en cursiva + texto (numeración automática) |
| Tablas | Estilo APA: solo líneas horizontales (arriba y abajo del encabezado y al final), letra 11, centrado, encabezado repetido en cada página |
| Referencias | Página nueva, título a la izquierda, sangría francesa 1,27 cm, interlineado doble, orden alfabético automático |
| Diagramas (`diagrama`) | Formas nativas de Word agrupadas: cuadros sin relleno, borde negro 1,5 pt, texto negro Times 10 centrado; flechas verdes #538135 de 2,25 pt con punta triangular |
| Portada | Universidad (16 pt negrita), facultad (14 pt negrita), logo, título en negrita, curso, "Elaborado por:" y autores |

Numeración de títulos: numera desde `1. Introducción`, luego `1.1. Contexto`, `1.2. Objetivos`, `2. ...`,
`4.2.1. ...` — escribe el número dentro del `texto`. Todos los títulos (h1, h2, h3) van pegados a la izquierda.

## Estructura del JSON

```json
{
  "portada": {
    "universidad": "Universidad Nacional de San Agustín de Arequipa",
    "facultad": "Facultad de Geología, Geofísica y Minas",
    "escuela": "Escuela Profesional de Ingeniería de Minas",
    "logo": null,
    "titulo": "Reporte de Laboratorio ...",
    "subtitulo": "opcional",
    "curso": "Ingeniería de Rocas 1",
    "docente": "opcional",
    "autores": ["Apellido Apellido, Nombre Nombre"],
    "lugar": "Arequipa – Perú",
    "anio": 2026
  },
  "indice": true,
  "bloques": [
    {"tipo": "h1", "texto": "Introducción"},
    {"tipo": "p", "texto": "Párrafo con **negrita**, *cursiva*, m^3^ y H~2~O (Hoek y Brown, 1997)."},
    {"tipo": "h1", "texto": "2. Objetivos", "nueva_pagina": true},
    {"tipo": "h2", "texto": "2.1. Objetivo general"},
    {"tipo": "lista", "items": ["Primer objetivo.", "Segundo objetivo."]},
    {"tipo": "figura", "titulo": "Plano de ubicación", "imagen": "img/plano.png", "ancho_cm": 15,
     "nota": "Elaborado a partir de ..."},
    {"tipo": "tabla", "titulo": "Contenido de humedad", "encabezados": ["N.°", "Característica", "Valor"],
     "filas": [["1", "Peso húmedo (g)", "72,63"]], "anchos": [1, 4, 2], "nota": "Valores obtenidos ..."},
    {"tipo": "diagrama", "titulo": "Circuito de molienda", "nota": "Elaborado por el grupo.",
     "nodos": [{"id": "m", "x": 0, "y": 0.5, "w": 3.2, "h": 1.2, "texto": "Molienda
(molino de bolas)"},
               {"id": "c", "x": 4.4, "y": 0.5, "w": 3.6, "h": 1.2, "texto": "Clasificación"},
               {"id": "f", "x": 4.4, "y": 3.0, "w": 3.6, "h": 1.0, "texto": "Flotación", "forma": "redondeado"}],
     "flechas": [{"de": "m", "a": "c", "texto": "B1"}, {"de": "c", "a": "f", "texto": "Rebose"},
                 {"de": "c", "a": "m", "desde": "arriba", "hasta": "arriba", "via": [[6.2, 0.1], [1.6, 0.1]], "punteada": true}]},
    {"tipo": "cita_bloque", "texto": "Cita textual de 40 o más palabras ... (Autor, año, p. 12)"},
    {"tipo": "salto"},
    {"tipo": "referencias", "items": ["Hoek, E. y Brown, E. T. (1997). Practical estimates of rock mass strength. *International Journal of Rock Mechanics and Mining Sciences, 34*(8), 1165–1186. https://doi.org/10.1016/S1365-1609(97)80069-X"]}
  ]
}
```

Detalles:
- `portada: false` la omite; `"logo": null` (por defecto) va sin logo; `"logo": "ruta.png"` pone el logo de tu universidad.
- `indice: false` omite la tabla de contenido.
- Tipos de bloque: `h1`, `h2`, `h3`, `p`, `p_sin_sangria`, `cita_bloque`, `lista`, `figura`, `diagrama`, `tabla`, `salto`, `referencias`.
- `h1`/`h2`/`h3` aceptan `"nueva_pagina": true` y `"centrado": true` (solo si el usuario lo pide).
- Diagrama: coordenadas en cm desde la esquina superior izquierda del lienzo (ancho útil máx. 16,5 cm; si
  omites `ancho_cm`/`alto_cm` se calculan). Nodo: `id, x, y, w, h, texto` (`
` separa líneas), opcionales
  `forma` (`rect`, `redondeado`, `elipse`, `rombo`, `terminal`, `datos`, `cilindro`, `hexagono`), `negrita`,
  `tam` (pt, por defecto 10), `relleno` (hex, por defecto sin relleno), `borde: false`. Flecha: `de, a`; sale y
  entra por el lado más directo, o fuerza `desde`/`hasta` (`der`, `izq`, `arriba`, `abajo`); `via: [[x,y],...]`
  hace codos rectos; `texto` (etiqueta), `texto_pos: [x,y]`, `punteada`, `doble`. `textos: [{x,y,w,texto}]`
  agrega rótulos sueltos. Deja ≥ 1 cm entre cajas para que se vean las flechas; los textos de cajas deben caber
  (≈ 0,19 cm por carácter a 10 pt). Revisa el PDF renderizado.
- Tabla: `anchos` son proporciones relativas; `"alinear": "center" | "left" | "primera_izq"`.
- Figura: imágenes PNG/JPG/GIF; `ancho_cm` máx. 16,5 (se limita el alto a 19 cm).
- Formato en línea dentro de cualquier texto: `**negrita**`, `*cursiva*`, `^superíndice^`, `~subíndice~`, `\n` = salto de línea.
- Referencias APA 7: título de libro y nombre de revista + volumen en *cursiva*; usa "y" entre autores (español).

## Comprobación

Tras generar, si está disponible Word, puedes verificar que abre sin errores y exportar a PDF:
```powershell
$w = New-Object -ComObject Word.Application; $d = $w.Documents.Open((Resolve-Path "Informe.docx").Path)
$d.TablesOfContents | % { $_.Update() }; $d.Save(); $d.SaveAs([ref]((Resolve-Path .).Path + "\Informe.pdf"), [ref]17); $d.Close(); $w.Quit()
```
