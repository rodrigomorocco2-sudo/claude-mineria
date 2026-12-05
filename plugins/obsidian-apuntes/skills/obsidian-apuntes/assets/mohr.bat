@echo off
chcp 65001 >nul
set PYTHONIOENCODING=utf-8
if "%~1"=="" (
  echo Uso: mohr --s1 10 --s3 2 --theta 30
  echo Mas opciones: mohr --help
  pause
  exit /b
)
python "%~dp0mohr.py" %*
if errorlevel 1 pause
