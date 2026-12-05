---
name: anatomia-minera
description: Crea figuras isométricas SVG interactivas y técnicamente fieles de métodos de explotación minera y su infraestructura (square set stoping o conjuntos cuadrados, cut and fill, sublevel stoping, room and pillar, block caving, shrinkage, VCR, galerías, chimeneas, piques, buzones, sostenimiento, ventilación, carguío y transporte). Úsala cuando alguien quiera ilustrar, explicar, enseñar o presentar cómo funciona un método de minado o una labor minera, un ciclo de minado, una secuencia de explotación o un diseño de tajeo, aunque no diga "isométrico". Genera páginas HTML independientes, con modo claro y oscuro, en las que cada número sale de un modelo del método; en modo simulador el usuario cambia parámetros (dimensiones, roca, equipos, relleno, turnos) y ve el ciclo de minado, los tiempos, los días y la producción. Úsala también cuando pidan simular un método, calcular su ciclo o comparar alternativas. Opcionalmente exporta a PDF A4. Derivada de la skill Anatomy (MIT).
license: MIT
compatibility: Escrita para Antigravity y Claude Code. Necesita Node.js 20.10+; Chrome o Chromium solo para las capturas de revisión y los PDF.
---

# Anatomía minera

Esta skill dibuja una labor minera como una maqueta de corte isométrica: roca de caja, mineral, marcos, pernos, rieles, carros, buzones y relleno, cada pieza en su lugar real y a escala. Quien la mira entiende el método porque reconoce la mina. Cada número que muestra la figura (toneladas, pisos, metros cúbicos de relleno, avance) sale del mismo modelo que mueve las piezas.

Se basa en la skill Anatomy de Ryan (licencia MIT en `LICENSE`). Se reutilizan su kit de dibujo y sus guías; se quitaron el modo 3D beta y la publicación en la galería comunitaria.

## Ejemplos

- `examples/square-set-stoping/` es la referencia minera: un tajeo ascendente por conjuntos cuadrados de 4 × 2 conjuntos y 4 pisos, con chimenea de traspaso, buzón, carro en la galería, camino con escalera, encastillado contra la roca y relleno de estéril un piso por detrás. `model.mjs` es el modelo puro (dimensiones, densidad, secuencia, estados) y `build.mjs` lo dibuja. Ábrelo antes de empezar cualquier figura de minería.
- `examples/corte-relleno-simulador/` es la referencia del **modo simulador**: corte y relleno ascendente mecanizado con 11 parámetros, ciclo completo (perforación, voladura, ventilación, limpieza, sostenimiento y relleno hidráulico) con tiempos, mineral por arrancar dibujado transparente para ver la tajada activa, jumbo y scoop en el frente, y tablas de resultados. Tiene tres archivos: `model.mjs` (cálculos), `scene.mjs` (dibujo que corre en Node y en el navegador) y `build.mjs` (página y controles). Ábrelo antes de hacer cualquier simulador.
- `examples/shrinkage-simulador/` es el simulador de almacenamiento provisional en veta angosta: 13 parámetros (geometría, roca, densidad, esponjamiento, stoper o jackleg, perforadoras, buzones, capacidad de extracción, turnos), el tajeo lleno de mineral roto que sube corte por corte, jalado del esponjamiento por los buzones al tren, vaciado final, barra de extraído frente a guardado y avisos cuando el método no corresponde. Es la referencia cuando la geometría cambia de altura en cada paso.
- `examples/sublevel-simulador/` es el segundo simulador: sublevel stoping con taladros largos en abanico, 12 parámetros (geometría, subniveles, diámetro, burden, espaciamiento, roca, scoop, tipo de relleno), slot en toda la altura, anillos que se disparan en todos los subniveles a la vez con perforación adelantada, zanja recolectora, estocadas, scoop al echadero y relleno final. Úsalo como base para métodos con taladros largos (VCR, sublevel caving, block caving).
- `examples/dial-indicator/` es el ejemplo más pequeño de Anatomy y sirve para ver la API del kit en unas 300 líneas.

Cada ejemplo se construye con `node examples/<nombre>/build.mjs` (agrega `--light` para el tema claro) y escribe una página HTML independiente al lado del script.

## La idea central

**La labor es la explicación.** No dibujes cajas con flechas ni diagramas de bloques. Dibuja la mina misma, cortada para que se vea por dentro, y haz que su movimiento sea el ciclo de minado: perforar, tronar, ventilar, limpiar, sostener, rellenar. El elemento que cambia en cada paso (el conjunto recién armado, la tajada recién disparada, el piso que se rellena) es la única pieza resaltada.

## Flujo de trabajo

0. **¿Figura o simulador?** Si el usuario quiere cambiar datos, calcular el ciclo, los días o la producción, o comparar alternativas, haz un simulador: lee `references/simulador.md` y parte de `examples/corte-relleno-simulador/`. Si solo quiere ver cómo funciona el método, haz una figura.
1. **Tamaño y costo primero.** Una figura de minería normal es un **Figure**: un método, 40–80 tipos de pieza, sin WebGL. Constrúyela sin preguntar. Si piden una mina entera (varios métodos, pique, planta), propón una versión de un solo tajeo y espera que el usuario la elija. Ten una página que abra en el navegador lo antes posible y mejórala desde ahí.
2. **Datos reales primero.** Pide o reúne los parámetros del método en la mina del usuario: dimensiones de la labor, escuadría de la madera o patrón de pernos, densidad del mineral, secuencia, tipo de relleno, equipos. Si no los da, usa los valores típicos de `references/mineria.md` y escribe "valores ilustrativos" en el pie. Pon todo en un `model.mjs` puro, como el del ejemplo, y saca de ahí la lectura en vivo, la animación y el pie.
3. **Elige el corte.** Decide qué se quita para ver adentro (normalmente el lado más cercano al observador) y qué roca se deja atrás como contexto. La cámara mira desde +x, +y y arriba: la roca de caja va en los lados −x y −y, y la galería de transporte al frente.
4. **Lista de piezas.** Antes de dibujar, escribe la lista agrupada: roca (caja, piso, estratos, barrenos), sostenimiento (marcos, pernos, malla, shotcrete, encastillado), labor (mineral, frentes, cara libre, relleno), servicios (chimeneas, camino, escaleras, mangas de ventilación, tuberías de aire y agua) y transporte (buzón, carros, rieles, durmientes, scoop, camión). `references/mineria.md` tiene el vocabulario por método.
5. **Rejilla y orden de pintura.** La mayoría de los métodos son rejillas: conjuntos, cortes, subniveles, pilares. Usa la técnica del ejemplo: una rejilla refinada en la que cada pieza vive dentro de una celda (índice par = línea de madera o pilar, impar = vano), y pinta en orden creciente de `rx + ry + rz`. Dos celdas que se tapan siempre están separadas por un plano de la rejilla, y la de adelante tiene la suma mayor, así que el orden siempre es correcto sin ajustarlo a ojo. Las piezas de una misma celda se pintan de atrás hacia adelante.
6. **Estados en vez de geometría en vivo.** Construye una vez todas las piezas posibles (mineral, marco, relleno, entablado...) y en la página solo enciende y apaga cada una según el estado del modelo en ese paso (`data-on` y una transición de opacidad). Así la animación es barata y el orden de pintura no cambia.
7. **Materiales.** Usa la paleta sobria de materiales del ejemplo (clases `mat-ore`, `mat-wood`, `mat-fill` con `color-mix` sobre los tonos del kit, una versión para cada tema). La roca queda en papel neutro. Solo el elemento activo va resaltado (`data-lit`).
8. **Tarjeta.** `Fig n` arriba a la izquierda, el nombre del método arriba a la derecha, la instrucción abajo a la izquierda y la lectura en vivo abajo a la derecha (piso, conjuntos o cortes, toneladas, relleno). Esas esquinas no cambian de línea y se enciman si son largas: instrucción de 24 caracteres como máximo ("Arrastra o usa ← →") y lectura de 48. La leyenda y un pie veraz van bajo la tarjeta, en el idioma del usuario. Dentro del dibujo no van palabras.
9. **Interacción.** El ciclo avanza solo cuando nadie toca la figura; el puntero y las flechas lo recorren paso a paso, y se detiene fuera de pantalla y con movimiento reducido. Ver `references/motion.md`.
10. **Revisión breve.** Captura la página en los dos temas y en dos o tres pasos del ciclo (con Playwright o `scripts/capture.mjs`), mira cada PNG y corrige lo que no se lea como una mina real. Revisa también que la lectura coincida con el modelo. Haz las revisiones largas de `references/verify.md` (auditoría, acercamientos a 4×, revisión de líneas) solo si el usuario quiere una figura de publicación.

## Maquinaria

- Las máquinas tienen que **parecer** la máquina (que se reconozcan el cucharón, la pluma, la viga de avance, las mangueras, la cabina), sin ser copias exactas, y nunca verse como cajas y círculos sueltos.
- Camino preferido: **modelarla en Blender con un script** a partir de fotos o vistas que pase el usuario, como `modelos/fuentes/scoop_modelo.py` (perfiles laterales cóncavos con pasos de rueda, chaflanes, llantas redondeadas, cabina con vidrios, cucharón con dientes). Sale limpio y liviano. Una máquina a la vez, mostrando el resultado antes de seguir.
- Convertirla con `blender -b -P scripts/blender_malla.py -- modelo.blend salida.json --adelante x` y dibujarla con `kit/malla.mjs`. Blender está en `C:\Program Files\Blender Foundation\Blender 5.2\blender.exe`.
- En un simulador, la malla se dibuja **una vez** dentro de `<defs>` y se coloca con `<use href=… transform="translate(…)">`: en isométrico mover la máquina es correr el dibujo. Ver `examples/corte-relleno-simulador/scene.mjs` (`jumboDefs`, `scoopDefs`). Los equipos van después del mineral transparente, para que no se destiñan.
- Modelos descargados (Sketchfab): solo con licencia CC BY o CC0 y crédito en el pie. Los hechos con IA traen ruido y normales mezcladas: `--colores --pliegue 55` y `twoSided: true`; bajo ~15 000 caras pierden la forma.

## Reglas de oficio para minería

- **Escala real.** Trabaja en una unidad fija (el ejemplo usa 1 unidad = 2 cm) y deriva todas las medidas del modelo. Un marco de 30 cm no puede verse como un palillo junto a una galería de 2,2 m.
- **Nada flota.** Los postes se apoyan en soleras, los sombreros en los postes, el entablado en los sombreros, el carro en los rieles, los rieles en los durmientes, y los marcos exteriores se acuñan contra la roca.
- **La secuencia es la verdad.** El orden de minado, el desfase del relleno y lo que queda abierto (chimeneas, caminos) tienen que salir del modelo, no de cómo se ve mejor.
- **Las texturas terminan en un canto.** Las vetas de mineral, la veta de la madera, las tablas del entablado y los estratos van de canto a canto de su cara; los barrenos y el relleno son puntos.
- **El sostenimiento es el del método.** Marcos de madera solo en conjuntos cuadrados o donde el usuario los pida; corte y relleno, sublevel y cámaras y pilares llevan pernos, malla y shotcrete. No copies piezas del ejemplo que el método no usa.
- **El orden de la secuencia es el real.** En corte y relleno ascendente se arranca la tajada completa, se rellena y recién entonces se trabaja sobre el relleno en la tajada de arriba; el relleno nunca aparece en el mismo paso en que se mina encima.
- **Seguridad y realismo.** No dibujes personas en lugares sin sostenimiento ni equipos donde no caben. Si el usuario describe una práctica insegura, dibújala como la describe solo si lo pide y menciónalo en tu respuesta.

## Kit

| Archivo | Para qué |
|---|---|
| `kit/iso-kit.mjs` / `kit/iso-kit.ts` | Cámara, sólidos (`slabOf`, `cylinder`, `extrude`), líneas, puntos, texto en caras, tarjeta y página (`figureSvg`, `plateHtml`, `pageHtml`). |
| `kit/iso.css` | Los estilos del kit para usarlos fuera de las páginas independientes. |
| `kit/lathe.mjs`, `kit/tube.mjs` | Piezas de revolución (tambores, poleas, ventiladores) y tuberías o mangas de ventilación. |
| `kit/audit.mjs` | Auditoría de geometría para figuras con tuberías y piezas redondas. |
| `kit/gl.mjs` | Capa WebGL opcional (polvo de voladura, agua, luz de lámpara). Lee `references/webgl.md` antes de usarla. |
| `kit/react/` | Componentes para React o Next.js (`references/react.md`). |
| `scripts/capture.mjs`, `scripts/drive.mjs`, `scripts/lines.mjs` | Capturas y revisiones en Chrome sin interfaz. |
| `scripts/print.mjs` | Láminas PDF A4 a partir de la figura terminada (`references/print.md`). |
| `kit/malla.mjs` | Dibuja una malla 3D real (caras en los cuatro tonos, aristas marcadas y silueta) con el estilo del kit: `meshSvg(malla, place, { paint, twoSided, scale })` y `MALLA_CSS`. |
| `scripts/blender_malla.py` | Convierte un modelo de Blender (o glb, obj, fbx, stl) en una malla JSON para `kit/malla.mjs`: escala, orientación, simplificación y piezas por material o por color de la textura. |
| `modelos/` | Mallas listas: `scoop.json` (propio, 320 KB) y `jumbo.json` (descargado, CC BY, 2 MB). Créditos y cómo rehacerlas en `modelos/CREDITOS.md`; el script del scoop en `modelos/fuentes/`. |
| `kit/equipos.mjs` | Equipos armados con prismas y cilindros (scoop, jumbo, Simba, stoper, carros). Quedan de respaldo: las figuras nuevas usan mallas. |
| `scripts/inline-kit.mjs` | `equiposScript()` y `mallaScript()` meten esos módulos en la página, cada uno en su espacio de nombres (`G`, `EQ`, `MALLA`). |

## Referencias

- `references/simulador.md`: el modo simulador (archivos, cómo corre la página, cómo ver adentro, fórmulas del ciclo y revisión).
- `references/mineria.md`: vocabulario, dimensiones típicas y piezas de cada método de explotación, y cómo pasar cada uno a una figura. Léela antes de diseñar.
- `references/craft.md`: el oficio del dibujo en detalle (tonos, orden de pintura, recetas de piezas).
- `references/kit.md`: la API del kit con firmas y ejemplos.
- `references/motion.md`, `references/verify.md`, `references/webgl.md`, `references/print.md`, `references/react.md`: movimiento, revisión, shaders, impresión y React. Algunas partes de estas guías hablan del modo 3D o de la galería comunitaria, que esta versión no incluye; ignóralas.
