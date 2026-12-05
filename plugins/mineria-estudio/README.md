# mineria-estudio

Paquete de herramientas de estudio para Ingeniería de Minas, pensado para usarse con Claude Code (app de escritorio, terminal y VS Code).

## Qué incluye
- **pdf-a-informe**: convierte un PDF escaneado o de diapositivas en un informe Word con formato APA 7. Endereza el escaneo, separa las diapositivas, hace OCR en español, recorta las figuras y arma el documento con la skill `informe-apa`.
- **consulta-gemini**: pide una segunda opinión a Gemini mediante el Antigravity CLI (`agy`) instalado, en modo de solo lectura y siempre con permiso previo del usuario antes de enviarle datos.
- **delegar-gemini**: delega a Gemini la lectura de PDF escaneados largos (en tramos de ~30 páginas) y de videos de clase (en clips livianos), con prompts de Claude y verificación posterior. Sigue las reglas de consulta-gemini.
- **nuevo-proyecto**: crea la carpeta y el plan de un proyecto grande, con el reparto de roles entre el usuario, Claude, NotebookLM y Gemini, y un registro de las consultas externas.
- **menu-estudio**: muestra la lista de skills y herramientas, cómo invocarlas y las reglas de trabajo del usuario.

## Cómo se usa
Normalmente no hace falta nombrarlas: se activan solas al describir la tarea ("pásame este PDF a un informe APA"). Para invocarlas a mano: `/mineria-estudio:pdf-a-informe` y `/mineria-estudio:menu-estudio`.

## Requisitos en la PC
- Entorno de Python `~/.mineria-venv` (PyMuPDF, scipy, numpy, Pillow, pandas, matplotlib, MarkItDown, Jupyter).
- Tesseract OCR con el idioma español en `~/.mineria/tessdata`.
- Microsoft Word, y el plugin `informes-academicos` de este mismo repositorio.

## Cómo se carga
Se instala desde el marketplace `claude-mineria` (ver el README principal).
