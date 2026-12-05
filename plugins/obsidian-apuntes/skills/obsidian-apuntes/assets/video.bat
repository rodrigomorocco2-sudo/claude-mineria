@echo off
chcp 65001 >nul
set PYTHONIOENCODING=utf-8
if "%~1"=="" (
  echo Uso: video "C:\ruta\video.mp4" [--desde 4:20 --hasta 22:00 --cada 10]
  echo O arrastra un video sobre este archivo.
  pause
  exit /b
)
python "%~dp0analizar_video.py" %*
pause
