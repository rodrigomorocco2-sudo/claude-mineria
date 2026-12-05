---
tipo: manual
tags:
  - manual
  - herramientas
---

# Herramientas: figuras y PDF

Programas de Python que viven en la carpeta `OBSIDIAN\HERRAMIENTAS`:

| Programa | Qué hace |
| -------- | -------- |
| `mohr.py` (y `mohr.bat`) | Dibuja un círculo de Mohr y lo guarda como imagen SVG en `BASE DE DATOS\Figuras` |
| `taludes.py` | Dibuja las figuras de estabilidad de taludes (geometría, rotura planar, FS vs agua, dovelas, volcamiento) en `BASE DE DATOS\Figuras` |
| `exportar_pdf.py` (y `pdf.bat`) | Convierte una nota en un PDF en dos columnas, estilo artículo científico, en `OBSIDIAN\PDFs` |

## Índice

- [[#Antes de empezar]]
- [[#Círculos de Mohr]]
- [[#Figuras de taludes]]
- [[#Exportar a PDF]]
- [[#Si algo falla]]
- [[#Si cambio de carpeta o de computadora]]

## Antes de empezar

### Abrir una terminal en la carpeta de herramientas

1. Abre el Explorador de archivos y entra a `OBSIDIAN\HERRAMIENTAS`.
2. Haz clic en la **barra de direcciones** (donde sale la ruta), escribe `powershell` y pulsa Enter.
3. Se abre una ventana azul o negra. Ahí escribes los comandos.

### Comprobar que Python está instalado

En esa ventana escribe:

```
python --version
```

Si responde con un número (por ejemplo `Python 3.12.1`), está listo. Si dice que no lo reconoce, hay que instalar Python (y marcar "Add Python to PATH").

### Cómo se escriben los comandos

- `mohr` y `pdf` son atajos (`mohr.bat` y `pdf.bat`). Dentro de la ventana, escríbelos como `.\mohr` y `.\pdf`.
- Lo que empieza con `--` son **opciones**: `--s1 10` significa "el valor de σ1 es 10".
- Si un nombre lleva espacios, ponlo entre comillas: `.\pdf "Círculo de Mohr"`.
- Para el decimal usa **punto**: `--c 1.5`.

## Círculos de Mohr

### Lo más básico

```
.\mohr --s1 10 --s3 2 --theta 30
```

- `--s1` es el esfuerzo principal mayor σ1 (en MPa).
- `--s3` es el esfuerzo principal menor σ3.
- `--theta` es el ángulo del plano en grados. Con él se dibuja el punto (σn; τ), el ángulo 2θ y las líneas de proyección.

El programa imprime el nombre del archivo, los datos y los resultados σn y τ. La figura queda en `BASE DE DATOS\Figuras\mohr_s1-10_s3-2_t30.svg`.

### Con envolvente de Mohr-Coulomb

```
.\mohr --s1 10 --s3 2 --theta 30 --c 1.5 --phi 30
```

- `--c` es la cohesión (MPa).
- `--phi` es el ángulo de fricción interna (grados).
- Dibuja las dos rectas punteadas de la envolvente, $|\tau| = c + \sigma\tan\phi$.

### Todos los estados de esfuerzo

La posición del círculo cambia según el estado de esfuerzo. Con `--tipo` el programa pone los valores por ti:

| Estado | Comando | Cómo queda |
| ------ | ------- | ---------- |
| Corte puro | `.\mohr --tipo corte-puro --tau 3` | σ1 = +3 y σ3 = −3: círculo centrado en el origen |
| Compresión uniaxial | `.\mohr --tipo compresion-uniaxial --s1 10` | σ3 = 0: el círculo parte del origen hacia la derecha |
| Tracción uniaxial | `.\mohr --tipo traccion-uniaxial --s3 -4` | σ1 = 0: círculo a la izquierda del eje τ |
| Hidrostático | `.\mohr --tipo hidrostatico --s1 5` | σ1 = σ3: el círculo es un punto |
| Tensión triaxial | `.\mohr --s1 -2 --s3 -8` | los dos negativos: círculo a la izquierda |
| Compresión triaxial | `.\mohr --s1 12 --s3 3` | los dos positivos: círculo a la derecha |

**Regla de signos:** las compresiones son positivas y las tracciones negativas. Por eso el círculo se mueve a la derecha cuando hay compresión y a la izquierda cuando hay tracción.

Puedes combinar cualquiera de estos con `--theta` para marcar un plano, y con `--c --phi` para ver la envolvente.

### Punto de falla

Si el círculo es **tangente a la envolvente**, está en el punto de falla. Con `--falla` el programa calcula el σ1 que hace falla y el ángulo del plano de falla:

```
.\mohr --falla --s3 2 --c 1.5 --phi 30
```

Imprime, por ejemplo, `σ1 de falla = 11,2 MPa; plano de falla θ = 60°` y dibuja el punto de tangencia. En este caso el punto de falla **no** coincide con un plano cualquiera, porque cae en $2\theta = 90^\circ + \phi$.

Lo que calcula:

$$
\sigma_1 = \sigma_3\,\frac{1+\sin\phi}{1-\sin\phi} + \frac{2c\cos\phi}{1-\sin\phi} \qquad \theta = 45^\circ + \frac{\phi}{2}
$$

### Opciones completas

| Opción | Qué es |
| ------ | ------ |
| `--s1` | σ1 en MPa |
| `--s3` | σ3 en MPa |
| `--theta` | ángulo del plano, en grados |
| `--c` | cohesión en MPa |
| `--phi` | ángulo de fricción en grados |
| `--tipo` | `corte-puro`, `compresion-uniaxial`, `traccion-uniaxial` o `hidrostatico` |
| `--tau` | valor de τ (solo con `corte-puro`) |
| `--falla` | calcula σ1 de falla y el plano de falla (necesita `--s3 --c --phi`) |
| `--salida` | nombre del archivo, por ejemplo `--salida mi_figura.svg` |
| `--help` | muestra la ayuda |

### Poner la figura en la nota

1. Copia el nombre del archivo que imprimió el programa.
2. En la nota escribe:

```
![[mohr_s1-10_s3-2_t30.svg]]
*Figura 1. Círculo de Mohr para σ₁ = 10 MPa, σ₃ = 2 MPa y θ = 30°.*
<!-- figura: mohr.py --s1 10 --s3 2 --theta 30 -->
```

3. La última línea es un comentario oculto: guarda el comando para poder repetir la figura.

El archivo SVG lleva los datos escritos dentro, así que se puede leer como texto.

## Figuras de taludes

En la ventana de la carpeta `HERRAMIENTAS` escribe:

```
python taludes.py
```

Genera (o vuelve a generar) cinco figuras en blanco, negro y gris, en `BASE DE DATOS\Figuras`:

| Archivo | Qué muestra |
| ------- | ----------- |
| `mr_geometria_talud.svg` | Bancos, bermas, rampa y los ángulos de cara de banco, interrampa y global |
| `mr_planar_casos.svg` | Rotura planar, caso a y caso b, con W, U, V, z y zw |
| `mr_fs_zw.svg` | FS frente al agua en la grieta (ejemplo H = 30 m) |
| `mr_dovelas.svg` | Superficie circular en dovelas y fuerzas en una dovela |
| `mr_volcamiento.svg` | Bloque sobre plano inclinado: condiciones de deslizamiento y vuelco |

Para cambiar los datos de una figura, abre `taludes.py` con el Bloc de notas: cada figura es una función (`geometria`, `planar`, `fs_zw`, `dovelas`, `volcamiento`) con sus números al inicio. Se usan en [[Clase 10 - Ingeniería de rocas en minería superficial]] y [[Clase 11 - Rotura planar, cuña, circular y volcamiento]].

## Exportar a PDF

### Las tres formas de usarlo

1. **Arrastrar y soltar:** desde el Explorador, arrastra el archivo `.md` de tu nota sobre `pdf.bat`.
2. **Desde la terminal** (con el nombre de la nota, sin ruta ni `.md`):

```
.\pdf "Círculo de Mohr"
```

3. **Con una ruta:** `.\pdf "Mecánica de Rocas\Círculo de Mohr.md"`.

El PDF se guarda en `OBSIDIAN\PDFs\` y se abre solo.

### Cómo queda el PDF

- Hoja A4 en **dos columnas**, letra serif de 10 pt, texto justificado y una línea entre columnas.
- El título (en rojo) y el **Resumen** ocupan todo el ancho.
- Cuadros `[!formula]` en gris; tablas con líneas finas.
- Las ecuaciones `$$` quedan centradas dentro de la columna.
- Las figuras (`![[figura.svg]]`) se incluyen con su pie.

### Para que el PDF salga bien

| En la nota | Para que el PDF... |
| ---------- | ------------------ |
| Escribir `**Resumen.**` en negrita al inicio de un párrafo | Ponga el resumen a todo el ancho |
| Un solo `#` al inicio | Muestre el título principal en rojo |
| Cuadros solo con `[!formula]` | Los dibuje en gris |
| Figuras con `![[nombre.svg]]` | Las busque dentro del vault por nombre |

### Qué no hace todavía

- **Mermaid:** los diagramas Mermaid no se dibujan en el PDF (sí en Obsidian).
- **Necesita internet:** descarga las librerías que dibujan las fórmulas (KaTeX y marked). No envía el contenido de tus notas.
- Convierte los enlaces `[[ ]]` en texto normal.
- Solo importa el contenido del archivo `.md`: los cambios de estilo en Obsidian (CSS) no afectan al PDF.
- El diseño del PDF está dentro de `exportar_pdf.py`, en la parte `CSS`.

### ¿Y el "Exportar a PDF" de Obsidian?

Existe (menú ⋮ de la nota), pero **no respeta las dos columnas ni mis colores** y mezcla estilos del tema. Por eso uso `pdf.bat`.

## Si algo falla

| Problema | Qué hacer |
| -------- | --------- |
| `python no se reconoce` | Python no está instalado o no está en el PATH: reinstálalo marcando "Add Python to PATH" |
| `No encontré la nota` | El nombre no coincide: revisa mayúsculas y tildes, o usa la ruta completa |
| `Se necesita σ1 ≥ σ3` | Pusiste σ3 mayor que σ1: cámbialos |
| La figura no aparece en la nota | Revisa que el nombre sea idéntico (incluye `.svg`) y que esté en `Figuras` |
| El PDF sale sin fórmulas | No hay internet: conéctate y vuelve a ejecutar |
| El PDF no se abre solo | Búscalo en `OBSIDIAN\PDFs` |
| La ventana negra se cierra muy rápido | Abre PowerShell como indica arriba y ejecuta desde ahí, para ver el mensaje |
| `--falla` da error | Necesita las tres: `--s3`, `--c` y `--phi` |

## Si cambio de carpeta o de computadora

Los programas tienen **escrita** la ruta del vault al inicio del archivo, en la línea `VAULT = ...`:

- `mohr.py` y `exportar_pdf.py`: abre cada uno con el Bloc de notas y cambia esa línea por la nueva ruta.
- `exportar_pdf.py` además usa Edge o Chrome. Si no están en su lugar habitual, edita la lista `BROWSERS`.
- Los PDF se guardan en una carpeta `PDFs` junto al vault.
