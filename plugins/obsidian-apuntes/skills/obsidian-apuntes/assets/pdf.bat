@echo off
chcp 65001 >nul
set PYTHONIOENCODING=utf-8
if "%~1"=="" (
  echo Uso: pdf "nombre de la nota"
  echo O arrastra un archivo .md sobre este archivo.
  pause
  exit /b
)
python "%~dp0exportar_pdf.py" %*
if errorlevel 1 pause
