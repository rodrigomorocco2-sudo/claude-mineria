---
name: deswik
description: Controlar Deswik.CAD del usuario (modelos mineros .duf, capas, polilíneas, sólidos, taladros) con el servidor MCP "deswik" y su bridge local. Úsala cuando pida leer, dibujar, borrar, medir, hacer zoom o guardar algo en Deswik CAD, o mencione archivos .duf, square set, capas de Deswik o el MCP Bridge.
---

# Deswik CAD

## Cómo se controla
1. **Primero** las herramientas del MCP `deswik`: `deswik_status`, `deswik_get_layers`, `deswik_get_elements`, `deswik_polylines_under`, `deswik_draw_polylines`, `deswik_draw_text`, `deswik_erase`, `deswik_delete_layer`, `deswik_select`, `deswik_zoom`, `deswik_save`, `deswik_call` (acción cruda). Hablan con el bridge TCP 127.0.0.1:9595, que se inicia solo.
2. Sin el MCP cargado, usa el cliente PowerShell:
   `. <ruta-del-bridge>\tools\deswik.ps1; dsw get_cad_layers`
3. Control por pantalla solo para lo que el bridge no cubre (diálogos, menús).

## Reglas
- Los `.duf` se abren **solo lectura** (hay un lock). `deswik_save` exige `path` y nunca pisa el archivo abierto sin `overwrite=true`.
- **Guardar una copia cambia el documento abierto** a esa copia (SaveAs). Para volver al original, ábrelo de nuevo.
- Dibuja en una capa nueva y avisa. Borrar es posible (`deswik_delete_layer`); límpiate lo que crees de prueba.
- **Coordenadas:** nunca de la barra de estado. Calcula la extensión real con `deswik_polylines_under`. El modelo SquareSet está cerca del origen (X −6..8, Y −2..21).
- Un id único por petición; el bridge corta a los 15 s.

## Trampas de la interfaz (Windows)
- **No uses `open_application`** para Deswik: lanza otra instancia. Para iniciarlo: `Start-Process "C:\Program Files\Deswik\Deswik.Suite 2026.1\Deswik.CAD.exe"` y espera ~40 s.
- La ventana queda "aparcada" fuera de pantalla y no recibe clics: antes de pulsar, forzar `ShowWindow(h,9)` + `SetForegroundWindow(h)` sobre `MainWindowHandle` vía PowerShell.
- La interfaz va con retraso: espera 5-10 s y haz captura nueva antes de decidir. Un clic puede aparecer "perdido" y haberse aplicado después.
- El botón X no cierra Deswik de forma fiable; si hay que cerrarlo y el documento no tiene cambios, `Stop-Process -Name Deswik.CAD -Force` (deja un lock: al reabrir sale "Application lock file detected" → OK, abre solo lectura).
- Al abrir un `.duf` pregunta si reabrir plugins (SquareSet.*): No. `Deswik.Addin` ya carga solo (Interface → Plugins → "al abrir cualquier documento", sin prompt).

## Modificar el add-in (C#)
Código: `deswik-mcp-plugin\deswik-mcp\src\Deswik.Addin` (CadReader.cs, DeswikMcpAddin.cs, BridgeClient.cs: añadir la acción también a `capabilities`).
Compilar a carpeta aparte: `dotnet build ...Deswik.Addin.csproj -c Release "-p:DeswikDir=C:\Program Files\Deswik\Deswik.Suite 2026.1" -o $env:TEMP\addin_out`.
La DLL del bridge (ruta en `DESWIK_BRIDGE_DLL`) se bloquea con Deswik abierto: cerrar, copiar, iniciar, cargar en Plugin Manager.
API por reflexión: un proyecto net8.0-windows que cargue `Deswik.Graphics.dll` y liste miembros (usar carpeta temp corta; la ruta del scratchpad excede el límite).
