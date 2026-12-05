"""Pruebas con valores calculados a mano y con ejemplos publicados.

Ejecutar: python -m unittest discover -s tests   (desde la carpeta de la skill)
"""
import json
import math
import pathlib
import sys
import unittest

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent / "scripts"))
import geomecanica as g  # noqa: E402


class TestPuntajesRMR(unittest.TestCase):
    def test_ucs(self):
        self.assertEqual([g.puntaje_ucs(x) for x in (300, 250, 100, 99, 50, 25, 5, 1, 0.5)],
                         [15, 12, 12, 7, 7, 4, 2, 1, 0])

    def test_rqd(self):
        self.assertEqual([g.puntaje_rqd(x) for x in (100, 90, 89, 75, 50, 25, 10)], [20, 20, 17, 17, 13, 8, 3])

    def test_espaciado(self):
        self.assertEqual([g.puntaje_espaciado(x) for x in (3, 2, 0.6, 0.2, 0.06, 0.05)], [20, 15, 15, 10, 8, 5])

    def test_persistencia_y_apertura(self):
        self.assertEqual([g.puntaje_persistencia(x) for x in (0.5, 1, 3, 10, 20, 25)], [6, 4, 4, 2, 1, 0])
        self.assertEqual([g.puntaje_apertura(x) for x in (0, 0.05, 0.1, 1, 5, 6)], [6, 5, 4, 4, 1, 0])


class TestEjemplo(unittest.TestCase):
    """Ejemplo del repo, verificado a mano."""

    @classmethod
    def setUpClass(cls):
        cls.d = json.loads((AQUI.parent / "ejemplos" / "ejemplo.json").read_text(encoding="utf-8"))

    def test_rmr(self):
        r = g.calcular_rmr(self.d["rmr"])
        # 7 + 13 + 10 + (4 + 4 + 3 + 4 + 5) + 10 = 60; túnel, orientación regular: −5
        self.assertEqual(r.rmr_basico, 60)
        self.assertEqual(r.rmr, 55)
        self.assertEqual(r.clase[1], "III")
        self.assertEqual(r.rmr_seco, 65)  # agua 10 → 15
        self.assertEqual(g.gsi_desde_rmr89(r.rmr_seco), 60)

    def test_q(self):
        q = g.calcular_q(self.d["q"])
        self.assertAlmostEqual(q.q, 65 / 9 * 1.5 / 2, places=6)  # 5,417
        self.assertEqual(q.clase, "Regular")
        self.assertAlmostEqual(q.luz_maxima_sin_soporte, 2 * 1.6 * q.q ** 0.4, places=6)  # ≈ 6,29 m
        self.assertAlmostEqual(q.dimension_equivalente, 2.5)
        self.assertAlmostEqual(g.gsi_desde_q(q.q_prima), 9 * math.log(5.41667) + 44, places=3)

    def test_rqd_minimo_q(self):
        q = g.calcular_q({"rqd": 0, "jn": 15, "jr": 1, "ja": 4})
        self.assertAlmostEqual(q.q, 10 / 15 * 1 / 4)

    def test_informe_completo(self):
        texto = g.informe(self.d)
        for parte in ("RMR89", "Índice Q", "Hoek-Brown", "**55**", "Clase III"):
            self.assertIn(parte, texto)


class TestHoekBrown(unittest.TestCase):
    def test_gsi50_mi10_d0(self):
        # Hoek et al. (2002), mismos valores que da RocData para GSI 50, mi 10, D 0
        r = g.calcular_hoek_brown(50, 10, 100, 0)
        self.assertAlmostEqual(r.mb, 1.6768, places=4)  # 10·e^(−50/28)
        self.assertAlmostEqual(r.s, 0.003866, places=6)
        self.assertAlmostEqual(r.a, 0.5057, places=4)
        # Hoek y Diederichs (2006): Erm ≈ 9,34 GPa
        self.assertAlmostEqual(r.erm_mpa, 9339, delta=5)

    def test_roca_intacta(self):
        r = g.calcular_hoek_brown(100, 10, 100, 0)
        self.assertAlmostEqual(r.s, 1.0)
        self.assertAlmostEqual(r.mb, 10.0)
        self.assertAlmostEqual(r.sigc_macizo, 100.0, places=1)

    def test_d_fuera_de_rango(self):
        with self.assertRaises(ValueError):
            g.calcular_hoek_brown(50, 10, 100, 1.5)


class TestErrores(unittest.TestCase):
    def test_palabra_clave_invalida(self):
        with self.assertRaises(ValueError):
            g.calcular_rmr({"ucs_mpa": 50, "rqd": 50, "espaciado_m": 1, "condicion": 20, "agua": "empapado"})

    def test_hb_sin_gsi(self):
        with self.assertRaises(ValueError):
            g.informe({"hoek_brown": {"sigci_mpa": 50, "mi": 10}})


if __name__ == "__main__":
    unittest.main()
