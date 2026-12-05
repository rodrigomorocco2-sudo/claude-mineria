# Tablas de referencia

Valores para llenar el JSON. Verifica siempre con la fuente original antes de usarlos en un diseño.

## RMR89: condición de discontinuidades (Bieniawski, 1989)

| Parámetro | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|---|
| Persistencia | < 1 m | | 1–3 m | | 3–10 m | 10–20 m | > 20 m |
| Apertura | cerrada | < 0,1 mm | 0,1–1 mm | | | 1–5 mm | > 5 mm |
| Rugosidad (`rugosidad`) | muy rugosa | rugosa | | ligeramente rugosa | | lisa | espejo de falla |
| Relleno (`relleno`) | ninguno | | duro <5mm | | duro >5mm / blando <5mm | | blando >5mm |
| Meteorización (`meteorizacion`) | sana | ligera | | moderada | | alta | descompuesta |

Agua (`agua`): `seco` 15 · `humedo` 10 · `mojado` 7 · `goteo` 4 · `flujo` 0.

Ajuste por orientación (`orientacion` + `obra`):

| Obra | muy favorable | favorable | regular | desfavorable | muy desfavorable |
|---|---|---|---|---|---|
| tuneles | 0 | −2 | −5 | −10 | −12 |
| cimentaciones | 0 | −2 | −7 | −15 | −25 |
| taludes | 0 | −5 | −25 | −50 | −60 |

Para taludes conviene usar SMR (Romana, 1985) en vez del ajuste simple.

## Q de Barton (Barton et al., 1974; Barton, 2002)

### Jn: número de familias
| Descripción | Jn |
|---|---|
| Masiva, sin o con pocas juntas | 0,5–1 |
| Una familia | 2 |
| Una familia más juntas aleatorias | 3 |
| Dos familias | 4 |
| Dos familias más aleatorias | 6 |
| Tres familias | 9 |
| Tres familias más aleatorias | 12 |
| Cuatro o más familias, muy fracturada, "terrón de azúcar" | 15 |
| Roca triturada, similar a suelo | 20 |

En intersecciones usar 3·Jn; en portales, 2·Jn.

### Jr: rugosidad
| Contacto entre paredes | Jr |
|---|---|
| Juntas discontinuas | 4 |
| Rugosas o irregulares, onduladas | 3 |
| Lisas, onduladas | 2 |
| Pulidas (slickensided), onduladas | 1,5 |
| Rugosas o irregulares, planas | 1,5 |
| Lisas, planas | 1,0 |
| Pulidas, planas | 0,5 |
| Sin contacto: zona con arcilla que impide el contacto | 1,0 |
| Sin contacto: zona arenosa, gravosa o triturada | 1,0 |

Sumar 1 si el espaciado medio de la familia relevante es mayor que 3 m.

### Ja: alteración
| Descripción | Ja |
|---|---|
| Juntas selladas, relleno duro e impermeable | 0,75 |
| Paredes sin alterar, solo manchas | 1,0 |
| Paredes ligeramente alteradas, partículas arenosas sin arcilla | 2,0 |
| Recubrimiento limoso o arenoso-arcilloso | 3,0 |
| Recubrimiento de arcilla blanda o de baja fricción (talco, clorita, mica) | 4,0 |
| Contacto antes de 10 cm de corte: partículas arenosas, roca desintegrada | 4,0 |
| Rellenos de arcilla sobreconsolidada, < 5 mm | 6,0 |
| Rellenos de arcilla blanda, < 5 mm | 8,0 |
| Rellenos de arcilla expansiva, < 5 mm | 8–12 |
| Sin contacto: zonas de roca desintegrada y arcilla | 6, 8 u 8–12 |
| Sin contacto: zonas limo-arenosas con poca arcilla | 5,0 |
| Sin contacto: zonas gruesas y continuas de arcilla | 10, 13 o 13–20 |

### Jw: agua
| Descripción | Presión de agua (kg/cm²) | Jw |
|---|---|---|
| Excavación seca o flujo mínimo | < 1 | 1,0 |
| Flujo o presión media, lavado ocasional de rellenos | 1–2,5 | 0,66 |
| Flujo grande en roca competente con juntas sin relleno | 2,5–10 | 0,5 |
| Flujo grande con lavado considerable de rellenos | 2,5–10 | 0,33 |
| Flujo excepcional que decae con el tiempo | > 10 | 0,2–0,1 |
| Flujo excepcional sin decaimiento | > 10 | 0,1–0,05 |

### SRF: factor de reducción por esfuerzos
| Condición | SRF |
|---|---|
| Varias zonas de debilidad con arcilla o roca descompuesta | 10 |
| Una zona de debilidad, profundidad ≤ 50 m | 5 |
| Una zona de debilidad, profundidad > 50 m | 2,5 |
| Varias zonas de corte en roca competente | 7,5 |
| Una zona de corte, profundidad ≤ 50 m | 5 |
| Una zona de corte, profundidad > 50 m | 2,5 |
| Juntas abiertas sueltas, muy fracturada | 5 |
| Roca competente, esfuerzo bajo cerca de superficie (σc/σ1 > 200) | 2,5 |
| Esfuerzo medio (σc/σ1 = 200–10) | 1 |
| Esfuerzo alto, estructura muy cerrada (σc/σ1 = 10–5) | 0,5–2 |
| Lajamiento moderado tras más de 1 hora (σθ/σc = 0,5–0,65) | 5–50 |
| Lajamiento y estallido en minutos (σθ/σc = 0,65–1) | 50–200 |
| Estallido fuerte y deformación dinámica inmediata (σθ/σc > 1) | 200–400 |
| Roca plástica, presión de squeezing leve (σθ/σc = 1–5) | 5–10 |
| Presión de squeezing fuerte (σθ/σc > 5) | 10–20 |
| Roca expansiva, presión leve / fuerte | 5–10 / 10–15 |

### ESR: relación de soporte de la excavación
| Tipo de excavación | ESR |
|---|---|
| Excavaciones mineras temporales | 3–5 |
| Piques verticales: sección circular / rectangular | 2,5 / 2,0 |
| Excavaciones mineras permanentes, túneles de agua, galerías y frentes de avance de cavernas grandes | 1,6 |
| Cámaras de almacenamiento, túneles viales y ferroviarios menores, túneles de acceso | 1,3 |
| Centrales subterráneas, túneles viales y ferroviarios principales, portales, intersecciones | 1,0 |
| Centrales nucleares subterráneas, estaciones de tren, instalaciones públicas | 0,8 |

### Clases de Q
| Q | Calidad |
|---|---|
| 0,001–0,01 | Excepcionalmente mala |
| 0,01–0,1 | Extremadamente mala |
| 0,1–1 | Muy mala |
| 1–4 | Mala |
| 4–10 | Regular |
| 10–40 | Buena |
| 40–100 | Muy buena |
| 100–400 | Extremadamente buena |
| 400–1000 | Excepcionalmente buena |

## Hoek-Brown

### mi orientativo de roca intacta (Hoek, 2007; Marinos y Hoek, 2000)
| Roca | mi | Roca | mi |
|---|---|---|---|
| Granito | 32 ± 3 | Andesita | 25 ± 5 |
| Granodiorita | 29 ± 3 | Basalto | 25 ± 5 |
| Diorita | 25 ± 5 | Dacita | 25 ± 3 |
| Gabro | 27 ± 3 | Riolita | 25 ± 5 |
| Cuarcita | 20 ± 3 | Toba | 13 ± 5 |
| Mármol | 9 ± 3 | Brecha volcánica | 19 ± 5 |
| Gneis | 28 ± 5 | Arenisca | 17 ± 4 |
| Esquisto | 12 ± 3 | Lutita | 6 ± 2 |
| Filita | 7 ± 3 | Caliza micrítica | 9 ± 2 |
| Pizarra | 7 ± 4 | Dolomita | 9 ± 3 |

### D: factor de perturbación (Hoek et al., 2002)
| Situación | D |
|---|---|
| Voladura controlada de excelente calidad o TBM | 0 |
| Excavación mecánica o manual en roca de mala calidad, sin voladura | 0 |
| Voladura de mala calidad en túnel, daño local de 2–3 m | 0,8 |
| Voladura a pequeña escala en taludes de obras civiles, daño moderado | 0,7 (buena voladura) – 1,0 (mala) |
| Taludes de tajo abierto grandes con voladura de producción | 1,0 |
| Taludes de tajo excavados con equipo (ripeo) | 0,7 |
