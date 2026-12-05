---
name: clasificacion-geomecanica
description: Clasifica el macizo rocoso y estima sus parámetros con RMR89 de Bieniawski, el índice Q de Barton, GSI y el criterio de Hoek-Brown 2002 (mb, s, a, resistencia y módulo del macizo), con un informe que muestra cada paso del cálculo. Úsala cuando el usuario pida calcular o revisar RMR, Q, GSI, clase de roca, luz máxima sin sostenimiento, parámetros de Hoek-Brown, o clasificar un macizo a partir de un mapeo geomecánico o de datos de logueo, aunque no nombre la skill.
---

# Clasificación geomecánica del macizo rocoso

Calcula RMR89, Q, GSI y Hoek-Brown con `scripts/geomecanica.py` y entrega un informe en Markdown donde se ve
cada parámetro, su puntaje y la fórmula usada. El objetivo es que el estudiante **entienda** el resultado,
no solo que lo copie.

## Flujo

1. **Reúne los datos de campo.** Pregunta solo lo que falte. Para cada sección:
   - `rmr`: `ucs_mpa`, `rqd` (%), `espaciado_m`, y la condición de juntas: `persistencia_m`, `apertura_mm`,
     `rugosidad`, `relleno`, `meteorizacion` (o un puntaje global `condicion` de 0 a 30), y `agua`.
     Opcional: `orientacion` y `obra` (`tuneles`, `cimentaciones` o `taludes`).
   - `q`: `rqd`, `jn`, `jr`, `ja`, `jw`, `srf`. Opcional: `esr` y `luz_m` para la luz máxima sin soporte
     y la dimensión equivalente.
   - `hoek_brown`: `sigci_mpa`, `mi`, `d`. `gsi` es opcional: si falta, se usa el menor GSI estimado desde
     RMR y Q, que es el criterio más conservador.
   Los valores válidos de cada palabra clave y las tablas de Jn, Jr, Ja, Jw, SRF, ESR, mi y D están en
   `references/tablas.md`. Léelo cuando el usuario describa el macizo con palabras y haya que traducirlo a valores.
2. **No inventes datos.** Si falta un parámetro que no se puede deducir, pregunta. Si el usuario da un rango
   (por ejemplo Jn entre 9 y 12), calcula ambos extremos y muéstralos.
3. **Escribe el JSON** (modelo en `ejemplos/ejemplo.json`) y ejecuta:
   ```
   python scripts/geomecanica.py datos.json informe.md
   ```
4. **Explica el resultado** en pocas líneas: clase de roca, qué parámetro pesa más y si los GSI de RMR y de Q
   coinciden. Si difieren más de 10 puntos, el informe lo avisa: revisa los datos con el usuario.
5. Si piden un informe formal en Word, pasa el contenido a la skill `informe-apa` del plugin
   `informes-academicos`.

## Reglas

- Las correlaciones (RMR desde Q, GSI desde RMR o Q) son aproximadas. Dilo siempre que las uses.
- GSI desde RMR89 usa RMR89' (seco, sin ajuste por orientación) y solo vale para RMR89' > 23.
- Para taludes, el ajuste de RMR por orientación es grueso: recomienda SMR (Romana) o un análisis cinemático.
- Todo resultado es un cálculo de apoyo: el diseño lo valida el ingeniero geomecánico responsable.
- Si el usuario tiene RocData, RS2, Slide2 o FLAC, sugiere comparar los parámetros de Hoek-Brown con ese software.
