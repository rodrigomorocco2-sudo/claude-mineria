---
name: nuevo-proyecto
description: Crea la carpeta y el plan de un proyecto grande (trabajo final, proyecto de curso, tesis, investigación con varias etapas) con el reparto de roles entre el usuario, Claude, NotebookLM y Gemini. Úsala cuando el usuario diga que va a empezar un proyecto grande, un trabajo largo o una investigación con varias fuentes y etapas, o pida una plantilla o un plan de proyecto.
---

# Nuevo proyecto grande

Deja un proyecto ordenado desde el inicio: una carpeta con un plan, el reparto de roles, un registro de las consultas externas y subcarpetas para fuentes, datos, figuras, borradores y entregables.

## Roles (resumen)
- **Usuario:** decide, aprueba lo que sale de su PC hacia Google, verifica cifras y geometría importantes, entrega.
- **Claude:** coordina, programa, arma los informes APA (skill informe-apa), dibuja esquemas exactos con código, compara y revisa.
- **NotebookLM:** lee muchas fuentes, resume, responde con base en ellas, genera quizzes y tarjetas.
- **Gemini** (skill consulta-gemini, solo con permiso): ilustraciones, segunda opinión y apoyo en la investigación, una consulta a la vez.

## Flujo
1. **Pregunta lo mínimo:** nombre del proyecto, objetivo en una frase, entregable y fecha límite, y qué fuentes o datos hay. Si no los dan, déjalo como `[COMPLETAR]`.
2. **Crea la carpeta** con el script:
   ```powershell
   & "$HOME\.mineria-venv\Scripts\python.exe" "$HOME\.claude\skills\mineria-estudio\skills\nuevo-proyecto\scripts\crear_proyecto.py" "Nombre del proyecto"
   ```
   Por defecto la crea en `DocumentosMineria40\proyectos\<nombre>`. Si el usuario quiere otro lugar: `--destino "C:\ruta"`. El script no sobrescribe nada; si la carpeta ya existe, avisa y no hace cambios.
3. **Completa `PLAN.md`** con lo que el usuario dijo: objetivo, entregable, fechas, fuentes y qué etapas aplican. Adapta las etapas al proyecto (quita las que no apliquen) y dile al usuario qué rol cumple cada herramienta en cada etapa.
4. **Explica las reglas** en dos frases: todo lo que se envía a Gemini se muestra antes y se aprueba, una consulta a la vez; y toda cifra importante se verifica.
5. **Durante el proyecto:**
   - Marca las etapas terminadas en `PLAN.md` y anota las decisiones con su motivo.
   - Registra cada consulta a Gemini en `registro_consultas_externas.md`.
   - Para proyectos largos, sugiere abrir una conversación nueva por etapa; el estado vive en `PLAN.md` y `CLAUDE.md`, no en la conversación.
6. **Al final:** el entregable va en `entregables/` (Word y PDF), y se puede guardar un resumen del proyecto en NotebookLM con la skill wrapup.

## Reglas
- No crees nada fuera de la carpeta del proyecto sin avisar. No borres ni muevas archivos del usuario.
- No inventes fuentes, datos ni cifras; lo que falte queda marcado.
- Los datos de ejemplo se marcan como de ejemplo en el plan.
