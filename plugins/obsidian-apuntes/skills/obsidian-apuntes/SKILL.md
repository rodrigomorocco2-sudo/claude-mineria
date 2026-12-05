---
name: obsidian-apuntes
description: Trabaja con el vault de Obsidian del usuario y su sistema de apuntes de Ingeniería de Minas (plantillas estilo artículo científico en dos columnas, CSS, exportación a PDF). Úsala cuando el usuario mencione Obsidian, su vault, plantillas de apuntes, "mis apuntes", exportar un apunte a PDF, crear una nota o plantilla nueva para un curso, o quiera cambiar el formato de sus apuntes. También cuando pida apuntes de Mecánica de Rocas, Ingeniería de Rocas u otro curso para pasarlos a Obsidian.
---

# Obsidian: apuntes del usuario

Skill con todo lo acordado con el usuario sobre su vault. Responde en español. Todo se hace editando archivos; no hace falta MCP ni control de ventanas.

## Dónde está todo

- Carpeta de trabajo: `%USERPROFILE%\OBSIDIAN\`
- **Vault (bóveda): `...\OBSIDIAN\BASE DE DATOS\`**
  - `Plantillas\`: las plantillas (plugin Plantillas del núcleo, ya activado y apuntando ahí).
  - `<Curso>\`: una carpeta por curso (ej. `Mecánica de Rocas\`) con las notas.
  - `BSG Institute\`: curso aparte (programa internacional de mecánica de rocas de BSG Institute, dictado por ingenieros de Chile). **No mezclar con `Mecánica de Rocas\`.** Una subcarpeta numerada por tema: `01 Deformación y matrices\`, `02 Definición de unidades geotécnicas\`; luego vendrán Q de Barton, RMR, etc. (`03 ...`, `04 ...`). En las notas, `curso: BSG Institute` y tag `bsg-institute`. Las figuras de este curso van en `Figuras\` con prefijo `bsg_`. Los PDF de clase se llaman como `020-C2S2B1` (Capítulo 2, Sesión 2, Bloque 1).
  - `.obsidian\snippets\apuntes.css`: estilo (activado en `appearance.json`).
  - `Manual\`: **manual de consulta del usuario** (00 Índice, 01 Guía de Markdown, 02 Guía de LaTeX y fórmulas, 03 Herramientas - figuras y PDF, 04 Plantillas, estilo y plugins). Si cambias herramientas, reglas de estilo o plantillas, **actualiza también el manual**.
  - `Figuras\`: figuras SVG generadas.
- **Otra bóveda, aparte: `...\OBSIDIAN\CURSOS DEL GRUPO\`**: documentación del sistema de descarga y publicación de cursos (descargadores, «Publicar cursos», skill `formato-cursos-drive`, respaldo de código). No es de apuntes: **no** usa las reglas de estilo de abajo (ni dos columnas ni plantillas). Empieza en `00 Inicio.md`; mantén al día `Pendientes.md` y agrega una nota por sesión en `Bitácora\`.
- `...\OBSIDIAN\HERRAMIENTAS\`: programas de Python: `mohr.py` (+`mohr.bat`), `exportar_pdf.py` (+`pdf.bat`) y `analizar_video.py` (+`video.bat`).
- **Analizar un video** (clase grabada, examen resuelto): `python "...\HERRAMIENTAS\analizar_video.py" "<video>" [--desde 4:00 --hasta 22:00 --cada 10 --recorte x,y,w,h]`. Saca capturas que cambian + hojas de contacto + `transcripcion.txt` (faster-whisper, local; sin GPU usa CPU small, ~1/3 de la duración). Lee primero `hojas\`, luego `capturas\` y la transcripción. Explicado en `Manual\06 Analizar videos con Claude.md`. Primer uso: clase de Concesiones del 23/11/2026 → nota `Concesiones y Legislación Minera\Método del profesor - Impuesto especial, regalía y gravamen.md`.
- `...\OBSIDIAN\PDFs\`: aquí salen los PDF.
- Copias de respaldo de todo (plantillas, CSS, scripts, manual, ejemplos) en `assets\` dentro de esta skill. Si algo del vault se pierde o se rompe, restáuralo desde ahí.

Si el usuario trabaja en otra carpeta, confirma la ruta del vault antes de tocar nada.

## Reglas de estilo (decididas por el usuario)

1. **Estilo artículo científico**, en **dos columnas** (propiedad `cssclasses: dos-columnas`). Estructura: Resumen, Palabras clave, 1. Introducción, 2. Marco teórico, 3. Formulación, 4. Método y ejemplo resuelto, 5. Resultados y figuras, 6. Discusión, 7. Conclusiones, Preguntas para repasar, Referencias.
2. **Cuadros (callouts) SOLO para fórmulas clave**: `> [!formula] Título (n)`. Nada más va en cuadro: ni resumen, ni definiciones, ni ejemplos, ni "ojo", ni preguntas. El usuario decide qué es importante.
3. **Sin colores.** Solo el título principal (H1) va en rojo con subrayado. Los demás títulos y negritas, en negro. Cuadros en gris.
4. **Ecuaciones de ejercicios**: en bloque `$$ ... $$` propio, centradas, sin cuadro y fuera del texto corrido. Ecuaciones dentro de una frase: `$...$`.
5. Etiquetas en negrita dentro del texto, no cuadros: `**Resumen.**`, `**Palabras clave:**`, `**Término.** definición`, `**Datos:**`, `**Planteamiento:**`, `**Cálculo:**`, `**Resultado:**`, `**Ojo:**`. El PDF reconoce un párrafo que empieza con `**Resumen` y lo pone a todo el ancho.
6. Preguntas de repaso como lista, no cuadro.
7. Propiedades (frontmatter) en cada nota: `curso`, `tema`, `fecha`, `tipo`, `estado`, `prioridad`, `cssclasses`, `tags`.
8. Usa solo contenido que el usuario dio (sus apuntes, PDFs, fuentes). Si añades un cálculo o dato propio, dilo para que lo revise.

## Plantillas actuales (en `Plantillas\`)

- **Apunte de clase** (la completa, en dos columnas)
- **Concepto** (definición corta + fórmula)
- **Ejercicio resuelto** (datos, planteamiento, desarrollo, resultado)
- **Lectura de artículo** (resumen de paper)

Sintaxis del plugin Plantillas: `{{title}}`, `{{date:YYYY-MM-DD}}`. Se insertan con Ctrl+P → "Plantillas: Insertar plantilla". El usuario irá pidiendo más plantillas por curso: crea cada una en `Plantillas\` siguiendo las reglas de arriba, y copia el resultado a `assets\plantillas\` de esta skill.

## Flujos

**Crear una nota o plantilla nueva:** escribe el `.md` directamente en la carpeta del curso o en `Plantillas\`. Obsidian lo detecta solo.

**Pasar apuntes del usuario (PDF/foto de su cuaderno) a Obsidian:** lee las páginas, conserva su contenido y su estructura, y escríbelo con la plantilla "Apunte de clase". Sus apuntes a mano usan: títulos, definiciones subrayadas, ecuaciones resaltadas, tablas comparativas y preguntas tipo "¿qué hace…?".

**Exportar a PDF:**
```
"%USERPROFILE%\OBSIDIAN\HERRAMIENTAS\pdf.bat" "Nombre de la nota"
```
Busca la nota por nombre en el vault, genera el PDF en `PDFs\` y lo abre. Necesita internet (KaTeX y marked desde cdnjs) y usa Edge o Chrome sin ventanas. Después de generar, revisa el PDF leyéndolo. El estilo del PDF vive dentro de `exportar_pdf.py` (variable `CSS`), no en el CSS de Obsidian.

**Cambiar el formato:** el usuario dirá qué cambiar. Para la vista en Obsidian edita `apuntes.css`; para el PDF edita `exportar_pdf.py`; para el contenido, las plantillas. Mantén sincronizadas las copias en `assets\`.

## Figuras y diagramas

- Las figuras se guardan en `BASE DE DATOS\Figuras\` y se insertan con `![[nombre.svg]]`, seguidas del pie en cursiva (`*Figura 1. ...*`).
- **Preferir SVG** (es texto: Claude lo puede leer sin ver la imagen) y **Mermaid** para diagramas de proceso. Evitar PNG cuando se pueda.
- Bajo cada figura va un comentario HTML con el comando y los datos que la generan, para poder leerla rápido después: `<!-- figura: mohr.py --s1 10 --s3 2 --theta 30 | datos: ... -->`. Es invisible en la vista de lectura y en el PDF.
- Cada SVG lleva sus datos dentro (`<title>`, `<desc>`, atributos `data-*`).
- **Círculo de Mohr:** `python "%USERPROFILE%\OBSIDIAN\HERRAMIENTAS\mohr.py" --s1 10 --s3 2 --theta 30`. Sin dependencias. Dibuja ejes σ y τ, círculo, centro C, ángulo 2θ, punto (σn; τ) con sus proyecciones. Opciones: `--c --phi` (envolvente de Mohr-Coulomb), `--tipo corte-puro --tau 3 | compresion-uniaxial --s1 10 | traccion-uniaxial --s3 -4 | hidrostatico --s1 5`, `--falla --s3 2 --c 1.5 --phi 30` (círculo tangente a la envolvente: calcula σ1 de falla y θ = 45° + φ/2), `--salida nombre.svg`. Compresión positiva: la posición del círculo (derecha/izquierda/centrado en el origen) cambia con el estado de esfuerzo. Copia de respaldo en `assets\mohr.py`.
- Probado: corte puro, tracción uniaxial, falla, tensión triaxial, hidrostático y compresión uniaxial con envolvente. Revisa la figura renderizando el SVG con Edge headless antes de dar por buena una variante nueva.
- Revisar la figura generada: renderizarla con Edge headless (`--screenshot`) y mirar el PNG antes de insertarla.
- Los PDF incluyen las figuras SVG tal cual. Mermaid todavía NO se dibuja en el PDF (habría que añadir mermaid.js a `exportar_pdf.py`).
- **Taludes:** `python "...\HERRAMIENTAS\taludes.py"` regenera `mr_geometria_talud.svg`, `mr_planar_casos.svg`, `mr_fs_zw.svg`, `mr_dovelas.svg` y `mr_volcamiento.svg` (blanco/negro/gris, datos en `<desc>`). En rotura planar, z se mide desde el nivel de la cresta en ambos casos; caso a si z/H < 1 − tanψp/tanψf. Copia en `assets\taludes.py`. Usadas en las notas "Clase 10 - Ingeniería de rocas en minería superficial" y "Clase 11 - Rotura planar, cuña, circular y volcamiento". `mohr.py --salida` guarda relativo a `Figuras\` (no pasar una ruta con `..\BASE DE DATOS\Figuras`).
- Pendiente: más tipos de gráficas cuando el usuario las pida (envolventes, estereogramas, etc.): crear un script por tipo junto a `mohr.py`.
- En el PDF a dos columnas, las fórmulas largas y las tablas de más de 4–5 columnas se desbordan: partir ecuaciones en varias `$$` (o `aligned`) y mantener tablas angostas; revisar siempre el PDF.

## Lecciones aprendidas (no repetir errores)

- **Las dos columnas solo se ven en Vista de lectura** (Ctrl+E), no al editar. Lo hace el CSS sobre `.markdown-preview-sizer` con `!important`.
- `exportar_pdf.py` guarda aparte el código (``` y `...`) antes de convertir callouts, embeds y fórmulas. Sin eso, un `$` o un `> [!formula]` dentro de un bloque de código rompía el PDF (se vio al exportar el manual). El PDF usa KaTeX y Obsidian usa MathJax: casi todo coincide, pero revisa fórmulas raras.
- El plugin de LaTeX y el de dibujo que el usuario dice haber instalado NO aparecían en el vault (no hay `.obsidian\plugins`). No afirmes cuáles son; el manual solo menciona Latex Suite y Excalidraw como ejemplos, con la aclaración correspondiente. Los dibujos de Excalidraw no se pueden leer rápido: si importan, exportarlos a SVG/PNG con descripción.
- **La exportación nativa de Obsidian a PDF NO respeta las columnas ni los colores** (el tema Retroma los pisa). No insistas con CSS para eso: usa `pdf.bat`.
- **Antes de borrar o sobrescribir en `.obsidian\`**, léelo: el usuario cambia ahí el tema y los plugins. Una vez se sobrescribió `appearance.json` y se perdió la selección del tema (Retroma). Tema actual: Retroma, modo "moonstone", acento `#b8f55c`. No toques `appearance.json` sin leerlo y conservar `cssTheme`, `accentColor` y `theme`.
- **Cierra Obsidian antes de borrar el contenido del vault**; si no, lo recrea. Borrar siempre a la Papelera de reciclaje, y pedir confirmación antes de borrar nada.
- Obsidian reescribe `core-plugins.json` al abrirse; es normal.
- **Prefiere archivos y comandos sobre control de ventanas** (computer-use): el usuario lo considera demasiado costoso en tokens. Úsalo solo si es imprescindible.
- No existe un MCP oficial de Obsidian en el registro de conectores. No hace falta: el vault son archivos `.md`.
- En `.md` con callouts, el `>` de cada línea es obligatorio, y las ecuaciones `$$` dentro de un callout también llevan `>`.

## Contexto del usuario

Pensada para estudiantes de Ingeniería de Minas (Mecánica/Ingeniería de Rocas, Cálculo, Métodos de Explotación Subterránea). Usa también NotebookLM (skill `notebooklm`) para consultar fuentes. Sus apuntes a mano son densos, a dos columnas, con ecuaciones resaltadas.
