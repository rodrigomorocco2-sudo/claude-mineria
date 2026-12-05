---
tipo: manual
tags:
  - manual
  - markdown
---

# Guía de Markdown

Markdown es una forma de dar formato escribiendo símbolos normales. En Obsidian escribes el símbolo y, al pasar a **Vista de lectura** (`Ctrl+E`), se convierte en formato.

**Cómo leer esta guía:** en cada sección verás primero lo que **escribes** (en un recuadro de código) y luego cómo **se ve**.

## Índice

- [[#Chuleta rápida]]
- [[#Títulos]]
- [[#Párrafos y saltos de línea]]
- [[#Negrita, cursiva y más]]
- [[#Listas]]
- [[#Enlaces]]
- [[#Imágenes y archivos]]
- [[#Tablas]]
- [[#Citas y cuadros]]
- [[#Código]]
- [[#Fórmulas]]
- [[#Línea horizontal]]
- [[#Notas al pie]]
- [[#Comentarios]]
- [[#Etiquetas]]
- [[#Propiedades]]
- [[#Diagramas con Mermaid]]
- [[#Atajos de teclado]]
- [[#Errores comunes]]

## Chuleta rápida

| Quiero | Escribo |
| ------ | ------- |
| Título principal | `# Título` |
| Sección | `## Sección` |
| Subsección | `### Subsección` |
| Negrita | `**texto**` |
| Cursiva | `*texto*` |
| Negrita y cursiva | `***texto***` |
| Tachado | `~~texto~~` |
| Resaltado | `==texto==` |
| Viñeta | `- elemento` |
| Lista numerada | `1. elemento` |
| Tarea con casilla | `- [ ] tarea` |
| Enlace a otra nota | `[[Nombre de la nota]]` |
| Enlace a una web | `[texto](https://...)` |
| Imagen o archivo | `![[figura.svg]]` |
| Cita | `> texto` |
| Código en línea | `` `código` `` |
| Fórmula en línea | `$x^2$` |
| Fórmula centrada | `$$` en una línea, la fórmula, y `$$` en otra |
| Línea horizontal | `---` |
| Etiqueta | `#etiqueta` |
| Comentario oculto | `%% texto %%` |

## Títulos

```
# Título 1 (el título de la nota, solo uno)
## Título 2 (secciones)
### Título 3 (subsecciones)
#### Título 4
##### Título 5
###### Título 6
```

- Después de los `#` va **un espacio**. Sin espacio no funciona.
- En mis apuntes: un solo `#` para el título de la nota (sale en rojo). Las secciones llevan `##` y están numeradas: `## 1. Introducción`.
- Con los títulos Obsidian arma el panel **Esquema** (barra lateral) y puedes enlazar a una sección: `[[Nota#Título]]`.

## Párrafos y saltos de línea

- Un **párrafo** termina con una **línea en blanco**.
- En Obsidian, Enter simple dentro de un párrafo ya crea salto de línea en la Vista de lectura.
- Para forzar el salto en otros programas: dos espacios al final de la línea, o una barra invertida `\`.

```
Primer párrafo.

Segundo párrafo, separado por una línea en blanco.
Esta línea va debajo, sin párrafo nuevo.
```

## Negrita, cursiva y más

```
**negrita**
*cursiva*   o   _cursiva_
***negrita y cursiva***
~~tachado~~
==resaltado==
`código en línea`
H<sub>2</sub>O   y   m<sup>2</sup>
<u>subrayado</u>
```

**negrita**, *cursiva*, ***negrita y cursiva***, ~~tachado~~, ==resaltado==, `código en línea`, H<sub>2</sub>O, m<sup>2</sup>, <u>subrayado</u>.

**Para escribir un símbolo tal cual** (sin que sea formato) ponle una barra antes: `\*`, `\#`, `\[`, `\_`, `\$`.

Ejemplo: `\*no es cursiva\*` se ve como \*no es cursiva\*.

## Listas

```
- Viñeta
- Otra viñeta
  - Anidada (dos espacios o Tab)
    - Más anidada

1. Primero
2. Segundo
   1. Subpaso
3. Tercero

- [ ] Tarea pendiente
- [x] Tarea hecha
```

- Viñeta
- Otra viñeta
  - Anidada

1. Primero
2. Segundo
3. Tercero

- [ ] Tarea pendiente
- [x] Tarea hecha

**Tip:** en una lista, `Tab` anida el elemento y `Shift+Tab` lo desanida. Deja una línea en blanco antes de la lista.

## Enlaces

```
[[Círculo de Mohr]]                 enlace a otra nota
[[Círculo de Mohr|ver el círculo]]  enlace con otro texto
[[Círculo de Mohr#Formulación]]     enlace a una sección de esa nota
[[#Listas]]                         enlace a una sección de esta misma nota
[Obsidian](https://obsidian.md)     enlace a una web
```

- Con `[[` Obsidian sugiere las notas que existen. Si la nota no existe, el enlace se ve distinto y, al hacer clic, se crea.
- Los enlaces entre notas son los que arman la **vista gráfica** (el mapa de nodos).
- En el panel derecho, **Vínculos entrantes** muestra qué notas enlazan a la que tienes abierta.

## Imágenes y archivos

```
![[figura.svg]]                   imagen guardada en el vault
![[figura.png|300]]               imagen con 300 píxeles de ancho
![[apuntes.pdf]]                  PDF dentro de la nota
![[apuntes.pdf#page=3]]           PDF abierto en la página 3
![[Otra nota]]                    muestra el contenido de otra nota
![[Otra nota#Sección]]            solo una sección de otra nota
![texto alternativo](https://sitio.com/imagen.png)   imagen de internet
```

- El `!` delante de `[[ ]]` significa "incrustar" (mostrar), no solo enlazar.
- Mis figuras van en la carpeta `Figuras` y llevan un **pie de figura** en cursiva debajo:

```
![[mohr_s1-10_s3-2_t30.svg]]
*Figura 1. Círculo de Mohr para σ₁ = 10 MPa, σ₃ = 2 MPa y θ = 30°.*
```

## Tablas

```
| Caso | Esfuerzos principales |
| ---- | --------------------- |
| Compresión uniaxial | $\sigma_1 > 0,\ \sigma_3 = 0$ |
| Corte puro | $\sigma_1 = -\sigma_3$ |
```

| Caso | Esfuerzos principales |
| ---- | --------------------- |
| Compresión uniaxial | $\sigma_1 > 0,\ \sigma_3 = 0$ |
| Corte puro | $\sigma_1 = -\sigma_3$ |

**Alineación** (la segunda fila marca cómo se alinea cada columna):

```
| Izquierda | Centro | Derecha |
| :-------- | :----: | ------: |
| texto     | texto  | 123     |
```

Reglas:
- La **segunda fila** (`| --- | --- |`) es obligatoria.
- Cada fila debe tener las mismas columnas.
- No necesitas alinear los `|` con espacios: Obsidian los entiende igual.
- Para poner un `|` dentro de una celda, escribe `\|`. En fórmulas dentro de una tabla usa `\lvert x \rvert` en lugar de `|x|`.
- Para crear una tabla rápido: `Ctrl+P` y busca "Insertar tabla".

## Citas y cuadros

**Cita (bloque de texto):**

```
> Esto es una cita.
> Sigue en la misma cita.
```

> Esto es una cita.
> Sigue en la misma cita.

**Cuadros (callouts).** Son citas con un tipo entre `[! ]`. **En mis apuntes solo se usan para fórmulas clave:**

```
> [!formula] Esfuerzos sobre un plano (1)
> $$
> \tau = \tfrac{1}{2}(\sigma_1-\sigma_3)\sin 2\theta
> $$
> Donde $\theta$ es el ángulo del plano.
```

> [!formula] Esfuerzos sobre un plano (1)
> $$
> \tau = \tfrac{1}{2}(\sigma_1-\sigma_3)\sin 2\theta
> $$
> Donde $\theta$ es el ángulo del plano.

- Cada línea del cuadro empieza con `>`, incluidas las líneas de la ecuación.
- Para que el cuadro se pueda **plegar**, añade un guion: `> [!formula]- Título` (cerrado) o `[!formula]+` (abierto).
- Obsidian trae otros tipos (`note`, `warning`, `tip`, `question`...), pero no los uso. Para lo demás uso texto con negrita: `**Ojo:** ...`, `**Definición.** ...`.

## Código

En línea: `` `print("hola")` ``. En bloque, con tres comillas invertidas y el nombre del lenguaje:

````
```python
x = 10
print(x)
```
````

```python
x = 10
print(x)
```

Para mostrar un bloque de código **dentro** de otro bloque (como en esta guía), usa cuatro comillas invertidas por fuera.

## Fórmulas

- En una frase: `$\sigma_1 = 10$` se ve como $\sigma_1 = 10$.
- Centrada y en su propia línea:

```
$$
\sigma_n = \tfrac{1}{2}(\sigma_1+\sigma_3) + \tfrac{1}{2}(\sigma_1-\sigma_3)\cos 2\theta
$$
```

$$
\sigma_n = \tfrac{1}{2}(\sigma_1+\sigma_3) + \tfrac{1}{2}(\sigma_1-\sigma_3)\cos 2\theta
$$

Todo el detalle está en [[02 Guía de LaTeX y fórmulas]].

## Línea horizontal

```
---
```

Tres guiones en una línea sola. **Cuidado:** `---` al **principio de la nota** abre las propiedades; ahí es otra cosa (ver [[#Propiedades]]).

## Notas al pie

```
El esfuerzo vertical aumenta con la profundidad.[^1]

[^1]: Fuente: apuntes de clase, Mecánica de Rocas.
```

El número lleva a la nota al pie, que se muestra al final de la nota.

## Comentarios

Texto que se ve al editar pero **no** en la Vista de lectura ni en el PDF:

```
%% Esto es un comentario de Obsidian %%
<!-- Esto es un comentario HTML (también se oculta) -->
```

Los uso para dejar bajo cada figura el comando y los datos que la generaron.

## Etiquetas

```
#apunte
#curso/rocas        (etiqueta anidada)
```

- Sin espacios dentro de la etiqueta.
- Buscar: en la búsqueda escribe `tag:#rocas`.
- También puedes ponerlas en las propiedades (ver abajo), y es lo que hacen mis plantillas.

## Propiedades

Son datos de la nota, al **inicio del archivo** entre dos líneas `---`:

```
---
curso: Mecánica de Rocas
tema: Círculo de Mohr
fecha: 2026-11-14
estado: por-repasar
cssclasses:
  - dos-columnas
tags:
  - apunte
  - mecanica-de-rocas
---
```

- `cssclasses: dos-columnas` activa el estilo de **dos columnas** (solo en Vista de lectura).
- Las listas (`tags`, `cssclasses`) llevan un guion por elemento.
- Las fechas se escriben `AAAA-MM-DD`.
- En Obsidian las propiedades también se editan con un panel (casillas) sin escribir `---`.
- Con las propiedades puedes crear **Bases** (tablas que filtran tus notas por curso, estado, etc.).

## Diagramas con Mermaid

Obsidian dibuja diagramas a partir de texto. Se escribe en un bloque con `mermaid`:

````
```mermaid
flowchart TD
  A[Datos] --> B[Calcular σ1 y σ3]
  B --> C{¿Falla?}
  C -->|Sí| D[Reforzar]
  C -->|No| E[Seguro]
```
````

```mermaid
flowchart TD
  A[Datos] --> B[Calcular σ1 y σ3]
  B --> C{¿Falla?}
  C -->|Sí| D[Reforzar]
  C -->|No| E[Seguro]
```

- `TD` es de arriba a abajo; `LR`, de izquierda a derecha.
- `[texto]` es un recuadro, `{texto}` es una decisión, `-->` es una flecha, `-->|texto|` es una flecha con etiqueta.
- Mermaid se ve en Obsidian, pero **mi exportador de PDF todavía no lo dibuja**.

## Atajos de teclado

| Atajo | Hace |
| ----- | ---- |
| `Ctrl+E` | Cambiar entre editar y Vista de lectura |
| `Ctrl+B` | Negrita |
| `Ctrl+I` | Cursiva |
| `Ctrl+K` | Insertar enlace |
| `Ctrl+P` | Paleta de comandos (buscar cualquier acción) |
| `Ctrl+O` | Abrir una nota por nombre |
| `Ctrl+N` | Nota nueva |
| `Ctrl+F` | Buscar dentro de la nota |
| `Ctrl+Shift+F` | Buscar en todo el vault |
| `Ctrl+G` | Vista gráfica |
| `Ctrl+Z` | Deshacer |
| `Tab` / `Shift+Tab` | Anidar / desanidar una lista |
| `Ctrl+,` | Ajustes |

## Errores comunes

| Problema | Causa y solución |
| -------- | ---------------- |
| El título no sale como título | Falta el espacio después de `#` |
| La lista no se forma | Falta una línea en blanco antes de la lista |
| La tabla se ve como texto | Falta la fila de guiones debajo del encabezado, o una fila tiene columnas de más o de menos |
| La fórmula se ve como texto | Falta un `$` de cierre, o hay una línea en blanco dentro de `$$ ... $$` |
| El cuadro se corta a la mitad | Una línea del cuadro no empieza con `>` |
| Las dos columnas no se ven | Estás en modo edición: pasa a Vista de lectura con `Ctrl+E` |
| Una imagen no aparece | El nombre no coincide exactamente (mayúsculas, espacios, `.svg`) |
| Un símbolo desaparece | Es parte del formato: escríbelo con barra antes (`\*`, `\_`, `\#`) |
