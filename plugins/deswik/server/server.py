"""Servidor MCP para Deswik.CAD, encima del bridge TCP local (127.0.0.1:9595).

Cada herramienta manda una línea JSON al bridge y devuelve la respuesta.
Si el bridge no está corriendo, lo arranca solo.
"""
import json
import os
import socket
import subprocess
import time
import uuid

from mcp.server.mcpserver import MCPServer

HOST, PORT = "127.0.0.1", 9595
BRIDGE_DLL = os.environ.get(
    "DESWIK_BRIDGE_DLL",
    "Deswik.Bridge.Standalone.dll",  # define DESWIK_BRIDGE_DLL con la ruta real
)

mcp = MCPServer("deswik")


def _bridge_up() -> bool:
    try:
        with socket.create_connection((HOST, PORT), timeout=1):
            return True
    except OSError:
        return False


def _ensure_bridge() -> None:
    if _bridge_up():
        return
    subprocess.Popen(
        ["dotnet", BRIDGE_DLL],
        creationflags=subprocess.CREATE_NO_WINDOW | subprocess.DETACHED_PROCESS,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for _ in range(20):
        if _bridge_up():
            return
        time.sleep(0.5)
    raise RuntimeError("No pude iniciar el bridge en 127.0.0.1:9595")


def _call(action: str, params: dict | None = None, timeout: float = 60.0):
    _ensure_bridge()
    req = {"id": str(uuid.uuid4()), "action": action, "params": params or {}}
    with socket.create_connection((HOST, PORT), timeout=10) as s:
        s.settimeout(timeout)
        s.sendall((json.dumps(req) + "\n").encode("utf-8"))  # UTF-8 sin BOM
        buf = b""
        while not buf.endswith(b"\n"):
            chunk = s.recv(65536)
            if not chunk:
                break
            buf += chunk
    if not buf:
        raise RuntimeError("El bridge no respondió")
    resp = json.loads(buf.decode("utf-8"))
    if not resp.get("success"):
        raise RuntimeError(f"{action} falló: {resp.get('error')} [{resp.get('errorCode')}]")
    return resp.get("data")


@mcp.tool()
def deswik_status() -> dict:
    """Estado: documento activo de Deswik.CAD (archivo, solo lectura, modificado, nº de capas)."""
    return _call("get_cad_document")


@mcp.tool()
def deswik_get_layers() -> list:
    """Árbol completo de capas con nº de entidades, visibilidad y bloqueo."""
    return _call("get_cad_layers")


@mcp.tool()
def deswik_get_elements(layer: str, limit: int = 500) -> list:
    """Entidades de una capa (handle, tipo, etiqueta)."""
    return _call("get_cad_elements", {"layer": layer, "limit": limit})


@mcp.tool()
def deswik_get_selection() -> list:
    """Entidades seleccionadas ahora en Deswik, con su geometría."""
    return _call("get_cad_selection")


@mcp.tool()
def deswik_polylines_under(layer_prefix: str) -> dict:
    """Todas las polilíneas (con puntos x,y,z) bajo una capa y sus subcapas."""
    return _call("get_cad_polylines_under", {"layerPrefix": layer_prefix})


@mcp.tool()
def deswik_polyface_info(handle: int) -> dict:
    """Volumen, centro de gravedad y caja envolvente de un sólido (handle)."""
    return _call("get_cad_polyface_info", {"handle": handle})


@mcp.tool()
def deswik_create_layer(name: str) -> dict:
    """Crea una capa; con 'A\\B\\C' crea el árbol anidado."""
    return _call("create_cad_layer", {"name": name})


@mcp.tool()
def deswik_draw_polylines(layer: str, polylines: list, texts: list | None = None) -> dict:
    """Dibuja polilíneas. Cada una: {points:[[x,y,z],...], closed?, color?:[r,g,b], label?}.
    texts opcional: [{text,x,y,z,height?,color?}]."""
    params = {"layer": layer, "polylines": polylines}
    if texts:
        params["texts"] = texts
    return _call("draw_cad_polylines", params)


@mcp.tool()
def deswik_draw_text(layer: str, text: str, x: float = 0, y: float = 0, z: float = 0, height: float = 5) -> dict:
    """Dibuja un texto en una capa."""
    return _call("draw_cad_text", {"layer": layer, "text": text, "x": x, "y": y, "z": z, "height": height})


@mcp.tool()
def deswik_slice_polyface(handle: int, origin: list, normal: list) -> dict:
    """Sección de un sólido con un plano (origin [x,y,z], normal [x,y,z])."""
    return _call("slice_cad_polyface", {"handle": handle, "origin": origin, "normal": normal})


@mcp.tool()
def deswik_erase(handles: list[int] | None = None, layer: str | None = None, include_children: bool = False) -> dict:
    """Borra entidades por handle, o todas las de una capa (la capa queda). Se puede deshacer en Deswik."""
    return _call("erase_cad_entities", {"handles": handles, "layer": layer, "includeChildren": include_children})


@mcp.tool()
def deswik_delete_layer(layer: str, include_children: bool = False) -> dict:
    """Borra una capa con todas sus entidades (y sus subcapas si include_children)."""
    return _call("delete_cad_layer", {"layer": layer, "includeChildren": include_children})


@mcp.tool()
def deswik_select(handles: list[int] | None = None, layer: str | None = None, include_children: bool = False) -> dict:
    """Reemplaza la selección actual de Deswik por esas entidades o por las de una capa."""
    return _call("select_cad_entities", {"handles": handles, "layer": layer, "includeChildren": include_children})


@mcp.tool()
def deswik_clear_selection() -> dict:
    """Quita la selección actual."""
    return _call("clear_cad_selection")


@mcp.tool()
def deswik_zoom(handles: list[int] | None = None, layer: str | None = None, include_children: bool = False) -> dict:
    """Zoom a unas entidades o a una capa; sin argumentos, zoom a todo el dibujo."""
    return _call("zoom_cad", {"handles": handles, "layer": layer, "includeChildren": include_children})


@mcp.tool()
def deswik_save(path: str | None = None, overwrite: bool = False) -> dict:
    """Guarda el documento. Con path guarda una copia (y el documento pasa a apuntar a esa copia).
    Nunca pisa el archivo abierto salvo overwrite=True; los documentos de solo lectura exigen path."""
    params: dict = {"overwrite": overwrite}
    if path:
        params["path"] = path
    return _call("save_cad", params)


@mcp.tool()
def deswik_call(action: str, params: dict | None = None) -> object:
    """Llamada directa a cualquier acción del bridge (blastholes, UG drillholes, Scheduler...)."""
    return _call(action, params or {})


if __name__ == "__main__":
    mcp.run()
