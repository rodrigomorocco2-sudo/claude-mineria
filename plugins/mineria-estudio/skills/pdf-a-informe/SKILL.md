---
name: pdf-a-informe
description: Convierte un PDF escaneado (diapositivas de clase, apuntes, informes sin texto seleccionable) en un informe o resumen en Word con el formato APA 7 del usuario, con las figuras recortadas y enderezadas. Úsala cuando el usuario pase un PDF escaneado o de diapositivas y pida resumir, convertir, transcribir, pasar a Word o armar un informe, trabajo o resumen con imágenes. El formato final siempre es el de la skill informe-apa.
---

# PDF escaneado a informe APA

Automatiza el flujo que se probó con "semana 9 1era clase-escaneado.pdf" (25 páginas, 2 diapositivas por página, inclinadas):
un script local endereza el escaneo, separa las diapositivas, hace OCR en español y recorta las figuras. Eso no gasta tokens.
Claude solo revisa el texto, redacta el informe y verifica el resultado.

El formato del Word lo pone siempre la skill **informe-apa** (portada con universidad y logo opcional, Times New Roman 12, interlineado doble, figuras y tablas APA).
No uses colores, recuadros ni estilos propios: el usuario quiere que el documento no parezca generado por una IA.

## Cuándo NO usarla
- PDF con texto seleccionable, Word, PowerPoint o Excel: conviértelos a texto con MarkItDown (`~/.mineria-venv/Scripts/markitdown.exe archivo`) y sigue desde el paso 3.
- Si el usuario solo quiere estudiar el contenido, es más barato subirlo a NotebookLM (skill notebooklm) y preguntarle ahí.

## Requisitos (ya instalados en la PC del usuario)
- Entorno de Python: `%USERPROFILE%\.mineria-venv\Scripts\python.exe` (PyMuPDF, scipy, numpy, Pillow, pandas, matplotlib, MarkItDown).
- Tesseract OCR en `C:\Program Files\Tesseract-OCR\tesseract.exe` y el idioma español en `%USERPROFILE%\.mineria\tessdata\spa.traineddata`.
- Word instalado (para actualizar el índice y exportar el PDF).
- Si falta algo, díselo al usuario y pregúntale antes de instalar. Las instalaciones van siempre en el entorno `.mineria-venv`.

## Flujo

Trabaja en una carpeta corta, por ejemplo `%TEMP%\inf\<nombre>`: Windows falla con rutas muy largas.
Usa `$env:TEMP`, no la carpeta de la sesión.

1. **Preparar el PDF** (unos 90 segundos para 25 páginas):
   ```powershell
   $py = "$HOME\.mineria-venv\Scripts\python.exe"
   $s  = "$HOME\.claude\skills\mineria-estudio\skills\pdf-a-informe\scripts"
   & $py "$s\preparar_pdf.py" "C:\ruta\archivo.pdf" "$env:TEMP\inf\nombre"
   ```
   Opciones: `--paginas 1-5,9`, `--dpi 200`, `--por-pagina 2` (diapositivas por página si no hay pie oscuro), `--aspecto 16:9` (o `4:3`), `--sin-ocr`.
   Genera `transcripcion.md`, `manifiesto.json`, `figuras/`, `diapositivas/` y `paginas/`.
   Revisa el resumen que imprime: número de diapositivas esperado, páginas con otra cantidad, ángulo (normalmente 3–5°).

2. **Revisar las figuras de un vistazo** (una sola imagen, no una por una):
   ```powershell
   & $py "$s\hoja_contacto.py" "$env:TEMP\inf\nombre"
   ```
   Mira `hoja_figuras_1.png`, etc. Descarta recortes dudosos. Una figura con varias partes puede venir como 2–4 recortes; elige el más completo o vuelve a recortar a mano con Pillow desde `paginas/`.

3. **Leer `transcripcion.md`.** El OCR es bueno, pero revisa cifras, unidades y nombres propios. Si algo es dudoso, mira esa diapositiva (`diapositivas/diap_NN.png`) o pregúntale a NotebookLM. No mires todas las imágenes: gasta muchos tokens.
   - Diapositivas con fondo oscuro (portadas) pueden salir sin texto.
   - No copies datos que no estén en el documento. Lo ilegible se omite o se marca.

4. **Pedir los datos de portada** si faltan: título, curso, autor (`Apellidos, Nombres`), docente. Si no los dan, deja `[COMPLETAR: ...]` y avísales. La facultad por defecto es la de informe-apa.

5. **Redactar el contenido** como JSON de informe-apa (ver `~/.claude/skills/informe-apa/SKILL.md`): resumen propio en español académico, tercera persona, cada afirmación citada `(Autor, año)`.
   - Cita la fuente del PDF (por ejemplo, el docente y el año de las diapositivas). No inventes otras referencias; si las diapositivas mencionan textos de otros autores sin referencia, deja un `[COMPLETAR]` en las conclusiones.
   - Cada figura va con título, nota `Tomado de Autor (año, diapositiva N)` y se menciona en el texto («La Figura 3 muestra…»). Lo mismo con las tablas.
   - Estructura habitual: Introducción, descripción general, características, desarrollo por etapas, ventajas y desventajas, conclusiones, referencias.
   - Pon `"nueva_pagina": true` en los títulos que queden huérfanos al final de una página.
   - Copia las figuras elegidas a una carpeta `img/` junto al JSON.

6. **Generar el Word** (en la misma carpeta corta):
   ```powershell
   python "$HOME\.claude\skills\informe-apa\scripts\generar_informe.py" contenido.json "Informe.docx"
   ```

7. **Actualizar índice y exportar PDF** con Word (no uses `New-Object -ComObject Word.Application`: falla en esta PC):
   ```powershell
   cscript //nologo "$s\actualizar_word.vbs" "$env:TEMP\inf\nombre\Informe.docx"
   ```

8. **Verificar** el PDF resultante: número de páginas, que cada título de sección no quede solo al final de una página, que las figuras se vean completas y que el índice tenga páginas. Para mirar solo lo necesario usa `pdftotext` o renderiza 2–3 páginas.

9. **Entregar** el .docx y el .pdf (cópialos a la carpeta de trabajo del usuario) y dile qué debe completar o revisar: nombre del autor, facultad, bibliografía adicional y datos que no pudiste confirmar.

## Límites conocidos
- La detección de diapositivas asume un pie oscuro que cruza todo el ancho. Si no lo hay, cae a partir la página en partes iguales (`--por-pagina`).
- El recorte automático coincidió entre 76 % y 93 % con recortes manuales aprobados. Puede incluir poco texto vecino o dejar fuera un rótulo pequeño.
- Los rótulos de los planos pueden leerse mal por OCR; las cotas y medidas de dibujos no se usan sin comprobarlas.
- Si la presentación está escrita con ayuda de IA o tiene errores evidentes (medidas raras), no los repitas sin avisar.
- Un PDF muy largo se procesa por partes con `--paginas`.
