---
name: menu-estudio
description: Menú de las herramientas y skills del usuario para estudiar Ingeniería de Minas (NotebookLM, informes APA, PDF escaneado a informe, OCR, Python, VS Code, guardar sesión). Úsala cuando el usuario pregunte qué puedes hacer, qué skills tiene, cómo se llama una habilidad, cómo invocarla, o diga "menú", "ayuda" o "no recuerdo cómo se llamaba".
---

# Menú de herramientas de estudio

Cuando se invoque esta skill, muestra al usuario esta tabla (en español, breve) y pregúntale qué quiere hacer.
Dile que casi todo se activa solo: basta con describir la tarea, sin saber el nombre de la skill.

| Quiero... | Qué activa | Cómo pedirlo (ejemplos) | Nombre exacto |
| --- | --- | --- | --- |
| Convertir un PDF escaneado o de diapositivas en informe APA con imágenes | pdf-a-informe | "Pásame este PDF a un informe APA", "resume este PDF con imágenes" | `/mineria-estudio:pdf-a-informe` |
| Crear cualquier informe, trabajo o monografía en Word con mi formato APA | informe-apa | "Hazme un informe de laboratorio de...", "documento en formato APA" | `/informe-apa` |
| Usar NotebookLM: crear cuadernos, subir fuentes, investigar, quizzes, podcasts, tarjetas | notebooklm | "Pregúntale a mi cuaderno de Minería 4.0...", "crea un quiz de...", "investiga X en NotebookLM" | `/notebooklm` |
| Guardar el resumen de la sesión en mi cuaderno AI Brain | wrapup | "wrap up", "guardar sesión", "fin de sesión" | `/wrapup` |
| Pedir una segunda opinión a Gemini (siempre con tu permiso antes de enviarle datos) | consulta-gemini | "Pregúntale a Gemini si este planteamiento está bien" | `/mineria-estudio:consulta-gemini` |
| Delegar a Gemini un PDF escaneado largo o un video de clase (se divide en tramos y Claude verifica) | delegar-gemini | "Que Gemini lea este PDF", "resume este video con Gemini" | `/mineria-estudio:delegar-gemini` |
| Empezar un proyecto grande con plan, etapas y reparto de roles entre Claude, Gemini, NotebookLM y tú | nuevo-proyecto | "Voy a empezar un proyecto grande de...", "arma el plan de mi trabajo final" | `/mineria-estudio:nuevo-proyecto` |
| Ver este menú | menu-estudio | "menú", "qué puedes hacer" | `/mineria-estudio:menu-estudio` |

## Otras habilidades que Claude ya tiene
- Documentos Word, PDF, Excel y PowerPoint genéricos (skills docx, pdf, xlsx, pptx).
- Investigación profunda en la web con varias fuentes (skill deep-research).
- Programar tareas repetidas (skill schedule) y recordatorios.

## Herramientas instaladas en la PC (no necesitan nombre)
- Python de estudio: `%USERPROFILE%\.mineria-venv` (pandas, matplotlib, scipy, statsmodels, seaborn, Jupyter, PyMuPDF, MarkItDown).
- OCR en español: Tesseract (`C:\Program Files\Tesseract-OCR`).
- Visual Studio Code con la extensión de Claude Code.

## Reglas que el usuario pidió
- Todo documento académico va en el formato de informe-apa, sin colores ni estilos propios de Claude.
- Para investigar en serio, preferir fuentes académicas (OnePetro, Scopus, OneMine, SEDAR+, MDPI); para pruebas rápidas no hace falta filtrar.
- Gastar pocos tokens: un chat por tarea, scripts para lo mecánico, NotebookLM para leer mucho texto.
