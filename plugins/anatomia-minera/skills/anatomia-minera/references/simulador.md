# Modo simulador

Una figura normal recorre una secuencia fija. Un **simulador** deja que el usuario cambie los parámetros del método (dimensiones, roca, equipos, relleno, turnos) y ve cómo responden la labor, el ciclo de minado y los números. Hay dos referencias; abre la más parecida antes de hacer otro:

- `examples/corte-relleno-simulador/`: corte y relleno ascendente. La labor sube por tajadas; cada tajada se arranca por disparos horizontales y se rellena.
- `examples/shrinkage-simulador/`: almacenamiento provisional (shrinkage) convencional en veta angosta. El tajeo queda lleno de mineral roto que sirve de piso; tras cada disparo se jala solo el esponjamiento y al final se vacía. Es el ejemplo de **geometría que cambia de altura en cada paso** (ver abajo).
- `examples/sublevel-simulador/`: sublevel stoping con taladros largos en abanico. Hecho por Antigravity con esta guía y corregido después. El tajeo avanza en retirada por anillos que cubren todos los subniveles; el mineral cae a una zanja y se carga por estocadas en el nivel de extracción.

Usa este modo cuando el usuario diga "simulador", "simula", "que pueda cambiar los datos", "calcular el ciclo", "cuántos días", "productividad", o cuando pida comparar alternativas (otra roca, otro scoop, otra altura de tajada).

## Los tres archivos

| Archivo | Qué tiene | Regla |
|---|---|---|
| `model.mjs` | `PARAMS` (la lista de controles: id, grupo, etiqueta, unidad, mín., máx., paso, valor, u `options` para una lista), tablas por caso (`ROCKS`), `PHASES`, y `simulate(params)` que devuelve la geometría, la lista de pasos con hora de inicio y duración, y los totales. | Puro: sin DOM, sin kit, sin imports. Todo número que se ve en la página sale de aquí. |
| `scene.mjs` | `shown(kind, s, x, c)` (qué pieza se ve en el momento `c`), `buildScene(k, sim)` (todas las piezas posibles, cada una con su `[kind, s, x]`), `equipSvg(k, sim, c)` (equipos de la fase en curso) y, si hace falta, `ghostSvg`. | Recibe el kit como `k` y no importa nada, para que el mismo texto corra en Node y en la página. |
| `build.mjs` | Arma la primera imagen ya resuelta, el panel de controles, las tablas de resultados y el script de la página. | Inserta `model.mjs` y `scene.mjs` en la página quitando `import` y `export` (`inline()` del ejemplo) después de `kitScript()`. |

Nombres: el kit pone sus funciones en el ámbito global de la página (`iso`, `segment`, `ring`, `rise`, `tenth`, `escape`...). No uses esos nombres en el nivel superior de `model.mjs` ni de `scene.mjs`: un `const` repetido rompe la página entera.

## Cómo corre la página

1. `simulate(params())` con los valores del formulario.
2. `buildScene` reconstruye todo el SVG solo cuando cambia un parámetro (con una espera de ~120 ms mientras se arrastra el control).
3. El tiempo simulado `t` (horas) avanza con ▶ a una velocidad elegible (h/s), con la barra de tiempo, arrastrando sobre la figura o con ← → (una fase por tecla), Inicio, Fin y espacio.
4. `stepAt(sim, t)` da el paso; si cambió, se recorre la lista de piezas con `shown()` y se ponen `data-on` y `data-hot` (resaltado), y se vuelven a dibujar los equipos en el hueco (`data-slot`) de la tajada activa.
5. La lectura de la tarjeta, las fases marcadas, la línea de estado y la fila de la tabla de la fase actual se actualizan en cada cuadro.

Con 2000 piezas cada cambio de fase toma unos 3–4 ms; no hace falta nada más rápido.

## Piezas que se encienden o geometría que se redibuja

Hay dos maneras de mostrar un paso; elige según el método:

- **Encender y apagar piezas** (corte y relleno, sublevel): se construyen una vez todas las piezas posibles con `data-e` y `shown(kind, s, x, c)` decide cuáles se ven. Sirve cuando cada pieza ocupa siempre la misma celda de la rejilla.
- **Redibujar lo que cambia** (shrinkage): cuando las alturas no caen en una rejilla fija (la carga sube con el esponjamiento y baja con el jalado), `buildScene` dibuja solo lo fijo y deja huecos (`data-slot`), y en cada cambio de paso una función como `stopeSvg(k, sim, levels(sim, i))` dibuja el tajeo completo en su hueco. Con decenas de bloques toma 1–2 ms por paso. Une los tramos vecinos que tienen la misma altura en un solo bloque, salvo el tramo activo, que va solo para que sus equipos queden entre los bloques de atrás y los de adelante.

## Para ver adentro

Una labor que avanza hacia arriba queda tapada por el mineral que falta arrancar. El ejemplo lo dibuja como un **volumen fantasma**: un solo bloque transparente (`.ghost`, relleno al 16 % y borde punteado) desde el techo de la tajada activa hasta el puente, con las juntas de las tajadas futuras marcadas, pintado después de todas las tajadas. Así se ve el frente, el jumbo y el scoop sin inventar un corte que no existe. Para métodos que bajan (hundimiento, underhand) el fantasma va debajo.

Orden de pintura: rocas de fondo, luego cada tajada o nivel completo de abajo hacia arriba y, dentro de él, de −y a +y y de −x a +x; los equipos al final de su tajada, el fantasma después de todas y el nivel de transporte al frente al final. Los equipos miran hacia −x y el frente avanza hacia −x, así la cara que se perfora mira a la cámara.

## Qué debe calcular el modelo

Para cualquier método, el ciclo se arma con las mismas piezas; cambia qué se repite y en qué orden.

| Fase | Cálculo típico | Valores de partida |
|---|---|---|
| Perforación | N = P/dt + C·S (Exsa), P = 4√S; metros = N × longitud de taladro; horas = metros / penetración + N × 0,75 min + 0,5 h | dt 0,5 / 0,6 / 0,7 m y C 2,0 / 1,5 / 1,0 para roca dura / intermedia / suave; penetración 1,2–2,4 m/min |
| Voladura | kg = volumen × factor de carga; horas = N × 1,2 min + 0,5 h | 0,7–1,05 kg/m³ |
| Ventilación | tiempo de reingreso | 0,5–1 h |
| Limpieza | t por cuchara = yd³ × 0,7646 × 0,85 × ρ / 1,5; ciclos = t / cuchara; ciclo = 2,5 min fijos (carga, maniobras y descarga) + 2 × distancia / 100 m/min | esponjamiento 45–50 %, llenado 85 %; un scoop de 4–6 yd³ rinde 100–170 t/h, si sale más revisa el ciclo |
| Taladros largos | metros por abanico = Σ longitudes; factor de carga 0,25–0,45 kg/t (≈ 0,85–1,3 kg/m³ con 2,9 t/m³); rendimiento 5–15 t por metro perforado | penetración 0,5–0,9 m/min con 76 mm |
| Sostenimiento | pernos = área / espaciamiento²; horas = 0,5 h de desatado + 3 min por perno + 0,15 min/m² de malla | espaciamiento 1,0–1,5 m |
| Relleno | m³ = hueco × 0,95 − chimeneas; horas = m³ / caudal + drenaje + 4 h de tabiques | 30–150 m³/h, drenaje 12–72 h |

## Errores que ya se cometieron

Antes de dar un simulador por terminado, compara con esta lista:

- **Secuencia irreal.** En sublevel stoping no se explota un subnivel completo y luego el siguiente: se abre un solo slot en toda la altura y cada anillo se dispara en todos los subniveles a la vez. En corte y relleno, la tajada se rellena antes de minar encima. Pregúntate en qué orden pasa de verdad cada cosa en la mina.
- **Tiempos en serie que en la mina van en paralelo.** La perforación de taladros largos se adelanta mientras el scoop limpia el disparo anterior: en el ciclo solo cuenta lo que excede la limpieza. Dilo en el texto de la fase.
- **Factor de carga o rendimientos fuera de rango.** Muestra siempre kg/t junto a kg/m³ y compáralos con la tabla de arriba.
- **Texturas sueltas.** Una veta que se dibuja por paneles tiene que ser una sola función de x (y de y en la cara del frente), para que los tramos vecinos se toquen y la veta vaya de canto a canto.

Para el almacenamiento provisional: mineral jalado por disparo = t × e / (1 + e), con e el esponjamiento; espacio de trabajo ≥ altura de corte × e + 0,9 m, para que el disparo quepa; el resto, t / (1 + e), queda guardado hasta el vaciado. Durante el minado sale cerca de un tercio. Muestra lo extraído frente a lo guardado (en el ejemplo, una barra bajo la figura) y avisa cuando los parámetros salen del rango del método (roca suave, veta de más de 4–5 m).

Totales que siempre se muestran: t por disparo y por tajada, m³ de relleno, días (horas / horas efectivas por día), producción en t/día y relleno por tonelada. Si el usuario da datos de su mina, reemplazan a estos; si no, la leyenda dice "valores ilustrativos".

## La página

- Tarjeta con la figura; debajo, la leyenda y el pie; debajo, la barra de reproducción, las fases como pastillas, una línea de estado en lenguaje claro y dos columnas: parámetros agrupados en `fieldset` a la izquierda y tablas de resultados a la derecha (una columna en celular).
- **Solo tema claro**: un único `<nombre>.html` con `theme = "light"`; no se genera la versión oscura.
- **Zoom y desplazamiento obligatorios**: rueda del mouse o pellizco para acercar hacia el puntero, botones + / − / "ajustar", y arrastrar para mover la vista cuando hay zoom. Se hace cambiando el `viewBox` del SVG (nunca con `transform: scale` de CSS, que difumina las líneas), con límites para no salirse de la figura. Con zoom, arrastrar sobre la figura mueve la vista; el tiempo se recorre con la barra, los botones y las flechas. Al reconstruir por un cambio de parámetros se conserva el zoom si la figura sigue cabiendo, y si no se vuelve a "ajustar".
- Los equipos son mallas (`kit/malla.mjs`, `modelos/`), no prismas sueltos; ver "Maquinaria" en `SKILL.md`.
- Página de 880 px (`pageHtml({ width: 880 })`). Los controles usan los colores del kit (`--anatomy-*`), así siguen el tema claro u oscuro.
- La instrucción y la lectura de las esquinas de la tarjeta no se ajustan de línea: la instrucción va en ≤ 24 caracteres ("Arrastra o usa ← →") y la lectura en ≤ 48.
- Arranca reproduciendo cuando entra en pantalla, salvo con movimiento reducido; cualquier toque del usuario la pausa hasta que vuelva a pulsar ▶.

## Revisión

1. `node build.mjs` y `node build.mjs --light`.
2. `scripts/capture.mjs` en dos o tres fases (`--key ArrowRight,...`) y en los dos temas; con `--width 390` para celular.
3. `scripts/drive.mjs` con un archivo de acciones que cambie parámetros (`f.elements.W.value = 10; f.dispatchEvent(new Event("input"))`), lea las tablas y pulse ▶: la consola debe salir limpia.
4. En Node, recorre todos los pasos con los valores mínimos y máximos de cada control y comprueba que `equipSvg` y `buildScene` no produzcan `NaN`.
5. En Windows, Chrome no abre archivos con rutas de más de 260 caracteres (`ERR_FILE_NOT_FOUND`): copia la página a una carpeta corta antes de capturarla.
