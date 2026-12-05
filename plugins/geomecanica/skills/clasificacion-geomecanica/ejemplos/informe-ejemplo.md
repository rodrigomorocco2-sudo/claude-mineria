# Clasificación geomecánica: Galería de ejemplo, nivel 3250

**Ubicación:** Progresiva 0+120, andesita fracturada (datos ficticios)

## 1. RMR89 (Bieniawski, 1989)

| Parámetro | Dato | Puntaje |
|---|---|---:|
| Resistencia de la roca intacta | 80 MPa | 7 |
| RQD | 65 % | 13 |
| Espaciado de discontinuidades | 0,35 m | 10 |
|   Persistencia | 2,5 m | 4 |
|   Apertura | 0,5 mm | 4 |
|   Rugosidad | ligeramente rugosa | 3 |
|   Relleno | duro <5mm | 4 |
|   Meteorización | ligera | 5 |
| Agua subterránea | humedo | 10 |
| **RMR básico** | | **60** |
| Ajuste por orientación (tuneles, regular) | | -5 |
| **RMR** | | **55** |

**Clase III: roca regular.** Tiempo de autosoporte orientativo: 1 semana para 5 m de luz. Cohesión del macizo 200-300 kPa, ángulo de fricción 25-35°.

GSI desde RMR: RMR89' (seco, sin ajuste) = 65 → GSI = 65 − 5 = **60**.

## 2. Índice Q (Barton et al., 1974)

Q = (RQD / Jn) · (Jr / Ja) · (Jw / SRF)

| Término | Cálculo | Valor | Significado |
|---|---|---:|---|
| RQD / Jn | 65 / 9 | 7,22 | Tamaño de bloque |
| Jr / Ja | 1,5 / 2 | 0,75 | Resistencia al corte entre bloques |
| Jw / SRF | 1 / 1 | 1,00 | Esfuerzo activo |
| **Q** | | **5,417** | Roca regular |

ESR = 1,6. Luz máxima sin sostenimiento = 2 · ESR · Q^0,4 = **6,29 m**.
Dimensión equivalente De = luz / ESR = 4 / 1,6 = **2,50**. Con Q y De se entra al gráfico de sostenimiento de Barton (Grimstad y Barton, 1993).

GSI desde Q: Q' = (RQD/Jn)(Jr/Ja) = 5,417 → GSI = 9 ln Q' + 44 = **59**.
RMR equivalente desde Q: 9 ln Q + 44 = 59.

## 3. Criterio de Hoek-Brown generalizado (2002)

GSI = 59 (el menor de los estimados: RMR89 60, Q' 59); mi = 25; σci = 80 MPa; D = 0,8.

| Parámetro | Fórmula | Valor |
|---|---|---:|
| mb | mi · exp((GSI − 100) / (28 − 14D)) | 2,2048 |
| s | exp((GSI − 100) / (9 − 3D)) | 0,002068 |
| a | 1/2 + (e^(−GSI/15) − e^(−20/3)) / 6 | 0,5030 |
| σc del macizo | σci · s^a | 3,57 MPa |
| σt del macizo | −s · σci / mb | -0,075 MPa |
| σcm global | Hoek et al. (2002) | 15,87 MPa |
| Erm | Hoek y Diederichs (2006) | 2,23 GPa |

---
*Cálculo de apoyo. Los valores deben ser revisados y validados por el ingeniero geomecánico responsable.*
