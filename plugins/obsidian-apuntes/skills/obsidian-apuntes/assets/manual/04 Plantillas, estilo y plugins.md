---
tipo: manual
tags:
  - manual
  - plantillas
---

# Plantillas, estilo y plugins

## Índice

- [[#Cómo usar una plantilla]]
- [[#Mis plantillas]]
- [[#Reglas de estilo]]
- [[#Dos columnas]]
- [[#El archivo de estilo (CSS)]]
- [[#Plugins]]
- [[#Cómo pedir una plantilla nueva]]

## Cómo usar una plantilla

1. Crea una nota nueva (`Ctrl+N`) y ponle el título.
2. Pulsa `Ctrl+P` (paleta de comandos).
3. Escribe "Insertar plantilla" y elige **Plantillas: Insertar plantilla**.
4. Elige la plantilla. Se rellenan solos el título y la fecha.

Las plantillas están en la carpeta `Plantillas`. Son notas normales que puedes editar. Usan dos variables:

| Variable | Se reemplaza por |
| -------- | ---------------- |
| `{{title}}` | el título de la nota |
| `{{date:YYYY-MM-DD}}` | la fecha de hoy, por ejemplo 2026-11-14 |

El plugin **Plantillas** es de los que trae Obsidian. Está activado y apunta a la carpeta `Plantillas` (Ajustes → Plantillas).

## Mis plantillas

| Plantilla | Para qué |
| --------- | -------- |
| Apunte de clase | La completa: Resumen, Introducción, Marco teórico, Formulación, Método y ejemplo, Resultados, Discusión, Conclusiones, Referencias. Sale en dos columnas |
| Concepto | Una definición corta con su ecuación y su interpretación |
| Ejercicio resuelto | Datos, planteamiento, desarrollo paso a paso y resultado |
| Lectura de artículo | Resumen de un paper: problema, método, resultados, límites |

## Reglas de estilo

1. **Estilo artículo científico:** Resumen, Palabras clave, secciones numeradas, Conclusiones, Referencias.
2. **Cuadros solo para fórmulas clave:** `> [!formula] Título (n)`. Lo demás va en texto. Yo decido qué es importante.
3. **Sin colores:** solo el título principal en rojo; el resto, en negrita negra. Los cuadros, en gris.
4. **Ecuaciones de los ejercicios:** en su propia línea con `$$`, centradas, sin cuadro.
5. **Etiquetas en negrita dentro del texto:** `**Resumen.**`, `**Término.**`, `**Datos:**`, `**Planteamiento:**`, `**Cálculo:**`, `**Resultado:**`, `**Ojo:**`.
6. **Preguntas de repaso:** como lista.
7. **Figuras:** en `Figuras`, en SVG, con el pie en cursiva y un comentario oculto con los datos.
8. **Propiedades en cada nota:** `curso`, `tema`, `fecha`, `tipo`, `estado`, `prioridad`, `cssclasses`, `tags`.

### Ejemplo de ejercicio con ecuaciones centradas

```
**Datos:** $\sigma_1 = 10$ MPa, $\sigma_3 = 2$ MPa, $\theta = 30^\circ$.

**Esfuerzo normal:**

$$
\sigma_n = \tfrac{1}{2}(10+2) + \tfrac{1}{2}(10-2)\cos 60^\circ = 8\ \text{MPa}
$$
```

## Dos columnas

Las notas de apuntes llevan en las propiedades:

```
cssclasses:
  - dos-columnas
```

- Las columnas **solo se ven en Vista de lectura** (`Ctrl+E`). Al editar se ve una columna.
- Para una nota de **una sola columna**, borra esa línea.
- El PDF se hace con otro programa y siempre sale en dos columnas (ver [[03 Herramientas - figuras y PDF]]).

## El archivo de estilo (CSS)

Está en `BASE DE DATOS\.obsidian\snippets\apuntes.css`. Controla cómo se ven los apuntes en Obsidian:

- Título principal rojo con subrayado.
- Títulos de sección y negritas sin color.
- Cuadros de fórmula en gris.
- Texto justificado.
- Las dos columnas.

**Activarlo o apagarlo:** Ajustes → Apariencia → Fragmentos de CSS → interruptor de "apuntes".

**Tema:** uso el tema **Retroma** (Ajustes → Apariencia → Temas). El tema cambia la apariencia general; mi archivo de estilo va encima y manda sobre él.

**Importante:** no edites `appearance.json` a mano: ahí está guardado el tema y los fragmentos activos.

## Plugins

En Obsidian hay dos tipos:

- **Complementos del núcleo:** vienen con Obsidian (Plantillas, Canvas, Bases, Vista gráfica...). Se activan en Ajustes → Complementos del núcleo.
- **Complementos de la comunidad:** los instala cada persona.

### Cómo instalar uno de la comunidad

1. Ajustes → **Complementos de la comunidad**.
2. Si dice **Modo restringido**, pulsa el botón para desactivarlo (solo hace falta la primera vez).
3. Pulsa **Explorar** y busca el nombre del plugin.
4. **Instalar**, y luego **Activar**.
5. Si el plugin tiene opciones, aparecen en Ajustes, abajo, en la sección "Opciones de complementos".

### Estado actual

**Lo que vi al preparar este manual:** en la carpeta del vault no encontré complementos de la comunidad instalados (no hay carpeta `plugins`). Si los instalaste, puede que no se hayan activado o que estén en otro vault. Revisa Ajustes → Complementos de la comunidad.

### Los dos que quiero usar

**1. Un plugin de LaTeX para escribir fórmulas más rápido.**
El más conocido se llama **Latex Suite**: convierte atajos de teclado en símbolos (según su documentación, por ejemplo `@s` pone σ). Se activa solo dentro de `$ ... $`.
Los atajos exactos (como `mk` para abrir una fórmula en línea, `dm` para una fórmula centrada y `//` para una fracción) vienen en su documentación y pueden variar con la versión: revísalos en su página dentro de Ajustes → Opciones de complementos.

**2. Un plugin para dibujar: Excalidraw.**
Sirve para hacer esquemas a mano alzada dentro de Obsidian. Cada dibujo es un archivo `.excalidraw.md` y se inserta como imagen.

- Lo bueno: dibujas libremente, como en el cuaderno.
- Lo malo: **Claude no lo puede leer rápido** (por dentro es un archivo comprimido).
- Solución: si el dibujo importa para repasar, **expórtalo como SVG o PNG** y deja debajo una línea que lo describa. Para figuras de cálculo (círculo de Mohr), usa mejor `mohr.py`; para diagramas de proceso, Mermaid.

## Cómo pedir una plantilla nueva

Abre un chat con Claude y dile **"usa mi skill obsidian-apuntes"** y qué quieres. Por ejemplo:

- "Hazme la plantilla para Ingeniería de Rocas."
- "Cambia las plantillas: quiero que el Resumen vaya en cursiva."
- "Pasa estos apuntes (PDF) a Obsidian con mi plantilla."

La skill ya conoce mis reglas de estilo, las carpetas y los programas. Si cambio algo del formato, la skill se actualiza para acordarse en otros chats.
