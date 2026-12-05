# Métodos de explotación: vocabulario y cómo dibujarlos

Los rangos de esta guía son valores típicos de los textos de minería subterránea y sirven para que la figura sea verosímil. No reemplazan los datos de la mina: cuando el usuario los dé, usa los suyos y quita la nota "valores ilustrativos".

Cada método trae: cuándo se usa, sus piezas, sus medidas típicas y cómo pasarlo a una figura (qué es la rejilla, qué se resalta y qué muestra la lectura en vivo).

---

## 1. Square set stoping (conjuntos cuadrados)

**Cuándo.** Roca muy débil en el mineral y en las cajas, cuerpos irregulares y mineral de alta ley que justifica el costo. Lo inventó Philip Deidesheimer en 1860 en el Comstock Lode (Nevada). Hoy casi no se usa: es lento, caro, consume mucha madera y tiene riesgo de incendio, y lo reemplazaron el corte y relleno y los métodos mecanizados.

**Piezas.**
- **Poste**: madera vertical.
- **Sombrero (cap)**: madera horizontal a lo ancho del cuerpo, apoyada en los postes. **Tirante (girt)**: madera horizontal a lo largo del rumbo.
- **Solera (sill)**: madera de la base del primer piso.
- Uniones de caja y espiga en los nudos.
- **Entablado**: tablas de 5 a 8 cm sobre los sombreros, que forman el piso de trabajo.
- **Encastillado y cuñas** entre los marcos exteriores y la roca.
- **Forro (lagging)** donde la roca se suelta.
- **Chimenea de traspaso** forrada con tablas, que termina en un **buzón** con compuerta y descarga al carro.
- **Camino** con escalera y descansos.
- **Relleno** de estéril en los conjuntos ya explotados.

**Medidas típicas.**
- Conjunto de 1,5 a 1,8 m entre ejes en planta y de 2,1 a 2,4 m de alto.
- Madera de 20 a 30 cm de escuadría (8 a 12 pulgadas).
- Cada conjunto rinde unos 6 a 8 m³ de mineral.

**Secuencia.**
- Normalmente ascendente (overhand) desde el piso de base. También existe la descendente (underhand), bajo un piso de madera.
- Se arranca un bloque del tamaño de un conjunto, se arma el marco enseguida y se acuña. El avance va a lo largo del rumbo, conjunto por conjunto.
- El relleno sigue uno o dos pisos por detrás del frente.
- Las chimeneas y los caminos quedan abiertos.

**Como figura.**
- **Rejilla**: la de los conjuntos.
- **Resaltado**: el conjunto recién armado.
- **Lectura**: piso, conjuntos explotados, toneladas y m³ de relleno.
- **Referencia**: `examples/square-set-stoping/`.

## 2. Corte y relleno (cut and fill)

**Cuándo.** Vetas empinadas o cuerpos irregulares con roca de calidad media a débil, cuando se busca una recuperación alta y poca dilución.

**Piezas.**
- **Tajadas horizontales** que se explotan de abajo hacia arriba (overhand) o de arriba hacia abajo (underhand, bajo relleno cementado).
- **Relleno**: hidráulico, en pasta o de roca, con barreras o tabiques.
- **Rampa o acceso** a cada tajada.
- **Echadero (ore pass)** con su parrilla (grizzly).
- **Sostenimiento**: pernos (split set o barras helicoidales), malla y shotcrete.
- **Equipos**: jumbo de perforación, scoop (LHD) y scaler.

**Medidas típicas.**
- Tajadas de 2,5 a 5 m de alto.
- Ancho igual al de la veta, en general de 3 a 15 m.
- Malla de pernos de 1,0 a 1,5 m.

**Como figura.**
- **Rejilla**: tajadas en z y paneles a lo largo del rumbo.
- **Resaltado**: la tajada activa (perforada, disparada, limpiada, sostenida, rellenada).
- **Lectura**: tajada, t extraídas, m³ de relleno y altura del tajeo.
- **Secuencia ascendente correcta**: en la tajada activa se dispara panel por panel desde el acceso de la rampa; cuando la tajada queda vacía se pone un tabique en el acceso y se rellena toda (salvo echadero y camino, que suben revestidos dentro del relleno); el relleno drenado es el piso de la tajada siguiente.
- **Sostenimiento**: pernos y malla en el techo y en la caja techo; sin marcos de madera.
- **Simulador**: `examples/corte-relleno-simulador/` (ver `references/simulador.md`).

## 3. Sublevel stoping / tajeo abierto por subniveles (incluye longhole)

Simulador de referencia: `examples/sublevel-simulador/` (ver `references/simulador.md`).

**Cuándo.** Cuerpos empinados y regulares, con roca competente en el mineral y en las cajas.

**Piezas.**
- **Subniveles de perforación**.
- **Chimenea de cara libre (slot raise)** y su **corte de arranque (slot)**.
- **Taladros largos** en abanico o paralelos.
- **Nivel de extracción** con **puntos de carguío (draw points)** y conos o zanjas recolectoras.
- **Pilares**: de corona, de base y entre tajeos (rib).
- Relleno posterior opcional (en la variante de tajeos primarios y secundarios).

**Medidas típicas.**
- Subniveles cada 15 a 40 m.
- Taladros de 51 a 115 mm de diámetro y de 15 a 30 m de largo.
- Puntos de carguío cada 10 a 15 m.

**Como figura.**
- **Rejilla**: subniveles en z y anillos de voladura a lo largo.
- **Resaltado**: el anillo que se dispara.
- **Lectura**: anillos disparados, t quebradas y t extraídas por los puntos de carguío.

## 4. Cámaras y pilares (room and pillar)

**Cuándo.** Cuerpos tabulares de poca pendiente (menos de 30°): carbón, potasa, caliza, plomo y zinc estratiforme.

**Piezas.**
- **Cámaras** y **pilares** cuadrados o alargados.
- **Galerías principales** y **cortadas**.
- Pernos de techo.
- **Equipos**: jumbo, scoop o camión de bajo perfil, y bolter.
- **Mangas de ventilación** y **tabiques**.
- **Recuperación de pilares** al retirarse (opcional).

**Medidas típicas.**
- Cámaras de 5 a 15 m de ancho.
- Pilares de 5 a 20 m.
- Recuperación del 60 al 90 %.

**Como figura.**
- **Rejilla**: la del panel, vista en planta con poco espesor (elevación de la cámara alta, unos 45°).
- **Resaltado**: la cámara que avanza.
- **Lectura**: % de extracción, t y área de pilares.

## 5. Hundimiento por bloques (block caving) y por paneles

**Cuándo.** Cuerpos masivos y grandes, de baja ley, con roca que se fractura bien al socavarla.

**Piezas.**
- **Nivel de hundimiento (undercut)**.
- **Nivel de producción** con **calles**, **zanjas** y **puntos de extracción** en malla.
- **Bateas (drawbells)**.
- **Piques de traspaso**.
- **Nivel de transporte** (trenes o camiones), con chancado subterráneo.
- **Columna de mineral quebrado** y **cráter de subsidencia** en superficie.

**Medidas típicas.**
- Malla de extracción de unos 15 × 15 a 17 × 20 m.
- Columnas de 100 a 500 m.
- Hundimiento del orden de decenas de metros por año.

**Como figura.**
- **Rejilla**: los puntos de extracción.
- **Resaltado**: el punto que se tira y el frente de hundimiento que sube.
- **Lectura**: altura del hundimiento, t extraídas y % de dilución.

## 6. Almacenamiento provisional (shrinkage stoping)

Simulador de referencia: `examples/shrinkage-simulador/` (ver `references/simulador.md`).

**Cuándo.** Vetas angostas y empinadas (más de 60–70°) con roca competente y mineral que no se compacta ni se oxida al quedar guardado.

**Piezas.**
- **Galería de base** con **buzones**.
- **Chimeneas** en los extremos.
- **Mineral quebrado** que queda en el tajeo como piso de trabajo; por el esponjamiento se extrae solo una parte en cada disparo.
- **Perforación hacia arriba** desde la pila (stoper).
- **Pilares de corona y de base**.

**Medidas típicas.**
- Esponjamiento del 30 al 50 %. Durante la explotación se saca alrededor de un tercio de lo quebrado; el resto, al final.

**Como figura.**
- **Rejilla**: tajadas en z.
- **Resaltado**: el techo que sube y la pila de mineral.
- **Lectura**: t quebradas, t extraídas y t guardadas.

## 7. VCR (vertical crater retreat) y hundimiento por subniveles (sublevel caving)

**VCR.**
- Taladros de gran diámetro (unos 165 mm) perforados desde arriba.
- Cargas esféricas que forman cráteres hacia una cara libre inferior.
- Se avanza hacia arriba en tajadas de 3 a 4 m.

**Sublevel caving.**
- Subniveles cada 20 a 30 m.
- Anillos de voladura en abanico.
- La caja techo se hunde y sigue al mineral, lo que da una dilución alta y controlada.

**Como figura.**
- **VCR**: tajadas en z, y se resalta la tajada que se dispara.
- **Sublevel caving**: anillos, y se resalta el anillo y el cono de extracción.

---

## Infraestructura común

- **Piques.** Castillo, jaula, skip, guías y estaciones. Forma rectangular o circular, de 4 a 8 m.
- **Rampa.** De 4 × 4 a 5 × 5 m, con pendiente del 10 al 15 %.
- **Galerías y cortadas.** Las de vía tienen rieles, durmientes, cuneta y tuberías de aire y agua. Las mecanizadas tienen de 4 a 5 m de ancho.
- **Chimeneas.** Convencionales (con camino), Alimak o raise boring.
- **Echaderos.** Con parrilla en la boca y buzón al pie.
- **Sostenimiento.**
  - Pernos (split set, barras helicoidales, swellex) y cables.
  - Malla y shotcrete.
  - Cimbras de acero.
  - Marcos de madera: cuadros cojos y completos.
- **Ventilación.** Ventiladores principales y auxiliares, mangas, puertas y reguladores, y chimeneas de ventilación.
- **Equipos.** Jumbo, scoop o LHD, camión de bajo perfil, scaler, empernador, locomotora y carros mineros (U35, de volteo lateral).

## Cómo dibujar los materiales

| Material | Clase | Textura |
|---|---|---|
| Roca de caja | sin clase (papel neutro) | barrenos como puntos, estratos de canto a canto |
| Mineral | `mat-ore` | una veta por cara, de canto a canto, y granos como puntos en las caras de arriba |
| Madera | `mat-wood` | veta en la cara larga; clavos como puntos en los nudos |
| Relleno | `mat-fill` | granos como puntos densos |
| Acero (pernos, rieles, cimbras) | sin clase, tono `mid` | sin textura; las placas de los pernos como puntos |
| Shotcrete | `mat-fill` con poco tinte | puntos finos |

Agrega un material nuevo con la misma receta del ejemplo: una variable de color y de mezcla por tema, y las reglas `.mat>.iso-fill`, `.iso-top` e `.iso-shade` con `color-mix`.
