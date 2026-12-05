"""Clasificación geomecánica del macizo rocoso: RMR89, Q de Barton, GSI y Hoek-Brown 2002.

Uso:
    python geomecanica.py datos.json [informe.md]

Lee un JSON con las secciones que quieras ("rmr", "q", "hoek_brown") y escribe un informe
en Markdown que muestra cada paso del cálculo. Sin informe.md, lo imprime en pantalla.
Todas las funciones se pueden importar y usar por separado.

Fuentes:
- Bieniawski, Z. T. (1989). Engineering rock mass classifications. Wiley.
- Barton, N., Lien, R. y Lunde, J. (1974); Barton, N. (2002). Some new Q-value correlations.
- Hoek, E., Carranza-Torres, C. y Corkum, B. (2002). Hoek-Brown failure criterion, 2002 edition.
- Hoek, E. y Diederichs, M. (2006). Empirical estimation of rock mass modulus.

Los resultados son una ayuda de cálculo: el diseño lo valida el ingeniero geomecánico responsable.
"""
from __future__ import annotations

import json
import math
import sys
from dataclasses import dataclass, field


# ---------------------------------------------------------------- RMR89 (Bieniawski, 1989)

# En los límites exactos entre rangos se asigna el puntaje de la clase mejor.

def puntaje_ucs(ucs_mpa: float) -> int:
    """Parámetro 1: resistencia a compresión uniaxial de la roca intacta (MPa)."""
    if ucs_mpa > 250: return 15
    if ucs_mpa >= 100: return 12
    if ucs_mpa >= 50: return 7
    if ucs_mpa >= 25: return 4
    if ucs_mpa >= 5: return 2
    if ucs_mpa >= 1: return 1
    return 0


def puntaje_rqd(rqd: float) -> int:
    """Parámetro 2: RQD (%)."""
    if rqd >= 90: return 20
    if rqd >= 75: return 17
    if rqd >= 50: return 13
    if rqd >= 25: return 8
    return 3


def puntaje_espaciado(espaciado_m: float) -> int:
    """Parámetro 3: espaciado de discontinuidades (m)."""
    if espaciado_m > 2: return 20
    if espaciado_m >= 0.6: return 15
    if espaciado_m >= 0.2: return 10
    if espaciado_m >= 0.06: return 8
    return 5


def puntaje_persistencia(m: float) -> int:
    """Parámetro 4a: persistencia o longitud de las discontinuidades (m)."""
    if m < 1: return 6
    if m <= 3: return 4
    if m <= 10: return 2
    if m <= 20: return 1
    return 0


def puntaje_apertura(mm: float) -> int:
    """Parámetro 4b: apertura (mm); 0 = cerrada."""
    if mm <= 0: return 6
    if mm < 0.1: return 5
    if mm <= 1: return 4
    if mm <= 5: return 1
    return 0


RUGOSIDAD = {"muy rugosa": 6, "rugosa": 5, "ligeramente rugosa": 3, "lisa": 1, "espejo de falla": 0}
RELLENO = {"ninguno": 6, "duro <5mm": 4, "duro >5mm": 2, "blando <5mm": 2, "blando >5mm": 0}
METEORIZACION = {"sana": 6, "ligera": 5, "moderada": 3, "alta": 1, "descompuesta": 0}
AGUA = {"seco": 15, "humedo": 10, "mojado": 7, "goteo": 4, "flujo": 0}
ORIENTACION = ("muy favorable", "favorable", "regular", "desfavorable", "muy desfavorable")
AJUSTE_ORIENTACION = {
    "tuneles": (0, -2, -5, -10, -12),
    "cimentaciones": (0, -2, -7, -15, -25),
    "taludes": (0, -5, -25, -50, -60),
}
CLASES_RMR = (  # (mínimo, clase, calidad, tiempo de autosoporte, cohesión kPa, fricción °)
    (81, "I", "Muy buena", "20 años para 15 m de luz", ">400", ">45"),
    (61, "II", "Buena", "1 año para 10 m de luz", "300-400", "35-45"),
    (41, "III", "Regular", "1 semana para 5 m de luz", "200-300", "25-35"),
    (21, "IV", "Mala", "10 horas para 2,5 m de luz", "100-200", "15-25"),
    (-999, "V", "Muy mala", "30 minutos para 1 m de luz", "<100", "<15"),
)


def _elegir(tabla: dict, valor: str, nombre: str) -> int:
    clave = valor.strip().lower()
    if clave not in tabla:
        raise ValueError(f"{nombre} '{valor}' no válido. Opciones: {', '.join(tabla)}")
    return tabla[clave]


@dataclass
class ResultadoRMR:
    pasos: list = field(default_factory=list)  # (parámetro, dato, puntaje)
    rmr_basico: int = 0
    ajuste: int = 0
    rmr: int = 0
    clase: tuple = ()

    @property
    def rmr_seco(self) -> int:
        """RMR89' para GSI: sin ajuste por orientación y con agua = 15 (seco)."""
        agua = next(p for p in self.pasos if p[0] == "Agua subterránea")[2]
        return self.rmr_basico - agua + 15


def calcular_rmr(d: dict) -> ResultadoRMR:
    r = ResultadoRMR()
    r.pasos.append(("Resistencia de la roca intacta", f"{_v(d['ucs_mpa'])} MPa", puntaje_ucs(d["ucs_mpa"])))
    r.pasos.append(("RQD", f"{_v(d['rqd'])} %", puntaje_rqd(d["rqd"])))
    r.pasos.append(("Espaciado de discontinuidades", f"{_v(d['espaciado_m'])} m", puntaje_espaciado(d["espaciado_m"])))
    if "condicion" in d:  # puntaje global de la condición de juntas (0-30)
        r.pasos.append(("Condición de discontinuidades (global)", "dato directo", int(d["condicion"])))
    else:
        r.pasos.append(("  Persistencia", f"{_v(d['persistencia_m'])} m", puntaje_persistencia(d["persistencia_m"])))
        r.pasos.append(("  Apertura", f"{_v(d['apertura_mm'])} mm", puntaje_apertura(d["apertura_mm"])))
        r.pasos.append(("  Rugosidad", d["rugosidad"], _elegir(RUGOSIDAD, d["rugosidad"], "rugosidad")))
        r.pasos.append(("  Relleno", d["relleno"], _elegir(RELLENO, d["relleno"], "relleno")))
        r.pasos.append(("  Meteorización", d["meteorizacion"], _elegir(METEORIZACION, d["meteorizacion"], "meteorizacion")))
    r.pasos.append(("Agua subterránea", d["agua"], _elegir(AGUA, d["agua"], "agua")))
    r.rmr_basico = sum(p[2] for p in r.pasos)
    if d.get("orientacion"):
        obra = d.get("obra", "tuneles")
        if obra not in AJUSTE_ORIENTACION:
            raise ValueError(f"obra '{obra}' no válida. Opciones: {', '.join(AJUSTE_ORIENTACION)}")
        if d["orientacion"] not in ORIENTACION:
            raise ValueError(f"orientacion no válida. Opciones: {', '.join(ORIENTACION)}")
        r.ajuste = AJUSTE_ORIENTACION[obra][ORIENTACION.index(d["orientacion"])]
    r.rmr = r.rmr_basico + r.ajuste
    r.clase = next(c for c in CLASES_RMR if r.rmr >= c[0])
    return r


# ---------------------------------------------------------------- Q de Barton

CLASES_Q = (
    (400, "Excepcionalmente buena"), (100, "Extremadamente buena"), (40, "Muy buena"),
    (10, "Buena"), (4, "Regular"), (1, "Mala"), (0.1, "Muy mala"),
    (0.01, "Extremadamente mala"), (0, "Excepcionalmente mala"),
)


@dataclass
class ResultadoQ:
    rqd: float
    jn: float
    jr: float
    ja: float
    jw: float
    srf: float
    tamano_bloque: float = 0
    resistencia_corte: float = 0
    esfuerzo_activo: float = 0
    q: float = 0
    q_prima: float = 0
    clase: str = ""
    esr: float | None = None
    luz_m: float | None = None

    @property
    def luz_maxima_sin_soporte(self) -> float | None:
        """Barton (1974): luz máxima sin sostenimiento = 2·ESR·Q^0,4 (m)."""
        return None if self.esr is None else 2 * self.esr * self.q ** 0.4

    @property
    def dimension_equivalente(self) -> float | None:
        return None if self.esr is None or self.luz_m is None else self.luz_m / self.esr


def calcular_q(d: dict) -> ResultadoQ:
    rqd = max(float(d["rqd"]), 10.0)  # Barton: si RQD < 10 se usa 10
    r = ResultadoQ(rqd, d["jn"], d["jr"], d["ja"], d.get("jw", 1.0), d.get("srf", 1.0),
                   esr=d.get("esr"), luz_m=d.get("luz_m"))
    for nombre in ("jn", "jr", "ja", "jw", "srf"):
        if getattr(r, nombre) <= 0:
            raise ValueError(f"{nombre} debe ser mayor que cero")
    r.tamano_bloque = r.rqd / r.jn
    r.resistencia_corte = r.jr / r.ja
    r.esfuerzo_activo = r.jw / r.srf
    r.q = r.tamano_bloque * r.resistencia_corte * r.esfuerzo_activo
    r.q_prima = r.tamano_bloque * r.resistencia_corte
    r.clase = next(c for lim, c in CLASES_Q if r.q > lim or lim == 0)
    return r


# ---------------------------------------------------------------- GSI y correlaciones

def rmr_desde_q(q: float) -> float:
    """Bieniawski (1976): RMR = 9 ln Q + 44."""
    return 9 * math.log(q) + 44


def gsi_desde_rmr89(rmr_seco: float) -> float:
    """Hoek et al. (1995): GSI = RMR89' - 5, válido para RMR89' > 23."""
    return rmr_seco - 5


def gsi_desde_q(q_prima: float) -> float:
    """Hoek et al. (1995): GSI = 9 ln Q' + 44, con Q' = (RQD/Jn)(Jr/Ja)."""
    return 9 * math.log(q_prima) + 44


# ---------------------------------------------------------------- Hoek-Brown 2002

@dataclass
class ResultadoHB:
    gsi: float
    mi: float
    d: float
    sigci: float
    mb: float = 0
    s: float = 0
    a: float = 0
    sigc_macizo: float = 0
    sigt_macizo: float = 0
    sigcm_global: float = 0
    erm_mpa: float = 0


def calcular_hoek_brown(gsi: float, mi: float, sigci_mpa: float, d: float = 0.0) -> ResultadoHB:
    if not 0 <= d <= 1:
        raise ValueError("D (factor de perturbación) debe estar entre 0 y 1")
    r = ResultadoHB(gsi, mi, d, sigci_mpa)
    r.mb = mi * math.exp((gsi - 100) / (28 - 14 * d))
    r.s = math.exp((gsi - 100) / (9 - 3 * d))
    r.a = 0.5 + (math.exp(-gsi / 15) - math.exp(-20 / 3)) / 6
    r.sigc_macizo = sigci_mpa * r.s ** r.a
    r.sigt_macizo = -r.s * sigci_mpa / r.mb
    mb, s, a = r.mb, r.s, r.a
    r.sigcm_global = sigci_mpa * ((mb + 4 * s - a * (mb - 8 * s)) * (mb / 4 + s) ** (a - 1)) / (2 * (1 + a) * (2 + a))
    r.erm_mpa = 100000 * (1 - d / 2) / (1 + math.exp((75 + 25 * d - gsi) / 11))
    return r


# ---------------------------------------------------------------- informe

def _v(x) -> str:
    """Dato de entrada con coma decimal."""
    return str(x).replace(".", ",")


def _n(x: float, dec: int = 2) -> str:
    return f"{x:,.{dec}f}".replace(",", " ").replace(".", ",")


def informe(datos: dict) -> str:
    L = [f"# Clasificación geomecánica: {datos.get('proyecto', 'sin nombre')}", ""]
    if datos.get("ubicacion"):
        L += [f"**Ubicación:** {datos['ubicacion']}", ""]
    rmr = q = None
    gsis = []

    if "rmr" in datos:
        rmr = calcular_rmr(datos["rmr"])
        L += ["## 1. RMR89 (Bieniawski, 1989)", "", "| Parámetro | Dato | Puntaje |", "|---|---|---:|"]
        L += [f"| {p} | {v} | {s} |" for p, v, s in rmr.pasos]
        L += [f"| **RMR básico** | | **{rmr.rmr_basico}** |"]
        if rmr.ajuste:
            L += [f"| Ajuste por orientación ({datos['rmr'].get('obra', 'tuneles')}, {datos['rmr']['orientacion']}) | | {rmr.ajuste} |"]
        c = rmr.clase
        L += [f"| **RMR** | | **{rmr.rmr}** |", "",
              f"**Clase {c[1]}: roca {c[2].lower()}.** Tiempo de autosoporte orientativo: {c[3]}. "
              f"Cohesión del macizo {c[4]} kPa, ángulo de fricción {c[5]}°.", ""]
        if rmr.rmr_seco > 23:
            g = gsi_desde_rmr89(rmr.rmr_seco)
            gsis.append(("RMR89", g))
            L += [f"GSI desde RMR: RMR89' (seco, sin ajuste) = {rmr.rmr_seco} → GSI = {rmr.rmr_seco} − 5 = **{_n(g, 0)}**.", ""]

    if "q" in datos:
        q = calcular_q(datos["q"])
        L += ["## 2. Índice Q (Barton et al., 1974)", "",
              "Q = (RQD / Jn) · (Jr / Ja) · (Jw / SRF)", "",
              "| Término | Cálculo | Valor | Significado |", "|---|---|---:|---|",
              f"| RQD / Jn | {_n(q.rqd, 0)} / {_v(q.jn)} | {_n(q.tamano_bloque)} | Tamaño de bloque |",
              f"| Jr / Ja | {_v(q.jr)} / {_v(q.ja)} | {_n(q.resistencia_corte)} | Resistencia al corte entre bloques |",
              f"| Jw / SRF | {_v(q.jw)} / {_v(q.srf)} | {_n(q.esfuerzo_activo)} | Esfuerzo activo |",
              f"| **Q** | | **{_n(q.q, 3)}** | Roca {q.clase.lower()} |", ""]
        if float(datos["q"]["rqd"]) < 10:
            L += ["RQD menor que 10: se usó 10, como indica Barton.", ""]
        if q.esr is not None:
            L += [f"ESR = {_v(q.esr)}. Luz máxima sin sostenimiento = 2 · ESR · Q^0,4 = **{_n(q.luz_maxima_sin_soporte)} m**."]
            if q.luz_m:
                L += [f"Dimensión equivalente De = luz / ESR = {_v(q.luz_m)} / {_v(q.esr)} = **{_n(q.dimension_equivalente)}**. "
                      "Con Q y De se entra al gráfico de sostenimiento de Barton (Grimstad y Barton, 1993)."]
            L += [""]
        g = gsi_desde_q(q.q_prima)
        gsis.append(("Q'", g))
        L += [f"GSI desde Q: Q' = (RQD/Jn)(Jr/Ja) = {_n(q.q_prima, 3)} → GSI = 9 ln Q' + 44 = **{_n(g, 0)}**.",
              f"RMR equivalente desde Q: 9 ln Q + 44 = {_n(rmr_desde_q(q.q), 0)}.", ""]

    if "hoek_brown" in datos:
        hb = datos["hoek_brown"]
        gsi = hb.get("gsi")
        origen = "dato"
        if gsi is None:
            if not gsis:
                raise ValueError("Hoek-Brown necesita 'gsi' o una sección 'rmr' o 'q' para estimarlo")
            gsi = min(g for _, g in gsis)
            origen = "el menor de los estimados: " + ", ".join(f"{o} {_n(v, 0)}" for o, v in gsis)
        r = calcular_hoek_brown(gsi, hb["mi"], hb["sigci_mpa"], hb.get("d", 0.0))
        L += ["## 3. Criterio de Hoek-Brown generalizado (2002)", "",
              f"GSI = {_n(gsi, 0)} ({origen}); mi = {_v(r.mi)}; σci = {_v(r.sigci)} MPa; D = {_v(r.d)}.", "",
              "| Parámetro | Fórmula | Valor |", "|---|---|---:|",
              f"| mb | mi · exp((GSI − 100) / (28 − 14D)) | {_n(r.mb, 4)} |",
              f"| s | exp((GSI − 100) / (9 − 3D)) | {_n(r.s, 6)} |",
              f"| a | 1/2 + (e^(−GSI/15) − e^(−20/3)) / 6 | {_n(r.a, 4)} |",
              f"| σc del macizo | σci · s^a | {_n(r.sigc_macizo)} MPa |",
              f"| σt del macizo | −s · σci / mb | {_n(r.sigt_macizo, 3)} MPa |",
              f"| σcm global | Hoek et al. (2002) | {_n(r.sigcm_global)} MPa |",
              f"| Erm | Hoek y Diederichs (2006) | {_n(r.erm_mpa / 1000)} GPa |", ""]

    if len(gsis) > 1:
        dif = abs(gsis[0][1] - gsis[1][1])
        if dif > 10:
            L += [f"> **Atención:** los GSI estimados difieren en {_n(dif, 0)} puntos. Revisa los datos de campo "
                  "antes de usarlos; las correlaciones son aproximadas.", ""]
    L += ["---", "*Cálculo de apoyo. Los valores deben ser revisados y validados por el ingeniero geomecánico responsable.*"]
    return "\n".join(L)


def main() -> None:
    if len(sys.argv) not in (2, 3):
        sys.exit("Uso: python geomecanica.py datos.json [informe.md]")
    with open(sys.argv[1], encoding="utf-8") as f:
        texto = informe(json.load(f))
    if len(sys.argv) == 3:
        with open(sys.argv[2], "w", encoding="utf-8") as f:
            f.write(texto + "\n")
        print("OK:", sys.argv[2])
    else:
        sys.stdout.reconfigure(encoding="utf-8")
        print(texto)


if __name__ == "__main__":
    main()
