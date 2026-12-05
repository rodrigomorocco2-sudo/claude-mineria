---
tipo: manual
tags:
  - manual
  - herramientas
  - video
---

# Analizar videos con Claude

Claude no puede "ver" un video directamente. Esta herramienta lo prepara: saca **capturas de pantalla** cada pocos segundos (solo las que cambian) y **transcribe el audio** a texto con la hora de cada frase. Con eso Claude lee lo que se escribe en pantalla (fórmulas de Excel, tablas, números) y lo que se explica.

Todo se hace **en mi PC**: no se sube el video a ningún lado. Funciona igual con cualquier cuenta de Claude, porque es un programa mío, no algo guardado en un chat.

Programa: `OBSIDIAN\HERRAMIENTAS\analizar_video.py` (y `video.bat` para usarlo fácil).

## Índice

- [[#Uso rápido]]
- [[#Cómo pedírselo a Claude (en cualquier cuenta)]]
- [[#Opciones]]
- [[#Qué genera]]
- [[#Ejemplo real]]
- [[#Si algo falla]]

## Uso rápido

**Forma 1, arrastrar:** arrastro el video encima de `HERRAMIENTAS\video.bat`. Analiza el video completo.

**Forma 2, terminal:**

```
"%USERPROFILE%\OBSIDIAN\HERRAMIENTAS\video.bat" "%USERPROFILE%\Videos\mi clase.mp4" --desde 2:00 --hasta 22:00
```

**Copiar la ruta de un video:** clic derecho sobre el archivo → **Copiar como ruta** (o seleccionarlo y Ctrl+Shift+C).

Tiempo: las capturas salen en segundos. La transcripción en CPU tarda más o menos **1/3 de lo que dura el video** (36 min de clase ≈ 12 min). Conviene usar `--desde` y `--hasta` para procesar solo la parte útil.

## Cómo pedírselo a Claude (en cualquier cuenta)

Copio y pego este mensaje, cambiando la ruta del video:

```
Analiza este video: "%USERPROFILE%\Videos\NOMBRE.mp4".
Usa mi herramienta: python "%USERPROFILE%\OBSIDIAN\HERRAMIENTAS\analizar_video.py" "<ruta del video>"
(lee antes la nota "06 Analizar videos con Claude" de mi Manual en Obsidian:
%OBSIDIAN_VAULT%\Manual\06 Analizar videos con Claude.md).
Luego mira primero las hojas de contacto (carpeta hojas\), después las capturas que importen y transcripcion.txt.
Quiero saber: <lo que necesito, ej. cómo resolvió el profesor el examen>.
```

Consejos para gastar menos:
- Si ya sé en qué minuto empieza lo importante, decirlo (`--desde 4:00 --hasta 22:00`).
- En videos de Meet/Zoom con pantalla compartida, pedir `--recorte` para quedarse solo con la pantalla. En la clase del 23/11 fue `--recorte 15,135,1380,760` (video 1920×1080).

## Opciones

| Opción | Qué hace | Ejemplo |
| --- | --- | --- |
| `--desde` / `--hasta` | Solo un tramo del video | `--desde 4:20 --hasta 22:00` |
| `--cada` | Segundos entre capturas (por defecto 10) | `--cada 5` |
| `--recorte` | Recorta la imagen: x,y,ancho,alto | `--recorte 15,135,1380,760` |
| `--umbral` | Cuánto debe cambiar la imagen para guardarla (por defecto 4; más bajo = más capturas) | `--umbral 2` |
| `--modelo` | Modelo de voz: `small` (rápido), `medium`, `large-v3` (mejor) | `--modelo small` |
| `--sin-audio` | Solo capturas | |
| `--sin-capturas` | Solo transcripción | |
| `--salida` | Carpeta de salida | `--salida "D:\analisis"` |

## Qué genera

Una carpeta `<nombre del video>_analisis` junto al video:

| Archivo | Qué es |
| --- | --- |
| `hojas\hoja_01.jpg`… | 12 miniaturas por hoja con la hora: para ver todo el video de un vistazo |
| `capturas\cap_04-20.jpg`… | Capturas en tamaño real, nombradas por minuto |
| `indice.txt` | Lista de capturas con su hora |
| `transcripcion.txt` | Lo que se dice, con la hora: `[04:22] ...` |

## Ejemplo real

Clase del 23/11/2026 de Concesiones y Legislación Minera (Ing. Tapia), repaso del 3er parcial. Resultado: [[Método del profesor - Impuesto especial, regalía y gravamen]].

## Si algo falla

- **"No encuentro ffmpeg"** → en una terminal: `winget install Gyan.FFmpeg`, y cerrar y abrir la terminal.
- **"No module named faster_whisper"** → `pip install faster-whisper pillow numpy`.
- **Dice "GPU no disponible"** → es normal: usa la CPU, solo tarda más.
- **La primera vez tarda en empezar** → está descargando el modelo de voz (una sola vez).
- La versión de PyAV instalada choca con faster-whisper; el programa ya lo evita leyendo el audio por su cuenta (no hay que hacer nada).
