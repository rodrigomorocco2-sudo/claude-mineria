# claude-mineria

**Kit abierto de IA para Ingeniería de Minas.** Plugins para [Claude Code](https://claude.com/claude-code) que automatizan el trabajo diario de estudiantes e ingenieros de minas hispanohablantes: informes técnicos en formato APA, figuras interactivas de métodos de explotación, apuntes de curso y conexión con software minero.

*English below.*

## Por qué existe

Las herramientas de IA casi no tienen nada pensado para minería, y menos en español. Este repositorio junta lo que fui construyendo como estudiante de Ingeniería de Minas en Perú para que cualquiera lo pueda instalar, usar y mejorar.

## Plugins

| Plugin | Qué hace |
|---|---|
| **geomecanica** *(nuevo)* | Clasifica el macizo rocoso con **RMR89**, **Q de Barton** y **GSI**, y calcula los parámetros de **Hoek-Brown 2002** (mb, s, a, resistencia y módulo del macizo). El informe muestra cada parámetro, su puntaje y la fórmula, para entender el resultado y no solo copiarlo. Incluye tablas de Jn, Jr, Ja, Jw, SRF, ESR, mi y D, y pruebas automáticas. [Ver informe de ejemplo](plugins/geomecanica/skills/clasificacion-geomecanica/ejemplos/informe-ejemplo.md). |
| **informes-academicos** | Genera informes universitarios en Word (.docx) con formato APA 7: portada, tabla de contenido, Times New Roman 12, interlineado doble, figuras y tablas numeradas con nota, diagramas nativos de Word y referencias con sangría francesa. Tú das el contenido en JSON; el script arma el documento. |
| **anatomia-minera** | Dibuja métodos de explotación (corte y relleno, sublevel stoping, shrinkage, square set) como maquetas isométricas interactivas. En modo simulador cambias dimensiones, roca, equipos y turnos, y ves el ciclo de minado y la producción. |
| **mineria-estudio** | Convierte PDFs escaneados o de diapositivas en informes con OCR en español y figuras recortadas; crea el plan de proyectos grandes; y consulta a Gemini como segunda opinión, siempre con permiso previo. |
| **obsidian-apuntes** | Sistema de apuntes en Obsidian con estilo de artículo a dos columnas, plantillas por tipo de nota, círculo de Mohr, estabilidad de taludes y exportación a PDF. |
| **deswik** *(experimental)* | Servidor MCP que deja a Claude leer y dibujar en Deswik.CAD: capas, polilíneas, sólidos, taladros, zoom y guardado. Necesita un bridge local de Deswik (ver `plugins/deswik`). |

## Instalar

En Claude Code:

```
/plugin marketplace add rodrigomorocco2-sudo/claude-mineria
/plugin install geomecanica@claude-mineria
```

Cambia `geomecanica` por el plugin que quieras. Después pide en lenguaje normal, por ejemplo: *"calcula el RMR y el Q de este mapeo"* o *"hazme un informe APA sobre voladura controlada"*.

### Requisitos

- Python 3.10 o superior.
- `informes-academicos`: Microsoft Word para actualizar la tabla de contenido (opcional).
- `mineria-estudio`: Tesseract OCR con idioma español y PyMuPDF.
- `anatomia-minera`: Node.js 18 o superior.
- `deswik`: Deswik.CAD con licencia propia y el paquete `mcp` de Python.

### Configuración

Las rutas personales se reemplazaron por variables:

- `OBSIDIAN_VAULT`: carpeta de tu vault de Obsidian.
- `DESWIK_BRIDGE_DLL`: ruta a la DLL del bridge de Deswik.
- `%USERPROFILE%`: tu carpeta de usuario en Windows.

## Contribuir

Se aceptan issues y pull requests: nuevos métodos de minado, plantillas de informe de otras universidades, cálculos de voladura, ventilación o geomecánica, y traducciones. Si estudias minas y algo te sirvió o te falló, abre un issue.

## Créditos

- `anatomia-minera` deriva de [Anatomy](https://github.com/wheresryan22/anatomy) (MIT).
- El modelo 3D del jumbo es "Mining Drill Rig" de tagika (Sketchfab), CC BY 4.0. Detalles en `plugins/anatomia-minera/skills/anatomia-minera/modelos/CREDITOS.md`.

## Licencia

MIT. Ver [LICENSE](LICENSE).

---

## Hoja de ruta: geomecánica y geotecnia

- [x] Clasificación del macizo: RMR89, Q, GSI y Hoek-Brown 2002
- [ ] Criterio de Mohr-Coulomb equivalente y envolventes de falla
- [ ] Estabilidad de taludes y análisis cinemático (planar, cuña, volteo)
- [ ] Gráfico de estabilidad para tajeos (Mathews / Potvin) y recomendaciones de sostenimiento
- [ ] Comparación de resultados con FLAC2D y software de Rocscience

## English

**An open AI toolkit for Mining Engineering.** Claude Code plugins that automate everyday work for Spanish-speaking mining students and engineers:

- **geomecanica** *(new)*: rock mass classification (RMR89, Barton's Q, GSI) and Hoek-Brown 2002 parameters, with a step-by-step report and unit tests.
- **informes-academicos**: APA 7 university reports in Word, from a JSON outline.
- **anatomia-minera**: interactive isometric figures and simulators of underground mining methods.
- **mineria-estudio**: scanned PDF to report with Spanish OCR, project planning, optional Gemini second opinion.
- **obsidian-apuntes**: Obsidian note system for mining courses (Mohr circle, slope stability, PDF export).
- **deswik** *(experimental)*: MCP server that lets Claude read and draw in Deswik.CAD.

Install with `/plugin marketplace add rodrigomorocco2-sudo/claude-mineria`. Contributions welcome. MIT licensed.
